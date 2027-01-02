  /* محل‌ها به طبقه: هر محل به طبقهٔ خودش؛ محلی که چند طبقه را می‌گیرد، نفراتش مساوی بین آن‌ها */
  function tdFloorItems(zItems){
    let F = []; try{ F = spFloors() || []; }catch(e){}
    const M = new Map(), ord = new Map(F.map((f, i) => [f.key, i]));
    zItems.forEach(x => { let ks = []; try{ ks = floorKeysOf(x.label) || []; }catch(e){}
      ks = ks.filter(k => ord.has(k));
      if(!ks.length){ M.set('', (M.get('') || 0) + x.value); return; }
      ks.forEach(k => M.set(k, (M.get(k) || 0) + x.value / ks.length)); });
    return Array.from(M, ([k, v]) => ({k, label: k ? ((F.find(f => f.key === k) || {}).label || k) : 'بدون طبقه', value: Math.round(v)}))
      .filter(x => x.value > 0).sort((a, b) => (a.k ? ord.get(a.k) : 1e9) - (b.k ? ord.get(b.k) : 1e9)).slice(0, 16);
  }
  function render(rows, dateLabel, dayIssues, dayMachines, opts){
    const box = document.getElementById('reportView');
    if(rangeMode !== 'day'){
      box.innerHTML = rrpHtml(rows, dayIssues, dayMachines, opts && rrpD ? rrpD.dates : rangeDates(lastDate, rangeMode), opts);
      return;
    }
    let h = '<div class="jpr-src" hidden id="jumpBar"></div>' + drpHtml(rows, dateLabel, dayIssues || [], dayMachines || [], opts);

    // بخش مالی و اداری، بستهٔ انتهای گزارش روزانه
    if(lastAdminDay){
      h += '<div class="tcal sumpanel" id="secAdmSum">'
        + '<button type="button" class="tcal-toggle">'
        +   '<span class="tt-ico">' + SEC_ICON.adm + '</span><b>گزارش مالی و اداری</b>'
        +   '<span class="tt-arrow">▾</span>'
        + '</button>'
        + '<div class="tcal-body">' + adminSectionHtml(lastAdminDay, dateLabel) + '</div></div>';
    }

    box.innerHTML = h;
  }

  /**
   * فیلترهای زنجیره‌ای: گزینه‌های هر کشویی بر اساس انتخاب بقیه محدود می‌شود.
   * defs: [{id, val:(row)=>string, fixed?:true, sort?, all?:true}]  — all: شمار گزینه‌ها از همهٔ ردیف‌ها (getRows(true))، نه فقط ردیف‌های زبانهٔ باز؛ fixed برای فهرست‌های ثابت مثل وضعیت */
  function filterGroup(defs, getRows, onApply){
    // عنصرها ممکن است موقتاً در صفحه نباشند؛ همه‌جا محافظت می‌شود
    const el = id => document.getElementById(id);
    const vals = () => defs.map(d => { const e0 = el(d.id); return {d, v: selVals(e0)}; });

    /* بعضی فیلترها مقدار چندتایی دارند (مثل نوع مانع). آرایه یعنی
       «هر کدام از این‌ها»، نه یک مقدار واحد. انتخاب هم می‌تواند چندتایی باشد (data-multi، selVals). */
    const hit = (d, r, L) => {
      const x = d.val(r);
      return Array.isArray(x) ? x.some(y => L.includes(y)) : L.includes(x);
    };
    function matches(r, skipId){
      return vals().every(({d,v}) => !v.length || d.id === skipId || hit(d, r, v));
    }
    function refresh(){
      const rows = getRows() || [], full = defs.some(d => d.all) ? getRows(true) || [] : rows;
      defs.forEach(d => {
        const sel = el(d.id);
        if(!sel) return;
        const cur = sel.value;
        const pool = (d.all ? full : rows).filter(r => matches(r, d.id));
        if(d.fixed){
          Array.from(sel.options).forEach(o => {
            if(!o.value) return;
            const n = pool.filter(r => d.val(r) === o.value).length;
            o.disabled = !n; o.dataset.n = n;
          });
          return;
        }
        const flat = [], N = new Map();
        pool.forEach(r => {
          const x = d.val(r);
          if(Array.isArray(x)) x.forEach(y => { if(y) flat.push(y); });
          else if(x) flat.push(x);
        });
        const list = Array.from(new Set(flat))
          .sort(d.sort || ((a,b) => a.localeCompare(b,'fa')));
        selVals(sel).forEach(c => { if(!list.includes(c)) list.push(c); });
        flat.forEach(v => N.set(v, (N.get(v) || 0) + 1));
        sel.innerHTML = '<option value="">همه</option>'
          + list.map(v => '<option value="'+esc(v)+'" data-n="'+(N.get(v) || 0)+'"'+(v === cur ? ' selected' : '')+'>'+esc(v)+'</option>').join('');
      });
    }
    defs.forEach(d => {
      const e0 = el(d.id);
      if(e0) e0.addEventListener('change', () => { refresh(); onApply(); });
    });
    return {
      refresh,
      apply: rows => rows.filter(r => matches(r)),
      value: id => { const e1 = el(id); return e1 ? e1.value : ''; },
      any: () => vals().some(x => x.v.length),
      reset(){
        defs.forEach(d => { const e2 = el(d.id); if(e2) e2.value = ''; });
        refresh(); onApply();
      }
    };
  }

  // ---- فیلترهای محلی روی همان داده‌ای که خوانده شده ----
  // گزینه‌های فیلتر پیمانکار از ردیف‌های کاری و از پیمانکارِ موانع ساخته می‌شود
  const contractorPool = () => allRows.concat(
    allIssues.map(r => ({__issue:true, __who: pick(r,I.who)})));

  const reportFilters = filterGroup([
    {id:'fContractor', val: r => r.__issue ? (r.__who || '') : pick(r,F.contractor)},
    {id:'fEngineer',   val: r => pick(r,F.engineer)},
    {id:'fZone',       val: r => pick(r,F.zone)}
  ], contractorPool, () => applyFilters());

  /* همهٔ کشوهای فیلتر و جست‌وجوی نمای مشاهده، زیر کادر اصلی می‌نشینند */
  function placeViewDrawers(){
    const rv = document.getElementById('reportView');
    if(!rv || !rv.parentNode) return;
    /* جست‌وجو و فیلترها در یک نوار ابزار: کادر جست‌وجو و کنارش دکمهٔ فیلتر */
    let tb = document.getElementById('viewTb');
    if(!tb){ tb = document.createElement('div'); tb.id = 'viewTb'; tb.className = 'ftb'; }
    /* در همان سطرِ بازه و تاریخ و «نمایش گزارش» (نه سطر جدا زیر کادر) */
    const vb = document.querySelector('#panelView .viewbar');
    if(vb){ if(tb.parentNode !== vb) vb.appendChild(tb); } else rv.parentNode.insertBefore(tb, rv);
    dropHrDrawers();
    ['reportSearch','filterBarDrawer','admFilterDrawer'].forEach(id => {
      const el = document.getElementById(id);
      if(el) tb.appendChild(el);
    });
  }
  /* کدام کشوها در این نما دیده شوند */
  /* جست‌وجو و فیلتر نیروی انسانی فقط مال همان گزارش است؛ با هر نمای دیگر (یا ساخت دوبارهٔ خودش) برداشته می‌شود */
  const dropHrDrawers = () => document.querySelectorAll('#viewTb > :is(#hrSearchDrawer, #hrFilterDrawer)').forEach(x => x.remove());
  function showViewDrawers(ids){
    dropHrDrawers();
    const all = ['filterBarDrawer','reportSearch','admFilterDrawer'];
    all.forEach(id => {
      const el = document.getElementById(id);
      if(el) el.style.display = (ids.indexOf(id) === -1) ? 'none' : '';
    });
  }

  function buildFilters(){
    reportFilters.refresh();
    const d = wrapFilterDrawer('filterBar', 'filterBarDrawer', 'فیلتر گزارش');
    if(d){
      d.style.display = '';
      makeSearchDrawer(d, 'reportSearch', 'پیمانکار، فعالیت، محل، مهندس…',
        q => { qReport = q; applyFilters(); });
    }
    buildPersonComboForSelect('comboEngineer', 'fEngineer');
    ufSoon();
    placeViewDrawers();
  }
  // باز کردن همهٔ پنجره‌های تاشو در یک بخش
  function openAllFoldables(scope){
    (scope || document).querySelectorAll('.foldable').forEach(card => {
      card.classList.add('open');
      const ar = card.querySelector('.eng-ar');
      if(ar) ar.textContent = '▴';
    });
  }

  function applyFilters(){
    const vkNow = document.getElementById('viewKind').value;
    if(vkNow === 'hr'){
      // در گزارش نیروی انسانی، فیلتر فقط کارت‌ها را باز و بسته می‌کند
      hrFocus();
      return;
    }
    if(vkNow === 'admin' || vkNow === 'dcc'){
      const box = document.getElementById('reportView');
      box.innerHTML = '<div class="jpr-src" hidden id="jumpBar"></div>'
        + adminSectionHtml(filterAdminDay(lastAdminDay), lastDate);
      rebuildJumpBar();
      return;
    }
    if(!allRows.length && !allIssues.length && !allMachines.length) return;
    const c = reportFilters.value('fContractor');
    const e = reportFilters.value('fEngineer');
    const z = reportFilters.value('fZone');
    const rows = reportFilters.apply(allRows).filter(r => rowMatches([
      pick(r,F.contractor), pick(r,F.activity), pick(r,F.zone), pick(r,F.sub),
      pick(r,F.engineer), pick(r,F.skill)], qReport));
    const issues = allIssues.filter(r =>
      (!e || pick(r,F.engineer) === e) &&
      (!c || pick(r,I.who) === c) &&
      (!z || pick(r,I.zone) === z) &&
      rowMatches([pick(r,I.text), pick(r,I.zone), pick(r,I.who)], qReport));
    const machines = allMachines.filter(r =>
      (!e || pick(r,F.engineer) === e) &&
      (!z || pick(r,M.zone) === z) &&
      rowMatches([pick(r,M.name), pick(r,M.zone)], qReport));
    lastRows = rows; lastIssues = issues; lastMachines = machines;
    const box = document.getElementById('reportView');
    if(!rows.length && !issues.length && !machines.length){
      box.innerHTML = '<div class="empty">با این فیلترها ردیفی پیدا نشد.</div>'; return;
    }
    const anyFilter = !!(c || e || z || String(qReport || '').trim() || reportFilters.any());
    try{
      render(rows, lastDate, issues, machines, {filtered: anyFilter, contractor: c, engineer: e, zone: z});
      const vk = document.getElementById('viewKind').value;
      if(vk !== 'daily' && lastAdminDay) box.innerHTML += adminSectionHtml(filterAdminDay(lastAdminDay), lastDate);
      rebuildJumpBar();
      // با انتخاب یک نفر در فیلتر، کارت موانع او هم باز می‌شود
      if(e) openAllFoldables(box);
    }
    catch(err){ box.innerHTML = '<div class="empty">نمایش گزارش با خطا مواجه شد: '+esc(friendlyErr(err))+'</div>'; }
  }
  document.getElementById('fReset').addEventListener('click', () => reportFilters.reset());

  let allRows = [], allIssues = [], allMachines = [], lastIssues = [], lastMachines = [], lastAdminDay = null;
  let prevStats = null;   // آمار روز قبل برای نمودار مقایسه‌ای

  // بخش اداری داخل مشاهدهٔ گزارش‌ها
  function filterAdminDay(a){
    if(!a) return a;
    const g = id => { const el = document.getElementById(id); return el ? el.value : ''; };
    const e = g('fEngineer'), party = g('fVParty'), notify = g('fVNotify'), pay = g('fVPay');
    const ok = (r, kind) =>
      (!e || pick(r,AD.eng) === e) &&
      (!party || admParty(kind, r) === party) &&
      (!notify || admNotify(kind, r) === notify) &&
      (!pay || kind !== 'statement' || (pay === 'paid' ? isPaid(r) : !isPaid(r)));
    return {
      statements: a.statements.filter(r => ok(r,'statement')),
      contracts:  a.contracts.filter(r => ok(r,'contract')),
      minutes:    a.minutes.filter(r => ok(r,'minute')),
      letters:    a.letters.filter(r => ok(r,'letter')),
      designs:    (a.designs || []).filter(r => ok(r,'design'))
    };
  }

  // پر کردن فیلترهای اداری از روی داده‌های همان روز
  function buildAdminViewFilters(a){
    const bar = document.getElementById('admFilterBar');
    const dw = wrapFilterDrawer('admFilterBar', 'admFilterDrawer', 'فیلتر مالی و اداری');
    if(!a){ if(dw) dw.style.display = 'none'; return; }
    if(dw) dw.style.display = '';
    const all = [].concat(
      a.statements.map(r => ({k:'statement', r})), a.contracts.map(r => ({k:'contract', r})),
      a.minutes.map(r => ({k:'minute', r})), a.letters.map(r => ({k:'letter', r})));
    const fill = (id, vals) => {
      const el = document.getElementById(id), cur = el.value;
      const list = Array.from(new Set(vals.filter(Boolean))).sort((x,y) => x.localeCompare(y,'fa'));
      if(cur && list.indexOf(cur) === -1) list.push(cur);
      el.innerHTML = '<option value="">همه</option>'
        + list.map(v => '<option value="'+esc(v)+'"'+(v === cur ? ' selected' : '')+'>'+esc(v)+'</option>').join('');
    };
    fill('fVParty', all.map(x => admParty(x.k, x.r)));
    fill('fVNotify', all.map(x => admNotify(x.k, x.r)));
    bar.style.display = all.length ? 'flex' : 'none';
    placeViewDrawers();
  }

  ['fVParty','fVNotify','fVPay'].forEach(id =>
    document.getElementById(id).addEventListener('change', () => applyFilters()));

