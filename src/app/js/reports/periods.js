  /* ====== به‌روزرسانی زنده ======
     هر ثبت، ویرایش یا بارگذاری که به پایگاه‌داده می‌رسد، حافظهٔ موقت را
     باطل می‌کند و همان صفحه‌ای که الان باز است بی‌سروصدا از نو خوانده
     می‌شود (با حفظ جای اسکرول و کارت‌های باز). زبانه‌های دیگر هم «کهنه»
     علامت می‌خورند و به محض باز شدن، دادهٔ تازه را نشان می‌دهند. */
  const LIVE_SKIP = /^(audit_log|feed_reads|push_subs|rpc\/)/;
  const LIVE_DOC = /^(tasks|statements|contracts|minutes|letters|designs|activities|issues|machines|material_move|people|lists|workers|worker_daily|worker_ot|worker_changes)$/;
  const live = {t:null, doc:false, nd:false, seen:{}};
  function liveWrote(path, o){
    const tb = String(path || '').split('?')[0];
    if(!tb || LIVE_SKIP.test(tb)) return;
    /* جدول lists (نظرات CRS، دفترها، قوانین، دسترسی‌ها…): هر بخش حافظهٔ خودش را تازه می‌کند و خودش را دوباره می‌کشد؛
       بازخوانی کل صفحه کارت باز (مثلاً سند طراحی که رویش نظر می‌گذارید) را می‌بست. فقط نشان‌ها تازه می‌شوند. */
    if(tb === 'lists'){ clearTimeout(live.bt); live.bt = setTimeout(() => { try{ refreshBadges(true); }catch(e){} try{ if(window.wsRefresh) window.wsRefresh(); }catch(e){} }, 900); return; }
    if(tb === 'nudges'){
      /* پیام چت و واکنش‌ها صفحه را از نو نمی‌سازند؛ خودِ گفت‌وگو تازه می‌شود */
      const b = Array.isArray(o.body) ? o.body : [o.body || {}];
      const k = String((b[0] || {}).kind || '');
      if(/پیام|واکنش|خوانده/.test(k)) return;
      live.nd = true;
    } else if(LIVE_DOC.test(tb)){ live.doc = true; live.wAt = Date.now(); }
    else live.nd = true;
    clearTimeout(live.t);
    live.t = setTimeout(liveApply, 900);
  }
  function liveBusy(el){
    const a = document.activeElement;
    return !!(a && el && el.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.type !== 'search' && a.type !== 'file');
  }
  function liveApply(){
    const doc = live.doc; live.doc = false; live.nd = false;
    /* اگر خودِ همان بخش بعد از ثبت دوباره خوانده، کار تکراری نمی‌کنیم */
    const already = doc && bundleCache.t > (live.wAt || 0);
    if(doc && !already){
      try{ clearNetCache(); }catch(e){}
      try{ tasksLoaded = false; adminLoaded = false; }catch(e){}
      window.__ctrStale = true;
      try{ if(typeof gt === 'object' && gt){ gt.iss = null; } }catch(e){}
    }
    try{ if(typeof dkIss === 'object') dkIss.at = 0; }catch(e){}
    live.seen = {};
    const cur = (document.getElementById('tabBar') || {dataset:{}}).dataset.cur || '';
    if(already) live.seen[cur] = Date.now(); else liveRefreshTab(cur, true);
    try{ refreshBadges(true); }catch(e){}
    try{ const dm = document.getElementById('deckModal'); if(dm && !dm.hidden) deckEnsureData(); }catch(e){}
    try{ if(window.wsRefresh) window.wsRefresh(); }catch(e){}
  }
  /* زبانهٔ باز را از نو می‌خواند؛ اگر کاربر وسط نوشتن است صبر می‌کند */
  function liveRefreshTab(name, now){
    const P = {tasks:'panelTasks', admin:'panelAdmin', home:'panelHome', view:'panelView'};
    const el = document.getElementById(P[name] || '');
    if(liveBusy(el)){ live.seen[name] = 0; return; }
    live.seen[name] = Date.now();
    try{
      if(name === 'tasks' && (now || tasksLoaded === false)) loadTasks();
      else if(name === 'admin' && (now || adminLoaded === false)) loadAdmin();
      else if(name === 'home') homeRefresh(true);
      else if(name === 'view' && window.__ctrStale){ window.__ctrStale = false; const lb = document.getElementById('loadBtn'); if(lb && !lb.disabled && lastDate) lb.click(); }
    }catch(e){}
    try{ if(name === 'tasks' && window.gtOpen){ const gb = document.getElementById('taskGantt'); if(gb && gb.offsetParent) window.gtOpen(); } }catch(e){}
  }
  /* باز کردن یک زبانه: اگر از آخرین خواندنش بیش از ۴۵ ثانیه گذشته، تازه شود */
  function liveOnTab(name){
    const at = live.seen[name] || 0;
    if(Date.now() - at < 180000) return;
    /* بار اولِ زبانه را خودِ switchTab می‌خواند */
    const fresh = name === 'tasks' ? !tasksLoaded : name === 'admin' ? !adminLoaded : !at;
    if(fresh){ live.seen[name] = Date.now(); return; }
    if(name === 'tasks' || name === 'admin'){ try{ clearNetCache(); }catch(e){} }
    liveRefreshTab(name, true);
  }
  window.liveRefresh = () => { live.doc = true; live.wAt = Date.now(); liveApply(); };

  // یک درخواست، همهٔ داده‌های موردنیاز
  let bundleCache = {key:'', data:null, t:0};
  /* ====== گزارش زمانی: روزانه، هفتگی، ماهانه ====== */
  let rangeMode = 'day';          // day | week | month
  let rangeCache = {key:'', rows:[], issues:[], machines:[]};
  /* چند بازهٔ اخیر نگه داشته می‌شوند: کارت پیمانکار (۳۰ روز تا امروز) و
     گزارش هفتگیِ باز همدیگر را بیرون نمی‌اندازند و هر بار از نو خوانده نمی‌شوند */
  const rangeMemo = new Map();

  // فهرست تاریخ‌های شمسی از یک بازه، بر پایهٔ تاریخ پایان
  function rangeDates(endFa, mode){
    const p = faParts(endFa);
    if(!p) return [endFa];
    let n = RANGE_N[mode] || 1;
    /* بازهٔ دلخواه کارت پیمانکار: «c:۱۴۰۵/۰۸/۰۱» تا endFa (جدا از بازهٔ دلخواه صفحهٔ گزارش) */
    if(typeof mode === 'string' && mode.indexOf('c:') === 0){
      const a = faToDate(normDate(mode.slice(2)) || ''), b = faToDate(endFa);
      n = (a && b && b >= a) ? Math.min(731, Math.round((b - a) / 86400000) + 1) : 30;
    }
    else if(mode === 'custom'){
      const a = faToDate(normDate(rangeCustom.from) || ''), b = faToDate(endFa);
      n = (a && b && b >= a) ? Math.min(731, Math.round((b - a) / 86400000) + 1) : 30;
    }
    /* ماهِ انتخابی فقط وقتی اثر دارد که همین بازه، بازهٔ گزارشِ جاری باشد.؛ وقتی صفحه روی «روزانه»
       بود، هر درخواستِ «ماهانه» (مثل کارت پیمانکار) یک روزه می‌شد و
       نمودارش خالی می‌ماند. */
    try{
      if(mode === 'month' && rangeMode === 'month' && rangeMonth && typeof rangeLen === 'function')
        n = rangeLen();
    }catch(e){}
    const end = faToDate(endFa);
    if(!end) return [endFa];
    const out = [];
    for(let i = n - 1; i >= 0; i--){
      const d = new Date(end.getTime() - i * 86400000);
      const j = g2j(d.getFullYear(), d.getMonth() + 1, d.getDate());
      out.push(j[0] + '/' + String(j[1]).padStart(2,'0') + '/' + String(j[2]).padStart(2,'0'));
    }
    return out;
  }

  /* ردیف‌های یک بازه را یکجا می‌گیرد */
  async function fetchRange(endFa, mode){
    const dates = rangeDates(endFa, mode);
    const key = mode + '|' + dates[0] + '|' + endFa;
    if(rangeCache.key === key) return rangeCache;
    const mem = rangeMemo.get(key);
    if(mem && Date.now() - mem.t < NET_TTL){ rangeCache = mem.data; return rangeCache; }
    // بازه با gte/lte خوانده می‌شود؛ تاریخ شمسیِ صفرپرشده مرتب‌پذیر است
    const from = dates[0], to = dates[dates.length - 1];
    const q = 'date_fa=gte.' + encodeURIComponent(from)
            + '&date_fa=lte.' + encodeURIComponent(to)
            + '&select=*&limit=5000';
    let rw, is, mc;
    /* بازهٔ بلند: صفحه‌به‌صفحه (هر بار ۱۰۰۰ ردیف) تا چیزی جا نماند */
    const pageAll = async tbl => { const out = []; for(let o = 0; o < 40000; o += 1000){ const a = await supaFetch(tbl + '?' + q.replace('&limit=5000', '') + '&order=id.asc&limit=1000&offset=' + o) || []; out.push(...a); if(a.length < 1000) break; } return out; };
    try{
      [rw, is, mc] = await Promise.all([pageAll('activities'), pageAll('issues'), pageAll('machines')]);
    }catch(err){
      // اگر gte/lte نگرفت، با فهرست دقیق تاریخ‌ها تلاش می‌کنیم
      const inList = '(' + dates.map(d => '"' + d + '"').join(',') + ')';
      const q2 = 'date_fa=in.' + encodeURIComponent(inList) + '&select=*&limit=5000';
      [rw, is, mc] = await Promise.all([
        supaFetch('activities?' + q2),
        supaFetch('issues?'     + q2),
        supaFetch('machines?'   + q2)
      ]);
    }
    const mapd = (t, arr) => (arr || []).filter(x => t !== 'tasks' || !window.coTaskSpaceOk || window.coTaskSpaceOk(x)).map(x => fromSupa(t, x));
    rangeCache = {
      key, dates,
      rows: mapd('activities', rw),
      issues: mapd('issues', is),
      machines: mapd('machines', mc)
    };
    /* گزارش هفتگی و ماهانه هم با نام روی کارت */
    try{ const memo = new Map(); ctrCanonRows(rangeCache.rows, memo); ctrCanonRows(rangeCache.issues, memo); }catch(e){}
    rangeMemo.set(key, {t: Date.now(), data: rangeCache});
    if(rangeMemo.size > 4) rangeMemo.delete(rangeMemo.keys().next().value);
    return rangeCache;
  }

  /* مشکلات تکراری در بازه فقط یک بار بیایند */
  /* مانعی که چند روز پشت سر هم گزارش شده یک بار می‌آید، ولی با «آخرین»
     تاریخ گزارش (نه اولین) و روز شروعش؛ تازه‌ترین‌ها بالاتر */
  function dedupeIssues(list){
    const by = new Map();
    const dk = r => { const d = taskDate(pick(r,F.date) || '') || ''; return dayKey(d) || ''; };
    (list || []).forEach(r => {
      const k = normName(pick(r,I.text)) + '|' + normName(pick(r,I.zone));
      const d = dk(r);
      const h = by.get(k);
      if(!h){ by.set(k, {r, first: d, last: d, n: 1}); return; }
      h.n++;
      if(d && (!h.first || d < h.first)) h.first = d;
      if(d && (!h.last || d > h.last)){ h.last = d; h.r = r; }
    });
    return Array.from(by.values()).sort((a, b) => String(b.last).localeCompare(String(a.last)))
      .map(h => { try{ h.r.__issFirst = h.first; h.r.__issN = h.n; }catch(e){} return h.r; });
  }

  /* درخواست هم‌زمان برای همان روز یکی می‌شود */
  const bundleBusy = new Map();
  function fetchBundle(d){
    const key = (BACKEND === 'supabase' ? 'sb:' : 'gs:') + (d || 'all');
    if(bundleCache.key === key && bundleCache.data && (Date.now() - bundleCache.t) < NET_TTL) return Promise.resolve(bundleCache.data);
    if(bundleBusy.has(key)) return bundleBusy.get(key);
    const p = fetchBundle0(d); bundleBusy.set(key, p);
    const done = () => { if(bundleBusy.get(key) === p) bundleBusy.delete(key); }; p.then(done, done);
    return p;
  }
  async function fetchBundle0(d){
    const key = (BACKEND === 'supabase' ? 'sb:' : 'gs:') + (d || 'all');
    if(bundleCache.key === key && bundleCache.data && (Date.now() - bundleCache.t) < NET_TTL)
      return bundleCache.data;
    if(BACKEND === 'supabase'){
      const sb = await supaBundle(d || '', d ? (prevDay(d) || '') : '');
      bundleCache = {key, data: sb, t: Date.now()};
      window.__pmData = window.__pmData || Date.now();   /* پردهٔ آغاز: دادهٔ پروژه رسید */
      if(sb.avatars && Object.keys(sb.avatars).length) avatars = sb.avatars;
      try{ applyLinkLists(sb.lists); }catch(e){}
      try{ ctrCanonBundle(sb); }catch(e){}
      try{ window.coScopeBundle && window.coScopeBundle(sb); }catch(e){}
      return sb;
    }
    const j = await getJSON(SCRIPT_URL + '?bundle=1' + (d ? '&date=' + encodeURIComponent(d) : ''));
    const data = {
      day: (j && j.day) ? j.day : {rows:[], issues:[], machines:[]},
      admin: (j && j.admin) ? j.admin : {statements:[], contracts:[], minutes:[], letters:[], designs:[]},
      tasks: Array.isArray(j && j.tasks) ? j.tasks : [],
      lists: (j && j.lists) || null,
      avatars: (j && j.avatars) || null
    };
    bundleCache = {key, data, t: Date.now()};
    if(data.avatars && typeof data.avatars === 'object') avatars = data.avatars;
    window.__pmData = window.__pmData || Date.now();
    try{ applyLinkLists(data.lists); }catch(e){}
    try{ ctrCanonBundle(data); }catch(e){}
    try{ window.coScopeBundle && window.coScopeBundle(data); }catch(e){}
    return data;
  }
  function clearBundle(){ bundleCache = {key:'', data:null, t:0}; rangeMemo.clear(); rangeCache = {key:'', rows:[], issues:[], machines:[]}; try{ hrCardMemo.clear(); }catch(e){} }

  async function fetchDay(d){
    if(BACKEND === 'supabase'){
      const b = await fetchBundle(d);
      return b.day || {rows:[], issues:[], machines:[]};
    }
    const j = await getJSON(SCRIPT_URL + '?date=' + encodeURIComponent(d));
    if(Array.isArray(j)) return legacySplit(j);
    return {
      rows: Array.isArray(j.rows) ? j.rows : [],
      issues: Array.isArray(j.issues) ? j.issues : [],
      machines: Array.isArray(j.machines) ? j.machines : []
    };
  }
  // سازگاری با داده‌های ثبت‌شده در ساختار قدیمی
  function legacySplit(rows){
    const issues = [], machines = [];
    rows.forEach(r => {
      const base = k => pick(r,k);
      String(pick(r,['مشکلات و موانع'])).split(/\r?\n|\s\|\s|\s•\s/).map(x => x.trim()).filter(Boolean)
        .forEach(t => {
          const pi = parseIssue(t);
          issues.push({'شناسه':'', 'تاریخ':base(F.date||['تاریخ']), 'پروژه':base(F.project),
            'مهندس':base(F.engineer), 'زمان ثبت':base(F.time),
            'شرح مانع':pi.text, 'محل مشکل':pi.zone, 'پیمانکار مربوطه':pi.who});
        });
      String(pick(r,['ماشین‌آلات'])).split(/\r?\n|\s\|\s|\s•\s/).map(x => x.trim()).filter(Boolean)
        .forEach(t => {
          const pm = parseMachine(t);
          machines.push({'شناسه':'', 'تاریخ':base(F.date||['تاریخ']), 'پروژه':base(F.project),
            'مهندس':base(F.engineer), 'زمان ثبت':base(F.time),
            'ماشین‌آلات':pm.name, 'محل کارکرد':pm.zone, 'موقعیت جزء':pm.sub});
        });
    });
    return {rows, issues, machines};
  }

  function sentRowHtml(r, idx){
    const id = pick(r,F.id);
    return '<div class="rv" data-id="'+esc(id)+'" data-scope="mine" data-target="activity"><div class="top">'
      + '<b class="ct-link" data-hrprof="' + esc(pick(r,F.contractor) || '') + '">'
      +   esc(pick(r,F.contractor) || 'بدون نام')+'</b>'
      + (pick(r,F.skill) ? '<span class="pill sk">'+esc(pick(r,F.skill))+'</span>' : '')
      + '<span class="pill">'+menPill(r)+'</span>'
      + (pick(r,F.zone) ? '<span class="pill z">'+esc(pick(r,F.zone))+'</span>' : '')
      + (pick(r,F.sub) ? '<span class="pill z">'+esc(pick(r,F.sub))+'</span>' : '')
      + '<span class="row-act">'
      + '<button type="button" class="mini" data-toform="'+idx+'">کپی به فرم</button>'
      + editIcons(id)
      + '</span>'
      + '</div>'
      + '<div class="act">'+esc(pick(r,F.activity) || '—')+'</div>'
      + '</div>';
  }

  function issueCardHtml(r, scope){
    const id = pick(r,I.id);
    const own = pick(r,F.engineer) === meNow();
    const age = daysSince(pick(r,F.date));
    const eng = pick(r,F.engineer);
    /* در برگهٔ ثبت گزارش (scope=mine) عکس تهیه‌کننده و دایرهٔ زمان
       لازم نیست: همه‌اش مال خودِ کاربر و همان روز است و فقط جا می‌گرفت. */
    const rail = scope !== 'mine';
    return '<div class="rv issue-rv' + (rail ? ' has-rail' : '') + '" data-id="'+esc(id)+'" '
      + 'data-scope="'+scope+'" data-target="issue">'
      + (rail ? '<span class="card-rail">' + (eng ? avatarHtml(eng, 'rail') : '')
        + (age != null ? ageBadge(age) : '') + '</span>' : '')
      + '<div class="top"><span class="pill kind iss">مشکل</span>'
      + '<span style="flex:1;min-width:0;font-size:13px;">'+esc(pick(r,I.text))+'</span>'
      + (pick(r,I.zone) ? '<span class="pill z">'+esc(pick(r,I.zone))+'</span>' : '')
      + (pick(r,I.who) ? '<span class="pill sk">'+esc(pick(r,I.who))+'</span>' : '')
      + ((id && ((own && can('write.editOwn')) || can('rep.editAny'))) ? '<span class="row-act">'
          + editIcons(id) + '</span>' : '')
      + '</div></div>';
  }
  function machineCardHtml(r, scope){
    const id = pick(r,M.id);
    const own = pick(r,F.engineer) === meNow();
    return '<div class="rv mach-rv" data-id="'+esc(id)+'" data-scope="'+scope+'" data-target="machine">'
      + '<div class="top"><span class="pill mc">ماشین</span>'
      + '<b>'+esc(pick(r,M.name))+'</b>'
      + (pick(r,M.zone) ? '<span class="pill z">'+esc(pick(r,M.zone))+'</span>' : '')
      + (pick(r,M.sub) ? '<span class="pill z">'+esc(pick(r,M.sub))+'</span>' : '')
      + ((id && ((own && can('write.editOwn')) || can('rep.editAny'))) ? '<span class="row-act">'
          + editIcons(id) + '</span>' : '')
      + '</div></div>';
  }

  function renderMine(rows, issues, machines){
    const acts = rows.map((r,i) => sentRowHtml(r, i));
    return (acts.length ? acts.join('') : '<div class="empty">فعالیتی ثبت نشده است.</div>')
      + ((issues && issues.length) ? '<div class="rule danger"><h3>مشکلات و موانع</h3></div>'
          + issues.map(r => issueCardHtml(r, 'mine')).join('') : '')
      + ((machines && machines.length) ? '<div class="rule"><h3>ماشین‌آلات</h3></div>'
          + machines.map(r => machineCardHtml(r, 'mine')).join('') : '');
  }

  let lastMine = null, lastMineIssues = [], lastMineMachines = [], lastMineDate = '', mineEng = '', mineDate = '';

  async function loadMine(engArg, dateArg, attempt){
    const block = document.getElementById('mineBlock');
    const body = document.getElementById('mineBody');
    const head = document.getElementById('mineTitle');
    const eng = String(engArg || mineEng || document.getElementById('engineerName').value).trim();
    const d = normDate(dateArg || mineDate || dateInput.value);
    if(eng) mineEng = eng;
    if(d) mineDate = d;
    if(!eng || !d){ block.hidden = true; return; }
    block.hidden = false;
    if(head) head.textContent = 'ثبت‌شده‌های ' + eng + ' — ' + d;
    /* همان فهرستِ همان روز پس از ویرایش پاک نمی‌شود؛ پیام فقط برای روز یا نام دیگر */
    if(!attempt && !(body.__k === eng + '|' + d && body.firstElementChild && !body.querySelector(':scope > .empty'))) body.innerHTML = '<div class="empty">در حال بارگذاری...</div>';
    body.__k = eng + '|' + d;
    try{
      const day = await fetchDay(d);
      const mine = day.rows.filter(r => nameKey(pick(r,F.engineer)) === nameKey(eng));
      const mineIss = day.issues.filter(r => nameKey(pick(r,F.engineer)) === nameKey(eng));
      const mineMac = day.machines.filter(r => nameKey(pick(r,F.engineer)) === nameKey(eng));
      mine.forEach(r => { const id = pick(r,F.id); if(id) rowMap.setK('day', id, r); });
      mineIss.forEach(r => { const id = pick(r,I.id); if(id) rowMap.setK('day', id, r); });
      mineMac.forEach(r => { const id = pick(r,M.id); if(id) rowMap.setK('day', id, r); });
      lastMine = mine.length ? mine : null;
      lastMineIssues = mineIss;
      lastMineMachines = mineMac;
      lastMineDate = d;
      if(!mine.length && !mineIss.length && !mineMac.length && (attempt || 0) < 1){
        body.innerHTML = '<div class="empty">در حال بررسی ثبت...</div>';
        setTimeout(() => loadMine(eng, d, (attempt || 0) + 1), 1800);
        return;
      }
      uiPaint(body, (mine.length || mineIss.length || mineMac.length)
        ? renderMine(mine, mineIss, mineMac)
        : '<div class="empty">برای این تاریخ گزارشی از شما ثبت نشده است.</div>');
      if(typeof rebuildWriteJump === 'function') rebuildWriteJump();
      if(window.updateJumpActive) setTimeout(window.updateJumpActive, 80);
    }catch(e){
      lastMine = null;
      if((attempt || 0) < 2){ setTimeout(() => loadMine(eng, d, (attempt || 0) + 1), 1800); return; }
      body.innerHTML = '<div class="empty">دریافت اطلاعات انجام نشد. دکمهٔ به‌روزرسانی را بزنید.</div>';
    }
  }
  document.getElementById('refreshMine').addEventListener('click', () => loadMine());

  document.getElementById('copyMineBtn').addEventListener('click', e => {
    if(!lastMine){ showDialog('warn','داده‌ای نیست','اول گزارش‌های این تاریخ را بارگذاری کنید.'); return; }
    const m = groupRows(lastMine, lastMineIssues, lastMineMachines);
    m.date = lastMineDate;
    copyText(reportText(m), e.currentTarget);
  });

  function editHtml(r, id, mode){
    const f = (cls,lbl,val,type) =>
      '<div class="field"><label>'+lbl+'</label><input type="'+(type||'text')+'" class="'+cls+'" value="'+esc(val)+'"></div>';
    const buttons = '<div class="row-act" style="margin-top:10px;justify-content:flex-start;">'
      + '<button type="button" class="mini go" data-save="'+esc(id)+'">ذخیره</button>'
      + '<button type="button" class="mini" data-cancel="'+esc(id)+'">انصراف</button></div>';

    if(mode === 'issue'){
      return '<div class="field"><label>شرح مانع</label>'
        + '<textarea class="e-itext" style="min-height:80px;">'+esc(pick(r,I.text))+'</textarea></div>'
        + '<div class="edit-grid" style="margin-top:8px;">'
        + f('e-izone','محل مشکل', pick(r,I.zone))
        + f('e-iwho','پیمانکار مربوطه', pick(r,I.who))
        + '</div>' + buttons;
    }
    if(mode === 'machine'){
      return '<div class="edit-grid">'
        + f('e-mname','ماشین‌آلات', pick(r,M.name))
        + f('e-mzone','محل کارکرد', pick(r,M.zone))
        + f('e-msub','محل جزء', pick(r,M.sub))
        + '</div>' + buttons;
    }
    return '<div class="edit-grid">'
      + f('e-name','پیمانکار', pick(r,F.contractor))
      + f('e-skill','تخصص', pick(r,F.skill))
      + f('e-ostad num-in','استادکار', num(pick(r,F.ostad)))
      + f('e-shagerd num-in','شاگرد', num(pick(r,F.shagerd)))
      + f('e-zone','محل کارکرد', pick(r,F.zone))
      + f('e-sub','محل جزء', pick(r,F.sub))
      + '</div>'
      + '<div class="field" style="margin-top:8px;"><label>شرح فعالیت</label>'
      + '<textarea class="e-act">'+esc(pick(r,F.activity))+'</textarea></div>'
      + buttons;
  }

  // پاسخ سرور خوانده می‌شود؛ کد ۲۰۰ به‌تنهایی یعنی «رسید»، نه «انجام شد»

