  /* ====== سطح‌های لیست فعالیت: کاشی بالای فهرست + پنجرهٔ تاشوی هر سطح ======
     با لمس کاشی همان پنجره باز می‌شود (و بقیه بسته)؛ وضعیت باز بودن روی همین دستگاه می‌ماند. */
  const TKL_IC = {
    flr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M5 9h14M5 15h14M10 21v-3h4v3"/></svg>',
    in: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.2A4.5 4.5 0 0 1 21 18.5"/></svg>',
    emp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="11" height="18" rx="1.5"/><path d="M15 9h4.5a.5.5 0 0 1 .5.5V21"/><path d="M7.5 7h4M7.5 11h4M7.5 15h4M3 21h18"/></svg>',
    cons: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19l5-14 4 9 3-5 4 10"/><path d="M3 19h18"/></svg>',
    ctr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16a8 8 0 0 1 16 0"/><path d="M10 8.3V5.5h4v2.8"/><path d="M2.5 16h19v2.5h-19z"/></svg>'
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
    const meK = nameKey(activeUserName());
    let seeMgr = false; try{ seeMgr = canAny('task.seeMgr'); }catch(e){}
    const hideMgr = p => { if(seeMgr || p === 'بدون مسئول' || nameKey(p) === meK) return false;
      try{ return !isAdminName(p) && canUser(p, 'home.mgr'); }catch(e){ return false; } };
    const inNames  = Array.from(people.keys()).filter(p => !isOut(p) && !hideMgr(p)).sort(byRank);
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

  /* ====== طبقهٔ فعالیت، جدا از محل کارکرد ======
     ستون «طبقه» (کلیدها با ویرگول: B4، GF، 5، 3,4,5 یا ALL) اگر پر باشد ملاک است؛
     وگرنه طبقه مثل گزارش روزانه از روی «محل کارکرد» تشخیص داده می‌شود.
     طبقه و محل هیچ‌وقت در یک متن ترکیب نمی‌شوند. */
  const floorLabel = k => (BUILDING.find(f => f.key === k) || {}).label || ('طبقهٔ ' + toFa(k));
  const floorCode = k => (/^\d+$/.test(k) || /^B\d+$/.test(k) || k === 'GF') ? k : floorLabel(k);
  /* متن آزاد → کلیدهای طبقه؛ null یعنی نامعتبر */
  function taskFloorParse(v){
    const s = txNorm(v);
    if(!s) return [];
    if(/^all$|چند|همه|کل/i.test(s)) return ['ALL'];
    const L = BUILDING.slice().reverse().map(f => f.key);
    const out = [];
    for(const p of s.split(/\s*[,،/|+]\s*|\s+و\s+/).filter(Boolean)){
      const rg = p.match(/^(.+?)\s*(?:تا|الی|to|~)\s*(.+)$/i) || p.match(/^(\d{1,2})\s*-\s*(\d{1,2})$/);
      if(rg){
        const a = txFloorKey(rg[1]), b = txFloorKey(rg[2]);
        let i = L.indexOf(a), j = L.indexOf(b);
        if(i === -1 || j === -1) return null;
        if(i > j){ const t = i; i = j; j = t; }
        out.push(...L.slice(i, j + 1));
        continue;
      }
      const k = txFloorKey(p);
      if(k === null) return null;
      if(k === '*') return ['ALL'];
      if(k) out.push(k);
    }
    return Array.from(new Set(out));
  }
  const taskFloorRaw = r => String(pick(r,T.floor) || '').trim();
  function taskFloorKeysOf(r){
    const ex = taskFloorRaw(r);
    if(ex){
      const ks = ex.split(/[,،]/).map(x => x.trim()).filter(Boolean);
      if(ks.indexOf('ALL') !== -1) return FACADE_KEYS.slice();
      const ok = ks.filter(k => BUILDING.some(f => f.key === k));
      if(ok.length) return ok;
    }
    return floorKeysOf(pick(r,T.pos));
  }
  function taskFloorText(r){
    const ks = taskFloorKeysOf(r);
    if(!ks.length) return '';
    if(ks.length > 3) return 'چند طبقه';
    return ks.map(floorLabel).join('، ');
  }
  /* برای اکسل: کد کوتاه، مثل محل‌های گزارش روزانه */
  function taskFloorCell(r){
    const ks = taskFloorKeysOf(r);
    if(!ks.length) return '';
    if(ks.length >= FACADE_KEYS.length) return 'کل ساختمان';
    return ks.map(floorCode).join('، ');
  }
  /* محل کارکرد برای نمایش؛ اگر فقط همان طبقه را تکرار می‌کند، نشان داده نمی‌شود */
  function taskPlaceText(r){
    const ps = String(pick(r,T.pos) || '').trim();
    if(!ps) return '';
    const ks = taskFloorKeysOf(r);
    const k = txKey(ps);
    if(ks.length === 1 && (k === txKey(ks[0]) || k === txKey(floorLabel(ks[0])) || k === txKey('طبقه ' + ks[0]))) return '';
    return ps;
  }
  const FLR_PIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6.5-5.6-6.5-11A6.5 6.5 0 0118.5 10c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>';
  const FLR_BLD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M5 9h14M5 15h14"/></svg>';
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
    try{ const ks = floorKeysOf(z) || []; if(ks.length === 1) return ' data-flr="' + esc(ks[0]) + '" role="link" title="پروندهٔ طبقه"'; }catch(e){}
    return '';
  }

  /* ====== پروندهٔ طبقه ======
     در دسته‌بندی «طبقه» نام هر طبقه مثل نام افراد قابل لمس است و پروندهٔ
     همان طبقه را باز می‌کند: نیروی کار روزانه / هفتگی / ماهانه از گزارش
     روزانه با نمودار، محل‌های کارکرد، پیمانکاران، موانع، مشکلات
     گزارش‌شده و فعالیت‌ها. */
  let flrList = [];
  const flrS = {k:'', per:'day'};
  const flrCache = new Map();         // «پایان|روزها» ← ردیف‌های گزارش
  const flrKeyOf = r => { const ks = taskFloorKeysOf(r); return !ks.length ? [] : ks.length > 3 ? ['ALL'] : ks; };
  const flrName = k => k === 'ALL' ? 'کل ساختمان / چند طبقه' : floorLabel(k);
  const flrLate = r => { try{ const d = normDate(pick(r,T.due)); return !!d && taskStatus(r).cls !== 'done' && faToDate(d) < faToDate(todayShamsi()); }catch(e){ return false; } };
  const flrOpenBlk = r => {
    if(r.__adm) return [];
    const id = String(pick(r,T.id) || '');
    const all = (typeof tbOf === 'function') ? tbOf(id) : [];
    if(all.length) return all.filter(x => x.open).map(x => ({kind:x.kind, text:x.text, r}));
    const t = taskBlockText(r);
    return t ? [{kind:(blockersOf(r)[0] || ''), text:t, r}] : [];
  };
  /* پایان دورهٔ پروندهٔ طبقه: آخرین روزی که گزارش دارد (تا امروز)، نه تاریخِ انتخاب‌شده در صفحهٔ گزارش */
  const flrEnd = () => (typeof flrS !== 'undefined' && flrS.end) || todayShamsi();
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
  const FLR_PER = {day:['روزانه', 1], week:['هفتگی', 7], month:['ماهانه', 30]};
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
    try{ hot = n === 1 && bundleCache.key === (BACKEND === 'supabase' ? 'sb:' : 'gs:') + endFa && !!bundleCache.data; }catch(e){}
    if(hot || (n === 1 && BACKEND !== 'supabase')){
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
  /* آمار نیروی یک طبقه در یک دوره */
  function flrMenStats(D, k, n){
    const cur = new Set(D.dates.slice(-n).map(dayKey)), prev = new Set(D.dates.slice(0, D.dates.length - n).map(dayKey));
    const byDay = new Map(), ctr = new Map(), zones = new Map();
    let tot = 0, prevTot = 0, am = 0;
    (D.rows || []).forEach(r => {
      const m = ktMen(r); if(!m) return;
      const z = String(pick(r,F.zone) || '').trim();
      const ks = flrRowKeys(z); if(ks.indexOf(k) === -1) return;
      const share = m / ks.length, dk = flrDayOf(r) || dayKey(flrEnd());
      if(D.mapped || cur.has(dk)){
        tot += share;
        byDay.set(dk, (byDay.get(dk) || 0) + share);
        const c = ktCtrName(String(pick(r,F.contractor) || '').trim() || 'نامشخص');
        if(isAmani(c)) am += share;
        const y = ctr.get(c) || {men:0, zones:new Set(), acts:new Set()};
        y.men += share; if(z) y.zones.add(z);
        const a = String(pick(r,F.activity) || '').trim(); if(a) y.acts.add(a);
        ctr.set(c, y);
        const zk = z || '—', sub = String(pick(r,F.sub) || '').trim();
        const zz = zones.get(zk) || {men:0, subs:new Set(), ctr:new Set(), acts:new Map()};
        zz.men += share; if(sub) zz.subs.add(sub); zz.ctr.add(c);
        if(a){ const ak = a + '¦' + c; const o = zz.acts.get(ak) || {a, c, sub, men: 0, d: dk}; o.men += share; if(dk > o.d) o.d = dk; zz.acts.set(ak, o); }
        zones.set(zk, zz);
      }else if(prev.has(dk)) prevTot += share;
    });
    const days = D.mapped ? 1 : n;
    const issues = (D.issues || []).filter(r => (D.mapped || cur.has(flrDayOf(r))) && flrRowKeys(pick(r,I.zone)).indexOf(k) !== -1);
    return {tot, prevTot, am, days, avg: tot / days, prevAvg: prevTot / days, byDay, ctr, zones, issues, dates: D.dates.slice(-n)};
  }
  /* نمودار ستونی نیرو در روزهای دوره، از چپ به راست، با خط میانگین */
  function flrTrendSvg(S){
    const ds = S.dates, vals = ds.map(d => Math.round(S.byDay.get(dayKey(d)) || 0));
    const mx = Math.max(1, ...vals), W = 640, H = 150, pad = 22, bw = (W - pad * 2) / ds.length;
    const y = v => H - 22 - (v / mx) * (H - 44);
    const avg = vals.filter(v => v).length ? vals.reduce((a, b) => a + b, 0) / Math.max(1, vals.filter(v => v).length) : 0;
    const bars = vals.map((v, i) => {
      const x = pad + i * bw, w = Math.max(2, bw - 2), h = Math.max(v ? 3 : 0, H - 22 - y(v));
      const lab = (ds.length <= 7 || i === 0 || i === ds.length - 1 || i % 5 === 0) ? '<text x="' + (x + w / 2).toFixed(1) + '" y="' + (H - 6) + '" class="flr-ax">' + esc(toFa(String(ds[i]).slice(5))) + '</text>' : '';
      return '<g class="flr-b"><rect class="flr-hit" x="' + x.toFixed(1) + '" y="0" width="' + bw.toFixed(1) + '" height="' + (H - 18) + '"/>'
        + (v ? '<rect class="flr-bar-r" x="' + x.toFixed(1) + '" y="' + (H - 22 - h).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="' + Math.min(4, w / 2).toFixed(1) + '"/>' : '')
        + (ds.length <= 7 && v ? '<text x="' + (x + w / 2).toFixed(1) + '" y="' + (H - 26 - h).toFixed(1) + '" class="flr-vl">' + toFa(v) + '</text>' : '')
        + lab + '<title>' + esc(toFa(ds[i])) + ': ' + toFa(v) + ' نفر</title></g>';
    }).join('');
    const ay = y(avg);
    return '<svg class="flr-svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="نیروی کار روزانه در این طبقه">'
      + '<line class="flr-base" x1="' + pad + '" x2="' + (W - pad) + '" y1="' + (H - 22) + '" y2="' + (H - 22) + '"/>'
      + bars
      + (avg && ds.length > 1 ? '<line class="flr-avg" x1="' + pad + '" x2="' + (W - pad) + '" y1="' + ay.toFixed(1) + '" y2="' + ay.toFixed(1) + '"/>' : '')
      + '</svg>';
  }
  /* میله‌های افقی برای پیمانکاران و محل‌ها */
  const flrHBar = (v, mx) => '<span class="flr-hb"><i style="width:' + Math.max(3, Math.round(v / Math.max(1, mx) * 100)) + '%"></i></span>';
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
  function flrModal(){
    let m = document.getElementById('flrModal');
    if(m) return m;
    m = document.createElement('div'); m.id = 'flrModal'; m.className = 'modal-bg flr-bg'; m.hidden = true;
    m.innerHTML = '<div class="modal flr-sh" role="dialog" aria-modal="true"></div>';
    document.body.appendChild(m);
    m.addEventListener('click', e => {
      if(e.target === m || e.target.closest('[data-flrclose]')){ m.hidden = true; return; }
      const mo = e.target.closest('[data-flrmore]');
      if(mo){ const sc = mo.closest('.flr-sec'); if(sc){ sc.classList.add('all'); } return; }
      const tb = e.target.closest('[data-flrtab]');
      if(tb){ flrS.tab = tb.dataset.flrtab; flrPaint(); return; }
      const pr = e.target.closest('[data-flrper]');
      if(pr){ flrS.per = pr.dataset.flrper; flrPaint(); return; }
      const t = e.target.closest('[data-flrtask]');
      if(t){ m.hidden = true; try{ gotoAdminItem('task', t.dataset.flrtask); }catch(err){} return; }
      const pq = e.target.closest('[data-flrpg]');
      if(pq){ m.hidden = true; try{ window.spGoSkill && window.spGoSkill(pq.dataset.flrpg, flrS.k); }catch(err){} return; }
      const xw = e.target.closest('[data-flrx]');
      if(xw){ const w = xw.closest('.flr-xw'), L = w && w.querySelector(':scope > .flr-xl'); if(L){ L.hidden = !L.hidden; w.classList.toggle('open', !L.hidden); } return; }
      const c = e.target.closest('[data-flrctr]');
      if(c){ m.hidden = true; try{ openContractorProfile(c.dataset.flrctr); }catch(err){} }
    });
    return m;
  }
  /* همهٔ اسناد طراحی، حتی اگر دفتر فنی هنوز باز نشده باشد */
  async function dsRowsAll(){
    const a = (adminAll || []).filter(z => z.kind === 'design').map(z => z.row);
    if(a.length) return a;
    try{ const b = await fetchBundle(todayShamsi()); return (b && b.admin && b.admin.designs) || []; }catch(e){ return []; }
  }
  /* شناسنامهٔ یک طبقه یا محل (واحد، لابی…) */
  window.spfOpen = (fk, loc) => {
    if(!flrList || !flrList.length){ try{ flrList = (tasksAll || []).slice(); }catch(e){} }
    if(flrS.k !== fk){ try{ spw.ed = ''; spw.ar = ''; }catch(e){} }
    flrS.tab = 'pf'; flrS.k = fk; flrS.loc = loc || '';
    flrModal().hidden = false; flrPaint();
  };
  async function openFloorSheet(k){
    if(!flrList || !flrList.length){ try{ flrList = (tasksAll || []).slice(); }catch(e){} }
    if(flrS.k !== k){ flrS.loc = ''; try{ spw.ed = ''; spw.ar = ''; }catch(e){} }
    flrS.k = k; if(k !== 'ALL') flrS.tab = 'pp';
    flrModal().hidden = false;
    flrPaint();
  }
  /* نمای کلی طبقه: الان چه کسانی در طبقه‌اند، توالی تخصص‌ها، نیروی ۳۰ روز، سیر عکس‌ها، موانع و ایرادها.
     همان قالب نمای کلی پیمانکار (کلاس‌های pp)، با داده‌های گزارش روزانه و لیست فعالیت همین طبقه */
  const FLP_DIM = [['prog', 'پیشرفت', '#2f7fa8'], ['crew', 'حضور نیرو', '#2f9a6a'], ['flow', 'روانی کار', '#7a5bb0'], ['qhse', 'ایرادها', '#e5484d']];
  async function flpData(k){
    const end = flrEnd(), endK = dayKey(end) || end, n = 30;
    let D = null; try{ D = await flrLoad(end, n); }catch(e){ D = {dates: [], rows: [], issues: []}; }
    const S = flrMenStats(D, k, n), x = flrStats(flrList).get(k) || {rows: [], done: 0, doing: 0, todo: 0, late: 0, blk: 0};
    const now = new Map(), photos = [];
    (D.rows || []).forEach(r => {
      const z = String(pick(r, F.zone) || '').trim(); if(flrRowKeys(z).indexOf(k) === -1) return;
      const dk = flrDayOf(r) || '';
      try{ attachList(pick(r, F.photos)).filter(a => ATT_KIND(a.ext) === 'img').forEach(a => photos.push({a, d: dk, c: ktCtrName(String(pick(r, F.contractor) || '').trim() || ''), act: String(pick(r, F.activity) || '').trim()})); }catch(e){}
      if(dk !== endK) return;
      const m = ktMen(r); const c = ktCtrName(String(pick(r, F.contractor) || '').trim() || 'نامشخص');
      const o = now.get(c) || {men: 0, acts: new Set(), subs: new Set()}; o.men += m / Math.max(1, flrRowKeys(z).length);
      const a = String(pick(r, F.activity) || '').trim(); if(a) o.acts.add(a); const sb = String(pick(r, F.sub) || '').trim(); if(sb) o.subs.add(sb);
      now.set(c, o);
    });
    photos.sort((a, b) => String(b.d).localeCompare(String(a.d)));
    let PG = []; try{ PG = window.pgFloorSkills ? window.pgFloorSkills(k).map(s => [s, Math.round(window.pgFloorPct(s, k) || 0)]) : []; }catch(e){ PG = []; }
    const days = (S.dates || []).map(d => dayKey(d) || d), byDay = days.map(d => ({d, n: Math.round(S.byDay.get(d) || 0)}));
    return {k, end, endK, S, x, now: Array.from(now.entries()).sort((a, b) => b[1].men - a[1].men), photos: photos.slice(0, 24), PG, byDay};
  }
  function flpScore(D){
    const S = {}, Y = {}, x = D.x;
    if(D.PG.length){ const p = Math.round(D.PG.reduce((a, q) => a + q[1], 0) / D.PG.length); S.prog = p; Y.prog = [['میانگین پیشرفت تخصص‌ها', toFa(p) + '٪'], ['تخصص‌ها', toFa(D.PG.length)]]; }
    else if(x.rows.length){ const p = Math.round(x.done / x.rows.length * 100); S.prog = p; Y.prog = [['فعالیت انجام‌شده', toFa(x.done) + ' از ' + toFa(x.rows.length)]]; }
    const work = D.byDay.filter(b => b.n > 0).length;
    if(D.byDay.length){ S.crew = Math.max(0, Math.min(100, Math.round(work / Math.max(1, D.byDay.length) * 100 / .85))); Y.crew = [['روزهای با نیرو در طبقه', toFa(work) + ' از ' + toFa(D.byDay.length)]]; }
    if(x.rows.length){ const pen = x.late * 8 + x.blk * 12; S.flow = Math.max(0, 100 - pen); Y.flow = [['فعالیت دیرکرددار', x.late ? '−' + toFa(x.late * 8) : '۰'], ['مانع باز', x.blk ? '−' + toFa(x.blk * 12) : '۰']]; }
    const ni = (D.S.issues || []).length; S.qhse = Math.max(0, 100 - ni * 10); Y.qhse = [['ایراد ثبت‌شده در ۳۰ روز', ni ? '−' + toFa(ni * 10) : '۰']];
    const v = Object.values(S); return {S, Y, all: v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null};
  }
  function flpHtml(D){
    const sc = flpScore(D), C = 2 * Math.PI * 34, dims = FLP_DIM.filter(x => sc.S[x[0]] != null), seg = dims.length ? C / dims.length : 0;
    const ring = '<svg viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="34" class="pp-rb"/>' + dims.map((x, i) => '<circle cx="42" cy="42" r="34" data-dm="' + x[0] + '" stroke="' + x[2] + '" stroke-dasharray="' + (sc.S[x[0]] / 100 * (seg - 3)).toFixed(1) + ' ' + C.toFixed(1) + '" stroke-dashoffset="' + (-i * seg).toFixed(1) + '"/>').join('') + '</svg>';
    const menNow = Math.round(D.now.reduce((a, q) => a + q[1].men, 0));
    const live = menNow ? '<span class="pp-live"><i></i>' + esc(toFa(D.end)) + ' · ' + toFa(menNow) + ' نفر · ' + toFa(D.now.length) + ' پیمانکار</span>' : '<span class="pp-live off">در آخرین گزارش (' + esc(toFa(D.end)) + ') کسی در این طبقه نبود</span>';
    const cov = D.photos[0] ? (function(){ try{ return wsImgFull(D.photos[0].a); }catch(e){ return ''; } })() : '';
    const sec = (k, t, sub, body) => '<section class="pp-sec" data-ppsec="' + k + '"><h4>' + t + (sub ? '<small>' + sub + '</small>' : '') + '</h4>' + body + '</section>';
    const SEC = [['now', 'الان در طبقه', D.now.length], ['seq', 'توالی کار'], ['crew', 'نیروی ۳۰ روز'], ['ph', 'سیر عکس‌ها', D.photos.length], ['iss', 'موانع و ایرادها', D.x.blk + (D.S.issues || []).length]];
    let h = '<div class="pp flp">';
    h += '<div class="pp-cv' + (cov ? '' : ' art') + '">' + (cov || '') + '<div class="pp-cvt">' + live + (cov ? '<small>عکس جلد: آخرین عکس این طبقه · ' + esc(toFa(D.photos[0].d)) + '</small>' : '') + '</div></div>';
    h += '<div class="pp-hs"><div class="pp-ring">' + ring + '<b>' + (sc.all == null ? '—' : toFa(sc.all)) + '</b></div><div class="pp-hsb"><div class="pp-hsh"><b>شاخص سلامت طبقه</b><small>۳۰ روز اخیر · برای دیدن دلیل، هر بُعد را بزنید</small></div><div class="pp-dims">'
      + dims.map(x => '<button type="button" data-ppdim="' + x[0] + '"><i style="background:' + x[2] + '"></i>' + x[1] + '<b>' + toFa(sc.S[x[0]]) + '</b></button>').join('') + '</div>'
      + dims.map(x => '<div class="pp-why" data-ppwhy="' + x[0] + '" hidden><h5>چرا «' + x[1] + '» ' + toFa(sc.S[x[0]]) + ' شد؟</h5>' + (sc.Y[x[0]] || []).map(y => '<div><span>' + esc(y[0]) + '</span><em class="' + (/^−/.test(y[1]) ? 'm' : '') + '">' + esc(y[1]) + '</em></div>').join('') + '</div>').join('') + '</div></div>';
    h += '<div class="pp-bd"><nav class="pp-nav">' + SEC.map((x, i) => '<button type="button" data-ppgo="' + x[0] + '"' + (i ? '' : ' class="on"') + '>' + x[1] + (x[2] ? '<u>' + toFa(x[2]) + '</u>' : '') + '</button>').join('') + '</nav><div class="pp-mn">';
    h += sec('now', 'الان در طبقه', 'از گزارش روزانهٔ ' + esc(toFa(D.end)), D.now.length ? '<div class="pp-ls flp-now">' + D.now.map(([c, o]) => '<div role="button" tabindex="0" data-flrctr="' + esc(c) + '"><span class="flp-nt"><b>' + esc(c) + '</b><small>' + esc([Array.from(o.acts).slice(0, 2).join('، '), Array.from(o.subs).slice(0, 2).join('، ')].filter(Boolean).join(' · ') || '—') + '</small></span><em>' + toFa(Math.round(o.men)) + ' نفر</em></div>').join('') + '</div>' : '<div class="pp-emp">در آخرین گزارش، نیرویی در این طبقه ثبت نشده.</div>');
    { const P = D.PG.slice().sort((a, b) => b[1] - a[1]);
      h += sec('seq', 'توالی کار در این طبقه', P.length ? 'تمام‌شده ← در جریان ← شروع‌نشده' : '', P.length ? '<div class="flp-seq">' + P.map(([s, v]) => '<button type="button" data-flrpg="' + esc(s) + '" class="' + (v >= 100 ? 'ok' : v > 0 ? 'on' : 'no') + '"><b>' + esc(s) + '</b><span><i style="width:' + Math.max(0, Math.min(100, v)) + '%"></i></span><small>' + (v >= 100 ? 'تمام شد' : v > 0 ? toFa(v) + '٪' : 'شروع نشده') + '</small></button>').join('<i class="flp-ar" aria-hidden="true">‹</i>') + '</div>'
        : (D.x.rows.length ? '<div class="pp-kp"><div><small>انجام‌شده</small><b>' + toFa(D.x.done) + '</b></div><div><small>در جریان</small><b>' + toFa(D.x.doing) + '</b></div><div><small>شروع‌نشده</small><b>' + toFa(D.x.todo) + '</b></div><div><small>دیرکرد</small><b class="' + (D.x.late ? 'al' : '') + '">' + toFa(D.x.late) + '</b></div></div>' : '<div class="pp-emp">برای این طبقه تخصص یا فعالیتی تعریف نشده.</div>')); }
    { const B = D.byDay, mx = Math.max(1, ...B.map(b => b.n)), W = 600, H = 110, st = B.length > 1 ? W / (B.length - 1) : W, avg = D.S.avg || 0;
      const pts = B.map((b, i) => (i * st).toFixed(1) + ',' + (H - 8 - b.n / mx * (H - 22)).toFixed(1)), ay = (H - 8 - avg / mx * (H - 22)).toFixed(1);
      const svg = B.length > 1 ? '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" class="pp-ch"><path class="ar" d="M0,' + H + ' L' + pts.join(' L') + ' L' + W + ',' + H + 'Z"/><path class="ln" d="M' + pts.join(' L') + '"/><path class="av" d="M0,' + ay + ' L' + W + ',' + ay + '"/></svg>' : '';
      h += sec('crew', 'نیروی انسانی در این طبقه', '۳۰ روز اخیر · خط‌چین = میانگین', svg ? '<div class="pp-box">' + svg + '</div><div class="pp-kp"><div><small>میانگین روزانه</small><b>' + toFa(Math.round(avg * 10) / 10) + ' نفر</b></div><div><small>روزهای با نیرو</small><b>' + toFa(B.filter(b => b.n).length) + ' از ' + toFa(B.length) + '</b></div><div><small>بیشترین</small><b>' + toFa(mx) + ' نفر</b></div><div><small>پیمانکاران دوره</small><b>' + toFa(D.S.ctr.size) + '</b></div></div>' : '<div class="pp-emp">گزارشی در این بازه نیست.</div>'); }
    h += sec('ph', 'سیر عکس‌ها', D.photos.length ? 'تازه‌ترین اول · از گزارش‌های روزانه' : '', D.photos.length ? '<div class="flp-ph" data-fvl="' + esc(D.photos.map(p => p.a.full).join('\n')) + '" data-fvtitle="' + esc(flrName(D.k)) + '">' + D.photos.map((p, i) => '<button type="button" data-fv="' + i + '">' + wsImgFull(p.a) + '<small>' + esc(toFa(p.d)) + (p.c ? ' · ' + esc(p.c) : '') + '</small></button>').join('') + '</div>' : '<div class="pp-emp">در ۳۰ روز اخیر عکسی برای این طبقه ثبت نشده.</div>');
    { const iss = (D.S.issues || []).slice(-8).reverse(), lateT = D.x.rows.filter(r => { try{ return flrLate(r); }catch(e){ return false; } }).slice(0, 6);
      h += sec('iss', 'موانع و ایرادها', '', (iss.length || lateT.length || D.x.blk) ? '<div class="pp-kp"><div><small>مانع باز</small><b class="' + (D.x.blk ? 'al' : '') + '">' + toFa(D.x.blk) + '</b></div><div><small>فعالیت دیرکرددار</small><b class="' + (D.x.late ? 'wr' : '') + '">' + toFa(D.x.late) + '</b></div><div><small>ایراد ۳۰ روز</small><b>' + toFa((D.S.issues || []).length) + '</b></div></div>'
        + (lateT.length ? '<div class="pp-ls">' + lateT.map(r => '<div class="pp-dc" role="button" tabindex="0" data-flrtask="' + esc(pick(r, T.id) || r.__admId || '') + '"><span>' + esc(pick(r, T.title) || 'فعالیت') + '</span><em class="wr">دیرکرد</em></div>').join('') + '</div>' : '')
        + (iss.length ? '<div class="pp-ls">' + iss.map(r => '<div><b>' + esc(String(pick(r, I.text) || 'ایراد').slice(0, 90)) + '</b><small>' + esc(toFa(flrDayOf(r) || '')) + '</small></div>').join('') + '</div>' : '')
        : '<div class="pp-emp">مانع، دیرکرد یا ایرادی برای این طبقه ثبت نشده. ✓</div>'); }
    h += '</div></div></div>';
    return h;
  }
  async function flrPaint(){
    const m = flrModal(), box = m.querySelector('.flr-sh'), k = flrS.k, per = flrS.per, n = FLR_PER[per][1];
    const x = flrStats(flrList).get(k) || {rows:[], done:0, doing:0, todo:0, late:0, blk:0};
    const nT = x.rows.length, pp = nT ? Math.round(x.done / nT * 100) : 0;
    const tab = flrS.tab === 'ds' ? 'ds' : flrS.tab === 'pf' && k !== 'ALL' ? 'pf' : flrS.tab === 'pp' && k !== 'ALL' ? 'pp' : 'rep';
    const seg = '<div class="flr-seg" role="tablist">' + Object.keys(FLR_PER).map(p => '<button type="button" data-flrper="' + p + '"' + (p === per ? ' class="on"' : '') + '>' + FLR_PER[p][0] + '</button>').join('') + '</div>';
    const headHtml = endTxt => '<div class="flr-hd"><span class="flr-ic">' + FLR_BLD + '</span><div><b>' + esc(flrName(k)) + '</b><small>'
      + (k !== 'ALL' ? '<em>' + esc(floorCode(k)) + '</em>' : '') + toFa(nT) + ' فعالیت' + (endTxt ? ' · گزارش تا ' + esc(toFa(endTxt)) : '') + '</small></div>'
      + '<button type="button" class="tx-x" data-flrclose="1" aria-label="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div>';
    const tabsHtml = nDs => '<div class="flr-tabs" role="tablist">'
      + (k !== 'ALL' ? '<button type="button" data-flrtab="pp"' + (tab === 'pp' ? ' class="on"' : '') + '>نمای کلی</button>' : '')
      + '<button type="button" data-flrtab="rep"' + (tab === 'rep' ? ' class="on"' : '') + '>گزارش طبقه</button>'
      + (k !== 'ALL' ? '<button type="button" data-flrtab="pf"' + (tab === 'pf' ? ' class="on"' : '') + '>نمای کلی</button>' : '')
      + '<button type="button" data-flrtab="ds"' + (tab === 'ds' ? ' class="on"' : '') + '>اسناد طراحی' + (nDs != null ? ' <i>' + toFa(nDs) + '</i>' : '') + '</button></div>';
    if(tab === 'pp'){
      box.innerHTML = headHtml(flrS.end || '') + tabsHtml(null) + '<div class="flr-body"><div class="pp flp pp-ld"><div class="pp-cv art"></div><div class="flr-load"><i></i><i></i><i></i></div></div></div>';
      const tk1 = (flrS.tk = (flrS.tk || 0) + 1);
      try{ if(!flrS.end) flrS.end = await flrLatestDay(); }catch(e){ flrS.end = todayShamsi(); }
      let PD = null; try{ PD = await flpData(k); }catch(e){ PD = null; }
      if(tk1 !== flrS.tk || m.hidden) return;
      const bd = box.querySelector('.flr-body'); if(bd) bd.innerHTML = PD ? flpHtml(PD) : '<p class="flr-empty">ساختن نمای کلی طبقه ممکن نشد؛ «گزارش طبقه» را ببینید.</p>';
      { const h = box.querySelector('.flr-hd'); if(h) h.outerHTML = headHtml(flrEnd()); }
      return;
    }
    /* شناسنامهٔ فضا: بی‌انتظار نشان داده می‌شود؛ حضورِ گزارش روزانه بعد از خواندن اضافه می‌شود */
    if(tab === 'pf'){
      box.innerHTML = headHtml(flrS.end || '') + tabsHtml(null) + '<div class="flr-body">' + spwHtml(k, flrS.loc || '') + '</div>';
      const tk0 = (flrS.tk = (flrS.tk || 0) + 1);
      if(!(spw.Dk === k && spw.D)){
        try{ if(!flrS.end) flrS.end = await flrLatestDay(); }catch(e){}
        await spwData(k);
        if(tk0 === flrS.tk && !m.hidden) spwRepaint();
      }
      return;
    }
    box.innerHTML = headHtml(flrS.end || '') + tabsHtml(null) + '<div class="flr-body">' + (tab === 'rep' ? seg : '') + '<div class="flr-load"><i></i><i></i><i></i></div></div>';
    const tk = (flrS.tk = (flrS.tk || 0) + 1);
    let D = null;
    const dsP = dsRowsAll().catch(() => []);
    try{ flrS.end = await flrLatestDay(); }catch(e){ flrS.end = todayShamsi(); }
    try{ D = await flrLoad(flrEnd(), n); }catch(e){ D = {dates: flrDates(flrEnd(), n * 2), rows: [], issues: []}; }
    const DSR = await dsP;
    if(tk !== flrS.tk || m.hidden) return;
    const nDs = DSR.filter(r => { try{ return dsFloorKeys(r).some(q => q === k || (k !== 'ALL' && q === 'ALL')); }catch(e){ return false; } }).length;
    { const h = box.querySelector('.flr-hd'); if(h) h.outerHTML = headHtml(flrEnd()); const t = box.querySelector('.flr-tabs'); if(t) t.outerHTML = tabsHtml(nDs); }
    const S = flrMenStats(D, k, n);
    const fa = v => { const r1 = Math.round(v * 10) / 10; return toFa(v >= 10 || Number.isInteger(r1) ? Math.round(v) : r1.toFixed(1)); };
    const delta = S.prevAvg ? Math.round((S.avg - S.prevAvg) / S.prevAvg * 100) : null;
    const kp = flrKp;
    const dTxt = delta == null ? '' : (delta === 0 ? 'بدون تغییر' : (delta > 0 ? '▲ ' : '▼ ') + toFa(Math.abs(delta)) + '٪ نسبت به دورهٔ قبل');
    /* پیمانکاران: نیرو از گزارش، فعالیت‌ها از لیست فعالیت */
    const ctr = new Map();
    S.ctr.forEach((v, c) => ctr.set(c, {men: v.men / S.days, zones: v.zones, acts: v.acts, n: 0}));
    x.rows.forEach(r => taskCtrKeys(r).forEach(c => { if(c === TK_NO_CTR) return; const y = ctr.get(c) || {men:0, zones:new Set(), acts:new Set(), n:0}; y.n++; ctr.set(c, y); }));
    const ctrs = Array.from(ctr.entries()).sort((a, b) => (b[1].men - a[1].men) || (b[1].n - a[1].n));
    const cMax = Math.max(1, ...ctrs.map(c => c[1].men));
    /* محل‌های کارکرد: از گزارش روزانه، و محل‌هایی که فقط در فعالیت‌ها آمده‌اند */
    const zones = new Map();
    /* نام پیمانکار، محل کارکرد نیست */
    const ctrK = new Set();
    const addK = c => { try{ const k = normName(c); if(k) ctrK.add(k); const k2 = normName(ctrCanon(c)); if(k2) ctrK.add(k2); }catch(e){} };
    ctr.forEach((v, c) => addK(c));
    try{ ctrContacts.forEach((c, k) => { if(k) ctrK.add(k); addK(c.name); }); }catch(e){}
    const isCtr = z => { if(!z || z === '—') return false; try{ const k = normName(z); return !!k && (ctrK.has(k) || ctrK.has(normName(ctrCanon(z)))); }catch(e){ return false; } };
    S.zones.forEach((v, z) => { if(isCtr(z)) return; zones.set(z, {men: v.men / S.days, subs: v.subs, ctr: v.ctr, acts: v.acts, n: 0}); });
    x.rows.forEach(r => { const p = String(pick(r,T.pos) || '').trim(); if(!p || isCtr(p)) return; const z = Array.from(zones.keys()).find(q => txKey(q) === txKey(p)) || p; const y = zones.get(z) || {men:0, subs:new Set(), ctr:new Set(), n:0}; y.n++; zones.set(z, y); });
    const zs = Array.from(zones.entries()).sort((a, b) => (b[1].men - a[1].men) || (b[1].n - a[1].n));
    const zMax = Math.max(1, ...zs.map(z => z[1].men));
    const blks = [].concat(...x.rows.map(flrOpenBlk));
    const ord = {todo:0, doing:1, done:2, none:0};
    const rows = x.rows.slice().sort((a, b) => (ord[taskStatus(a).cls] - ord[taskStatus(b).cls]) || (flrLate(b) - flrLate(a)));
    const sec = (t, cnt, body, cls) => '<section class="flr-sec' + (cls ? ' ' + cls : '') + '"><h4>' + t + (cnt != null ? '<small>' + toFa(cnt) + '</small>' : '') + '</h4>' + body + '</section>';
    /* خلاصه: از هر فهرست فقط چند تای اول؛ بقیه با «همه» */
    const cap = (arr, n, fn) => arr.slice(0, n).map(fn).join('')
      + (arr.length > n ? '<div class="flr-rest">' + arr.slice(n).map(fn).join('') + '</div><button type="button" class="flr-more" data-flrmore="1">همهٔ ' + toFa(arr.length) + ' مورد</button>' : '');
    const empty = t => '<p class="flr-empty">' + t + '</p>';
    const perWord = per === 'day' ? 'امروز' : 'میانگین روزانه';
    /* نقشه‌ها و اسناد طراحیِ همین طبقه (و اسنادِ کل ساختمان)؛ بالای پرونده چون پرکاربردترین است */
    const dzSec = (function(){
          let D0 = []; try{ D0 = DSR.filter(r => dsFloorKeys(r).some(q => q === k || (k !== 'ALL' && q === 'ALL'))); }catch(e){}
          if(!D0.length) return sec('نقشه‌ها و اسناد طراحی', 0, empty('سند طراحی‌ای برای این طبقه ثبت نشده.'));
          const ok = D0.filter(r => dsCls(r) === 'ok').length;
          const tx = {ok:'تأیید', ext:'نزد مشاور', info:'در بررسی', bad:'اصلاحی'};
          /* به ترتیب رشته، بعد شمارهٔ مدرک؛ هر سند با فایل‌های آخرین ویرایش (نمایش و دانلود) */
          const srt = D0.slice().sort((a, b) => String(pick(a,AD.dDisc) || '').localeCompare(String(pick(b,AD.dDisc) || ''), 'fa') || String(pick(a,AD.dNo) || '').localeCompare(String(pick(b,AD.dNo) || ''), 'en', {numeric: true}));
          return sec('نقشه‌ها و اسناد طراحی <span class="flr-sub">' + toFa(ok) + ' تأییدشده</span>', D0.length, '<div class="flr-dzs">' + cap(srt, tab === 'ds' ? 999 : 6, r => {
            const c = dsCls(r), hn = (function(){ try{ return dsHolderNow(r); }catch(e){ return null; } })();
            let fl = [], rv = pick(r,AD.dRev) || '0';
            try{ const revs = dsRevsOf(r); rv = revs[revs.length - 1].rev; for(let i = revs.length - 1; i >= 0 && !fl.length; i--) fl = attachList(dsRevFiles(r, revs, i)); }catch(e){}
            const fk = dsFloorKeys(r), whole = fk.indexOf('ALL') !== -1 && k !== 'ALL';
            return '<div class="flr-dzw"><button type="button" class="flr-it" data-ctpgo="design¦' + esc(pick(r,AD.id)) + '"><span class="flr-dz c-' + c + '"></span>'
              + '<span class="flr-tx"><b>' + esc(pick(r,AD.dTitle) || 'سند طراحی') + '</b><small>' + esc([pick(r,AD.dNo), pick(r,AD.dDisc), 'Rev ' + rv, tx[c], whole ? 'کل ساختمان' : '', hn && hn.days != null ? 'نزد ' + hn.txt + ' ' + toFa(hn.days) + ' روز' : ''].filter(Boolean).join(' · ')) + '</small></span><i>‹</i></button>'
              + (fl.length ? filePillsHtml(fl, {title: pick(r,AD.dTitle) || '', cls: 'flr-dzf'}) : '')
              + '</div>';
          }) + '</div>');
        })();;
    /* پیشرفت تخصص‌ها: همان عددهای «فضاها»؛ یک منبع برای طبقه، واحد، پیمانکار و فعالیت */
    let PGS = []; try{ PGS = k !== 'ALL' && window.pgFloorSkills ? window.pgFloorSkills(k).map(s => [s, window.pgFloorPct(s, k)]) : []; }catch(e){ PGS = []; }
    const pgP = PGS.length ? Math.round(PGS.reduce((a, q) => a + q[1], 0) / PGS.length) : 0;
    const pgSec = PGS.length ? sec('پیشرفت تخصص‌ها <span class="flr-sub">میانگین ' + toFa(pgP) + '٪</span>', PGS.length, '<div class="flr-rows">' + cap(PGS.sort((a, b) => b[1] - a[1]), 6, ([s, v]) =>
        '<button type="button" class="flr-r flr-sk" data-flrpg="' + esc(s) + '"><div class="flr-rt"><b>' + esc(s) + '</b><span>' + toFa(Math.round(v)) + '٪</span></div><div class="flr-bar"><i style="width:' + Math.max(0, Math.min(100, v)) + '%"></i></div></button>') + '</div>') : '';
    /* لیست فعالیت داخل کارت طبقه: زدن هر محل یا پیمانکار، فعالیت‌هایش همین‌جا باز می‌شود */
    const tkIt = r => { const st = taskStatus(r), pl = taskPlaceText(r), due = pick(r,T.due);
      return '<button type="button" class="flr-it" data-flrtask="' + esc(pick(r,T.id) || r.__admId || '') + '"><span class="st ' + st.cls + '"><span class="st-dot"></span></span>'
        + '<span class="flr-tx"><b>' + esc(pick(r,T.title) || 'بدون عنوان') + '</b><small>' + [st.label, pick(r,T.m1), pl ? 'محل: ' + pl : '', due ? 'موعد ' + taskDate(due) : ''].filter(Boolean).map(esc).join(' · ')
        + (flrLate(r) ? ' <em class="l">دیرکرد</em>' : '') + '</small></span><i>‹</i></button>'; };
    const repIt = (a, sub2) => '<div class="flr-it rep"><span class="flr-rd"></span><span class="flr-tx"><b>' + esc(a) + '</b>' + (sub2 ? '<small>' + esc(sub2) + '</small>' : '') + '</span></div>';
    const xBody = (tks, reps, extra) => '<div class="flr-xl" hidden>'
      + (tks.length ? '<div class="flr-xh">از لیست فعالیت <small>' + toFa(tks.length) + '</small></div>' + tks.map(tkIt).join('') : '')
      + (reps.length ? '<div class="flr-xh">از گزارش روزانه <small>' + toFa(reps.length) + '</small></div>' + reps.join('') : '')
      + (!tks.length && !reps.length ? '<p class="flr-empty">فعالیتی ثبت نشده است.</p>' : '') + (extra || '') + '</div>';
    const zTasks = z => rows.filter(r => { const p = String(pick(r,T.pos) || '').trim(); return p && txKey(p) === txKey(z); });
    const cTasks = c => rows.filter(r => { try{ return taskCtrKeys(r).some(q => q !== TK_NO_CTR && sameEntity(q, c)); }catch(e){ return false; } });
    const html =
      '<div class="flr-kps">'
      + kp(fa(S.avg), per === 'day' ? 'نفر نیرو' : 'نفر در روز', '', dTxt)
      + (PGS.length ? kp(toFa(pgP) + '٪', 'پیشرفت تخصص‌ها', 'ok', 'میانگین ' + toFa(PGS.length) + ' تخصص · ' + toFa(x.done) + ' از ' + toFa(nT) + ' فعالیت') : kp(toFa(pp) + '٪', 'پیشرفت', 'ok', toFa(x.done) + ' از ' + toFa(nT)))
      + kp(toFa(x.blk), 'مانع باز', x.blk ? 'bad' : '')
      + kp(toFa(x.late), 'دیرکرد', x.late ? 'warn' : '')
      + '</div>'

      + (per !== 'day'
          ? sec('نیروی کار روزانه <span class="flr-lg"><i class="b"></i>نفر در روز<i class="a"></i>میانگین</span>', null,
              (S.tot ? '<div class="flr-chart">' + flrTrendSvg(S) + '</div>' : empty('در این دوره گزارشی برای این طبقه ثبت نشده.')))
          : '')
      + pgSec
      + '<div class="flr-cols">'
      + sec('محل‌های کارکرد', zs.length, zs.length ? '<div class="flr-rows">' + cap(zs, 3, ([z, v]) =>
            '<div class="flr-xw"><button type="button" class="flr-r link" data-flrx="1"><div class="flr-rt"><b>' + esc(z) + '</b><span>' + (v.men ? fa(v.men) + ' نفر' : '') + (v.n ? (v.men ? ' · ' : '') + toFa(v.n) + ' فعالیت' : '') + '</span><i class="flr-xa">‹</i></div>'
            + (v.men ? flrHBar(v.men, zMax) : '')
            + ((v.subs && v.subs.size) || (v.ctr && v.ctr.size) ? '<small>' + [v.subs && v.subs.size ? Array.from(v.subs).slice(0, 4).join('، ') : '', v.ctr && v.ctr.size ? Array.from(v.ctr).slice(0, 3).join('، ') : ''].filter(Boolean).map(esc).join(' · ') + '</small>' : '')
            + '</button>' + xBody(zTasks(z), v.acts ? Array.from(v.acts.values()).sort((a2, b2) => b2.men - a2.men).map(o => repIt(o.a, [o.c, o.sub, toFa(Math.round(o.men)) + ' نفر‌روز'].filter(Boolean).join(' · '))) : []) + '</div>') + '</div>'
          : empty('محلی برای این طبقه ثبت نشده.'))
      + sec('پیمانکاران <span class="flr-sub">' + perWord + '</span>', ctrs.length, ctrs.length ? '<div class="flr-rows">' + cap(ctrs, 3, ([c, v]) =>
            '<div class="flr-xw"><button type="button" class="flr-r link" data-flrx="1"><div class="flr-rt">' + avatarHtml(c, '', true) + '<b>' + esc(c) + '</b><span>'
            + [v.men ? fa(v.men) + ' نفر' : '', v.n ? toFa(v.n) + ' فعالیت' : ''].filter(Boolean).join(' · ') + '</span><i class="flr-xa">‹</i></div>'
            + (v.men ? flrHBar(v.men, cMax) : '')
            + '</button>' + xBody(cTasks(c), v.acts ? Array.from(v.acts).map(a => repIt(a, v.zones && v.zones.size ? Array.from(v.zones).slice(0, 2).join('، ') : '')) : [],
                '<button type="button" class="flr-xp" data-flrctr="' + esc(c) + '">پروندهٔ ' + esc(c) + ' ‹</button>') + '</div>') + '</div>'
          : empty('پیمانکاری برای این طبقه ثبت نشده.'))
      + '</div>'
      + sec('موانع باز', blks.length, blks.length ? cap(blks, 3, b => '<button type="button" class="flr-it blk" data-flrtask="' + esc(pick(b.r,T.id) || '') + '">'
            + (b.kind ? '<span class="tb-k">' + (BLOCK_ICO[b.kind] || '') + esc(b.kind) + '</span>' : '')
            + '<span class="flr-tx"><b>' + esc(b.text) + '</b><small>' + esc(pick(b.r,T.title) || '') + '</small></span><i>‹</i></button>')
          : empty('مانع بازی در این طبقه نیست.'))
      + (S.issues.length ? sec('مشکلات گزارش روزانه', S.issues.length, cap(dedupeIssues(S.issues), 2, r =>
            '<div class="flr-it iss"><span class="flr-tx"><b>' + esc(pick(r,I.text) || '') + '</b><small>' + [pick(r,I.zone), pick(r,I.who), toFa(dayKey(pick(r,F.date) || ''))].filter(Boolean).map(esc).join(' · ') + '</small></span></div>')) : '')
      + sec('فعالیت‌ها <span class="flr-st"><u class="d">' + toFa(x.done) + ' انجام‌شده</u><u class="g">' + toFa(x.doing) + ' در حال اجرا</u><u>' + toFa(x.todo) + ' انجام‌نشده</u></span>', nT,
          (nT ? '<div class="flr-pg"><span class="flr-bar"><i style="width:' + pp + '%"></i></span><b>' + toFa(pp) + '٪</b></div>' : '')
          + (nT ? cap(rows, 4, r => { const st = taskStatus(r), pl = taskPlaceText(r), due = pick(r,T.due);
              return '<button type="button" class="flr-it" data-flrtask="' + esc(pick(r,T.id) || r.__admId || '') + '"><span class="st ' + st.cls + '"><span class="st-dot"></span></span>'
                + '<span class="flr-tx"><b>' + esc(pick(r,T.title) || 'بدون عنوان') + '</b><small>' + [pick(r,T.m1), pl ? 'محل: ' + pl : '', due ? 'موعد ' + taskDate(due) : ''].filter(Boolean).map(esc).join(' · ')
                + (flrLate(r) ? ' <em class="l">دیرکرد</em>' : '') + '</small></span>'
                + (r.__adm && r.__admRow ? admDlBtnHtml(r.__admKind, r.__admRow, 'flr-dl') : '') + '<i>‹</i></button>'; })
            : empty('فعالیتی در این طبقه نیست.')));

    box.querySelector('.flr-body').innerHTML = tab === 'ds' ? dzSec : seg + html;
  }
  /* لمس نام طبقه در سرگروه (مثل نام افراد): پرونده باز می‌شود، گروه باز و بسته نمی‌شود */
  document.addEventListener('click', e => {
    const c = e.target.closest && e.target.closest('[data-flr]');
    if(!c) return;
    e.preventDefault(); e.stopPropagation();
    openFloorSheet(c.dataset.flr);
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
  const TK_FLR_IC = '<span class="tk-gic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M5 9h14M5 15h14"/></svg></span>';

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
      flrList = list;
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

    if(mode === 'floor') flrList = list;
    box.innerHTML = taskStats(list) + (pNames.length ? '' : '<div class="empty">موردی نیست.</div>')
      + (mode === 'person' ? tkLevelsHtml(sp, people, personBlock, 'open') : pNames.map((p,i) => sp.headAt(i) + personBlock(p, i)).join(''));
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
        +   (mode === 'floor' ? TK_FLR_IC + (flrKeyOfLabel(p) ? '<b class="tk-gname flr-link" data-flr="' + esc(flrKeyOfLabel(p)) + '" role="link" title="پروندهٔ طبقه">' + esc(p) + '</b>' : '<b class="tk-gname">' + esc(p) + '</b>')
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
      try{ b.innerHTML = it.fn(); }catch(e){}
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


