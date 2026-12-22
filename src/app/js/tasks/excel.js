  /* ====== لایه‌بندی پنجره‌ها ======
     هر پنجره‌ای که باز می‌شود روی پنجره‌های بازِ قبلی می‌نشیند. */
  (function(){
    if(typeof MutationObserver !== 'function') return;
    const zOf = el => { const z = parseInt(getComputedStyle(el).zIndex, 10); return isNaN(z) ? 0 : z; };
    const lift = el => {
      if(!el || el.hidden || !el.classList || !el.classList.contains('modal-bg')) return;
      let top = 0;
      document.querySelectorAll('.modal-bg:not([hidden])').forEach(o => { if(o !== el && o.getClientRects().length) top = Math.max(top, zOf(o)); });
      if(top >= zOf(el)){
        if(el.dataset.zKeep === undefined) el.dataset.zKeep = el.style.zIndex || '';
        el.style.zIndex = String(top + 1);
      }
    };
    const drop = el => {
      if(!el || !el.dataset || el.dataset.zKeep === undefined) return;
      el.style.zIndex = el.dataset.zKeep; delete el.dataset.zKeep;
    };
    /* سرعت: بالا بردن پنجره در همان فریم نقاشی (rAF) انجام می‌شود تا getComputedStyle یک بازمحاسبهٔ اضافهٔ کل صفحه نسازد */
    const liftQ = new Set(); let liftRaf = 0;
    const liftLater = el => { liftQ.add(el); if(!liftRaf) liftRaf = requestAnimationFrame(() => { liftRaf = 0; const L = Array.from(liftQ); liftQ.clear(); L.forEach(x => { if(x.isConnected && !x.hidden) lift(x); }); }); };
    const obs = new MutationObserver(muts => {
      muts.forEach(m => {
        if(m.type === 'attributes'){
          const el = m.target;
          if(!el.classList || !el.classList.contains('modal-bg')) return;
          if(el.hidden){ liftQ.delete(el); drop(el); } else liftLater(el);
        }else{
          m.addedNodes.forEach(n => { if(n.nodeType === 1 && n.classList.contains('modal-bg') && !n.hidden) liftLater(n); });
        }
      });
    });
    const start = () => obs.observe(document.body, {subtree:true, childList:true, attributes:true, attributeFilter:['hidden']});
    if(document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  })();

  /* ================= اکسل فعالیت‌های اجرایی: دانلود ← اصلاح ← بارگذاری =================
     همهٔ اطلاعات قابل ویرایش هر فعالیت اجرایی در یک فایل: عنوان، مسئول‌ها،
     پیمانکار، محل کارکرد، طبقه، وضعیت، درصد، تاریخ‌ها و موانع.
     شناسهٔ هر فعالیت در فایل می‌ماند؛ هنگام بارگذاری فقط خانه‌هایی که
     واقعاً عوض شده‌اند تغییر می‌کنند و پیش از ذخیره، فهرست دقیق
     «قبل ← بعد» نشان داده می‌شود تا تک‌تک تأیید یا کنار گذاشته شوند.
     محل کارکرد مثل «محل کارکرد» گزارش روزانه خوانده می‌شود (B4، GF، 501،
     North Façade …) و طبقه هیچ‌وقت به متن محل چسبانده نمی‌شود. */
  const TX_I = {
    down:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    up:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V5M7 10l5-5 5 5M5 20h14"/></svg>',
    xls:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M9.5 12.5l4 5M13.5 12.5l-4 5"/></svg>',
    warn:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l9.5 17h-19z"/><path d="M12 10v4.5M12 17.5v.01"/></svg>'
  };
  /* دانلود و بارگذاری اکسل فقط برای ادمین سامانه */
  const txCanBulk = () => { try{ return can('task.bulk'); }catch(e){ return false; } };
  /* ستون‌های فایل؛ ro یعنی فقط برای دیدن */
  const TX_DEF = [
    {k:'id',     h:'شناسه (تغییر ندهید)', w:12, al:['شناسه']},
    {k:'title',  h:'✎ عنوان فعالیت', w:44, al:['عنوانفعالیت']},
    {k:'owner1', h:'✎ مسئول ۱', w:20, al:['مسئول1']},
    {k:'owner2', h:'✎ مسئول ۲', w:20, al:['مسئول2']},
    {k:'side',   h:'✎ پیمانکار (طرف عملیات)', w:26, al:['پیمانکار', 'طرفعملیات']},
    {k:'floor',  h:'✎ طبقه', w:14, al:['طبقه']},
    {k:'pos',    h:'✎ محل کارکرد (مثل گزارش روزانه)', w:24, al:['محلکارکرد']},
    {k:'status', h:'✎ وضعیت', w:14, al:['وضعیت']},
    {k:'pct',    h:'✎ درصد پیشرفت', w:12, al:['درصد']},
    {k:'start',  h:'✎ تاریخ ابلاغ', w:13, al:['تاریخابلاغ']},
    {k:'due',    h:'✎ موعد اتمام', w:13, al:['موعد']},
    {k:'doneAt', h:'✎ تاریخ تکمیل', w:13, al:['تاریختکمیل'], needDone:true},
    {k:'blk',    h:'✎ موانع فعلی (هر مانع با ؛ جدا)', w:52, al:['موانعفعلی']},
    {k:'by',     h:'ابلاغ‌کننده', w:18, ro:true},
    {k:'appr',   h:'تأیید شده', w:10, ro:true},
    {k:'blkDone',h:'موانع رفع‌شده (فقط برای دیدن)', w:44, ro:true},
    {k:'pctBy',  h:'آخرین ثبت درصد', w:26, ro:true}
  ];
  const TX_F = {title:'عنوان', owner1:'مسئول ۱', owner2:'مسئول ۲', side:'پیمانکار', floor:'طبقه', position:'محل کارکرد', status:'وضعیت',
    pct:'درصد', start:'تاریخ ابلاغ', due:'موعد اتمام', doneAt:'تاریخ تکمیل', blk:'موانع'};
  const TX_ST = {done:'انجام شده', doing:'در حال اجرا', todo:'انجام نشده', none:'بدون وضعیت'};
  const txNorm = v => toEn(String(v == null ? '' : v)).replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[‌ٔ]/g, ' ').replace(/\s+/g, ' ').trim();
  const txKey = v => txNorm(v).toLowerCase().replace(/ç/g, 'c').replace(/[\s\-_.]/g, '');
  /* فقط فعالیت‌های اجرایی (نه دفتر فنی، نه فعالیت عمومی و کار اداری) */
  async function txRows(){
    let rows = (tasksAll || []).filter(r => !r.__adm && pick(r,T.id));
    if(!rows.length){
      try{
        const b = (heavyCache && heavyCache.data) || await fetchBundle(normDate(dateInput.value) || todayShamsi());
        rows = ((b && b.tasks) || []).filter(r => pick(r,T.id));
      }catch(e){}
    }
    return rows.filter(r => { try{ return !isNoteSide(r); }catch(e){ return true; } });
  }
  async function txPrep(){
    try{ await loadTaskBlockers(); }catch(e){}
    try{ await probeTaskDoneCol(); }catch(e){}
    try{ await probeTaskFloorCol(); }catch(e){}
  }
  /* «۵»، «طبقه ۵»، «همکف»، «GF»، «B4»، «b-4»، «منفی ۲»، «پنت‌هاوس» … → کلید طبقه */
  function txFloorKey(v){
    const s = txNorm(v).replace(/\s/g, '');
    if(!s) return '';
    if(/چند|همه|کل/.test(s)) return '*';
    const m = s.match(/(?:منفی|زیرزمین|^-|(?:^|[^a-z])b[-_.]?)(\d{1,2})(?!\d)/i);
    if(m) return BUILDING.some(f => f.key === 'B' + (+m[1])) ? 'B' + (+m[1]) : null;
    if(/همکف|^gf$|^0$/i.test(s)) return 'GF';
    if(/هلی/.test(s)) return 'HELIPAD';
    if(/پنت/.test(s)){ const f = BUILDING.find(x => /پنت/.test(x.label)); return f ? f.key : ((typeof phFloorKey === 'function' && phFloorKey()) || null); }
    if(/فنی|mech/i.test(s)){ const f = BUILDING.find(x => /فنی/.test(x.label)); return f ? f.key : null; }
    const n = s.match(/^(?:طبقه|l|f)?(\d{1,2})$/i);
    if(n && BUILDING.some(f => f.key === String(+n[1]))) return String(+n[1]);
    return null;   // نامعتبر
  }
  /* محل کارکرد به همان شکلی که در گزارش روزانه ثبت می‌شود */
  function txZoneList(){
    const dl = document.getElementById('zoneList');
    return dl ? Array.from(dl.options).map(o => o.value).filter(Boolean) : [];
  }
  function txZone(v){
    const s = txNorm(v);
    if(!s) return {v:'', known:true};
    const k = txKey(s);
    const hit = txZoneList().find(z => txKey(z) === k);
    if(hit) return {v:hit, known:true};
    const b = s.match(/^(?:b|منفی|زیرزمین)\s*[-_.]?\s*(\d{1,2})$/i);
    if(b) return {v:'B' + (+b[1]), known:true};
    if(/^(gf|همکف)$/i.test(s)) return {v:'GF', known:true};
    if(/^\d{3,4}$/.test(s)) return {v:s, known:true};
    return {v:s, known:false};
  }
  const txStatusOf = v => {
    const s = txNorm(v).replace(/\s/g, '');
    if(!s) return '';
    if(/بدون|^none$/i.test(s)) return 'none';
    if(/نشده|شروعنشده|^todo$|❌|✕/i.test(s)) return 'todo';
    if(/درحال|جریان|^doing$|🔄/i.test(s)) return 'doing';
    if(/انجام|تمام|^done$|✅/i.test(s)) return 'done';
    return null;
  };
  const txPerson = v => {
    const s = txNorm(v);
    if(!s) return '';
    const k = nameKey(s);
    let names = [];
    try{ names = (allPeopleNames() || []).concat((peopleRows || []).map(x => x && x.name).filter(Boolean)); }catch(e){}
    const hit = names.find(n => nameKey(n) === k);
    return hit || null;
  };
  /* موانع: «طراحی: منتظر نقشه؛ متریال: کاشی نرسیده؛ هماهنگی با مشاور» */
  const txBlkLine = it => (it.kind && BLOCKERS.indexOf(it.kind) !== -1 ? it.kind + ': ' : '') + String(it.text || '').trim();
  function txBlkParse(v){
    return String(v == null ? '' : v).split(/[؛;\n]+/).map(x => x.trim()).filter(Boolean).map(x => {
      const m = x.match(/^(طراحی|متریال|قراردادی|پیمانکار)\s*[:：-]\s*(.+)$/);
      return m ? {kind:m[1], text:m[2].trim()} : {kind:'', text:x};
    });
  }
  function txBlkOpen(r){
    const id = String(pick(r,T.id));
    const all = (typeof tbOf === 'function') ? tbOf(id) : [];
    if(all.length) return all.filter(x => x.open).map(x => ({id:x.id, kind:x.kind, text:x.text}));
    const legacy = taskBlockText(r);
    return legacy ? [{legacy:true, kind:(blockersOf(r)[0] || ''), text:legacy}] : [];
  }
  function txCur(r){
    const id = String(pick(r,T.id));
    const tp = tpNow(id);
    const done = (typeof tbOf === 'function' ? tbOf(id) : []).filter(x => !x.open);
    let st = 'none'; try{ st = taskStatus(r).cls; }catch(e){}
    return {
      id, title:String(pick(r,T.title) || ''), owner1:String(pick(r,T.m1) || ''), owner2:String(pick(r,T.m2) || ''),
      side:String(pick(r,T.side) || ''), pos:String(pick(r,T.pos) || '').trim(), floor:taskFloorCell(r), floorEx:taskFloorRaw(r),
      status:st, pct: (function(){ try{ return window.tkPctNow ? window.tkPctNow(r, id) : (tp ? tp.p : null); }catch(e){ return tp ? tp.p : null; } })(), start: normDate(pick(r,T.start)) || '', due: normDate(pick(r,T.due)) || '',
      doneAt: faDateOf(pick(r, ['تاریخ تکمیل'])) || '', blk: txBlkOpen(r),
      by:String(pick(r,T.by) || ''), appr: isOne(pick(r,T.approved)) ? 'بله' : '',
      blkDone: done.map(txBlkLine).join('؛ '), pctBy: tp ? (tp.by || '—') + ' · ' + toFa(faDateOf(tp.date) || '') : ''
    };
  }
  async function txExport(){
    if(typeof XLSX === 'undefined'){ showDialog('warn','کمی صبر کنید','ابزار اکسل هنوز بارگذاری نشده؛ چند ثانیه بعد دوباره بزنید.'); return; }
    await txPrep();
    const rows = await txRows();
    if(!rows.length){ showDialog('warn','فعالیتی نیست','هنوز فعالیت اجرایی‌ای بارگذاری نشده است.'); return; }
    const defs = TX_DEF.filter(d => !d.needDone || TASK_DONE_COL === true);
    const ord = (() => { const L = BUILDING.slice().reverse().map(f => f.key); return r => { const ks = taskFloorKeysOf(r); if(!ks.length) return 999; if(ks.length > 3) return 500; return L.indexOf(ks[0]); }; })();
    const list = rows.slice().sort((a, b) => ord(a) - ord(b) || String(pick(a,T.title) || '').localeCompare(String(pick(b,T.title) || ''), 'fa'));
    const val = (c, k) => {
      if(k === 'status') return TX_ST[c.status] || '';
      if(k === 'pct') return c.pct == null ? '' : c.pct;
      if(k === 'start' || k === 'due' || k === 'doneAt') return c[k] ? toFa(c[k]) : '';
      if(k === 'blk') return c.blk.map(txBlkLine).join('؛ ');
      return c[k] == null ? '' : c[k];
    };
    const aoa = [defs.map(d => d.h)].concat(list.map(r => { const c = txCur(r); return defs.map(d => val(c, d.k)); }));
    const sh = XLSX.utils.aoa_to_sheet(aoa);
    sh['!cols'] = defs.map(d => ({wch:d.w}));
    sh['!autofilter'] = {ref: XLSX.utils.encode_range({s:{r:0, c:0}, e:{r:aoa.length - 1, c:defs.length - 1}})};
    for(let r = 1; r < aoa.length; r++){ const ad = XLSX.utils.encode_cell({r, c:0}); if(sh[ad]) sh[ad] = {t:'s', v:String(sh[ad].v)}; }
    const zones = txZoneList();
    const help = [['راهنمای فایل'], [''],
      ['۱) ستون‌های ✎ قابل اصلاح‌اند. ستون‌های بدون ✎ فقط برای دیدن هستند و تغییرشان اثری ندارد.'],
      ['۲) ستون «شناسه» را تغییر ندهید و سطری را کپی نکنید؛ تطبیق با همین شناسه است.'],
      ['۳) «طبقه» و «محل کارکرد» دو ستون جدا هستند و هرکدام جدا ذخیره می‌شوند؛ هیچ‌کدام به دیگری چسبانده نمی‌شود.'],
      ['    طبقه: ۵، طبقه ۵، GF، همکف، B4، b-4، منفی ۴، زیرزمین ۴؛ چند طبقه: «3، 4، 5» یا «3 تا 5»؛ همه: «کل ساختمان».'],
      ['    محل کارکرد: مثل «محل کارکرد» گزارش روزانه: B4، GF، 501، 1205، North Façade و … (بزرگی و کوچکی حروف مهم نیست).'],
      ['۴) اگر «طبقه» را خالی کنید، طبقه مثل گزارش روزانه از روی محل کارکرد تشخیص داده می‌شود.'],
      ['۵) وضعیت: انجام شده / در حال اجرا / انجام نشده / بدون وضعیت.   درصد: عددی بین ۰ تا ۱۰۰.'],
      ['۶) تاریخ‌ها شمسی، مثل ۱۴۰۵/۰۷/۱۲. خالی کردن «موعد اتمام» یعنی موعد ندارد.'],
      ['۷) مسئول‌ها باید نام یکی از افراد سامانه باشند. خالی کردن «مسئول ۲» یعنی فقط یک مسئول.'],
      ['۸) موانع: هر مانع را با «؛» جدا کنید؛ می‌توانید نوع را اول بنویسید: «طراحی: منتظر نقشه؛ متریال: کاشی نرسیده».'],
      ['    مانعی که از فهرست پاک کنید «رفع‌شده» ثبت می‌شود (تاریخچه می‌ماند) و مانع تازه اضافه می‌شود.'],
      ['۹) خانهٔ خالیِ عنوان، مسئول ۱، پیمانکار، وضعیت، درصد و تاریخ ابلاغ یعنی «بدون تغییر».'],
      ['۱۰) بعد از بارگذاری، پیش از ذخیره فهرست دقیق تغییرات را می‌بینید و می‌توانید هر سطر را کنار بگذارید.'],
      [''], ['طبقه‌ها:']].concat(BUILDING.slice().reverse().map(f => ['   ' + f.label + (/^B|GF/.test(f.key) ? '  (' + f.key + ')' : '')]))
      .concat([[''], ['محل‌های کارکرد گزارش روزانه:']]).concat(zones.map(z => ['   ' + z]));
    const sh2 = XLSX.utils.aoa_to_sheet(help); sh2['!cols'] = [{wch:120}];
    const wb = XLSX.utils.book_new(); try{ xlsBookRtl(wb); }catch(e){}
    XLSX.utils.book_append_sheet(wb, sh, 'فعالیت‌های اجرایی');
    XLSX.utils.book_append_sheet(wb, sh2, 'راهنما');
    XLSX.writeFile(wb, 'فعالیت‌های اجرایی - ' + toFa(todayShamsi()).replace(/\//g, '-') + '.xlsx');
  }

  function txParse(aoa){
    const nz = v => toEn(String(v == null ? '' : v)).replace(/[\s‌✎()]+/g, '').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک');
    const hr = aoa.findIndex(r => (r || []).some(v => /شناسه/.test(nz(v))));
    if(hr === -1) return {err:'ستون «شناسه» پیدا نشد. فایلی را بارگذاری کنید که از همین‌جا دانلود شده است.'};
    const H = (aoa[hr] || []).map(nz);
    const ci = {}, used = new Set();
    TX_DEF.filter(d => !d.ro).forEach(d => { const i = H.indexOf(nz(d.h)); if(i !== -1){ ci[d.k] = i; used.add(i); } });
    TX_DEF.filter(d => !d.ro && ci[d.k] == null).forEach(d => {
      const i = H.findIndex((h, j) => !used.has(j) && h && d.al.some(a => h.indexOf(nz(a)) !== -1) && !/رفع|آخرین|ابلاغکننده/.test(h));
      if(i !== -1){ ci[d.k] = i; used.add(i); }
    });
    /* فایل نسخهٔ قبل: «محل کارکرد / موقعیت» */
    if(ci.pos == null){ const i = H.findIndex((h, j) => !used.has(j) && /موقعیت|محل/.test(h)); if(i !== -1) ci.pos = i; }
    const cell = (r, k) => ci[k] == null ? null : String(r[ci[k]] == null ? '' : r[ci[k]]).trim();
    const out = [];
    aoa.slice(hr + 1).forEach((r, i) => {
      if(!r) return;
      const id = toEn(cell(r, 'id') || '').trim();
      if(!id) return;
      const x = {line: hr + i + 2, id};
      TX_DEF.filter(d => !d.ro && d.k !== 'id').forEach(d => { x[d.k] = cell(r, d.k); });
      out.push(x);
    });
    return {rows: out, cols: ci};
  }

  /* برنامهٔ تغییرات: فقط خانه‌هایی که با مقدار فعلی فرق دارند */
  function txPlan(parsed, cur){
    const byId = new Map(cur.map(r => [String(pick(r,T.id)), r]));
    const plan = [], unknown = [], dup = new Set(), seen = new Set();
    let same = 0;
    parsed.forEach(x => {
      if(seen.has(x.id)){ dup.add(x.id); return; }
      seen.add(x.id);
      const r = byId.get(x.id);
      if(!r){ unknown.push(x); return; }
      const c = txCur(r);
      const ch = {}, warn = [];
      const has = k => x[k] !== null && x[k] !== undefined;
      const filled = k => has(k) && x[k] !== '';
      // عنوان
      if(has('title')){
        if(x.title === '') { if(c.title) warn.push('عنوان خالی است؛ تغییر نکرد'); }
        else if(txNorm(x.title) !== txNorm(c.title)) ch.title = [c.title, x.title.trim()];
      }
      // مسئول‌ها
      if(filled('owner1') && nameKey(txNorm(x.owner1)) !== nameKey(c.owner1)){
        const p = txPerson(x.owner1);
        if(p === null) warn.push('مسئول ۱ «' + x.owner1 + '» در افراد سامانه نیست؛ تغییر نکرد');
        else if(nameKey(p) !== nameKey(c.owner1)) ch.owner1 = [c.owner1, p];
      }
      if(has('owner2') && nameKey(txNorm(x.owner2)) !== nameKey(c.owner2)){
        const p = txPerson(x.owner2);
        if(p === null) warn.push('مسئول ۲ «' + x.owner2 + '» در افراد سامانه نیست؛ تغییر نکرد');
        else if(nameKey(p || '') !== nameKey(c.owner2 || '')) ch.owner2 = [c.owner2, p];
      }
      // پیمانکار
      if(filled('side') && txNorm(x.side) !== txNorm(c.side)) ch.side = [c.side, txNorm(x.side)];
      // محل کارکرد: فقط خودِ محل، مثل گزارش روزانه
      if(has('pos')){
        const z = txZone(x.pos);
        if(txKey(z.v) !== txKey(c.pos)){
          ch.position = [c.pos, z.v];
          if(z.v && !z.known) warn.push('«' + z.v + '» در فهرست محل‌های گزارش روزانه نیست؛ همان‌طور که نوشته شده ذخیره می‌شود');
        }
      }
      // طبقه: ستون جدا؛ خالی یعنی «از روی محل»
      if(has('floor') && txNorm(x.floor) !== txNorm(c.floor)){
        const ks = x.floor === '' ? [] : taskFloorParse(x.floor);
        const code = ks ? ks.join(',') : '';
        if(ks === null) warn.push('طبقهٔ «' + x.floor + '» شناخته نشد؛ کنار گذاشته شد');
        else if(code !== c.floorEx || (!code && c.floorEx)){
          if(TASK_FLOOR_COL !== true) warn.push('ستون «طبقه» هنوز در پایگاه‌داده ساخته نشده؛ تغییر طبقه ذخیره نمی‌شود');
          else ch.floor = [c.floor, code ? (ks[0] === 'ALL' ? 'کل ساختمان' : ks.map(floorCode).join('، ')) : '(از روی محل کارکرد)', code];
        }
      }
      // وضعیت
      if(filled('status')){
        const s = txStatusOf(x.status);
        if(s === null) warn.push('وضعیت «' + x.status + '» شناخته نشد');
        else if(s !== c.status) ch.status = [TX_ST[c.status], TX_ST[s], s];
      }
      // درصد
      if(filled('pct')){
        const n = parseFloat(txNorm(x.pct).replace(/[%٪\s]/g, ''));
        if(isNaN(n) || n < 0 || n > 100) warn.push('درصد «' + x.pct + '» باید بین ۰ تا ۱۰۰ باشد');
        else if(Math.round(n) !== c.pct) ch.pct = [c.pct == null ? '' : toFa(c.pct) + '٪', toFa(Math.round(n)) + '٪', Math.round(n)];
      }
      // تاریخ‌ها
      if(filled('start')){
        const d = normDate(x.start);
        if(!d) warn.push('تاریخ ابلاغ «' + x.start + '» معتبر نیست');
        else if(d !== c.start) ch.start = [c.start, d];
      }
      if(has('due')){
        const d = x.due === '' ? '' : normDate(x.due);
        if(d === null) warn.push('موعد «' + x.due + '» معتبر نیست');
        else if(d !== c.due) ch.due = [c.due, d];
      }
      if(has('doneAt') && TASK_DONE_COL === true){
        const d = x.doneAt === '' ? '' : normDate(x.doneAt);
        if(d === null) warn.push('تاریخ تکمیل «' + x.doneAt + '» معتبر نیست');
        else if(d && d !== c.doneAt) ch.doneAt = [c.doneAt, d];
      }
      // موانع
      if(has('blk')){
        const want = txBlkParse(x.blk), open = c.blk;
        const kOf = t => txKey(t);
        const resolve = open.filter(o => !want.some(w => kOf(w.text) === kOf(o.text)));
        const add = want.filter(w => !open.some(o => kOf(o.text) === kOf(w.text)));
        const rekind = want.map(w => { const o = open.find(o => kOf(o.text) === kOf(w.text)); return o && !o.legacy && w.kind && w.kind !== o.kind ? {id:o.id, kind:w.kind, text:o.text} : null; }).filter(Boolean);
        if(resolve.length || add.length || rekind.length){
          ch.blk = [open.map(txBlkLine).join('؛ '), want.map(txBlkLine).join('؛ '), {resolve, add, rekind}];
          ch.blk.detail = resolve.map(o => 'رفع: ' + o.text).concat(add.map(a => 'جدید: ' + txBlkLine(a)), rekind.map(k => 'نوع: ' + txBlkLine(k)));
        }
      }
      if(!Object.keys(ch).length){ if(!warn.length) same++; else plan.push({id:x.id, line:x.line, r, ch, warn, skip:true}); return; }
      plan.push({id:x.id, line:x.line, r, c, ch, warn, on:true});
    });
    return {plan, unknown, dup: Array.from(dup), same};
  }

  let txState = null;
  function txModal(){
    let m = document.getElementById('txModal');
    if(!m){
      m = document.createElement('div'); m.id = 'txModal'; m.className = 'modal-bg tx-bg'; m.hidden = true;
      m.innerHTML = '<div class="modal tx" role="dialog" aria-modal="true" aria-label="بارگذاری اکسل فعالیت‌ها"></div>';
      document.body.appendChild(m);
      m.addEventListener('click', e => {
        if(e.target === m || e.target.closest('[data-txclose]')){ if(!(txState && txState.busy)) m.hidden = true; return; }
        const all = e.target.closest('[data-txall]');
        if(all){ const v = all.checked; txState.plan.forEach(p => { if(!p.skip) p.on = v; }); txPaint(); return; }
        const one = e.target.closest('[data-txon]');
        if(one){ const p = txState.plan[+one.dataset.txon]; if(p) p.on = one.checked; txPaintFoot(); return; }
        if(e.target.closest('[data-txgo]')) txApply();
      });
    }
    return m;
  }
  function txPaintFoot(){
    const m = txModal(); const n = txState.plan.filter(p => p.on && !p.skip).length;
    const b = m.querySelector('[data-txgo]'); if(b){ b.disabled = !n || txState.busy; b.querySelector('span').textContent = n ? 'ذخیرهٔ ' + toFa(n) + ' فعالیت' : 'سطری انتخاب نشده'; }
    const all = m.querySelector('[data-txall]'); if(all){ const ok = txState.plan.filter(p => !p.skip); all.checked = ok.length && ok.every(p => p.on); }
  }
  function txPaint(){
    const m = txModal(), S = txState, box = m.querySelector('.tx');
    const ok = S.plan.filter(p => !p.skip), warnN = S.plan.filter(p => p.warn.length).length;
    const nCh = ok.reduce((t, p) => t + Object.keys(p.ch).length, 0);
    const chip = (cls, n, t) => '<span class="tx-k ' + cls + '"><b>' + toFa(n) + '</b>' + t + '</span>';
    const fa = (f, v) => (f === 'start' || f === 'due' || f === 'doneAt') && v ? toFa(v) : v;
    box.innerHTML = '<div class="tx-head"><span class="tx-hic">' + TX_I.xls + '</span><div><b>بارگذاری اکسل فعالیت‌های اجرایی</b><small>' + esc(S.file) + '</small></div>'
      + '<button type="button" class="tx-x" data-txclose="1" aria-label="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div>'
      + '<div class="tx-sum">' + chip('', S.read, 'سطر خوانده شد') + chip('ch', ok.length, 'فعالیت تغییر کرده') + chip('ch', nCh, 'خانهٔ تغییر')
      +   chip('', S.same, 'بدون تغییر')
      +   (warnN ? chip('wr', warnN, 'هشدار') : '') + (S.unknown.length ? chip('bad', S.unknown.length, 'شناسهٔ ناشناخته') : '')
      +   (S.dup.length ? chip('bad', S.dup.length, 'شناسهٔ تکراری') : '') + '</div>'
      + (S.unknown.length ? '<div class="tx-note bad">' + TX_I.warn + 'سطرهای ' + S.unknown.slice(0, 8).map(u => toFa(u.line)).join('، ') + (S.unknown.length > 8 ? ' …' : '') + ' شناسه‌ای دارند که در فهرست نیست و نادیده گرفته می‌شوند.</div>' : '')
      + (S.plan.length
          ? '<div class="tx-list"><label class="tx-all"><input type="checkbox" data-txall="1"' + (ok.length && ok.every(p => p.on) ? ' checked' : '') + '><span>انتخاب همه</span></label>'
            + S.plan.map((p, i) => '<div class="tx-row' + (p.skip ? ' skip' : '') + '">'
              + (p.skip ? '<span class="tx-cbx"></span>' : '<input type="checkbox" class="tx-cb" data-txon="' + i + '"' + (p.on ? ' checked' : '') + '>')
              + '<div class="tx-body"><b>' + esc(pick(p.r,T.title) || 'فعالیت') + '</b><small>سطر ' + toFa(p.line) + ' · ' + esc(pick(p.r,T.m1) || '') + '</small>'
              + Object.keys(p.ch).map(f => f === 'blk'
                  ? p.ch.blk.detail.map(d => '<div class="tx-ch"><u>' + TX_F.blk + '</u><em>' + esc(d) + '</em></div>').join('')
                  : '<div class="tx-ch"><u>' + TX_F[f] + '</u><s>' + esc(fa(f, p.ch[f][0]) || '—') + '</s><i>←</i><em>' + esc(fa(f, p.ch[f][1]) || '(خالی)') + '</em>'
                  + '</div>').join('')
              + p.warn.map(w => '<div class="tx-w">' + TX_I.warn + esc(w) + '</div>').join('')
              + '</div></div>').join('') + '</div>'
          : '<div class="tx-empty"><b>تغییری پیدا نشد</b><span>همهٔ سطرهای فایل با اطلاعات فعلی یکی است.</span></div>')
      + '<div class="tx-prog" hidden><i></i><span></span></div>'
      + '<div class="tx-foot"><button type="button" class="mini" data-txclose="1">انصراف</button>'
      +   (ok.length ? '<button type="button" class="send tx-go" data-txgo="1">' + TX_I.up + '<span></span></button>' : '') + '</div>';
    txPaintFoot();
  }
  async function txImport(file){
    if(typeof XLSX === 'undefined'){ showDialog('warn','کمی صبر کنید','ابزار اکسل هنوز بارگذاری نشده؛ چند ثانیه بعد دوباره امتحان کنید.'); return; }
    let aoa = [];
    try{ const wb = XLSX.read(await file.arrayBuffer(), {type:'array'}); aoa = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], {header:1, raw:false, defval:''}); }
    catch(e){ showDialog('err','فایل خوانده نشد','این فایل اکسل معتبری نیست.'); return; }
    const p = txParse(aoa);
    if(p.err){ showDialog('warn','ستون شناسه نیست', p.err); return; }
    if(Object.keys(p.cols).length < 2){ showDialog('warn','ستونی برای اصلاح نیست','هیچ‌کدام از ستون‌های قابل اصلاح در فایل پیدا نشد.'); return; }
    await txPrep();
    const cur = await txRows();
    const r = txPlan(p.rows, cur);
    txState = Object.assign({file: file.name, read: p.rows.length, busy:false}, r);
    txModal().hidden = false;
    txPaint();
  }
  /* ذخیرهٔ یک فعالیت: ستون‌های خودِ فعالیت با یک PATCH، درصد و موانع در تاریخچه */
  async function txSaveOne(p){
    const ch = p.ch, body = {}, me = activeUserName(), today = todayShamsi();
    if(ch.title) body.title = ch.title[1];
    if(ch.owner1) body.owner1 = ch.owner1[1];
    if(ch.owner2) body.owner2 = ch.owner2[1] || null;
    if(ch.side) body.side = ch.side[1];
    if(ch.position) body.position = ch.position[1] || null;
    if(ch.floor) body.floor = ch.floor[2] || null;
    if(ch.start) body.start_date = ch.start[1];
    if(ch.due) body.due_date = ch.due[1] || null;
    if(ch.status){
      const s = ch.status[2];
      body.done = s === 'done'; body.doing = s === 'doing'; body.not_done = s === 'todo';
      if(TASK_DONE_COL === true) body.done_date = s === 'done' ? ((ch.doneAt && ch.doneAt[1]) || p.c.doneAt || today) : null;
    }else if(ch.doneAt && TASK_DONE_COL === true) body.done_date = ch.doneAt[1];
    if(Object.keys(body).length) await supaFetch('tasks?id=eq.' + encodeURIComponent(p.id), {method:'PATCH', body});
    if(ch.pct) await supaFetch('nudges', {method:'POST', body:[{date_fa: today, from_name: me, to_name: me, kind: TP_KIND,
      item_id: String(p.id), title: 'درصد', message: String(ch.pct[2]), seen: true}]});
    /* پیشرفت تخصص در فضاها هم با همین تغییر بالا می‌رود */
    try{ const L = window.tkSkillPg ? window.tkSkillPg(taskById(p.id)) : null;
      if(L && window.pgSetFloors){ const pv = ch.pct ? +ch.pct[2] : (ch.status && ch.status[2] === 'done' ? 100 : null); if(pv != null && pv > (L.p || 0)) await window.pgSetFloors(L.s, L.fl, pv); } }catch(e){}
    if(ch.blk){
      const op = ch.blk[2], note = 'رفع از طریق اکسل';
      for(const o of op.resolve){
        let bid = o.id;
        if(o.legacy){
          const made = await supaFetch('nudges', {method:'POST', prefer:'return=representation', body:[{date_fa: today, from_name: me,
            to_name: me, kind: TB_KIND, item_id: String(p.id), title: o.kind || '', message: o.text, seen: true}]});
          bid = made && made[0] && made[0].id;
        }
        if(bid) await supaFetch('nudges', {method:'POST', body:[{date_fa: today, from_name: me, to_name: me,
          kind: TB_EV_KIND, item_id: String(bid), title: 'رفع', message: note, seen: true}]});
      }
      for(const a of op.add) await supaFetch('nudges', {method:'POST', body:[{date_fa: today, from_name: me,
        to_name: pick(p.r,T.m1) || me, kind: TB_KIND, item_id: String(p.id), title: a.kind || '', message: a.text, seen: true}]});
      for(const k of op.rekind) await supaFetch('nudges?id=eq.' + encodeURIComponent(k.id), {method:'PATCH', body:{title: k.kind}});
    }
  }
  async function txApply(){
    const S = txState; if(!S || S.busy) return;
    const todo = S.plan.filter(p => p.on && !p.skip);
    if(!todo.length) return;
    S.busy = true; txPaintFoot();
    const m = txModal(), pg = m.querySelector('.tx-prog'), bar = pg.querySelector('i'), lab = pg.querySelector('span');
    pg.hidden = false;
    let done = 0; const failed = [];
    for(let i = 0; i < todo.length; i += 5){
      await Promise.all(todo.slice(i, i + 5).map(async p => {
        try{ await txSaveOne(p); }
        catch(e){ failed.push(p); }
        done++; bar.style.width = Math.round(done / todo.length * 100) + '%'; lab.textContent = toFa(done) + ' از ' + toFa(todo.length);
      }));
    }
    const okRows = todo.filter(p => failed.indexOf(p) === -1);
    /* خلاصهٔ موانع روی خودِ فعالیت، و اعلان تکمیل برای تازه انجام‌شده‌ها */
    if(okRows.some(p => p.ch.blk || p.ch.pct)){ try{ await loadTaskBlockers(true); }catch(e){} }
    for(const p of okRows.filter(p => p.ch.blk)){ try{ await tbSync(p.id); }catch(e){} }
    for(const p of okRows.filter(p => p.ch.status && p.ch.status[2] === 'done')){ try{ await notifyTaskDone(p.id); }catch(e){} }
    S.busy = false;
    m.hidden = true;
    try{ clearNetCache(); }catch(e){}
    try{ if(typeof tasksLoaded !== 'undefined') tasksLoaded = false; }catch(e){}
    try{ if(typeof loadTasks === 'function') await loadTasks(); }catch(e){}
    showDialog(failed.length ? 'warn' : 'ok', failed.length ? 'بخشی ذخیره نشد' : 'ذخیره شد',
      toFa(okRows.length) + ' فعالیت به‌روز شد.' + (failed.length ? ' ' + toFa(failed.length) + ' سطر ذخیره نشد (سطرهای ' + failed.slice(0, 8).map(f => toFa(f.line)).join('، ') + '). دوباره همان فایل را بارگذاری کنید؛ فقط همین‌ها دوباره فرستاده می‌شوند.' : ''));
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-txxl]');
    if(!b) return;
    if(!txCanBulk()){ showDialog('warn','دسترسی ندارید','دانلود و بارگذاری اکسل فقط برای ادمین است.'); return; }
    if(b.dataset.txxl === 'out') txExport();
    else{
      let f = document.getElementById('txFile');
      if(!f){ f = document.createElement('input'); f.type = 'file'; f.id = 'txFile'; f.accept = '.xlsx,.xls,.csv'; f.hidden = true; document.body.appendChild(f);
        f.addEventListener('change', () => { const x = f.files && f.files[0]; f.value = ''; if(x) txImport(x); }); }
      f.click();
    }
  });

