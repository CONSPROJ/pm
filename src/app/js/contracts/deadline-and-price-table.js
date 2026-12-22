  /* ====== اتمام قرارداد و جریمهٔ تأخیر ======
     ۳۰ روز مانده به اتمام مؤثر (با احتساب الحاقیه‌ها) هشدار، ۱۵ روز مانده و بعد از آن بحرانی.
     بعد از اتمام، اگر الحاقیهٔ تمدید ثبت نشده و کار «تکمیل‌شده» زده نشده، به ازای هر روز جریمه حساب می‌شود.
     نرخ روزانه برای هر قرارداد قابل تعیین است؛ اگر نباشد، پیش‌فرض یک‌هزارم مبلغ قرارداد در روز.
     تنظیم هر قرارداد در lists (kind = CEND_KIND) به شکل «کلید¦JSON» ذخیره می‌شود. */
  const CEND_KIND = 'اتمام قرارداد';
  try{ Object.entries(JSON.parse(localStorage.getItem('siteLogM.cend') || '{}')).forEach(([k, v]) => cendCfg.set(k, v)); }catch(e){}
  setContractHooks({rows: () => cctRows(), live: () => (typeof adminAll !== 'undefined' && adminAll) || null, later: f => { setTimeout(f, 0); }});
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
  try{ Object.entries(JSON.parse(localStorage.getItem('siteLogM.cbh') || '{}')).forEach(([k, v]) => { if(Array.isArray(v)) cbh.set(k, v); }); }catch(e){}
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
