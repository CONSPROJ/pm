  /* برچسب دکمهٔ دوم بر اساس نوعِ واقعیِ مورد، نه حدس */
  function feedGoLabel(g){
    const k = String((g && g.kind) || '').trim(), id = String((g && g.id) || '');
    const ADMK = ['statement','contract','letter','minute','design'];
    if(ADMK.indexOf(k) !== -1) return 'در دفتر فنی';
    if(/^(prc|proc|procurement|تدارکات)$/.test(k)) return 'در تدارکات';
    try{ if(id && (adminAll || []).some(a => String(pick(a.row,AD.id)) === id)) return 'در دفتر فنی'; }catch(e){}
    try{
      const t = (tasksAll || []).find(r => String(pick(r,T.id) || r.__admId || '') === id);
      if(t && t.__adm) return 'در دفتر فنی';
      if(t && String(pick(t,T.side) || '').trim() === 'تدارکات') return 'در تدارکات';
    }catch(e){}
    return 'در فعالیت‌ها';
  }
  function feedEmptyHtml(title, sub){
    return '<div class="fz-empty fz2e">'
      + '<div class="fze-art" aria-hidden="true">'
      +   '<span class="fze-ring"></span><span class="fze-ring r2"></span>'
      +   '<span class="fze-bell">' + FEED_ICON.nudge + '</span>'
      +   '<span class="fze-ok">' + FEED_ICON.check + '</span>'
      + '</div>'
      + '<b>' + title + '</b><span class="s">' + sub + '</span></div>';
  }
  function feedSkelHtml(){
    let h = '<div class="fz-skels" aria-busy="true">';
    for(let i = 0; i < 4; i++){
      h += '<div class="fz-skel" style="--i:' + i + '"><span class="sk-ic"></span>'
        + '<span class="sk-lines"><i></i><i></i><i class="s"></i></span></div>';
    }
    return h + '</div>';
  }
  const FEED_COLOR = {critical:'var(--alert)', done:'var(--ok)', due:'#c0703a',
    nudge:'var(--warn)', mention:'#6d5bb5', comment:'#2f6f8f', missing:'#a3485a', mine:'#3f7a52'};

  /* فهرست اعلان‌ها تکه‌تکه: هر بخش ۲۵ کارت اول، بقیه با «نمایش بیشتر» */
  const feedLim = {};
  let feedCat = '';        // دستهٔ انتخاب‌شده در فیلتر؛ خالی یعنی همه
  const isMgrView = () => canAny('deck.manager');
  /* اعلان‌ها بی‌پرش: فقط وقتی چیزی واقعاً عوض شده دوباره کشیده می‌شود،
     محل اسکرول می‌ماند، و انیمیشن ورود فقط بار اولِ هر بار باز شدن
     است. */
  function notifPaint(body, html){
    if(body.__h === html) return;
    const sc = [body, body.parentElement].filter(Boolean).map(el => [el, el.scrollTop]);
    const first = !body.__h;
    if(first) body.innerHTML = html; else uiView(body, html);
    body.__h = html;
    body.classList.toggle('fz-calm', !first);
    sc.forEach(([el, t]) => { if(t) el.scrollTop = t; });
  }
  function renderNotif(){
    const body = document.getElementById('notifBody');
    if(!body) return;
    const feed = buildFeed();
    feedCache = feed;
    feed.forEach(x => { x.__grp = null; });
    { const sb = document.getElementById('notifSet'); if(sb){ sb.classList.toggle('on', feedView === 'set'); sb.setAttribute('aria-pressed', feedView === 'set'); } }
    if(feedView === 'set'){
      const sub0 = document.getElementById('notifSub'); if(sub0) sub0.textContent = 'تنظیمات اعلان‌ها';
      notifPaint(body, feedSetHtml());
      return;
    }
    const fresh = feedShown(feed).filter(x => !x.seen).length;
    const sub = document.getElementById('notifSub');
    if(sub) sub.textContent = !feed.length ? 'فهرست خالی است'
      : (fresh ? toFa(fresh) + ' مورد تازه از ' + toFa(feed.length) : 'همه خوانده شده‌اند');
    const bgm = document.getElementById('notifModal');
    if(bgm) bgm.classList.toggle('has-fresh', !!fresh);

    if(!feed.length){
      notifPaint(body, feedEmptyHtml('چیزی برای رسیدگی نیست',
        'هر تلنگر، نظر یا موعدِ نزدیک اینجا می‌آید.'));
      return;
    }

    /* ۸۴۶: دو زبانه — «برای من» (سندها و پیام‌ها ردیفی، کارها در بسته‌های جمع‌شونده) و «پروژه» (بحرانی‌های دیگران در بسته‌های نوع سند) */
    const visible = x => feedShowSeen || !x.seen || feedKeep.has(String(x.fid));
    const shownAll = feedShown(feed);
    /* ۸۴۹: «پروژه» تصویر کامل بحرانی‌های پروژه است؛ برای مدیران موارد بحرانیِ خودشان (بندی که پیگیرش هستند، کار اجرایی به نامشان) هم اینجا می‌آید، بی‌آنکه از «برای من» کم شود */
    const mgrV = canAny('alert.all');
    const critAll = shownAll.filter(x => x.dcat === 'critical' || (mgrV && x.cat === 'due' && x.mine && (x.level === 'hot' || (x.goto && x.goto.kind === 'minute'))));
    const crit = critAll.filter(x => window.feedCritOk(x)), execN = critAll.length - crit.length;
    const meAll = shownAll.filter(x => x.dcat !== 'critical');
    const meNew = meAll.filter(x => !x.seen && x.cat !== 'done').length;
    if(sub) sub.textContent = meNew ? toFa(meNew) + ' اعلان تازه' : (meAll.length ? 'همه خوانده شده‌اند' : 'اعلان تازه‌ای نیست');
    if(feedTab !== 'crit') feedTab = 'me';
    if(feedTab === 'crit' && !critAll.length) feedTab = 'me';
    let h = '';
    if(critAll.length) h += '<div class="nr-tabs" role="tablist">'
      + '<button type="button" role="tab" class="nr-tab' + (feedTab === 'me' ? ' on' : '') + '" data-ftab="me">برای من' + (meNew ? '<i>' + toFa(meNew) + '</i>' : '') + '</button>'
      + '<button type="button" role="tab" class="nr-tab crit' + (feedTab === 'crit' ? ' on' : '') + '" data-ftab="crit">پروژه<i>' + toFa(crit.length) + '</i></button>'
      + '</div>';
    const tsOf = x => { const t = x.time ? Date.parse(String(x.time)) : NaN; return isFinite(t) ? t : 0; };
    const odOf = x => fpkOd(x);
    let idx = 0;
    if(feedTab === 'crit'){
      const on = feedExecOn();
      const byK = new Map(); crit.forEach(x => { const k = (x.goto && x.goto.kind) || 'other'; const kk = FEED_DOC_K.indexOf(k) !== -1 ? k : 'exec'; if(!byK.has(kk)) byK.set(kk, []); byK.get(kk).push(x); });
      h += '<div class="nr-bar"><label class="nr-sw"><input type="checkbox" data-fexec="1"' + (on ? ' checked' : '') + '><i></i>نمایش موارد اجرایی' + (!on && execN ? ' <small>(' + toFa(execN) + ' پنهان)</small>' : '') + '</label>'
        + '<button type="button" class="nr-lk" data-fzdeck="x-hot">مرور در کارت‌ها ›</button></div>';
      if(!crit.length) h += feedEmptyHtml('مورد بحرانی نیست', execN ? 'موارد اجرایی پنهان‌اند؛ با کلید بالا نمایش داده می‌شوند.' : 'سندی از موعد یا مرحله‌اش عقب نمانده است.');
      byK.forEach(L => L.sort((a, b) => odOf(b) - odOf(a) || String(a.title).localeCompare(String(b.title), 'fa')));
      Array.from(byK.entries()).sort((a, b) => (a[0] === 'design') - (b[0] === 'design') || (a[0] === 'minute') - (b[0] === 'minute') || odOf(b[1][0]) - odOf(a[1][0]) || b[1].length - a[1].length).forEach(([k, L]) => {
        const grpBy = k === 'exec' ? (x => { const w = String(x.who || (x.goto && x.goto.who) || '').trim(); return [w || 'بدون مسئول', w, 'ctr']; })
          : k === 'minute' ? (x => { const w = String(x.who || (x.goto && x.goto.who) || '').trim(); return [w || 'بدون مسئول', w, 'ctr']; })
          : (x => { const s = String(x.stage || '').trim(); const hd = /^نزد /.test(s) ? s : s ? 'در مرحلهٔ «' + s + '»' : 'سایر'; const w = /^نزد /.test(s) ? s.replace(/^نزد\s+/, '') : ''; return [hd, w, 'p']; });
        const late = L.filter(x => odOf(x) > 0).length, mx = odOf(L[0]);
        const lbl = k === 'exec' ? 'کارهای اجرایی عقب‌افتاده' : k === 'minute' ? 'بندهای صورتجلسه' : (FEED_KIND_LBL_PL[k] || FEED_KIND_LBL[k] || 'سایر');
        const subT = [late ? '<em>' + toFa(late) + ' عقب</em>' : '', k === 'minute' && L.length - late ? toFa(L.length - late) + ' نزدیک موعد' : '', mx > 0 ? 'بیشترین ' + (mx >= 60 ? faDur(mx) : toFa(mx) + ' روز') : '', toFa(new Set(L.map(x => grpBy(x)[0])).size) + (k === 'exec' || k === 'minute' ? ' مسئول' : ' مرحله')].filter(Boolean).join(' · ');
        h += fpkHtml({key: 'c:' + k, kind: k === 'exec' ? 'exec' : k, title: lbl, sub: subT, L, groupBy: grpBy, n: L.length, bar: [late, L.length - late], next: () => idx++});
      });
    } else {
      /* ردیف‌های سند و پیام (هر سند یک ردیف) جدا از کارها؛ کارها در چهار بسته */
      const pkOf = x => feedPackOf(x);
      const thr = meAll.filter(x => !pkOf(x));
      const grpN = {}, grpK = new Set();
      thr.forEach(x => { const g = feedGrpOf(x); if(x.seen) return; const k = feedDocKey(x); if(k){ if(grpK.has(g + '|' + k)) return; grpK.add(g + '|' + k); } grpN[g] = (grpN[g] || 0) + 1; });
      /* ۸۷۰: کاشی‌های فیلتر بالای اعلان‌ها برداشته شد — فقط خود اعلان‌ها */
      if(feedCat) feedCat = '';
      const P = {exec: [], minute: [], site: [], news: []};
      meAll.filter(visible).forEach(x => { const k = pkOf(x); if(k && P[k]) P[k].push(x); });
      const execLate = P.exec.filter(x => fpkOd(x) > 0).length;
      const mineSeen = meAll.filter(x => x.seen && x.cat !== 'done').length;
      h += '<div class="nr-bar">'
        + (meNew ? '<button type="button" class="nr-lk" id="fReadAll">' + FEED_ICON.readAll + 'خواندن همه</button>' : '')
        + (mineSeen ? '<button type="button" class="nr-lk' + (feedShowSeen ? ' on' : '') + '" id="fToggleSeen">' + (feedShowSeen ? 'پنهان کردن خوانده‌شده‌ها' : 'خوانده‌شده‌ها (' + toFa(mineSeen) + ')') + '</button>' : '')
        + '</div>';
      const actRk = x => (x.asg ? 0 : x.dcat === 'nudge' ? 1 : x.level === 'hot' ? 2 : 3);
      const rows = feedGroupRows(thr.filter(visible).filter(x => !feedCat || feedGrpOf(x) === feedCat).sort((a, b) => (a.seen ? 1 : 0) - (b.seen ? 1 : 0) || (feedGrpOf(a) === 'act' ? 0 : 1) - (feedGrpOf(b) === 'act' ? 0 : 1) || actRk(a) - actRk(b) || tsOf(b) - tsOf(a)));
      const anyPk = !feedCat && (P.exec.length + P.minute.length + P.site.length + P.news.length);
      if(!rows.length && !anyPk){
        h += feedEmptyHtml(meAll.length ? 'همه‌چیز خوانده شده' : 'اعلانی برای شما نیست', meAll.length ? 'خوانده‌شده‌ها را با دکمهٔ بالا ببینید.' : 'تلنگر، نظر، نام‌بردن و کارهایی که به شما سپرده می‌شود اینجا می‌آید.');
      }
      if(rows.length){
        const lim = feedLim.me || 30;
        h += '<div class="nr-day nr-act">' + (feedCat === 'talk' ? 'گفتگو' : 'سندها و پیام‌ها') + ' <span>' + toFa(rows.length) + '</span></div><div class="nr-list">' + rows.slice(0, lim).map(x => feedRowHtml(x, idx++)).join('') + '</div>';
        if(rows.length > lim) h += '<button type="button" class="nr-more" data-fzmore="me">' + toFa(Math.min(50, rows.length - lim)) + ' مورد دیگر</button>';
      }
      if(anyPk){
        const nPk = ['exec', 'minute', 'site', 'news'].filter(k => P[k].length).length;
        h += '<div class="nr-day">کارها <span>' + toFa(nPk) + ' بسته</span></div>';
        if(P.exec.length){
          const seg = feedPkSeg.exec === 'open' && P.exec.some(x => !(fpkOd(x) > 0)) ? 'open' : (execLate ? 'late' : 'open');
          const L = P.exec.filter(x => seg === 'late' ? fpkOd(x) > 0 : !(fpkOd(x) > 0)).sort((a, b) => fpkOd(b) - fpkOd(a) || tsOf(b) - tsOf(a));
          const fl = new Set(P.exec.map(x => fpkFloorOf(x)[0]));
          h += fpkHtml({key: 'm:exec', kind: 'exec', title: 'کارهای اجرایی شما', n: P.exec.length, L, all: P.exec,
            sub: [execLate ? '<em>' + toFa(execLate) + ' عقب از موعد</em>' : '', P.exec.length - execLate ? toFa(P.exec.length - execLate) + ' در جریان' : '', fl.size > 1 ? toFa(fl.size) + ' طبقه' : ''].filter(Boolean).join(' · '),
            bar: [execLate, P.exec.length - execLate],
            seg: execLate && P.exec.length - execLate ? [['late', 'عقب از موعد', execLate], ['open', 'در جریان', P.exec.length - execLate]].map(s => s.concat(s[0] === seg)) : null,
            groupBy: fpkFloorOf, next: () => idx++});
        }
        if(P.minute.length){
          const L = P.minute.slice().sort((a, b) => odOf(b) - odOf(a)), late = L.filter(x => odOf(x) > 0).length, mt = new Set(L.map(x => fpkMeetOf(x)[0])).size;
          h += fpkHtml({key: 'm:minute', kind: 'minute', title: 'بندهای صورتجلسه', n: L.length, L,
            sub: [late ? '<em>' + toFa(late) + ' عقب</em>' : '', L.length - late ? toFa(L.length - late) + ' باز' : '', 'از ' + toFa(mt) + ' جلسه'].filter(Boolean).join(' · '),
            bar: [late, L.length - late], groupBy: fpkMeetOf, next: () => idx++});
        }
        if(P.site.length){
          const L = P.site.slice().sort((a, b) => String(b.goto && b.goto.id || '').localeCompare(String(a.goto && a.goto.id || '')) || tsOf(b) - tsOf(a));
          const nm = L.filter(x => x.cat === 'missing').length, nh = L.length - nm;
          h += fpkHtml({key: 'm:site', kind: 'site', title: 'کارگاه', n: L.length, L,
            sub: [nm ? toFa(nm) + ' گزارش ثبت‌نشده' : '', nh ? toFa(nh) + ' رخداد ایمنی' : ''].filter(Boolean).join(' · '),
            groupBy: x => x.hse ? ['رخدادهای ایمنی', '', 'hse'] : ['گزارش روز ' + toFa(String((x.goto && x.goto.id) || '').trim() || '—'), '', 'day'], next: () => idx++});
        }
        if(P.news.length){
          const L = P.news.slice().sort((a, b) => tsOf(b) - tsOf(a));
          h += fpkHtml({key: 'm:news', kind: 'news', title: 'برای اطلاع', n: L.length, quiet: true, L,
            sub: toFa(L.length) + ' کار تکمیل‌شده اعلام شد', groupBy: null, next: () => idx++});
        }
      }
    }
    { const nOff = feed.filter(x => !feedIsMuted(x) && feedGrpOff(x) && !x.seen).length;
      if(nOff) h += '<button type="button" class="nr-offn" data-fset="1">' + toFa(nOff) + ' اعلان در دسته‌های خاموش · تنظیمات</button>'; }
    { const nMu = feed.filter(x => feedIsMuted(x)).length;
      if(nMu) h += '<div class="nr-foot"><button type="button" class="nr-lk" data-fmuted="1">' + (feedShowMuted ? 'پنهان کردن بی‌صداها' : toFa(nMu) + ' اعلان بی‌صدا') + '</button>'
        + '<button type="button" class="nr-lk dim" id="fClearDay">پاک کردن امروز</button></div>';
      else h += '<div class="nr-foot"><button type="button" class="nr-lk dim" id="fClearDay">پاک کردن امروز</button></div>';
      if(feedShowMuted && nMu) h += '<div class="nr-day">بی‌صداها</div><div class="nr-list">' + feed.filter(x => feedIsMuted(x)).slice(0, 40).map((x, i) => feedRowHtml(x, i)).join('') + '</div>'; }
    notifPaint(body, h);
  }
  /* یک ردیف اعلان: آیکن رنگی، عنوان پررنگ، یک خط توضیح (نوع · کی · متن)، زمان؛ کلیک کل ردیف = رفتن به مورد */
  const FEED_KIND_LBL = {statement: 'صورت وضعیت', contract: 'قرارداد', design: 'سند طراحی', letter: 'نامه', minute: 'صورتجلسه', task: 'کار', daily: 'گزارش روزانه'};
  const FEED_SHORT = {nudge: 'تلنگر', mention: 'نام شما', comment: 'نظر', due: 'کار شما', missing: 'نقص گزارش', done: 'تکمیل', critical: 'بحرانی'};
  const HSE_ICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z"/><path d="M12 8v4.5"/><path d="M12 15.8h.01"/></svg>';
  function feedPartyOf(x){
    try{
      const g = x.goto || {}, k = String(g.kind || ''), id = String(g.id || '');
      if(!id) return '';
      /* کار اجرایی: مسئول دیگرش (معمولاً پیمانکار) */
      if(/^(task|tasks|activity|فعالیت)$/.test(k)){ let t = null; try{ t = taskById(id); }catch(e){} if(!t) return '';
        const me = nameKey(activeUserName()); return [pick(t,T.m1), pick(t,T.m2), pick(t,T.side)].map(n => String(n || '').trim()).find(n => n && nameKey(n) !== me) || ''; }
      if(['statement', 'contract', 'letter', 'design'].indexOf(k) === -1) return '';
      const r = admRowById(id, k); if(!r) return '';
      const p = String((typeof admParty === 'function' ? admParty(k, r) : '') || '').split(/[|،,]/)[0].trim();
      return p && nameKey(p) !== nameKey(activeUserName()) ? p : '';
    }catch(e){ return ''; }
  }
  function feedRowHtml(x, i){
    const goto = x.goto && (x.goto.id || x.goto.kind === 'general');
    const shortNm = n => String(n || '').replace(/^(آقای|خانم|مهندس|دکتر)\s+/, '');
    const w = x.time ? (feedWhen(x.time) || '') : '';
    const evD = x.evDate ? feedDayFa(x.evDate) : '';
    const tm = evD ? evD : /^(امروز|دیروز)/.test(w) ? (clockOf(x.time) || w.replace(/ · .*/, '')) : w.replace(/ · .*/, '');
    const clean = t => String(t || '').replace(/⟦ref:[a-z]+:[^:⟧]+:([^⟧]*)⟧/g, (m0, t2) => t2 || 'پیوست').replace(/\s+/g, ' ').trim();
    const tx = clean(x.text);
    const whoF = x.who && nameKey(x.who) !== nameKey(activeUserName()) ? x.who : '';
    /* موردی که به چند نفر سپرده شده: همه نام برده می‌شوند (خودم = «شما»)، نه فقط اولی */
    const meK = nameKey(activeUserName()), ppl = (x.avatars && x.avatars.length > 1 && !(x.dcat in {nudge:1, comment:1, mention:1})) ? x.avatars.filter((n, i, a) => n && a.findIndex(y => nameKey(y) === nameKey(n)) === i) : null;
    const pplTx = ppl ? ppl.map(n => nameKey(n) === meK ? 'شما' : shortNm(n)).join('، ') : '';
    const who = pplTx || shortNm(whoF);
    /* جملهٔ کامل و رسمی: «فلانی برای «سند» یادآوری فرستاد» و پیام در خط دوم داخل گیومه */
    const T = '<b class="nr-o">' + esc(x.title) + '</b>', W = '<b class="nr-w">' + esc(who) + '</b>';
    const ASG = {rv: W + ' بررسی داخلی ' + T + ' را به شما سپرد', fix: W + ' ' + T + ' را برای اصلاح به شما سپرد', own: W + ' مسئولیت ' + T + ' را به شما سپرد', ntf: W + ' ' + T + ' را برای بررسی داخلی ابلاغ کرد'};
    const VERB = {nudge: W + ' برای ' + T + ' یادآوری فرستاد', comment: W + ' روی ' + T + ' نظر گذاشت', mention: W + ' در ' + T + ' از شما نام برد', done: W + ' ' + T + ' را تکمیل‌شده اعلام کرد'};
    const hz = x.hse || null;
    const line1 = hz ? '<b class="nr-o">' + esc(hz.typ) + (hz.zone ? ' در ' + esc(hz.zone) : '') + '</b>' + (hz.svT ? ' <em class="nr-hsv">' + esc(hz.svT) + '</em>' : '')
      : (who && x.asg && ASG[x.asg]) ? ASG[x.asg] : (who && VERB[x.dcat]) ? VERB[x.dcat] : T;
    /* واگذاری: به‌جای نقل پیام، چقدر از سپردن گذشته و وضعیت فعلی سند (از هشدار همان سند) */
    const asgDue = x.asg && x.__grp ? x.__grp.find(y => y.cat === 'due') : null;
    const quote = !hz && !x.asg && !!(who && VERB[x.dcat] && tx);
    const stg = x.stage ? (/^نزد /.test(x.stage) ? x.stage : 'در «' + x.stage + '»') + (x.stageDays ? ' · ' + toFa(x.stageDays) + ' روز' : '') : '';
    const meta = x.asg ? [feedAgo(x.time), asgDue ? clean(asgDue.text).replace(/\s*·\s*[۰-۹\d]+\s*روز$/, '') : (x.asg === 'fix' ? 'منتظر اصلاح شما' : x.asg === 'own' ? 'مسئول این مورد شما هستید' : 'منتظر بررسی شما')].filter(Boolean).join(' · ') : quote ? '«' + tx + '»' : [x.dcat === 'critical' ? '' : FEED_SHORT[x.dcat] || '', x.dcat === 'critical' ? shortNm(x.who || '') : who, x.__place || '', tx, stg].filter(Boolean).join(' · ');
    const grp = x.__grp && x.__grp.length ? x.__grp.filter(y => y !== asgDue) : [];
    const unseenG = grp.filter(y => !y.seen);
    /* با زدن ردیف باز می‌شود: متن کامل، جزئیات، پیام‌های دیگر همان مورد و دکمه‌های اقدام */
    const avs = (x.avatars && x.avatars.length ? x.avatars : []).filter(n => nameKey(n) !== nameKey(activeUserName()));
    const info = [['نوع', x.dcat === 'critical' ? 'بحرانی' + (x.goto && FEED_KIND_LBL[x.goto.kind] ? ' · ' + FEED_KIND_LBL[x.goto.kind] : '') : (FEED_SHORT[x.dcat] || '')], x.evDate ? [x.evLbl || 'تاریخ رویداد', toFa(x.evDate)] : ['', ''], [x.evDate ? 'زمان ثبت' : 'زمان', w], ['وضعیت', stg], [ppl || x.dcat === 'critical' || x.dcat === 'due' ? 'مسئول' : 'فرستنده', pplTx || (avs.length ? avs.map(shortNm).join('، ') : shortNm(whoF))]].filter(r => r[1]);
    const btn = (cls, attrs, label) => '<button type="button" class="nr-xb' + (cls ? ' ' + cls : '') + '" ' + attrs + '>' + label + '</button>';
    const acts = (goto ? btn('pri', 'data-fgo="1"', x.openCm ? 'خواندن نظرها' : 'مشاهده') : '')
      + (goto && !x.openCm && x.goto.id && x.goto.id !== 'general' ? btn('', 'data-fgo="doc"', feedGoLabel(x.goto)) : '')
      + (x.reply ? btn('', 'data-nreply="' + esc(x.reply) + '" data-nreply-title="' + esc(x.title) + '"', 'پاسخ') : '')
      + (x.canRemind ? btn('', 'data-fremind="' + esc(x.remindWho || (x.goto && x.goto.who) || x.who) + '" data-fkind="' + esc((x.goto && x.goto.kind) || 'task') + '" data-fid2="' + esc((x.goto && x.goto.id) || '') + '" data-ftitle="' + esc(x.title) + '"', 'یادآوری') : '')
      + (!x.seen ? btn('', 'data-fread="' + esc(x.fid) + '" data-fnid="' + esc(x.nid || '') + '"' + (unseenG.length ? ' data-fgrp="' + esc(unseenG.map(y => y.fid + '|' + (y.nid || '')).join(',')) + '"' : ''), 'خواندم') : '')
      + (feedDocKey(x) ? btn('dim', 'data-fmute="' + esc(feedDocKey(x)) + '"', feedIsMuted(x) ? 'صدادار کردن' : 'بی‌صدا') : '');
    const more = grp.length ? '<div class="nr-xg">' + grp.slice(0, 6).map(y => '<div><b>' + esc(shortNm(y.who) || '') + '</b><span>' + esc(clean(y.text) || y.title || '') + '</span><time>' + esc(y.time ? (feedWhen(y.time) || '') : '') + '</time></div>').join('') + '</div>' : '';
    const metaH = hz ? [hz.ctr, 'گزارش ' + (hz.code ? toFa(hz.code) : 'HSE'), who ? 'از ' + who : ''].filter(Boolean).join(' · ') : '';
    /* بحرانی صورت وضعیت و قرارداد: عکس طرف قرارداد (پیمانکار)؛ بقیه: مسئول فعلی */
    const isCr = x.dcat === 'critical', crWho = isCr ? ((x.goto && /^(statement|contract)$/.test(String(x.goto.kind || '')) && feedPartyOf(x)) || x.who || (x.goto && x.goto.who) || '') : '';
    const crSev = isCr && typeof x.od === 'number' && x.od > 0 ? (x.od > 30 ? 's3' : x.od > 7 ? 's2' : 's1') : '';
    return '<div class="nr' + (x.seen ? '' : ' new') + (isCr ? ' crit' + (crSev ? ' ' + crSev : '') : '') + (hz ? ' hse hs-' + (hz.sev || 'low') : '') + (feedOpen.has(String(x.fid)) ? ' open' : '') + '" style="--c:' + (FEED_COLOR[x.dcat] || 'var(--sky)') + ';--i:' + Math.min(i || 0, 12) + '" data-fid="' + esc(x.fid) + '" role="button" tabindex="0" aria-expanded="' + feedOpen.has(String(x.fid)) + '"'
      + (goto ? ' data-goto-kind="' + esc(x.goto.kind) + '" data-goto-id="' + esc(x.goto.id || 'general') + '" data-goto-who="' + esc(x.goto.who || '') + '"' + (x.openCm ? ' data-goto-cm="1"' : '') : '') + '>'
      + '<div class="nr-h">'
      + (hz ? '<span class="nr-ic nr-hic">' + HSE_ICO + '</span>'
        : isCr && crWho ? '<span class="nr-av nr-cav" title="' + esc(crWho) + '">' + (function(){ try{ const ic = (typeof window.isContractorName === 'function' ? window.isContractorName(crWho) : !!(window.avaOrg && window.avaOrg(crWho))); if(ic && window.ctrAva) return window.ctrAva(crWho); }catch(e){} return avatarHtml(crWho, '', true); })() + '</span>'
        : ppl && x.dcat !== 'critical' ? '<span class="nr-av nr-av2">' + ppl.slice(0, 2).map(n => avatarHtml(n, '', true)).join('') + '<i>' + (FEED_ICON[x.dcat] || '') + '</i></span>'
        : whoF && x.dcat !== 'critical' ? '<span class="nr-av">' + avatarHtml(whoF, '', true) + '<i>' + (FEED_ICON[x.dcat] || '') + '</i></span>'
        /* کار خودم روی یک سند (صورت وضعیت، قرارداد…): عکس طرف همان سند (پیمانکار) با نشان نوع اعلان، به‌جای آیکن خالی */
        : (function(){ const pty = feedPartyOf(x); return pty ? '<span class="nr-av nr-pav" title="' + esc(pty) + '">' + (window.ctrAva ? window.ctrAva(pty) : avatarHtml(pty, '', true)) + '<i>' + (FEED_ICON[x.dcat] || FEED_ICON[x.cat] || '') + '</i></span>' : ''; })()
          || '<span class="nr-ic">' + (FEED_ICON[x.dcat] || FEED_ICON[x.cat] || '') + '</span>')
      + '<span class="nr-b"><span class="nr-l1">' + line1 + (grp.length ? ' <em>' + toFa(grp.length + 1) + ' پیام</em>' : '') + '</span>' + (hz ? '<small>' + esc(metaH) + '</small>' : meta ? '<small' + (quote ? ' class="q"' : '') + '>' + esc(crSev ? meta.split(faDur(x.od)).join('').split(toFa(x.od) + ' روز').join('').replace(/ · \s*·/g, ' ·').replace(/\s{2,}/g, ' ').trim() : meta) + '</small>' : '') + '</span>'
      + '<span class="nr-r">' + (crSev ? '<em class="nr-sev">' + esc(x.od >= 60 ? faDur(x.od) : toFa(x.od) + ' روز') + '</em>' : '<time>' + esc(tm) + '</time>') + '<i class="nr-chev" aria-hidden="true"></i></span></div>'
      + '<div class="nr-x">' + (tx ? '<p class="nr-msg">' + esc(quote ? '«' + tx + '»' : tx) + '</p>' : '')
      +   (info.length ? '<dl class="nr-inf">' + info.map(r => '<div><dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd></div>').join('') + '</dl>' : '')
      +   more + (acts ? '<div class="nr-xa">' + acts + '</div>' : '') + '</div></div>';
  }
  /* کدام ردیف‌ها باز است (بین دوباره کشیدن فهرست می‌ماند) و نمایش «اجرایی» در بحرانی‌ها */
  const feedOpen = new Set();
  let feedTab = 'me', feedView = '';
  /* تنظیمات اعلان‌ها (داخل همان پنجره) */
  function feedSetHtml(){
    const P = feedPrefs(), mgr = canAny('alert.all');
    const sw = (attr, on, t, s, dis) => '<label class="nr-srow' + (dis ? ' dis' : '') + '"><span class="nr-st"><b>' + t + '</b><small>' + s + '</small></span><span class="nr-sw"><input type="checkbox" ' + attr + (on ? ' checked' : '') + (dis ? ' disabled' : '') + '><i></i></span></label>';
    const on = g => P.off.indexOf(g) === -1;
    let h = '<div class="nr-set">'
      + '<button type="button" class="nr-lk nr-back" data-fset="0"><span aria-hidden="true">›</span> بازگشت به اعلان‌ها</button>'
      + '<div class="nr-day">دسته‌ها</div><div class="nr-card">'
      + sw('data-fpg="act"', true, 'نیاز به اقدام', 'کارهای شما، تلنگرها و موعدها · همیشه روشن', true)
      + sw('data-fpg="talk"', on('talk'), 'گفتگو', 'نظرها و نام‌بردن از شما')
      + sw('data-fpg="site"', on('site'), 'کارگاه', 'نقص گزارش روزانه، اعلام تکمیل و رخدادهای ایمنی')
      + (mgr ? sw('data-fpg="crit"', on('crit'), 'بحرانی‌های پروژه', 'اسنادی که از موعد یا مرحله عقب مانده‌اند') : '')
      + (mgr && on('crit') ? sw('data-fexec="1"', feedExecOn(), 'موارد اجرایی در بحرانی‌ها', 'کارهای اجرایی عقب‌مانده هم در فهرست بحرانی بیایند') : '')
      + '</div>'
      + '<div class="nr-day">عدد روی زنگوله</div><div class="nr-seg2" role="radiogroup">'
      + [['all', 'همهٔ اعلان‌های تازه'], ['act', 'فقط نیاز به اقدام']].map(o => '<button type="button" role="radio" aria-checked="' + (P.bell === o[0]) + '" class="' + (P.bell === o[0] ? 'on' : '') + '" data-fpb="' + o[0] + '">' + o[1] + '</button>').join('')
      + '</div>';
    const M = Array.from(feedMutes()), byK = new Map();
    (feedCache || []).forEach(x => { const k = feedDocKey(x); if(k && !byK.has(k)) byK.set(k, x); });
    const ml = M.filter(k => byK.has(k));
    h += '<div class="nr-day">موارد بی‌صدا' + (ml.length ? ' <span>' + toFa(ml.length) + '</span>' : '') + '</div>';
    h += ml.length ? '<div class="nr-card">' + ml.slice(0, 60).map(k => { const x = byK.get(k), kd = FEED_KIND_LBL[(x.goto && x.goto.kind) || ''] || '';
        return '<div class="nr-mrow"><span class="nr-st"><b>' + esc(x.title || 'مورد') + '</b>' + (kd ? '<small>' + kd + '</small>' : '') + '</span><button type="button" class="nr-xb" data-fmute="' + esc(k) + '">صدادار کردن</button></div>'; }).join('') + '</div>'
      : '<p class="nr-note">موردی بی‌صدا نشده است. برای بی‌صدا کردن یک سند، اعلانش را باز کنید و «بی‌صدا» را بزنید.</p>';
    return h + '<p class="nr-note">این تنظیمات فقط برای شما و روی همین دستگاه ذخیره می‌شود.</p></div>';
  }
  const FEED_DOC_K = ['statement', 'contract', 'design', 'letter', 'minute'];
  const feedExecOn = () => { try{ return localStorage.getItem('siteLogM.feedExec.v2') !== '0'; }catch(e){ return true; } };
  const feedIsExec = x => !(x.goto && FEED_DOC_K.indexOf(x.goto.kind) !== -1);
  window.feedCritOk = x => feedExecOn() || !feedIsExec(x);
  /* ردیف اجرایی برای زبانهٔ «اجرایی»: موعد یا تکمیل یک فعالیت برنامه (نه سند، ایمنی، گزارش روزانه یا کار سازمان) */
  const feedIsExecRow = x => !!x && !x.hse && (x.cat === 'due' || x.cat === 'done') && !(x.goto && /^(statement|contract|design|letter|minute|org|daily|ایمنی)$/.test(String(x.goto.kind || '')));
  /* چند رویدادِ یک سند در یک ردیف: اولی می‌ماند و بقیه در __grp («+N رویداد»؛ «خواندم» همه را خوانده می‌کند) */
  function feedGroupRows(L){ const out = [], by = new Map();
    L.forEach(x => { const k = feedDocKey(x); if(k && by.has(k)){ const g = by.get(k); (g.__grp = g.__grp || []).push(x); return; } x.__grp = null; if(k) by.set(k, x); out.push(x); });
    return out; }
  /* ۸۴۶ — بسته‌های جمع‌شونده در اعلان‌ها: کارهای اجرایی (بر اساس طبقه)، بندهای صورتجلسه (بر اساس جلسه)، کارگاه (بر اساس روز) و برای اطلاع */
  const feedPackOpen = new Set(), feedPkSeg = {};
  const FEED_KIND_LBL_PL = {statement: 'صورت وضعیت‌ها', contract: 'قراردادها', design: 'اسناد طراحی', letter: 'نامه‌ها', minute: 'بندهای صورتجلسه'};
  /* ردیف شخصی به کدام بسته می‌رود؛ خالی یعنی ردیف سند/پیام در بالای فهرست */
  const feedPackOf = x => { if(!x || x.dcat === 'critical') return '';
    if(x.cat === 'done') return 'news';
    if(x.hse || (x.cat === 'missing' && !x.forMe)) return 'site';
    if(x.cat === 'due' && !x.asg && x.goto && x.goto.kind === 'minute') return 'minute';
    if(x.cat === 'due' && feedIsExecRow(x)) return 'exec';
    return ''; };
  const fpkTask = x => { try{ return x && x.goto && x.goto.id ? taskById(String(x.goto.id)) : null; }catch(e){ return null; } };
  /* روزهای گذشته از موعد یک کار اجرایی */
  const fpkOd = x => { if(typeof x.od === 'number') return x.od; if(x.__odv != null) return x.__odv;
    let d = null; const t = fpkTask(x); try{ d = t ? daysSince(pick(t,T.due)) : null; }catch(e){}
    if(d == null && /گذشته/.test(String(x.text || ''))) d = 1;
    return (x.__odv = d == null ? -1 : d); };
  const fpkFloorOf = x => { const t = fpkTask(x); let ks = [];
    try{ ks = t ? taskFloorKeysOf(t) || [] : []; }catch(e){}
    if(!ks.length) return ['بدون طبقه', '', 'floor'];
    let lb = ''; try{ lb = ks.length === 1 ? (ks[0] === 'ALL' ? 'کل ساختمان' : floorLabel(ks[0])) : taskFloorCell(t); }catch(e){ lb = ks.join('، '); }
    return [lb || 'بدون طبقه', '', 'floor']; };
  const fpkMeetOf = x => { let r = null; try{ r = admRowById(String((x.goto && x.goto.id) || ''), 'minute'); }catch(e){}
    const sj = r ? String(pick(r,AD.mSubject) || '').trim() : '', dt = r ? String(pick(r,AD.mMeet) || '').trim() : '';
    return [(sj || 'صورتجلسه') + (dt ? ' · ' + toFa(dt) : ''), '', 'meet']; };
  /* محل کار اجرایی برای خط دوم ردیف (طبقه و موقعیت)؛ در گروه طبقه فقط موقعیت */
  const fpkPlace = (x, noFloor) => { const t = fpkTask(x); if(!t) return '';
    let f = '', p = ''; try{ f = noFloor ? '' : taskFloorCell(t); }catch(e){} try{ p = taskPlaceText(t); }catch(e){ p = String(pick(t,T.pos) || ''); }
    return [f ? (/^طبقه|^کل|زیرزمین|همکف|بام/.test(f) ? f : 'طبقه ' + toFa(f)) : '', p].filter(Boolean).join(' · '); };
  const fpkIsCtr = n => { try{ return typeof window.isContractorName === 'function' ? window.isContractorName(n) : !!(window.avaOrg && window.avaOrg(n)); }catch(e){ return false; } };
  const fpkFace = n => (fpkIsCtr(n) && window.ctrAva) ? window.ctrAva(n) : avatarHtml(n, '', true);
  const FPK_ICO = {
    exec: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16M6 20V10l6-5 6 5v10"/><path d="M10 20v-5h4v5"/></svg>',
    minute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 9h6M9 13h6M9 17h3"/></svg>',
    site: HSE_ICO,
    news: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>'};
  const FPK_TONE = {exec: 'alert', minute: 'vi', site: 'warn', news: 'ok', statement: 'sky', contract: 'warn', letter: 'sky', design: 'vi'};
  const fpkDays = d => d >= 60 ? faDur(d) : toFa(d) + ' روز';
  function fpkHtml(o){
    const open = feedPackOpen.has(o.key), L = o.L || [], base = o.all || L;
    const tone = FPK_TONE[o.kind] || 'sky';
    /* چهرهٔ کسانی که این بسته به آنها مربوط است: پیمانکار کار اجرایی، مسئول بند، نفری که گزارش نداده */
    const faces = []; const seenF = new Set(), meK = nameKey(activeUserName());
    base.some(x => { const n = o.kind === 'exec' ? (feedPartyOf(x) || (function(){ const t = fpkTask(x); return t ? String(pick(t,T.side) || '').trim() : ''; })()) : ((o.kind === 'statement' || o.kind === 'contract') && feedPartyOf(x)) || x.who || (x.goto && x.goto.who) || ''; const k = nameKey(n || '');
      if(n && k && k !== meK && !seenF.has(k)){ seenF.add(k); faces.push(n); } return faces.length >= 3; });
    const unseen = base.filter(x => !x.seen).length;
    const bar = o.bar && (o.bar[0] + o.bar[1]) ? '<span class="nr-sbar"><i style="width:' + Math.round(o.bar[0] * 100 / (o.bar[0] + o.bar[1])) + '%"></i></span>' : '';
    let h = '<section class="nr-pk t-' + tone + (open ? ' open' : '') + (o.quiet ? ' quiet' : '') + '" data-pk="' + esc(o.key) + '">'
      + '<button type="button" class="nr-pkh" data-fpk="' + esc(o.key) + '" aria-expanded="' + open + '">'
      + '<span class="nr-pki">' + (FPK_ICO[o.kind] || FPK_ICO.doc) + '</span>'
      + '<span class="nr-pkt"><b>' + esc(o.title) + '</b><small>' + (o.sub || '') + '</small>' + bar + '</span>'
      + (faces.length ? '<span class="nr-pkf" aria-hidden="true">' + faces.map(fpkFace).join('') + '</span>' : '')
      + (o.quiet ? '' : '<span class="nr-pkn' + (unseen ? '' : ' dim') + '">' + toFa(o.n) + '</span>')
      + '<i class="nr-chev" aria-hidden="true"></i></button>';
    if(!open){
      const top = L[0];
      if(top && !o.quiet){ const d = o.kind === 'exec' ? fpkOd(top) : (typeof top.od === 'number' ? top.od : -1), pl = o.kind === 'exec' ? fpkPlace(top) : '';
        h += '<button type="button" class="nr-peek" data-fpk="' + esc(o.key) + '"><span>' + (d > 0 ? 'بیشترین تأخیر' : o.kind === 'exec' || o.kind === 'minute' ? 'نزدیک‌ترین موعد' : 'تازه‌ترین') + ':</span><b>' + esc(String(top.title || '')) + (pl ? ' · ' + esc(pl) : '') + '</b>' + (d > 0 ? '<em class="nr-pill h">' + fpkDays(d) + '</em>' : '') + '</button>'; }
      return h + '</section>';
    }
    if(o.seg) h += '<div class="nr-pseg" role="tablist">' + o.seg.map(s => '<button type="button" role="tab" aria-selected="' + !!s[3] + '" class="' + (s[3] ? 'on' : '') + '" data-fpkseg="' + o.kind + ':' + s[0] + '">' + s[1] + ' <i>' + toFa(s[2]) + '</i></button>').join('') + '</div>';
    const rowOf = (x, noFloor) => { if(o.kind === 'exec' || (x.goto && feedIsExecRow(x))) x.__place = fpkPlace(x, noFloor); return feedRowHtml(x, o.next()); };
    if(!o.groupBy){
      const lim = feedLim['g:' + o.key] || 6;
      h += '<div class="nr-list nr-in">' + L.slice(0, lim).map(x => rowOf(x)).join('') + '</div>';
      if(L.length > lim) h += '<button type="button" class="nr-more2" data-fzmore="g:' + esc(o.key) + '">' + toFa(Math.min(50, L.length - lim)) + ' مورد دیگر ›</button>';
      return h + '</section>';
    }
    const G = new Map(); L.forEach(x => { const g = o.groupBy(x); if(!G.has(g[0])) G.set(g[0], {g, L: []}); G.get(g[0]).L.push(x); });
    const odX = x => (o.kind === 'exec' ? fpkOd(x) : (typeof x.od === 'number' ? x.od : -1));
    const GL = Array.from(G.values()).sort((a, b) => Math.max(...b.L.map(odX)) - Math.max(...a.L.map(odX)) || b.L.length - a.L.length);
    const gLim = feedLim['gg:' + o.key] || 4;
    GL.slice(0, gLim).forEach(({g, L: GLi}) => { const lk = 'g:' + o.key + ':' + g[0], lim = feedLim[lk] || 3, mx = Math.max(...GLi.map(odX));
      const av = g[1] ? (g[2] === 'ctr' ? fpkFace(g[1]) : avatarHtml(g[1], '', true)) : '';
      h += '<div class="nr-pkg"><div class="nr-pgh">' + (av ? '<span class="nr-pga">' + av + '</span>' : '') + '<b>' + esc(g[0]) + '</b><small>' + toFa(GLi.length) + (o.kind === 'exec' ? ' کار' : o.kind === 'site' ? ' مورد' : o.kind === 'minute' ? ' بند' : ' سند') + '</small>'
        + (mx > 0 ? '<em class="nr-pill h">تا ' + fpkDays(mx) + '</em>' : '') + '</div>'
        + '<div class="nr-list nr-in">' + GLi.slice(0, lim).map(x => rowOf(x, g[2] === 'floor')).join('') + '</div>'
        + (GLi.length > lim ? '<button type="button" class="nr-more2" data-fzmore="' + esc(lk) + '">' + toFa(Math.min(50, GLi.length - lim)) + ' مورد دیگر در «' + esc(g[0]) + '» ›</button>' : '') + '</div>'; });
    if(GL.length > gLim){ const rest = GL.slice(gLim), n = rest.reduce((s, r) => s + r.L.length, 0);
      h += '<button type="button" class="nr-more2" data-fzmore="gg:' + esc(o.key) + '">' + toFa(n) + ' مورد دیگر در ' + esc(rest.slice(0, 2).map(r => r.g[0]).join(' و ')) + (rest.length > 2 ? ' و…' : '') + ' ›</button>'; }
    return h + '</section>';
  }


  (function(){
    const bg = document.getElementById('notifModal');
    /* جای پاپ‌اوور از روی زنگ: دسکتاپ کارت ۴۲۰ پیکسلی زیر زنگ، گوشی کارت تمام‌عرض (۸ پیکسل حاشیه) زیر سربرگ */
    function nfPlace(){
      const bb = document.getElementById('bellBtn'), R = bb && bb.getBoundingClientRect();
      if(!R || !R.width || R.bottom > innerHeight * .5){ bg.classList.remove('nfpop'); return; }
      const vw = document.documentElement.clientWidth, vh = innerHeight, cx = R.left + R.width / 2, phone = vw <= 640;
      const w = phone ? vw - 16 : Math.min(420, vw - 24), l = phone ? 8 : Math.max(12, Math.min(vw - w - 12, cx - w / 2)), t = R.bottom + 10;
      bg.style.setProperty('--nft', t + 'px'); bg.style.setProperty('--nfl', l + 'px'); bg.style.setProperty('--nfw', w + 'px');
      bg.style.setProperty('--nfh', Math.max(320, Math.min(phone ? vh * .8 : 700, vh - t - 12)) + 'px');
      bg.style.setProperty('--nfo', Math.round(cx - l) + 'px'); bg.style.setProperty('--nfc', Math.round(cx) + 'px');
      bg.classList.add('nfpop');
      bg.classList.remove('ds-sheet'); const c0 = bg.firstElementChild; if(c0){ c0.classList.remove('ds-card'); c0.style.transform = ''; }
    }
    window.addEventListener('resize', () => { if(!bg.hidden) nfPlace(); });
    document.getElementById('bellBtn').addEventListener('click', async (ev) => {
      if(ev){ ev.preventDefault(); ev.stopPropagation(); }
      clearTimeout(bg.__closeT); bg.classList.remove('closing');
      try{ nfPlace(); }catch(e){ bg.classList.remove('nfpop'); }
      bg.hidden = false;
      feedShowSeen = false; feedView = '';
      /* برگشت از کارت فعالیتی که از همین فهرست باز شده بود: همان دسته و همان جای فهرست */
      const ret = window.__notifRetNow; window.__notifRetNow = null;
      if(!ret){ feedKeep.clear(); window.__notifRet = null; for(const k in feedLim) delete feedLim[k]; feedPackOpen.clear(); }
      const sub0 = document.getElementById('notifSub'); if(sub0) sub0.textContent = 'در حال بررسی…';
      /* فهرستِ دفعهٔ قبل همان لحظه دیده می‌شود؛ تازه‌سازی پشت آن */
      { const nb = document.getElementById('notifBody'); if(!ret && !window.__notifAt){ nb.innerHTML = feedSkelHtml(); nb.__h = ''; } nb.classList.remove('fz-calm'); }
      if(window.__notifAt && !ret){ try{ renderNotif(); }catch(e){} }

      feedCat = ret ? (ret.cat == null ? null : ret.cat) : null;        // null ← زبانهٔ پیش‌فرض («برای من» اگر چیزی هست)

      /* باز شدن هنوز چیزی را خوانده نمی‌کند تا فهرست جلوی چشمتان
         جابه‌جا نشود و ببینید کدام‌ها تازه‌اند؛ علامت خوردن هنگام
         بستن پنجره انجام می‌شود. */
      /* ۸۸۳: ساخت دوبارهٔ فهرست وسط انیمیشن باز شدن (۳۴۰ میلی‌ثانیه) اندازهٔ پنجره را عوض می‌کرد و انیمیشن تکه‌تکه می‌شد؛
         فهرست تازه بعد از پایان باز شدن جایگزین می‌شود (تا آن لحظه فهرست دفعهٔ قبل پیداست) */
      const openAt = performance.now();
      await loadNotif();
      { const wait = 360 - (performance.now() - openAt); if(wait > 0 && !(typeof uiReduced === 'function' && uiReduced())) await new Promise(r => setTimeout(r, wait)); }
      if(bg.hidden || bg.classList.contains('closing')){ bellAck(); refreshBell(); return; }
      renderNotif();
      bellAck();
      refreshBell();
      if(ret){ const nb = document.getElementById('notifBody'); if(nb) requestAnimationFrame(() => { nb.scrollTop = ret.y || 0;
        const c = ret.fid && nb.querySelector('[data-fid="' + ret.fid + '"]'); if(c){ c.classList.add('fz-back'); setTimeout(() => c.classList.remove('fz-back'), 1600); } }); }
    });

    /* بستن پنجره دیگر همه را «خوانده» نمی‌کند: هر اعلان فقط وقتی خوانده می‌شود که
       رویش زده شود (رفتن به مورد)، «خواندم» یا «خواندن همه» زده شود. فهرست همچنان
       روزانه است (امروز و دیروز) و پاک‌شده‌ها بامداد هر روز از نو شروع می‌شوند،
       پس اعلان‌ها روی هم تلنبار نمی‌شوند. */
    function closeNotif(){
      if(bg.hidden || bg.classList.contains('closing')){ /* بسته یا در حال بسته شدن */ }
      const reduce = (typeof uiReduced === 'function') && uiReduced();
      if(reduce){ bg.hidden = true; }
      else{
        bg.classList.add('closing');
        clearTimeout(bg.__closeT);
        bg.__closeT = setTimeout(() => { bg.hidden = true; bg.classList.remove('closing'); }, 230);
      }
      refreshBell();
    }
    window.__closeNotif = closeNotif;
    document.getElementById('notifX').addEventListener('click', closeNotif);
    document.getElementById('notifSet').addEventListener('click', () => { feedView = feedView === 'set' ? '' : 'set'; renderNotif(); const nb = document.getElementById('notifBody'); if(nb) nb.scrollTop = 0; });
    bg.addEventListener('click', e => { if(e.target === bg) closeNotif(); });
    document.addEventListener('keydown', e => {
      if(e.key === 'Escape' && !bg.hidden && !bg.classList.contains('closing')) closeNotif();
    });

    document.getElementById('notifBody').addEventListener('click', e => {
      const dg = e.target.closest('[data-fzdeck]');
      if(dg){ e.stopImmediatePropagation(); try{ window.__closeNotif && window.__closeNotif(); openDeck(false); deckBranch = deckBranchOf(dg.dataset.fzdeck); deckShowCards(0, dg.dataset.fzdeck); }catch(err){ try{ openDeck(); }catch(e2){} } return; }
      const mo = e.target.closest('[data-fzmore]');
      if(mo){ e.stopImmediatePropagation(); const c = mo.dataset.fzmore; feedLim[c] = (feedLim[c] || (c === 'me' ? 30 : /^gg:/.test(c) ? 4 : /^g:[^:]+:[^:]+:/.test(c) ? 3 : /^g:/.test(c) ? 6 : /^c:/.test(c) ? 5 : 25)) + 50; renderNotif(); return; }
      /* بسته‌ها: باز/بسته شدن، زبانهٔ داخل بسته */
      const pkb = e.target.closest('[data-fpk]');
      if(pkb){ e.stopImmediatePropagation(); const k = pkb.dataset.fpk, tile = !pkb.closest('.nr-pk');
        if(tile) feedPackOpen.add(k); else if(feedPackOpen.has(k)) feedPackOpen.delete(k); else feedPackOpen.add(k);
        if(tile) feedCat = '';
        renderNotif();
        const nb = document.getElementById('notifBody'), sc = nb && nb.querySelector('.nr-pk[data-pk="' + k + '"]');
        if(sc && (tile || feedPackOpen.has(k))) requestAnimationFrame(() => { try{ const r = sc.getBoundingClientRect(), rb = nb.getBoundingClientRect(); if(tile || r.top < rb.top || r.top > rb.bottom - 80) nb.scrollTo({top: nb.scrollTop + r.top - rb.top - 8, behavior: (typeof uiReduced === 'function' && uiReduced()) ? 'auto' : 'smooth'}); }catch(er){} });
        return; }
      const pks = e.target.closest('[data-fpkseg]');
      if(pks){ e.stopImmediatePropagation(); const [k, v] = String(pks.dataset.fpkseg).split(':'); feedPkSeg[k] = v; renderNotif(); return; }
      const mu = e.target.closest('[data-fmute]');
      if(mu){ e.stopImmediatePropagation(); feedMuteToggle(mu.dataset.fmute); try{ shrToast(feedMutes().has(mu.dataset.fmute) ? 'بی‌صدا شد؛ اعلان‌های این مورد دیگر نمی‌آید' : 'دوباره اعلان می‌دهد'); }catch(er){} renderNotif(); refreshBell(); return; }
      if(e.target.closest('[data-fmuted]')){ e.stopImmediatePropagation(); feedShowMuted = !feedShowMuted; renderNotif(); return; }
      /* تنظیمات: رفت‌وبرگشت، کلید دسته‌ها، نوع عدد زنگوله */
      const fs = e.target.closest('[data-fset]');
      if(fs){ e.stopImmediatePropagation(); feedView = fs.dataset.fset === '1' ? 'set' : ''; renderNotif(); const nb = document.getElementById('notifBody'); if(nb) nb.scrollTop = 0; return; }
      const fpg = e.target.closest('[data-fpg]');
      if(fpg){ e.stopImmediatePropagation(); setTimeout(() => { const P = feedPrefs(), g = fpg.dataset.fpg; if(g === 'act') return;
          const off = P.off.filter(y => y !== g); if(!fpg.checked) off.push(g); feedPrefSave({off, bell: P.bell}); renderNotif(); refreshBell(); }, 0); return; }
      const fpb = e.target.closest('[data-fpb]');
      if(fpb){ e.stopImmediatePropagation(); const P = feedPrefs(); feedPrefSave({off: P.off, bell: fpb.dataset.fpb === 'act' ? 'act' : 'all'}); renderNotif(); refreshBell(); return; }
      /* زبانه‌ها، کلید «موارد اجرایی» و باز/بسته شدن ردیف */
      const tb = e.target.closest('[data-ftab]');
      if(tb){ e.stopImmediatePropagation(); feedTab = tb.dataset.ftab; const nb = document.getElementById('notifBody'); renderNotif(); if(nb) nb.scrollTop = 0; return; }
      const ex = e.target.closest('[data-fexec]');
      if(ex){ e.stopImmediatePropagation(); setTimeout(() => { try{ localStorage.setItem('siteLogM.feedExec.v2', ex.checked ? '1' : '0'); }catch(er){} renderNotif(); refreshBell(); }, 0); return; }
      const rw = e.target.closest('#notifBody .nr');
      if(rw && !e.target.closest('button, a, input, label, .nr-x')){ e.stopImmediatePropagation(); const k = String(rw.dataset.fid), on = !rw.classList.contains('open');
        if(on) feedOpen.add(k); else feedOpen.delete(k); rw.classList.toggle('open', on); rw.setAttribute('aria-expanded', on); return; }
      const fr0 = e.target.closest('[data-fread]');
      if(!fr0 || fr0.__go) return;
      const card0 = fr0.closest('.fz');
      if(!card0 || ((typeof uiReduced === 'function') && uiReduced())) return;
      e.stopImmediatePropagation(); e.preventDefault();
      card0.style.height = card0.offsetHeight + 'px';
      card0.classList.add('bye');
      setTimeout(() => { fr0.__go = true; fr0.click(); }, 280);
    }, true);
    document.getElementById('notifBody').addEventListener('click', async e => {
      // ---- خواندن یک مورد ----
      const fr = e.target.closest('[data-fread]');
      if(fr){
        e.stopPropagation();
        const nid = fr.dataset.fnid;
        if(nid) await sendAction({action:'nudgeRead', id: nid});
        /* ردیفِ گروهی ← رویدادهای دیگرِ همان سند هم خوانده می‌شوند */
        if(fr.dataset.fgrp){ for(const pr of fr.dataset.fgrp.split(',')){ const [f2, n2] = pr.split('|'); if(n2) try{ await sendAction({action:'nudgeRead', id: n2}); }catch(er){} if(f2) feedMarkSeen(f2); } }
        if(!feedMarkSeen(fr.dataset.fread) && feedSrvOff){
          showDialog('warn','ثبت نشد',
            'حافظهٔ مرورگر پر است و ذخیرهٔ روی سرور هم در دسترس نیست. '
            + 'یک بار صفحه را ببندید و دوباره باز کنید.');
        }
        if(nid){ if(typeof invalidateNudges === 'function') invalidateNudges();
                 await loadNotif(true); }
        renderNotif(); refreshBell();
        return;
      }
      // ---- خواندن همه ----
      if(e.target.closest('#fReadAll')){
        const btn0 = e.target.closest('#fReadAll');
        btn0.disabled = true; btn0.textContent = '…';
        /* فقط همان زبانه: «خواندن همه» در «برای من» بحرانی‌های پروژه را خوانده نمی‌کند و برعکس */
        const ids = feedCache.filter(x => !x.seen && ((x.dcat === 'critical') === (feedTab === 'crit')));
        for(const x of ids){ if(x.nid) await sendAction({action:'nudgeRead', id: x.nid}); }
        feedMarkSeen(ids.map(x => x.fid));
        if(typeof invalidateNudges === 'function') invalidateNudges();
        await loadNotif(true);
        renderNotif(); refreshBell();
        return;
      }
      // ---- نمایش یا پنهان کردن خوانده‌شده‌ها ----
      if(e.target.closest('#fToggleSeen')){
        feedShowSeen = !feedShowSeen;
        renderNotif();
        return;
      }
      // ---- پاک کردن اعلان‌های امروز ----
      if(e.target.closest('#fClearDay')){
        if(!await askConfirm('پاک کردن اعلان‌ها',
             'اعلان‌های این فهرست حذف شوند؟ موارد باز و موعددارها تا پایان امروز پنهان می‌شوند.',
             'پاک کن')) return;
        const body0 = document.getElementById('notifBody');
        if(body0) body0.innerHTML = '<div class="empty">در حال پاک کردن…</div>';

        // حذف واقعی ردیف‌های تلنگر، نظر و گزارش‌نفرستاده
        const delIds = [];
        feedCache.forEach(x => {
          if(x.cat === 'due') return;                 // اینها ردیف دیتابیس ندارند
          if(x.nid) delIds.push(x.nid);
          // برای مدیر، ردیف گزارش‌نفرستاده به نام دیگری ثبت شده
          if(x.cat === 'missing' && !x.nid && x.rowId) delIds.push(x.rowId);
        });
        let bad = 0;
        for(const id of delIds){
          const ok = await sendAction({action:'delete', target:'nudge', id});
          if(!ok) bad++;
        }
        // اعلان‌های گزارش‌نفرستاده‌ای که پاک شدند، دوباره ساخته نشوند
        feedCache.forEach(x => {
          if(x.cat !== 'missing') return;
          const row = ((nudgeCache.rows) || []).find(r => String(pick(r,N.id)) === String(x.rowId));
          if(row) missResolved.add(String(pick(row,N.title) || ''));
        });
        // موارد موعددار تا پایان امروز پنهان می‌شوند
        feedCache.forEach(x => { if(x.cat === 'due' && x.goto && x.goto.id) muteAlert(x.goto.id); });
        feedMarkSeen(feedCache.map(x => x.fid));
        feedMarkCleared(feedCache.map(x => x.fid));   // واقعاً از فهرست بیرون بروند
        markNotifSeen();
        if(typeof invalidateNudges === 'function') invalidateNudges();
        await loadNotif(true);
        renderNotif(); refreshBell();
        if(bad) showDialog('warn','بخشی پاک نشد',
          toFa(bad) + ' مورد را سرور اجازهٔ حذف نداد؛ ولی از فهرست شما کنار رفتند.');
        return;
      }
      // ---- یادآوری (ادمین و مدیریت) ----
      const frm = e.target.closest('[data-fremind]');
      if(frm){
        e.stopPropagation();
        if(window.__closeNotif) window.__closeNotif();
        else document.getElementById('notifModal').hidden = true;   // پشتیبان
        /* کارت گروهی: تلنگر به نفر اول، بقیه از پیش انتخاب‌شده */
        const rw = String(frm.dataset.fremind || '').split('|').filter(Boolean);
        openNudge(rw[0], frm.dataset.fkind || 'task',
                  frm.dataset.fid2 || '', frm.dataset.ftitle || '');
        if(rw.length > 1){
          nudgeExtra = new Set(rw.slice(1));
          const pk = document.getElementById('nudgePicks');
          if(pk){ pk.innerHTML = nudgePicksHtml(rw[0]); pk.hidden = false; }
          const mb = document.getElementById('nudgeMoreBtn'); if(mb) mb.classList.add('on');
        }
        const box = document.getElementById('nudgeMsg');
        if(box) box.value = 'یادآوری: لطفاً وضعیت این مورد را مشخص کنید.';
        return;
      }
      // ---- رفتن به مورد ----
      const fg = e.target.closest('[data-fgo]');
      if(fg){
        e.stopPropagation();
        const card = fg.closest('[data-goto-id]');
        if(card){
          // رفتن به یک مورد یعنی خواندنش — ولی فقط همان یکی
          const fid = card.dataset.fid;
          if(fid){
            feedMarkSeen(fid);
            feedKeep.add(String(fid));
            try{ const nb0 = document.getElementById('notifBody'); window.__notifRet = {y: nb0 ? nb0.scrollTop : 0, cat: feedCat, fid: String(fid), until: Date.now() + 20 * 60000}; }catch(e){}
            const row = (feedCache || []).find(x => String(x.fid) === String(fid));
            if(row && row.nid){ try{ sendAction({action:'nudgeRead', id: row.nid}); }catch(e){} }
          }
          try{ pushNavBack('اعلان‌ها', () => { const bb = document.getElementById('bellBtn'); if(bb) bb.click(); }); }catch(e){}
          if(window.__closeNotif) window.__closeNotif();
          else document.getElementById('notifModal').hidden = true;   // پشتیبان
          const wantCm = card.dataset.gotoCm === '1';
          const cmId = card.dataset.gotoId;
          /* اعلانِ فعالیت، کارت فعالیت همان مورد را باز می‌کند؛ اعلانِ سند دفتر فنی (صورت وضعیت، قرارداد، نامه…) خود سند را در دفتر فنی */
          const itemEl = await gotoAdminItem(card.dataset.gotoKind, cmId, card.dataset.gotoWho, fg.dataset.fgo === 'doc' ? true : 'doc');
          /* برای نظرها پنجرهٔ نظرهای همان کارت هم باز می‌شود؛
             دکمه‌ای انتخاب می‌شود که واقعاً روی صفحه دیده می‌شود. */
          if(wantCm && cmId){
            for(let t = 0; t < 20; t++){
              const cands = Array.from(document.querySelectorAll('.cm-open[data-cm-id="' + cmId + '"]'));
              const b = (itemEl && cands.find(x => itemEl.contains(x) && x.getClientRects().length))
                     || cands.find(x => x.getClientRects().length);
              if(b){
                if(!b.classList.contains('on')) b.click();
                setTimeout(() => {
                  const pnl = b.closest('.cm-bar') && b.closest('.cm-bar').parentElement.querySelector('.cm-panel:not([hidden])');
                  (pnl || b).scrollIntoView({behavior:'smooth', block:'center'});
                }, 200);
                break;
              }
              await sleepMs(150);
            }
          }
        }
        return;
      }

      const rp = e.target.closest('[data-nreply]');
      if(rp){
        if(window.__closeNotif) window.__closeNotif();
        else document.getElementById('notifModal').hidden = true;   // پشتیبان
        await openMessages(rp.dataset.nreply);
        const box2 = document.getElementById('msgText');
        if(box2){
          box2.value = rp.dataset.nreplyTitle ? 'دربارهٔ ' + rp.dataset.nreplyTitle + ': ' : '';
          box2.focus();
        }
        return;
      }
      // پنهان کردن یک مورد بحرانی تا پایان امروز

      // کلیک روی یک مورد بحرانی: رفتن به فهرست همان شخص
      const gz = e.target.closest('.nz-go');
      if(gz && !e.target.closest('button')){
        if(window.__closeNotif) window.__closeNotif();
        else document.getElementById('notifModal').hidden = true;   // پشتیبان
        gotoAdminItem('general', 'general', gz.dataset.goWho || '');
        return;
      }

      const gt = e.target.closest('[data-goto-id]');
      if(gt && !(gt.classList.contains('nz') && e.target.closest('button'))){
        if(window.__closeNotif) window.__closeNotif();
        else document.getElementById('notifModal').hidden = true;   // پشتیبان
        const go = gt.querySelector('[data-fgo="1"]');
        if(go){ go.click(); return; }
        gotoAdminItem(gt.dataset.gotoKind, gt.dataset.gotoId, gt.dataset.gotoWho, 'doc');
        return;
      }
      // یادآوری مستقیم به کسی که گزارش نداده

      const nb = e.target.closest('button[data-nudge-to]');
      if(nb) openNudge(nb.dataset.nudgeTo, nb.dataset.nudgeKind, nb.dataset.nudgeId, nb.dataset.nudgeTitle);
    });
  })();

  document.addEventListener('click', e => {
    const b = e.target.closest('button[data-nudge-to]');
    if(!b || e.target.closest('#notifBody')) return;
    openNudge(b.dataset.nudgeTo, b.dataset.nudgeKind, b.dataset.nudgeId, b.dataset.nudgeTitle);
  });

