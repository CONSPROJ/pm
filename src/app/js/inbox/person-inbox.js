  /* ====== کارتابل شخص (پروفایل دیگران) ====== */
  /* نمای کلی شخص (کارت پرسنل): کارنامهٔ موعدها، بار کاری نسبت به تیم، حوزه‌های مسئولیت و الگوی حضور.
     همان قالب نمای کلی پیمانکار؛ الگوی حضور بعد از خواندن تاریخ گزارش‌ها از سرور پر می‌شود */
  const PS_DIM = [['due', 'سر موعد', '#2f9a6a'], ['load', 'بار کاری', '#2f7fa8'], ['rep', 'گزارش‌دهی', '#7a5bb0']];
  function psData(name){
    const all = profileState.calList || [], now0 = new Date(); now0.setHours(0, 0, 0, 0);
    const open = all.filter(r => taskStatus(r).cls !== 'done'), done = all.filter(r => taskStatus(r).cls === 'done');
    let onT = 0, lateD = 0; const lateList = [];
    done.forEach(r => { const du = taskDue(r); if(!du) return; let dd = ''; try{ dd = taskDoneDate(r); }catch(e){} const dt = dd ? faToDate(dd) : null; if(!dt) return;
      if(dt <= du) onT++; else { lateD++; lateList.push({r, d: Math.round((dt - du) / 86400000)}); } });
    const lateOpen = open.filter(r => { const du = taskDue(r); return du && du < now0; });
    /* بار کاری: کارهای باز هر عضو تیم اصلی (نه پیمانکار)، با همان منطق کارتابل */
    const tk = profileState.__tk || [], adm = profileState.__adm || null, team = [];
    try{ (peopleRows || []).filter(p => p && p.name && p.active !== false && !(function(){ try{ return isContractorPerson(p.name); }catch(e){ return false; } })()).slice(0, 40).forEach(p => {
      let n = 0; try{ n = nameKey(p.name) === nameKey(name) ? open.length : kartWorkOf(p.name, tk, adm).filter(r => taskStatus(r).cls !== 'done').length; }catch(e){}
      team.push({n: p.name, open: n, me: nameKey(p.name) === nameKey(name)}); }); }catch(e){}
    team.sort((a, b) => b.open - a.open);
    const act = team.filter(x => x.open), avg = act.length ? act.reduce((a, x) => a + x.open, 0) / act.length : 0;
    /* حوزه‌های مسئولیت: سمت شخص در تیم هر بخش */
    const resp = [];
    try{ ACC_M.forEach(m => accSkAll(m).forEach(sk => { const o = accPosIn(name, sk); if(o) resp.push({sk, t: axModT(sk), tier: accTierT(o.k), k: o.k, pos: o.t || o.name || ''}); })); }catch(e){}
    const ord = {mgr: 0, lead: 1, exp: 2, view: 3}; resp.sort((a, b) => (ord[a.k] || 9) - (ord[b.k] || 9));
    return {name, all, open, done, onT, lateD, lateList: lateList.sort((a, b) => b.d - a.d).slice(0, 5), lateOpen, team, avg, resp, rep: null};
  }
  function psScore(D){
    const S = {}, Y = {};
    const tot = D.onT + D.lateD + D.lateOpen.length;
    if(tot){ S.due = Math.round(D.onT / tot * 100); Y.due = [['تمام‌شده سر موعد', toFa(D.onT)], ['تمام‌شده با تأخیر', D.lateD ? toFa(D.lateD) : ''], ['باز و گذشته از موعد', D.lateOpen.length ? toFa(D.lateOpen.length) : '']]; }
    if(D.avg){ const r = D.open.length / D.avg; S.load = Math.max(0, Math.min(100, Math.round(r <= 1.2 ? 100 : 100 - (r - 1.2) * 60))); Y.load = [['کار باز این شخص', toFa(D.open.length)], ['میانگین تیم', toFa(Math.round(D.avg * 10) / 10)]]; }
    if(D.rep && D.rep.work){ S.rep = Math.round(D.rep.got / D.rep.work * 100); Y.rep = [['روزهای کاری با گزارش (۳۰ روز)', toFa(D.rep.got) + ' از ' + toFa(D.rep.work)]]; }
    const v = Object.values(S); return {S, Y, all: v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null};
  }
  function psHtml(D){
    const sc = psScore(D), C = 2 * Math.PI * 34, dims = PS_DIM.filter(x => sc.S[x[0]] != null), seg = dims.length ? C / dims.length : 0;
    const ring = '<svg viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="34" class="pp-rb"/>' + dims.map((x, i) => '<circle cx="42" cy="42" r="34" data-dm="' + x[0] + '" stroke="' + x[2] + '" stroke-dasharray="' + (sc.S[x[0]] / 100 * (seg - 3)).toFixed(1) + ' ' + C.toFixed(1) + '" stroke-dashoffset="' + (-i * seg).toFixed(1) + '"/>').join('') + '</svg>';
    const sec = (k, t, sub, body) => '<section class="pp-sec" data-ppsec="' + k + '"><h4>' + t + (sub ? '<small>' + sub + '</small>' : '') + '</h4>' + body + '</section>';
    const SEC = [['due', 'کارنامهٔ موعدها', D.lateOpen.length], ['load', 'بار کاری'], ['resp', 'حوزه‌های مسئولیت', D.resp.length], ['att', 'الگوی حضور']];
    let h = '<div class="pp ps">';
    h += '<div class="pp-hs"><div class="pp-ring">' + ring + '<b>' + (sc.all == null ? '—' : toFa(sc.all)) + '</b></div><div class="pp-hsb"><div class="pp-hsh"><b>شاخص عملکرد</b><small>برای دیدن دلیل، هر بُعد را بزنید</small></div><div class="pp-dims">'
      + dims.map(x => '<button type="button" data-ppdim="' + x[0] + '"><i style="background:' + x[2] + '"></i>' + x[1] + '<b>' + toFa(sc.S[x[0]]) + '</b></button>').join('') + '</div>'
      + dims.map(x => '<div class="pp-why" data-ppwhy="' + x[0] + '" hidden><h5>چرا «' + x[1] + '» ' + toFa(sc.S[x[0]]) + ' شد؟</h5>' + (sc.Y[x[0]] || []).filter(y => y[1]).map(y => '<div><span>' + esc(y[0]) + '</span><em>' + esc(y[1]) + '</em></div>').join('') + '</div>').join('')
      + (dims.length ? '' : '<div class="pp-emp">هنوز دادهٔ کافی برای شاخص ثبت نشده است.</div>') + '</div></div>';
    h += '<div class="pp-bd"><nav class="pp-nav">' + SEC.map((x, i) => '<button type="button" data-ppgo="' + x[0] + '"' + (i ? '' : ' class="on"') + '>' + x[1] + (x[2] ? '<u>' + toFa(x[2]) + '</u>' : '') + '</button>').join('') + '</nav><div class="pp-mn">';
    { const tot = D.onT + D.lateD + D.lateOpen.length;
      h += sec('due', 'کارنامهٔ موعدها', tot ? 'کارهای موعددار این شخص' : '', tot ? '<div class="pp-rv">' + [['ok', 'سر موعد', D.onT, '#2f9a6a'], ['wr', 'با تأخیر', D.lateD, '#d89a2b'], ['al', 'باز و عقب', D.lateOpen.length, '#e5484d']].filter(x => x[2]).map(x => '<div style="flex:' + x[2] + ';background:' + x[3] + '"><b>' + toFa(x[2]) + '</b><small>' + x[1] + '</small></div>').join('') + '</div>'
        + (D.lateOpen.length ? '<div class="pp-ls">' + D.lateOpen.slice(0, 5).map(r => { const du = taskDue(r), n = du ? Math.round((Date.now() - du) / 86400000) : 0; return '<div class="pp-dc" role="button" tabindex="0" data-pstask="' + esc(pick(r, T.id) || r.__admId || '') + '"' + (r.__admKind ? ' data-pskind="' + esc(r.__admKind) + '"' : '') + '><span>' + esc(pick(r, T.title) || 'کار') + '</span><em class="al">' + toFa(n) + ' روز عقب</em></div>'; }).join('') + '</div>' : '')
        : '<div class="pp-emp">کار موعدداری برای این شخص ثبت نشده.</div>'); }
    { const T0 = D.team.slice(0, 8); if(!T0.some(x => x.me)){ const me = D.team.find(x => x.me); if(me) T0.push(me); }
      const mx = Math.max(1, ...T0.map(x => x.open));
      h += sec('load', 'بار کاری نسبت به تیم', D.avg ? 'کار باز · میانگین تیم ' + toFa(Math.round(D.avg * 10) / 10) : '', T0.length ? '<div class="pp-fl ps-ld">' + T0.map(x => '<div class="' + (x.me ? 'me' : '') + '"><span>' + esc(x.n) + '</span><em><i style="width:' + (x.open / mx * 100).toFixed(0) + '%"></i></em><b>' + toFa(x.open) + '</b></div>').join('') + '</div>' : '<div class="pp-emp">اعضای تیم هنوز ثبت نشده‌اند.</div>'); }
    h += sec('resp', 'حوزه‌های مسئولیت', D.resp.length ? 'سمت در تیم بخش‌ها' : '', D.resp.length ? '<div class="ps-rs">' + D.resp.map(x => '<span class="t-' + x.k + '"><b>' + esc(x.t) + '</b><small>' + esc([x.tier, x.pos].filter(Boolean).join(' · ')) + '</small></span>').join('') + '</div>' : '<div class="pp-emp">در تیم هیچ بخشی سمتی ندارد.</div>');
    h += sec('att', 'الگوی حضور', '۱۲ هفتهٔ اخیر · سبز = گزارش ثبت کرده · بنفش = مرخصی', '<div class="ps-hm" data-pshm="' + esc(D.name) + '"><div class="pp-emp">در حال خواندن…</div></div>');
    h += '</div></div></div>';
    return h;
  }
  /* الگوی حضور: تاریخ گزارش‌های ۱۲ هفتهٔ اخیر (فقط ستون تاریخ) + مرخصی‌ها */
  async function psAttFill(name){
    const el = document.querySelector('.ps-hm[data-pshm="' + CSS.escape(name) + '"]'); if(!el) return;
    const today = todayShamsi(), start = faAddDays(today, -83), got = new Set();
    try{ if(BACKEND === 'supabase'){ const r = await supaFetch('activities?select=date_fa&engineer=eq.' + encodeURIComponent(name) + '&date_fa=gte.' + encodeURIComponent(toEn(start)) + '&order=date_fa.desc&limit=3000', {prefer: 'return=representation'});
        (r || []).forEach(x => { const k = dayKey(x.date_fa); if(k) got.add(k); }); } }catch(e){}
    try{ (allRows || []).forEach(r => { if(nameKey(pick(r, F.engineer) || '') === nameKey(name)){ const k = dayKey(pick(r, F.date)); if(k) got.add(k); } }); }catch(e){}
    const el2 = document.querySelector('.ps-hm[data-pshm="' + CSS.escape(name) + '"]'); if(!el2) return;
    const days = []; for(let i = 83; i >= 0; i--){ const d = faAddDays(today, -i), k = dayKey(d), dt = faToDate(d); let lv = false; try{ lv = leaveOnDay(normDate(d) || d, name); }catch(e){} days.push({d, k, fri: dt && dt.getDay() === 5, rep: got.has(k), lv}); }
    /* شروع هفته از شنبه */
    while(days.length && faToDate(days[0].d) && faToDate(days[0].d).getDay() !== 6) days.shift();
    const last30 = days.slice(-30), work = last30.filter(x => !x.fri && !x.lv).length, gotN = last30.filter(x => x.rep).length;
    if(!got.size && !days.some(x => x.lv)){ el2.innerHTML = '<div class="pp-emp">در ۱۲ هفتهٔ اخیر گزارشی با نام این شخص ثبت نشده.</div>'; return; }
    const cols = []; for(let i = 0; i < days.length; i += 7) cols.push(days.slice(i, i + 7));
    el2.innerHTML = '<div class="ps-hg">' + cols.map(c => '<div>' + c.map(x => '<i class="' + (x.lv ? 'lv' : x.rep ? 'ok' : x.fri ? 'fr' : '') + '" title="' + esc(toFa(x.d)) + (x.lv ? ' · مرخصی' : x.rep ? ' · گزارش ثبت شده' : '') + '"></i>').join('') + '</div>').join('') + '</div>'
      + '<div class="pp-kp"><div><small>روزهای با گزارش (۳۰ روز)</small><b>' + toFa(gotN) + ' از ' + toFa(work) + '</b></div><div><small>روزهای مرخصی (۱۲ هفته)</small><b>' + toFa(days.filter(x => x.lv).length) + '</b></div><div><small>آخرین گزارش</small><b>' + (function(){ const L = days.filter(x => x.rep); return L.length ? esc(toFa(L[L.length - 1].d)) : '—'; })() + '</b></div></div>';
  }
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('[data-pstask]'); if(!t) return;
    try{ document.getElementById('profileModal').hidden = true; gotoAdminItem(t.dataset.pskind || 'task', t.dataset.pstask); }catch(err){}
  });
  function personHtml(name, day, p){
    const m = profileState.kMine || {all:0, open:0, warn:0, done:0, soon:0, late:0, top:[]};
    const pct = m.all ? Math.round(m.done / m.all * 100) : 0;
    const today = todayShamsi();
    /* فقط ردیف‌هایی که واقعاً تاریخ امروز دارند */
    const myRows = day.rows.filter(r => nameKey(pick(r,F.engineer) || '') === nameKey(name) && normDate(pick(r,F.date) || '') === today);
    const men = myRows.reduce((t, r) => t + ktMen(r), 0);
    /* آخرین روزی که گزارش داده (از داده‌های خوانده‌شده) */
    let lastRep = '';
    try{ (allRows || []).forEach(r => { if(pick(r,F.engineer) === name){ const d = normDate(pick(r,F.date) || ''); if(d && (!lastRep || faCmp(d, lastRep) > 0)) lastRep = d; } }); }catch(e){}
    if(myRows.length) lastRep = today;
    const onLeave = (() => { try{ return leaveOnDay(today, name); }catch(e){ return false; } })();
    const wIds = profileState.warnIds || new Set();
    const now0 = new Date(); now0.setHours(0,0,0,0);
    const top = (m.top || []).map(r => { const d = taskDue(r); return kartItemHtml(r, wIds, d ? Math.round((d - now0) / 86400000) : null); }).join('');
    
    const chip = (cls, ic, t, go) => '<button type="button" class="kt-c ' + cls + '"' + (go ? ' data-ktgo="' + go + '"' : '') + '>' + ic + '<span>' + t + '</span></button>';
    const ago = lastRep ? daysSince(lastRep) : null;
    let chips = !(myRows.length || ktIsReporter(name)) ? '' : myRows.length
      ? chip('ok', KT_I.rep, 'گزارش امروز: ' + toFa(myRows.length) + ' ردیف، ' + toFa(men) + ' نفر', 'rep')
      : chip(ago != null && ago > 2 ? 'bad' : 'warn', KT_I.rep, lastRep ? 'آخرین گزارش ' + (ago === 1 ? 'دیروز' : faDur(ago) + ' پیش') : 'گزارش امروز ثبت نشده', 'rep').replace('<button ', '<button data-pklast="' + esc(name) + '" ');
    /* تاریخ آخرین گزارش از خود پایگاه داده (نه فقط داده‌های بازشده) */
    if(!myRows.length && ktIsReporter(name) && BACKEND === 'supabase') setTimeout(async () => {
      try{
        const r = await supaFetch('activities?select=date_fa&engineer=eq.' + encodeURIComponent(name) + '&order=date_fa.desc&limit=1', {prefer:'return=representation'});
        const d = r && r[0] && normDate(r[0].date_fa);
        const el = document.querySelector('[data-pklast="' + CSS.escape(name) + '"]');
        if(!el) return;
        const sp = el.querySelector('b');
        if(!d){ if(sp) sp.textContent = 'ثبت نشده'; return; }
        const a2 = daysSince(d);
        if(sp) sp.textContent = (a2 === 1 ? 'دیروز' : a2 > 1 ? faDur(a2) + ' پیش' : 'امروز') + ' · ' + (taskDate(d) || toFa(d));
        el.classList.toggle('bad', a2 > 2);
      }catch(e){}
    }, 0);
    if(onLeave) chips += chip('vio', LV_I.sun, 'امروز در مرخصی', '');
    /* کارت شخص: اقدام‌ها و خلاصهٔ کارها */
    const ph = (function(){ try{ return sphShown(name); }catch(e){ return ''; } })();
    /* کارت شخص v4: اقدام‌ها (آیکن کوچک)، نوار شاخص‌ها، و سه زبانه: خلاصه / کارها و تقویم / گزارش‌ها */
    const kp = (n, l, cls, go) => '<button type="button" class="pv-k' + (cls ? ' ' + cls : '') + '" data-ktgo="' + go + '"><b>' + toFa(n) + '</b><u>' + l + '</u></button>';
    let h = '<section class="pc2 pv">'
      + '<div class="pc2-acts">'
      +   (ph ? '<a class="pc2-a pri" href="tel:' + esc(telOf(ph)) + '">' + CTC_I.tel + '<span>تماس</span></a>' : '')
      +   '<button type="button" class="pc2-a" data-pkact="nudge">' + RM2_I.bell + '<span>تلنگر</span></button>'
      +   '<button type="button" class="pc2-a" data-pf-go="tasks" data-who="' + esc(name) + '">' + KT_I.mine + '<span>فعالیت‌ها</span></button>'
      +   '<button type="button" class="pc2-a" data-pf-go="deck" data-who="' + esc(name) + '">' + KT_I.deck + '<span>کارت‌ها</span></button>'
      + '</div>'
      + '<div class="pv-kpi">'
      +   '<div class="pv-pr"><span class="pv-ring" style="--p:' + pct + '"><b>' + toFa(pct) + '<small>٪</small></b></span><span><b>' + toFa(m.done) + ' از ' + toFa(m.all) + '</b><u>کار انجام‌شده</u></span></div>'
      +   '<div class="pv-ks">' + kp(m.open, 'باز', '', 'mine') + kp(m.warn, 'بحرانی', m.warn ? 'bad' : '', 'mine') + kp(m.soon, 'تا ۷ روز', m.soon ? 'warn' : '', 'mine') + kp(m.late, 'دیرکرد', m.late ? 'bad' : '', 'mine') + '</div>'
      + '</div></section>';
    /* اسناد مرتبط با شخص — ثبت‌کننده (مهندس)، بررسی‌کنندهٔ داخلی یا عضو تیم انجام؛ همان کاشی‌ها و فهرست کارت پیمانکار */
    const pvD = (function(){ try{
        const k0 = nameKey(name), by = {};
        const sp = v => String(v || '').split(/[|،,]/).map(x => nameKey(x.trim())).filter(Boolean);
        (adminAll || []).forEach(a => { const r = a.row; if(!r || !a.kind) return;
          let hit = nameKey(String(pick(r,AD.eng) || '')) === k0 || sp(pick(r,AD.rvWho)).indexOf(k0) !== -1 || sp(pick(r,AD.mTeam)).indexOf(k0) !== -1;
          /* صورتجلسه — حاضران جلسه، مسئول و مسئول پیگیری بند هم */
          if(!hit && a.kind === 'minute'){ try{ hit = ((window.mnAttOf && window.mnAttOf(r)) || []).some(x => nameKey(x) === k0); }catch(e){}
            if(!hit) hit = sp(pick(r,AD.mOwner)).indexOf(k0) !== -1 || sp(pick(r,AD.mFollow)).indexOf(k0) !== -1; }
          if(hit) (by[a.kind] = by[a.kind] || []).push(r); });
        const P = ctDocsParts(name, () => [], kd => by[kd] || []), n = P.docs.reduce((t, x) => t + x.cnt, 0);
        return {n, tiles: n ? P.docTiles : '', html: n ? '<div class="cf cf-dpane pv-docs"><div class="rc-title">اسناد مرتبط<span class="n">' + toFa(n) + '</span></div>' + P.docTiles
            + (P.feed ? '<div class="rc-title">آخرین اسناد<span class="n">' + toFa(P.feedRows.length) + '</span></div>' + P.feed : '') + '</div>'
          : '<div class="pv-empty"><b>سند مرتبطی نیست</b><small>اسنادی که این شخص ثبت کرده، بررسی‌کننده یا عضو تیم انجام آن است این‌جا می‌آید.</small></div>'};
      }catch(e){ return {n: 0, html: ''}; } })();
    /* نمای کلی شخص: اولین بخش کارت و باز در ورود؛ بقیهٔ بخش‌ها جزئیات‌اند */
    let psH = ''; try{ psH = psHtml(psData(name)); setTimeout(() => { psAttFill(name).catch(() => {}); }, 0); }catch(e){}
    h += pf3NavHtml('person', [
      ...(psH ? [['pass', 'نمای کلی', 0, '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2.5"/><circle cx="12" cy="10" r="3"/><path d="M8.5 17h7"/></svg>', 'شاخص‌ها، موعدها، بار کاری و حضور', 'sky']] : []),
      ['sum', 'خلاصه', 0, KT_I.bolt, 'فوری‌ترین کارها و وضعیت امروز', 'sky'],
      ['mine', 'کارها و تقویم', m.open, KT_I.mine, m.warn ? toFa(m.warn) + ' مورد بحرانی' : 'همهٔ کارهای باز', m.warn ? 'bad' : 'sky'],
      ['rep', 'گزارش‌ها', myRows.length, KT_I.rep, 'گزارش روزانهٔ این شخص', 'ok'],
      ['doc', 'اسناد', pvD.n, (typeof CF_I !== 'undefined' && CF_I.statement) || KT_I.rep, 'اسناد مرتبط با این شخص', 'vio']
    ]);
    if(psH) h += '<div class="pf3-pane" data-pf3p="pass">' + psH + '</div>';
    h += '<div class="pf3-pane pv-sum" data-pf3p="sum">'
      + (chips ? '<div class="pv-chips">' + chips + '</div>' : '')
      + (top ? '<div class="kt-top"><div class="kt-th">' + KT_I.bolt + '<b>فوری‌ترین کارها</b><button type="button" class="kt-all" data-ktgo="mine">همه ›</button></div>' + top + '</div>'
             : '<div class="pv-empty"><b>کار فوری ندارد</b><small>همهٔ کارهای این شخص سر موعد است.</small></div>')
      /* خلاصه = تصویر کامل شخص — کنار کارهای فوری، اسناد مرتبط به تفکیک نوع (کلیک ← زبانهٔ اسناد) */
      + (pvD.tiles ? '<div class="pv-sdocs"><div class="kt-th"><b>اسناد مرتبط</b><button type="button" class="kt-all">همه ›</button></div>' + pvD.tiles + '</div>' : '')
      + '</div>';
    h += '<div class="pf3-pane" data-pf3p="mine">' + (p.mine || '') + '</div>'
      + '<div class="pf3-pane" data-pf3p="rep">' + (p.rep || '') + '</div>'
      + '<div class="pf3-pane" data-pf3p="doc">' + pvD.html + '</div>';
    return h;
  }
  /* کاشی‌های «اسناد مرتبط» در خلاصه ← همان نوع در زبانهٔ اسناد */
  document.addEventListener('click', e => {
    const box = e.target.closest && e.target.closest('.pv-sdocs'); if(!box) return;
    e.preventDefault(); e.stopPropagation();
    const body = box.closest('#profileBody'); const nb = body && body.querySelector('.pf3-nav [data-pf3go="doc"]'); if(!nb) return;
    const t = e.target.closest('.cfd'); const kd = t && Array.from(t.classList).find(c => /^k-/.test(c));
    nb.click();
    if(kd) setTimeout(() => { const x = body.querySelector('.pf3-pane[data-pf3p="doc"] .cfd.' + kd + ':not(.zero)'); if(x) x.click(); }, 30);
  }, true);
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('[data-pkact]');
    if(!a) return;
    const nm = profileState.name;
    if(a.dataset.pkact === 'nudge'){ document.getElementById('profileModal').hidden = true; openNudge(nm, 'task', '', 'پیگیری کارهای باز'); }
    else{ const c = document.getElementById('pfChatBtn'); if(c) c.click(); }
  });
