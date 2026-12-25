  /* ====== سطح‌های لیست فعالیت: کاشی بالای فهرست + پنجرهٔ تاشوی هر سطح ======
     با لمس کاشی همان پنجره باز می‌شود (و بقیه بسته)؛ وضعیت باز بودن روی همین دستگاه می‌ماند. */
  const TKL_IC = {
    flr: icon('floors'),
    in: icon('users-three'),
    emp: icon('buildings'),
    cons: icon('drafting'),
    ctr: icon('hard-hat')
  };
  let tklOpen = (function(){ try{ const v = JSON.parse(localStorage.getItem('siteLogM.tkLv') || 'null'); return Array.isArray(v) ? v : ['in']; }catch(e){ return ['in']; } })();
  function tkLevelsHtml(sp, people, blockFn, pre){
    let idx = 0;
    const today0 = faToDate(todayShamsi());
    const stat = (names, M) => { let n = 0, late = 0, open = 0; const seen = new Set();
      names.forEach(p => ((M || people).get(p) || []).forEach(r => { const id = pick(r,T.id) || r.__admId || ''; if(id && seen.has(id)) return; if(id) seen.add(id); n++;
        const c = taskStatus(r).cls; if(c !== 'done'){ open++; const d = faToDate(faDateOf(pick(r,T.due) || '')); if(d && today0 && d < today0) late++; } }));
      return {n, open, late}; };
    const L = sp.levels || [{k:'in', t:'همه', names: sp.names}];
    if(L.length < 2) return L.map(x => x.names.map(p => blockFn(p, idx++)).join('')).join('');
    const S = L.map(x => Object.assign({}, x, stat(x.names, x.map)));
    return '<div class="tkl-tiles" data-tklpre="' + (pre || '') + '">' + S.map(x => '<button type="button" class="tkl-t k-' + x.k + (tklOpen.indexOf(x.k) !== -1 ? ' on' : '') + '" data-tklv="' + x.k + '">'
          + '<span class="tkl-ic">' + TKL_IC[x.k] + '</span><span class="tkl-tx"><b>' + esc(x.t) + '</b>'
          + '<small>' + toFa(x.names.length) + (x.k === 'flr' ? ' طبقه' : ' نفر') + (x.late ? ' · <em>' + toFa(x.late) + ' دیرکرد</em>' : '') + '</small></span>'
          + '<span class="tkl-n"><b>' + toFa(x.open) + '</b><small>باز</small></span></button>').join('') + '</div>'
      + S.map(x => '<section class="tkl-sec k-' + x.k + (tklOpen.indexOf(x.k) !== -1 ? ' open' : '') + '" data-tklsec="' + x.k + '" id="tkl-' + (pre || 'x') + '-' + x.k + '">'
          + '<button type="button" class="tkl-h" data-tklh="' + x.k + '"><span class="tkl-ic">' + TKL_IC[x.k] + '</span><b>' + esc(x.t) + '</b>'
          + '<u>' + toFa(x.names.length) + '</u>' + (x.late ? '<em>' + toFa(x.late) + ' دیرکرد</em>' : '') + '<i class="tkl-ar"></i></button>'
          + '<div class="tkl-b">' + x.names.map(p => blockFn(p, idx++, x.map, x.md)).join('') + '</div></section>').join('');
  }
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('[data-tklv], [data-tklh]'); if(!t) return;
    const k = t.dataset.tklv || t.dataset.tklh;
    const root = t.closest('.tkl-tiles') ? t.closest('.tkl-tiles').parentElement : t.closest('.tkl-sec').parentElement;
    const sec = root.querySelector('[data-tklsec="' + k + '"]'); if(!sec) return;
    let open;
    if(t.dataset.tklv){
      /* کاشی: همان سطح باز، بقیه بسته؛ زدن دوبارهٔ کاشیِ باز، می‌بندد */
      const was = t.classList.contains('on') && sec.classList.contains('open');
      root.querySelectorAll('[data-tklsec]').forEach(x => x.classList.toggle('open', !was && x === sec));
      open = was ? [] : [k];
      if(!was) setTimeout(() => { try{ scrollToSection(sec); }catch(err){ sec.scrollIntoView({behavior:'smooth', block:'start'}); } }, 30);
    }else{
      sec.classList.toggle('open');
      open = Array.from(root.querySelectorAll('[data-tklsec].open')).map(x => x.dataset.tklsec);
    }
    root.querySelectorAll('[data-tklv]').forEach(x => x.classList.toggle('on', open.indexOf(x.dataset.tklv) !== -1));
    tklOpen = open; try{ localStorage.setItem('siteLogM.tkLv', JSON.stringify(open)); }catch(err){}
  });
  /* کار یک مدیر که این کاربر اجازهٔ دیدنش را ندارد (task.seeMgr) */
  const taskOfMgr = p => { try{ return p !== 'بدون مسئول' && !canAny('task.seeMgr') && nameKey(p) !== nameKey(activeUserName()) && !isAdminName(p) && canUser(p, 'home.mgr'); }catch(e){ return false; } };
  /* نام‌های لیست فعالیت در دو دسته: پرسنل (کاربران سامانه) و خارج سازمان
     (کارفرما و پیمانکارانی که سندی در گردش آن‌هاست). people: نام → ردیف‌ها */
  function taskPeopleSplit(people, forced){
    const staff = new Set();
    try{ listNames().forEach(n => staff.add(nameKey(n))); }catch(e){}
    const isForced = p => !!(forced && forced.has(p) && !staff.has(nameKey(p)));
    const isOut = p => p !== 'بدون مسئول' && (p === 'کارفرما' || isForced(p)
      || (!staff.has(nameKey(p)) && (people.get(p) || []).some(r => r.__offsite)));
    const byName = (a,b) => a.localeCompare(b,'fa');
    /* پرسنل به ترتیب جایگاه: سطح ۱ (مدیریت) بالاتر، بعد ۲، ۳ و …؛ «بدون مسئول» ته فهرست */
    /* ادمین یک حساب مدیریتی سامانه است، نه جایگاهی در پروژه: ته پرسنل می‌نشیند */
    const isAdm = p => { try{ return isAdminName(p); }catch(e){ return false; } };
    /* ترتیب جایگاه: مدیر پروژه، سرپرست کارگاه، دفتر فنی، مهندسین، بقیه */
    const ROLE_ORD = [/مدیر\s*پروژه/, /مدیر/, /سرپرست/, /دفتر\s*فنی/, /کنترل\s*پروژه/, /مهندس|کارشناس/];
    const roleRank = p => { const rl = String(roleOf(p) || ''); const i = ROLE_ORD.findIndex(re => re.test(rl)); return i === -1 ? ROLE_ORD.length : i; };
    const lv = p => { if(p === 'بدون مسئول') return 99; if(isAdm(p)) return 50; try{ return levelOf(p) || 9; }catch(e){ return 9; } };
    /* ترتیب بر اساس سمت (مدیر پروژه، سرپرست، دفتر فنی، مهندسین…)، بعد سطح و نام */
    const byRank = (a,b) => ((a === 'بدون مسئول') - (b === 'بدون مسئول')) || ((lv(a) === 50) - (lv(b) === 50)) || roleRank(a) - roleRank(b) || lv(a) - lv(b) || byName(a,b);
    /* دیدن کارهای دیگران: ادمین و مدیریت همه را می‌بینند؛ بقیه همه را جز کارهای مدیر/ادمین */
    const inNames  = Array.from(people.keys()).filter(p => !isOut(p) && !taskOfMgr(p)).sort(byRank);
    const outNames = Array.from(people.keys()).filter(isOut)
      .sort((a,b) => (a === 'کارفرما' ? -1 : b === 'کارفرما' ? 1 : byName(a,b)));
    const head = (t, n) => '<div class="tk-grp-h"><b>' + t + '</b><u>' + toFa(n) + '</u></div>';
    /* چهار سطح: پرسنل پروژه، کارفرما، مشاور، پیمانکار */
    const lvOf = p => {
      if(p === 'بدون مسئول') return 'in';
      if(p === 'کارفرما') return 'emp';
      let t = ''; try{ t = ctrTypeOf(p); }catch(e){}
      if(isForced(p)) return t === 'emp' ? 'emp' : t === 'cons' ? 'cons' : 'ctr';
      if(staff.has(nameKey(p))){
        const rl = String((function(){ try{ return roleOf(p); }catch(e){ return ''; } })() || '');
        return /کارفرما/.test(rl) ? 'emp' : /مشاور/.test(rl) ? 'cons' : 'in';
      }
      return t === 'emp' ? 'emp' : t === 'cons' ? 'cons' : 'ctr';
    };
    const all = inNames.concat(outNames);
    /* پیمانکاران: آن‌که فعالیت تازه‌تری دارد بالاتر */
    const lastOf = p => (people.get(p) || []).reduce((m, r) => {
      const d = faToDate(faDateOf(pick(r,T.start) || '') || '') || null;
      return d && d.getTime() > m ? d.getTime() : m; }, 0);
    const levels = [['in','پرسنل پروژه'],['emp','کارفرما'],['cons','مشاور'],['ctr','پیمانکاران']].map(([k, t]) => {
      let names = all.filter(p => lvOf(p) === k);
      if(k === 'ctr') names = names.slice().sort((a, b) => lastOf(b) - lastOf(a) || a.localeCompare(b, 'fa'));
      return {k, t, names};
    }).filter(L => L.names.length);
    return {
      levels,
      inNames, outNames, names: levels.reduce((a, L) => a.concat(L.names), []),
      // سرتیتر دسته پیش از اولین نام هر دسته (فقط وقتی دستهٔ بیرونی هم هست)
      headAt: i => !outNames.length ? ''
        : (i === 0 && inNames.length) ? head('پرسنل', inNames.length)
        : (i === inNames.length) ? head('خارج سازمان — کارفرما و پیمانکاران', outNames.length) : ''
    };
  }

  /* کلید گروه هر ردیف برای دسته‌بندی پیمانکار یا طبقه */
  const TK_NO_CTR = 'بدون پیمانکار', TK_NO_FLR = 'بدون طبقه', TK_ALL_FLR = 'چند طبقه / کل ساختمان';
  function taskCtrKeys(r){
    let v = '';
    const ar = r.__admRow;
    if(r.__adm && ar){
      const k = r.__admKind;
      v = k === 'statement' ? pick(ar,AD.sParty) : k === 'contract' ? pick(ar,AD.cParty)
        : k === 'letter' ? pick(ar,AD.lParty) : k === 'design' ? pick(ar,AD.dParty) : '';
    }else{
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
  const TK_FLR_IC = '<span class="tk-gic">' + icon('floors') + '</span>';

  function renderTasksByPerson(list){
    try{ TK_LAZY.clear(); }catch(e){}
    renderTaskCalendar(list);
    const box = document.getElementById('taskInner') || document.getElementById('taskView');
    const mode = taskGroup, mode0 = mode;
    const people = new Map();
    const push = (p, r) => {
      if(!people.has(p)) people.set(p, []);
      people.get(p).push(r);
    };
    list.forEach(r => {
      if(mode === 'ctr') return taskCtrKeys(r).forEach(k => push(k, r));
      if(mode === 'floor') return taskFloorKeys(r).forEach(k => push(k, r));
      const who = [pick(r,T.m1), pick(r,T.m2)].filter(Boolean);
      if(who.length) who.forEach(p => push(p, r));
      else push('بدون مسئول', r);
    });
    /* دستهٔ «پیمانکاران» در نمای افراد: هر پیمانکاری که فعالیتی (اجرایی یا دیگر) به نامش
       ثبت شده، یا در موانع فعالیت‌ها گیر اوست — حتی اگر مسئول فعالیت نباشد */
    const ctrForced = new Set();
    if(mode === 'person'){
      const has = (c, r) => (people.get(c) || []).indexOf(r) !== -1;
      /* فقط فعالیت‌های اجرایی و دیگر فعالیت‌هایی که طرفشان پیمانکار است؛ اسناد دفتر فنی
         (صورت وضعیت، قرارداد، …) فقط وقتی زیر پیمانکار می‌آیند که در گردش خودش باشند */
      list.forEach(r => (r.__adm ? [] : taskCtrKeys(r)).forEach(c => {
        if(!c || c === TK_NO_CTR) return;
        if([pick(r,T.m1), pick(r,T.m2)].some(n => n && nameKey(n) === nameKey(c))) return;
        if(!has(c, r)){ push(c, r); ctrForced.add(c); }
      }));
      try{ tbCache.items.forEach(lst => lst.forEach(it => {
        if(!it || !it.ctr || !it.open) return;
        const tr = taskById(it.task); if(!tr || list.indexOf(tr) === -1) return;
        let c = it.ctr; try{ c = ctrCanonLoose(c) || c; }catch(e){}
        if(!has(c, tr)){ push(c, tr); ctrForced.add(c); }
      })); }catch(e){}
    }
    let sp;
    if(mode === 'person'){
      sp = taskPeopleSplit(people, ctrForced);
      /* کاشی «طبقه»: همان فعالیت‌ها به تفکیک طبقه */
      const fm = new Map();
      list.forEach(r => taskFloorKeys(r).forEach(k => { if(!fm.has(k)) fm.set(k, []); fm.get(k).push(r); }));
      const ord = taskFloorOrder(), fn = Array.from(fm.keys()).sort((a, b2) => ord(a) - ord(b2));
      if(fn.length){
        if(!sp.levels || !sp.levels.length) sp.levels = [{k:'in', t:'همه', names: sp.names}];
        sp.levels.push({k:'flr', t:'طبقه', names: fn, map: fm, md: 'floor'});
      }
    }
    else{
      const names = Array.from(people.keys());
      if(mode === 'ctr'){
        names.sort((a, b2) => (a === TK_NO_CTR) - (b2 === TK_NO_CTR) || people.get(b2).length - people.get(a).length || a.localeCompare(b2, 'fa'));
      }else{
        const ord = taskFloorOrder();
        names.sort((a, b2) => ord(a) - ord(b2));
      }
      sp = {names, inNames: names, outNames: [], headAt: () => ''};
    }
    const pNames = sp.names;

    const bar = document.getElementById('taskJumpBar');
    if(bar){
      let j = 0;
      void j;
      bar.innerHTML = (sp.levels && sp.levels.length > 1)
        ? sp.levels.map(L => '<button type="button" class="mini" data-jumpt="tkl-open-' + L.k + '">' + esc(L.t) + ' <u>' + toFa(L.names.length) + '</u></button>').join('')
        : pNames.map((n,i) => '<button type="button" class="mini" data-jumpt="taskP'+i+'">'+esc(n)+'</button>').join('');
    }

    taskPaint(box, taskStats(list) + (pNames.length ? '' : '<div class="empty">موردی نیست.</div>')
      + (mode === 'person' ? tkLevelsHtml(sp, people, personBlock, 'open') : pNames.map((p,i) => sp.headAt(i) + personBlock(p, i)).join('')));
    if(window.updateJumpActive) setTimeout(window.updateJumpActive, 60);
    return;

    function personBlock(p, i, M, md){
      const items = (M || people).get(p);
      const mode = md || mode0;
      let done = 0, late = 0, soon = 0;
      const today0 = faToDate(todayShamsi());
      const soonT = today0 ? new Date(today0.getTime() + 3 * 86400000) : null;
      items.forEach(r => {
        const c = taskStatus(r).cls;
        if(c === 'done') done++;
        else{ const d = faToDate(faDateOf(pick(r,T.due) || '')); if(d && today0 && d < today0) late++; else if(d && soonT && d <= soonT) soon++; }
      });
      const open = items.length - done;
      const pp = items.length ? Math.round(done / items.length * 100) : 0;
      /* سربرگ «بار کاری» برای نفرات و پیمانکاران: تعداد باز، نوار دیر/نزدیک موعد/در جریان/انجام و وضعیت */
      if(mode === 'person' || mode === 'ctr'){
        const run = Math.max(0, open - late - soon);
        const st = !open ? ['ok', 'همه انجام شد'] : (late >= 3 || open >= 10) ? ['bad', 'زیر بار'] : (!late && open <= 3) ? ['ok', 'ظرفیت دارد'] : null;
        const seg = (n, c) => n ? '<i class="' + c + '" style="flex:' + n + '"></i>' : '';
        return '<div class="eng foldable tkp tkw2" id="taskP'+i+'" style="--k:'+Math.min(i,10)+'">'
          + '<button type="button" class="eng-head">'
          +   '<span class="tkw-top">' + avatarHtml(p)
          +     '<span class="tkw-nm"><span class="tkw-n1">' + (mode === 'ctr' ? '<b class="tk-gname">' + esc(p) + '</b>' : '<span class="tkp-id">' + personName(p) + '</span>') + '</span>'
          +       '<span class="tkw-lg">'
          +         (late ? '<span class="l"><i></i>' + toFa(late) + ' دیرکرد</span>' : '')
          +         (soon ? '<span class="s"><i></i>' + toFa(soon) + ' نزدیک موعد</span>' : '')
          +         (run ? '<span class="r"><i></i>' + toFa(run) + ' در جریان</span>' : '')
          +         (done ? '<span class="d"><i></i>' + toFa(done) + ' انجام</span>' : '')
          +         (st ? '<em class="' + st[0] + '">' + st[1] + '</em>' : '')
          +       '</span></span>'
          +     '<span class="tkw-cnt"><b>' + toFa(open) + '</b>باز</span>'
          +     '<span class="eng-ar">▾</span></span>'
          +   '<span class="tkw-bar" title="' + toFa(pp) + '٪ انجام شده">' + seg(late, 'l') + seg(soon, 's') + seg(run, 'r') + seg(done, 'd') + (items.length ? '' : '<i class="r" style="flex:1;opacity:.2"></i>') + '</span>'
          + '</button>'
          + tkLazyBody(() => personOpenDoneHtml(items)) + '</div>';
      }
      return '<div class="eng foldable tkp" id="taskP'+i+'" style="--k:'+Math.min(i,10)+'">'
        + '<button type="button" class="eng-head">'
        +   (mode === 'floor' ? TK_FLR_IC + (flrKeyOfLabel(p) ? '<b class="tk-gname flr-link" data-flr="' + esc(flrKeyOfLabel(p)) + '" role="link" title="کارت طبقه">' + esc(p) + '</b>' : '<b class="tk-gname">' + esc(p) + '</b>')
             : mode === 'ctr' ? avatarHtml(p) + '<b class="tk-gname">' + esc(p) + '</b>'
             : avatarHtml(p) + '<span class="tkp-id">' + personName(p) + (p !== 'بدون مسئول' ? pdChipHtml(p) : '') + '</span>')
        + '<span class="meta tkp-meta">'
        +   '<span class="tkp-n"><b>' + toFa(open) + '</b>باز</span>'
        +   (late ? '<span class="tkp-n bad"><b>' + toFa(late) + '</b>دیرکرد</span>' : '')
        +   '<span class="tkp-n ok"><b>' + toFa(done) + '</b>انجام</span>'
        +   '<span class="eng-prog" title="' + toFa(pp) + '٪ انجام شده"><i style="width:' + pp + '%"></i></span>'
        + '</span>'
        + '<span class="eng-ar">▾</span></button>'
        + tkLazyBody(() => personOpenDoneHtml(items)) + '</div>';
    }
  }
  /* ====== بدنهٔ تنبل لیست فعالیت ======
     کارت‌های هر نفر/پیمانکار/طبقه فقط وقتی پنجره‌اش باز می‌شود ساخته می‌شوند. جست‌وجو، پرش به مورد و بازگشت
     پنجره‌های باز، بدنه را بی‌درنگ می‌سازند. */
  var TK_LAZY = new Map(); var tkLazySeq = 0;
  /* نمای «فهرستی» یا «کارتی» همان لحظهٔ ساخت فهرست ثبت می‌شود؛ بدنه‌ای که بعداً (با باز شدن)
     ساخته می‌شود، باید همان نما را داشته باشد — وگرنه در نمای فهرستی کارت‌های کامل می‌آمد */
  function tkLazyBody(fn){ const k = 'lz' + (++tkLazySeq); TK_LAZY.set(k, {fn, list: !!tfrScope}); return '<div class="eng-body" data-lz="' + k + '"></div>'; }
  function tkLazyFill(el){
    if(!el) return;
    const list = el.matches && el.matches('[data-lz]') ? [el] : Array.from(el.querySelectorAll('[data-lz]'));
    list.forEach(b => {
      const k = b.dataset.lz, it = TK_LAZY.get(k);
      b.removeAttribute('data-lz'); TK_LAZY.delete(k);
      if(!it) return;
      const keep = tfrScope;
      tfrScope = !!it.list;
      try{ uiPaint(b, it.fn(), TASK_PNT); }catch(e){}
      finally{ tfrScope = keep; }
    });
  }
  window.tkLazyFill = tkLazyFill;
  (function(){
    const tv = document.getElementById('taskView'); if(!tv) return;
    /* هر پنجره‌ای که باز شد (با کلیک، پرش یا بازگرداندن حالت)، بدنه‌اش ساخته می‌شود */
    new MutationObserver(ms => { ms.forEach(m => { const t = m.target; if(t.classList && t.classList.contains('open') && t.classList.contains('eng')){ const b = t.querySelector(':scope > [data-lz]'); if(b) tkLazyFill(b); } }); })
      .observe(tv, {subtree: true, attributes: true, attributeFilter: ['class']});
  })();


