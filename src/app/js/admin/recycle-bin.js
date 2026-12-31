  /* ====== سطل بازیافت (بازگردانی برای مدیر) ======
     هر حذف: ردیف خام در فهرست‌ها (kind «سطل بازیافت») — اگر بزرگ بود، در فضای ابری و فقط پیوندش.
     نگه‌داری: ۶۰ مورد آخر. بازگردانی همان ردیف را با همان شناسه برمی‌گرداند. */
  const TRASH_KIND = 'سطل بازیافت';
  async function trashKeep(table, target, id){
    if(!table || !id || /^(lists|nudges|feed_reads)$/.test(table)) return;
    const R = await supaFetch(table + '?id=eq.' + encodeURIComponent(id) + '&limit=1');
    const row = Array.isArray(R) ? R[0] : null; if(!row) return;
    let title = ''; try{ const r0 = (typeof admRowById === 'function') ? admRowById(id, target) : null; title = r0 ? (arTitleOf(target, r0) || '') : ''; }catch(e){}
    if(!title) title = String(row.title || row.subject || row.name || row.activity || row.number || id).slice(0, 80);
    const meta = {t: table, g: target || '', id: String(id), ti: title, by: activeUserName(), at: new Date().toISOString()};
    let body = JSON.stringify(Object.assign({}, meta, {row}));
    if(body.length > 2200){
      try{ const f = new File([JSON.stringify(row)], 'trash-' + table + '-' + id + '.json', {type: 'application/json'}); meta.lk = await s3UpMain(f, null, 'trash'); body = JSON.stringify(meta); }
      catch(e){ body = JSON.stringify(Object.assign({}, meta, {row: null, big: 1})); }
    }
    await listsPut([{kind: TRASH_KIND, value: meta.at + '¦' + body}], 'merge');
  }
  async function trashList(){
    const R = await supaFetch('lists?kind=eq.' + encodeURIComponent(TRASH_KIND) + '&select=value&order=value.desc&limit=60');
    return (R || []).map(x => { const v = String(x.value || ''), i = v.indexOf('¦'); try{ return Object.assign({key: v.slice(0, i), raw: v}, JSON.parse(v.slice(i + 1))); }catch(e){ return null; } }).filter(Boolean);
  }
  async function trashRestore(it){
    let row = it.row;
    if(!row && it.lk){ const m = String(it.lk).match(/^s3b?:([^#]+)#?(.*)$/); const u = m ? await s3Url(m[1], m[2] || '', false) : ''; if(u){ const r = await fetch(u); row = await r.json(); } }
    if(!row) throw new Error('نسخهٔ ذخیره‌شدهٔ این مورد در دسترس نیست');
    await supaFetch(it.t + '?on_conflict=id', {method: 'POST', headers: {'Prefer': 'resolution=merge-duplicates'}, body: [row]});
    await listsDel(TRASH_KIND, {eq: it.raw});
    try{ clearNetCache(); }catch(e){}
  }
  window.trashList = trashList; window.trashRestore = trashRestore;
  async function trashPaint(){
    const box = document.getElementById('trashBox'); if(!box) return;
    box.innerHTML = '<div class="trs-h"><b>سطل بازیافت</b><small>اسناد و ردیف‌های حذف‌شده — بازگردانی با همان شناسه و همهٔ اطلاعات</small></div><div class="trs-l"><div class="trs-0">در حال دریافت…</div></div>';
    let L = []; try{ L = await trashList(); }catch(e){ box.querySelector('.trs-l').innerHTML = '<div class="trs-0">دریافت نشد.</div>'; return; }
    const KL = {statements:'صورت وضعیت', contracts:'قرارداد', letters:'نامه', minutes:'صورتجلسه', designs:'سند طراحی', tasks:'فعالیت', activities:'گزارش', issues:'مانع', machines:'ماشین‌آلات'};
    box.querySelector('.trs-l').innerHTML = L.length ? L.map((x, i) => '<div class="trs-r"><span class="trs-k">' + esc(KL[x.t] || x.t) + '</span><span class="trs-t"><b>' + esc(x.ti || x.id) + '</b><small>حذف: ' + esc(x.by || '—') + ' · ' + esc(stampFa(x.at) || '') + '</small></span>'
        + '<button type="button" class="mini" data-trsr="' + i + '"' + (x.row || x.lk ? '' : ' disabled title="نسخهٔ کامل ذخیره نشد"') + '>بازگردانی</button></div>').join('')
      : '<div class="trs-0">چیزی حذف نشده است.</div>';
    box.__L = L;
  }
  document.addEventListener('click', async e => {
    const b = e.target.closest && e.target.closest('[data-trsr]'); if(!b) return;
    const box = b.closest('#trashBox'); const it = box && box.__L && box.__L[+b.dataset.trsr]; if(!it) return;
    if(!(await askConfirm('بازگردانی', '«' + (it.ti || it.id) + '» با همهٔ اطلاعاتش برگردانده شود؟', 'بازگردانی'))) return;
    b.disabled = true; b.textContent = 'در حال بازگردانی…';
    try{ await trashRestore(it); shrToast('برگردانده شد'); try{ adminLoaded = false; tasksLoaded = false; }catch(er){} trashPaint(); }
    catch(err){ b.disabled = false; b.textContent = 'بازگردانی'; showDialog('err', 'بازگردانده نشد', friendlyErr(err)); }
  });
  window.trashPaint = trashPaint;
  async function supaAction(obj){
    try{
      if(obj.action === 'nudge'){
        const R = await supaFetch('nudges', {method:'POST', prefer:'return=representation', body:[{
          date_fa: obj.date, from_name: obj.from, to_name: obj.to, kind: obj.kind,
          item_id: obj.itemId, title: obj.title, message: obj.message, seen:false
        }]});
        /* ردیف ثبت‌شده همان لحظه در فهرست می‌نشیند (پیام دیگر منتظر خواندن دوباره نمی‌ماند) */
        try{ const row = Array.isArray(R) && R[0]; if(row && obj.kind === MSG_KIND){ const fr = fromSupa('nudges', row); nudgeCache.rows = [fr].concat((nudgeCache.rows || []).filter(x => String(pick(x,N.id)) !== String(row.id))); allMessages = nudgeCache.rows; } }catch(e){}
        return true;
      }
      if(obj.action === 'nudgeRead'){
        await supaFetch('nudges?id=eq.' + encodeURIComponent(obj.id), {method:'PATCH', body:{seen:true}});
        return true;
      }
      const table = (obj.action === 'taskUpdate') ? 'tasks' : (SUPA_TABLE[obj.target] || 'activities');
      if(obj.action === 'delete'){
        /* سطل بازیافت: پیش از حذف، خودِ ردیف (همان‌طور که در پایگاه‌داده است) نگه داشته می‌شود تا مدیر بتواند برگرداند */
        try{ await trashKeep(table, obj.target, obj.id); }catch(e){}
        await supaFetch(table + '?id=eq.' + encodeURIComponent(obj.id), {method:'DELETE'});
        return true;
      }
      let rvAddN = null, rvDropN = [];
      /* هر مسیری (منوی سریع، فرم ویرایش، کارت‌ها) که گروه بررسی را عوض
         کند و سند روی «رد» مانده باشد، سند را به «بررسی داخلی» برمی‌گرداند. */
      try{
        if(obj.action === 'update' && (obj.target === 'statement' || obj.target === 'contract')
           && obj.values && obj.values['rvWho'] != null){
          const cur = (typeof rowMap !== 'undefined' && rowMap.get) ? rowMap.get(obj.id, obj.target) : null;
          const before = cur ? String(pick(cur,['rvWho']) || '') : '';
          const after = String(obj.values['rvWho'] || '');
          const norm = v => v.split('|').map(x => nameKey(x)).filter(Boolean).sort().join('|');
          const stage = String(obj.values['وضعیت رسیدگی'] != null
            ? obj.values['وضعیت رسیدگی'] : (cur ? pick(cur,AD.review) : '') || '');
          /* ====== ثبت دور بررسی داخلی از هر مسیری ======
             تا حالا فقط منوی سریعِ مسئولین دور را می‌بست؛ اگر همان
             تعویض از فرم ویرایش کامل انجام می‌شد، تاریخ و افراد دور
             قبلی جایی ثبت نمی‌شد و نمودار آن را از دست می‌داد.
             اینجا مرکزی است: هر تغییرِ گروه بررسی از هر مسیر، دور
             قبلی را با تاریخ و افرادش می‌بندد. */
          const nOld = cur ? stageLogOf(cur).filter(x => x && x.type === 'rv-round').length : 0;
          const supplied = Array.isArray(obj.values['rvStageLog']) ? obj.values['rvStageLog'] : null;
          const nNew = supplied ? supplied.filter(x => x && x.type === 'rv-round').length : nOld;
          const alreadyLogged = nNew > nOld;   // منوی سریع خودش بسته است

          const bArr = before.split('|').map(x => x.trim()).filter(Boolean);
          const aArr = after.split('|').map(x => x.trim()).filter(Boolean);
          if(obj.__path !== 'old') rvAddN = {kind: obj.target, id: obj.id, add: aArr.filter(n0 => !bArr.some(b0 => nameKey(b0) === nameKey(n0))), all: aArr};
          rvDropN = bArr.filter(b0 => !aArr.some(n0 => nameKey(n0) === nameKey(b0)));
          const kept = bArr.filter(b0 => aArr.some(n0 => nameKey(n0) === nameKey(b0)));
          const replaced = bArr.length && aArr.length && kept.length < bArr.length;

          if(cur && replaced && !alreadyLogged && !obj.__path){
            const day0 = normDate(obj.values['rvISent'] || '') || todayShamsi();
            const logNow = supplied || stageLogOf(cur);
            let curStart = pick(cur,['rvISent']) || '';
            for(let q = logNow.length - 1; q >= 0; q--){
              if(logNow[q] && logNow[q].type === 'rv-start' && logNow[q].date){
                curStart = logNow[q].date; break;
              }
            }
            const doneNow = reviewersDoneOf(cur);
            obj.values['rvStageLog'] = logNow.concat([{
              type:'rv-round', n: nOld + 1, who: bArr,
              done: bArr.filter(b0 => doneNow.has(nameKey(b0))),
              from: curStart, to: day0, days: faDiff(curStart, day0), by: activeUserName()
            }, {
              type:'rv-start', n: nOld + 2, date: day0, who: aArr, by: activeUserName()
            }]).slice(-60);
            if(obj.values['rvDone'] == null) obj.values['rvDone'] = '';
            if(obj.values['rvIOk']  == null) obj.values['rvIOk']  = '';
          }

          if(after && norm(after) !== norm(before) && /^رد/.test(stage) && !obj.__path){
            obj.values['وضعیت رسیدگی'] = 'بررسی داخلی';
            const lg = Array.isArray(obj.values['rvStageLog']) ? obj.values['rvStageLog']
                     : (cur ? stageLogOf(cur) : []);
            obj.values['rvStageLog'] = lg.concat([{from: stage, to:'بررسی داخلی',
              date: todayShamsi(), by: activeUserName()}]).slice(-60);
          }
        }
      }catch(e){}
      await colsReady(table); const patch = toSupa(table, obj.values || {});
      delete patch.id;

      // تاریخچهٔ ارسال: تاریخ قبلی نگه داشته می‌شود
      if(patch.sent_date !== undefined){
        try{
          const cur = await supaFetch(table + '?id=eq.' + encodeURIComponent(obj.id)
            + '&select=sent_date,send_history', {prefer:'return=representation'});
          const old = cur && cur[0] ? String(cur[0].sent_date || '').trim() : '';
          if(old && old !== String(patch.sent_date).trim()){
            const hist = String((cur[0].send_history || '')).split('،').map(x => x.trim()).filter(Boolean);
            if(hist.indexOf(old) === -1) hist.push(old);
            patch.send_history = hist.join('، ');
          }
        }catch(e){}
      }
      /* ردیفِ ذخیره‌شده از سرور برمی‌گردد و سنجیده می‌شود؛ اگر سرور هیچ ردیفی را تغییر نداد (قانون دسترسی)
         یا مقداری را که پاک کردیم دوباره گذاشت، به‌جای «ذخیره شد»ِ دروغین خطای روشن نشان داده می‌شود */
      const res = await supaFetch(table + '?id=eq.' + encodeURIComponent(obj.id), {method:'PATCH', body: patch, prefer: 'return=representation'});
      /* سنجش نرم‌تر (۵۰۳ ویرایش صورت وضعیت را بی‌دلیل «ذخیره نشد» می‌کرد): پاسخ خالی فقط وقتی خطاست که سند خواندنی باشد
         (یعنی به‌روزرسانی واقعاً به ردیفی نخورد)؛ مقداری که سرور خودش دوباره پر کرد فقط خبر داده می‌شود، ذخیره موفق است */
      if(Array.isArray(res)){
        if(!res.length){ let seen = null; try{ seen = await supaFetch(table + '?select=id&id=eq.' + encodeURIComponent(obj.id), {prefer: 'return=representation'}); }catch(e){}
          if(Array.isArray(seen) && seen.length) throw new Error('سرور این سند را تغییر نداد؛ اجازهٔ ویرایش آن در پایگاه‌داده برای این حساب نیست.'); }
        else{ const back = res[0] || {};
          const stuck = Object.keys(patch).filter(c => patch[c] === null && c in back && back[c] != null && String(back[c]).trim() !== '');
          if(stuck.length) try{ shrToast('ذخیره شد؛ سرور «' + stuck.join('، ') + '» را خودش پر کرد'); }catch(e){} }
      }
      /* تغییرِ ذخیره‌شده همان لحظه در حافظه و صفحه دیده می‌شود (مسئول، بررسی‌کننده، وضعیت…) */
      try{ if(obj.action === 'update' && /^(statement|contract|minute|letter|design)$/.test(obj.target) && obj.values && typeof rowMap !== 'undefined'){
          const r0 = rowMap.get(obj.id, obj.target); if(r0) Object.keys(obj.values).forEach(k => { if(k.indexOf('__') !== 0) try{ setCell(r0, k, obj.values[k]); }catch(e){} });
          clearTimeout(window.__liveT); window.__liveT = setTimeout(() => { try{ if(typeof applyAdminFilters === 'function') applyAdminFilters(); }catch(e){} try{ window.deckRefill && window.deckRefill(); }catch(e){} try{ window.dispatchEvent(new CustomEvent('pm:docs', {detail: {kind: obj.target, id: obj.id}})); }catch(e){} }, 60); } }catch(e){}
      /* بعد از ویرایش سند، نمایه‌ها (نام طرف، پیمانکاران، فهرست‌ها، کارت‌ها) از نو ساخته و داده تازه خوانده می‌شود —
         پیش‌تر فقط خانه‌های همان ردیف عوض می‌شد و نام پیمانکار تازه در کارت‌ها و فهرست‌ها نمی‌آمد */
      try{ if(obj.action === 'update' && /^(statement|contract|minute|letter|design)$/.test(obj.target)){ clearTimeout(window.__admReT);
        window.__admReT = setTimeout(async () => { try{ clearNetCache(); }catch(e){} try{ ctrInvalidate(); }catch(e){} try{ await loadAdmin(); }catch(e){}
          try{ applyAdminFilters(); }catch(e){} try{ window.ctcRepaint && window.ctcRepaint(); }catch(e){} try{ window.deckRefill && window.deckRefill(); }catch(e){} }, 700); } }catch(e){}
      /* هر مسیری که نفر تازه برای بررسی داخلی ابلاغ کند، همان لحظه اعلان مستقیم */
      if(rvAddN && rvAddN.add.length) try{ setTimeout(() => { try{ notifyNewReviewers(rvAddN.kind, rvAddN.id, rvAddN.add, rvAddN.all); }catch(e){} }, 0); }catch(e){}
      /* نفری که از مسیر برداشته شد: اعلان ابلاغ همین سند برایش «خوانده» می‌شود (در همهٔ دستگاه‌ها و شمارها) */
      if(rvDropN.length) try{ setTimeout(async () => { for(const w of rvDropN){ try{ await supaFetch('nudges?item_id=eq.' + encodeURIComponent(obj.id) + '&to_name=eq.' + encodeURIComponent(w) + '&kind=eq.' + encodeURIComponent(obj.target) + '&message=like.' + encodeURIComponent('*بررسی داخلی این مورد را به شما سپرد*'), {method: 'PATCH', body: {seen: true}}); }catch(e){} } try{ invalidateNudges && invalidateNudges(); }catch(e){} }, 0); }catch(e){}
      return true;
    }catch(err){
      lastServerError = friendlyErr(err); window.__lastSrvRaw = String(err && err.message || err || '');
      return false;
    }
  }

  /* ارسال به کارفرما و پرداخت صورت وضعیت/قرارداد، مثل تکمیل فعالیت، به
     مدیران (سطح ۱ و ۲) در دستهٔ «تکمیل‌شده»ی اعلان‌ها خبر داده می‌شود */
  const PY_CANCEL = 'ثبت پرداخت لغو شد؛ چیزی تغییر نکرد.';
  const ADM_LIVE_KINDS = ['statement', 'contract', 'letter', 'minute', 'design'];
  function admApplyLocal(kind, id, values){
    const row = admRowById(id, kind); if(!row) return;
    Object.keys(values).forEach(h => {
      if(/^__/.test(h)) return;
      const nk = normKey(h);
      const key = Object.keys(row).find(k => normKey(k) === nk) || h;
      row[key] = values[h] == null ? '' : values[h];
    });
    admLiveRefresh(kind, id);
  }
  /* بازسازیِ درجای یک سند: سطر فهرست، کارت دفتر فنی و پنل‌های سند طراحی؛
     بازبودن کارت حفظ می‌شود و بقیهٔ صفحه دست نمی‌خورد */
  const admLiveQ = new Map();
  function admLiveRefresh(kind, id){
    admLiveQ.set(String(id), kind);
    if(admLiveRefresh.t) return;
    admLiveRefresh.t = setTimeout(() => {
      admLiveRefresh.t = 0;
      const q = Array.from(admLiveQ.entries()); admLiveQ.clear();
      q.forEach(([id2, k2]) => { try{ admLiveOne(k2, id2); }catch(e){} });
      try{ markAlertCards('#adminView'); }catch(e){}
      try{ deckReindex(); }catch(e){}
    }, 30);
  }
