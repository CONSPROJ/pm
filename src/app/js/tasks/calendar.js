  // ---------- تقویم فعالیت‌ها: موعدها و تاریخ ابلاغ‌ها روی ماه ----------
  let calYM = null;   // {y, m}
  let calOpen = true;    // تقویم به‌صورت پیش‌فرض باز است
  let calKind = 'p';    // 'p' افراد · 'c' پیمانکاران
  /* پیمانکارِ هر مورد (طرف عملیات، پیمانکار مانع، طرف قرارداد سند…) با نام اصلی پرونده */
  const CAL_CTR_F = ['طرف عملیات','طرف','پیمانکار','پیمانکار مربوطه','طرف قرارداد','طرف مقابل','contractor','party'];
  function calCtrsOf(r){
    const out = [];
    CAL_CTR_F.forEach(k => { const v = r && r[k]; if(!v) return; String(v).split(/\s*[،,|]\s*/).forEach(x => { x = String(x || '').trim(); if(!x) return;
      let c = x; try{ c = ctrCanon(canonicalName(x)); }catch(e){} if(c && out.indexOf(c) === -1) out.push(c); }); });
    return out;
  }
  let calWho = '';       // اگر پر باشد، تقویم فقط موارد همین فرد را نشان می‌دهد
  let calJumpDay = '';   // روزی که بعد از رندر باید باز شود

  /* نزدیک‌ترین عنصر اسکرول‌شونده — برای نگه داشتن موقعیت هنگام بازسازی */
  function scrollParentOf(el){
    let n = el && el.parentElement;
    while(n && n !== document.body){
      const st = getComputedStyle(n);
      if(/(auto|scroll)/.test(st.overflowY) && n.scrollHeight > n.clientHeight + 4) return n;
      n = n.parentElement;
    }
    return window;
  }

  /* بردِ اطلاعات فعالیت انتخاب‌شده در تقویم */
  function dayBoardHtml(x){
    if(!x) return '';
    const r = x.r, st = taskStatus(r);
    const dueD = faToDate(pick(r,T.due));
    const today = new Date(); today.setHours(0,0,0,0);
    const left = dueD ? Math.round((dueD - today) / 86400000) : null;
    const cell = (lb, val, cls) => val
      ? '<span class="db-cell'+(cls ? ' '+cls : '')+'"><u>'+esc(lb)+'</u><b>'+esc(val)+'</b></span>'
      : '';
    return '<div class="day-board">'
      + '<div class="db-top">'
      +   '<span class="st ' + st.cls + '">' + '<span class="st-dot"></span>' + st.label + '</span>'
      +   '<b class="db-ttl">' + esc(pick(r,T.title) || 'بدون عنوان') + '</b>'
      + '</div>'
      + '<div class="db-grid">'
      +   cell('مسئول', pick(r,T.m1))
      +   cell('مسئول دوم', pick(r,T.m2))
      +   cell('طرف عملیات', pick(r,T.side))
      +   cell('طبقه', taskFloorText(r))
      +   cell('محل کارکرد', taskPlaceText(r))
      +   cell('تاریخ ابلاغ', pick(r,T.start) ? taskDate(pick(r,T.start)) : '')
      +   cell('موعد اتمام', pick(r,T.due) ? taskDate(pick(r,T.due)) : '', 'due')
      +   (left == null || st.cls === 'done' ? '' :
            cell('مانده تا موعد',
              left >= 0 ? (toFa(left) + ' روز') : (faDur(Math.abs(left)) + ' گذشته'),
              left >= 0 ? '' : 'warn'))
      + '</div>'
      + (pick(r,T.blockers)
          ? '<div class="db-note">' + (isNoteSide(r) ? 'توضیحات: ' : 'مانع: ') + esc(pick(r,T.blockers)) + '</div>' : '')
      + '</div>';
  }

  /* روزهای بین ابلاغ و موعد را روی تقویم مشخص می‌کند */
  function paintRange(box, aFa, bFa){
    const A = faToDate(aFa);
    // اگر موعدی ثبت نشده، بازه تا امروز رنگ می‌شود
    let B = faToDate(bFa), openEnd = false;
    if(!B){ B = faToDate(todayShamsi()); openEnd = true; }
    if(!A || !B) return null;
    const from = A <= B ? A : B, to = A <= B ? B : A;
    let span = 0;
    box.querySelectorAll('.tc-cell[data-tc-day]').forEach(c => {
      const d = faToDate(c.dataset.tcDay);
      if(!d) return;
      if(d < from || d > to) return;
      c.classList.add('in-range');
      if(openEnd) c.classList.add('range-open');
      if(+d === +from) c.classList.add('range-a');
      if(+d === +to)   c.classList.add(openEnd ? 'range-now' : 'range-b');
      span++;
    });
    return {from, to, openEnd, days: Math.round((to - from) / 86400000) + 1, span};
  }

  /* خلاصهٔ روزها: چند روز گذشته، چند روز مانده */
  function rangeSummaryLine(aFa, bFa, info){
    if(!info) return '';
    const passed = daysSince(aFa);            // مثبت یعنی از ابلاغ گذشته
    const dueIn  = bFa ? daysSince(bFa) : null;  // مثبت یعنی موعد گذشته
    const bits = [];
    bits.push('<span class="rs-b"><u>طول بازه</u><b>' + toFa(info.days) + ' روز</b></span>');
    if(passed != null && passed >= 0)
      bits.push('<span class="rs-b"><u>از ابلاغ</u><b>' + faDur(passed) + ' گذشته</b></span>');
    if(dueIn != null){
      bits.push(dueIn > 0
        ? '<span class="rs-b late"><u>موعد</u><b>' + faDur(dueIn) + ' گذشته</b></span>'
        : (dueIn === 0
            ? '<span class="rs-b now"><u>موعد</u><b>امروز است</b></span>'
            : '<span class="rs-b ok"><u>تا موعد</u><b>' + faDur(Math.abs(dueIn)) + ' مانده</b></span>'));
    }else{
      bits.push('<span class="rs-b open"><u>موعد</u><b>ثبت نشده — تا امروز</b></span>');
    }
    return '<div class="range-sum">' + bits.join('') + '</div>';
  }

  function renderTaskCalendar(list, boxEl, st){
    const box = boxEl || document.getElementById('taskCal');
    if(!box) return;
    const state = st || null;
    const t = todayShamsi().split('/').map(x => +toEn(x));
    if(state){ if(!state.ym) state.ym = {y:t[0], m:t[1]}; }
    else if(!calYM) calYM = {y:t[0], m:t[1]};
    const ym = state ? state.ym : calYM;
    const isOpen = state ? state.open : calOpen;
    const {y, m} = ym;

    const key = d => y + '/' + String(m).padStart(2,'0') + '/' + String(d).padStart(2,'0');
    const byDay = {};
    const add = (dateFa, type, r) => {
      const p = faParts(dateFa);          // شمسی یا میلادی — هر دو پذیرفته می‌شود
      if(!p || p[0] !== y || p[1] !== m) return;
      (byDay[p[2]] = byDay[p[2]] || []).push({type, r});
    };
    const only = state ? String(state.who || '').trim() : String(calWho || '').trim();
    const ck0 = state ? state.kind : calKind, ck = ck0 === 'c' || ck0 === 'e' ? ck0 : 'p';
    /* پرسنل فقط کارهای داخلی؛ پیمانکار و کارفرما فقط کارهایی که دست خودشان است */
    const split = !state || state.showWho;
    const EMP = nameKey('کارفرما');
    const isEmp = r => nameKey(pick(r,T.m1)) === EMP;
    const ctrOf = r => { const m = String(pick(r,T.m1) || '').trim(); const L = calCtrsOf(r); if(r.__offsite && m && nameKey(m) !== EMP && !L.some(c => nameKey(c) === nameKey(m))) L.unshift(m); return L; };
    const shown = (list || []).filter(r => {
      if(ck === 'e') return isEmp(r);
      if(ck === 'c'){ if(isEmp(r) || !r.__offsite) return false; return !only || ctrOf(r).some(c => nameKey(c) === nameKey(only)); }
      if(split && r.__offsite) return false;
      return !only || nameKey(pick(r,T.m1)) === nameKey(only) || nameKey(pick(r,T.m2)) === nameKey(only);
    });
    shown.forEach(r => {
      add(pick(r,T.start), 'start', r);
      add(pick(r,T.due), 'due', r);
    });
    /* برنامهٔ زمان‌بندی: بازهٔ فعالیت‌های این شخص/تیمش روی روزهای ماه */
    const schWho = only || (function(){ try{ return activeUserName(); }catch(e){ return ''; } })();
    if(!TKP.A && !TKP.busy && !renderTaskCalendar.__schReq){ renderTaskCalendar.__schReq = 1; tkPlanLoad().then(() => { try{ renderTaskCalendar(list, boxEl, st); }catch(e){} }); }
    const SCH = (ck === 'p' ? schMine(schWho) : []).filter(a => { const s0 = faParts(a.s), e0 = faParts(a.e); if(!s0 || !e0) return false; const ms = y * 100 + m; return s0[0] * 100 + s0[1] <= ms && e0[0] * 100 + e0[1] >= ms; });
    const schDay = {}; SCH.forEach(a => { const s0 = faParts(a.s), e0 = faParts(a.e); const d0 = (s0[0] * 100 + s0[1] < y * 100 + m) ? 1 : s0[2], d1 = (e0[0] * 100 + e0[1] > y * 100 + m) ? 31 : e0[2]; for(let d = d0; d <= d1; d++) (schDay[d] = schDay[d] || []).push(a); });

    // چیدمان ماه
    const inMonth = (m <= 6) ? 31 : (m <= 11 ? 30 : (function(){
      const g = j2g(y,12,30), b = g2j(g[0],g[1],g[2]);
      return (b[0] === y && b[1] === 12 && b[2] === 30) ? 30 : 29;
    })());
    const g1 = j2g(y, m, 1);
    const lead = (new Date(g1[0], g1[1]-1, g1[2]).getDay() + 1) % 7;

    let cells = '';
    for(let i = 0; i < lead; i++) cells += '<span class="tc-cell empty"></span>';
    for(let d = 1; d <= inMonth; d++){
      const fri = ((lead + d - 1) % 7) === 6;
      const items = byDay[d] || [];
      const dues = items.filter(x => x.type === 'due');
      const starts = items.filter(x => x.type === 'start');
      const late = dues.some(x => taskStatus(x.r).cls !== 'done'
        && faToDate(key(d)) && faToDate(key(d)) < new Date(new Date().setHours(0,0,0,0)));
      const doneAll = dues.length && dues.every(x => taskStatus(x.r).cls === 'done');
      const isToday = (t[0] === y && t[1] === m && t[2] === d);
      const hol = faHoliday(y, m, d);
      cells += '<button type="button" class="tc-cell'
        + (isToday ? ' today' : '') + (fri ? ' fri' : '') + (hol ? ' hol' : '') + (items.length ? ' has' : '')
        + (dues.length ? (doneAll ? ' done' : (late ? ' late' : ' due')) : '')
        + '" data-tc-day="'+key(d)+'"' + (hol ? ' title="' + esc(hol) + '"' : '') + '>'
        + '<b>'+toFa(d)+'</b>'
        + (items.length
            ? (function(){
                // عکس کوچک مسئولان همان روز
                const who = [];
                items.forEach(x => {
                  const w = pick(x.r,T.m1);
                  if(w && who.indexOf(w) === -1) who.push(w);
                });
                // نقطه‌های رنگی همیشه می‌آیند: آبی = موعد، خردلی = ابلاغ،
                // سبز = انجام‌شده، قرمز = عقب‌افتاده
                /* نوار وضعیت ته خانه: هر تکه به اندازهٔ تعداد همان نوع */
                const today0 = new Date(new Date().setHours(0,0,0,0));
                const dd = faToDate(key(d));
                let nL = 0, nD = 0, nO = 0;
                dues.forEach(x => {
                  const c = taskStatus(x.r).cls;
                  if(c === 'done') nD++; else if(dd && dd < today0) nL++; else nO++;
                });
                const dots = '<span class="tc-bar">'
                  + (nL ? '<i class="late" style="flex:' + nL + '"></i>' : '')
                  + (nO ? '<i class="due" style="flex:' + nO + '"></i>' : '')
                  + (nD ? '<i class="done" style="flex:' + nD + '"></i>' : '')
                  + (starts.length ? '<i class="start" style="flex:' + starts.length + '"></i>' : '')
                  + '</span>';
                /* روی گوشی خانهٔ تقویم جای دو عکس دارد؛ بیشتر از آن،
                   عکس‌ها روی هم و روی شمارهٔ روز می‌افتادند. */
                const lim = (window.innerWidth < 430) ? 2 : window.innerWidth >= 1180 ? 5 : 3;
                return (who.length
                  ? '<span class="tc-faces">'
                    + who.slice(0, lim).map(w => avatarHtml(w, 'tiny', true).replace(' person', '').replace(/ data-person="[^"]*"| role="button" tabindex="0"/g, '').replace(/title="[^"]*"/, 'title="' + esc(w) + '"')).join('')
                    + (who.length > lim ? '<em>+' + toFa(who.length - lim) + '</em>' : '')
                    + '</span>'
                  : '') + dots;
              })()
            : '')
        + (items.length ? (function(){
            /* دسکتاپ: عنوان کارهای همان روز روی خانه (موعدها اول) */
            const today0 = new Date(new Date().setHours(0,0,0,0)), dd = faToDate(key(d));
            const L = dues.concat(starts), lim = 3;
            return '<span class="tc-evs">' + L.slice(0, lim).map(x => {
              const c = x.type === 'start' ? 'start' : taskStatus(x.r).cls === 'done' ? 'done' : (dd && dd < today0 ? 'late' : 'due');
              return '<i class="' + c + '">' + esc(pick(x.r,T.title) || 'بدون عنوان') + '</i>';
            }).join('') + (L.length > lim ? '<em>+' + toFa(L.length - lim) + ' مورد</em>' : '') + '</span>';
          })() : '')
        + (schDay[d] && !fri && !hol ? '<span class="tc-sch' + (schDay[d].some(a => a.crit) ? ' crit' : '') + '" title="' + esc(schDay[d].map(a => a.n).join('، ')) + '"></span>' : '')
        + (dues.length ? '<u>'+toFa(dues.length)+'</u>' : '')
        + '</button>';
    }

    const dueCount = Object.keys(byDay).reduce((n,d) =>
      n + byDay[d].filter(x => x.type === 'due').length, 0);
    const mStat = {late:0, open:0, done:0, start:0};
    const today1 = new Date(new Date().setHours(0,0,0,0));
    const agenda = [];
    Object.keys(byDay).forEach(dn => byDay[dn].forEach(x => {
      if(x.type === 'start'){ mStat.start++; return; }
      const c = taskStatus(x.r).cls, dd2 = faToDate(key(+dn));
      if(c === 'done') mStat.done++;
      else if(dd2 && dd2 < today1){ mStat.late++; agenda.push({d:+dn, x, late:true}); }
      else { mStat.open++; agenda.push({d:+dn, x, late:false}); }
    }));
    agenda.sort((a2, b2) => (b2.late - a2.late) || (a2.d - b2.d));
    /* فعالیت‌های برنامهٔ زمان‌بندی من/تیمم در این ماه، با ویرایش و حذف (در برنامهٔ زمان‌بندی)، بالای موعدها */
    const schHtml = (SCH.length ? '<div class="tc2-ag tc2-sch"><div class="tc2-agh"><b>برنامهٔ زمان‌بندی' + (only ? '' : ' من') + '</b><u>' + toFa(SCH.length) + '</u></div>'
        + SCH.slice(0, 14).map(a => '<div class="tc2-si' + (a.crit ? ' crit' : '') + '"><span class="tc2-at"><b>' + esc(a.n) + '</b><small>' + esc(toFa(a.s.slice(5)) + ' تا ' + toFa(a.e.slice(5))) + (a.g ? ' · ' + esc(a.g) : '') + ' · ' + toFa(a.pc) + '٪' + (a.crit ? ' · بحرانی' : '') + (a.team ? ' · تیم' : '') + '</small></span>'
          + '<span class="tc2-sb"><button type="button" data-schact="' + esc(a.id) + '" title="باز کردن و ویرایش در برنامهٔ زمان‌بندی">' + (schCanEdit() ? 'ویرایش' : 'نمایش') + '</button>'
          + (schCanEdit() ? '<button type="button" class="del" data-schact="' + esc(a.id) + '" data-schdel="1" title="حذف از برنامهٔ زمان‌بندی">حذف</button>' : '') + '</span></div>').join('')
        + (SCH.length > 14 ? '<div class="tc2-more">و ' + toFa(SCH.length - 14) + ' فعالیت دیگر</div>' : '') + '</div>' : '');
    const agendaHtml = schHtml + '<div class="tc2-ag">'
      + '<div class="tc2-agh"><b>موعدهای باز این ماه</b><u>' + toFa(agenda.length) + '</u></div>'
      + (agenda.length ? agenda.slice(0, 12).map(a2 =>
          '<button type="button" class="tc2-ai' + (a2.late ? ' late' : '') + '" data-tc-pick="' + key(a2.d) + '">'
          + '<span class="tc2-ad"><b>' + toFa(a2.d) + '</b><u>' + FA_MONTHS[m-1] + '</u></span>'
          + '<span class="tc2-at"><b>' + esc(pick(a2.x.r,T.title) || 'بدون عنوان') + '</b>'
          +   '<small>' + (pick(a2.x.r,T.m1) ? esc(pick(a2.x.r,T.m1)) : '') + (a2.late ? ' · عقب‌افتاده' : '') + '</small></span>'
          + '</button>').join('')
          + (agenda.length > 12 ? '<div class="tc2-more">و ' + toFa(agenda.length - 12) + ' مورد دیگر — روی روزها بزنید</div>' : '')
        : '<div class="tc2-none">موعد بازی در این ماه نیست.</div>')
      + '</div>'


    box.innerHTML = (state ? '' : '<div class="task-div"><span>تقویم تحویل</span></div>')
      + '<div class="tcal' + (isOpen ? ' open' : '') + '">'
      + '<button type="button" class="tcal-toggle">'
      +   '<span class="tt-ico">📅</span>'
      +   '<b>' + (state
            ? (state.title || (only ? ('تقویم ' + esc(only)) : 'تقویم این شخص'))
            : (only ? ('تقویم ' + esc(only)) : 'تقویم موعدها و ابلاغ‌ها')) + '</b>'
      +   '<span class="tt-n">' + FA_MONTHS[m-1] + ' ' + toFa(y)
      +     (dueCount ? ' · ' + toFa(dueCount) + ' موعد' : '') + '</span>'
      +   '<span class="tt-arrow">' + (isOpen ? '▴' : '▾') + '</span>'
      + '</button>'
      + '<div class="tcal-body tc2">'
      + '<div class="tc2-top">'
      +   '<div class="tc-head tc2-nav">'
      +     '<button type="button" class="jc-nav" data-tc-nav="-1" aria-label="ماه قبل"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button>'
      +     '<b>' + FA_MONTHS[m-1] + ' <span>' + toFa(y) + '</span></b>'
      +     '<button type="button" class="jc-nav" data-tc-nav="1" aria-label="ماه بعد"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></button>'
      +     ((t[0] !== y || t[1] !== m) ? '<button type="button" class="tc2-today" data-tc-home="1">امروز</button>' : '')
      +     '<button type="button" class="tc2-fs" data-tc-fs="1" title="تمام‌صفحه (Esc برای خروج)" aria-label="تمام‌صفحه"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>'
      +   '</div>'
      +   ((!state || state.showWho) ? '<div class="cal-kind" role="tablist">' + [['p','پرسنل'],['c','پیمانکار'],['e','کارفرما']].map(x => '<button type="button" data-calkind="' + x[0] + '" class="' + (ck === x[0] ? 'on' : '') + '">' + x[1] + '</button>').join('') + '</div>' + (ck === 'e' ? '' : '<div class="cal-who" data-calwho="1"></div>') : '')
      + '</div>'
      + '<div class="tc2-stats">'
      +   '<span class="late"><i></i><b>' + toFa(mStat.late) + '</b>عقب‌افتاده</span>'
      +   '<span class="due"><i></i><b>' + toFa(mStat.open) + '</b>موعد باز</span>'
      +   '<span class="done"><i></i><b>' + toFa(mStat.done) + '</b>انجام‌شده</span>'
      +   '<span class="start"><i></i><b>' + toFa(mStat.start) + '</b>ابلاغ</span>'
      + '</div>'
      + '<div class="tc2-body">'
      +   '<div class="tc2-cal">'
      +     '<div class="jc-week">'+['ش','ی','د','س','چ','پ','ج'].map((d, i) => '<span' + (i === 6 ? ' class="fri"' : '') + '>'+d+'</span>').join('')+'</div>'
      +     '<div class="tc-grid">'+cells+'</div>'
      /* راهنمای رنگ‌ها */
      +     '<div class="tc-lg"><span><i class="late"></i>عقب‌افتاده</span><span><i class="due"></i>موعد پیش‌رو</span><span><i class="done"></i>انجام‌شده</span><span><i class="start"></i>ابلاغ (شروع کار)</span>'
      +       '<span><b>۲</b>تعداد موعدهای آن روز</span><span><em></em>امروز</span></div>'
      +   '</div>'
      +   '<div class="tc2-side"><div class="tc-day">' + agendaHtml + '</div></div>'
      + '</div></div></div>';

    // انتخاب فرد داخل تقویم
    const cwBox = box.querySelector('[data-calwho]');
    const ctrNames = () => { const set = new Set(); (list || []).forEach(r => { if(r.__offsite && !isEmp(r)) ctrOf(r).forEach(c => set.add(c)); }); return Array.from(set).sort((a, b) => a.localeCompare(b, 'fa')); };
    box.querySelectorAll('[data-calkind]').forEach(b => b.addEventListener('click', () => {
      const v = b.dataset.calkind; if(v === ck) return;
      if(state){ state.kind = v; state.who = ''; } else { calKind = v; calWho = ''; }
      renderTaskCalendar(list, box, state);
    }));
    if(cwBox) mountPersonCombo(cwBox, ck === 'c' ? {
      ent: true, names: ctrNames, value: only, allLabel: 'همهٔ پیمانکاران',
      onPick(v){ if(state) state.who = v; else calWho = v; renderTaskCalendar(list, box, state); }
    } : {
      names: (state && state.names) ? state.names : allPeopleNames,
      value: only, allLabel: 'همهٔ افراد',
      onPick(v){
        if(state) state.who = v; else calWho = v;
        renderTaskCalendar(list, box, state);
      }
    });

    const tgl = box.querySelector('.tcal-toggle');
    if(tgl) tgl.addEventListener('click', () => {
      const now = !(state ? state.open : calOpen);
      if(state) state.open = now; else calOpen = now;
      const wrap = tgl.closest('.tcal');
      if(wrap) wrap.classList.toggle('open', now);
      const ar = tgl.querySelector('.tt-arrow');
      if(ar) ar.textContent = now ? '▴' : '▾';
    });

    /* تمام‌صفحه: همان تقویم روی کل صفحه؛ بازسازی (ماه بعد/قبل) حالت را نگه می‌دارد */
    const tcWrap = box.querySelector('.tcal');
    const ancMark = on => { document.querySelectorAll('.tc-fs-anc').forEach(x => x.classList.remove('tc-fs-anc')); if(!on || !tcWrap) return; let n = tcWrap.parentElement; while(n && n !== document.body){ n.classList.add('tc-fs-anc'); n = n.parentElement; } };
    if(tcWrap && box.__tcFs){ tcWrap.classList.add('open', 'tc-fs'); document.documentElement.classList.add('tc-fs-on'); ancMark(true); }
    const fsB = box.querySelector('[data-tc-fs]');
    if(fsB) fsB.addEventListener('click', () => {
      box.__tcFs = !box.__tcFs;
      if(tcWrap){ tcWrap.classList.toggle('tc-fs', box.__tcFs); if(box.__tcFs) tcWrap.classList.add('open'); }
      document.documentElement.classList.toggle('tc-fs-on', !!box.__tcFs); ancMark(!!box.__tcFs);
      if(box.__tcFs && !window.__tcFsEsc){ window.__tcFsEsc = 1; document.addEventListener('keydown', ev => { if(ev.key !== 'Escape') return; const f = document.querySelector('.tcal.tc-fs'); if(!f) return;
        const bx = f.parentElement; if(bx) bx.__tcFs = false; f.classList.remove('tc-fs'); document.documentElement.classList.remove('tc-fs-on'); document.querySelectorAll('.tc-fs-anc').forEach(x => x.classList.remove('tc-fs-anc')); ev.stopPropagation(); }, true); }
    });
    const home = box.querySelector('[data-tc-home]');
    if(home) home.addEventListener('click', () => {
      ym.y = t[0]; ym.m = t[1];
      renderTaskCalendar(list, box, state);
    });
    box.querySelectorAll('[data-tc-pick]').forEach(b => b.addEventListener('click', () => {
      const c = box.querySelector('[data-tc-day="' + b.dataset.tcPick + '"]');
      if(c) c.click();
    }));
    box.querySelectorAll('[data-tc-nav]').forEach(b => b.addEventListener('click', () => {
      ym.m += +b.dataset.tcNav;
      if(ym.m < 1){ ym.m = 12; ym.y--; }
      if(ym.m > 12){ ym.m = 1; ym.y++; }
      const sc2 = scrollParentOf(box);
      const keepY2 = sc2 === window ? window.scrollY : sc2.scrollTop;
      renderTaskCalendar(list, box, state);
      if(sc2 === window) window.scrollTo(0, keepY2); else sc2.scrollTop = keepY2;
    }));
    if(calJumpDay){
      const want = calJumpDay;
      calJumpDay = '';
      setTimeout(() => {
        const cell = box.querySelector('[data-tc-day="' + want + '"]');
        if(cell){
          cell.click();
          cell.classList.add('jumped');
          setTimeout(() => cell.classList.remove('jumped'), 1400);
        }
      }, 30);
    }

    box.querySelectorAll('[data-tc-day]').forEach(b => b.addEventListener('click', () => {
      const dk = b.dataset.tcDay;
      const p = dk.split('/').map(Number);
      const items = (byDay[p[2]] || []);
      box.querySelectorAll('.tc-cell.sel').forEach(c => c.classList.remove('sel'));
      b.classList.add('sel');
      // بازهٔ ابلاغ تا موعد روی خانه‌های تقویم
      box.querySelectorAll('.tc-cell').forEach(c => {
        c.classList.remove('in-range','range-a','range-b','range-open','range-now');
      });
      const dayBox = box.querySelector('.tc-day');
      dayBox.innerHTML = items.length
        ? '<div class="tc2-dh"><b>'+toFa(p[2])+' '+FA_MONTHS[p[1]-1]+'</b>'
          + '<span class="n">'+toFa(items.length)+' مورد</span></div>'
          + items.map((x, ix) => {
              const st = taskStatus(x.r);
              const ring = (st.cls !== 'done' && pick(x.r,T.due))
                ? dueRing(pick(x.r,T.start), pick(x.r,T.due)) : '';
              const sFa = pick(x.r,T.start), dFa = pick(x.r,T.due);
              return '<button type="button" class="rv day-item' + (ring ? ' has-age' : '') + '" '
                + 'data-ix="'+ix+'" '
                + 'data-range-a="'+esc(sFa || '')+'" data-range-b="'+esc(dFa || '')+'">'
                + (ring ? '<span class="line-rail">' + ring + '</span>' : '')
                + '<div class="top">'
                + '<span class="pill '+(x.type === 'due' ? 'z' : 'sk')+'">'
                + (x.type === 'due' ? 'موعد' : 'ابلاغ') + '</span>'
                + '<b>'+esc(pick(x.r,T.title) || 'بدون عنوان')+'</b>'
                + '<span class="st ' + st.cls + '">' + '<span class="st-dot"></span>' + st.label + '</span>'
                + (pick(x.r,T.m1) ? avatarHtml(pick(x.r,T.m1)) : '')
                + '</div>'
                + (pick(x.r,T.pos) ? '<div class="act">'+esc(pick(x.r,T.pos))+'</div>' : '')
                + '<div class="day-dates">'
                +   (sFa ? '<span class="dbtn start" data-goday="'+esc(normDate(sFa) || sFa)+'">'
                        + '<u>ابلاغ</u><b>'+esc(taskDate(sFa))+'</b></span>' : '')
                +   (dFa ? '<span class="dbtn due" data-goday="'+esc(normDate(dFa) || dFa)+'">'
                        + '<u>موعد</u><b>'+esc(taskDate(dFa))+'</b></span>' : '')
                +   ((sFa && dFa) ? '<span class="rng-hint">کلیک روی سطر: بازه · کلیک روی تاریخ: رفتن به آن روز</span>' : '')
                + '</div>'
                + '</button>';
            }).join('')
        : '<div class="empty">برای این روز چیزی ثبت نشده است.</div>';

      // کلیک روی تاریخ ابلاغ یا موعد: رفتن به همان روز
      dayBox.querySelectorAll('[data-goday]').forEach(db => {
        db.addEventListener('click', ev => {
          ev.stopPropagation();
          const target = db.dataset.goday;
          const pp = faParts(target);
          if(!pp) return;
          const key2 = pp[0] + '/' + String(pp[1]).padStart(2,'0')
                     + '/' + String(pp[2]).padStart(2,'0');
          // اگر همان ماه است، فقط همان روز باز می‌شود — بدون بازسازی تقویم
          const here = box.querySelector('[data-tc-day="' + key2 + '"]');
          if(here){
            here.click();
            here.classList.add('jumped');
            setTimeout(() => here.classList.remove('jumped'), 1400);
            return;
          }
          if(state) state.ym = {y:pp[0], m:pp[1]};
          else calYM = {y:pp[0], m:pp[1]};
          calJumpDay = key2;
          const sc = scrollParentOf(box);
          const keepY = sc === window ? window.scrollY : sc.scrollTop;
          box.style.minHeight = box.offsetHeight + 'px';
          renderTaskCalendar(list, box, state);
          if(sc === window) window.scrollTo(0, keepY); else sc.scrollTop = keepY;
          setTimeout(() => { box.style.minHeight = ''; }, 260);
        });
      });

      // نمایش بازه روی تقویم
      dayBox.querySelectorAll('.day-item').forEach(it => {
        it.addEventListener('click', () => {
          const on = it.classList.contains('on');
          dayBox.querySelectorAll('.day-item').forEach(x => x.classList.remove('on'));
          box.querySelectorAll('.tc-cell').forEach(c =>
            c.classList.remove('in-range','range-a','range-b','range-open','range-now'));
          const brd = dayBox.querySelector('.day-board');
          if(brd) brd.remove();
          dayBox.querySelectorAll('.range-sum').forEach(x => x.remove());
          if(on) return;
          it.classList.add('on');
          const info = paintRange(box, it.dataset.rangeA, it.dataset.rangeB);
          it.insertAdjacentHTML('afterend',
            rangeSummaryLine(it.dataset.rangeA, it.dataset.rangeB, info)
            + dayBoardHtml(items[+it.dataset.ix]));
        });
      });
    }));
  }

  // فعالیت‌های یک نفر:
  //  اداری → زیر تیتر شاخهٔ اصلی (صورت وضعیت، قرارداد، صورتجلسه، نامه)
  //  اجرایی → زیر تیتر طبقه/موقعیت
  function tasksByPosHtml(items){
    const admItems = items.filter(r => r.__adm);
    if(admItems.length && admItems.length === items.length){
      const byKind = new Map();
      admItems.forEach(r => {
        const k = pick(r,T.side) || 'سایر';
        if(!byKind.has(k)) byKind.set(k, []);
        byKind.get(k).push(r);
      });
      const order = ['صورت وضعیت','قرارداد','صورتجلسه','نامه'];
      return Array.from(byKind.entries())
        .sort((a,b) => {
          const ia = order.indexOf(a[0]), ib = order.indexOf(b[0]);
          return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
        })
        .map(([k, list]) =>
          '<div class="zone-head sm"><b>' + esc(k) + '</b>'
          + '<span class="n">' + toFa(list.length) + ' مورد باز</span></div>'
          + list.map(r => taskLineHtml(r)).join('')).join('');
    }

    const groups = groupByZone(items, r => pick(r,T.pos), 'بدون موقعیت');
    if(groups.length === 1 && groups[0][0] === 'بدون موقعیت')
      return items.map(r => taskLineHtml(r)).join('');
    return groups.map(([z, list]) => {
      let done = 0;
      list.forEach(r => { if(taskStatus(r).cls === 'done') done++; });
      return '<div class="zone-head sm"><b>' + esc(z) + '</b>'
        + '<span class="n">' + toFa(list.length) + ' فعالیت'
        +   (done ? '، ' + toFa(done) + ' انجام‌شده' : '') + '</span></div>'
        + list.map(r => taskLineHtml(r)).join('');
    }).join('');
  }

