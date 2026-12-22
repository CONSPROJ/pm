  /* ====== درصد تکمیل فعالیت‌های اجرایی ======
     هر تغییر درصد یک ردیف تازه است (نوع «پیشرفت» با شناسهٔ فعالیت)؛
     پس آخرین مقدار، چه کسی و کی، و همهٔ تغییرات قبلی دیده می‌شود.
     رسیدن به ۱۰۰٪ یا «انجام شد» روز تکمیل را هم ثبت می‌کند. */
  const TP_KIND = 'پیشرفت';
  let tpCache = new Map();                 // شناسهٔ فعالیت ← [{p, by, date, at}]
  const tpOf = id => tpCache.get(String(id)) || [];
  const tpNow = id => { const a = tpOf(id); return a.length ? a[a.length - 1] : null; };
  /* تاریخ شمسی از هر شکلی: ۱۴۰۵/۰۶/۱۰، 2026-09-01، 2026-09-01T08:00 */
  function faDateOf(v){
    const s0 = toEn(String(v || '')).trim();
    const m = s0.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
    if(m && +m[1] > 1700){
      try{ const j = g2j(+m[1], +m[2], +m[3]); return j[0] + '/' + String(j[1]).padStart(2,'0') + '/' + String(j[2]).padStart(2,'0'); }catch(e){}
    }
    return normDate(v) || '';
  }
  /* روز تکمیل: ستون «تاریخ تکمیل»، وگرنه روزی که درصد ۱۰۰ ثبت شد */
  function taskDoneDate(r){
    const v = faDateOf(pick(r, ['تاریخ تکمیل']));
    if(v) return v;
    const id = pick(r,T.id);
    const hit = tpOf(id).slice().reverse().find(x => x.p >= 100);
    return hit ? faDateOf(hit.date) : '';
  }
  const TP_STEPS = [['شروع',0], ['۲۵٪',25], ['نیمه',50], ['۷۵٪',75], ['انجام',100]];
  function taskProgressHtml(r){
    if(!r || r.__adm || isNoteSide(r)) return '';
    const id = pick(r,T.id);
    if(!id) return '';
    const st = taskStatus(r);
    const cur = tpNow(id);
    /* فعالیتی که تخصصش در «پیشرفت تخصص‌ها» ثبت شده، همان عدد را نشان می‌دهد */
    let L = null; try{ L = window.tkSkillPg ? window.tkSkillPg(r) : null; }catch(e){}
    const lk = !!(L && L.has);
    /* بدون درصد ثبت‌شده، از روی وضعیت: انجام‌شده ۱۰۰، هرچه انجام نشده صفر */
    const auto = !cur && !lk;
    const p = lk ? L.p : cur ? cur.p : (st.cls === 'done' ? 100 : 0);
    const hist = tpOf(id);
    const stage = (TP_STEPS.filter(x => p >= x[1]).pop() || ['شروع نشده'])[0];
    return pgxHtml({p, steps: TP_STEPS, editId: id, auto,
      stage: st.cls === 'done' ? 'انجام شده' : (p ? stage : (st.cls === 'doing' ? 'در حال اجرا' : 'شروع نشده')),
      cls: 'pgx-task',
      meta: (L ? '<span class="tp-sk" title="همان درصدِ پیشرفت تخصص در فضاها">تخصص ' + esc(L.s) + ' · ' + esc(L.fl.map(floorLabel).slice(0, 3).join('، ') + (L.fl.length > 3 ? '…' : '')) + '</span>' : '')
        + (cur ? (L ? ' · ' : '') + 'آخرین ثبت: ' + esc(cur.by || '—') + ' · ' + toFa(faDateOf(cur.date) || '') : ''),
      hist: hist.length > 1
        ? '<details class="tb-hist tp-hist"><summary>تاریخچهٔ درصد · ' + toFa(hist.length) + ' تغییر</summary>'
          + hist.slice().reverse().map(x => '<div class="tp-hrow"><b>' + toFa(x.p) + '٪</b><span>' + esc(x.by || '—') + ' · '
              + toFa(faDateOf(x.date) || '') + '</span></div>').join('') + '</details>'
        : ''});
  }
  async function tpSet(taskId, pct){
    const p = Math.max(0, Math.min(100, Math.round(+pct || 0)));
    await supaFetch('nudges', {method:'POST', body:[{date_fa: todayShamsi(), from_name: activeUserName(),
      to_name: activeUserName(), kind: TP_KIND, item_id: String(taskId), title: 'درصد', message: String(p), seen: true}]});
    /* درصد فعالیتِ یک تخصص، همان پیشرفت تخصص در طبقه‌های فعالیت است */
    try{ const r0 = taskById(taskId), L = window.tkSkillPg ? window.tkSkillPg(r0) : null;
      if(L){
        /* فعالیتِ یک محل مشخص (مثلاً «لابی» در طبقهٔ ۵) درصد همان محل را می‌برد؛ وگرنه کل طبقه‌ها */
        const pos = String(pick(r0,T.pos) || '').trim(); let loc = '';
        if(pos && L.fl.length === 1 && window.spL1){ const o = window.spL1(L.fl[0]).find(x => normName(x.v) === normName(pos) || normName(x.t) === normName(pos)); if(o) loc = o.v; }
        if(loc && window.pgSaveOne) await window.pgSaveOne(L.s, L.fl[0], loc, p);
        else if(window.pgSetFloors) await window.pgSetFloors(L.s, L.fl, p);
      } }catch(e){}
    await loadTaskBlockers(true);
    return p;
  }
  function tpRepaint(taskId){
    const row = taskById(taskId);
    if(!row) return;
    document.querySelectorAll('[data-tpsec="' + CSS.escape(String(taskId)) + '"]').forEach(sec => {
      const html = taskProgressHtml(row);
      if(html) sec.outerHTML = html;
    });
  }
  document.addEventListener('click', async e => {
    const ed = e.target.closest('[data-tpedit]');
    const sv = e.target.closest('[data-tpsave]');
    const cn = e.target.closest('[data-tpcancel]');
    const qk = e.target.closest('[data-tpq]');
    const qd = e.target.closest('[data-tpq-direct]');
    if(!ed && !sv && !cn && !qk && !qd) return;
    e.preventDefault(); e.stopPropagation();
    const sec = e.target.closest('.tp-sec');
    if(!sec) return;
    const id = sec.dataset.tpsec;
    if(ed){
      if(sec.querySelector('.tp-form')) return;
      const cur = tpNow(id);
      const row = taskById(id);
      const p0 = cur ? cur.p : (row && taskStatus(row).cls === 'done' ? 100 : 0);
      sec.insertAdjacentHTML('beforeend', '<div class="tp-form">'
        + '<input type="range" min="0" max="100" step="5" value="' + p0 + '" class="tp-range" aria-label="درصد تکمیل">'
        + '<div class="tp-qs">' + [0, 25, 50, 75, 100].map(v => '<button type="button" data-tpq="' + v + '">' + toFa(v) + '٪</button>').join('') + '</div>'
        + '<div class="tp-fa"><span class="tp-show">' + toFa(p0) + '٪</span>'
        +   '<button type="button" class="mini go" data-tpsave="1">ثبت</button><button type="button" class="mini" data-tpcancel="1">انصراف</button></div></div>');
      const rg = sec.querySelector('.tp-range');
      rg.addEventListener('input', () => { sec.querySelector('.tp-show').textContent = toFa(rg.value) + '٪'; });
      return;
    }
    if(qk){ const rg = sec.querySelector('.tp-range'); rg.value = qk.dataset.tpq; rg.dispatchEvent(new Event('input')); return; }
    /* لمسِ یک پله روی نوار: همان درصد بی‌درنگ ثبت می‌شود */
    if(qd){
      if(sec.classList.contains('busy')) return;
      const v = +qd.dataset.tpqDirect;
      const cur = tpNow(id);
      if(cur && cur.p === v) return;
      sec.classList.add('busy');
      try{
        const pv = await tpSet(id, v);
        tpRepaint(id);
        if(pv >= 100){
          const row = taskById(id);
          if(row && taskStatus(row).cls !== 'done')
            showDialog('ok','۱۰۰٪ ثبت شد','اگر کار تمام شده، وضعیتش را هم «انجام شد» بزنید تا روز تکمیل ثبت شود.');
        }
      }catch(err){ sec.classList.remove('busy'); showDialog('err','ثبت نشد', friendlyErr(err)); }
      return;
    }
    if(cn){ const f = sec.querySelector('.tp-form'); if(f) f.remove(); return; }
    if(sv){
      sv.disabled = true;
      try{
        const p = await tpSet(id, sec.querySelector('.tp-range').value);
        tpRepaint(id);
        if(p >= 100){
          const row = taskById(id);
          if(row && taskStatus(row).cls !== 'done')
            showDialog('ok','۱۰۰٪ ثبت شد','اگر کار تمام شده، وضعیتش را هم «انجام شد» بزنید تا روز تکمیل ثبت شود.');
        }
      }catch(err){ sv.disabled = false; showDialog('err','ثبت نشد', friendlyErr(err)); }
    }
  }, true);

  function blockersOf(r){
    return String(pick(r,T.bkind) || '').split('|')
      .map(x => x.trim()).filter(Boolean);
  }

  function statusCell(r){
    const st = taskStatus(r);

    // موارد اداری: مسئول همان مورد یا ادمین می‌تواند وضعیت را عوض کند
    if(r.__adm){
      const mine = nameKey(pick(r,T.m1)) === nameKey(activeUserName());
      const may = mine || isAdminUser();
      if(!may || !r.__admId)
        return '<span class="st ' + st.cls + '">' + '<span class="st-dot"></span>' + st.label + '</span>';
      if(r.__admKind === 'minute')
        return '<button type="button" class="st ' + st.cls + ' st-btn" '
          + 'data-admdone="'+esc(r.__admId)+'" data-cur="'+(st.cls === 'done' ? '1' : '0')+'">'
          + '<span class="st-dot"></span>' + st.label
          + (r.__doneDate ? ' · ' + esc(admDate(r.__doneDate)) : '') + '</button>';
      return '<button type="button" class="st ' + st.cls + ' st-btn" '
        + 'data-admpick="'+esc(r.__admId)+'" data-admkind="'+esc(r.__admKind)+'" '
        + 'data-amount="'+esc(r.__amount || '')+'"'
        + (r.__rv ? ' data-rvperson="'+esc(r.__rvName || '')+'"' : '') + '>'
        + '<span class="st-dot"></span>' + st.label + '</button>';
    }

    const id = pick(r,T.id);
    const mark = (id && pendingTasks.has(id)) ? ' task-changed' : '';
    if(!id) return '<span class="st ' + st.cls + '">' + '<span class="st-dot"></span>' + st.label + '</span>';
    return '<button type="button" class="st ' + st.cls + ' st-btn' + mark + '" data-tpick="' + esc(id) + '">'
      + '<span class="st-dot"></span>' + st.label + '</button>';
  }
  /* انتخاب وضعیت: چهار گزینهٔ بزرگ با نشانه و رنگ خودشان؛ وضعیت فعلی پررنگ */
  const ST_ICO = {
    done: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    doing:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 11-3-6.7"/><path d="M21 4v5h-5"/></svg>',
    todo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7v6M12 17h.01"/><circle cx="12" cy="12" r="9"/></svg>',
    none: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="8.5" stroke-dasharray="3 3"/></svg>'
  };
  function stpBusy(b){
    const sm = b.querySelector('small');
    if(sm){ b.classList.add('busy'); sm.textContent = 'در حال ثبت…'; } else b.textContent = '...';
  }
  const ST_HINT = {done:'کار تمام شد', doing:'در جریان است', todo:'هنوز انجام نشده', none:'وضعیتی ندارد'};
  function statusOptionsHtml(id){
    let cur = '';
    try{ const r0 = taskById(id); if(r0) cur = taskStatus(r0).cls; }catch(e){}
    return '<span class="st-pick st-pick2" role="radiogroup" aria-label="وضعیت فعالیت">'
      + ['done','doing','todo','none'].map(c =>
          '<button type="button" class="stp ' + c + (c === cur ? ' cur' : '') + '" role="radio" aria-checked="' + (c === cur) + '" '
          + 'data-tset="' + esc(id) + '" data-st="' + c + '">'
          + '<i class="stp-ic">' + ST_ICO[c] + '</i>'
          + '<span class="stp-tx"><b>' + ST[c].label + '</b><small>' + ST_HINT[c] + '</small></span>'
          + '</button>').join('')
      + '</span>';
  }
  // تاریخ ستون ممکن است شمسی یا میلادی باشد؛ خروجی همیشه شمسی است
  function taskDate(v){
    const t = String(v == null ? '' : v).trim();
    if(!t) return '';
    return faDate(t);
  }
  function taskDue(r){
    return faToDate(pick(r,T.due));
  }

  function taskStats(list){
    let nDone = 0, nDoing = 0, nTodo = 0, nNone = 0;
    list.forEach(r => {
      const c = taskStatus(r).cls;
      if(c === 'done') nDone++;
      else if(c === 'doing') nDoing++;
      else if(c === 'todo') nTodo++;
      else nNone++;
    });
    const tot = Math.max(1, list.length);
    const pc = n => (n / tot * 100).toFixed(2);
    const donePct = Math.round(nDone / tot * 100);
    const cur = elVal('fTaskStatus');
    
    
    const I = {
      all:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 12h16M4 18h10"/></svg>',
      done: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
      doing:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 11-3-6.7"/><path d="M21 4v5h-5"/></svg>',
      todo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 8v4.5M12 16h.01"/></svg>',
      none: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 3"><circle cx="12" cy="12" r="8.5"/></svg>'
    };
    /* خلاصهٔ یک‌خطی: درصد پیشرفت، نوار رنگی و چند دکمهٔ وضعیت (هر کدام فیلتر همان وضعیت) */
    const chip = (st, cls, label, n, ico) => '<button type="button" class="tkc-c ' + cls + (cur === st ? ' on' : '') + (!n && st && cur !== st ? ' is-zero' : '') + '" data-tkst="' + st + '" title="' + (st ? 'فقط «' + label + '»' : 'همهٔ وضعیت‌ها') + '">'
      + '<span class="tkc-l">' + label + '</span><em>' + toFa(n) + '</em></button>';
    return pendingBar()
      + '<div class="tkc' + (cur ? ' filtered' : '') + '">'
      +   '<div class="tkc-top"><span class="tkc-pc"><b>' + toFa(donePct) + '٪</b> انجام شده</span><span class="tkc-of">' + toFa(nDone) + ' از ' + toFa(list.length) + '</span></div>'
      +   (list.length ? '<div class="tkc-bar" aria-hidden="true">'
            + (nDone ? '<i class="d" style="width:' + pc(nDone) + '%"></i>' : '') + (nDoing ? '<i class="g" style="width:' + pc(nDoing) + '%"></i>' : '')
            + (nTodo ? '<i class="t" style="width:' + pc(nTodo) + '%"></i>' : '') + (nNone ? '<i class="n" style="width:' + pc(nNone) + '%"></i>' : '') + '</div>' : '')
      +   '<div class="tkc-chips">'
      +     chip('', 'all', 'همه', list.length, I.all)
      +     chip('doing', 'doing', 'در حال اجرا', nDoing, I.doing)
      +     chip('todo', 'todo', 'انجام نشده', nTodo, I.todo)
      +     chip('done', 'done', 'انجام شده', nDone, I.done)
      +     (nNone || cur === 'none' ? chip('none', 'none', 'بدون وضعیت', nNone, I.none) : '')
      +   '</div>'
      + '</div>';
  }
  /* کلیک روی هر کاشی وضعیت = فیلتر همان وضعیت؛ کلیک دوباره = برداشتن فیلتر */
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-tkst]');
    if(!t) return;
    const sel = document.getElementById('fTaskStatus');
    if(!sel) return;
    const v = t.dataset.tkst;
    sel.value = (sel.value === v) ? '' : v;
    try{ sel.dispatchEvent(new Event('change', {bubbles:true})); }catch(err){}
    applyTaskFilters();
  });

  // حالت پایه: تفکیک بر اساس مسئول
