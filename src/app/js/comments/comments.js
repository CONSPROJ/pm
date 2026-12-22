  /* ====== نظرات: روی موارد اداری و فعالیت‌ها ======
     نظرها در همان جدول «تلنگر/پیام» ذخیره می‌شوند تا نیازی به جدول تازه نباشد:
       نوع مورد = کامنت ، شناسهٔ مورد = شناسهٔ آیتم ،
       عنوان مورد = «نوع¦شناسهٔ نظرِ والد¦عنوان آیتم» */
  const COMMENT_KIND = 'کامنت';
  /* نام‌بردن (@) در نظرها، نوعِ جدا از تلنگر: خبرِ «شما را در گفتگو نام بردند»
     است، نه درخواست اقدام. ردیف‌های قدیمی که با نشان TAG ذخیره شده بودند
     هم همین حساب می‌شوند. */
  const MENTION_KIND = 'نام‌بردن';
  const isMentionRow = r => pick(r,N.kind) === MENTION_KIND || String(pick(r,N.title) || '').indexOf('\u00a6TAG') !== -1;

  /* ====== پسند / نپسند برای نظرها ======
     هر واکنش یک ردیف در همان جدول تلنگرهاست:
       kind=«واکنش» · itemId=شناسهٔ نظر · from=واکنش‌دهنده · message=like|dislike
     از هر نفر فقط آخرین واکنش حساب می‌شود. */
  function isReactRow(r){ return pick(r,N.kind) === 'واکنش'; }

  /* ====== یادآور (Reminder) ======
     یک ردیف در جدول تلنگرها: kind=«یادآور» · to=گیرنده · title=REMIND|تاریخ|ساعت
     تا زمانش نرسیده در زنگولهٔ گیرنده دیده نمی‌شود؛ از آن لحظه مثل تلنگر
     می‌آید. سازنده فهرست یادآورهای خودش را در پنل مدیریتی می‌بیند. */
  function isRemindRow(r){ return pick(r,N.kind) === 'یادآور'; }
  function remindParts(r){
    const p = String(pick(r,N.title) || '').split('|');
    if(p[0] !== 'REMIND') return null;
    return {date: p[1] || '', time: p[2] || '08:00', ref: p[3] || ''};
  }
  function remindAt(r){
    const rp = remindParts(r);
    if(!rp) return null;
    const d = faToDate(rp.date);
    if(!d) return null;
    const hm = toEn(rp.time).split(':');
    d.setHours(+hm[0] || 0, +hm[1] || 0, 0, 0);
    return d;
  }
  function remindDue(r){ const d = remindAt(r); return !!d && d.getTime() <= Date.now(); }
  function faAddDays(fa, n){
    const d = faToDate(fa); if(!d) return fa;
    d.setDate(d.getDate() + n);
    const j = g2j(d.getFullYear(), d.getMonth()+1, d.getDate());
    const pad = x => String(x).padStart(2,'0');
    return toFa(j[0] + '/' + pad(j[1]) + '/' + pad(j[2]));
  }
  const remindPicks = new Set();
  /* ====== یادآور v2 ======
     متن (با موضوع‌های آماده)، گیرنده‌ها (پیش‌فرض خودم)، زمان با
     دکمه‌های سریع و پیش‌نمایش خوانا، و تکرار (هر روز / هر هفته) که برای
     هر نوبت یک ردیف جدا می‌سازد. فهرست: پیش‌رو و رسیده، گروه‌بندی بر
     اساس روز، با تعویق و حذف. یادآورِ چند نفره یک ردیف دیده می‌شود. */
  const rm2 = {to:null, q:'', rep:'once', repN:5, view:'up', busy:false};
  const RM2_TOPICS = ['پیگیری صورت وضعیت', 'تماس با پیمانکار', 'جلسه', 'بازدید کارگاه', 'ارسال نامه', 'بررسی نقشه'];
  const RM2_Q = [['1h','یک ساعت بعد'],['eod','عصر امروز'],['tom','فردا صبح'],['3d','۳ روز بعد'],['7d','هفتهٔ بعد']];
  const RM2_I = {
    bell:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 004 0"/></svg>',
    rep:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2.5l3 3-3 3"/><path d="M4 11V9.5a4 4 0 014-4h12M7 21.5l-3-3 3-3"/><path d="M20 13v1.5a4 4 0 01-4 4H4"/></svg>',
    trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 002 2h6a2 2 0 002-2l1-12M9 7V4h6v3"/></svg>',
    snooze:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.5 1.5M4.5 4.5l2.5-2M19.5 4.5l-2.5-2"/></svg>'
  };
  const rm2Pad = x => String(x).padStart(2, '0');
  function rm2Rel(d){
    if(!d) return '';
    const ms = d.getTime() - Date.now(), past = ms < 0, a = Math.abs(ms);
    const m = Math.round(a / 60000), h = Math.round(a / 3600000), dd = Math.round(a / 86400000);
    const t = m < 60 ? toFa(Math.max(1, m)) + ' دقیقه' : h < 24 ? toFa(h) + ' ساعت' : toFa(dd) + ' روز';
    return past ? t + ' پیش' : t + ' دیگر';
  }
  function rm2DayLabel(d){
    const t0 = new Date(); t0.setHours(0,0,0,0);
    const d0 = new Date(d); d0.setHours(0,0,0,0);
    const n = Math.round((d0 - t0) / 86400000);
    if(n === 0) return 'امروز'; if(n === 1) return 'فردا'; if(n === -1) return 'دیروز';
    if(n > 1 && n < 7) return 'این هفته'; if(n >= 7) return 'بعدتر';
    return 'قبل‌تر';
  }
  function rm2When(){
    const date = normDate((document.getElementById('rm2Date') || {}).value || '');
    const time = (document.getElementById('rm2Time') || {}).value || '08:00';
    return {date, time, at: date ? remindAt({[N.title[0]]: 'REMIND|' + date + '|' + time}) : null};
  }
  function rm2Preview(){
    const w = rm2When();
    if(!w.at) return 'تاریخ را درست وارد کنید';
    const wd = (typeof taskDate === 'function' && taskDate(w.date)) || toFa(w.date);
    const rep = rm2.rep === 'daily' ? ' · هر روز، ' + toFa(rm2.repN) + ' نوبت' : rm2.rep === 'weekly' ? ' · هر هفته، ' + toFa(rm2.repN) + ' نوبت' : '';
    const to = rm2.to || [activeUserName()];
    const who = to.length === 1 ? (nameKey(to[0]) === nameKey(activeUserName()) ? 'برای خودم' : 'برای ' + esc(to[0])) : 'برای ' + toFa(to.length) + ' نفر';
    return '<b>' + esc(wd) + '، ساعت ' + toFa(w.time) + '</b> <u>(' + rm2Rel(w.at) + ')</u> · ' + who + rep;
  }
  const canRemind = () => { try{ return canAny('remind.use'); }catch(e){ return true; } };
  const canRemindOthers = () => { try{ return canAny('remind.others'); }catch(e){ return false; } };
  function remindBoxHtml(){
    const me = activeUserName();
    if(!rm2.to) rm2.to = [me];
    if(!canRemindOthers()) rm2.to = [me];
    const at = new Date(Date.now() + 3600000);
    return '<div class="rm2" id="rm2">'
      + '<div class="ab-card">'
      +   '<div class="ab-step"><i>۱</i><b>یادم بنداز که…</b></div>'
      +   '<div class="rm2-topics">' + RM2_TOPICS.map(t => '<button type="button" data-rm2t="' + esc(t) + '">' + esc(t) + '</button>').join('') + '</div>'
      +   '<textarea class="ab-note rm2-text" id="rm2Text" rows="2" placeholder="مثلاً: پیگیری صورت وضعیت شمارهٔ ۳ از کارفرما"></textarea>'
      + '</div>'
      + '<div class="ab-card">'
      + (canRemindOthers()
          ? '<div class="ab-step"><i>۲</i><b>برای چه کسی؟</b><span class="ab-qa"><button type="button" data-rm2me="1">فقط خودم</button></span></div>'
            + '<div class="ab-sel" id="rm2Sel">' + rm2SelHtml() + '</div>'
            + '<label class="ab-q">' + AB_I.search + '<input type="search" id="rm2Q" placeholder="افزودن نفر دیگر…" autocomplete="off"></label>'
            + '<div class="ab-pp rm2-pp" id="rm2PP">' + rm2PeopleHtml() + '</div>'
          : '<div class="ab-step"><i>۲</i><b>برای خودم</b></div><div class="pc-note">یادآور فقط برای خودتان ثبت می‌شود.</div>')
      + '</div>'
      + '<div class="ab-card">'
      +   '<div class="ab-step"><i>۳</i><b>کِی؟</b></div>'
      +   '<div class="ab-qd">' + RM2_Q.map(([k, l]) => '<button type="button" data-rm2q="' + k + '"' + (k === '1h' ? ' class="on"' : '') + '>' + l + '</button>').join('') + '</div>'
      +   '<div class="ab-grid">'
      +     '<div class="field"><label for="rm2Date">تاریخ</label><input type="text" id="rm2Date" class="date-in" value="' + esc(todayShamsi()) + '"></div>'
      +     '<div class="field"><label for="rm2Time">ساعت</label><input type="time" id="rm2Time" value="' + rm2Pad(at.getHours()) + ':' + rm2Pad(at.getMinutes()) + '"></div>'
      +   '</div>'
      +   '<div class="rm2-rep"><span>' + RM2_I.rep + 'تکرار</span>'
      +     [['once','یک‌بار'],['daily','هر روز'],['weekly','هر هفته']].map(([k, l]) => '<button type="button" data-rm2rep="' + k + '" class="' + (rm2.rep === k ? 'on' : '') + '">' + l + '</button>').join('')
      +     '<select id="rm2RepN"' + (rm2.rep === 'once' ? ' hidden' : '') + '>' + [3,5,7,10,14].map(n => '<option value="' + n + '"' + (rm2.repN === n ? ' selected' : '') + '>' + toFa(n) + ' نوبت</option>').join('') + '</select>'
      +   '</div>'
      + '</div>'
      + '<div class="ab-bar"><span class="ab-sum" id="rm2Sum">' + '' + '</span>'
      +   '<button type="button" class="ab-send rm2-send" id="rm2Send">' + RM2_I.bell + '<span>ثبت یادآور</span></button></div>'
      + '<div class="rm2-list" id="rmListPanel">'
      +   '<div class="rm2-tabs"><button type="button" data-rm2v="up" class="on">پیش‌رو<i id="rmListN"></i></button><button type="button" data-rm2v="past">رسیده</button></div>'
      +   '<div id="rmListBody"><div class="empty">در حال دریافت…</div></div>'
      + '</div>'
      + '</div>';
  }
  function rm2SelHtml(){
    const me = activeUserName();
    return (rm2.to || []).map(n => '<span class="ab-s">' + avatarHtml(n, 'xs', true) + '<span>' + esc(nameKey(n) === nameKey(me) ? 'خودم' : n) + '</span>'
      + ((rm2.to || []).length > 1 ? '<button type="button" data-rm2rm="' + esc(n) + '" aria-label="برداشتن">' + AB_I.x + '</button>' : '') + '</span>').join('');
  }
  function rm2PeopleHtml(){
    const q = String(rm2.q || '').trim();
    if(!q) return '';
    const on = new Set((rm2.to || []).map(nameKey));
    const names = listNames().filter(n => (n + ' ' + (roleOf(n) || '')).indexOf(q) !== -1).slice(0, 12);
    return names.length ? names.map(n => '<button type="button" class="ab-p' + (on.has(nameKey(n)) ? ' on' : '') + '" data-rm2p="' + esc(n) + '">'
        + '<span class="ab-pa">' + avatarHtml(n, '', true) + '</span><span class="ab-pt"><b>' + esc(n) + '</b>' + (roleOf(n) ? '<small>' + esc(roleOf(n)) + '</small>' : '') + '</span>'
        + '<i class="ab-pk">' + AB_I.ok + '</i></button>').join('') : '<div class="ab-empty">کسی پیدا نشد.</div>';
  }
  function rm2Sync(){
    const s = document.getElementById('rm2Sum'); if(s) s.innerHTML = rm2Preview();
    const sl = document.getElementById('rm2Sel'); if(sl) sl.innerHTML = rm2SelHtml();
    const pp = document.getElementById('rm2PP'); if(pp) pp.innerHTML = rm2PeopleHtml();
  }
  async function renderRemindList(){
    const body = document.getElementById('rmListBody');
    if(!body) return;
    rm2Sync();
    let all = [];
    try{ all = await loadAllNudges(true); }catch(e){}
    const me = activeUserName();
    const rows = (all || []).filter(r => isRemindRow(r) && (nameKey(pick(r,N.from)) === nameKey(me) || nameKey(pick(r,N.to)) === nameKey(me) || isAdminUser()));
    /* یادآورِ چند نفره: یک ردیف با همهٔ گیرنده‌ها */
    const G = new Map();
    rows.forEach(r => {
      const k = [pick(r,N.from), pick(r,N.title), pick(r,N.msg)].join('¦');
      if(!G.has(k)) G.set(k, {r, to: [], ids: [], at: remindAt(r)});
      const g = G.get(k); g.to.push(pick(r,N.to)); g.ids.push(String(pick(r,N.id)));
      if(pick(r,N.state) === 'خوانده‌شده') g.read = (g.read || 0) + 1;
    });
    const gs = Array.from(G.values()).filter(g => g.at);
    let up = gs.filter(g => g.at.getTime() > Date.now()).sort((a, b) => a.at - b.at);
    /* یادآور تکراری: یک ردیف با شمار نوبت‌ها؛ حذف همه را می‌برد، تعویق فقط نوبت بعدی را */
    const S = new Map();
    up.forEach(g => {
      const rp = remindParts(g.r) || {};
      const k = [pick(g.r,N.from), pick(g.r,N.msg), rp.time, g.to.map(nameKey).sort().join(',')].join('¦');
      if(!S.has(k)){ S.set(k, Object.assign(g, {series: [g]})); return; }
      S.get(k).series.push(g);
    });
    up = Array.from(S.values());
    const past = gs.filter(g => g.at.getTime() <= Date.now()).sort((a, b) => b.at - a.at).slice(0, 30);
    const n = document.getElementById('rmListN'); if(n) n.textContent = up.length ? toFa(up.length) : '';
    const list = rm2.view === 'past' ? past : up;
    if(!list.length){
      body.innerHTML = '<div class="pf2-empty">' + RM2_I.bell + '<b>' + (rm2.view === 'past' ? 'یادآور رسیده‌ای نیست' : 'یادآور پیش‌رویی ندارید') + '</b>'
        + (rm2.view === 'past' ? '' : '<small>از فرم بالا یکی بسازید.</small>') + '</div>';
      return;
    }
    let lastDay = '', h = '';
    list.forEach(g => {
      const dl = rm2DayLabel(g.at);
      if(dl !== lastDay){ h += '<div class="rm2-day">' + dl + '</div>'; lastDay = dl; }
      const rp = remindParts(g.r) || {};
      const mine = nameKey(pick(g.r,N.from)) === nameKey(me);
      const toMe = g.to.length === 1 && nameKey(g.to[0]) === nameKey(me);
      const pending = g.at.getTime() > Date.now();
      const ser = g.series && g.series.length > 1 ? g.series : null;
      const allIds = ser ? ser.reduce((a, x) => a.concat(x.ids), []) : g.ids;
      h += '<div class="rm2-it' + (pending ? '' : ' past') + '" data-rm2ids="' + esc(allIds.join(',')) + '" data-rm2first="' + esc(g.ids.join(',')) + '">'
        + '<span class="rm2-tm"><b>' + toFa(rp.time || '') + '</b><u>' + esc(toFa(rp.date || '').slice(5)) + '</u></span>'
        + '<span class="rm2-bd"><b>' + esc(pick(g.r,N.msg) || '') + '</b>'
        +   '<small>' + (toMe ? 'برای خودم' : '<span class="rm2-av">' + g.to.slice(0, 3).map(x => avatarHtml(x, 'xs', true)).join('') + '</span>'
              + esc(g.to.length === 1 ? g.to[0] : toFa(g.to.length) + ' نفر'))
        +     (!mine ? ' · از ' + esc(pick(g.r,N.from)) : '')
        +     ' · <em>' + rm2Rel(g.at) + '</em>'
        +     (!pending ? (g.read === g.to.length ? ' · <i class="ok">دیده شد</i>' : ' · <i>رسید</i>') : '')
        +     (ser ? ' · <i class="rep">' + RM2_I.rep + toFa(ser.length) + ' نوبت تا ' + esc(toFa((remindParts(ser[ser.length - 1].r) || {}).date || '').slice(5)) + '</i>' : '') + '</small></span>'
        + '<span class="rm2-acts">'
        +   (pending && mine ? '<button type="button" data-rm2sn="1h" title="یک ساعت عقب">+۱س</button><button type="button" data-rm2sn="1d" title="یک روز عقب">+۱ر</button>' : '')
        +   (mine || isAdminUser() ? '<button type="button" class="del" data-rm2del="1" title="حذف" aria-label="حذف">' + RM2_I.trash + '</button>' : '')
        + '</span></div>';
    });
    body.innerHTML = h;
  }
  document.addEventListener('click', async e => {
    const t = e.target;
    if(!t.closest || !t.closest('#rm2')) return;
    const me = activeUserName();
    const tp = t.closest('[data-rm2t]');
    if(tp){ const ta = document.getElementById('rm2Text'); if(ta){ ta.value = tp.dataset.rm2t + (ta.value ? ' — ' + ta.value.replace(/^.*? — /, '') : ': '); ta.focus(); } return; }
    if(t.closest('[data-rm2me]')){ rm2.to = [me]; rm2Sync(); return; }
    const p = t.closest('[data-rm2p]');
    if(p){ const n = p.dataset.rm2p, i = rm2.to.findIndex(x => nameKey(x) === nameKey(n)); if(i === -1) rm2.to.push(n); else if(rm2.to.length > 1) rm2.to.splice(i, 1); rm2Sync(); return; }
    const rm = t.closest('[data-rm2rm]'); if(rm){ rm2.to = rm2.to.filter(x => nameKey(x) !== nameKey(rm.dataset.rm2rm)); if(!rm2.to.length) rm2.to = [me]; rm2Sync(); return; }
    const q = t.closest('[data-rm2q]');
    if(q){
      const di = document.getElementById('rm2Date'), ti = document.getElementById('rm2Time'), td = todayShamsi(), k = q.dataset.rm2q;
      if(k === '1h'){ const d = new Date(Date.now() + 3600000); di.value = td; ti.value = rm2Pad(d.getHours()) + ':' + rm2Pad(d.getMinutes()); }
      if(k === 'eod'){ di.value = td; ti.value = '17:00'; }
      if(k === 'tom'){ di.value = faAddDays(td, 1); ti.value = '08:00'; }
      if(k === '3d'){ di.value = faAddDays(td, 3); ti.value = '08:00'; }
      if(k === '7d'){ di.value = faAddDays(td, 7); ti.value = '08:00'; }
      document.querySelectorAll('#rm2 [data-rm2q]').forEach(x => x.classList.toggle('on', x === q));
      rm2Sync(); return;
    }
    const rp = t.closest('[data-rm2rep]');
    if(rp){ rm2.rep = rp.dataset.rm2rep; document.querySelectorAll('#rm2 [data-rm2rep]').forEach(x => x.classList.toggle('on', x === rp));
      const s = document.getElementById('rm2RepN'); if(s) s.hidden = rm2.rep === 'once'; rm2Sync(); return; }
    const v = t.closest('[data-rm2v]');
    if(v){ rm2.view = v.dataset.rm2v; document.querySelectorAll('#rm2 [data-rm2v]').forEach(x => x.classList.toggle('on', x === v)); renderRemindList(); return; }
    const it = t.closest('[data-rm2ids]');
    const ids = it ? it.dataset.rm2ids.split(',').filter(Boolean) : [];
    if(t.closest('[data-rm2del]') && ids.length){
      if(!(await askConfirm('حذف یادآور', 'این یادآور' + (ids.length > 1 ? ' (' + toFa(ids.length) + ' ردیف، همهٔ نوبت‌ها و گیرنده‌ها)' : '') + ' حذف شود؟', 'حذف کن'))) return;
      for(const id of ids){ try{ await sendAction({action:'delete', target:'nudge', id}); }catch(e2){} }
      if(typeof invalidateNudges === 'function') invalidateNudges();
      renderRemindList(); return;
    }
    const sn = t.closest('[data-rm2sn]');
    if(sn && ids.length){
      const first = (it.dataset.rm2first || '').split(',').filter(Boolean);
      if(first.length) ids.splice(0, ids.length, ...first);
      const row = (await loadAllNudges(false) || []).find(r => String(pick(r,N.id)) === ids[0]);
      const at = row && remindAt(row); if(!at) return;
      at.setTime(at.getTime() + (sn.dataset.rm2sn === '1h' ? 3600000 : 86400000));
      const j = g2j(at.getFullYear(), at.getMonth() + 1, at.getDate());
      const nd = toFa(j[0] + '/' + rm2Pad(j[1]) + '/' + rm2Pad(j[2])), nt = rm2Pad(at.getHours()) + ':' + rm2Pad(at.getMinutes());
      sn.disabled = true;
      for(const id of ids){ try{ await supaFetch('nudges?id=eq.' + encodeURIComponent(id), {method:'PATCH', body:{title: 'REMIND|' + nd + '|' + nt}}); }catch(e2){} }
      if(typeof invalidateNudges === 'function') invalidateNudges();
      renderRemindList(); return;
    }
    if(t.closest('#rm2Send')){
      if(rm2.busy) return;
      const text = String((document.getElementById('rm2Text') || {}).value || '').trim();
      const w = rm2When(), to = (rm2.to && rm2.to.length) ? rm2.to.slice() : [me];
      if(!text){ showDialog('warn','متن خالی است','بنویسید یادآور دربارهٔ چیست.'); return; }
      if(!w.at){ showDialog('warn','تاریخ نامعتبر','تاریخ را به شکل ۱۴۰۵/۰۶/۳۰ وارد کنید.'); return; }
      if(w.at.getTime() < Date.now() - 60000 && !(await askConfirm('زمان گذشته است', 'این زمان گذشته؛ یادآور فوراً می‌رسد. ثبت شود؟', 'ثبت کن'))) return;
      const times = rm2.rep === 'once' ? 1 : (parseInt((document.getElementById('rm2RepN') || {}).value, 10) || rm2.repN);
      const step = rm2.rep === 'weekly' ? 7 : 1;
      const b = document.getElementById('rm2Send'); rm2.busy = true; if(b){ b.disabled = true; b.lastChild.textContent = 'در حال ثبت…'; }
      let failed = 0;
      for(let k = 0; k < times; k++){
        const d = k ? faAddDays(toFa(w.date), k * step) : w.date;
        for(const who of to){
          const ok = await nudgeTo(who, 'یادآور', 'REMIND|' + normDate(d) + '|' + w.time, text, '', {from: me});
          if(!ok) failed++;
        }
      }
      rm2.busy = false; if(b){ b.disabled = false; b.lastChild.textContent = 'ثبت یادآور'; }
      if(failed){ showDialog('err','ثبت ناقص', lastServerError || 'بعضی یادآورها ثبت نشد.'); return; }
      document.getElementById('rm2Text').value = '';
      try{ shrToast(times > 1 ? toFa(times) + ' نوبت یادآور ثبت شد.' : 'یادآور ثبت شد — ' + rm2Rel(w.at) + '.'); }catch(e2){}
      if(typeof invalidateNudges === 'function') invalidateNudges();
      rm2.view = 'up'; renderRemindList();
    }
  });
  document.addEventListener('input', e => {
    if(!e.target) return;
    if(e.target.id === 'rm2Q'){ rm2.q = e.target.value; const pp = document.getElementById('rm2PP'); if(pp) pp.innerHTML = rm2PeopleHtml(); }
    if(e.target.id === 'rm2Date' || e.target.id === 'rm2Time'){ const s = document.getElementById('rm2Sum'); if(s) s.innerHTML = rm2Preview(); }
  });
  document.addEventListener('change', e => {
    if(e.target && ['rm2Date','rm2Time','rm2RepN'].indexOf(e.target.id) !== -1){ if(e.target.id === 'rm2RepN') rm2.repN = parseInt(e.target.value, 10) || 5; const s = document.getElementById('rm2Sum'); if(s) s.innerHTML = rm2Preview(); }
  });
  document.addEventListener('input', e => {
    const inp = e.target.closest('#mtManualA, #mtManualB');
    if(!inp) return;
    const slot = inp.id === 'mtManualA' ? 'A' : 'B';
    mtSkill[slot] = '';
    const box = document.getElementById(slot === 'A' ? 'mtSkA' : 'mtSkB');
    if(box) box.innerHTML = mtSkillsHtml(slot, inp.value.trim());
  });
  document.addEventListener('click', e => {
    const sk = e.target.closest('[data-mt-sk]');
    if(!sk) return;
    const slot = sk.dataset.mtSk;
    mtSkill[slot] = sk.dataset.v || '';
    const box = sk.closest('.mt-sk');
    if(box) Array.from(box.querySelectorAll('.mt-skc')).forEach(b2 =>
      b2.classList.toggle('on', b2 === sk));
  });

  document.addEventListener('click', async e => {
    const pk = e.target.closest('[data-rmd-pick]');
    if(pk){
      const n = pk.dataset.rmdPick;
      if(!remindPicks.size) document.querySelectorAll('#rmBox .nd-p.on').forEach(x => remindPicks.add(x.dataset.rmdPick));
      if(remindPicks.has(n)) remindPicks.delete(n); else remindPicks.add(n);
      pk.classList.toggle('on', remindPicks.has(n));
      return;
    }
    const q = e.target.closest('[data-rmd-q]');
    if(q){
      const di = document.getElementById('rmDate'), ti = document.getElementById('rmTime');
      const pad = x => String(x).padStart(2,'0');
      const t = todayShamsi();
      const k = q.dataset.rmdQ;
      if(k === '1h'){ const d = new Date(Date.now() + 3600000); di.value = t; ti.value = pad(d.getHours()) + ':' + pad(d.getMinutes()); }
      if(k === 'eod'){ di.value = t; ti.value = '17:00'; }
      if(k === 'tom'){ di.value = faAddDays(t, 1); ti.value = '08:00'; }
      if(k === '3d'){ di.value = faAddDays(t, 3); ti.value = '08:00'; }
      if(k === '7d'){ di.value = faAddDays(t, 7); ti.value = '08:00'; }
      document.querySelectorAll('#rmBox [data-rmd-q]').forEach(x => x.classList.toggle('on', x === q));
      return;
    }
    const rpT = e.target.closest('#rmPanelToggle');
    if(rpT){
      const p = document.getElementById('rmPanel');
      const op = p.classList.toggle('open');
      p.querySelector('.tt-arrow').textContent = op ? '▴' : '▾';
      return;
    }
    if(e.target.closest('#rmListToggle')){
      const p = document.getElementById('rmListPanel');
      const op = p.classList.toggle('open');
      p.querySelector('.tt-arrow').textContent = op ? '▴' : '▾';
      return;
    }
    const del = e.target.closest('[data-rmd-del]');
    if(del){
      const okc = await askConfirm('حذف یادآور', 'این یادآور حذف شود؟', 'حذف کن');
      if(!okc) return;
      del.disabled = true;
      await sendAction({action:'delete', target:'nudge', id: del.dataset.rmdDel});
      if(typeof invalidateNudges === 'function') invalidateNudges();
      renderRemindList();
      return;
    }
    if(e.target.closest('#rmSend')){
      const btn = e.target.closest('#rmSend');
      const me = activeUserName();
      const text = (document.getElementById('rmText').value || '').trim();
      const date = normDate(document.getElementById('rmDate').value || '');
      const time = document.getElementById('rmTime').value || '08:00';
      let to = Array.from(remindPicks);
      if(!to.length) to = Array.from(document.querySelectorAll('#rmBox .nd-p.on')).map(x => x.dataset.rmdPick);
      if(!to.length) to = [me];
      if(!text){ showDialog('warn','متن خالی است','بنویسید یادآور دربارهٔ چیست.'); return; }
      if(!date){ showDialog('warn','تاریخ نامعتبر','تاریخ را به شکل ۱۴۰۵/۰۶/۳۰ وارد کنید.'); return; }
      const at = remindAt({[N.title[0]]: 'REMIND|' + date + '|' + time});
      if(at && at.getTime() < Date.now() - 60000){
        const go = await askConfirm('زمان گذشته است', 'این زمان گذشته؛ یادآور فوراً می‌رسد. ثبت شود؟', 'ثبت کن');
        if(!go) return;
      }
      btn.disabled = true; btn.textContent = 'در حال ثبت…';
      let failed = 0;
      for(const w of to){
        const ok = await nudgeTo(w, 'یادآور', 'REMIND|' + date + '|' + time, text, '', {from: me});
        if(!ok) failed++;
      }
      btn.disabled = false; btn.textContent = 'ثبت یادآور';
      if(failed){ showDialog('err','ثبت ناقص', lastServerError || 'بعضی یادآورها ثبت نشد.'); return; }
      document.getElementById('rmText').value = '';
      remindPicks.clear();
      try{ msg('ok', 'یادآور برای ' + toFa(to.length) + ' نفر ثبت شد.'); }catch(err){}
      if(typeof invalidateNudges === 'function') invalidateNudges();
      renderRemindList();
    }
  });

  /* واکنش‌ها: پسند، نپسند، و شکلک (پیام «e:❤️»). هر نفر روی هر
     نظر یا پیام فقط یک واکنش دارد؛ تازه‌ترین ردیفش حساب است. */
  const RX_EMOJIS = ['❤️','😂','😮','😢','🙏','👏','🔥','✅'];
  let reactCache = new Map();          // شناسه ← {like:Map(نام→ردیف), dislike:Map, emo:Map(شکلک→Map)}
  const rxEmpty = () => ({like:new Map(), dislike:new Map(), emo:new Map()});
  const rxType = t => t === 'like' || t === 'dislike' || /^e:.+/.test(t);
  function rxMapOf(x, type, make){
    if(type === 'like' || type === 'dislike') return x[type];
    const e = type.slice(2);
    if(!x.emo.has(e) && make) x.emo.set(e, new Map());
    return x.emo.get(e);
  }
  function buildReactCache(all){
    const latest = new Map();          // شناسه|نفر ← ردیف
    (all || []).filter(isReactRow).forEach(r => {
      const cid = String(pick(r,N.itemId) || '');
      const who = nameKey(pick(r,N.from));
      if(!cid || !who) return;
      const k = cid + '|' + who;
      const prev = latest.get(k);
      if(!prev || String(pick(r,N.time)).localeCompare(String(pick(prev,N.time))) >= 0) latest.set(k, r);
    });
    const m = new Map();
    latest.forEach(r => {
      const t = String(pick(r,N.msg) || '').trim();
      if(!rxType(t)) return;
      const cid = String(pick(r,N.itemId));
      if(!m.has(cid)) m.set(cid, rxEmpty());
      rxMapOf(m.get(cid), t, true).set(pick(r,N.from), r);
    });
    reactCache = m;
  }
  function reactOpsHtml(cid){
    const me = activeUserName();
    const rc = reactCache.get(String(cid)) || rxEmpty();
    const has = (mp) => Array.from(mp.keys()).some(n => nameKey(n) === nameKey(me));
    const names = mp => Array.from(mp.keys()).join('، ');
    const btn = (type, mp, icon, label, cls) =>
      '<button type="button" class="cm-react ' + cls + (has(mp) ? ' on' : '') + '" '
      + 'data-cm-react="' + esc(type) + '" data-cid="' + esc(cid) + '" '
      + 'aria-pressed="' + has(mp) + '" '
      + 'title="' + esc(label + (mp.size ? ' — ' + names(mp) : '')) + '">'
      + icon + (mp.size ? '<span>' + toFa(mp.size) + '</span>' : '') + '</button>';
    const emo = Array.from(rc.emo.entries()).filter(([, mp]) => mp.size)
      .sort((a, b) => b[1].size - a[1].size)
      .map(([e, mp]) => btn('e:' + e, mp, '<i class="rx-e">' + esc(e) + '</i>', e, 'emo')).join('');
    return '<span class="rx-set">'
      + btn('like', rc.like,
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 11v9H4v-9h3z"/><path d="M7 11l4-7c1.1 0 2 .9 2 2v4h5.2a2 2 0 0 1 2 2.3l-1.2 6.4A2 2 0 0 1 17 20H7"/></svg>',
        'پسند', 'like')
      + btn('dislike', rc.dislike,
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 13V4h3v9h-3z"/><path d="M17 13l-4 7c-1.1 0-2-.9-2-2v-4H5.8a2 2 0 0 1-2-2.3L5 5.3A2 2 0 0 1 7 4h10"/></svg>',
        'نپسند', 'dislike')
      + emo
      + '<span class="rx-addw"><button type="button" class="rx-add" data-rx-add aria-label="افزودن شکلک" title="واکنش با شکلک">'
      +   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="12" r="8"/><path d="M8 14.2c.8 1 1.8 1.5 3 1.5s2.2-.5 3-1.5"/><path d="M8.5 9.5h.01M13.5 9.5h.01"/><path d="M20 3v4M18 5h4"/></svg></button>'
      +   '<span class="rx-pop" role="menu">'
      +     RX_EMOJIS.map(e => '<button type="button" role="menuitem" data-cm-react="e:' + esc(e) + '" data-cid="' + esc(cid) + '"'
              + (has(rc.emo.get(e) || new Map()) ? ' class="on"' : '') + '>' + esc(e) + '</button>').join('')
      +   '</span></span>'
      + '</span>';
  }
  // باز و بسته کردن جعبهٔ شکلک
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-rx-add]');
    document.querySelectorAll('.rx-addw.open').forEach(w => { if(!a || w !== a.parentElement) w.classList.remove('open'); });
    if(!a) return;
    e.preventDefault(); e.stopPropagation();
    const w = a.parentElement;
    w.classList.toggle('open');
    if(w.classList.contains('open')){
      // اگر جعبه از لبهٔ صفحه بیرون بزند، به سمت دیگر می‌رود
      const pop = w.querySelector('.rx-pop');
      pop.style.transform = '';
      const p = pop.getBoundingClientRect();
      const dx = p.left < 8 ? 8 - p.left : (p.right > innerWidth - 8 ? innerWidth - 8 - p.right : 0);
      if(dx) pop.style.transform = 'translateX(' + Math.round(dx) + 'px)';
      w.classList.remove('down');
      const sc = w.closest('.chat-wrap, .cm-panel, .modal-body');
      const topLim = sc ? sc.getBoundingClientRect().top : 0;
      if(p.top < topLim + 4) w.classList.add('down');
    }
  }, true);
  function rxRowById(cid){
    return cmRowById(cid) || (allMessages || []).find(x => String(pick(x,N.id)) === String(cid));
  }
  let reactBusy = false;
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-cm-react]');
    if(!b) return;
    e.preventDefault(); e.stopPropagation();
    if(reactBusy) return;
    const me = activeUserName();
    if(!me){ showDialog('warn','ابتدا وارد شوید','برای واکنش باید نام کاربری انتخاب شده باشد.'); return; }
    const cid = b.dataset.cid, type = b.dataset.cmReact;
    if(!rxType(type)) return;
    const rc = reactCache.get(String(cid)) || rxEmpty();
    const mineOf = mp => { for(const [n, r] of (mp || [])) if(nameKey(n) === nameKey(me)) return r; return null; };
    const same = mineOf(rxMapOf(rc, type, false));
    const olds = [rc.like, rc.dislike, ...rc.emo.values()].map(mineOf).filter(Boolean);
    const row = rxRowById(cid);
    const box = b.closest('.cm-panel');
    const inChat = !!b.closest('#msgList');
    const set = b.closest('.rx-set');

    // نمایش فوری، بعد ثبت
    if(!reactCache.has(String(cid))) reactCache.set(String(cid), rxEmpty());
    const x = reactCache.get(String(cid));
    [x.like, x.dislike, ...x.emo.values()].forEach(mp => { for(const n of Array.from(mp.keys())) if(nameKey(n) === nameKey(me)) mp.delete(n); });
    if(!same) rxMapOf(x, type, true).set(me, {__tmp:true});
    if(set) set.outerHTML = reactOpsHtml(cid);

    reactBusy = true;
    try{
      for(const old of olds){
        const oid = pick(old,N.id);
        if(oid) await sendAction({action:'delete', target:'nudge', id: oid});
      }
      if(!same){
        await nudgeTo(row ? (pick(row,N.from) || me) : me, 'واکنش', 'REACT', type, cid, {from: me});
      }
      if(inChat){
        await loadMessages(true);
        lastChatSig = '';
        renderMessages(document.getElementById('msgTo').value || '');
      }else{
        await loadComments(true);
        if(box){
          const kk = String(box.dataset.cmp || '').split(CM_SEP);
          if(kk[1]){ box.__cmHtml = ''; cmRedraw(box, kk[0], kk[1]); }
        }
      }
    }catch(err){
      showDialog('warn','واکنش ثبت نشد', friendlyErr(err));
    }finally{ reactBusy = false; }
  });
  /* نظرِ ابلاغ، یک ردیف است نه چند ردیف. نام‌ها با این نشانگر در
     متن می‌آیند تا هنگام نمایش با عکس رندر شوند و در جدول هم به
     شکل متن خوانا باقی بمانند. */
  const ASSIGN_MARK = '\u2063ابلاغ\u2063';
  function assignParts(txt){
    const i = String(txt || '').indexOf(ASSIGN_MARK);
    if(i < 0) return null;
    return {
      text: String(txt).slice(0, i),
      names: String(txt).slice(i + ASSIGN_MARK.length)
        .split('|').map(x => x.trim()).filter(Boolean)
    };
  }
  const CM_SEP = '\u00a6';
  let commentCache = {t:0, rows:[]};
  const CM_TTL = 5 * 60 * 1000;

  function cmParts(r){
    const raw = String(pick(r,N.title) || '').replace(CM_SEP + 'TAG', '');
    const a = raw.split(CM_SEP);
    return {target: a[0] || '', parent: a[1] || '', itemTitle: a[2] || '',
            edited: a[3] === '1', removed: a[3] === 'X'};
  }

  async function loadComments(force){
    if(!force && commentCache.t && (Date.now() - commentCache.t) < CM_TTL) return commentCache.rows;
    const all = await loadAllNudges(force);
    /* نظرهای تکراری (همان مورد، همان نویسنده، همان متن، همان روز) یک
       بار نشان داده می‌شوند؛ تکرارهای قبلیِ یادداشت‌های خودکار هم پنهان
       می‌شوند. */
    const seenK = new Set();
    const rowsC = (all || []).filter(r => pick(r,N.kind) === COMMENT_KIND && !cmParts(r).removed && !cmIsAuto(r))
      .filter(r => {
        const k = [pick(r,N.itemId), nameKey(pick(r,N.from) || ''),
                   String(pick(r,N.msg) || '').replace(/\s+/g,' ').trim(),
                   String(pick(r,N.date) || '')].join('\u0001');
        if(seenK.has(k)) return false;
        seenK.add(k);
        return true;
      });
    commentCache = {t: Date.now(), rows: rowsC};
    try{ buildReactCache(all); }catch(e){}
    cmIndex = null;
    return commentCache.rows;
  }

  /* یک بار روی نظرها می‌رویم و همه چیز را در دو نگاشت می‌ریزیم؛
     بعد از آن، شمارش هر کارت یک جست‌وجوی ساده است. */
  let cmIndex = null;
  const cmKey = (target, id) => String(target) + '\u0000' + String(id);
  /* یادداشت خودکار گردش (ابلاغ، واگذاری بررسی، برگشت برای اصلاح) نظر نیست: در شمار نظرها و «آخرین نظرها» نمی‌آید
     (در نخ نظرها همان ردیف رویداد کوتاه می‌ماند) */
  function cmIsSys(r){ const m = String(pick(r,N.msg) || ''); try{ if(assignParts(m)) return true; }catch(e){}
    return /^بررسی داخلی به .+ واگذار شد|^نیاز به اصلاح دارد|این مورد را برای بررسی داخلی ابلاغ کرد/.test(m); }
  window.cmIsSys = cmIsSys;
  /* یادداشت‌های خودکار گردش (ابلاغ برای بررسی داخلی، واگذاری بررسی، «نیاز به اصلاح دارد.» بی‌دلیل) دیگر ساخته نمی‌شوند
     و ردیف‌های قدیمی‌شان هیچ‌جا نمی‌آیند (نخ نظرها، شمار، اعلان‌ها)؛ به‌جایش خودِ شخص اعلان مستقیم می‌گیرد */
  function cmIsAuto(r){ const m = String(pick(r,N.msg) || ''); try{ if(assignParts(m)) return true; }catch(e){}
    return /این مورد را برای بررسی داخلی ابلاغ کرد|^بررسی داخلی به .+ واگذار شد|^نیاز به اصلاح دارد\.\s*\(/.test(m); }
  window.cmIsAuto = cmIsAuto;
  function buildCmIndex(){
    const byKey = new Map(), cnt = new Map();
    (commentCache.rows || []).forEach(r => {
      const k = cmKey(cmParts(r).target, pick(r,N.itemId) || '');
      if(!byKey.has(k)) byKey.set(k, []);
      byKey.get(k).push(r);
      if(!cmIsSys(r)) cnt.set(k, (cnt.get(k) || 0) + 1);
    });
    cmIndex = {byKey, cnt};
  }
  function commentsOf(target, id){
    if(!cmIndex) buildCmIndex();
    return cmIndex.byKey.get(cmKey(target, id)) || [];
  }
  function commentCount(target, id){
    if(!cmIndex) buildCmIndex();
    return cmIndex.cnt.get(cmKey(target, id)) || 0;
  }
  /* یادداشت خودکار (ابلاغ، واگذاری بررسی) فقط یک بار ثبت شود: اگر
     همین متن امروز روی همین مورد ثبت شده، دوباره نمی‌رود. */
  function autoNoteExists(id, message){
    const rows = (commentCache && commentCache.rows) || [];
    const today = todayShamsi();
    const norm = v => String(v || '').replace(/\s+/g, ' ').trim();
    return rows.some(r => String(pick(r,N.itemId) || '') === String(id)
      && norm(pick(r,N.msg)) === norm(message)
      && (!pick(r,N.date) || String(pick(r,N.date)) === String(today) || true));
  }

  /* تعداد تلنگرهای زده‌شده روی یک مورد (نه نظر، نه پیام) */
  function nudgeCountOf(id){
    if(!id) return 0;
    const rows = (nudgeCache && nudgeCache.rows) || [];
    let n = 0;
    rows.forEach(r => {
      if(String(pick(r,N.itemId) || '') !== String(id)) return;
      const k = pick(r,N.kind);
      if(k === COMMENT_KIND || k === MSG_KIND) return;
      if((typeof isReactRow === 'function' && isReactRow(r)) || (typeof isTbRow === 'function' && isTbRow(r))) return;
      if(typeof isRemindRow === 'function' && isRemindRow(r)) return;
      // تگ‌کردن در نظر، تلنگر نیست
      if(isMentionRow(r)) return;
      /* همان استثناهای نخ تلنگرها (nudgesOf): اعلان تگ در نظر و اعلان خودکار واگذاری بررسی تلنگر نیستند —
         پیش‌تر شمرده می‌شدند و روی «تلنگر» عدد می‌آمد در حالی که تلنگری نبود */
      const ms = String(pick(r,N.msg) || '');
      if(String(pick(r,N.title) || '').indexOf(CM_SEP + 'TAG') !== -1 || ms.indexOf('در نظرات شما را تگ کرد') === 0 || /بررسی داخلی این مورد را به شما سپرد|این مورد را برای بررسی داخلی ابلاغ کرد/.test(ms)) return;
      n++;
    });
    return n;
  }

  const CM_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" '
    + 'stroke-linecap="round" stroke-linejoin="round">'
    + '<path d="M20 15a2 2 0 01-2 2H8l-4 4V5a2 2 0 012-2h12a2 2 0 012 2z"/></svg>';
  const SH_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" '
    + 'stroke-linecap="round" stroke-linejoin="round">'
    + '<circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/>'
    + '<path d="M8.3 10.8l7.4-4.3M8.3 13.2l7.4 4.3"/></svg>';
  const BELL_ICON_SM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" '
    + 'stroke-linecap="round" stroke-linejoin="round">'
    + '<path d="M18 8a6 6 0 10-12 0c0 7-3 8-3 8h18s-3-1-3-8"/>'
    + '<path d="M13.7 21a2 2 0 01-3.4 0"/></svg>';

  const DH_TBL = {statement:'statements', contract:'contracts', letter:'letters', minute:'minutes', design:'designs', task:'tasks'};
  /* نوار زیر هر کارت: نظرات + تلنگر + اشتراک‌گذاری */
  function commentBarHtml(target, id, itemTitle, opts){
    const o = opts || {};
    // بدون شناسه هم نوار می‌آید تا دکمهٔ تلنگر و اشتراک از دست نرود
    if(!id && !o.owner) return '';
    const n = id ? commentCount(target, id) : 0;
    return '<div class="cm-bar">'
      + (id
          ? '<button type="button" class="cm-act cm-open" '
            + 'data-cm-target="' + esc(target) + '" data-cm-id="' + esc(id) + '" '
            + 'data-cm-title="' + esc(itemTitle || '') + '" '
            + 'data-cm-owner="' + esc(o.owner || '') + '" title="نظرات">'
            + CM_ICON + '<span>نظرات</span>'
            + (n ? '<span class="cm-n">' + toFa(n) + '</span>' : '')
            + '</button>'
          : '')
      + ((o.owner || id)
          ? '<button type="button" class="cm-act" title="' + (o.owner ? 'تلنگر به ' + esc(o.owner) : 'تلنگر') + '" '
            + 'data-nudge-to="' + esc(o.owner) + '" data-nudge-kind="' + esc(target) + '" '
            + 'data-nudge-id="' + esc(id) + '" data-nudge-title="' + esc(itemTitle || '') + '">'
            + BELL_ICON_SM + '<span>تلنگر</span>'
            + (function(){ const k = nudgeCountOf(id);
                return k ? '<span class="cm-n nd-n">' + toFa(k) + '</span>' : ''; })()
            + '</button>'
          : '')
      + (function(){
          /* فایل‌های خودِ سند و طرف مقابل (گیرندهٔ پیش‌فرض) از روی ردیف سند */
          let files = o.files || '', party = o.party || '';
          try{
            if(id && (!files || !party) && typeof ADM_LIVE_KINDS !== 'undefined' && ADM_LIVE_KINDS.indexOf(target) !== -1){
              const row = admRowById(id);
              if(row){ if(!files) files = admFilesTxt(target, row); if(!party) party = admParty(target, row) || ''; }
            }
          }catch(e){}
          return '<button type="button" class="cm-act cm-share" title="اشتراک‌گذاری" '
            + 'data-share-title="' + esc(itemTitle || '') + '" '
            + 'data-share-body="' + esc(o.shareBody || '') + '" '
            + 'data-share-files="' + esc(files) + '" '
            + 'data-share-link="' + esc(o.link || '') + '" data-share-party="' + esc(party) + '">';
        })()
      +   SH_ICON + '<span>اشتراک</span></button>'
      /* ویرایش فیلدهای فعالیت (عنوان، مسئول، محل، موعد…) از خود کارت؛ همان فرم ویرایش فهرست فعالیت‌ها */
      + (function(){ try{ if(target !== 'task' || !id || !canEditTask()) return ''; const r0 = taskById(id); if(!r0 || r0.__adm || r0.__admKind) return '';
          return '<button type="button" class="cm-act cm-edit" data-tkedit="' + esc(id) + '" title="ویرایش فعالیت"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg><span>ویرایش</span></button>'; }catch(e){ return ''; } })()
      /* سابقهٔ تغییرات همین سند (فقط ادمین؛ از audit_log) */
      + (id && DH_TBL[target] && (function(){ try{ return isAdminUser(); }catch(e){ return false; } })()
          ? '<button type="button" class="cm-act" data-dochist="' + esc(target) + '|' + esc(id) + '" data-dochist-t="' + esc(itemTitle || '') + '" title="سابقهٔ تغییرات این سند">'
            + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/></svg><span>سابقه</span></button>' : '')
      + (id && window.extIsExt && window.extIsExt() ? '<button type="button" class="cm-act cm-sug" data-sugsend="' + esc(id) + '" data-sugkind="' + esc(target) + '" data-sugtitle="' + esc(itemTitle || '') + '">'
          + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg><span>پیشنهاد اصلاح</span></button>' : '')
      + (id && window.sugCountFor && window.sugCountFor(id) && !(window.extIsExt && window.extIsExt()) ? '<span class="cm-act cm-sugn" title="پیشنهاد اصلاح باز">✎ ' + toFa(window.sugCountFor(id)) + '</span>' : '')
      + '</div>'
      + (id ? '<div class="cm-panel" hidden data-cmp="'
              + esc(target) + CM_SEP + esc(id) + '"></div>' : '');
  }

  /* تاریخ شمسی ثبت نظر — برای اجازهٔ ویرایش تا پایان همان روز */
  function cmDayFa(r){
    const d = String(pick(r,N.date) || '').trim();
    if(d) return normDate(d) || d;
    return normDate(stampFa(pick(r,N.time)) || '') || '';
  }
  /* حذف: نویسنده هر وقت بخواهد، حتی نظرهای قدیمی. ادمین هم همیشه. */
  function canDeleteComment(r){
    if(isAdminUser()) return true;
    try{ if(can('comment.delAny')) return true; }catch(e){}
    return nameKey(pick(r,N.from)) === nameKey(activeUserName());
  }
  /* ویرایش: نویسنده تا پایان همان روزِ ثبت. ادمین همیشه. */
  function canEditComment(r){
    const me = activeUserName();
    if(isAdminUser()) return true;
    try{ if(can('comment.delAny')) return true; }catch(e){}
    if(nameKey(pick(r,N.from)) !== nameKey(me)) return false;
    const d = cmDayFa(r);
    return !d || d === todayShamsi();
  }

  const PEN_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" '
    + 'stroke-linecap="round" stroke-linejoin="round">'
    + '<path d="M4 20h4l10-10-4-4L4 16z"/><path d="M14 6l4 4"/></svg>';
  const BIN_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" '
    + 'stroke-linecap="round" stroke-linejoin="round">'
    + '<path d="M5 7h14"/><path d="M9 7V5h6v2"/><path d="M7 7l1 13h8l1-13"/>'
    + '<path d="M10 11v6M14 11v6"/></svg>';

  /* تلنگرهای ثبت‌شده روی همین مورد */
  function nudgesOf(target, id){
    return ((typeof nudgeCache !== 'undefined' ? nudgeCache.rows : []) || []).filter(r =>
      pick(r,N.kind) === target &&
      String(pick(r,N.itemId) || '') === String(id) &&
      // تلنگرهای «تگ» تکرارِ همان نظرند و در نخ نمایش داده نمی‌شوند
      String(pick(r,N.title) || '').indexOf(CM_SEP + 'TAG') === -1 &&
      String(pick(r,N.msg) || '').indexOf('در نظرات شما را تگ کرد') !== 0 &&
      /* اعلانِ خودکارِ واگذاری بررسی، فقط در زنگوله؛ یادداشتِ همان
         واگذاری جداگانه در نظرها ثبت می‌شود و این تکرار بود */
      !/بررسی داخلی این مورد را به شما سپرد/.test(String(pick(r,N.msg) || '')));
  }

  const cmShort = n => String(n || '').replace(/^(آقای|خانم|مهندس)\s+/, '');
  const CM_SEND_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12L4 4l3 8-3 8z"/><path d="M7 12h6"/></svg>';
  const CM_CLOCK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';

  /* تلنگر داخل نخ: کارت جدا با همان زبان پنجرهٔ تلنگر (فوریت، مهلت، فرستنده ← گیرنده) */
  function cmNudgeHtml(r){
    const id2 = esc(pick(r,N.id) || '');
    const p = ndParse(pick(r,N.msg));
    const from = pick(r,N.from) || 'نامشخص', to = pick(r,N.to) || '';
    const t = pick(r,N.time);
    const cls = p.urg === 'فوری' ? ' f' : p.urg === 'مهم' ? ' m' : '';
    return '<div class="cm-item nudge cm3-nd' + cls + '" data-cmid="' + id2 + '">'
      + '<div class="cm3-ndh">'
      +   '<span class="cm3-ndi">' + BELL_ICON_SM + '</span>'
      +   '<span class="cm3-ndw"><small>تلنگر</small><span><b>' + esc(cmShort(from)) + '</b>'
      +     (to ? '<i>←</i><b>' + esc(cmShort(to)) + '</b>' : '') + '</span></span>'
      +   (p.urg ? '<em class="cm3-urg' + cls + '">' + p.urg + '</em>' : '')
      +   (isAdminUser() ? '<button type="button" class="cm-ic rm" data-cm-del="' + id2 + '" title="حذف" aria-label="حذف">' + BIN_ICON + '</button>' : '')
      + '</div>'
      + '<div class="cm3-ndt">' + esc(p.text) + '</div>'
      + '<div class="cm3-ndf">'
      +   (p.dl ? '<span class="cm3-dl">' + CM_CLOCK_ICON + 'مهلت پاسخ: ' + esc(p.dl) + '</span>' : '')
      +   '<span class="cm-t">' + esc(clockOf(t) || '') + (clockOf(t) ? ' · ' : '') + esc(stampFa(t) || '') + '</span>'
      + '</div></div>';
  }

  /* زمان کوتاه: ساعت، و برای روزهای قبل ماه/روز */
  function cmWhen(t){
    const c = clockOf(t) || '', d = String(stampFa(t) || '');
    const today = (function(){ try{ return String(stampFa(new Date().toISOString()) || ''); }catch(e){ return ''; } })();
    if(d && d === today) return c || d;
    const md = d.replace(/^[۰-۹0-9]{4}\//, '');
    return md + (c ? ' · ' + c : '');
  }
  function cmItemHtml(r, isReply, mine, isNudge){
    if(isNudge) return cmNudgeHtml(r);
    const who = pick(r,N.from) || 'نامشخص';
    const t = pick(r,N.time);
    const id2 = esc(pick(r,N.id) || '');
    /* پیام‌های خودکار گردش (ابلاغ، واگذاری بررسی، نیاز به اصلاح): یک ردیف رویداد کوتاه، نه حباب نظر با جملهٔ ماشینی */
    { const msg = String(pick(r,N.msg) || ''), ap = assignParts(msg);
      let verb = '', names = [], why = '';
      if(ap){ verb = 'برای بررسی داخلی ابلاغ کرد'; names = ap.names || []; }
      else { let m = msg.match(/^بررسی داخلی به (.+?) واگذار شد/); if(m){ verb = 'بررسی را سپرد به'; names = m[1].split(/[،,]\s*/).map(x => x.trim()).filter(Boolean); }
        else if((m = msg.match(/^نیاز به اصلاح دارد[:.]?\s*([^()]*)/))){ verb = 'برای اصلاح برگرداند'; why = (m[1] || '').trim(); } }
      if(verb){
        return '<div class="cm-ev" data-cmid="' + id2 + '"><span class="cm-ev-d"></span><span class="cm-ev-t"><b>' + esc(mine ? 'شما' : cmShort(who)) + '</b> ' + verb + '</span>'
          + (names.length ? '<span class="cm-ev-n">' + names.map(n => '<span class="cm-as">' + avatarHtml(n, 'xs', true) + '<u>' + esc(cmShort(n)) + '</u></span>').join('') + '</span>' : '')
          + (why ? '<q class="cm-ev-q">' + esc(why) + '</q>' : '')
          + '<em class="cm-ev-w" title="' + esc(stampFa(t) || '') + '">' + esc(cmWhen(t)) + '</em></div>';
      } }
    const canEd = canEditComment(r);
    const canDel = canDeleteComment(r);
    const dots = (canEd || canDel)
      ? '<span class="cm-tools">'
        + (canEd ? '<button type="button" class="cm-ic" data-cm-edit="' + id2 + '" '
                 + 'title="ویرایش" aria-label="ویرایش">' + PEN_ICON + '</button>' : '')
        + (canDel ? '<button type="button" class="cm-ic rm" data-cm-del="' + id2 + '" '
                  + 'title="حذف" aria-label="حذف">' + BIN_ICON + '</button>' : '')
        + '</span>'
      : '';
    return '<div class="cm-item' + (isReply ? ' reply' : '') + (mine ? ' mine' : '') + '" data-cmid="' + id2 + '">'
      + avatarHtml(who, '', true)
      + '<div class="cm-bd">'
      +   '<div class="cm-bub">'
      +     '<div class="cm-hd"><b title="' + esc(who) + '">' + esc(mine ? 'شما' : cmShort(who)) + '</b>'
      +       '<span class="cm-t" title="' + esc(stampFa(t) || '') + '">' + esc(cmWhen(t)) + '</span>'
      +       (cmParts(r).edited ? '<span class="cm-ed">ویرایش‌شده</span>' : '')
      +       dots
      +     '</div>'
      +     (function(){
              /* نظرِ ابلاغ: یک جمله و زیرش عکس افرادی که کار به آنها سپرده شده */
              const ap = assignParts(pick(r,N.msg) || '');
              if(!ap){ const sp = umSplit(pick(r,N.msg) || ''); return (sp.text ? '<div class="cm-tx">' + esc(sp.text) + '</div>' : '') + (sp.refs.length ? '<div class="um-cards">' + sp.refs.map(umCardHtml).join('') + '</div>' : ''); }
              return '<div class="cm-tx">' + esc(ap.text) + '</div>'
                + (ap.names.length
                    ? '<div class="cm-assign">'
                      + ap.names.map(n =>
                          '<span class="cm-as">' + avatarHtml(n, 'xs', true)
                          + '<u>' + esc(n) + '</u></span>').join('')
                      + '</div>' : '');
            })()
      +     ((r.__tagTo && r.__tagTo.length)
              ? '<div class="cm3-tags">' + r.__tagTo.map(n => '<i>@' + esc(n) + (roleOf(n) ? ' · ' + esc(roleOf(n)) : '') + '</i>').join('') + '</div>' : '')
      +   '</div>'
      +   '<div class="cm-ops">'
      +     reactOpsHtml(pick(r,N.id) || '')
      +     (isReply ? '' : '<button type="button" class="cm-reply-btn" data-cm-reply="' + id2 + '" '
            + 'data-cm-who="' + esc(who) + '">پاسخ</button>')
      +   '</div>'
      + '</div></div>';
  }

  /* تلنگرهایی که از راه «تگ کردن» ساخته شده‌اند */
  function tagNudgesOf(target, id){
    return ((typeof nudgeCache !== 'undefined' ? nudgeCache.rows : []) || []).filter(r =>
      (pick(r,N.kind) === MENTION_KIND ? String(pick(r,N.title) || '').split(CM_SEP)[0] === target : pick(r,N.kind) === target) &&
      String(pick(r,N.itemId) || '') === String(id) &&
      (isMentionRow(r) ||
       String(pick(r,N.msg) || '').indexOf('در نظرات شما را تگ کرد') === 0));
  }
  const tagBody = r => String(pick(r,N.msg) || '')
    .replace(/^در نظرات شما را تگ کرد:\s*/, '').trim();

  function cmThreadHtml(target, id){
    const me = activeUserName();
    const cms = commentsOf(target, id);
    const nds = nudgesOf(target, id);

    /* هر نظر، نام کسانی را که در همان نظر تگ شده‌اند به‌شکل نشان می‌گیرد.
       پیام دیگر جداگانه تکرار نمی‌شود. */
    const tagMap = new Map();
    tagNudgesOf(target, id).forEach(r => {
      const k = nameKey(pick(r,N.from)) + '|' + tagBody(r);
      if(!tagMap.has(k)) tagMap.set(k, []);
      const to = pick(r,N.to);
      if(to && tagMap.get(k).indexOf(to) === -1) tagMap.get(k).push(to);
    });
    cms.forEach(r => {
      const k = nameKey(pick(r,N.from)) + '|' + String(pick(r,N.msg) || '').trim();
      r.__tagTo = tagMap.get(k) || null;
    });
    const nudgeIds = new Set(nds.map(r => String(pick(r,N.id))));
    // تلنگرها و نظرها در یک نخ، به ترتیب زمان
    const all = cms.concat(nds)
      .slice().sort((a,b) => String(pick(a,N.time)).localeCompare(String(pick(b,N.time))));
    const roots = all.filter(r => !cmParts(r).parent || nudgeIds.has(String(pick(r,N.id))));
    const kids = pid => cms.filter(r => cmParts(r).parent === String(pid));
    const isMine = r => nameKey(pick(r,N.from)) === nameKey(me);

    const list = roots.length
      ? roots.map(r => {
          const isN = nudgeIds.has(String(pick(r,N.id)));
          const kk = kids(pick(r,N.id));
          return '<div class="cm-thread' + (isN ? ' nd' : ' cm') + '">'
            + cmItemHtml(r, false, isMine(r), isN)
            + (kk.length ? '<div class="cm-kids">'
                + kk.map(k => cmItemHtml(k, true, isMine(k), false)).join('') + '</div>' : '')
            + '</div>';
        }).join('')
      : '<div class="cm-blank">'
        + '<span class="cm-blank-ic">' + CM_ICON + '</span>'
        + '<b>هنوز گفتگویی شروع نشده</b>'
        + '<span>اولین نظر را دربارهٔ این مورد بنویسید.</span></div>';
    const nC = cms.length, nN = nds.length;
    const onlyN = !nC && nN;

    return '<div class="cm3' + (onlyN ? ' only-n' : '') + '">'
      + '<div class="cm3-head">'
      +   '<span class="cm3-ttl">' + CM_ICON + '<b>گفتگو</b></span>'
      +   (nN && nC
            ? '<div class="cm3-seg">'
              + '<button type="button" data-cmf="">همه<u>' + toFa(nC + nN) + '</u></button>'
              + '<button type="button" data-cmf="c">نظر<u>' + toFa(nC) + '</u></button>'
              + '<button type="button" data-cmf="n">تلنگر<u>' + toFa(nN) + '</u></button>'
              + '</div>'
            : (nC ? '<span class="cm3-n">' + toFa(nC) + ' نظر</span>' : nN ? '<span class="cm3-n nd">' + toFa(nN) + ' تلنگر</span>' : ''))
      + '</div>'
      + '<div class="cm-list">' + list + '</div>'
      + '<div class="cm3-comp">'
      +   '<div class="cm-repbar" hidden></div>'
      +   '<div class="cm-tagbar" hidden></div>'
      +   '<div class="cm-refbox um-pick" hidden></div>'
      +   '<div class="cm-new">'
      +     '<div class="cm-field">'
      +       '<div class="cm3-chips"></div>'
      +       '<div class="cm3-row">'
      +         '<button type="button" class="cm-tag" title="نام بردن از همکار" aria-label="نام بردن"><b>@</b></button>'
      +         '<button type="button" class="cm-tag cm-ref" title="پیوست سند یا نامه" aria-label="پیوست سند"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.4"/></svg></button>'
      +         '<textarea class="cm-input" rows="1" placeholder="نظرتان را بنویسید…"></textarea>'
      +         '<button type="button" class="cm-send" aria-label="ارسال" title="ارسال">' + CM_SEND_ICON + '</button>'
      +       '</div>'
      +     '</div>'
      +   '</div>'
      + '</div>'
      + '</div>';
  }

  /* نام‌های انتخاب‌شده برای نام‌بردن، به‌شکل برچسب در خود فیلد */
  function cmPaintChips(box){
    if(box && box.dataset.cmf && !box.querySelector('.cm3-seg')) delete box.dataset.cmf;
    const w = box && box.querySelector('.cm3-chips');
    if(!w) return;
    const set = cmTagSet(box);
    w.innerHTML = Array.from(set).map(n => '<button type="button" class="cm3-chip" data-cm-tagp="' + esc(n) + '" title="برداشتن">'
      + avatarHtml(n, 'xs', true) + '<span>' + esc(n) + (roleOf(n) ? ' <small>' + esc(roleOf(n)) + '</small>' : '') + '</span><i>✕</i></button>').join('');
    const tg = box.querySelector('.cm-tag');
    if(tg) tg.classList.toggle('has', set.size > 0);
  }

  /* ---- فهرست تگ: جست‌وجو + انتخاب‌شده‌ها ---- */
  function cmTagSet(box){
    return new Set(String(box.dataset.tags || '').split('|').filter(Boolean));
  }
  function cmPaintTagPeople(box, q){
    const bar = box.querySelector('.cm-tagbar');
    const wrap = bar && bar.querySelector('.cm-tagpeople');
    if(!wrap) return;
    const me2 = activeUserName();
    const set = cmTagSet(box);
    const f = String(q || '').trim();
    const all = listNames().filter(n => nameKey(n) !== nameKey(me2));
    const shown = f ? all.filter(n => n.indexOf(f) !== -1 || (roleOf(n) || '').indexOf(f) !== -1) : all;
    // انتخاب‌شده‌ها اول می‌آیند
    shown.sort((a, b) => (set.has(b) ? 1 : 0) - (set.has(a) ? 1 : 0));
    /* سمت‌های کلیدی بالای فهرست: با یک زدن همهٔ افراد آن سمت تگ می‌شوند */
    const ROLES = ['مدیر پروژه', 'سرپرست کارگاه', 'دفتر فنی'];
    const roleBtns = f ? '' : ROLES.map(rl => { const P = all.filter(n => String(roleOf(n) || '').indexOf(rl) !== -1); if(!P.length) return ''; const on = P.every(n => set.has(n));
      return '<button type="button" class="nd-p cm-tagrole' + (on ? ' on' : '') + '" data-cm-tagrole="' + esc(rl) + '"><span class="cm-trl">' + esc(rl) + '</span><span><small>' + esc(P.join('، ')) + '</small></span><i class="cm-tagx" aria-hidden="true">' + (on ? '✓' : '') + '</i></button>'; }).join('');
    wrap.innerHTML = roleBtns + (shown.length
      ? shown.map(n => '<button type="button" class="nd-p' + (set.has(n) ? ' on' : '') + '" data-cm-tagp="'
          + esc(n) + '">' + avatarHtml(n, '', true)
          + '<span>' + esc(n) + (roleOf(n) ? '<small>' + esc(roleOf(n)) + '</small>' : '') + '</span>'
          + '<i class="cm-tagx" aria-hidden="true">' + (set.has(n) ? '✓' : '') + '</i></button>').join('')
      : '<div class="cm-tagnone">نامی با «' + esc(f) + '» پیدا نشد.</div>');
    const cnt = bar.querySelector('.cm-tagn');
    if(cnt) cnt.textContent = set.size ? toFa(set.size) + ' نفر' : '';
  }
  function cmOpenTagbar(box, q){
    const bar = box.querySelector('.cm-tagbar');
    if(!bar) return null;
    bar.innerHTML = '<div class="cm-taghead">'
      +   '<span class="cm-tagcap"><b>نام بردن از همکار <span class="cm-tagn"></span></b><small>فقط باخبر می‌شود؛ تلنگر نیست</small></span>'
      +   '<button type="button" class="cm-tagclose" data-cm-tagclose="1" aria-label="بستن" title="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button>'
      + '</div>'
      + '<label class="cm3-q"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/></svg><input type="text" class="cm-tagq" placeholder="جست‌وجوی نام یا سمت" autocomplete="off"></label>'
      + '<div class="cm-tagpeople"></div>';
    const qi = bar.querySelector('.cm-tagq');
    qi.value = q || '';
    qi.addEventListener('input', () => cmPaintTagPeople(box, qi.value));
    qi.addEventListener('keydown', ev => {
      if(ev.key === 'Escape'){ ev.preventDefault(); bar.hidden = true; const t = box.querySelector('.cm-tag'); if(t) t.classList.remove('on'); }
      if(ev.key === 'Enter'){
        ev.preventDefault();
        const first = bar.querySelector('.nd-p');
        if(first) first.click();
      }
    });
    bar.hidden = false;
    const tb = box.querySelector('.cm-tag');
    if(tb) tb.classList.add('on');
    cmPaintTagPeople(box, q);
    return bar;
  }

  /* بازکشیدن پنجرهٔ نظر، بدون از دست رفتن حالت کاربر:
     متن نیمه‌کاره، فهرست تگ باز، پاسخ در حال نوشتن، فوکوس و اسکرول.
     اگر محتوا عوض نشده باشد اصلاً دست نمی‌خورد. */
  function cmRedraw(box, target, id){
    const html = cmThreadHtml(target, id);
    if(box.__cmHtml === html) return false;
    const ta = box.querySelector('.cm-input');
    const list = box.querySelector('.cm-list');
    const bar = box.querySelector('.cm-tagbar');
    const rep = box.querySelector('.cm-repbar');
    const act = document.activeElement;
    const st = {
      draft: ta ? ta.value : '',
      listTop: list ? list.scrollTop : 0,
      atBottom: list ? (list.scrollHeight - list.scrollTop - list.clientHeight < 8) : false,
      tagOpen: !!(bar && !bar.hidden),
      tagQ: bar && bar.querySelector('.cm-tagq') ? bar.querySelector('.cm-tagq').value : '',
      tagTop: bar && bar.querySelector('.cm-tagpeople') ? bar.querySelector('.cm-tagpeople').scrollTop : 0,
      repHtml: rep && !rep.hidden ? rep.innerHTML : '',
      focus: (act && box.contains(act))
        ? (act.classList.contains('cm-input') ? 'input' : act.classList.contains('cm-tagq') ? 'tagq' : '')
        : '',
      selS: null, selE: null
    };
    if(st.focus){ try{ st.selS = act.selectionStart; st.selE = act.selectionEnd; }catch(e){} }

    box.innerHTML = html;
    box.__cmHtml = html;
    cmPaintChips(box);

    const ta2 = box.querySelector('.cm-input');
    if(ta2 && st.draft) ta2.value = st.draft;
    const list2 = box.querySelector('.cm-list');
    if(list2) list2.scrollTop = st.atBottom ? list2.scrollHeight : st.listTop;
    if(st.repHtml && box.dataset.replyTo){
      const r2 = box.querySelector('.cm-repbar');
      if(r2){ r2.innerHTML = st.repHtml; r2.hidden = false; }
    }
    if(st.tagOpen){
      const b2 = cmOpenTagbar(box, st.tagQ);
      const pp = b2 && b2.querySelector('.cm-tagpeople');
      if(pp) pp.scrollTop = st.tagTop;
    }
    const el = st.focus === 'input' ? ta2 : st.focus === 'tagq' ? box.querySelector('.cm-tagq') : null;
    if(el){
      try{ el.focus({preventScroll:true}); }catch(e){ el.focus(); }
      try{ if(st.selS != null) el.setSelectionRange(st.selS, st.selE); }catch(e){}
    }
    return true;
  }

  async function openCommentPanel(btn){
    const target = btn.dataset.cmTarget, id = btn.dataset.cmId;
    const bar = btn.closest('.cm-bar');
    const box = bar && bar.nextElementSibling;
    if(!box || !box.classList.contains('cm-panel')) return;
    if(!box.hidden){ box.hidden = true; btn.classList.remove('on'); return; }
    box.hidden = false; btn.classList.add('on');
    box.dataset.title = btn.dataset.cmTitle || '';
    box.dataset.owner = btn.dataset.cmOwner || '';

    // آنچه در حافظه هست فوری کشیده می‌شود تا پنجره بدون معطلی باز شود
    if(commentCache.rows && commentCache.rows.length){
      box.__cmHtml = '';
      cmRedraw(box, target, id);
    }else{
      box.__cmHtml = '';
      box.innerHTML = '<div class="empty" style="margin:0;">در حال دریافت نظرها…</div>';
    }

    // بعد در پس‌زمینه تازه می‌شود
    loadComments(true).then(() => {
      if(box.hidden) return;
      if(box.querySelector('.cm-editbox')) return;   // وسط ویرایش دست نزن
      cmRedraw(box, target, id);   // فهرست تگ، متن و فوکوس حفظ می‌شوند
      refreshCommentCounts();
    }).catch(() => {});
  }

  function refreshCommentCounts(){
    document.querySelectorAll('.cm-open').forEach(b => {
      const n = commentCount(b.dataset.cmTarget, b.dataset.cmId);
      let badge = b.querySelector('.cm-n');
      if(!n){ if(badge) badge.remove(); return; }
      if(!badge){
        badge = document.createElement('span');
        badge.className = 'cm-n';
        b.appendChild(badge);
      }
      const txt = toFa(n);
      if(badge.textContent !== txt) badge.textContent = txt;   // بدون تغییرِ بیهوده تا حلقه نسازد
    });
  }

  /* شمارنده‌ها را همان لحظهٔ ساخته شدنِ کارت‌ها پر می‌کند،
     تا برای دیدن تعداد نظرها لازم نباشد پنجره را باز کنید. */
  let cmPrimed = false, cmPrimeT = null;
  async function primeCommentCounts(force){
    try{
      await loadComments(force || !cmPrimed);
      cmPrimed = true;
      refreshCommentCounts();
    }catch(e){}
  }
  /* ناظرِ صفحه فقط شمارنده‌های روی صفحه را از کش می‌نویسد و
     هیچ درخواستی به سرور نمی‌فرستد، تا برنامه کند نشود. */
  function scheduleCommentPrime(){
    clearTimeout(cmPrimeT);
    cmPrimeT = setTimeout(() => {
      if(cmPrimed) refreshCommentCounts(); else primeCommentCounts(false);
    }, 400);
  }
  (function(){
    if(typeof MutationObserver !== 'function') return;
    const start = () => {
      if(!document.body) return;
      const obs = new MutationObserver(muts => {
        for(const m of muts){
          for(const n of m.addedNodes){
            if(n.nodeType === 1 && (n.classList.contains('cm-open') || n.querySelector('.cm-open'))){
              scheduleCommentPrime();
              return;
            }
          }
        }
      });
      obs.observe(document.body, {childList:true, subtree:true});
      setTimeout(() => primeCommentCounts(true), 1200);
    };
    if(document.readyState === 'loading')
      document.addEventListener('DOMContentLoaded', start);
    else start();
  })();

  async function sendComment(box, text){
    const key = String(box.dataset.cmp || '').split(CM_SEP);
    const target = key[0], id = key[1];
    const parent = box.dataset.replyTo || '';
    const me = activeUserName();
    // اعلان برای چه کسی برود: پاسخ → نویسندهٔ نظر اصلی، وگرنه مسئول همان مورد
    let to = box.dataset.owner || '';
    if(parent){
      const pr = (commentCache.rows || []).find(x => String(pick(x,N.id)) === String(parent));
      if(pr) to = pick(pr,N.from) || to;
    }
    if(nameKey(to) === nameKey(me)) to = '';   // برای خودمان اعلان نفرستیم
    const title = target + CM_SEP + parent + CM_SEP + (box.dataset.title || '');
    const ok = await nudgeTo(to, COMMENT_KIND, title, text, id, {from: me});
    if(!ok){
      showDialog('warn','ثبت نظر انجام نشد', lastServerError || 'اتصال برقرار نشد؛ دوباره تلاش کنید.');
      return false;
    }
    // برای هرکس که تگ شده، یک تلنگر با متن همان نظر می‌رود
    const tagged = String(box.dataset.tags || '').split('|').filter(Boolean);
    for(const w of tagged){
      if(nameKey(w) === nameKey(me)) continue;
      try{
        /* نام‌بردن، نه تلنگر: نوع جدا (نام‌بردن) با «بخش⟂عنوان» */
        await nudgeTo(w, MENTION_KIND, target + CM_SEP + (box.dataset.title || ''), text, id, {from: me});
      }catch(e){}
    }
    delete box.dataset.tags;
    delete box.dataset.replyTo;
    const tb = box.querySelector('.cm-tagbar');
    if(tb){ tb.hidden = true; tb.innerHTML = ''; }
    const tbb = box.querySelector('.cm-tag');
    if(tbb) tbb.classList.remove('on');
    await loadComments(true);
    box.innerHTML = cmThreadHtml(target, id);
    box.__cmHtml = '';
    cmPaintChips(box);
    refreshCommentCounts();
    if(typeof loadNotif === 'function'){ try{ await loadNotif(true); }catch(e){} }
    return true;
  }

  /* ویرایش و حذف نظر */
  function cmRowById(cid){
    return (commentCache.rows || []).find(x => String(pick(x,N.id)) === String(cid));
  }
  async function redrawPanel(box){
    const key = String(box.dataset.cmp || '').split(CM_SEP);
    await loadComments(true);
    box.innerHTML = cmThreadHtml(key[0], key[1]);
    cmPaintChips(box);
    refreshCommentCounts();
  }

  /* ---- کلیک‌های نظرات ---- */
  document.addEventListener('click', async e => {
    const ob = e.target.closest('.cm-open');
    if(ob){ e.preventDefault(); e.stopPropagation(); await openCommentPanel(ob);
      /* پنل باز شده در دید می‌آید (در کارت‌های فعالیت زیر نوار پایین می‌ماند) */
      try{ const host = ob.closest('.rv, .dk-card'); const pn = host && host.querySelector('.cm-panel:not([hidden])'); if(pn && pn.offsetParent) requestAnimationFrame(() => pn.scrollIntoView({block:'nearest'})); }catch(err){}
      return; }
    const cf = e.target.closest('.cm3-seg [data-cmf]');
    if(cf){
      e.preventDefault(); e.stopPropagation();
      const box = cf.closest('.cm-panel');
      if(box){ if(cf.dataset.cmf) box.dataset.cmf = cf.dataset.cmf; else delete box.dataset.cmf; }
      return;
    }

    const rep = e.target.closest('[data-cm-reply]');
    if(rep){
      e.preventDefault(); e.stopPropagation();
      const box = rep.closest('.cm-panel');
      if(!box) return;
      box.dataset.replyTo = rep.dataset.cmReply;
      const bar = box.querySelector('.cm-repbar');
      if(bar){
        bar.hidden = false;
        const src = rep.closest('.cm-item');
        const q = src && src.querySelector('.cm-tx') ? src.querySelector('.cm-tx').textContent.trim() : '';
        bar.innerHTML = '<span><small>پاسخ به</small><b>' + esc(rep.dataset.cmWho || '') + '</b>'
          + (q ? '<q>' + esc(q.length > 70 ? q.slice(0, 70) + '…' : q) + '</q>' : '') + '</span>'
          + '<button type="button" data-cm-cancel="1" title="لغو" aria-label="لغو"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button>';
      }
      const ta = box.querySelector('.cm-input');
      if(ta) ta.focus();
      return;
    }

    const cx = e.target.closest('[data-cm-cancel]');
    if(cx){
      e.preventDefault(); e.stopPropagation();
      const box = cx.closest('.cm-panel');
      if(box){ delete box.dataset.replyTo; const b2 = box.querySelector('.cm-repbar'); if(b2){ b2.hidden = true; b2.innerHTML = ''; } }
      return;
    }

    // باز کردن فهرست تگ
    const tg = e.target.closest('.cm-tag');
    if(tg){
      e.preventDefault(); e.stopPropagation();
      const box = tg.closest('.cm-panel');
      const bar = box && box.querySelector('.cm-tagbar');
      if(!bar) return;
      if(!bar.hidden){ bar.hidden = true; tg.classList.remove('on'); return; }
      const b2 = cmOpenTagbar(box, '');
      // روی گوشی فوکوس خودکار صفحه‌کلید را باز می‌کند و فهرست زیرش می‌رود
      if(b2 && window.matchMedia && window.matchMedia('(hover:hover)').matches){
        const qi = b2.querySelector('.cm-tagq'); if(qi) qi.focus({preventScroll:true});
      }
      return;
    }
    const tcl = e.target.closest('[data-cm-tagclose]');
    if(tcl){
      e.preventDefault(); e.stopPropagation();
      const box = tcl.closest('.cm-panel');
      const bar = box && box.querySelector('.cm-tagbar');
      if(bar) bar.hidden = true;
      const t0 = box && box.querySelector('.cm-tag'); if(t0) t0.classList.remove('on');
      return;
    }
    /* تگ سمت (مدیر پروژه، سرپرست کارگاه…): همهٔ افراد آن سمت با هم */
    const trl = e.target.closest('[data-cm-tagrole]');
    if(trl){ e.preventDefault(); e.stopPropagation(); const box = trl.closest('.cm-panel'), rl = trl.dataset.cmTagrole, set = cmTagSet(box), ta3 = box.querySelector('.cm-input');
      const P = listNames().filter(n => nameKey(n) !== nameKey(activeUserName()) && String(roleOf(n) || '').indexOf(rl) !== -1), allOn = P.every(n => set.has(n));
      P.forEach(n => { const mention = '@' + n; if(allOn){ set.delete(n); if(ta3) ta3.value = ta3.value.split(mention + ' ').join('').split(mention).join(''); } else if(!set.has(n)){ set.add(n); if(ta3 && ta3.value.indexOf(mention) === -1) ta3.value = (ta3.value ? ta3.value.replace(/\s*$/, ' ') : '') + mention + ' '; } });
      box.dataset.tags = Array.from(set).join('|'); const qi = box.querySelector('.cm-tagq'); cmPaintTagPeople(box, qi ? qi.value : ''); cmPaintChips(box); return; }
    const tp = e.target.closest('[data-cm-tagp]');
    if(tp){
      e.preventDefault(); e.stopPropagation();
      const box = tp.closest('.cm-panel');
      const who = tp.dataset.cmTagp;
      const set = cmTagSet(box);
      const ta3 = box.querySelector('.cm-input');
      const mention = '@' + who;
      if(set.has(who)){
        set.delete(who);
        // نام از متن هم برداشته می‌شود
        if(ta3) ta3.value = ta3.value.split(mention + ' ').join('').split(mention).join('').replace(/\s{2,}/g, ' ');
      }else{
        set.add(who);
        if(ta3 && ta3.value.indexOf(mention) === -1)
          ta3.value = (ta3.value ? ta3.value.replace(/\s*$/, ' ') : '') + mention + ' ';
      }
      box.dataset.tags = Array.from(set).join('|');
      const qi = box.querySelector('.cm-tagq');
      cmPaintTagPeople(box, qi ? qi.value : '');
      cmPaintChips(box);
      return;
    }

    const snd = e.target.closest('.cm-send');
    if(snd){
      e.preventDefault(); e.stopPropagation();
      const box = snd.closest('.cm-panel');
      const ta = box && box.querySelector('.cm-input');
      const tx = ta ? ta.value.trim() : '';
      if(!tx){ if(ta) ta.focus(); return; }
      snd.disabled = true; snd.classList.add('busy');
      const ok = await sendComment(box, tx);
      if(!ok){ snd.disabled = false; snd.classList.remove('busy'); }
      return;
    }

    // منوی سه‌نقطه
    const mn = e.target.closest('[data-cm-menu]');
    if(mn){
      e.preventDefault(); e.stopPropagation();
      const item0 = mn.closest('.cm-item');
      const box2 = item0 ? item0.querySelector('.cm-menu') : null;
      const wasOpen = box2 && !box2.hidden;
      document.querySelectorAll('.cm-menu').forEach(m => { m.hidden = true; });
      document.querySelectorAll('.cm-more.on').forEach(b2 => b2.classList.remove('on'));
      if(box2 && !wasOpen){ box2.hidden = false; mn.classList.add('on'); }
      return;
    }
    if(!e.target.closest('.cm-menu')){
      document.querySelectorAll('.cm-menu').forEach(m => { m.hidden = true; });
      document.querySelectorAll('.cm-more.on').forEach(b2 => b2.classList.remove('on'));
    }

    // ویرایش نظر — تا پایان همان روز
    const ed = e.target.closest('[data-cm-edit]');
    if(ed){
      e.preventDefault(); e.stopPropagation();
      document.querySelectorAll('.cm-menu').forEach(m => { m.hidden = true; });
      document.querySelectorAll('.cm-more.on').forEach(b2 => b2.classList.remove('on'));
      const item = ed.closest('.cm-item');
      const row = cmRowById(ed.dataset.cmEdit);
      if(!item || !row) return;
      if(item.querySelector('.cm-editbox')) return;
      const tx = item.querySelector('.cm-tx');
      if(tx) tx.hidden = true;
      const wrap = document.createElement('div');
      wrap.className = 'cm-editbox';
      wrap.innerHTML = '<textarea class="cm-einput"></textarea>'
        + '<div class="cm-eacts">'
        +   '<button type="button" class="mini" data-cm-ecancel="1">انصراف</button>'
        +   '<button type="button" class="mini go" data-cm-esave="'
        +     esc(ed.dataset.cmEdit) + '">ذخیره</button>'
        + '</div>';
      item.querySelector('.cm-bub').appendChild(wrap);
      const ta2 = wrap.querySelector('.cm-einput');
      ta2.value = String(pick(row,N.msg) || '');
      ta2.focus();
      return;
    }
    const ec = e.target.closest('[data-cm-ecancel]');
    if(ec){
      e.preventDefault(); e.stopPropagation();
      const item = ec.closest('.cm-item');
      const bx = item && item.querySelector('.cm-editbox');
      const tx = item && item.querySelector('.cm-tx');
      if(bx) bx.remove();
      if(tx) tx.hidden = false;
      return;
    }
    const es = e.target.closest('[data-cm-esave]');
    if(es){
      e.preventDefault(); e.stopPropagation();
      const item = es.closest('.cm-item');
      const box = es.closest('.cm-panel');
      const row = cmRowById(es.dataset.cmEsave);
      const ta2 = item && item.querySelector('.cm-einput');
      const val = ta2 ? ta2.value.trim() : '';
      if(!row || !val) return;
      if(!canEditComment(row)){
        showDialog('warn','مهلت ویرایش گذشته','نظر فقط تا پایان همان روزِ ثبت قابل ویرایش است.');
        return;
      }
      es.disabled = true; es.textContent = 'در حال ذخیره…';
      const pr = cmParts(row);
      const newTitle = pr.target + CM_SEP + pr.parent + CM_SEP + pr.itemTitle + CM_SEP + '1';
      const ok = await sendAction({action:'update', target:'nudge', id: pick(row,N.id),
        values:{'پیام': val, 'عنوان مورد': newTitle}});
      if(!ok){
        showDialog('warn','ویرایش انجام نشد', lastServerError || 'اتصال برقرار نشد.');
        es.disabled = false; es.textContent = 'ذخیره';
        return;
      }
      await redrawPanel(box);
      return;
    }

    // حذف نظر — تا پایان همان روز
    const dl = e.target.closest('[data-cm-del]');
    if(dl){
      e.preventDefault(); e.stopPropagation();
      document.querySelectorAll('.cm-menu').forEach(m => { m.hidden = true; });
      document.querySelectorAll('.cm-more.on').forEach(b2 => b2.classList.remove('on'));
      const box = dl.closest('.cm-panel');
      const row = cmRowById(dl.dataset.cmDel);
      if(row && !canDeleteComment(row)){
        showDialog('warn','اجازهٔ حذف ندارید','فقط نویسندهٔ نظر یا ادمین می‌تواند آن را حذف کند.');
        return;
      }
      const okc = await askConfirm('حذف نظر', 'این نظر حذف شود؟', 'حذف کن');
      if(!okc) return;
      dl.disabled = true;
      // پاسخ‌های همین نظر هم با آن حذف می‌شوند
      const kids = (commentCache.rows || [])
        .filter(x => cmParts(x).parent === String(dl.dataset.cmDel))
        .map(x => pick(x,N.id)).filter(Boolean);
      let ok = true;
      for(const cid of [dl.dataset.cmDel].concat(kids)){
        let r2 = await sendAction({action:'delete', target:'nudge', id: cid});
        if(!r2){
          // پشتیبان: اگر حذف واقعی ممکن نبود، نظر علامتِ حذف‌شده می‌گیرد
          const rw = cmRowById(cid);
          if(rw){
            const pp = cmParts(rw);
            r2 = await sendAction({action:'update', target:'nudge', id: cid,
              values:{'عنوان مورد': pp.target + CM_SEP + pp.parent + CM_SEP
                        + pp.itemTitle + CM_SEP + 'X'}});
          }
        }
        if(!r2) ok = false;
      }
      if(!ok){
        showDialog('warn','حذف انجام نشد',
          lastServerError || 'سرور اجازهٔ حذف نداد. دسترسی حذف روی جدول تلنگرها را بررسی کنید.');
      }
      await redrawPanel(box);
      if(typeof loadNotif === 'function'){ try{ await loadNotif(); }catch(e){} }
      return;
    }
  });

