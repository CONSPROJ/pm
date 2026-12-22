  /* ====== دیسیپلین‌ها ======
     یک فهرست برای همه: رشتهٔ فعالیت‌ها، رشتهٔ افراد، دیسیپلین پرونده‌های پیمانکار
     و رشتهٔ اسناد طراحی. تغییر نام یا یکی کردن، همهٔ این‌ها را با هم عوض می‌کند. */
  let discData = null, discBusy = false, discOpen = '';
  async function discEnsure(force){
    if((discData && !force) || discBusy) return;
    discBusy = true;
    try{ const b = await fetchBundle(normDate(dateInput.value) || todayShamsi()); discData = {tasks: (b && b.tasks) || [], designs: (b && b.admin && b.admin.designs) || []}; }catch(e){ discData = {tasks: [], designs: []}; }
    discBusy = false;
    try{ ctcRepaint(); }catch(e){}
  }
  function discUsage(){
    const m = new Map();
    const g = n => { n = String(n == null ? '' : n).trim(); if(!n) return null; let o = m.get(n); if(!o){ o = {n, t: 0, c: 0, p: 0, d: 0}; m.set(n, o); } return o; };
    tkCatList.forEach(g);
    const D = discData || {tasks: [], designs: []};
    const tasks = D.tasks.length ? D.tasks : ((typeof tasksAll !== 'undefined' && tasksAll) || []);
    tasks.forEach(r => { const o = g(pick(r,T.cat)); if(o) o.t++; });
    ctrContacts.forEach(c => { const o = g(c.d); if(o) o.c++; });
    try{ pdMap.forEach(d => { const o = g(d); if(o) o.p++; }); }catch(e){}
    D.designs.forEach(r => { (typeof dsDiscs === 'function' ? dsDiscs(pick(r,AD.dDisc)) : [pick(r,AD.dDisc)]).forEach(d => { const o = g(d); if(o) o.d++; }); });
    return Array.from(m.values()).filter(o => !tkCatHidden.has(o.n) || (o.t + o.c + o.p + o.d)).sort((a, b) => (b.t + b.c + b.p + b.d) - (a.t + a.c + a.p + a.d) || a.n.localeCompare(b.n, 'fa'));
  }
  async function discRename(oldN, newN){
    oldN = String(oldN || '').trim(); newN = String(newN || '').replace(/\s+/g, ' ').trim();
    if(!oldN || !newN || oldN === newN) return false;
    const U = discUsage(), o = U.find(x => x.n === oldN) || {t: 0, c: 0, p: 0, d: 0}, merge = U.some(x => x.n === newN);
    const parts = [o.t ? toFa(o.t) + ' فعالیت' : '', o.c ? toFa(o.c) + ' پیمانکار' : '', o.p ? toFa(o.p) + ' نفر' : '', o.d ? toFa(o.d) + ' سند طراحی' : ''].filter(Boolean);
    if(!(await askConfirm(merge ? 'یکی کردن دیسیپلین' : 'تغییر نام دیسیپلین', (merge ? '«' + oldN + '» با «' + newN + '» یکی می‌شود' : 'نام «' + oldN + '» به «' + newN + '» تغییر می‌کند') + (parts.length ? ' و ' + parts.join('، ') + ' هم عوض می‌شوند.' : '.'), merge ? 'یکی کن' : 'تغییر نام'))) return false;
    try{
      if(o.t) await supaFetch('tasks?category=eq.' + encodeURIComponent(oldN), {method:'PATCH', body:{category: newN}});
      if(o.d) await supaFetch('designs?discipline=eq.' + encodeURIComponent(oldN), {method:'PATCH', body:{discipline: newN}});
      for(const c of Array.from(ctrContacts.values())){ if(String(c.d || '').trim() === oldN){ const cp = Object.assign({}, c, {d: newN}); delete cp.name; await ctrContactSave(c.name, cp); } }
      if(o.p){ const rows = []; pdMap.forEach((d, k) => { if(d === oldN) pdMap.set(k, newN); }); pdMap.forEach((d, k) => { const nm = (listNames().find(x => nameKey(x) === k)) || k; rows.push(nm + '¦' + d); }); await zmSaveKind(PD_KIND, rows); }
      try{ await kxListAdd(TK_CAT_KIND, newN); }catch(e){}
      try{ await kxListDel(TK_CAT_KIND, oldN); }catch(e){}
      if(TK_CAT_DEF.indexOf(oldN) !== -1 || DESIGN_DISC.indexOf(oldN) !== -1){ tkCatHidden.add(oldN); try{ await kxListAdd(TK_CAT_HIDE, oldN); }catch(e){} }
      tkCatHidden.delete(newN); try{ await kxListDel(TK_CAT_HIDE, newN); }catch(e){}
      tkCatList = Array.from(new Set(tkCatList.filter(x => x !== oldN).concat([newN])));
      /* داده‌های در حافظه هم همین الان */
      const fix = (arr, key) => (arr || []).forEach(x => { const r = x && x.row && x.kind ? x.row : x; if(r && String(pick(r, key) || '').trim() === oldN) setCell(r, key[0], newN); });
      try{ fix(tasksAll, T.cat); }catch(e){}
      try{ fix((adminAll || []).filter(x => x.kind === 'design'), AD.dDisc); }catch(e){}
      if(discData){ fix(discData.tasks, T.cat); fix(discData.designs, AD.dDisc); }
      clearNetCache(); try{ tasksLoaded = false; adminLoaded = false; }catch(e){}
      discOpen = '';
      return true;
    }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); return false; }
  }
  document.addEventListener('click', async e => {
    const t = e.target; if(!t.closest || !t.closest('.dsc2')) return;
    const au = t.closest('[data-discauto]'); if(au){ au.disabled = true; au.textContent = 'در حال بررسی همه…'; daDone = false; await daRun(true); await discEnsure(true); ctcRepaint(); return; }
    const op = t.closest('[data-discop]'); if(op){ discOpen = discOpen === op.dataset.discop ? '' : op.dataset.discop; ctcRepaint(); return; }
    const ad = t.closest('[data-discadd]');
    if(ad){ const i = t.closest('.dsc2').querySelector('.dsc2-in'), v = String(i.value || '').replace(/\s+/g, ' ').trim(); if(!v) return;
      if(discUsage().some(x => x.n === v)){ showDialog('warn', 'از قبل هست', '«' + v + '» در فهرست هست.'); return; }
      ad.disabled = true; try{ await kxListAdd(TK_CAT_KIND, v); tkCatHidden.delete(v); try{ await kxListDel(TK_CAT_HIDE, v); }catch(err){} tkCatList.push(v); clearNetCache(); }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); }
      ctcRepaint(); return; }
    const rn = t.closest('[data-discren]');
    if(rn){ const v = rn.closest('.dsc2-ed').querySelector('.dsc2-nn').value; rn.disabled = true; await discRename(rn.dataset.discren, v); ctcRepaint(); return; }
    const dl = t.closest('[data-discdel]');
    if(dl && !dl.disabled){ const n = dl.dataset.discdel;
      if(!(await askConfirm('حذف دیسیپلین', '«' + n + '» از فهرست دیسیپلین‌ها برداشته شود؟', 'حذف'))) return;
      try{ await kxListDel(TK_CAT_KIND, n); }catch(err){}
      tkCatHidden.add(n); try{ await kxListAdd(TK_CAT_HIDE, n); }catch(err){}
      tkCatList = tkCatList.filter(x => x !== n); discOpen = ''; clearNetCache(); ctcRepaint(); }
  }, true);
  document.addEventListener('keydown', e => { if(e.key === 'Enter' && e.target && e.target.classList && e.target.classList.contains('dsc2-in')){ e.preventDefault(); const b = e.target.closest('.dsc2').querySelector('[data-discadd]'); if(b) b.click(); } });
  /* ====== تخصص‌ها ======
     همهٔ تخصص‌ها از گزارش‌های روزانه، پرونده‌های پیمانکار و فهرست پروژه، با شمار
     کاربرد. تخصص‌های شبیه (تکراری) پیشنهاد می‌شوند تا یکی شوند. تغییر نام یا
     یکی کردن، گزارش‌ها، پرونده‌ها، فهرست کشویی و تفکیک پیمانکارها را با هم عوض می‌کند. */
  let skOpen = '', skBusy = false, skQ = '';
  const skSel = new Set();
  function skUsage(){
    const m = new Map();
    const g = v => { v = String(v == null ? '' : v).replace(/\s+/g, ' ').trim(); if(!v) return null; let o = m.get(v); if(!o){ o = {n: v, r: 0, c: 0, l: 0}; m.set(v, o); } return o; };
    const rows = (typeof mtAllRows !== 'undefined' && mtAllRows && mtAllRows.length) ? mtAllRows.map(x => x.skill) : (allRows || []).map(r => pick(r,F.skill));
    rows.forEach(v => { const o = g(v); if(o) o.r++; });
    ctrContacts.forEach(c => ctrTagsOf(c.s).forEach(v => { const o = g(v); if(o) o.c++; }));
    try{ const sl = document.getElementById('skillList'); if(sl) Array.from(sl.options).forEach(op => { const o = g(op.value); if(o) o.l++; }); }catch(e){}
    return Array.from(m.values()).filter(o => !skHidden.has(o.n) || o.r || o.c).sort((a, b) => (b.r + b.c) - (a.r + a.c) || a.n.localeCompare(b.n, 'fa'));
  }
  /* جفت‌های شبیه: همان کلید (فاصله، نیم‌فاصله، ی/ک) یا شباهت بالا */
  function skDupes(U){
    const out = [], L = U.slice(0, 250);
    for(let i = 0; i < L.length; i++) for(let j = i + 1; j < L.length; j++){
      const a = L[i], b = L[j];
      if(skNo.has(skPairId(a.n, b.n))) continue;
      const same = normName(a.n) === normName(b.n) || a.n.replace(/[\s‌]+/g, '') === b.n.replace(/[\s‌]+/g, '');
      let sim = same ? 1 : 0; if(!same){ try{ sim = nameSim(a.n, b.n); }catch(e){} }
      if(sim >= 0.8) out.push({a, b, sim});
    }
    return out.sort((x, y) => y.sim - x.sim).slice(0, 30);
  }
  window.openSkillsDir = () => { ctdState.tab = 'skill'; try{ window.homeWrite && window.homeWrite('ctr'); }catch(e){} setTimeout(() => { try{ ctdState.tab = 'skill'; ctcRepaint(); }catch(e){} }, 60); };
  function skHtml(){
    try{ if(typeof mtAllRows !== 'undefined' && !mtAllRows && !mtAllBusy) mtLoadAllNames().then(() => { if(ctdState.tab === 'skill') ctcRepaint(); }); }catch(e){}
    const U = skUsage(), D = skDupes(U), q = String(skQ || '').trim();
    const cnt = o => [o.r ? toFa(o.r) + ' ردیف گزارش' : '', o.c ? toFa(o.c) + ' پیمانکار' : ''].filter(Boolean);
    const list = q ? U.filter(o => o.n.indexOf(q) !== -1 || toEn(o.n).indexOf(toEn(q)) !== -1) : U;
    return '<div class="dsc2 skx"><div class="cdx-note">همهٔ تخصص‌های گزارش‌های روزانه، پرونده‌های پیمانکار و فهرست پروژه. تخصص‌های <b>تکراری یا شبیه</b> را یکی کنید تا فهرست‌ها و گزارش‌ها تمیز بمانند؛ تغییر نام همه‌جا با هم اعمال می‌شود.</div>'
      + (D.length ? '<div class="ctdk-sug skx-dup"><div class="ctx-sh"><b>تخصص‌های تکراری یا شبیه (' + toFa(D.length) + ')</b><small>نامی را که باید بماند بزنید؛ دیگری در آن ادغام می‌شود</small></div>'
          + D.slice(0, 12).map(x => '<div class="skx-p" data-ska="' + esc(x.a.n) + '" data-skb="' + esc(x.b.n) + '">'
            + '<span class="ctm-sim" title="شباهت"><i style="width:' + Math.round(x.sim * 100) + '%"></i></span>'
            + '<button type="button" class="skx-k" data-skkeep="a"><b>' + esc(x.a.n) + '</b><small>' + (cnt(x.a).join(' · ') || 'فقط در فهرست') + '</small><em>این بماند</em></button>'
            + '<button type="button" class="skx-k" data-skkeep="b"><b>' + esc(x.b.n) + '</b><small>' + (cnt(x.b).join(' · ') || 'فقط در فهرست') + '</small><em>این بماند</em></button>'
            + '<button type="button" class="ctm-n" data-skno="1">جدا هستند</button></div>').join('') + '</div>' : '')
      + '<div class="dsc2-add"><input type="text" class="dsc2-in skx-in" placeholder="تخصص تازه، مثلاً جوشکار" autocomplete="off"><button type="button" class="dz-b pri" data-skadd="1">+ افزودن</button></div>'
      + '<label class="mx-q">' + DC_I.search + '<input type="search" id="skQ" placeholder="جست‌وجوی تخصص…" value="' + esc(String(skQ || '')) + '" autocomplete="off"></label>'
      + (function(){
          /* حذف گروهی: تخصص‌های انتخاب‌شده حذف و همه‌جا (گزارش‌ها، پرونده‌ها) با یک تخصص دیگر جایگزین می‌شوند */
          Array.from(skSel).forEach(n => { if(!U.some(o => o.n === n)) skSel.delete(n); });
          if(!skSel.size) return '<div class="skx-hint">برای حذف چند تخصص با هم، دایرهٔ کنار هر کدام را بزنید.</div>';
          const sel = U.filter(o => skSel.has(o.n)), used = sel.reduce((t, o) => t + o.r + o.c, 0);
          return '<div class="skx-bulk"><div class="skx-bh"><b>' + toFa(skSel.size) + ' تخصص انتخاب شده</b>'
            + '<small>' + (used ? toFa(used) + ' کاربرد در گزارش‌ها و پرونده‌ها؛ اگر جایگزین انتخاب کنید به آن منتقل، وگرنه کلاً حذف می‌شوند' : 'در هیچ گزارشی به کار نرفته‌اند') + '</small>'
            + '<button type="button" class="skx-bc" data-skselclr="1">لغو انتخاب</button></div>'
            + '<div class="skx-br"><input type="text" class="skx-rep" list="skxList" autocomplete="off" placeholder="جایگزین با… (اختیاری)">'
            + '<button type="button" class="dz-b dng" data-skbulk="1">حذف</button></div></div>';
        })()
      + '<div class="dsc2-list">' + list.slice(0, 120).map(o => {
          const used = o.r + o.c, op = skOpen === o.n, ck = skSel.has(o.n);
          return '<div class="dsc2-r skx-r' + (op ? ' op' : '') + (ck ? ' ck' : '') + '">'
            + '<button type="button" class="skx-ck" data-skck="' + esc(o.n) + '" aria-pressed="' + ck + '" title="انتخاب برای حذف">' + (ck ? '✓' : '') + '</button>'
            + '<button type="button" class="dsc2-h" data-skop="' + esc(o.n) + '"><b>' + esc(o.n) + '</b>'
            + '<span class="dsc2-u">' + (used ? cnt(o).map(t => '<i>' + t + '</i>').join('') : '<i class="z">فقط در فهرست</i>') + '</span><em>ویرایش ›</em></button>'
            + (op ? '<div class="dsc2-ed"><label class="ctc-f"><span>نام درست <small>اگر نام یکی از تخصص‌های دیگر را بنویسید، این دو یکی می‌شوند</small></span><input type="text" class="skx-nn" value="' + esc(o.n) + '" list="skxList" autocomplete="off"></label>'
                + '<div class="dsc2-acts"><button type="button" class="dz-b pri" data-skren="' + esc(o.n) + '">ثبت</button>'
                + (used ? '' : '<button type="button" class="dz-b dng" data-skdel="' + esc(o.n) + '">حذف</button>') + '</div>'
                + (used ? '<div class="skx-del"><span>حذف <small>' + esc(cnt(o).join(' و ')) + ' به تخصص جایگزین منتقل می‌شود؛ اگر خالی بماند، کلاً پاک می‌شود</small></span>'
                    + '<div class="skx-br"><input type="text" class="skx-rep" list="skxList" autocomplete="off" placeholder="جایگزین با… (اختیاری)">'
                    + '<button type="button" class="dz-b dng" data-skdelrep="' + esc(o.n) + '">حذف</button></div></div>' : '')
                + '</div>' : '')
            + '</div>'; }).join('') + (list.length > 120 ? '<div class="mx-empty">' + toFa(list.length - 120) + ' تخصص دیگر؛ جست‌وجو کنید</div>' : '') + '</div>'
      + '<datalist id="skxList">' + U.map(o => '<option value="' + esc(o.n) + '">').join('') + '</datalist></div>';
  }
  /* حذف کامل تخصصی که نامش اشتباه است، بی‌جایگزین: از پرونده‌ها برداشته و در گزارش‌ها خالی می‌شود */
  async function skClear(n, o){
    try{
      if(o.r) await supaFetch('activities?skill=eq.' + encodeURIComponent(n), {method:'PATCH', body:{skill: ''}});
      for(const c of Array.from(ctrContacts.values())){ const tg = ctrTagsOf(c.s); if(tg.indexOf(n) !== -1){ const cp = Object.assign({}, c); delete cp.name; cp.s = tg.filter(x => x !== n).join('، '); await ctrContactSave(c.name, cp); } }
      try{ await kxListDel('تخصص', n); }catch(e){}
      skHidden.add(n); try{ await kxListAdd(SK_HIDE_KIND, n); }catch(e){}
      try{ (mtAllRows || []).forEach(x => { if(String(x.skill || '').trim() === n) x.skill = ''; }); }catch(e){}
      try{ (allRows || []).forEach(r => { if(String(pick(r,F.skill) || '').trim() === n) setCell(r, 'تخصص', ''); }); }catch(e){}
      try{ const sl = document.getElementById('skillList'); if(sl) Array.from(sl.options).forEach(op => { if(op.value === n) op.remove(); }); }catch(e){}
      clearNetCache(); try{ ctrInvalidate(); }catch(e){}
      return true;
    }catch(err){ showDialog('err', 'حذف نشد', friendlyErr(err)); return false; }
  }
  async function skRename(oldN, newN, quiet){
    oldN = String(oldN || '').trim(); newN = String(newN || '').replace(/\s+/g, ' ').trim();
    if(!oldN || !newN || oldN === newN) return false;
    const U = skUsage(), o = U.find(x => x.n === oldN) || {r: 0, c: 0}, merge = U.some(x => x.n === newN);
    if(!quiet){
      const parts = [o.r ? toFa(o.r) + ' ردیف گزارش' : '', o.c ? toFa(o.c) + ' پروندهٔ پیمانکار' : ''].filter(Boolean);
      if(!(await askConfirm(merge ? 'یکی کردن تخصص' : 'تغییر نام تخصص', (merge ? '«' + oldN + '» در «' + newN + '» ادغام می‌شود' : '«' + oldN + '» به «' + newN + '» تغییر می‌کند') + (parts.length ? ' و ' + parts.join('، ') + ' هم عوض می‌شود.' : '.'), merge ? 'یکی کن' : 'تغییر نام'))) return false;
    }
    try{
      if(o.r) await supaFetch('activities?skill=eq.' + encodeURIComponent(oldN), {method:'PATCH', body:{skill: newN}});
      for(const c of Array.from(ctrContacts.values())){ const tg = ctrTagsOf(c.s); if(tg.indexOf(oldN) !== -1){ const cp = Object.assign({}, c); delete cp.name; cp.s = Array.from(new Set(tg.map(x => x === oldN ? newN : x))).join('، '); await ctrContactSave(c.name, cp); } }
      /* تفکیک پیمانکار با همین تخصص */
      try{ const rows = await supaFetch('lists?kind=eq.' + encodeURIComponent(SPLIT_LIST_KIND) + '&select=value') || [];
        for(const rw of rows){ const a = String(rw.value).split(LK_SEP); if(a.length >= 2 && normName(a[1]) === normName(oldN)){ await kxSplit(a[0], oldN, false); await kxSplit(a[0], newN, true); } } }catch(e){}
      try{ window.pgRenameSkill && await window.pgRenameSkill(oldN, newN); }catch(e){}
      try{ await kxListAdd('تخصص', newN); }catch(e){}
      try{ await kxListDel('تخصص', oldN); }catch(e){}
      skHidden.add(oldN); skHidden.delete(newN); skPersist();
      try{ await kxListAdd(SK_HIDE_KIND, oldN); }catch(e){} try{ await kxListDel(SK_HIDE_KIND, newN); }catch(e){}
      /* داده‌های در حافظه */
      try{ (mtAllRows || []).forEach(x => { if(String(x.skill || '').trim() === oldN) x.skill = newN; }); }catch(e){}
      try{ (allRows || []).forEach(r => { if(String(pick(r,F.skill) || '').trim() === oldN) setCell(r, 'تخصص', newN); }); }catch(e){}
      try{ const sl = document.getElementById('skillList'); if(sl){ Array.from(sl.options).forEach(op => { if(op.value === oldN) op.remove(); }); mergeIntoList('skillList', [newN]); } }catch(e){}
      clearNetCache(); try{ ctrInvalidate(); ctdSugCache = {sig: '', v: null}; ctrNamesChanged(); }catch(e){}
      skOpen = '';
      return true;
    }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); return false; }
  }
  document.addEventListener('input', e => { if(e.target && e.target.id === 'skQ'){ skQ = e.target.value; clearTimeout(skHtml.__t); skHtml.__t = setTimeout(() => ctcRepaint('skQ'), 200); } });
  document.addEventListener('click', async e => {
    const t = e.target; if(!t.closest || !t.closest('.skx')) return;
    const op = t.closest('[data-skop]'); if(op){ skOpen = skOpen === op.dataset.skop ? '' : op.dataset.skop; ctcRepaint(); return; }
    const ck = t.closest('[data-skck]'); if(ck){ const n = ck.dataset.skck; if(skSel.has(n)) skSel.delete(n); else skSel.add(n); ctcRepaint(); return; }
    if(t.closest('[data-skselclr]')){ skSel.clear(); ctcRepaint(); return; }
    const dr = t.closest('[data-skdelrep]'), bk = t.closest('[data-skbulk]');
    if(dr || bk){
      const names = dr ? [dr.dataset.skdelrep] : Array.from(skSel);
      const rep = String(((dr || bk).closest('.skx-del, .skx-bulk').querySelector('.skx-rep') || {}).value || '').replace(/\s+/g, ' ').trim();
      const U = skUsage(), used = names.some(n => { const o = U.find(x => x.n === n); return o && (o.r || o.c); });
      if(rep && names.indexOf(rep) !== -1){ showDialog('warn', 'جایگزین نادرست', '«' + rep + '» خودش جزو تخصص‌هایی است که حذف می‌شوند.'); return; }
      if(rep && !U.some(x => x.n === rep) && !(await askConfirm('تخصص تازه', '«' + rep + '» در فهرست نیست؛ به‌عنوان تخصص تازه ساخته شود؟', 'بساز'))) return;
      if(!(await askConfirm('حذف تخصص', toFa(names.length) + ' تخصص (' + names.join('، ') + ') حذف ' + (rep ? 'و هر جا به کار رفته با «' + rep + '» جایگزین می‌شود.'
          : (used ? 'می‌شود. جایگزینی انتخاب نشده؛ پس این تخصص از پرونده‌های پیمانکار برداشته و در ردیف‌های گزارش خالی می‌شود.' : 'می‌شود.')), 'حذف'))) return;
      (dr || bk).disabled = true;
      for(const n of names){
        const o = U.find(x => x.n === n);
        if(rep && o && (o.r || o.c)){ if(!(await skRename(n, rep, true))) break; }
        else if(o && (o.r || o.c)){ if(!(await skClear(n, o))) break; }
        else{ try{ await kxListDel('تخصص', n); }catch(err){} skHidden.add(n); try{ await kxListAdd(SK_HIDE_KIND, n); }catch(err){}
          try{ const sl = document.getElementById('skillList'); if(sl) Array.from(sl.options).forEach(op2 => { if(op2.value === n) op2.remove(); }); }catch(err){} }
        skSel.delete(n);
      }
      if(rep){ try{ await kxListAdd('تخصص', rep); mergeIntoList('skillList', [rep]); }catch(err){} skHidden.delete(rep); }
      skPersist(); skOpen = ''; clearNetCache(); ctcRepaint();
      showDialog('ok', 'انجام شد', toFa(names.length) + ' تخصص حذف شد' + (rep ? ' و جایش «' + rep + '» نشست.' : '.'));
      return;
    }
    const kp = t.closest('[data-skkeep]');
    if(kp){ const p = kp.closest('.skx-p'), keep = kp.dataset.skkeep === 'a' ? p.dataset.ska : p.dataset.skb, drop = kp.dataset.skkeep === 'a' ? p.dataset.skb : p.dataset.ska;
      kp.disabled = true; await skRename(drop, keep); ctcRepaint(); return; }
    const no = t.closest('[data-skno]');
    if(no){ const p = no.closest('.skx-p'); skNo.add(skPairId(p.dataset.ska, p.dataset.skb)); skPersist(); try{ await kxListAdd(SK_NO_KIND, skPairId(p.dataset.ska, p.dataset.skb)); }catch(err){} ctcRepaint(); return; }
    const ad = t.closest('[data-skadd]');
    if(ad){ const i = t.closest('.skx').querySelector('.skx-in'), v = String(i.value || '').replace(/\s+/g, ' ').trim(); if(!v) return;
      const ex = skUsage().find(x => normName(x.n) === normName(v));
      if(ex && !skHidden.has(ex.n)){ showDialog('warn', 'از قبل هست', '«' + ex.n + '» در فهرست هست.'); return; }
      ad.disabled = true; try{ await kxListAdd('تخصص', v); skHidden.delete(v); skPersist(); try{ await kxListDel(SK_HIDE_KIND, v); }catch(err){} mergeIntoList('skillList', [v]); clearNetCache(); }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); }
      ctcRepaint(); return; }
    const rn = t.closest('[data-skren]');
    if(rn){ const v = rn.closest('.dsc2-ed').querySelector('.skx-nn').value; rn.disabled = true; await skRename(rn.dataset.skren, v); ctcRepaint(); return; }
    const dl = t.closest('[data-skdel]');
    if(dl && !dl.disabled){ const n = dl.dataset.skdel;
      if(!(await askConfirm('حذف تخصص', '«' + n + '» از فهرست‌های کشویی برداشته شود؟', 'حذف'))) return;
      try{ await kxListDel('تخصص', n); }catch(err){}
      skHidden.add(n); skPersist(); try{ await kxListAdd(SK_HIDE_KIND, n); }catch(err){}
      try{ const sl = document.getElementById('skillList'); if(sl) Array.from(sl.options).forEach(op => { if(op.value === n) op.remove(); }); }catch(err){}
      skOpen = ''; clearNetCache(); ctcRepaint(); }
  }, true);
  document.addEventListener('keydown', e => { if(e.key === 'Enter' && e.target && e.target.classList && e.target.classList.contains('skx-in')){ e.preventDefault(); const b = e.target.closest('.skx').querySelector('[data-skadd]'); if(b) b.click(); } });
  /* حذف پیمانکار: اطلاعات پرونده پاک و همهٔ املاهایش از فهرست‌ها برداشته می‌شود */
  async function ctrDeleteFile(box){
    if(!can('ctr.contact')) return;
    const canon = ctrCanon(box.dataset.ctced), names = Array.from(new Set(ctrNamesOf(canon).concat([canon, box.dataset.ctced]).filter(Boolean)));
    const e = ctdEntities().find(x => x.k === normName(canon)) || {n: 0, docs: 0};
    let D = null; try{ D = ctrDocsCalc(canon, []); }catch(err){}
    const facts = [e.n ? toFa(e.n) + ' ردیف گزارش' : '', D && D.tot.nc ? toFa(D.tot.nc) + ' قرارداد' : '', D && D.tot.ns ? toFa(D.tot.ns) + ' صورت وضعیت' : ''].filter(Boolean);
    const msg = '«' + canon + '» از پرونده‌ها و همهٔ فهرست‌های کشویی (گزارش روزانه، دفتر فنی، …) برداشته و اطلاعات تماسش پاک می‌شود.'
      + (facts.length ? '\n\nاین پیمانکار ' + facts.join('، ') + ' دارد؛ آن سوابق دست نمی‌خورند. اگر املای اشتباه یک پیمانکار دیگر است، به‌جای حذف آن را در «اصلاح نام‌ها» یکی کنید.' : '')
      + '\n\nاز فیلتر «حذف‌شده» در پرونده‌ها می‌شود برش گرداند.';
    if(!(await askConfirm('حذف پیمانکار', msg, 'حذف پیمانکار'))) return;
    try{
      for(const n of names){ ctrHideAdd(n); try{ await kxListAdd(CTR_HIDE_KIND, n); }catch(err){} }
      const c = ctrContactOf(canon);
      if(c && c.name){ await recDel(CTR_CONTACT_KIND, c.name).catch(() => {}); ctrContacts.delete(normName(c.name)); }
      try{ localStorage.setItem(('siteLogM.ctrContacts.v1.' + (function(){ try{ return localStorage.getItem('siteLogM.project.v1') || 'p1'; }catch(e){ return 'p1'; } })()), JSON.stringify(Array.from(ctrContacts.values()))); }catch(err){}
      for(const n of names){ for(const kd of ['پیمانکار', 'طرف قرارداد']){ try{ await kxListDel(kd, n); }catch(err){} } }
      ['contractorList', 'contractPartyList'].forEach(id => { const dl = document.getElementById(id); if(dl) Array.from(dl.options).forEach(o => { if(names.some(n => normName(n) === normName(o.value))) o.remove(); }); });
      ctrPersist(); clearNetCache(); try{ ctrInvalidate(); }catch(err){} ctrNamesChanged();
      const m = box.closest('#ctcModal'); if(m){ m.hidden = true; ctcUnlock(); }
      ctcRepaint(); ctcRefreshDom('');
      showDialog('ok', 'حذف شد', '«' + canon + '» از پرونده‌ها و فهرست‌ها برداشته شد.');
    }catch(err){ showDialog('err', 'حذف نشد', friendlyErr(err)); }
  }
  /* حذف یا بازگرداندن گروهی پرونده‌ها (بدون پرسش تک‌به‌تک). کسی که حساب کاربری دارد فقط با ادمین سامانه حذف می‌شود */
  /* فقط همین یک املا برداشته شود (نه پروندهٔ نام اصلی و املاهای دیگرش) */
  async function ctrDropName(n){
    if(!can('ctr.contact') && !can('db.edit')) return false;
    let adm = false; try{ adm = isAdminUser(); }catch(e){}
    if(!adm){ try{ const k = nameKey(n); if((window.listNamesAll ? window.listNamesAll() : []).some(x => nameKey(x) === k)) return false; }catch(e){} }
    /* املایی که با نام اصلی پرونده فقط در فاصله/نیم‌فاصله فرق دارد هم‌کلید (normName) آن است؛ پنهان‌کردنش کل پیمانکار را
       از داده‌ها برمی‌داشت («ارسلان بیک» ← «ارسلان‌بیک»). چنین املایی فقط از فهرست‌های کشویی برداشته می‌شود. */
    let sameKey = false; try{ const cn = ctrCanon(n); sameKey = normName(cn) === normName(n) && String(cn).trim() !== String(n).trim(); }catch(e){}
    if(!sameKey){ ctrHideAdd(n); try{ await kxListAdd(CTR_HIDE_KIND, n); }catch(err){} }
    const c = sameKey ? null : ctrContacts.get(normName(n));
    if(c && c.name && normName(c.name) === normName(n)){ await recDel(CTR_CONTACT_KIND, c.name).catch(() => {}); ctrContacts.delete(normName(c.name)); }
    for(const kd of ['پیمانکار', 'طرف قرارداد']){ try{ await kxListDel(kd, n); }catch(err){} }
    ['contractorList', 'contractPartyList'].forEach(id => { const dl = document.getElementById(id); if(dl) Array.from(dl.options).forEach(o => { if(normName(o.value) === normName(n)) o.remove(); }); });
    ctrPersist(); clearNetCache(); try{ ctrInvalidate(); }catch(err){} ctrNamesChanged();
    return true;
  }
  async function ctrDeleteMany(canons){
    if(!can('ctr.contact')) return {ok: 0, skip: []};
    let adm = false; try{ adm = isAdminUser(); }catch(e){}
    let ok = 0; const skip = [];
    for(const canon0 of canons){
      const canon = ctrCanon(canon0);
      if(!adm){ try{ const k = nameKey(canon); if((window.listNamesAll ? window.listNamesAll() : []).some(x => nameKey(x) === k)){ skip.push(canon); continue; } }catch(e){} }
      const names = Array.from(new Set(ctrNamesOf(canon).concat([canon, canon0]).filter(Boolean)));
      for(const n of names){ ctrHideAdd(n); try{ await kxListAdd(CTR_HIDE_KIND, n); }catch(err){} }
      const c = ctrContactOf(canon);
      if(c && c.name){ await recDel(CTR_CONTACT_KIND, c.name).catch(() => {}); ctrContacts.delete(normName(c.name)); }
      for(const n of names){ for(const kd of ['پیمانکار', 'طرف قرارداد']){ try{ await kxListDel(kd, n); }catch(err){} } }
      ['contractorList', 'contractPartyList'].forEach(id => { const dl = document.getElementById(id); if(dl) Array.from(dl.options).forEach(o => { if(names.some(n => normName(n) === normName(o.value))) o.remove(); }); });
      ok++;
    }
    try{ localStorage.setItem(('siteLogM.ctrContacts.v1.' + (function(){ try{ return localStorage.getItem('siteLogM.project.v1') || 'p1'; }catch(e){ return 'p1'; } })()), JSON.stringify(Array.from(ctrContacts.values()))); }catch(err){}
    ctrPersist(); clearNetCache(); try{ ctrInvalidate(); }catch(err){} ctrNamesChanged();
    return {ok, skip};
  }
  document.addEventListener('click', async e => {
    const t = e.target; if(!t.closest) return;
    const tg = t.closest('[data-ctdsel]'); if(tg){ e.preventDefault(); e.stopPropagation(); ctdState.selOn = !ctdState.selOn; ctdState.sel = new Set(); ctcRepaint(); return; }
    if(ctdState.selOn){
      const r = t.closest('.cdx-r[data-ctdn]'); if(r && !t.closest('.cdx-selbar')){ e.preventDefault(); e.stopPropagation(); const n = r.dataset.ctdn; ctdState.sel.has(n) ? ctdState.sel.delete(n) : ctdState.sel.add(n); r.classList.toggle('sel'); const c = document.querySelectorAll('[data-ctdselcnt]'); c.forEach(x => { x.textContent = toFa(ctdState.sel.size); }); document.querySelectorAll('[data-ctdbulk]').forEach(b => { b.disabled = !ctdState.sel.size; }); return; }
      const al = t.closest('[data-ctdselall]'); if(al){ e.preventDefault(); e.stopPropagation(); (ctdState.__vis || []).forEach(n => al.dataset.ctdselall === '1' ? ctdState.sel.add(n) : ctdState.sel.delete(n)); ctcRepaint(); return; }
      const bk = t.closest('[data-ctdbulk]'); if(bk){ e.preventDefault(); e.stopPropagation(); const L = Array.from(ctdState.sel); if(!L.length) return;
        if(bk.dataset.ctdbulk === 'del'){
          if(!(await askConfirm('حذف ' + toFa(L.length) + ' پرونده', 'این‌ها از پرونده‌ها و فهرست‌های کشویی همین پروژه برداشته می‌شوند. گزارش‌ها، قراردادها و صورت وضعیت‌هایشان دست نمی‌خورد و از «حذف‌شده» برمی‌گردند.\n\n' + L.slice(0, 8).join('، ') + (L.length > 8 ? ' و ' + toFa(L.length - 8) + ' مورد دیگر' : ''), 'حذف'))) return;
          bk.disabled = true; const R = await ctrDeleteMany(L); ctdState.sel = new Set(); ctdState.selOn = false; ctcRepaint();
          showDialog(R.skip.length ? 'warn' : 'ok', toFa(R.ok) + ' پرونده حذف شد', R.skip.length ? 'این افراد حساب کاربری دارند و فقط ادمین سامانه می‌تواند حذفشان کند: ' + R.skip.join('، ') : '');
        }else{ bk.disabled = true; for(const n of L){ try{ await ctrRestoreFile(n); }catch(er){} } ctdState.sel = new Set(); ctdState.selOn = false; ctcRepaint(); try{ shrToast(toFa(L.length) + ' پرونده برگشت'); }catch(er){} }
        return; }
    }
  }, true);
  async function ctrRestoreFile(name){
    if(!can('ctr.contact')) return;
    const names = Array.from(ctrHidden).filter(k => k === normName(name) || normName(ctrCanon(k)) === normName(ctrCanon(name)));
    const all = new Set(names.concat([normName(name)]));
    for(const k of all){ ctrHidden.delete(k); ctrHiddenRaw.delete(k); }
    try{ ctrHiddenRaw.delete(normNameRaw(String(name))); ctrHiddenRaw.delete(normNameRaw(String(ctrCanon(name)))); }catch(e){}
    try{ const rows = await supaFetch('lists?kind=eq.' + encodeURIComponent(CTR_HIDE_KIND) + '&select=value'); for(const r of (rows || [])){ if(all.has(normName(r.value))) await kxListDel(CTR_HIDE_KIND, r.value); } }catch(err){}
    try{ await kxListAdd('پیمانکار', name); mergeIntoList('contractorList', [name]); }catch(err){}
    ctrPersist(); clearNetCache(); try{ ctrInvalidate(); }catch(err){}
    ctcRepaint();
  }
  document.addEventListener('click', async e => {
    const t = e.target; if(!t.closest) return;
    const d = t.closest('[data-ctrdel]'); if(d){ e.stopPropagation(); await ctrDeleteFile(d.closest('.ctc-ed')); return; }
    const r = t.closest('[data-cdxrestore]'); if(r){ e.stopPropagation(); r.disabled = true; await ctrRestoreFile(r.dataset.cdxrestore); }
  }, true);
