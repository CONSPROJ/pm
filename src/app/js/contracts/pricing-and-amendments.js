  /* ====== اتمام قرارداد و جریمهٔ تأخیر ======
     ۳۰ روز مانده به اتمام مؤثر (با احتساب الحاقیه‌ها) هشدار، ۱۵ روز مانده و بعد از آن بحرانی.
     بعد از اتمام، اگر الحاقیهٔ تمدید ثبت نشده و کار «تکمیل‌شده» زده نشده، به ازای هر روز جریمه حساب می‌شود.
     نرخ روزانه برای هر قرارداد قابل تعیین است؛ اگر نباشد، پیش‌فرض یک‌هزارم مبلغ قرارداد در روز.
     تنظیم هر قرارداد در lists (kind = CEND_KIND) به شکل «کلید¦JSON» ذخیره می‌شود. */
  const CEND_KIND = 'اتمام قرارداد', CEND_NEAR = 30, CEND_HOT = 15, CEND_DEF_RATE = 0.001;
  const cendCfg = (() => { const m = new Map(); try{ Object.entries(JSON.parse(localStorage.getItem('siteLogM.cend') || '{}')).forEach(([k, v]) => m.set(k, v)); }catch(e){} return m; })();
  const cendKey = r => cctNoK(r) || ('#' + String(pick(r, AD.id) || ''));
  function cendStore(){ try{ localStorage.setItem('siteLogM.cend', JSON.stringify(Object.fromEntries(cendCfg))); }catch(e){} }
  async function cendLoad(){
    if(BACKEND !== 'supabase') return;
    try{
      const rows = await supaFetch('lists?kind=eq.' + encodeURIComponent(CEND_KIND) + '&select=value&limit=2000') || [];
      cendCfg.clear();
      rows.forEach(x => { const v = String(x.value || ''), i = v.indexOf('¦'); if(i < 1) return; try{ cendCfg.set(v.slice(0, i), JSON.parse(v.slice(i + 1))); }catch(e){} });
      cendStore();
    }catch(e){}
  }
  async function cendSave(k, o){
    if(BACKEND === 'supabase'){
      await listsDel(CEND_KIND, {like: k + '¦*'});
      if(o && (o.done || o.rate)) await kxListAdd(CEND_KIND, k + '¦' + JSON.stringify(o));
    }
    if(o && (o.done || o.rate)) cendCfg.set(k, o); else cendCfg.delete(k);
    cendStore();
  }
  setTimeout(() => { cendLoad().then(() => { try{ if(!adminLoaded) return; const pa = document.getElementById('panelAdmin'); if(pa && pa.offsetParent) applyAdminFilters(); else window.__admDirty = 1; }catch(e){} }); }, 2500);
  /* ====== جدول بهای قرارداد ======
     هر قرارداد (با الحاقیه‌هایش) یک فهرست بها دارد: کد، شرح ردیف، واحد و بهای واحد.
     متره و صورت وضعیت بهای هر ردیف را از همین جدول برمی‌دارند (بها دستی نوشته نمی‌شود).
     در lists با kind = CBH_KIND به شکل «کلید قرارداد¦JSON» ذخیره می‌شود. */
  const CBH_KIND = 'بهای قرارداد';
  /* نوع ردیف بها: t = 's' تأمین (خرید و تحویل مصالح و تجهیزات) یا 'i' اجرا (دستمزد و عملیات اجرایی)؛ ردیف قدیمی بی‌نوع «بدون تفکیک» است.
     پیش‌پرداخت می‌تواند فقط بر یکی از این دو بخش باشد (شرایط قرارداد، advOn). */
  const CBH_TY = {s: 'تأمین', i: 'اجرا'};
  const CBH_TY_T = {s: 'تأمین مصالح و تجهیزات', i: 'اجرا و نصب', '': 'بدون تفکیک'};
  const CBH_TY_S = {s: 'خرید و تحویل در کارگاه', i: 'دستمزد و عملیات اجرایی', '': 'ردیف‌های قبلی؛ نوع هرکدام را مشخص کنید'};
  const cbhGroup = L => { const A = (L || []).filter(Boolean).map(x => !x.t || CBH_TY[x.t] ? x : Object.assign({}, x, {t: ''}));
    return ['s', 'i', ''].reduce((o, t) => o.concat(A.filter(x => (x.t || '') === t)), []); };
  const cbhTyOf = v => { const t = String(v == null ? '' : v).trim(); return /تأمین|تامین|مصالح|خرید|supply|material/i.test(t) ? 's' : /اجرا|نصب|دستمزد|install|labou?r|work/i.test(t) ? 'i' : ''; };
  window.cbhTypeSum = (box, t) => { try{ return cbhRead(box).filter(x => x.t === t).reduce((a, x) => a + (cbhMoney(x.p) || 0) * (cbhMoney(x.q) || 0), 0); }catch(e){ return 0; } };
  window.cbhTypeSumKey = (key, t) => { try{ return cbhEff(key).filter(x => x.t === t).reduce((a, x) => a + (cbhMoney(x.p) || 0) * (cbhMoney(x.q) || 0), 0); }catch(e){ return 0; } };
  const cbh = (() => { const m = new Map(); try{ Object.entries(JSON.parse(localStorage.getItem('siteLogM.cbh') || '{}')).forEach(([k, v]) => { if(Array.isArray(v)) m.set(k, v); }); }catch(e){} return m; })();
  let cbhLd = null;
  function cbhLoad(force){
    if(cbhLd && !force) return cbhLd;
    if(BACKEND !== 'supabase') return (cbhLd = Promise.resolve());
    return (cbhLd = supaFetch('lists?kind=eq.' + encodeURIComponent(CBH_KIND) + '&select=value&limit=5000').then(rows => {
      cbh.clear();
      (rows || []).forEach(x => { const v = String(x.value || ''), i = v.indexOf('¦'); if(i < 1) return; try{ const L = JSON.parse(v.slice(i + 1)); if(Array.isArray(L)) cbh.set(v.slice(0, i), L); }catch(e){} });
      try{ localStorage.setItem('siteLogM.cbh', JSON.stringify(Object.fromEntries(cbh))); }catch(e){}
    }).catch(() => {}));
  }
  async function cbhSave(k, L){
    L = (L || []).filter(x => x && (x.n || x.c));
    await recDel(CBH_KIND, k);
    if(L.length) await kxListAdd(CBH_KIND, k + '¦' + JSON.stringify(L));
    if(L.length) cbh.set(k, L); else cbh.delete(k);
    try{ localStorage.setItem('siteLogM.cbh', JSON.stringify(Object.fromEntries(cbh))); }catch(e){}
  }
  /* جدول بهای یک قرارداد از روی شناسهٔ سند (الحاقیه هم جدول قرارداد اصلی را می‌گیرد) */
  function cbhOf(id){
    const r = cctRows().find(x => String(pick(x, AD.id)) === String(id)); if(!r) return [];
    /* جدول مؤثر — جدول اصل قرارداد با تغییرات همهٔ الحاقیه‌ها (به ترتیب) */
    return cbhEff(cendKey(r)).map(x => Object.assign({c: x.c, n: x.n, u: x.u, p: x.p, q: x.q}, x.t ? {t: x.t} : {}));
  }
  window.cbhOf = cbhOf; window.cbhLoad = cbhLoad;
  const cbhMoney = v => { const n = parseFloat(toEn(String(v == null ? '' : v)).replace(/[,٬\s]/g, '')); return isFinite(n) ? n : 0; };
  /* ====== الحاقیهٔ قرارداد ======
     الحاقیه یک ردیف قرارداد با همان شماره و «شمارهٔ الحاقیه» است. هر الحاقیه می‌تواند یک یا چند چیز را عوض کند:
       زمان  ← تاریخ اتمام همان ردیف (اتمام مؤثر = دیرترین)، مبلغ ← مبلغ همان ردیف (افزایش یا کاهش؛ علامت در مشخصات)،
       جدول بها ← جدول خودش با کلید «کلید قرارداد#A<شماره>» (ردیف هم‌کد جایگزین بها، ردیف تازه افزوده).
     مشخصات (نوع تغییرها، افزایش/کاهش، شرح) در lists با kind = AMD_KIND به شکل «کلید#A<n>¦JSON». */
  const AMD_KIND = 'الحاقیهٔ قرارداد';
  const amdMeta = (() => { const m = new Map(); try{ Object.entries(JSON.parse(localStorage.getItem('siteLogM.amd') || '{}')).forEach(([k, v]) => m.set(k, v)); }catch(e){} return m; })();
  const amdKey = r => cendKey(r) + '#A' + cctAddV(r);
  window.amdSignOf = r => amdSign(r);
  function amdSign(r){ try{ const o = amdMeta.get(amdKey(r)); return o && +o.sign === -1 ? -1 : 1; }catch(e){ return 1; } }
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
  const amdRowKey = x => x.c ? 'c:' + toEn(String(x.c)).trim() : 'n:' + String(x.n || '').replace(/\s+/g, ' ').trim();
  /* همان ردیف: همان کد (یا شرح)، و اگر هر دو نوع دارند (تأمین/اجرا) همان نوع؛ ردیف بی‌نوعِ قدیمی با ردیف نوع‌دار هم‌کد یکی است */
  const amdRowSame = (a, b) => amdRowKey(a) === amdRowKey(b) && (!a.t || !b.t || a.t === b.t);
  /* جدول بهای مؤثر: اصل + الحاقیه‌ها به ترتیب؛ هر ردیف منبعش (src: ۰ = اصل) و بهای قبلی‌اش (was) را دارد */
  /* شماره‌های الحاقیه‌ای که روی جدول اثر دارند (جدول خودش یا تعدیل درصدی)، به ترتیب */
  function amdTblNs(key){
    const S = new Set();
    Array.from(cbh.keys()).forEach(k => { if(k.indexOf(key + '#A') === 0) S.add(+(k.slice(key.length + 2)) || 0); });
    Array.from(amdMeta.keys()).forEach(k => { if(k.indexOf(key + '#A') === 0 && +((amdMeta.get(k) || {}).adj)) S.add(+(k.slice(key.length + 2)) || 0); });
    return Array.from(S).filter(Boolean).sort((a, b) => a - b);
  }
  /* اعمال یک الحاقیه روی جدول: اول تعدیل درصدی همهٔ بهاها، بعد ردیف‌های خودش (هم‌کد = بهای تازه، بقیه افزوده) */
  function amdApply(out, key, n, mark){
    const k = key + '#A' + n, adj = +((amdMeta.get(k) || {}).adj) || 0;
    if(adj) out.forEach((y, i) => { if(y.p !== '' && y.p != null) out[i] = Object.assign({}, y, mark ? {was: y.p, src: n, adj} : {}, {p: cbhAdjP(y.p, adj)}); });
    (cbh.get(k) || []).forEach(x => {
      const i = out.findIndex(y => amdRowSame(y, x));
      if(i !== -1) out[i] = Object.assign({}, out[i], {n: x.n || out[i].n, u: x.u || out[i].u, p: x.p !== '' && x.p != null ? x.p : out[i].p}, x.q !== '' && x.q != null ? {q: x.q} : {}, mark ? {src: n, was: out[i].was != null && out[i].src === n ? out[i].was : out[i].p, adj: 0} : {});
      else out.push(Object.assign({}, x, mark ? {src: n, neu: 1} : {}));
    });
    return out;
  }
  /* جدول بهای مؤثر: اصل + الحاقیه‌ها به ترتیب؛ هر ردیف منبعش (src: ۰ = اصل) و بهای قبلی‌اش (was) را دارد */
  function cbhEff(key){
    const out = (cbh.get(key) || []).map(x => Object.assign({}, x, {src: 0}));
    amdTblNs(key).forEach(n => amdApply(out, key, n, true));
    return out;
  }
  window.cbhEff = cbhEff;
  /* پیش‌پرداخت و جریمهٔ مؤثر — آخرین الحاقیه‌ای که آن را عوض کرده (پیش از الحاقیهٔ beforeN اگر داده شود) */
  function amdEffOf(key, beforeN){
    const out = {};
    Array.from(amdMeta.keys()).filter(k => k.indexOf(key + '#A') === 0).map(k => +k.slice(key.length + 2) || 0).filter(n => n && (!beforeN || n < beforeN)).sort((a, b) => a - b)
      .forEach(n => { const o = amdMeta.get(key + '#A' + n) || {};
        if(o.advP != null && o.advP !== '' && isFinite(+o.advP)){ out.advP = +o.advP; out.advPBy = n; }
        if(+o.adv){ out.adv = +o.adv; out.advBy = n; }
        if(+o.rate){ out.rate = +o.rate; out.rateBy = n; } });
    return out;
  }
  window.amdEffOf = amdEffOf;
  window.amdAdvOfCk = ck => { try{ const m = cctRows().find(x => !cctAddV(x) && normName(toEn(String(pick(x, AD.cNo) || '').trim() || String(pick(x, AD.cTitle) || '').trim())) === ck); return m ? amdEffOf(cendKey(m)) : null; }catch(e){ return null; } };
  const amdDays = (a, b) => { try{ const A = faToDate(a), B = faToDate(b); return A && B ? Math.round((B - A) / 864e5) : null; }catch(e){ return null; } };
  const amdTm = v => { try{ return arToman(v); }catch(e){ return toFa(Math.round((+v || 0) / 10).toLocaleString('en-US')); } };
  /* جدول بها پیش از الحاقیهٔ n (برای «بهای قبلی» هر ردیف تغییرکرده) */
  function cbhBefore(key, n){
    const out = (cbh.get(key) || []).map(x => Object.assign({}, x));
    amdTblNs(key).filter(m => m < n).forEach(m => amdApply(out, key, m, false));
    return out;
  }
  /* جزئیات هر الحاقیه — هر تغییر با «از ← به» */
  function amdDetail(x, grp, main){
    const n = cctAddV(x), key = cendKey(main), o = amdMeta.get(key + '#A' + n) || {};
    const endOf = y => normDate(String(cEndRaw(y) || '')) || '';
    let prevEnd = endOf(main); grp.filter(y => cctAddV(y) && cctAddV(y) < n).forEach(y => { const e2 = endOf(y); if(e2 && (!prevEnd || faToDate(e2) > faToDate(prevEnd))) prevEnd = e2; });
    const end = endOf(x);
    const amtOf = y => (moneyNum2(pick(y, AD.cAmount)) || 0) * (cctAddV(y) ? amdSign(y) : 1);
    const before = amtOf(main) + grp.filter(y => cctAddV(y) && cctAddV(y) < n).reduce((t, y) => t + amtOf(y), 0);
    const amt = moneyNum2(pick(x, AD.cAmount)) || 0, sg = amdSign(x);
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
    const rate0 = (function(){ try{ return EF.rate || +((cendCfg.get(mkey) || {}).rate) || Math.round((T.total || 0) * 10 * CEND_DEF_RATE) || 0; }catch(e){ return 0; } })();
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
    B.addEventListener('change', e => { const fi = e.target.closest && e.target.closest('[data-amdfile]'); if(!fi) return; upAdd(fi.files); fi.value = ''; });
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
      const base = (T.total || 0) + (sel.has('m') ? sign * (moneyNum2(g('amt')) || 0) : 0), fR = B.querySelector('[data-amd="advR"]'), fA = B.querySelector('[data-amd="adv"]'); if(!fR || !fA || !base) return;
      if(k === 'advR' || (k === 'amt' && fR.value.trim())){ const r = parseFloat(toEn(fR.value).replace(/[^\d.]/g, '')); fA.value = isFinite(r) ? toFa(Math.round(base * r / 100).toLocaleString('en-US')) : ''; }
      else if(k === 'adv'){ const a = moneyNum2(fA.value) || 0; fR.value = a ? toFa(Math.round(a / base * 10000) / 100) : ''; } });
    const hint = () => { bCalc();
      const ht = B.querySelector('[data-amdh="t"]'), e2 = normDate(toEn(g('end')));
      if(ht) ht.textContent = e2 && E.end ? (() => { const d = amdDays(E.end, e2); return 'از ' + toFa(E.end) + ' به ' + toFa(e2) + (d ? ' · ' + (d > 0 ? toFa(d) + ' روز تمدید' : toFa(-d) + ' روز کوتاه‌تر') : ''); })() : (E.end ? 'اتمام ' + pre + ' ' + toFa(E.end) : '');
      const hm = B.querySelector('[data-amdh="m"]'), a = moneyNum2(g('amt')) || 0;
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
      const nv = t.closest('[data-amdsv]'); if(nv){ nv.parentNode.querySelectorAll('[data-amdsv]').forEach(x => x.classList.toggle('on', x === nv)); return; }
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
      const advP = sel.has('a') && g('advP') !== '' ? parseFloat(toEn(g('advP')).replace(/[^\d.]/g, '')) : NaN, advA = sel.has('a') ? (moneyNum2(g('adv')) || 0) : 0;
      if(sel.has('a') && advA && advA < 1000){ bad('مبلغ پیش‌پرداخت خیلی کم است؛ اگر درصد است، در «درصد پیش‌پرداخت» بنویسید.', fld('adv')); return; }
      if(sel.has('a') && !isFinite(advP) && !advA){ bad('درصد استهلاک یا مبلغ تازهٔ پیش‌پرداخت را بنویسید.', fld('advP')); return; }
      if(sel.has('a') && isFinite(advP) && (advP < 0 || advP > 100)){ bad('درصد پیش‌پرداخت باید بین ۰ و ۱۰۰ باشد.', fld('advP')); return; }
      const rate = sel.has('j') ? (moneyNum2(g('rate')) || 0) : 0;
      if(sel.has('j') && !rate){ bad('نرخ روزانهٔ تازهٔ جریمه را بنویسید.', fld('rate')); return; }
      const end = sel.has('t') ? normDate(toEn(g('end'))) : '';
      if(sel.has('t') && !end){ bad('تاریخ اتمام جدید را بنویسید (مثل ۱۴۰۵/۱۲/۲۹).', fld('end')); return; }
      const amt = sel.has('m') ? (moneyNum2(g('amt')) || 0) : 0;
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
    const amt = S ? S.amt : moneyNum2(pick(r, AD.cAmount));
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
  /* ====== عوض شدن شمارهٔ قرارداد ======
     داده‌های جانبی قرارداد با شمارهٔ قرارداد کلید خورده‌اند: اتمام و جریمه، جدول بها (اصل و الحاقیه‌ها)، مشخصات الحاقیه‌ها،
     شرایط (حسن انجام کار، پیش‌پرداخت) و مبالغ صورت وضعیت‌ها؛ ردیف‌های الحاقیه و صورت وضعیت‌ها هم شمارهٔ قرارداد را دارند.
     ۱) پیش از ذخیره: اگر شمارهٔ تازه مال قرارداد دیگری است، ذخیره رد می‌شود (وگرنه داده‌های دو قرارداد قاطی می‌شوند).
     ۲) فرم‌ها داده‌های جانبی را با کلید فعلی (شمارهٔ قدیم) ذخیره می‌کنند.
     ۳) بعد از ذخیرهٔ موفق ردیف، همه‌چیز یک‌جا به کلید تازه می‌رود: اول نوشتن در کلید تازه، بعد پاک کردن قدیمی (بی از دست رفتن داده). */
  window.ctNoTaken = (id, oldNo, newNo) => {
    const k = window.cendKeyOfNo(newNo); if(!k || k === window.cendKeyOfNo(oldNo)) return null;
    return cctRows().find(r => cctNoK(r) === k && String(pick(r, AD.id) || '') !== String(id || '')) || null;
  };
  async function ctKeyMove(oldK, newK){
    if(!oldK || !newK || oldK === newK) return;
    try{ await cendLoad(); }catch(e){} try{ await cbhLoad(); }catch(e){} try{ await amdLoad(); }catch(e){}
    const sub = k => k === oldK || k.indexOf(oldK + '#A') === 0, to = k => newK + k.slice(oldK.length);
    if(cendCfg.has(oldK)){ await cendSave(newK, cendCfg.get(oldK)); await cendSave(oldK, null); }
    for(const k of Array.from(cbh.keys()).filter(sub)){ await cbhSave(to(k), cbh.get(k)); await cbhSave(k, []); }
    for(const k of Array.from(amdMeta.keys()).filter(sub)){ await amdSave(to(k), amdMeta.get(k)); await amdSave(k, null); }
  }
  window.ctRenameApply = async (id, o, n) => {
    const main = cctRows().find(r => String(pick(r, AD.id) || '') === String(id)); if(main && cctAddV(main)) return;
    const oK = window.cendKeyOfNo(o.no), nK = window.cendKeyOfNo(n.no);
    const sameNo = oK === nK, sameT = normName(String(o.t || '')) === normName(String(n.t || ''));
    if(sameNo && (oK || sameT)) return;
    await ctKeyMove(oK || ('#' + id), nK || ('#' + id));
    try{ if(window.sfKeyMove) await window.sfKeyMove(window.sfCKey(o.no, o.t), window.sfCKey(n.no, n.t)); }catch(e){}
    /* ردیف‌های همان قرارداد: الحاقیه‌ها و صورت وضعیت‌ها */
    const ups = [];
    (adminAll || []).forEach(a => { const r = a.row; if(!r || (a.kind === 'contract' && String(pick(r, AD.id) || '') === String(id))) return;
      if(a.kind === 'contract' && oK && !sameNo && cctNoK(r) === oK) ups.push([a.kind, r, {'شماره قرارداد': n.no}]);
      if(a.kind === 'statement'){ const sk = window.cendKeyOfNo(pick(r, AD.sCno));
        if(oK && !sameNo && sk === oK) ups.push([a.kind, r, {'شماره قرارداد': n.no}]);
        else if(!oK && !sk && !sameT && normName(String(pick(r, AD.sName) || '')) === normName(String(o.t || ''))) ups.push([a.kind, r, {'نام قرارداد': n.t}]); } });
    for(const [kind, r, v] of ups){ try{ if(await sendAction({action: 'update', target: kind, id: pick(r, AD.id), values: v})) Object.keys(v).forEach(k => setCell(r, k, v[k])); }catch(e){} }
    try{ clearNetCache(); }catch(e){}
  };
  function cbhHtml(r){
    /* فرم ثبت تازه (بی شناسه): جدول با کلید موقت و بی دکمهٔ ثبت؛ با ثبت خود قرارداد ذخیره می‌شود */
    const isNew = !!(r && r.__new);
    const isA = !!(r && !r.__k && !isNew && pick(r, AD.id) && cctAddV(r));
    const k = isNew ? '__new' : ((r && r.__k) || (isA ? cendKey(r) + '#A' + cctAddV(r) : cendKey(r))), ed = can('write.adm');
    /* ردیف‌ها به ترتیب گروه: تأمین، اجرا، بدون تفکیک (ردیف‌های قدیمی) — شمارهٔ data-cbhi همان جای ردیف در همین ترتیب است */
    const L = cbhGroup(isNew ? (r.__rows || []) : (cbh.get(k) || []));
    const ro = ed ? '' : ' readonly', fmt = v => v ? toFa(Math.round(v).toLocaleString('en-US')) : '—', amt = x => (cbhMoney(x.p) || 0) * (cbhMoney(x.q) || 0);
    const tot = L.reduce((t, x) => t + amt(x), 0);
    const row = (x, i) => '<div class="cbh-r" data-cbhi="' + i + '" data-cbht="' + (x.t || '') + '"><input type="text" data-cbh="c" value="' + esc(x.c ? toFa(x.c) : '') + '" placeholder="۰۱"' + ro + '>'
      + '<input type="text" data-cbh="n" value="' + esc(x.n || '') + '" placeholder="' + (x.t === 's' ? 'مثلاً رنگ اپوکسی' : 'مثلاً اجرای رنگ اپوکسی') + '" list="qtItList" title="' + esc(x.n || '') + '"' + ro + '>'
      + '<input type="text" data-cbh="u" value="' + esc(x.u || '') + '" placeholder="m²" list="cbhUList"' + ro + '>'
      + '<input type="text" inputmode="numeric" class="money-in" data-cbh="p" value="' + esc(x.p ? toFa(Math.round(cbhMoney(x.p)).toLocaleString('en-US')) : '') + '" placeholder="ریال"' + ro + '>'
      + '<input type="text" inputmode="decimal" data-cbh="q" value="' + esc(x.q !== '' && x.q != null ? toFa(x.q) : '') + '" placeholder="مقدار"' + ro + '>'
      + '<output class="cbh-sum">' + fmt(amt(x)) + '</output>'
      + (ed ? '<span class="cbh-ra"><button type="button" class="cbh-sw" data-cbhsw="' + i + '" title="' + (x.t === 's' ? 'انتقال به جدول اجرا' : 'انتقال به جدول تأمین') + '" aria-label="' + (x.t === 's' ? 'انتقال به جدول اجرا' : 'انتقال به جدول تأمین') + '">' + CBH_IC.sw + '</button><button type="button" class="sp-x" data-cbhrm="' + i + '" aria-label="حذف ردیف">×</button></span>' : '<span></span>') + '</div>';
    let ix = 0;
    const sec = t => { const R = L.filter(x => (x.t || '') === t); if(t === '' && !R.length) return ''; const sub = R.reduce((a, x) => a + amt(x), 0);
      return '<div class="cbh-g' + (t ? '' : ' lg') + '" data-cbhg="' + t + '"><span class="cbh-gt0"><b>' + CBH_TY_T[t] + '</b><small>' + toFa(R.length) + ' ردیف · ' + CBH_TY_S[t] + '</small></span>'
        + (t ? '<output class="cbh-gs" data-cbhgs="' + t + '">' + fmt(sub) + '</output>' : (ed ? '<span class="cbh-mv"><button type="button" data-cbhall="s">همه به تأمین</button><button type="button" data-cbhall="i">همه به اجرا</button></span>' : ''))
        + '</div>'
        + R.map(x => row(x, ix++)).join('')
        + (ed && t ? '<button type="button" class="cbh-add" data-cbhadd="' + t + '">+ ردیف ' + CBH_TY[t] + '</button>' : (!R.length ? '<div class="cbh-emp">ردیفی ثبت نشده</div>' : '')); };
    return '<div class="cbh' + (isNew ? ' cbh-new' : '') + '" data-cbhk="' + esc(k) + '"' + (isNew ? ' data-cbhnew="1"' : '') + '><div class="cbh-h"><b>' + (isA || /#A\d+$/.test(k) ? 'تغییرات جدول بها در این الحاقیه' : 'جدول بهای قرارداد') + '</b>'
      + '<em>دو جدول جدا: تأمین (خرید و تحویل مصالح و تجهیزات) و اجرا (دستمزد و عملیات). متره و صورت وضعیت بها را از همین‌جا می‌گیرند. می‌توانید ستون‌ها را از اکسل کپی و در «شرح» بچسبانید.</em></div>'
      + '<div class="cbh-t"><div class="cbh-r cbh-th"><span>کد</span><span>شرح ردیف</span><span>واحد</span><span>بهای واحد (ریال)</span><span>مقدار برآورد</span><span>جمع (ریال)</span><span></span></div>'
      + sec('') + sec('s') + sec('i')
      + '<div class="cbh-r cbh-tot"><span></span><span>جمع کل برآورد</span><span></span><span></span><span></span><output class="cbh-gt">' + fmt(tot) + '</output><span></span></div></div>'
      + '<datalist id="cbhUList">' + ['m²', 'm', 'm³', 'عدد', 'kg', 'ton', 'دستگاه', 'مجموعه'].map(v => '<option value="' + v + '">').join('') + '</datalist>'
      + (ed ? '<div class="cbh-tl"><button type="button" class="cbh-tb" data-cbhxl="1">' + CBH_IC.dl + 'فرم اکسل</button>'
          + '<label class="cbh-tb">' + CBH_IC.up + 'بارگذاری اکسل<input type="file" accept=".xlsx,.xls,.csv" data-cbhup="1" hidden></label>'
          + '<span class="cbh-adj"><span>تعدیل کلی</span><input type="text" inputmode="decimal" data-cbhpct="1" placeholder="۱۰"><i>٪</i><button type="button" data-cbhadj="1">اعمال</button></span></div>' : '')
      + (ed ? '<div class="cbh-a"><span></span>' + (isNew ? '<small class="cbh-nt">با ثبت قرارداد ذخیره می‌شود</small>' : '<button type="button" class="mx-btn pri" data-cbhsave="1">ثبت جدول بها</button>') + '</div>' : '')
      + '</div>';
  }
  function cbhRead(box){
    return Array.from(box.querySelectorAll('[data-cbhi]')).map(row => { const v = n => String((row.querySelector('[data-cbh="' + n + '"]') || {}).value || '').trim();
      const q = toEn(v('q')).replace(/[,٬\s]/g, '').replace('٫', '.'); return Object.assign({c: toEn(v('c')), n: v('n'), u: v('u'), p: v('p') ? cbhMoney(v('p')) : ''}, q !== '' && isFinite(+q) ? {q: +q} : {}, row.dataset.cbht ? {t: row.dataset.cbht} : {}); }).filter(x => x.n || x.c || x.p);
  }
  function cbhReadAll(box){
    return Array.from(box.querySelectorAll('[data-cbhi]')).map(row => { const v = n => String((row.querySelector('[data-cbh="' + n + '"]') || {}).value || '').trim();
      const q = toEn(v('q')).replace(/[,٬\s]/g, '').replace('٫', '.'); return Object.assign({c: toEn(v('c')), n: v('n'), u: v('u'), p: v('p') ? cbhMoney(v('p')) : ''}, q !== '' && isFinite(+q) ? {q: +q} : {}, row.dataset.cbht ? {t: row.dataset.cbht} : {}); });
  }
  /* جمع هر ردیف، جمع هر جدول و جمع کل، هم‌زمان با تایپ */
  function cbhTotals(box){
    let gt = 0; const G = {s: 0, i: 0}, fmt = v => v ? toFa(Math.round(v).toLocaleString('en-US')) : '—';
    box.querySelectorAll('[data-cbhi]').forEach(row => { const p = cbhMoney((row.querySelector('[data-cbh="p"]') || {}).value), q = cbhMoney((row.querySelector('[data-cbh="q"]') || {}).value), o = row.querySelector('.cbh-sum');
      const v = p && q ? p * q : 0; gt += v; if(G[row.dataset.cbht] != null) G[row.dataset.cbht] += v; if(o) o.textContent = fmt(v); });
    box.querySelectorAll('[data-cbhgs]').forEach(o => { o.textContent = fmt(G[o.dataset.cbhgs]); });
    const g = box.querySelector('.cbh-gt'); if(g) g.textContent = fmt(gt);
    return gt;
  }
  function cbhPaint(box, L){
    const k = box.dataset.cbhk; if(!k) return;
    if(box.dataset.cbhnew){ const tmp = document.createElement('div'); tmp.innerHTML = cbhHtml({__new: 1, __rows: L}); const nb = tmp.firstChild; box.replaceWith(nb); cbhSyncAmt(nb); return; }
    const keep = cbh.get(k); cbh.set(k, L); const tmp = document.createElement('div'); tmp.innerHTML = cbhHtml({__k: k}); if(keep) cbh.set(k, keep); else cbh.delete(k);
    box.replaceWith(tmp.firstChild);
  }
  document.addEventListener('click', async e => {
    const box = e.target.closest && e.target.closest('.cbh'); if(!box) return;
    /* ردیف خالی تازه در همان جدول (تأمین یا اجرا)؛ ردیف خالی در خواندن نادیده گرفته می‌شود، پس جدا نگه داشته و دوباره افزوده می‌شود */
    const ad = e.target.closest('[data-cbhadd]'); if(ad){ const t = ad.dataset.cbhadd, L = cbhRead(box); L.push({t, c: '', n: '', u: '', p: ''}); const k = box.dataset.cbhk; cbhPaint(box, L);
      const nb = Array.from(document.querySelectorAll('.cbh')).find(b => b.dataset.cbhk === k) || document; const N = nb.querySelectorAll('[data-cbht="' + t + '"] [data-cbh="n"]'); if(N.length) N[N.length - 1].focus(); return; }
    const sw = e.target.closest('[data-cbhsw]'); if(sw){ const row = sw.closest('[data-cbhi]'), L = cbhReadAll(box), i = Array.from(box.querySelectorAll('[data-cbhi]')).indexOf(row); if(L[i]){ L[i].t = L[i].t === 's' ? 'i' : 's'; cbhPaint(box, L.filter(x => x.n || x.c || x.p)); } return; }
    const al = e.target.closest('[data-cbhall]'); if(al){ const L = cbhRead(box).map(x => x.t ? x : Object.assign({}, x, {t: al.dataset.cbhall})); cbhPaint(box, L); return; }
    const rm = e.target.closest('[data-cbhrm]'); if(rm){ const row = rm.closest('[data-cbhi]'); if(row) row.remove(); cbhTotals(box); return; }
    const sv = e.target.closest('[data-cbhsave]'); if(sv){
      sv.disabled = true; const L = cbhRead(box);
      try{ await cbhSave(box.dataset.cbhk, L); try{ shrToast('جدول بها ثبت شد · ' + toFa(L.length) + ' ردیف'); }catch(er){} try{ window.qtRender && document.getElementById('qtBody') && qtRender(); }catch(er){} }
      catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); }
      sv.disabled = false; return;
    }
  });
  /* جمع هر ردیف و جمع کل برآورد، هم‌زمان با تایپ */
  document.addEventListener('input', e => { const inp = e.target.closest && e.target.closest('.cbh [data-cbh="p"], .cbh [data-cbh="q"]'); if(!inp) return;
    const box = inp.closest('.cbh'), gt = cbhTotals(box); cbhSyncAmt(box, gt);
    /* پیش‌پرداخت بر یک بخش: پایهٔ درصد همان جمع جدول است */
    try{ const root = box.closest('.af, .ab-admf, form') || document; root.querySelectorAll('.cadv').forEach(b => window.cadvSync && window.cadvSync(b, 'amt')); }catch(er){} });
  /* مبلغ قرارداد از جمع جدول بها (اگر مبلغ را خود کاربر ننوشته باشد) */
  function cbhSyncAmt(box, gt){
    try{
      if(box.dataset.cbhk && /#A\d+$/.test(box.dataset.cbhk)) return;
      if(gt == null) gt = cbhRead(box).reduce((t, x) => t + (cbhMoney(x.p) || 0) * (cbhMoney(x.q) || 0), 0);
      const f = box.closest('.cct-full, .ctdk-form, .cct-ed, form, .modal, .adm-form, .nx-form, #panelAdmin') || document; if(!gt) return;
      const a = f.querySelector('.a-cAmount, [data-cck="amt"]'); if(!a) return;
      if(a.value.trim() && a.dataset.cbhAuto !== '1') return;
      a.value = toFa(Math.round(gt).toLocaleString('en-US')); a.dataset.cbhAuto = '1'; a.title = 'از جمع جدول بها';
      a.dispatchEvent(new Event('input', {bubbles: true})); a.dataset.cbhAuto = '1';
    }catch(e){}
  }
  window.cbhSyncAmt = cbhSyncAmt;
  document.addEventListener('input', e => { const a = e.target; if(a && a.matches && a.matches('.a-cAmount, [data-cck="amt"]') && e.isTrusted) a.dataset.cbhAuto = ''; }, true);
  window.cbhSaveKey = cbhSave;
  /* چسباندن چند ردیف از اکسل: «کد ⇥ شرح ⇥ واحد ⇥ بها» یا «شرح ⇥ واحد ⇥ بها» */
  document.addEventListener('paste', e => {
    const inp = e.target.closest && e.target.closest('.cbh [data-cbh]'); if(!inp) return;
    const tx = (e.clipboardData && e.clipboardData.getData('text')) || ''; if(tx.indexOf('\t') === -1 && tx.trim().indexOf('\n') === -1) return;
    e.preventDefault();
    const box = inp.closest('.cbh'), L = cbhRead(box), ty = (inp.closest('[data-cbht]') || {dataset: {}}).dataset.cbht || '', n0 = L.length;
    tx.split(/\r?\n/).map(l => l.split('\t').map(c => c.trim())).filter(c => c.some(Boolean)).forEach(c => {
      const num = v => /^[\d٠-٩۰-۹,٬.\s]+$/.test(v || '');
      if(c.length >= 4) L.push({c: toEn(c[0]), n: c[1], u: c[2], p: cbhMoney(c[3])});
      else if(c.length === 3) L.push(num(c[2]) ? {c: '', n: c[0], u: c[1], p: cbhMoney(c[2])} : {c: toEn(c[0]), n: c[1], u: c[2], p: ''});
      else L.push({c: '', n: c[0], u: '', p: num(c[1]) ? cbhMoney(c[1]) : ''});
    });
    if(ty) L.slice(n0).forEach(x => { x.t = ty; });
    cbhPaint(box, L);
  });
  /* ====== تعدیل درصدی و اکسل جدول بها ====== */
  const CBH_IC = {
    sw: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4v16M4 7l3-3 3 3M17 20V4M14 17l3 3 3-3"/></svg>',
    dl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19h14"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 19h14"/></svg>'};
  const cbhPct = v => { const n = parseFloat(toEn(String(v || '')).replace(/[^\d.\-]/g, '')); return isFinite(n) ? n : NaN; };
  /* بها بعد از تعدیل: گرد به ریال */
  const cbhAdjP = (p, pct) => p === '' || p == null ? p : Math.round(cbhMoney(p) * (1 + pct / 100));
  window.cbhAdjP = cbhAdjP;
  /* SheetJS معمولی (خواندن) و نسخهٔ قالب‌دار xlsx-js-style (فقط ساختن فرم) — جدا از هم؛ نسخهٔ قالب‌دار در دامنهٔ خودش بارگذاری می‌شود تا XLSX سایت عوض نشود */
  function xlBase(){ return window.XLSX ? Promise.resolve(window.XLSX) : new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'lib/xlsx-0.18.5.full.min.js'; sc.onload = () => ok(window.XLSX); sc.onerror = no; document.head.appendChild(sc); }); }
  let xlStyled = null;
  function xlStyle(){ return xlStyled || (xlStyled = fetch('lib/xlsx-js-style-1.2.0.min.js').then(r => { if(!r.ok) throw new Error('کتابخانهٔ اکسل بارگذاری نشد'); return r.text(); })
      .then(t => (new Function('var window = {}, module = undefined, define = undefined;\n' + t + '\n;return XLSX;'))()).catch(e => { xlStyled = null; throw e; })); }
  window.xlStyle = xlStyle;
  /* فرم اکسل جدول بها: سربرگ رنگی، راهنما، ستون‌های عددی با جداکنندهٔ هزارگان، راست‌به‌چپ؛ اگر جدول ردیف دارد همان‌ها در فرم می‌آیند */
  async function cbhXlForm(key, L){
    const X = await xlStyle();
    let main = null; try{ main = cctRows().find(x => cendKey(x) === key.replace(/#A\d+$/, '') && !cctAddV(x)); }catch(e){}
    const isA = /#A(\d+)$/.exec(key);
    const title = isA ? 'تغییرات جدول بهای الحاقیهٔ ' + toFa(isA[1]) : 'جدول بهای واحد قرارداد';
    const sub = [main ? 'قرارداد ' + toFa(pick(main, AD.cNo) || '') : '', main && pick(main, AD.cTitle) ? pick(main, AD.cTitle) : '', main && pick(main, AD.cParty) ? 'طرف: ' + pick(main, AD.cParty) : '', 'تاریخ ' + toFa(todayShamsi())].filter(Boolean).join('   ·   ');
    const F = 'Vazirmatn', NAV = '1F3A5F', ACC = '2F6F8F', LINE = 'D5DEE8', ZEB = 'F5F8FB', NOTE = 'EAF3F8';
    const bd = c => ({top: {style: 'thin', color: {rgb: c || LINE}}, bottom: {style: 'thin', color: {rgb: c || LINE}}, left: {style: 'thin', color: {rgb: c || LINE}}, right: {style: 'thin', color: {rgb: c || LINE}}});
    const cell = (v, st, t) => ({v: v == null ? '' : v, t: t || (typeof v === 'number' ? 'n' : 's'), s: st});
    const rows = [];
    const H = ['ردیف', 'نوع', 'کد', 'شرح ردیف کار', 'واحد', 'بهای واحد (ریال)', 'توضیحات'];
    const W = H.length;
    const fill = rgb => ({patternType: 'solid', fgColor: {rgb}});
    const rtl = {horizontal: 'right', vertical: 'center', readingOrder: 2, wrapText: true};
    const ctr = {horizontal: 'center', vertical: 'center', readingOrder: 2};
    const pad = (arr, st) => { while(arr.length < W) arr.push(cell('', st)); return arr; };
    rows.push(pad([cell(title, {font: {name: F, sz: 16, bold: true, color: {rgb: 'FFFFFF'}}, fill: fill(NAV), alignment: rtl})], {fill: fill(NAV)}));
    rows.push(pad([cell(sub, {font: {name: F, sz: 10.5, color: {rgb: 'DCE7F1'}}, fill: fill(NAV), alignment: rtl})], {fill: fill(NAV)}));
    rows.push(pad([cell('راهنما: از ردیف ۶ به پایین پر کنید. «بهای واحد» فقط عدد به ریال باشد (بدون حروف). کد برای ردیف‌های هم‌کد در الحاقیه‌ها لازم است. ردیف‌های خالی نادیده گرفته می‌شوند.',
      {font: {name: F, sz: 10, color: {rgb: '2F5770'}}, fill: fill(NOTE), alignment: rtl})], {fill: fill(NOTE)}));
    rows.push(pad([cell('', {})], {}));
    rows.push(H.map(h => cell(h, {font: {name: F, sz: 11, bold: true, color: {rgb: 'FFFFFF'}}, fill: fill(ACC), alignment: ctr, border: bd(ACC)})));
    const data = cbhGroup(L || []).map(x => ({t: x.t ? CBH_TY[x.t] : '', c: x.c || '', n: x.n || '', u: x.u || '', p: x.p !== '' && x.p != null ? cbhMoney(x.p) : ''}));
    const N = Math.max(data.length + 15, 40);
    for(let i = 0; i < N; i++){
      const x = data[i] || {t: '', c: '', n: '', u: '', p: ''}, z = i % 2 ? fill(ZEB) : fill('FFFFFF');
      const base = {font: {name: F, sz: 11, color: {rgb: '1B2733'}}, fill: z, border: bd()};
      rows.push([
        cell(i + 1, Object.assign({}, base, {font: {name: F, sz: 10, color: {rgb: '8A97A6'}}, alignment: ctr}), 'n'),
        cell(x.t, Object.assign({}, base, {alignment: ctr})),
        cell(x.c ? (isFinite(+x.c) && String(+x.c) === String(x.c) ? +x.c : String(x.c)) : '', Object.assign({}, base, {alignment: ctr})),
        cell(x.n, Object.assign({}, base, {alignment: rtl})),
        cell(x.u, Object.assign({}, base, {alignment: ctr})),
        x.p !== '' ? cell(x.p, Object.assign({}, base, {alignment: {horizontal: 'left', vertical: 'center'}, numFmt: '#,##0', font: {name: F, sz: 11, bold: true, color: {rgb: '1B2733'}}}), 'n')
                   : cell('', Object.assign({}, base, {numFmt: '#,##0'})),
        cell('', Object.assign({}, base, {alignment: rtl}))]);
    }
    const ws = X.utils.aoa_to_sheet(rows.map(r => r.map(c => c.v)));
    rows.forEach((r, ri) => r.forEach((c, ci) => { const ad = X.utils.encode_cell({r: ri, c: ci}); if(!ws[ad]) ws[ad] = {t: 's', v: ''}; ws[ad].s = c.s; if(c.t === 'n' && c.v !== '') ws[ad].t = 'n'; if(c.s && c.s.numFmt) ws[ad].z = c.s.numFmt; }));
    ws['!merges'] = [0, 1, 2].map(r => ({s: {r, c: 0}, e: {r, c: W - 1}}));
    ws['!cols'] = [{wch: 6}, {wch: 9}, {wch: 9}, {wch: 38}, {wch: 8}, {wch: 16}, {wch: 15}];
    ws['!margins'] = {left: 0.4, right: 0.4, top: 0.5, bottom: 0.5, header: 0.2, footer: 0.2};
    ws['!rows'] = [{hpt: 34}, {hpt: 22}, {hpt: 46}, {hpt: 8}, {hpt: 28}].concat(Array.from({length: N}, () => ({hpt: 22})));
    ws['!autofilter'] = {ref: 'A5:G' + (5 + N)};
    /* برگهٔ راهنما */
    const U = ['m²', 'm', 'm³', 'عدد', 'kg', 'ton', 'دستگاه', 'مجموعه', 'سرویس', 'متر طول'];
    const g = [[cell('راهنمای پر کردن فرم', {font: {name: F, sz: 14, bold: true, color: {rgb: 'FFFFFF'}}, fill: fill(NAV), alignment: rtl}), cell('', {fill: fill(NAV)})],
      ...[['نوع', '«تأمین» برای خرید و تحویل مصالح و تجهیزات، «اجرا» برای دستمزد و عملیات اجرایی و نصب. خالی = بدون تفکیک.'], ['کد', 'شمارهٔ ردیف در فهرست بها (مثلاً ۰۱۰۱). در الحاقیه، ردیف هم‌کد بهای ردیف اصلی را عوض می‌کند.'],
          ['شرح ردیف کار', 'عنوان کامل کار، همان‌طور که در قرارداد آمده است.'],
          ['واحد', 'یکی از واحدهای برگهٔ «واحدها»؛ مثلاً m² یا m³.'],
          ['بهای واحد (ریال)', 'فقط عدد. جداکنندهٔ هزارگان را خود اکسل می‌گذارد.'],
          ['توضیحات', 'اختیاری؛ در سامانه خوانده نمی‌شود.']].map((r, i) => [cell(r[0], {font: {name: F, sz: 11, bold: true, color: {rgb: '1F3A5F'}}, fill: fill(i % 2 ? ZEB : 'FFFFFF'), border: bd(), alignment: rtl}),
            cell(r[1], {font: {name: F, sz: 10.5, color: {rgb: '33475B'}}, fill: fill(i % 2 ? ZEB : 'FFFFFF'), border: bd(), alignment: rtl})]),
      [cell('', {}), cell('', {})],
      [cell('واحدها', {font: {name: F, sz: 11, bold: true, color: {rgb: 'FFFFFF'}}, fill: fill(ACC), alignment: ctr, border: bd(ACC)}), cell('', {fill: fill(ACC)})],
      ...U.map((u, i) => [cell(u, {font: {name: F, sz: 11}, alignment: ctr, border: bd(), fill: fill(i % 2 ? ZEB : 'FFFFFF')}), cell('', {})])];
    const ws2 = X.utils.aoa_to_sheet(g.map(r => r.map(c => c.v)));
    g.forEach((r, ri) => r.forEach((c, ci) => { const ad = X.utils.encode_cell({r: ri, c: ci}); if(!ws2[ad]) ws2[ad] = {t: 's', v: ''}; ws2[ad].s = c.s; }));
    ws2['!cols'] = [{wch: 20}, {wch: 70}]; ws2['!merges'] = [{s: {r: 0, c: 0}, e: {r: 0, c: 1}}]; ws2['!rows'] = [{hpt: 30}];
    const wb = X.utils.book_new();
    X.utils.book_append_sheet(wb, ws, 'جدول بها'); X.utils.book_append_sheet(wb, ws2, 'راهنما');
    wb.Workbook = {Views: [{RTL: true}]};
    const nm = (isA ? 'الحاقیه ' + toFa(isA[1]) + ' - ' : '') + 'جدول بها' + (main && pick(main, AD.cNo) ? ' - ' + toFa(pick(main, AD.cNo)) : '') + '.xlsx';
    const buf = X.write(wb, {type: 'array', bookType: 'xlsx', cellStyles: true});
    const url = URL.createObjectURL(new Blob([buf], {type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
    const a = document.createElement('a'); a.href = url; a.download = nm; document.body.appendChild(a); a.click(); a.hidden = true; setTimeout(() => { URL.revokeObjectURL(url); a.parentNode && a.parentNode.removeChild(a); }, 1500);
  }
  window.cbhXlForm = cbhXlForm;
  /* خواندن اکسل: سرستون‌ها از روی نام پیدا می‌شوند (کد، شرح، واحد، بها)؛ فرم خود سامانه یا هر اکسل دیگری */
  async function cbhXlRead(file){
    const X = await xlBase();
    const wb = X.read(await file.arrayBuffer(), {type: 'array'});
    const ws = wb.Sheets[wb.SheetNames.find(n => /بها|price|boq/i.test(n)) || wb.SheetNames[0]];
    const A = X.utils.sheet_to_json(ws, {header: 1, raw: true, defval: ''});
    const nk = v => toEn(String(v == null ? '' : v)).replace(/\s+/g, '').toLowerCase();
    let hi = -1, col = {};
    for(let i = 0; i < Math.min(A.length, 25) && hi < 0; i++){
      const r = A[i].map(nk), f = re => r.findIndex(c => re.test(c));
      const n = f(/شرح|عنوان|description|desc|item/), p = f(/بها|قیمت|فی|price|rate/);
      if(n !== -1 && p !== -1){ hi = i; col = {c: f(/^کد|شماره|code|^no$/), n, u: f(/واحد|unit/), p, t: f(/^نوع|type/)}; }
    }
    const out = [];
    const num = v => typeof v === 'number' ? v : cbhMoney(v);
    (hi >= 0 ? A.slice(hi + 1) : A).forEach(r => {
      let x;
      if(hi >= 0) x = {c: col.c >= 0 ? toEn(String(r[col.c] || '')).trim() : '', n: String(r[col.n] || '').trim(), u: col.u >= 0 ? String(r[col.u] || '').trim() : '', p: r[col.p] === '' ? '' : num(r[col.p])};
      else{ const c = r.map(v => String(v == null ? '' : v).trim()); if(c.filter(Boolean).length < 2) return; x = c.length >= 4 ? {c: toEn(c[0]), n: c[1], u: c[2], p: num(c[3])} : {c: '', n: c[0], u: c[1] || '', p: num(c[2] || '')}; }
      if(!x.n && !x.c) return;
      if(hi >= 0 && col.t >= 0){ const t = cbhTyOf(r[col.t]); if(t) x.t = t; }
      if(x.p === 0 && !String(r[col.p] || '').trim()) x.p = '';
      out.push(x);
    });
    return out;
  }
  /* پیش‌نمایش و انتخاب: جایگزینی کل جدول یا ادغام (هم‌کدها به‌روز، بقیه افزوده) */
  function cbhXlPreview(box, L){
    const k = box.dataset.cbhk, cur = cbhRead(box);
    const bad = L.filter(x => x.p === '' || !isFinite(+x.p)).length;
    const dup = L.filter(x => cur.some(y => amdRowSame(y, x))).length;
    const m = amdShell('بارگذاری از اکسل', toFa(L.length) + ' ردیف خوانده شد', 'amdX');
    m.body.innerHTML = '<div class="xlp-s"><span><b>' + toFa(L.length) + '</b><small>ردیف</small></span><span><b>' + toFa(dup) + '</b><small>هم‌کد با جدول فعلی</small></span><span class="' + (bad ? 'w' : '') + '"><b>' + toFa(bad) + '</b><small>بدون بها</small></span></div>'
      + '<div class="amd-et">' + '<div class="amd-er amd-eh xlp"><span>کد</span><span>شرح</span><span>واحد</span><span>بهای واحد (ریال)</span></div>'
      + L.slice(0, 60).map(x => '<div class="amd-er xlp' + (x.p === '' ? ' bad' : '') + '"><span>' + esc(x.c ? toFa(x.c) : '—') + '</span><span>' + esc(x.n) + '</span><span>' + esc(x.u || '') + '</span><span><b>' + (x.p !== '' ? amdMn(x.p) : '—') + '</b></span></div>').join('')
      + (L.length > 60 ? '<div class="amd-er xlp more"><span></span><span>و ' + toFa(L.length - 60) + ' ردیف دیگر</span></div>' : '') + '</div>';
    m.foot.hidden = false;
    m.foot.innerHTML = '<button type="button" class="mini" data-amdx="1">انصراف</button>'
      + (cur.length ? '<button type="button" class="mini" data-xlgo="merge">ادغام با جدول فعلی</button>' : '')
      + '<button type="button" class="mini go" data-xlgo="rep">' + (cur.length ? 'جایگزینی کل جدول' : 'ثبت جدول') + '</button>';
    m.bg.addEventListener('click', async e => {
      const b = e.target.closest('[data-xlgo]'); if(!b) return;
      let R;
      if(b.dataset.xlgo === 'merge'){ R = cur.slice(); L.forEach(x => { const i = R.findIndex(y => amdRowSame(y, x)); if(i !== -1) R[i] = Object.assign({}, R[i], x); else R.push(x); }); }
      else R = L.slice();
      b.disabled = true;
      try{ await cbhSave(k, R); m.close(); const live = document.querySelector('.cbh[data-cbhk="' + CSS.escape(k) + '"]'); if(live) cbhPaint(live, R);
        try{ shrToast('جدول بها از اکسل ثبت شد · ' + toFa(R.length) + ' ردیف'); }catch(er){} try{ window.qtRender && document.getElementById('qtBody') && qtRender(); }catch(er){} }
      catch(err){ b.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(err)); }
    });
  }
  document.addEventListener('click', async e => {
    const box = e.target.closest && e.target.closest('.cbh'); if(!box) return;
    if(e.target.closest('[data-cbhxl]')){ const b = e.target.closest('[data-cbhxl]'); b.disabled = true;
      try{ await cbhXlForm(box.dataset.cbhk, cbhRead(box)); }catch(err){ showDialog('err', 'فرم ساخته نشد', friendlyErr(err)); } b.disabled = false; return; }
    if(e.target.closest('[data-cbhadj]')){
      const pct = cbhPct((box.querySelector('[data-cbhpct]') || {}).value);
      if(!isFinite(pct) || !pct){ showDialog('warn', 'درصد تعدیل', 'درصد را بنویسید؛ مثلاً ۱۲ برای افزایش ۱۲٪ یا ‎-5‎ برای کاهش.'); return; }
      const L = cbhRead(box); if(!L.some(x => x.p !== '')){ showDialog('warn', 'جدول خالی است', 'ردیفی با بها برای تعدیل نیست.'); return; }
      const n = L.filter(x => x.p !== '').length;
      if(!(await askConfirm('تعدیل کلی بها', 'همهٔ ' + toFa(n) + ' بهای واحد ' + (pct > 0 ? toFa(pct) + '٪ افزایش' : toFa(-pct) + '٪ کاهش') + ' پیدا کنند؟ بعد از بررسی «ثبت جدول بها» را بزنید.', 'اعمال تعدیل'))) return;
      cbhPaint(box, L.map(x => Object.assign({}, x, {p: cbhAdjP(x.p, pct)})));
      try{ shrToast('تعدیل ' + toFa(pct) + '٪ روی ' + toFa(n) + ' ردیف اعمال شد؛ برای ذخیره «ثبت جدول بها»'); }catch(er){}
    }
  });
  document.addEventListener('change', async e => {
    const inp = e.target; if(!inp || !inp.matches || !inp.matches('[data-cbhup]')) return;
    const box = inp.closest('.cbh'), f = inp.files && inp.files[0]; inp.value = ''; if(!box || !f) return;
    try{ const L = await cbhXlRead(f); if(!L.length){ showDialog('warn', 'ردیفی پیدا نشد', 'در فایل ستون «شرح» و «بهای واحد» پیدا نشد. از «فرم اکسل» استفاده کنید.'); return; } cbhXlPreview(box, L); }
    catch(err){ showDialog('err', 'فایل خوانده نشد', friendlyErr(err)); }
  });
  setTimeout(() => { cbhLoad(); }, 3200);
  /* وضعیت اتمام یک قرارداد (فقط ردیف اصلی؛ الحاقیه‌ها جزو همان گروه‌اند) */
  function ctrEndState(r, all){
    if(!r) return null;
    /* ۸۸۶: در فهرست و شمارش اسناد، قرارداد الحاقیه‌دار با آخرین الحاقیه‌اش (ردیف مؤثر) نماینده می‌شود؛
       همان ردیف وضعیت اتمام کل گروه را می‌گیرد تا قرارداد عقب‌افتاده در «نیاز به توجه» و بحرانی‌ها دیده شود. الحاقیه‌های قدیمی‌تر نه. */
    if(cctAddV(r)){ if(ctEffRow(r) !== r) return null; r = cctGrp(r, all).find(x => !cctAddV(x)); if(!r) return null; }
    let E; try{ E = cctEndOf(r, all); }catch(e){ return null; }
    if(!E || !E.end) return null;
    const k = cendKey(r), cfg = cendCfg.get(k) || {};
    const grp = cctNoK(r) ? cctGrp(r, all) : [r];
    const amt = grp.reduce((t, x) => t + (moneyNum2(pick(x, AD.cAmount)) || 0) * (cctAddV(x) ? amdSign(x) : 1), 0);
    let efR = 0; try{ efR = amdEffOf(k).rate || 0; }catch(e){}
    const rate = efR || +cfg.rate || Math.round(amt * CEND_DEF_RATE);
    const d = daysSince(E.end);
    if(d == null) return null;
    const over = d > 0 ? d : 0, left = d <= 0 ? -d : null;
    const level = cfg.done ? '' : over ? 'hot' : left <= CEND_HOT ? 'hot' : left <= CEND_NEAR ? 'warm' : '';
    return {k, end: E.end, by: E.by, over, left, done: !!cfg.done, doneAt: cfg.doneAt || '', rate, rateSet: !!+cfg.rate, amt,
      pen: cfg.done ? 0 : over * rate, level};
  }
  window.ctrEndState = ctrEndState;
  document.addEventListener('click', async e => {
    const b = e.target.closest && e.target.closest('[data-ctendack]'); if(!b) return;
    e.preventDefault(); e.stopPropagation();
    const r = (typeof admRowById === 'function') ? admRowById(b.dataset.ctendack, 'contract') : null; if(!r) return;
    const S = ctrEndState(r);
    if(!(await askConfirm('اعلام تکمیل قرارداد', 'کار این قرارداد تمام شده یا گذشتن از تاریخ اتمامش مهم نیست؟\n\nهشدار «بحرانی» و محاسبهٔ جریمهٔ تأخیر برای آن بسته می‌شود. (از «پروندهٔ پیمانکاران» دوباره باز می‌شود.)' + (S && S.pen ? '\n\nجریمهٔ محاسبه‌شده تا امروز: ' + arToman(S.pen) + ' تومان' : ''), 'اعلام تکمیل'))) return;
    b.disabled = true;
    try{ const k = cendKey(r), old = cendCfg.get(k) || {}; await cendSave(k, {done: true, doneAt: todayShamsi(), rate: +old.rate || 0}); }catch(err){ b.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(err)); return; }
    try{ shrToast('قرارداد تکمیل‌شده اعلام شد'); }catch(err){}
    try{ applyAdminFilters(); }catch(err){}
  }, true);
  /* متن کوتاه برای کارت و اعلان */
  function ctrEndMsg(S){
    if(!S || S.done || !S.level) return '';
    if(S.over) return toFa(S.over) + ' روز از اتمام قرارداد گذشته' + (S.pen ? ' · جریمهٔ تأخیر ' + arToman(S.pen) + ' تومان' : '');
    return S.left === 0 ? 'قرارداد امروز تمام می‌شود' : toFa(S.left) + ' روز تا اتمام قرارداد';
  }
  window.ctrEndMsg = ctrEndMsg;
  /* «ردیف مؤثر» قرارداد برای ترتیب، فیلتر، گروه‌بندی و «تمام‌شده‌ها ته فهرست»: آخرین الحاقیهٔ همان شماره.
     قرارداد الحاقیه‌دار با تاریخ و وضعیت جاری‌اش (آخرین الحاقیه) سنجیده می‌شود، نه با اصل قدیمی‌اش؛
     همهٔ اعضای یک گروه یک ردیف مؤثر دارند تا با هم بمانند. نمایش هر ردیف دست نمی‌خورد. */
  let ctEffMap = null;
  function ctEffRow(r){
    let nk = ''; try{ nk = cctNoK(r); }catch(e){} if(!nk) return r;
    if(!ctEffMap){ ctEffMap = new Map(); setTimeout(() => { ctEffMap = null; }, 0);
      try{ cctRows().forEach(x => { const k = cctNoK(x), v = cctAddV(x); if(!k || !v) return; const c = ctEffMap.get(k);
        if(!c || v > cctAddV(c) || (v === cctAddV(c) && (+toEn(String(pick(x,AD.id) || '')) || 0) > (+toEn(String(pick(c,AD.id) || '')) || 0))) ctEffMap.set(k, x); }); }catch(e){} }
    return ctEffMap.get(nk) || r;
  }
  window.admEff = (kind, r) => (kind === 'contract' && r ? ctEffRow(r) : r);
  /* شمارش اسناد: قرارداد و الحاقیه‌هایش یک سند حساب می‌شوند (با وضعیت آخرین الحاقیه)؛ بقیهٔ اسناد همان */
  window.admColl = L => { const seen = new Set(), out = [];
    (L || []).forEach(x => { if(!x || x.kind !== 'contract' || !x.row){ out.push(x); return; } let k = ''; try{ k = cctNoK(x.row); }catch(e){}
      if(!k){ out.push(x); return; } if(seen.has(k)) return; seen.add(k); out.push(Object.assign({}, x, {row: ctEffRow(x.row)})); });
    return out; };
  /* نام قرارداد در اعلان، کارت فعالیت و هشدار: «قرارداد C-12 · الحاقیهٔ ۲» تا الحاقیه با خود قرارداد یکی دیده نشود */
  window.ctLbl = r => { let n = 0; try{ n = cctAddV(r); }catch(e){} return 'قرارداد ' + (pick(r,AD.cNo) || '') + (n ? ' · الحاقیهٔ ' + toFa(n) : ''); };
  function cctRows(){
    /* همهٔ قراردادهای بخش اسناد؛ اگر دفتر فنی هنوز باز نشده، از بستهٔ دریافت‌شده */
    const L = ((typeof adminAll !== 'undefined' && adminAll) || []).filter(x => x.kind === 'contract').map(x => x.row);
    if(L.length) return L;
    try{ const a = (bundleCache && bundleCache.data && bundleCache.data.admin) || (heavyCache && heavyCache.data && heavyCache.data.admin) || null;
      if(a && Array.isArray(a.contracts) && a.contracts.length) return a.contracts; }catch(e){}
    if(!cctRows.__ld){ cctRows.__ld = 1; try{ deckPrime().then(() => { try{ if(document.querySelector('.cct')) ctcRepaint(); }catch(e){} }); }catch(e){} }
    return [];
  }
  /* مرکز پرونده‌ها ← قراردادها همان فرم کامل دفتر فنی را باز می‌کند */
  function cctEditHtml(r){
    const id = String(pick(r, AD.id) || '');
    return '<div class="cct-ed cct-full adm-k adm-contract nf open" data-new-kind="contract" data-persist="0" data-cctid="' + esc(id) + '">'
      + '<div class="ctdk-fh"><b>' + (id ? 'ویرایش قرارداد' + (pick(r, AD.cNo) ? ' <small class="nf-eno">' + esc(toFa(String(pick(r, AD.cNo)))) + '</small>' : '') : 'قرارداد تازه') + '</b>'
      + (id ? '<span class="cct-a"><button type="button" class="mx-btn" data-cctgo="' + esc(id) + '">در دفتر فنی</button>'
        + (can('write.adm') ? '<button type="button" class="mx-btn dng" data-cctdel="' + esc(id) + '">حذف</button>' : '') + '</span>' : '')
      + '<button type="button" class="ctc-x" data-cctx="1" aria-label="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div>'
      + '<div class="nf-body">' + admEditHtml('contract', r || {}, id ? id : 'new') + '</div></div>';
  }
  function cctHtml(){
    const q = String(cct.q || '').trim(), qq = toEn(q).toLowerCase();
    let rows = cctRows();
    const noV = r => (toEn(String(pick(r, AD.cNo) || '')).match(/\d+/g) || []).reduce((n, x) => n * 10000 + (+x), 0);
    rows = rows.slice().sort((a, b) => noV(b) - noV(a));
    if(qq) rows = rows.filter(r => toEn([pick(r, AD.cNo), pick(r, AD.cTitle), ctrRawParty(r)].join(' ')).toLowerCase().indexOf(qq) !== -1);
    const multi = cctRows().filter(r => ctrPartySplit(ctrRawParty(r)).length > 1).length;
    return '<div class="cct">'
      + '<div class="cdx-note">همهٔ قراردادهای دفتر فنی. روی هر قرارداد بزنید تا شماره، عنوان، طرف‌ها، مبلغ و تاریخش را اصلاح کنید؛ قراردادی که برای دو نفر است، هر دو را به‌عنوان طرف قرارداد بگیرد.' + (multi ? ' <b>' + toFa(multi) + ' قرارداد چندطرفه</b>' : '') + '</div>'
      + '<div class="cdx-tb"><label class="mx-q">' + DC_I.search + '<input type="search" id="cctQ" placeholder="شماره، عنوان یا طرف قرارداد…" value="' + esc(String(cct.q || '')) + '" autocomplete="off"></label>'
      +   (can('write.adm') && (!window.docNewOk || window.docNewOk('contract')) ? '<button type="button" class="cdx-new" data-cctnew="1">' + CDX_I.plus + '<span>قرارداد تازه</span></button>' : '') + '</div>'
      + (cct.neu ? '<div class="cct-r op new"><div class="cct-h"><b>قرارداد تازه</b></div>' + cctEditHtml({}) + '</div>' : '')
      + '<div class="cct-l">' + (rows.length ? cctGroups(rows).map(G => {
          const one = (r, sub) => {
            const id = String(pick(r, AD.id) || ''), P = ctrPartySplit(ctrRawParty(r)), op = cct.open === id;
            const amt = moneyNum2(pick(r, AD.cAmount)), ad = pick(r, AD.cAdd), en = normDate(String(cEndRaw(r) || ''));
            return '<div class="cct-r' + (op ? ' op' : '') + (sub ? ' sub' : '') + '">'
              + '<button type="button" class="cct-h" data-cctop="' + esc(id) + '">' + (sub ? '<span class="cct-no ad">الحاقیه ' + esc(toFa(ad)) + '</span>' : '<span class="cct-no">' + esc(toFa(pick(r, AD.cNo) || '—')) + '</span>')
              + '<span class="cct-t"><b>' + esc(pick(r, AD.cTitle) || 'بی‌عنوان') + (!sub && ad ? ' <i>الحاقیه ' + esc(toFa(ad)) + '</i>' : '') + '</b>'
              + '<small>' + (sub ? '' : (P.length ? P.map(p1 => '<em>' + esc(p1) + '</em>').join('') : '<em class="none">بدون طرف قرارداد</em>')) + (amt ? '<u>' + esc(arToman(amt)) + ' تومان</u>' : '')
              + (en ? '<u class="cct-en">' + (sub ? 'تمدید تا ' : 'اتمام ') + esc(toFa(en)) + '</u>' : '')
              + (function(){ if(sub) return ''; const S = ctrEndState(r); if(!S) return ''; if(S.done) return '<u class="cct-st ok">تکمیل‌شده</u>'; const m = ctrEndMsg(S); return m ? '<u class="cct-st ' + S.level + '">' + esc(m) + '</u>' : ''; })()
              + '</small></span>'
              + '<span class="cct-ar">' + (op ? '▴' : '▾') + '</span></button>'
              + (op ? cctEditHtml(r) : '') + '</div>';
          };
          if(!G.adds.length) return one(G.main) + (can('write.adm') && pick(G.main, AD.id) && pick(G.main, AD.cNo) ? '<div class="cct-gx cct-gx0"><button type="button" class="pg-lk cct-amd" data-ctaddend="' + esc(String(pick(G.main, AD.id))) + '">+ الحاقیه</button></div>' : '');
          const E = cctEndOf(G.main, G.all), today = todayShamsi(), left = E.end ? Math.round((faToDate(E.end) - faToDate(today)) / 86400000) : null;
          return '<div class="cct-grp">'
            + one(G.main)
            + '<div class="cct-gx"><span>' + toFa(G.adds.length) + ' الحاقیه</span>'
            +   (E.end ? '<b class="' + (left != null && left < 0 ? 'bad' : left != null && left <= 30 ? 'warn' : '') + '">اتمام مؤثر ' + esc(toFa(E.end)) + (E.by ? ' <small>(با الحاقیه ' + toFa(E.by) + ')</small>' : '') + '</b>' : '')
            +   (E.base && E.end && E.base !== E.end ? '<s>' + esc(toFa(E.base)) + '</s>' : '')
            +   (can('write.adm') ? '<button type="button" class="pg-lk cct-amd" data-ctaddend="' + esc(String(pick(G.main, AD.id) || '')) + '">+ الحاقیهٔ تازه</button>' : '') + '</div>'
            + G.adds.map(r => one(r, true)).join('') + '</div>';
        }).join('') : '<div class="mx-empty">قراردادی پیدا نشد.</div>') + '</div></div>';
  }
  function cctGroups(rows){
    const all = cctRows(), by = new Map(), out = [];
    rows.forEach(r => {
      const k = cctNoK(r);
      if(!k){ out.push({rs: [r]}); return; }
      let G = by.get(k);
      if(!G){ G = {rs: []}; by.set(k, G); out.push(G); }
      G.rs.push(r);
    });
    return out.map(G => {
      const rs = G.rs.slice().sort((a, b) => cctAddV(a) - cctAddV(b));
      /* الحاقیه‌ها جدیدترین اول */
      return {main: rs[0], adds: rs.slice(1).reverse(), all};
    });
  }
  function cctReadParties(ed){
    const P = Array.from(ed.querySelectorAll('.cct-p')).map(x => x.firstChild.textContent.trim()).filter(Boolean);
    const extra = String((ed.querySelector('.cct-pin') || {}).value || '').trim();
    if(extra) P.push(extra);
    return Array.from(new Set(P));
  }
  function cctAddParty(inp){
    const v = String(inp.value || '').trim(); if(!v) return;
    const box = inp.closest('.cct-ps');
    if(!Array.from(box.querySelectorAll('.cct-p')).some(x => x.firstChild.textContent.trim() === v))
      inp.insertAdjacentHTML('beforebegin', '<span class="cct-p">' + esc(v) + '<i data-cctpx="1" title="برداشتن">✕</i></span>');
    inp.value = '';
  }
  document.addEventListener('input', e => { if(e.target && e.target.id === 'cctQ'){ cct.q = e.target.value; clearTimeout(cctHtml.__t); cctHtml.__t = setTimeout(() => ctcRepaint('cctQ'), 220); } });
  document.addEventListener('keydown', e => { if(e.key === 'Enter' && e.target && e.target.classList && e.target.classList.contains('cct-pin')){ e.preventDefault(); cctAddParty(e.target); } });
  document.addEventListener('change', e => { if(e.target && e.target.classList && e.target.classList.contains('cct-pin')) cctAddParty(e.target); });
  document.addEventListener('click', async e => {
    const t = e.target; if(!t.closest || !t.closest('.cct')) return;
    const op = t.closest('[data-cctop]'); if(op){ cct.open = cct.open === op.dataset.cctop ? '' : op.dataset.cctop; cct.neu = false; ctcRepaint(); return; }
    if(t.closest('[data-cctnew]')){ cct.neu = !cct.neu; cct.open = ''; ctcRepaint(); return; }
    if(t.closest('[data-cctx]')){ cct.open = ''; cct.neu = false; ctcRepaint(); return; }
    if(t.closest('[data-cctpx]')){ t.closest('.cct-p').remove(); return; }
    const go = t.closest('[data-cctgo]'); if(go){ try{ const m = document.getElementById('profileModal'); if(m) m.hidden = true; gotoAdminItem('contract', go.dataset.cctgo); }catch(err){} return; }
    const dl = t.closest('[data-cctdel]');
    if(dl){
      if(!(await askConfirm('حذف قرارداد', 'این قرارداد از دفتر فنی حذف شود؟ صورت وضعیت‌هایش حذف نمی‌شوند.', 'حذف'))) return;
      dl.disabled = true;
      const ok = await sendAction({action:'delete', target:'contract', id: dl.dataset.cctdel});
      if(!ok){ dl.disabled = false; showDialog('err', 'حذف نشد', lastServerError || 'اتصال را بررسی کنید.'); lastServerError = ''; return; }
      try{ adminAll = adminAll.filter(a => !(a.kind === 'contract' && String(pick(a.row, AD.id)) === dl.dataset.cctdel)); }catch(err){}
      cct.open = ''; try{ clearNetCache(); ctrInvalidate(); }catch(err){} ctcRepaint(); return;
    }
    const fsv = t.closest('.cct-full button[data-save]'), fcx = t.closest('.cct-full button[data-cancel]');
    if(fcx){ e.preventDefault(); e.stopImmediatePropagation(); cct.open = ''; cct.neu = false; ctcRepaint(); return; }
    if(fsv){
      e.preventDefault(); e.stopImmediatePropagation();
      if(!can('write.adm')) return;
      const f = fsv.closest('.cct-full'), id = f.dataset.cctid;
      if(!id){
        const ao = document.getElementById('admOwner'); if(ao && !ao.value.trim()) ao.value = activeUserName();
        fsv.disabled = true; await saveNewAdmin(f, fsv); fsv.disabled = false;
        if(f.isConnected && !f.querySelector('.queued-note')) return;
        cct.neu = false;
      }else{
        const vals = admValues('contract', f);
        fsv.disabled = true; f.classList.add('busy');
        const ok = await sendAction({action:'update', target:'contract', id, values: vals});
        f.classList.remove('busy'); fsv.disabled = false;
        if(!ok){ showDialog('err', 'ذخیره نشد', lastServerError || 'اتصال را بررسی کنید.'); lastServerError = ''; return; }
        const rNow = cctRows().find(x => String(pick(x, AD.id)) === id);
        if(rNow) Object.keys(vals).forEach(k => { try{ setCell(rNow, k, vals[k]); }catch(err){} });
        cct.open = '';
      }
      try{ clearNetCache(); ctrInvalidate(); }catch(err){}
      try{ await loadAdmin(); }catch(err){}
      ctcRepaint(); try{ applyAdminFilters(); }catch(err){}
      showDialog('ok', 'ذخیره شد', 'قرارداد ذخیره شد و در دفتر فنی هم به‌روز است.');
      return;
    }
    const sv = t.closest('[data-cctsave]');
    if(sv){
      const ed = sv.closest('.cct-ed'), id = ed.dataset.cctid;
      const g = k => String((ed.querySelector('[data-cck="' + k + '"]') || {}).value || '').trim();
      const P = cctReadParties(ed);
      if(!g('no') && !g('t')){ showDialog('warn', 'فرم خالی است', 'دست‌کم شماره یا عنوان قرارداد را بنویسید.'); return; }
      const vals = {'شماره قرارداد': g('no'), 'عنوان قرارداد': g('t'), 'طرف قرارداد': P.join('، '), 'مبلغ قرارداد': toEn(g('amt')).replace(/[^\d]/g, ''), 'تاریخ شروع قرارداد': normDate(g('d')) || g('d'), 'شماره الحاقیه': g('add'), 'مبلغ پرداختی': toEn(g('paid')).replace(/[^\d]/g, '')};
      { const r0 = id ? cctRows().find(x => String(pick(x, AD.id)) === id) : null, ne = normDate(g('end')) || g('end'), oe = r0 ? (normDate(String(cEndRaw(r0) || '')) || String(cEndRaw(r0) || '')) : '';
        if(ne !== oe) vals['تاریخ اتمام قرارداد'] = ne; }
      const rOld = id ? cctRows().find(x => String(pick(x, AD.id)) === id) : null;
      const ctO = rOld ? {no: String(pick(rOld, AD.cNo) || ''), t: String(pick(rOld, AD.cTitle) || '')} : null;
      { const tk = window.ctNoTaken(id, ctO ? ctO.no : '', g('no'));
        if(tk){ showDialog('warn', 'شمارهٔ قرارداد تکراری است', 'شمارهٔ «' + toFa(g('no')) + '» مال قرارداد «' + (pick(tk, AD.cTitle) || '') + '» است. شمارهٔ دیگری بنویسید؛ برای جابه‌جا کردن شمارهٔ دو قرارداد، اول یکی را به شمارهٔ موقت ببرید.'); return; } }
      sv.disabled = true;
      /* حسن انجام کار و پیش‌پرداخت — همان ذخیرهٔ فرم دفتر فنی؛ در ویرایش با کلید شمارهٔ ذخیره‌شده */
      try{ const ri = ed.querySelector('.a-cRet'); if(ri){ const ck = ctO ? sfCKey(ctO.no, ctO.t) : sfCKey(g('no'), g('t')); const v = parseFloat(toEn(ri.value).replace(/[^\d.]/g, ''));
          const av = moneyNum((ed.querySelector('.a-cAdv') || {}).value || ''), apv = parseFloat(toEn((ed.querySelector('.a-cAdvP') || {}).value || '').replace(/[^\d.]/g, ''));
          if(ck){ const base = Object.assign({}, SF_C.get(ck) || {}); if(isFinite(v)) base.ret = v; else delete base.ret; if(av) base.adv = av; else delete base.adv; if(isFinite(apv)) base.advP = apv; else delete base.advP;
            { const pd = moneyNum((ed.querySelector('.a-cAdvPd') || {}).value || ''); if(pd) base.advPd = pd; else delete base.advPd; }
            { const on = (ed.querySelector('.a-cAdvOn:checked') || {}).value || ''; if(on) base.advOn = on; else delete base.advOn; }
            const o2 = Object.keys(base).length ? base : null; if(o2) SF_C.set(ck, o2); else SF_C.delete(ck); await sfSaveRow(SF_C_KIND, ck, o2).catch(() => {}); } } }catch(e){}
      /* تکمیل کار و نرخ جریمه (جدا از ستون‌های قرارداد) */
      { const dn = ed.querySelector('[data-cck="done"]');
        if(dn && id){ const r0 = cctRows().find(x => String(pick(x, AD.id)) === id);
          if(r0){ const k = cendKey(r0), old = cendCfg.get(k) || {}, rate = +toEn(g('rate')).replace(/[^\d]/g, '') || 0;
            const o = {done: dn.checked, doneAt: dn.checked ? (old.doneAt || todayShamsi()) : '', rate};
            if(!!old.done !== o.done || (+old.rate || 0) !== rate){ try{ await cendSave(k, o); }catch(err){ sv.disabled = false; showDialog('err', 'ذخیره نشد', friendlyErr(err)); return; } } } } }
      if(id && !Object.keys(vals).some(k => { const r0 = cctRows().find(x => String(pick(x, AD.id)) === id); return r0 && String(pick(r0, [k]) || '') !== String(vals[k] || ''); })){
        sv.disabled = false; cct.open = ''; ctcRepaint(); try{ applyAdminFilters(); }catch(err){} showDialog('ok', 'ذخیره شد', 'تنظیم اتمام قرارداد ذخیره شد.'); return;
      }
      let ok;
      if(id) ok = await sendAction({action:'update', target:'contract', id, values: vals});
      else{
        /* همان مسیر ثبت دفتر فنی */
        try{
          const r0 = await post({type:'admin', date: todayShamsi(), project: (document.getElementById('projectName') || {}).value || '', engineer: activeUserName(),
            contracts: [{title: vals['عنوان قرارداد'], number: vals['شماره قرارداد'], party: vals['طرف قرارداد'], amount: vals['مبلغ قرارداد'], startDate: vals['تاریخ شروع قرارداد'], endDate: vals['تاریخ اتمام قرارداد'] || '', addendum: vals['شماره الحاقیه'], owner: activeUserName()}]});
          ok = r0 && r0.state !== 'failed';
        }catch(err){ ok = false; }
      }
      sv.disabled = false;
      if(!ok){ showDialog('err', 'ذخیره نشد', lastServerError || 'اتصال را بررسی کنید.'); lastServerError = ''; return; }
      if(id && ctO) try{ await window.ctRenameApply(id, ctO, {no: String(vals['شماره قرارداد'] || ''), t: String(vals['عنوان قرارداد'] || '')}); }catch(err){}
      if(id){ const r = cctRows().find(x => String(pick(x, AD.id)) === id); if(r) Object.keys(vals).forEach(k => { try{ setCell(r, k, vals[k]); }catch(err){} }); }
      try{ P.forEach(p1 => mergeIntoList('contractPartyList', [p1])); }catch(err){}
      cct.open = ''; cct.neu = false;
      try{ clearNetCache(); ctrInvalidate(); }catch(err){}
      if(!id){ try{ await loadAdmin(); }catch(err){}
        /* قرارداد تازه: نرخ جریمه ذخیره و همان قرارداد باز می‌شود تا جدول بها اضافه شود */
        try{ const nr = cctRows().find(x => String(pick(x, AD.cNo) || '') === String(vals['شماره قرارداد'] || '') && String(pick(x, AD.cTitle) || '') === String(vals['عنوان قرارداد'] || ''));
          if(nr){ const rate = +toEn(g('rate')).replace(/[^\d]/g, '') || 0; if(rate) await cendSave(cendKey(nr), {done: false, doneAt: '', rate}).catch(() => {}); cct.open = String(pick(nr, AD.id) || ''); } }catch(err){} }
      ctcRepaint();
      showDialog('ok', 'ذخیره شد', 'قرارداد ذخیره شد' + (P.length > 1 ? ' و برای ' + toFa(P.length) + ' طرف ثبت شد.' : '.'));
    }
  }, true);
