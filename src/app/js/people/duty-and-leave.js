  /* ====== گزارش‌دهندگان موظف و رفع ایراد ======
     ادمین تعیین می‌کند چه کسانی هر روز باید گزارش بدهند، و برای روزی
     که کسی گزارش نداده (مرخصی، تعطیلی کارگاه، …) «رفع ایراد» می‌زند تا
     دیگر نقص گزارش حساب نشود. */
  const RPT_DAYS = 14;
  let rptSeen = null;           // Set «روز|نام» از گزارش‌های واقعی
  async function rptLoadSeen(days){
    const vars = [];
    days.forEach(d => { vars.push(d); const f2 = toFa(d); if(f2 !== d) vars.push(f2); const e2 = toEn(d); if(e2 !== d) vars.push(e2); });
    const q = 'activities?date_fa=in.(' + encodeURIComponent(vars.map(v => '"' + v + '"').join(',')) + ')&select=date_fa,engineer&limit=20000';
    const rows = await supaFetch(q).catch(() => []);
    const st = new Set();
    (rows || []).forEach(r => { if(r.engineer) st.add(dayKey(r.date_fa) + '|' + nameKey(r.engineer)); });
    return st;
  }
  function rptDays(){
    const out = []; let d = todayShamsi();
    for(let i = 0; i < RPT_DAYS + 6 && out.length < RPT_DAYS; i++){
      d = faMinusDay(d);
      if(!d) break;
      if(!isFridayFa(d)) out.push(d);
    }
    return out;
  }
  async function renderRptPanel(force){
    const box = document.getElementById('rptPanel');
    if(!box) return;
    const days = rptDays();
    if(!rptSeen || force) rptSeen = await rptLoadSeen(days);
    const cands = Array.from(new Set(listNames().concat(REQUIRED_REPORTERS))).filter(Boolean)
      .filter(n => !isContractorPerson(n))
      .sort((a2, b2) => (REQUIRED_REPORTERS.some(x => nameKey(x) === nameKey(b2)) - REQUIRED_REPORTERS.some(x => nameKey(x) === nameKey(a2)))
        || String(a2).localeCompare(String(b2), 'fa'));
    const isReq = n => REQUIRED_REPORTERS.some(x => nameKey(x) === nameKey(n));
    const cell = (d, w) => {
      const done = rptSeen.has(dayKey(d) + '|' + nameKey(w));
      const ex = rptExcused(d, w);
      const cls = done ? 'ok' : (ex ? 'ex' : 'miss');
      const t = done ? 'گزارش داده' : (ex ? 'رفع ایراد شده' : 'گزارش نداده');
      return '<button type="button" class="rpt-c ' + cls + '" data-rptx="' + esc(d + '|' + w) + '"' + (done ? ' disabled' : '')
        + ' title="' + esc(w + ' — ' + toFa(d) + ': ' + t + (done ? '' : ex ? ' (برای لغو بزنید)' : ' (برای رفع ایراد بزنید)')) + '">'
        + '<i>' + toFa(String(d).slice(-2)) + '</i></button>';
    };
    const req = REQUIRED_REPORTERS.slice();
    const missTot = req.reduce((t, w) => t + days.filter(d => !rptSeen.has(dayKey(d) + '|' + nameKey(w)) && !rptExcused(d, w)).length, 0);
    box.innerHTML = '<div class="rpt">'
      + '<div class="rpt-hd"><b>گزارش‌دهندگان موظف</b><small>این افراد هر روز (جز جمعه) باید گزارش بدهند. زیر نام هر نفر وظیفه‌ها و ساعت مهلتش را تعیین کنید؛ بعد از مهلت، یادآور می‌آید. یادآور گزارش کارگری فقط به خود شخص، مدیریت کارگری و ادمین می‌رسد.</small></div>'
      + '<div class="rpt-picks">' + cands.map(n =>
          '<button type="button" class="rpt-p' + (isReq(n) ? ' on' : '') + '" data-rptp="' + esc(n) + '">'
          + avatarHtml(n, '', true) + '<span>' + esc(n) + '</span><em>' + (isReq(n) ? '✓' : '+') + '</em></button>').join('') + '</div>'
      + '<div class="rpt-hd"><b>' + toFa(RPT_DAYS) + ' روز کاری اخیر</b>'
      +   '<small>' + (missTot ? toFa(missTot) + ' روزِ بدون گزارش؛ روی روز قرمز بزنید تا «رفع ایراد» شود.' : 'همه گزارش داده‌اند یا رفع ایراد شده‌اند ✓') + '</small></div>'
      + '<div class="rpt-leg"><span><i class="ok"></i>گزارش داده</span><span><i class="miss"></i>گزارش نداده</span><span><i class="ex"></i>رفع ایراد</span></div>'
      + (req.length ? req.map(w => {
          const miss = days.filter(d => !rptSeen.has(dayKey(d) + '|' + nameKey(w)) && !rptExcused(d, w)).length;
          const du = rptDuty(w), dk2 = esc(w);
          const tg = (k, on, label, time, tk) => '<span class="rpt-du' + (on ? ' on' : '') + '"><button type="button" data-rptdu="' + dk2 + '|' + k + '">' + (on ? '✓ ' : '+ ') + label + '</button>'
            + (time != null && on ? '<label>تا <input type="time" value="' + esc(toEn(time)) + '" data-rptdt="' + dk2 + '|' + tk + '"></label>' : '') + '</span>';
          return '<div class="rpt-row"><div class="rpt-who">' + avatarHtml(w, '', true) + '<b>' + esc(w) + '</b>'
            + (miss ? '<span class="rpt-n bad">' + toFa(miss) + ' روز</span>' : '<span class="rpt-n ok">کامل</span>') + '</div>'
            + '<div class="rpt-dus">' + tg('d', du.d, 'گزارش روزانه', du.dt, 'dt') + tg('c', du.c, 'گزارش کارگری', du.ct, 'ct')
            +   tg('o', du.o, 'اضافه‌کاری فردا') + tg('m', du.m, 'انتقال مصالح (اختیاری)') + '</div>'
            + '<div class="rpt-days">' + days.slice().reverse().map(d => cell(d, w)).join('') + '</div></div>';
        }).join('') : '<div class="empty">کسی انتخاب نشده است.</div>')
      + '</div>';
  }
  async function rptDutySet(w, patch){
    rptCfg.duty = rptCfg.duty || {};
    const k = nameKey(w); rptCfg.duty[k] = Object.assign({}, rptCfg.duty[k] || {}, patch);
    await rptCfgSave();
  }
  document.addEventListener('click', async e => {
    const du = e.target.closest && e.target.closest('#rptPanel [data-rptdu]');
    if(!du || !(canAny('rpt.config'))) return;
    const [w, k] = du.dataset.rptdu.split('|'), cur = rptDuty(w);
    try{ await rptDutySet(w, {[k]: !cur[k]}); renderRptPanel(); try{ lastMissCheck = 0; }catch(e2){} }catch(err){ showDialog('err','ذخیره نشد', friendlyErr(err)); }
  });
  document.addEventListener('change', async e => {
    const t = e.target; if(!t.matches || !t.matches('#rptPanel [data-rptdt]') || !(canAny('rpt.config'))) return;
    const [w, k] = t.dataset.rptdt.split('|');
    try{ await rptDutySet(w, {[k]: t.value || '17:00'}); }catch(err){ showDialog('err','ذخیره نشد', friendlyErr(err)); }
  });
  document.addEventListener('click', async e => {
    const p = e.target.closest('#rptPanel [data-rptp]');
    const x = e.target.closest('#rptPanel [data-rptx]');
    if(!p && !x) return;
    if(!(canAny('rpt.config'))) return;
    try{
      if(p){
        const n = p.dataset.rptp;
        const i = REQUIRED_REPORTERS.findIndex(y => nameKey(y) === nameKey(n));
        if(i === -1) REQUIRED_REPORTERS.push(n); else REQUIRED_REPORTERS.splice(i, 1);
        await rptCfgSave();
      }else{
        const [d, w] = x.dataset.rptx.split('|');
        const ex = (rptCfg.ex || []).slice();
        const k = ex.findIndex(y => { const q = String(y).split('|'); return dayKey(q[0]) === dayKey(d) && nameKey(q[1]) === nameKey(w); });
        if(k === -1){
          const ok = await askConfirm('رفع ایراد', 'گزارش ' + toFa(d) + ' برای ' + w + ' گزارش‌داده حساب شود؟', 'رفع ایراد');
          if(!ok) return;
          ex.push(d + '|' + w + '|' + activeUserName() + '|' + todayShamsi());
        }else ex.splice(k, 1);
        rptCfg.ex = ex.slice(-400);
        await rptCfgSave();
        try{ lastMissCheck = 0; scheduleMissCheck(true); }catch(e2){}
      }
      renderRptPanel();
    }catch(err){ showDialog('err','ذخیره نشد', friendlyErr(err)); }
  });

  /* ====== درخواست مرخصی ======
     هر درخواست یک ردیف در جدول lists است با نوع «مرخصی» و مقدار JSON:
       {id, who, t:'day'|'hour', from, to, h1, h2, why, st:'pending'|'ok'|'no'|'cancel', at, by, byAt, rn}
     درخواست‌دهنده ثبت می‌کند؛ هر کس اجازهٔ «تأیید مرخصی» دارد اعلان
     می‌گیرد و از کارتابل خودش تأیید یا رد می‌کند. مرخصی روزانهٔ تأییدشده
     روزِ «گزارش ثبت‌نشده» حساب نمی‌شود. */
  const LEAVE_KIND = 'مرخصی';
  let leaveRows = [];
  const lvState = {t:'day', view:'mine', busy:false};
  const leaveApprover = () => canAny('leave.approve');
  function leaveParse(vals){
    return (vals || []).map(v => { try{ const o = JSON.parse(v); return (o && o.id && o.who) ? Object.assign(o, {raw: v}) : null; }catch(e){ return null; } })
      .filter(Boolean).sort((a, b) => String(b.at || '').localeCompare(String(a.at || '')));
  }
  function leaveFromLists(lists){ if(lists && lists[LEAVE_KIND]) leaveRows = leaveParse(lists[LEAVE_KIND]); }
  async function leaveLoad(){
    try{
      const r = await supaFetch('lists?select=value&kind=eq.' + encodeURIComponent(LEAVE_KIND), {prefer:'return=representation'}) || [];
      leaveRows = leaveParse(r.map(x => x.value));
    }catch(e){}
    return leaveRows;
  }
  async function leaveWrite(o, old){
    const val = JSON.stringify(Object.assign({}, o, {raw: undefined}));
    await listsMove(LEAVE_KIND, old, val);
    clearNetCache();
    o.raw = val;
    const i = leaveRows.findIndex(x => x.id === o.id);
    if(i === -1) leaveRows.unshift(o); else leaveRows[i] = o;
  }
  /* شمار روزهای مرخصی روزانه (از و تا هر دو حساب می‌شوند) */
  function leaveDays(o){
    if(o.t === 'hour') return 0;
    const a = faToDate(o.from), b = faToDate(o.to || o.from);
    if(!a || !b) return 0;
    return Math.max(1, Math.round((b - a) / 86400000) + 1);
  }
  function leaveCovers(o, dateFa){
    if(o.st !== 'ok' || o.t === 'hour') return false;
    const d = faToDate(dateFa), a = faToDate(o.from), b = faToDate(o.to || o.from);
    return !!(d && a && b && d >= a && d <= b);
  }
  const leaveOnDay = (dateFa, who) => leaveRows.some(o => nameKey(o.who) === nameKey(who) && leaveCovers(o, dateFa));
  const leaveMine = () => leaveRows.filter(o => nameKey(o.who) === nameKey(activeUserName()));
  const leaveWaiting = () => leaveApprover() ? leaveRows.filter(o => o.st === 'pending' && nameKey(o.who) !== nameKey(activeUserName())) : [];
  const LV_ST = {pending:['در انتظار تأیید','warn'], ok:['تأیید شد','ok'], no:['رد شد','bad'], cancel:['لغو شد','mut']};
  const LV_I = {
    sun:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/></svg>',
    clock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    ok:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    no:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    plane:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 13.5l17-7-4 13-4.5-4.5-3 3v-4.5z"/><path d="M12 15l8.5-8.5"/></svg>'
  };
  function leaveWhen(o){
    if(o.t === 'hour') return toFa(o.from || '') + ' · ساعت ' + toFa(o.h1 || '—') + ' تا ' + toFa(o.h2 || '—');
    const d = leaveDays(o);
    return (o.to && o.to !== o.from ? toFa(o.from) + ' تا ' + toFa(o.to) : toFa(o.from || '')) + ' · ' + toFa(d) + ' روز';
  }
  /* آنچه برای تصمیم لازم است: این فرد امسال چند روز رفته و در همین روزها چه کس دیگری نیست */
  function leaveCtx(o){
    const yr = String(toEn(todayShamsi())).slice(0, 4), k = nameKey(o.who), a = String(toEn(o.from || '')), b = String(toEn(o.to || o.from || '')), d = leaveRows.filter(x => x.st === 'ok' && nameKey(x.who) === k && String(toEn(x.from || '')).slice(0, 4) === yr).reduce((n, x) => n + leaveDays(x), 0);
    const W = Array.from(new Set(leaveRows.filter(x => x.st === 'ok' && nameKey(x.who) !== k && String(toEn(x.from || '')) <= b && String(toEn(x.to || x.from || '')) >= a).map(x => x.who)));
    return (d ? toFa(d) + ' روز مرخصی در امسال' : 'امسال مرخصی نرفته') + (W.length ? ' · هم‌زمان نیست: ' + W.slice(0, 3).join('، ') + (W.length > 3 ? ' و ' + toFa(W.length - 3) + ' نفر دیگر' : '') : ' · در این روزها کس دیگری مرخصی نیست');
  }
  function leaveCardHtml(o, mode){
    const st = LV_ST[o.st] || LV_ST.pending;
    return '<div class="lv-it s-' + st[1] + '" data-lvid="' + esc(o.id) + '">'
      + '<span class="lv-ic">' + (o.t === 'hour' ? LV_I.clock : LV_I.sun) + '</span>'
      + '<span class="lv-tx">'
      +   (mode === 'approve' || mode === 'all' ? '<b class="lv-who">' + esc(o.who) + '</b>' : '')
      +   '<b>' + (o.t === 'hour' ? 'مرخصی ساعتی' : 'مرخصی روزانه') + '</b>'
      +   '<small>' + leaveWhen(o) + '</small>'
      +   (o.why ? '<em>' + esc(o.why) + '</em>' : '')
      +   (mode === 'approve' ? '<small>' + esc(leaveCtx(o)) + '</small>' : '')
      +   (o.by && o.st !== 'pending' && o.st !== 'cancel' ? '<u>' + (o.st === 'ok' ? 'تأیید: ' : 'رد: ') + esc(o.by) + (o.rn ? ' — ' + esc(o.rn) : '') + '</u>' : '')
      + '</span>'
      + '<span class="lv-side"><i class="lv-st ' + st[1] + '">' + st[0] + '</i>'
      +   (mode === 'mine' && o.st === 'pending' ? '<button type="button" class="lv-x" data-lvcancel="' + esc(o.id) + '">لغو</button>' : '')
      + '</span>'
      + (mode === 'approve' ? '<span class="lv-acts">'
          + '<button type="button" class="lv-a ok" data-lvok="' + esc(o.id) + '">' + LV_I.ok + 'تأیید</button>'
          + '<button type="button" class="lv-a no" data-lvno="' + esc(o.id) + '">' + LV_I.no + 'رد</button></span>' : '')
      + '</div>';
  }
  function leavePaneHtml(){ return '<div class="lv" id="lvHost">' + leaveInnerHtml() + '</div>'; }
  function leaveInnerHtml(){
    const mine = leaveMine(), wait = leaveWaiting(), apr = leaveApprover();
    const yr = String(toEn(todayShamsi())).slice(0, 4);
    const used = mine.filter(o => o.st === 'ok' && String(toEn(o.from || '')).slice(0, 4) === yr);
    const usedD = used.reduce((n, o) => n + leaveDays(o), 0), usedH = used.filter(o => o.t === 'hour').length;
    const pend = mine.filter(o => o.st === 'pending').length;
    const today = todayShamsi();
    const seg = (k, l, n) => '<button type="button" class="' + (lvState.view === k ? 'on' : '') + '" data-lvview="' + k + '">' + l + (n ? '<i>' + toFa(n) + '</i>' : '') + '</button>';
    if(!apr && lvState.view !== 'mine') lvState.view = 'mine';
    let h = '<div class="lv-top">'
      + '<div class="lv-k"><b>' + toFa(usedD) + '</b><u>روز مرخصی امسال</u></div>'
      + '<div class="lv-k"><b>' + toFa(usedH) + '</b><u>مرخصی ساعتی امسال</u></div>'
      + '<div class="lv-k' + (pend ? ' warn' : '') + '"><b>' + toFa(pend) + '</b><u>درخواست من در انتظار</u></div>'
      + '</div>';
    const form = '<div class="lv-form">'
      + '<div class="lv-fh">' + LV_I.plane + '<b>درخواست مرخصی تازه</b></div>'
      + '<div class="lv-seg" role="tablist">'
      +   '<button type="button" class="' + (lvState.t === 'day' ? 'on' : '') + '" data-lvt="day">' + LV_I.sun + 'روزانه</button>'
      +   '<button type="button" class="' + (lvState.t === 'hour' ? 'on' : '') + '" data-lvt="hour">' + LV_I.clock + 'ساعتی</button>'
      + '</div>'
      + '<div class="lv-grid">'
      +   '<div class="field"><label for="lvFrom">' + (lvState.t === 'hour' ? 'تاریخ' : 'از تاریخ') + '</label><input type="text" id="lvFrom" class="date-in" value="' + esc(today) + '"></div>'
      +   (lvState.t === 'hour'
            ? '<div class="field"><label for="lvH1">از ساعت</label><input type="time" id="lvH1" value="08:00"></div>'
              + '<div class="field"><label for="lvH2">تا ساعت</label><input type="time" id="lvH2" value="10:00"></div>'
            : '<div class="field"><label for="lvTo">تا تاریخ</label><input type="text" id="lvTo" class="date-in" value="' + esc(today) + '"></div>')
      + '</div>'
      + '<div class="field"><label for="lvWhy">توضیح (اختیاری)</label><textarea id="lvWhy" rows="2" placeholder="مثلاً کار شخصی، بیماری، …"></textarea></div>'
      + '<button type="button" class="lv-send" id="lvSend"' + (lvState.busy ? ' disabled' : '') + '>' + LV_I.plane + (lvState.busy ? 'در حال ارسال…' : 'ارسال برای تأیید') + '</button>'
      + '</div>';
    /* کسی که درخواستی منتظر اوست، اول همان را می‌بیند؛ فرمِ خودش پایین‌تر می‌آید (روی کامپیوتر کنار هم‌اند) */
    const first = apr && wait.length > 0; if(!first) h += form;
    if(apr) h += '<div class="lv-tabs">' + seg('mine', 'درخواست‌های من', 0) + seg('wait', 'در انتظار تأیید شما', wait.length) + seg('all', 'همهٔ مرخصی‌ها', 0) + '</div>';
    else h += '<div class="mg3-h">درخواست‌های من</div>';
    const list = lvState.view === 'wait' ? wait : lvState.view === 'all' ? leaveRows.filter(o => o.st !== 'cancel').slice(0, 60) : mine;
    const mode = lvState.view === 'wait' ? 'approve' : lvState.view === 'all' ? 'all' : 'mine';
    h += list.length ? '<div class="lv-list">' + list.map(o => leaveCardHtml(o, mode)).join('') + '</div>'
      : '<div class="pf2-empty">' + LV_I.sun + '<b>' + (mode === 'approve' ? 'درخواستی در انتظار تأیید نیست' : 'هنوز درخواستی ثبت نشده است') + '</b></div>';
    return first ? h + form : h;
  }
  function leaveRepaint(){
    const host = document.getElementById('lvHost');
    if(host){
      const keep = {};
      ['lvFrom','lvTo','lvH1','lvH2','lvWhy'].forEach(k => { const e = document.getElementById(k); if(e) keep[k] = e.value; });
      host.innerHTML = leaveInnerHtml();
      Object.keys(keep).forEach(k => { const e = document.getElementById(k); if(e) e.value = keep[k]; });
    }
    document.querySelectorAll('[data-pf3go="leave"] i').forEach(x => { const n = leaveWaiting().length; x.textContent = toFa(n); x.hidden = !n; });
  }
  function leaveApproversFor(me){
    const pool = (ADMIN_USERS || []).concat((peopleRows || []).filter(p => p.active !== false).map(p => p.name));
    return Array.from(new Map(pool.filter(Boolean)
      .filter(n => nameKey(n) !== nameKey(me) && (isAdminName(n) || canUser(n, 'leave.approve')))
      .map(n => [nameKey(n), n])).values());
  }
  async function leaveNotify(to, title, msg, id){
    if(!to.length) return;
    try{
      await supaFetch('nudges', {method:'POST', body: to.map(t => ({date_fa: todayShamsi(), from_name: activeUserName(), to_name: t,
        kind: LEAVE_KIND, item_id: id, title: title, message: msg, seen:false}))});
      if(typeof invalidateNudges === 'function') invalidateNudges();
    }catch(e){}
  }
  async function leaveSubmit(){
    const me = activeUserName();
    const v = k => { const e = document.getElementById(k); return e ? String(e.value || '').trim() : ''; };
    const from = normDate(v('lvFrom'));
    const o = {id: 'lv' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), who: me, t: lvState.t,
      from: from, to: lvState.t === 'hour' ? from : normDate(v('lvTo')) || from,
      h1: lvState.t === 'hour' ? v('lvH1') : '', h2: lvState.t === 'hour' ? v('lvH2') : '',
      why: v('lvWhy').slice(0, 300), st:'pending', at: new Date().toISOString()};
    if(!from){ showDialog('warn','تاریخ را بنویسید','تاریخ مرخصی خوانده نشد.'); return; }
    if(o.t === 'day' && faToDate(o.to) < faToDate(o.from)){ showDialog('warn','بازهٔ نادرست','«تا تاریخ» پیش از «از تاریخ» است.'); return; }
    if(o.t === 'hour' && (!o.h1 || !o.h2 || o.h2 <= o.h1)){ showDialog('warn','ساعت نادرست','ساعت پایان باید بعد از ساعت شروع باشد.'); return; }
    const dup = leaveMine().find(x => (x.st === 'pending' || x.st === 'ok') && x.t === o.t && x.from === o.from && x.to === o.to && x.h1 === o.h1);
    if(dup){ showDialog('warn','تکراری','همین درخواست قبلاً ثبت شده است.'); return; }
    lvState.busy = true; leaveRepaint();
    try{
      await leaveWrite(o, '');
      await leaveNotify(leaveApproversFor(me), 'درخواست مرخصی — ' + me,
        me + ' برای ' + leaveWhen(o) + ' درخواست مرخصی داده' + (o.why ? ' (' + o.why + ')' : '') + '.', o.id);
      lvState.view = 'mine';
      lvState.busy = false; leaveRepaint();
      const w = document.getElementById('lvWhy'); if(w) w.value = '';
      showDialog('ok','درخواست ثبت شد','درخواست مرخصی برای تأیید فرستاده شد.');
    }catch(err){ lvState.busy = false; leaveRepaint(); showDialog('err','ثبت نشد', friendlyErr(err)); }
  }
  async function leaveDecide(id, ok, note){
    const o = leaveRows.find(x => x.id === id);
    if(!o) return;
    if(!leaveApprover()){ showDialog('warn','اجازه ندارید','تأیید مرخصی فقط با اجازهٔ «تأیید درخواست مرخصی» ممکن است.'); return; }
    if(nameKey(o.who) === nameKey(activeUserName())){ showDialog('warn','مرخصی خودتان','مرخصی خودتان را دیگری باید تأیید کند.'); return; }
    const old = o.raw;
    const n = Object.assign({}, o, {st: ok ? 'ok' : 'no', by: activeUserName(), byAt: new Date().toISOString(), rn: note || ''});
    try{
      await leaveWrite(n, old);
      await leaveNotify([o.who], ok ? 'مرخصی تأیید شد' : 'مرخصی رد شد',
        'درخواست مرخصی شما (' + leaveWhen(o) + ') ' + (ok ? 'تأیید شد.' : 'رد شد' + (note ? ': ' + note : '.')), o.id);
      leaveRepaint();
      try{ lastMissCheck = 0; scheduleMissCheck(true); }catch(e){}
    }catch(err){ showDialog('err','ثبت نشد', friendlyErr(err)); }
  }
  async function leaveCancel(id){
    const o = leaveRows.find(x => x.id === id);
    if(!o || o.st !== 'pending' || nameKey(o.who) !== nameKey(activeUserName())) return;
    try{ await leaveWrite(Object.assign({}, o, {st:'cancel'}), o.raw); leaveRepaint(); }
    catch(err){ showDialog('err','لغو نشد', friendlyErr(err)); }
  }
  document.addEventListener('click', e => {
    const t = e.target;
    if(!t.closest || !t.closest('#lvHost')) return;
    const a = t.closest('[data-lvt]'); if(a){ lvState.t = a.dataset.lvt; leaveRepaint(); return; }
    const v = t.closest('[data-lvview]'); if(v){ lvState.view = v.dataset.lvview; leaveRepaint(); return; }
    if(t.closest('#lvSend')){ if(!lvState.busy) leaveSubmit(); return; }
    const c = t.closest('[data-lvcancel]'); if(c){ leaveCancel(c.dataset.lvcancel); return; }
    const k = t.closest('[data-lvok]'); if(k){ leaveDecide(k.dataset.lvok, true); return; }
    const r = t.closest('[data-lvno]');
    if(r) askText('رد مرخصی', {label: 'دلیل', why: ['نیروی جایگزین نداریم', 'با کار دیگری تداخل دارد', 'اطلاعات کامل نیست'], ok: 'رد', bad: 1}).then(n => { if(n != null) leaveDecide(r.dataset.lvno, false, n); });
  });

