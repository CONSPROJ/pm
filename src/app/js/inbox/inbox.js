  /* ====== کارتابل: سربرگ خلاصه و کاشی‌ها ====== */
  const KT_I = {
    mine:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7l2.5 2.5L11 5M4 17l2.5 2.5L11 15M14 7h6M14 17h6"/></svg>',
    rep:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l5 5v13a1 1 0 01-1 1H6a1 1 0 01-1-1V4a1 1 0 011-1z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
    deck:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="3.5" width="12" height="15" rx="2"/><path d="M3.5 7v11.5a2 2 0 002 2H15"/></svg>',
    bolt:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2.5L4.5 13.5H12l-1 8 8.5-11H12z"/></svg>',
    site:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20.5h18M5 20.5V9l7-5 7 5v11.5"/><path d="M9.5 20.5v-6h5v6"/></svg>',
    cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14h2M14 14h2M8 17.5h2"/></svg>',
    chart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
    ctr:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 18.5h19"/><path d="M5 18.5V14a7 7 0 0114 0v4.5"/><path d="M10 7.5V5.5h4v2M12 7v4"/></svg>',
    open:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5"/></svg>'
  };
  /* کارهای کارتابل یک نفر (همان شمارشی که خانه و کارتابل هر دو نشان می‌دهند) */
  function kartWorkOf(name, tasks, adm){
    const myTasks = tasks.filter(r =>
      nameKey(pick(r,T.m1)) === nameKey(name) || nameKey(pick(r,T.m2)) === nameKey(name));
    /* کارتابل: مورد اداری فقط تا وقتی اینجاست که توپ در زمین همین شخص
       است — مسئول بررسی داخلیِ هنوز تأییدنکرده، یا مسئول پیگیری. وقتی
       سند در بررسی داخلی دیگران است، از کارتابل مسئولش بیرون می‌رود و با
       برگشتنش دوباره می‌آید. بند صورتجلسه برای مسئول پیگیری هم می‌آید. */
    const admTasks = (typeof adminAsTasks === 'function' ? adminAsTasks(adm) : [])
      .filter(r => {
        const k = nameKey(name);
        const isMine = nameKey(pick(r,T.m1)) === k || (r.__admKind === 'minute' && mnHas(r.__admRow, k));
        if(!isMine) return false;
        if(r.__rv || r.__admKind === 'minute') return true;
        const ar = r.__admRow;
        if(ar){
          const st = String(pick(ar,AD.review) || '');
          if((st === 'بررسی داخلی' || st === 'رد داخلی') && String(pick(ar,AD.rvWho) || '').trim()) return false;
        }
        return true;
      });
    return myTasks.concat(admTasks);
  }
  function kartItemHtml(r, wIds, dleft){
    const id = String(pick(r,T.id) || r.__admId || '');
    const crit = wIds.has(id), st = taskStatus(r);
    const due = dleft == null ? 'بی‌موعد' : dleft < 0 ? faDur(-dleft) + ' گذشته' : dleft === 0 ? 'موعد امروز' : faDur(dleft) + ' مانده';
    let g = ''; try{ g = taskGroupOf(r) || ''; }catch(e){}
    return '<button type="button" class="kt-it' + (crit ? ' crit' : '') + (dleft != null && dleft < 0 ? ' late' : dleft != null && dleft <= 7 ? ' soon' : '') + '"'
      + ' data-ktkind="' + esc(r.__admKind || 'task') + '" data-ktid="' + esc(id) + '">'
      + '<span class="kt3-ic k-' + esc(r.__admKind || 'task') + '">' + ((typeof KIND_ICON !== 'undefined' && KIND_ICON[r.__admKind]) || (typeof SEC_ICON !== 'undefined' && SEC_ICON.chore) || '') + '</span>'
      + '<span class="kt-t"><b>' + esc(pick(r,T.title) || 'بدون عنوان') + '</b>'
      +   (function(){ const kd = (r.__admKind && KIND_LABEL[r.__admKind]) || g || 'اجرایی'; /* دسته یک بار */
            return '<small><em class="kd">' + esc(kd) + '</em>' + esc(st.label) + (g && g !== kd ? ' · ' + esc(g) : '') + '</small>'; })() + '</span>'
      + '<span class="kt3-r"><span class="kt-due">' + due + '</span>' + (crit ? '<i class="kt3-cr">بحرانی</i>' : '') + '</span></button>';
  }
  function kartHtml(name, day, p){
    const m = profileState.kMine || {all:0, open:0, warn:0, done:0, soon:0, late:0, top:[]};
    const pct = m.all ? Math.round(m.done / m.all * 100) : 0;
    const myRows = day.rows.filter(r => pick(r,F.engineer) === name);
    const today = todayShamsi();
    const isToday = dayKey(profileState.date) === dayKey(today);
    const lvMinePend = leaveMine().filter(o => o.st === 'pending').length;
    const lvWait = leaveWaiting().length;
    const onLeave = leaveOnDay(today, name);
    const fineN = (wrkFineApprover() && (wrkPending || []).filter(isFineAny).length) || 0;
    const hr = new Date().getHours();
    void hr;
    const stat = (n, l, cls, go) => '<button type="button" class="kt2-s' + (cls && n ? ' ' + cls : '') + '" data-ktgo="' + go + '"><b>' + toFa(n) + '</b><u>' + l + '</u></button>';
    /* صندوق امروز: هر چیزی که همین حالا اقدام می‌خواهد، یک ردیف باریک */
    const IN = [];
    const inRow = (cls, ic, t, act, go) => IN.push('<button type="button" class="kt2-r ' + cls + '" data-ktgo="' + go + '"><span class="kt2-ri">' + ic + '</span><span class="kt2-rt">' + t + '</span><span class="kt2-ra">' + act + '</span></button>');
    const isRep = myRows.length || ktIsReporter(name);
    if(fineN) inRow('bad', TD_I.warn, toFa(fineN) + ' جریمه منتظر تأیید شما', 'بررسی', 'fine');
    if(lvWait) inRow('bad', LV_I.plane, toFa(lvWait) + ' مرخصی منتظر تأیید شما', 'بررسی', 'leave');
    if(isRep && !myRows.length && isToday) inRow('warn', KT_I.rep, 'گزارش امروز هنوز ثبت نشده', 'ثبت', 'rep');
    if(lvMinePend) inRow('mut', LV_I.clock, toFa(lvMinePend) + ' درخواست مرخصی شما در انتظار', 'دیدن', 'leave');
    if(onLeave) inRow('vio', LV_I.sun, 'امروز در مرخصی هستید', '', 'leave');
    if(isRep && myRows.length) inRow('ok', KT_I.rep, 'گزارش ' + (isToday ? 'امروز' : toFa(profileState.date)) + ' ثبت شد · ' + toFa(myRows.length) + ' ردیف', '', 'rep');
    const wIds = profileState.warnIds || new Set();
    const now0 = new Date(); now0.setHours(0,0,0,0);
    const top = (m.top || []).map(r => { const d = taskDue(r); return kartItemHtml(r, wIds, d ? Math.round((d - now0) / 86400000) : null); }).join('');
    const pj = profileState.kProj;
    const line = m.late ? toFa(m.late) + ' کار از موعد گذشته' + (m.warn ? ' و ' + toFa(m.warn) + ' مورد بحرانی' : '') + ' دارید'
      : m.warn ? toFa(m.warn) + ' مورد بحرانی منتظر شماست'
      : m.soon ? toFa(m.soon) + ' موعد تا هفتهٔ آینده دارید'
      : m.open ? toFa(m.open) + ' کار باز دارید؛ همه در زمان'
      : 'کار بازی ندارید';
    const urgent = fineN || lvWait || (isRep && !myRows.length && isToday);
    const cta = urgent ? '' : (m.open ? '<button type="button" class="kt2-cta" data-ktgo="mine">کارهای من' + KT_I.open + '</button>' : '');
    let h = '<section class="kt2">'
      + '<div class="kt2-h">'
      +   '<div class="kt2-hi"><small>' + esc(taskDate(today) || toFa(today)) + '</small><b>' + line + '</b></div>'
      +   cta
      + '</div>'
      + '<div class="kt2-st">'
      +   stat(m.open, 'باز', '', 'mine') + stat(m.warn, 'بحرانی', 'bad', 'mine') + stat(m.soon, 'تا ۷ روز', 'warn', 'mine') + stat(m.late, 'گذشته', 'bad', 'mine')
      +   '<span class="kt2-pc" style="--p:' + pct + '"><i></i><u>' + toFa(pct) + '٪ انجام</u></span>'
      + '</div>'
      + ((IN.length || top) ? '<div class="kt2-in">' + IN.join('')
          + (top ? '<div class="kt2-th"><b>اولویت‌های امروز</b><button type="button" class="kt-all" data-ktgo="mine">همه ›</button></div>' + top : '') + '</div>'
        : '<div class="kt2-ok">' + HM_I.ok + 'همه‌چیز مرتب است</div>')
      + (pj ? '<div class="kt-proj">' + KT_I.site + '<span>امروز در پروژه</span>'
          + '<button type="button" data-pfq="rep"><b>' + toFa(pj.eng) + '</b> گزارش‌دهنده</button>'
          + '<button type="button" data-pfq="rep"><b>' + toFa(pj.men) + '</b> نفر</button>'
          + '<button type="button" data-pfq="tasks"><b>' + toFa(pj.open) + '</b> فعالیت باز</button></div>' : '')
      + '</section>';
    /* کاشی‌ها در چند گروه. بخش‌های مدیریتی همان‌هایی‌اند که بلوک
       مدیریتی با شرط‌های قبلی ساخته (p.subs)؛ اینجا فقط مرتب می‌شوند. */
    const M = new Map((p.subs || []).map(x => [x[0], x]));
    const pick2 = keys => keys.map(k => M.get(k)).filter(Boolean);
    const ctrOk = can('rep.hr');
    const repsOk = !!p.mgrReps;
    const G = [];
    G.push(['#me', 'کارهای من'],
      ['mine', 'کارهای من', m.open, KT_I.mine, m.warn ? toFa(m.warn) + ' مورد بحرانی' : 'فهرست و تقویم کارها', m.warn ? 'bad' : 'sky'],
      ['rep', 'ثبت‌های روزانهٔ من', myRows.length, KT_I.rep, 'آنچه هر روز ثبت کرده‌اید', 'ok'],
      ['leave', 'مرخصی', lvWait, LV_I.plane, lvWait ? 'در انتظار تأیید شما' : 'درخواست و پیگیری', 'vio']);
    if(!M.has('deck')) G.push(['mydeck', 'کارت‌های من', 0, KT_I.deck, 'مرور کارت‌به‌کارت', 'ink', 'mydeck']);
    const prj = (repsOk ? [['reps', 'گزارش‌های پروژه', 0, KT_I.chart, 'خلاصهٔ روز، هفته و ماه', 'sky']] : [])
      .concat(pick2(['crit', 'news']))
      .concat(ctrOk ? [['ctr', 'پیمانکاران', 0, KT_I.ctr, 'جست‌وجو و پروندهٔ هر پیمانکار', 'warn']] : [])
      .concat(pick2(['deck']));
    if(prj.length) G.push(['#prj', 'پروژه و پیمانکاران'], ...prj);
    const com = pick2(['gen', 'cal', 'rem', 'bc']);
    if(com.length) G.push(['#com', 'ابلاغ و ارتباط'], ...com);
    const crew = pick2(['fine']);
    if(crew.length) G.push(['#crew', 'کارگری'], ...crew);
    /* هر بخش مدیریتی دیگری که بعداً اضافه شود، گم نمی‌شود */
    const used = new Set(G.map(x => x[0]));
    (p.subs || []).forEach(x => { if(!used.has(x[0])) G.push(x); });
    h += pf3NavHtml('kart', G);
    h += '<div class="pf3-pane" data-pf3p="mine">' + (p.mine || '') + '</div>'
      + '<div class="pf3-pane" data-pf3p="rep">' + (p.rep || '') + '</div>'
      + '<div class="pf3-pane" data-pf3p="leave">' + leavePaneHtml() + '</div>'
      + (repsOk ? '<div class="pf3-pane" data-pf3p="reps"><div class="ktr" id="ktRep"></div></div>' : '')
      + (ctrOk ? '<div class="pf3-pane" data-pf3p="ctr"><div class="ktc" id="ktCtr"></div></div>' : '')
      + (p.mgrPanes || '');
    ktRepState.day = day;
    return h;
  }
  document.addEventListener('click', e => {
    const g = e.target.closest && e.target.closest('[data-ktgo]');
    if(g){
      const body = document.getElementById('profileBody');
      if(g.dataset.ktgo === 'leave' && leaveWaiting().length && g.classList.contains('bad')){ lvState.view = 'wait'; leaveRepaint(); }
      pf3Show(body, g.dataset.ktgo);
      const nav = body && body.querySelector(':scope > .pf3-nav');
      const pane = body && body.querySelector(':scope > .pf3-pane.on');
      if(pane) pane.scrollIntoView({behavior:'smooth', block:'start'});
      else if(nav) nav.scrollIntoView({behavior:'smooth', block:'start'});
      return;
    }
    const kf = e.target.closest && e.target.closest('[data-ktf]');
    if(kf){ const box = kf.closest('.kt-sec'); kf.parentElement.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === kf)); const gs = box && box.querySelector('.kt-gs'); if(gs) gs.dataset.f = kf.dataset.ktf; return; }
    const it = e.target.closest && e.target.closest('[data-ktid]');
    if(it && it.closest('#profileBody')){
      /* همین‌جا کارت فعالیت باز می‌شود (با گزینهٔ «رفتن به مورد» داخل کارت)؛ بستن کارت = بازگشت به کارهای من */
      let ok = false; try{ ok = window.deckOpenAt && window.deckOpenAt(it.dataset.ktkind || 'task', it.dataset.ktid); }catch(err){}
      if(ok){ document.documentElement.classList.add('deck-over-pf'); return; }
      document.getElementById('profileModal').hidden = true;
      gotoAdminItem(it.dataset.ktkind || 'task', it.dataset.ktid);
    }
  });

  /* ====== کارتابل: گزارش‌های پروژه (خلاصه + باز کردن کامل) ====== */
  const ktRepState = {mode:'day', day:null, busy:0, dayOff:0};
  const ktMen = r => num(pick(r,F.ostad)) + num(pick(r,F.shagerd));
  const ktCtrName = c => { try{ return ctrCanon(canonicalName(c)) || c; }catch(e){ return c; } };
  function ktTopBars(list, max, click){
    const top = list.slice(0, max), mx = Math.max(1, ...top.map(x => x[1]));
    return '<div class="ktr-bars">' + top.map(([n, v, sub]) =>
      '<' + (click ? 'button type="button" data-ktctr="' + esc(n) + '"' : 'div') + ' class="ktr-bar">'
      + '<span class="ktr-bn"><b>' + esc(n) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span>'
      + '<span class="ktr-bt"><i style="width:' + Math.max(4, Math.round(v / mx * 100)) + '%"></i></span>'
      + '<span class="ktr-bv">' + toFa(v) + '</span></' + (click ? 'button' : 'div') + '>').join('') + '</div>';
  }
  async function ktRepLoad(mode){
    const today = todayShamsi();
    if(mode === 'day' || mode === 'hr'){
      const d = normDate(faAddDays(toFa(today), ktRepState.dayOff || 0)) || today;
      const b = await fetchBundle(d);
      const pd = prevDay(d);
      const rows = await withBalanceRows((b.day && b.day.rows) || [], [d]);
      let prev = [];
      try{ prev = await withBalanceRows(b.prevRows || [], [pd]); }catch(e){}
      return {date: d, dates: [d], rows, issues: (b.day && b.day.issues) || [], prev, prevDates: [pd]};
    }
    const n = mode === 'week' ? 7 : 30;
    const R = await fetchRange(today, mode);
    const cur = {dates: R.dates, rows: await withBalanceRows(R.rows, R.dates), issues: R.issues};
    let prev = [], prevDates = [];
    try{ const P = await fetchRange(normDate(faAddDays(toFa(today), -n)), mode); prevDates = P.dates; prev = await withBalanceRows(P.rows, P.dates); }catch(e){}
    return Object.assign(cur, {prev, prevDates});
  }
  function ktAgg(rows){
    const byDay = new Map(), ctr = new Map(), zones = new Map();
    let men = 0, am = 0;
    rows.forEach(r => {
      const m = ktMen(r); if(!m) return;
      men += m;
      const k = dayKey(pick(r,F.date) || ''); byDay.set(k, (byDay.get(k) || 0) + m);
      if(isAmani(pick(r,F.contractor))){
        am += m;
        const z = String(pick(r,F.zone) || '').trim() || 'محل ثبت نشده';
        zones.set(z, (zones.get(z) || 0) + m);
      }else{
        const c = String(pick(r,F.contractor) || '').trim(); if(!c) return;
        const nm = ktCtrName(c);
        const x = ctr.get(nm) || {n: nm, v: 0, sk: new Set()}; x.v += m;
        const sk = String(pick(r,F.skill) || '').trim(); if(sk) x.sk.add(sk);
        ctr.set(nm, x);
      }
    });
    const days = Array.from(byDay.values()).filter(v => v > 0).length || 1;
    return {men, am, pe: men - am, days, byDay, ctr, zones, avg: v => Math.round(v / days)};
  }
  async function ktRepPaint(){
    const box = document.getElementById('ktRep');
    if(!box) return;
    const mode = ktRepState.mode;
    const SEG = [['day','روزانه'],['week','هفتگی'],['month','ماهانه'],['hr','نیروی انسانی']];
    const seg = '<div class="ktr-seg" role="tablist">' + SEG.map(([k, t]) => '<button type="button" class="' + (mode === k ? 'on' : '') + '" data-ktrep="' + k + '">' + t + '</button>').join('') + '</div>';
    const go = {day:'daily|day', week:'daily|week', month:'daily|month', hr:'hr|day'}[mode];
    /* دکمهٔ گزارش کامل بالا و همیشه در دسترس */
    const openBtn = '';
    const topBtn = '<button type="button" class="ktr-open top" data-mg-go="' + go + '">' + KT_I.open + '<span>گزارش کامل ' + SEG.find(x => x[0] === mode)[1] + '</span><i>›</i></button>';
    box.innerHTML = seg + topBtn + '<div class="ktr-load"><i></i><i></i><i></i></div>';
    const tk = ++ktRepState.busy;
    let D = null;
    try{ D = await ktRepLoad(mode); }catch(e){ D = null; }
    if(tk !== ktRepState.busy || ktRepState.mode !== mode || !document.getElementById('ktRep')) return;
    if(!D){ box.innerHTML = seg + topBtn + '<div class="pf2-empty"><b>دریافت گزارش ممکن نشد</b><small>اتصال را بررسی کنید.</small></div>'; return; }
    const day1 = mode === 'day' || mode === 'hr';
    const cap = day1
      ? '<div class="ktr-cap ktr-dnav"><button type="button" data-ktday="-1" aria-label="روز قبل">' + PF_I.prev + '</button>'
        + '<span>' + ((ktRepState.dayOff || 0) === 0 ? 'امروز، ' : '') + esc(taskDate(D.date) || toFa(D.date)) + '</span>'
        + '<button type="button" data-ktday="1" aria-label="روز بعد"' + ((ktRepState.dayOff || 0) >= 0 ? ' disabled' : '') + '>' + PF_I.next + '</button></div>'
      : '<div class="ktr-cap">' + (mode === 'week' ? 'هفت روز منتهی به امروز، در مقایسه با هفتهٔ قبل' : 'سی روز منتهی به امروز، در مقایسه با سی روز قبل') + '</div>';
    const A = ktAgg(D.rows), P = ktAgg(D.prev || []);
    const hasPrev = (D.prev || []).length > 0;
    if(!D.rows.length){
      box.innerHTML = seg + topBtn + cap + '<div class="pf2-empty">' + KT_I.chart + '<b>' + (day1 ? 'برای این روز هنوز گزارشی ثبت نشده است' : 'در این بازه گزارشی ثبت نشده است') + '</b>'
        + (day1 ? '<small>با دکمه‌های کنار تاریخ، روز قبل را ببینید.</small>' : '') + '</div>' + openBtn;
      return;
    }
    const dlt = (a, b) => { if(!hasPrev) return ''; const d = a - b; return d ? '<em class="' + (d > 0 ? 'up' : 'dn') + '">' + (d > 0 ? '+' : '−') + toFa(Math.abs(d)) + '</em>' : '<em>بی‌تغییر</em>'; };
    const engs = new Set(D.rows.filter(r => !isBalRow(r)).map(r => nameKey(pick(r,F.engineer))).filter(Boolean)).size;
    const issList = typeof dedupeIssues === 'function' ? dedupeIssues(D.issues || []) : (D.issues || []);
    const k = (v, l, cls, d) => '<div class="ktr-k' + (cls ? ' ' + cls : '') + '"><b>' + toFa(v) + '</b><u>' + l + '</u>' + (d || '') + '</div>';
    let h = seg + topBtn + cap;
    if(mode === 'hr'){
      const list = Array.from(A.ctr.values()).sort((a, b) => b.v - a.v).map(x => [x.n, x.v, Array.from(x.sk).slice(0, 2).join('، ')]);
      h += '<div class="ktr-ks">' + k(list.length, 'پیمانکار فعال') + k(A.men, 'نفر در کارگاه', '', dlt(A.men, P.men)) + k(A.am, 'امانی', 'am', dlt(A.am, P.am)) + k(A.pe, 'پیمانی', 'pe', dlt(A.pe, P.pe)) + '</div>'
        + '<div class="mg3-h">نفرات هر پیمانکار<span class="n">برای دیدن پرونده بزنید</span></div>' + ktTopBars(list, 14, true);
      box.innerHTML = h + openBtn;
      return;
    }
    const avgM = A.avg(A.men), avgA = A.avg(A.am), avgP = A.avg(A.pe);
    const pAvgM = P.avg(P.men), pAvgA = P.avg(P.am), pAvgP = P.avg(P.pe);
    h += '<div class="ktr-ks">'
      + k(avgM, day1 ? 'نفر در کارگاه' : 'میانگین نفر در روز', '', dlt(avgM, pAvgM))
      + k(engs, 'گزارش‌دهنده') + k(D.rows.filter(r => !isBalRow(r)).length, 'ردیف فعالیت')
      + k(issList.length, 'مانع', issList.length ? 'bad' : '') + '</div>';
    /* امانی و پیمانی، هرکدام با جزئیات خودش */
    const zl = Array.from(A.zones.entries()).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const cl = Array.from(A.ctr.values()).sort((a, b) => b.v - a.v);
    const mini = (arr, max, clk) => arr.length ? '<div class="ktr-ml">' + arr.slice(0, max).map(([n, v, s]) =>
        '<' + (clk ? 'button type="button" data-ktctr="' + esc(n) + '"' : 'div') + ' class="ktr-mr"><span><b>' + esc(n) + '</b>' + (s ? '<small>' + esc(s) + '</small>' : '') + '</span><i>' + toFa(A.avg(v)) + '</i></' + (clk ? 'button' : 'div') + '>').join('')
        + (arr.length > max ? '<div class="ktr-more">و ' + toFa(arr.length - max) + ' مورد دیگر</div>' : '') + '</div>' : '<div class="ktr-none">ثبت نشده</div>';
    h += '<div class="ktr-two">'
      + '<div class="ktr-box am"><div class="ktr-bh"><span><u>نیروی امانی</u><b>' + toFa(avgA) + ' <small>نفر</small></b></span>' + dlt(avgA, pAvgA) + '</div>'
      +   mini(zl.map(([z, v]) => [z, v]), 3, false) + '</div>'
      + '<div class="ktr-box pe"><div class="ktr-bh"><span><u>نیروی پیمانی</u><b>' + toFa(avgP) + ' <small>نفر</small></b></span>' + dlt(avgP, pAvgP) + '</div>'
      +   mini(cl.map(x => [x.n, x.v, '']), 3, can('rep.hr')) + '</div>'
      + '</div>';
    if(!day1 && D.dates && D.dates.length > 1){
      const vals = D.dates.map(d => A.byDay.get(dayKey(d)) || 0), mx = Math.max(1, ...vals);
      h += '<div class="mg3-h">نفرات روزانه</div><div class="ktr-spark" dir="ltr">' + D.dates.map((d, i) =>
        '<i class="' + (vals[i] ? '' : 'z') + '" style="height:' + Math.max(4, Math.round(vals[i] / mx * 100)) + '%" title="' + esc(toFa(d)) + ': ' + toFa(vals[i]) + ' نفر"></i>').join('') + '</div>';
    }
    /* تغییرات عمده نسبت به دورهٔ قبل */
    h += '<div class="mg3-h">تغییرات عمده<span class="n">' + (day1 ? 'نسبت به روز قبل' : 'نسبت به دورهٔ قبل') + '</span></div>';
    if(!hasPrev) h += '<div class="ktr-none">برای ' + (day1 ? 'روز قبل' : 'دورهٔ قبل') + ' گزارشی نیست که مقایسه شود.</div>';
    else{
      const ent = new Map();
      const put = (n, v, w) => { const x = ent.get(n) || {n, a: 0, b: 0}; x[w] = v; ent.set(n, x); };
      put('نیروی امانی', avgA, 'a'); put('نیروی امانی', pAvgA, 'b');
      A.ctr.forEach(x => put(x.n, A.avg(x.v), 'a')); P.ctr.forEach(x => put(x.n, P.avg(x.v), 'b'));
      const ch = Array.from(ent.values()).map(x => Object.assign(x, {d: x.a - x.b}))
        .filter(x => x.d && (!x.a || !x.b || Math.abs(x.d) >= Math.max(2, Math.round(x.b * 0.2))))
        .sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, 3);
      const tot = avgM - pAvgM;
      h += '<div class="ktr-head ' + (tot > 0 ? 'up' : tot < 0 ? 'dn' : '') + '">' + (tot ? 'کل نفرات ' + toFa(Math.abs(tot)) + ' نفر ' + (tot > 0 ? 'بیشتر' : 'کمتر') + ' (' + toFa(pAvgM) + ' ← ' + toFa(avgM) + ')' : 'کل نفرات بی‌تغییر ماند (' + toFa(avgM) + ' نفر)') + '</div>';
      h += ch.length ? '<div class="ktr-chg">' + ch.map(x => '<div class="ktr-c ' + (x.d > 0 ? 'up' : 'dn') + '"><span class="ktr-ca">' + (x.d > 0 ? '▲' : '▼') + '</span>'
          + '<span class="ktr-cn"><b>' + esc(x.n) + '</b><small>' + (!x.b ? 'تازه به کارگاه آمد' : !x.a ? 'دیگر در گزارش نیست' : toFa(x.b) + ' ← ' + toFa(x.a) + ' نفر') + '</small></span>'
          + '<i>' + (x.d > 0 ? '+' : '−') + toFa(Math.abs(x.d)) + '</i></div>').join('') + '</div>'
        : '<div class="ktr-none">تغییر قابل توجهی در نفرات نبود.</div>';
    }
    /* خلاصهٔ موانع */
    h += '<div class="mg3-h">خلاصهٔ موانع<span class="n">' + toFa(issList.length) + ' مورد</span></div>';
    if(!issList.length) h += '<div class="ktr-none ok">مانعی ثبت نشده است.</div>';
    else{
      const byW = new Map();
      issList.forEach(r => { const w = String(pick(r,I.who) || '').trim() || 'بدون پیمانکار'; byW.set(w, (byW.get(w) || 0) + 1); });
      h += '<div class="ktr-ic">' + Array.from(byW.entries()).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([w, n]) => '<span>' + esc(w) + '<i>' + toFa(n) + '</i></span>').join('') + '</div>'
        + '<div class="ktr-iss">' + issList.slice(0, 2).map(r => '<div class="ktr-is"><b>' + esc(pick(r,I.text) || '—') + '</b><small>'
          + [pick(r,I.zone), pick(r,I.who), day1 ? '' : toFa(pick(r,F.date) || '')].filter(Boolean).map(esc).join(' · ') + '</small></div>').join('')
        + (issList.length > 2 ? '<div class="ktr-more">و ' + toFa(issList.length - 2) + ' مانع دیگر در گزارش کامل</div>' : '') + '</div>';
    }
    box.innerHTML = h + openBtn;
  }

  /* ====== کارتابل: پیمانکاران ====== */
  const ktCtrState = {q:''};
  function ktCtrPaint(){
    const box = document.getElementById('ktCtr');
    if(!box) return;
    if(!box.querySelector('#ktCtrQ')){
      box.innerHTML = '<label class="mx-q ktc-q">' + DC_I.search + '<input type="search" id="ktCtrQ" placeholder="جست‌وجوی نام، تخصص یا نماینده…" autocomplete="off" value="' + esc(ktCtrState.q) + '"></label>'
        + '<div class="ktc-ks" id="ktCtrKs"></div><div class="ktc-list" id="ktCtrList"></div>';
    }
    let ents = []; try{ ents = ctdEntities(); }catch(e){}
    const today = new Map();
    ((ktRepState.day || {}).rows || []).forEach(r => { const c = String(pick(r,F.contractor) || '').trim(); if(!c) return; const k = normName(ktCtrName(c)); today.set(k, (today.get(k) || 0) + ktMen(r)); });
    const q = String(ktCtrState.q || '').trim(), qe = toEn(q);
    const list = ents.filter(e => {
      if(!q) return true;
      const c = ctrContactOf(e.canon) || {};
      const hay = [e.canon, c.c || '', Array.from((e.skills || new Map()).keys()).join(' '), (e.members || []).join(' '), (c.p || []).join(' ')].join(' ');
      return hay.indexOf(q) !== -1 || toEn(hay).indexOf(qe) !== -1 || normName(hay).indexOf(normName(q)) !== -1;
    }).sort((a, b) => ((today.get(b.k) || 0) - (today.get(a.k) || 0)) || ((b.n + b.docs) - (a.n + a.docs)));
    const act = ents.filter(e => today.get(e.k)).length, withDocs = ents.filter(e => e.docs).length;
    const ks = document.getElementById('ktCtrKs');
    if(ks) ks.innerHTML = '<span><b>' + toFa(ents.length) + '</b> پیمانکار</span><span class="ok"><b>' + toFa(act) + '</b> فعال در گزارش ' + esc(toFa(profileState.date)) + '</span><span><b>' + toFa(withDocs) + '</b> با سند</span>';
    const L = document.getElementById('ktCtrList');
    if(!L) return;
    L.innerHTML = list.length ? list.slice(0, 80).map(e => {
      const t = today.get(e.k) || 0, c = ctrContactOf(e.canon);
      const sk = Array.from((e.skills || new Map()).entries()).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0]);
      return '<button type="button" class="ktc-it' + (t ? ' on' : '') + '" data-ktctr="' + esc(e.canon) + '">'
        + '<span class="ktc-av">' + esc(initialsOf(e.canon)) + (t ? '<i></i>' : '') + '</span>'
        + '<span class="ktc-tx"><b>' + esc(e.canon) + '</b>'
        +   '<span class="ktc-sk">' + (sk.length ? sk.map(x => '<em>' + esc(x) + '</em>').join('') : (e.docs ? '<em>طرف قرارداد</em>' : '')) + '</span>'
        +   '<small>' + [t ? '<span class="ok">امروز ' + toFa(t) + ' نفر</span>' : '<span>امروز در گزارش نیست</span>',
                         e.n ? toFa(e.n) + ' ردیف گزارش' : '', e.docs ? toFa(e.docs) + ' سند' : '', c ? 'تماس ثبت شده' : ''].filter(Boolean).join('<i>·</i>') + '</small></span>'
        + '<span class="ktc-ar">' + PF_I.next + '</span></button>';
    }).join('') + (list.length > 80 ? '<div class="ktc-more">' + toFa(list.length - 80) + ' پیمانکار دیگر — جست‌وجو را دقیق‌تر کنید</div>' : '')
      : '<div class="pf2-empty"><b>پیمانکاری با این نام پیدا نشد</b></div>';
  }
  document.addEventListener('click', e => {
    const t = e.target;
    if(!t.closest) return;
    const r = t.closest('[data-ktrep]'); if(r){ ktRepState.mode = r.dataset.ktrep; ktRepPaint(); return; }
    const kd = t.closest('[data-ktday]'); if(kd){ if(kd.disabled) return; ktRepState.dayOff = Math.min(0, (ktRepState.dayOff || 0) + parseInt(kd.dataset.ktday, 10)); ktRepPaint(); return; }
    const c = t.closest('[data-ktctr]'); if(c){ e.stopPropagation(); openContractorProfile(c.dataset.ktctr); return; }
    const u = t.closest('[data-ktup]');
    if(u){ const n = document.querySelector('#profileBody > .pf3-nav[data-pf3="person"]'); if(n) n.scrollIntoView({behavior:'smooth', block:'start'}); }
  }, true);
  document.addEventListener('input', e => {
    if(!e.target || e.target.id !== 'ktCtrQ') return;
    ktCtrState.q = e.target.value;
    clearTimeout(ktCtrPaint.__t); ktCtrPaint.__t = setTimeout(ktCtrPaint, 150);
  });

