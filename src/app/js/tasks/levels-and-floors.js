  /* کار یک مدیر که این کاربر اجازهٔ دیدنش را ندارد (task.seeMgr) */
  const taskOfMgr = p => { try{ return p !== 'بدون مسئول' && !canAny('task.seeMgr') && nameKey(p) !== nameKey(activeUserName()) && !isAdminName(p) && canUser(p, 'home.mgr'); }catch(e){ return false; } };
  /* کلید گروه هر ردیف برای دسته‌بندی پیمانکار یا طبقه */
  const TK_NO_CTR = 'بدون پیمانکار', TK_NO_FLR = 'بدون طبقه', TK_ALL_FLR = 'چند طبقه / کل ساختمان';
  function taskCtrKeys(r){
    let v = '';
    const ar = r.__admRow;
    if(r.__adm && ar){
      const k = r.__admKind;
      v = k === 'statement' ? pick(ar,AD.sParty) : k === 'contract' ? pick(ar,AD.cParty)
        : k === 'letter' ? pick(ar,AD.lParty) : k === 'design' ? pick(ar,AD.dParty) : '';
    }else if(r.__admKind !== 'prc'){
      const sd = String(pick(r,T.side) || '').trim();
      if(sd && ADM_SIDES.indexOf(sd) === -1 && !/^(داخلی|پرسنل|کارفرما|ندارد|اجرایی|اداری|دفتر فنی|عمومی|-|—)$/.test(sd)) v = sd;
    }
    v = String(v || '').trim();
    if(!v) return [TK_NO_CTR];
    const parts = r.__adm ? ctrPartySplit(v) : [v];
    return parts.map(x => { try{ return ctrCanonLoose(x) || x; }catch(e){ return x; } });
  }

  const FLR_PIN = icon('map-pin');
  const FLR_BLD = icon('floors');
  /* نشان‌های طبقه و محل برای سطر و کارت فعالیت */
  function taskPlaceBits(r){
    const out = [];
    /* طبقه و محل کارکرد قابل لمس‌اند و پروندهٔ همان طبقه را باز می‌کنند */
    const ks = taskFloorKeysOf(r);
    const fk = ks.length === 1 ? ks[0] : (ks.length > 3 ? 'ALL' : '');
    const f = taskFloorText(r); if(f) out.push('<span class="tk-flr' + (fk ? ' lnk" data-flr="' + esc(fk) + '" role="link" title="پروندهٔ طبقه' : '') + '">' + FLR_BLD + esc(f) + '</span>');
    const p = taskPlaceText(r); if(p) out.push('<span class="tk-plc' + (fk ? ' lnk" data-flr="' + esc(fk) + '" role="link" title="پروندهٔ این محل' : '') + '">' + FLR_PIN + esc(p) + '</span>');
    return out;
  }
  /* ویژگی پیوند برای نام یک محل در گزارش‌ها (اگر طبقه‌اش معلوم باشد) */
  function zoneLinkAttr(z){
    try{ const ks = floorKeysOf(z) || []; if(ks.length === 1) return ' data-flr="' + esc(ks[0]) + '" role="link" title="کارت طبقه"'; }catch(e){}
    return '';
  }

  /* ====== دادهٔ یک طبقه ======
     گزارش‌های روزانهٔ یک بازه، فعالیت‌ها، موانع و نقشه‌های هر طبقه. خود کارت: js/spaces/floor-card.js */
  const flrCache = new Map();         // «پایان|روزها» ← ردیف‌های گزارش
  const flrKeyOf = r => { const ks = taskFloorKeysOf(r); return !ks.length ? [] : ks.length > 3 ? ['ALL'] : ks; };
  const flrLate = r => { try{ const d = normDate(pick(r,T.due)); return !!d && taskStatus(r).cls !== 'done' && faToDate(d) < faToDate(todayShamsi()); }catch(e){ return false; } };
  const flrOpenBlk = r => {
    if(r.__adm) return [];
    const id = String(pick(r,T.id) || '');
    const all = (typeof tbOf === 'function') ? tbOf(id) : [];
    if(all.length) return all.filter(x => x.open).map(x => ({kind:x.kind, text:x.text, r}));
    const t = taskBlockText(r);
    return t ? [{kind:(blockersOf(r)[0] || ''), text:t, r}] : [];
  };
  /* آخرین روزی که گزارش دارد (تا امروز)، نه تاریخِ انتخاب‌شده در صفحهٔ گزارش */
  let flrLatest = {t: 0, d: ''};
  async function flrLatestDay(){
    if(flrLatest.d && Date.now() - flrLatest.t < 300000) return flrLatest.d;
    const today = todayShamsi();
    let d = today;
    /* یک پرس‌وجوی سبک به جای خواندن گزارش کامل روزها */
    try{
      const r = await supaFetch('activities?select=date_fa&date_fa=lte.' + encodeURIComponent(today) + '&date_fa=gte.' + encodeURIComponent(flrDates(today, 15)[0]) + '&order=date_fa.desc&limit=1');
      if(r && r[0] && r[0].date_fa){ flrLatest = {t: Date.now(), d: String(r[0].date_fa)}; return flrLatest.d; }
    }catch(e){}
    for(let i = 0; i < 10; i++){
      const dd = flrDates(today, i + 1)[0];
      try{ const v = await flrLoad(dd, 1); if(v && v.rows && v.rows.length){ d = dd; break; } }catch(e){}
    }
    flrLatest = {t: Date.now(), d};
    return d;
  }
  function flrDates(endFa, n){
    const end = faToDate(endFa); if(!end) return [endFa];
    const out = [];
    for(let i = n - 1; i >= 0; i--){
      const d = new Date(end.getTime() - i * 86400000), j = g2j(d.getFullYear(), d.getMonth() + 1, d.getDate());
      out.push(j[0] + '/' + String(j[1]).padStart(2,'0') + '/' + String(j[2]).padStart(2,'0'));
    }
    return out;
  }
  /* گزارش‌های یک بازه (این دوره + دورهٔ قبل برای مقایسه) */
  async function flrLoad(endFa, n){
    const key = endFa + '|' + n;
    if(flrCache.has(key)) return flrCache.get(key);
    /* روزانه: همان گزارش روزی که در «گزارش روزانه» دیده می‌شود */
    let hot = false;
    try{ hot = n === 1 && bundleCache.key === 'sb:' + endFa && !!bundleCache.data; }catch(e){}
    if(hot){
      const b = await fetchBundle(endFa);
      const v = {dates: [endFa], rows: (b && b.day && b.day.rows) || [], issues: (b && b.day && b.day.issues) || [], mapped: true};
      flrCache.set(key, v);
      return v;
    }
    const all = flrDates(endFa, n === 1 ? 1 : n * 2), from = all[0], to = all[all.length - 1];
    const q = 'date_fa=gte.' + encodeURIComponent(from) + '&date_fa=lte.' + encodeURIComponent(to) + '&select=*&limit=10000';
    let rw = [], is = [];
    try{ [rw, is] = await Promise.all([supaFetch('activities?' + q), supaFetch('issues?' + q).catch(() => [])]); }
    catch(e){
      /* اگر خواندن بازه نشد، دست‌کم گزارش همان روز */
      const b = await fetchBundle(endFa);
      const v = {dates: all, rows: (b && b.day && b.day.rows) || [], issues: (b && b.day && b.day.issues) || [], mapped: true};
      flrCache.set(key, v);
      return v;
    }
    const v = {dates: all, rows: (rw || []).map(x => fromSupa('activities', x)), issues: (is || []).map(x => fromSupa('issues', x))};
    try{ const memo = new Map(); ctrCanonRows(v.rows, memo); ctrCanonRows(v.issues, memo); }catch(e){}
    flrCache.set(key, v);
    return v;
  }
  const flrRowKeys = z => { const ks = floorKeysOf(z); return !ks.length ? [] : ks.length > 3 ? ['ALL'] : ks; };
  const flrDayOf = r => dayKey(pick(r,F.date) || '');
  function flrStats(list){
    const by = new Map();
    list.forEach(r => flrKeyOf(r).forEach(k => {
      const x = by.get(k) || {rows:[], done:0, doing:0, todo:0, late:0, blk:0};
      x.rows.push(r);
      const st = taskStatus(r).cls;
      if(st === 'done') x.done++; else if(st === 'doing') x.doing++; else x.todo++;
      if(flrLate(r)) x.late++;
      x.blk += flrOpenBlk(r).length;
      by.set(k, x);
    }));
    return by;
  }
  const flrKeyOfLabel = lab => lab === TK_ALL_FLR ? 'ALL' : ((BUILDING.find(f => f.label === lab) || {}).key || '');
  /* همهٔ اسناد طراحی، حتی اگر دفتر فنی هنوز باز نشده باشد */
  async function dsRowsAll(){
    const a = (adminAll || []).filter(z => z.kind === 'design').map(z => z.row);
    if(a.length) return a;
    try{ const b = await fetchBundle(todayShamsi()); return (b && b.admin && b.admin.designs) || []; }catch(e){ return []; }
  }
  /* لمس نام طبقه در سرگروه (مثل نام افراد): پرونده باز می‌شود، گروه باز و بسته نمی‌شود */
  document.addEventListener('click', e => {
    const c = e.target.closest && e.target.closest('[data-flr]');
    if(!c) return;
    e.preventDefault(); e.stopPropagation();
    window.openFloorSheet(c.dataset.flr);
  }, true);
  function taskFloorKeys(r){
    const ks = taskFloorKeysOf(r);
    if(!ks.length) return [TK_NO_FLR];
    if(ks.length > 3) return [TK_ALL_FLR];
    return ks.map(k => (BUILDING.find(f => f.key === k) || {}).label || ('طبقهٔ ' + toFa(k)));
  }
  function taskFloorOrder(){
    const L = BUILDING.slice().reverse().map(f => f.label);
    return n => { const i = L.indexOf(n); return i === -1 ? (n === TK_ALL_FLR ? 900 : 999) : i; };
  }
