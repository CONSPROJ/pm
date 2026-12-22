  async function renderProfile(){
    const name = profileState.name;
    const body = document.getElementById('profileBody');
    const me = (nameKey(name) === nameKey(activeUserName()));
    /* پروفایل دیگران: یک «کارتابل شخص» به‌جای دو زبانهٔ قدیمی */
    if(!me && profileState.tab !== 'person'){
      if(profileState.tab === 'reports') pf3Sub.person = 'rep';
      else if(profileState.tab === 'tasks') pf3Sub.person = 'mine';
      profileState.tab = 'person';
    }
    // تب‌های برداشته‌شده به کارتابل می‌روند (همه حالا یک‌جا هستند)
    if(me && ['msgs','mgreport','general','tasks','reports'].indexOf(profileState.tab) !== -1){
      const old = profileState.tab;
      profileState.tab = 'kart';
      if(old === 'reports') pf3Sub.kart = 'rep';
      else if(old === 'tasks') pf3Sub.kart = 'mine';
    }
    body.innerHTML = profileHeader(name) + '<div class="empty">در حال دریافت…</div>';
    pfCoverLoad(name);

    /* تنظیمات شخصی به داده‌های روز و کارها نیازی ندارد؛ بی‌انتظار شبکه ساخته می‌شود */
    const fastSt = me && profileState.tab === 'settings' && !((pf3Sub && pf3Sub.settings) || '');
    let b = null;
    if(!fastSt){
      try{ [b] = await Promise.all([fetchBundle(profileState.date), loadTaskBlockers().catch(() => null)]); }catch(e){}
      // جریمه‌های در انتظار، برای سرپرست کارگاه و ادمین
      if(me && wrkFineApprover()){ try{ await wrkLoadPending(); }catch(e){} }
    }
    if(me && profileState.tab === 'kart'){ try{ await leaveLoad(); }catch(e){} }
    const day = (b && b.day) || {rows:[], issues:[], machines:[]};
    const tasks = (b && b.tasks) || [];
    const adm = (b && b.admin) || null;
    try{ profileState.__tk = tasks; profileState.__adm = adm; }catch(e){}

    /* شمارندهٔ هشدار روی تب «فعالیت‌ها» پیش از ساخت نوار تب حساب
       می‌شود. قبلاً فقط داخل شاخهٔ همان تب حساب می‌شد، پس تا یک بار
       وارد آن تب نمی‌شدید عددش صفر می‌ماند. */
    try{
      const rows0 = tasks.filter(r =>
          nameKey(pick(r,T.m1)) === nameKey(name) || nameKey(pick(r,T.m2)) === nameKey(name))
        .concat(
          (typeof adminAsTasks === 'function' ? adminAsTasks(adm) : [])
            .filter(r => nameKey(pick(r,T.m1)) === nameKey(name)
                      || nameKey(pick(r,T.m2)) === nameKey(name)));
      /* یک فهرست، یک منبع: هم شمارندهٔ تب و هم نشان هر بخش از همین
         مجموعه خوانده می‌شوند. قبلاً تب از criticalList می‌خواند و
         بخش‌ها از criticalOf با گزینه‌های متفاوت، پس عددها نمی‌خواندند. */
      const critRows = (typeof criticalList === 'function')
        ? criticalList(rows0, {includeExec:true, ignoreMuted:true, noNudge:true})
        : [];
      profileState.warnIds = new Set(critRows.map(x => String(x.id)));
      profileState.warnCount = profileState.warnIds.size;
    }catch(e){
      profileState.warnIds = new Set();
      profileState.warnCount = 0;
    }

    const pfSt = (() => {
      try{
        const rr = day.rows.filter(r => pick(r,F.engineer) === name);
        const menN = rr.reduce((n, r) => n + num(pick(r,F.ostad)) + num(pick(r,F.shagerd)), 0);
        const mine = tasks.filter(r => nameKey(pick(r,T.m1)) === nameKey(name) || nameKey(pick(r,T.m2)) === nameKey(name))
          .concat((typeof adminAsTasks === 'function' ? adminAsTasks(adm) : []).filter(r => nameKey(pick(r,T.m1)) === nameKey(name)));
        return {rows: rr.length, men: menN, open: mine.filter(r => taskStatus(r).cls !== 'done').length, warn: profileState.warnCount || 0};
      }catch(e){ return {rows:0, men:0, open:0, warn:0}; }
    })();
    let h = fastSt ? profileHeader(name) : profileHeader(name, pfSt);

    if(profileState.tab === 'settings'){
      let workers = 0;
      const mineRows = day.rows.filter(r => pick(r,F.engineer) === name);
      mineRows.forEach(r => { workers += num(pick(r,F.ostad)) + num(pick(r,F.shagerd)); });
      const myTasks = tasks.filter(r =>
        nameKey(pick(r,T.m1)) === nameKey(name) || nameKey(pick(r,T.m2)) === nameKey(name));

      void workers; void myTasks;
      const row = (id, ic, t, d, cls, extra) => '<button type="button" class="pf2-row' + (cls ? ' ' + cls : '') + '" id="' + id + '">'
        + '<span class="ic">' + ic + '</span><span class="tx"><b>' + t + '</b>' + (d ? '<small>' + d + '</small>' : '') + '</span>'
        + (extra || '<span class="ar">' + PF_I.next + '</span>') + '</button>';
      /* تنظیمات شخصی (بدون زیربخش): بخش‌های سنگین مدیریت ساخته نمی‌شوند تا صفحه زود باز شود */
      const stSub = (pf3Sub && pf3Sub.settings) || '';
      const admUsers = me && !!stSub && (canAny('users.manage'));
      const ctTool = me && !!stSub && (can('ctr.contact') || can('rep.hr'));
      const admTools = admUsers || ctTool;
      /* تنظیمات v3: «حساب من» همیشه باز؛ ابزارهای مدیریت به شکل کاشی که هر کدام
         بخش خودش را زیر کاشی‌ها باز می‌کند (مثل کارتابل) */
      const ST_I = {
        users:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3 19c.8-3.2 3.2-5 6-5s5.2 1.8 6 5"/><path d="M16 4.6a3 3 0 010 6M17.5 14.2c1.8.6 3 2.2 3.5 4.8"/></svg>',
        ct:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9.5" cy="11" r="2.3"/><path d="M6 16.5c.7-1.7 2-2.6 3.5-2.6s2.8.9 3.5 2.6M15 10h3M15 13.5h3"/></svg>',
        data:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="6" rx="7" ry="2.8"/><path d="M5 6v6c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6M5 12v6c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-6"/></svg>',
        rpt:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8M6 7h12a1 1 0 011 1v11a1 1 0 01-1 1H6a1 1 0 01-1-1V8a1 1 0 011-1z"/><path d="M9 12l2 2 4-4"/></svg>'
      };
      h += stPersonalHtml(name, me, row);
      if(me) setTimeout(() => { try{ pushPaint(); }catch(e){} try{ stHealthFill(); }catch(e){} }, 60);
      if(admTools) h += pf3NavHtml('settings', [['#adm', 'مدیریت سامانه'],
        ...(admUsers ? [['users', 'کاربران و دسترسی', 0, ST_I.users, 'افراد، سمت‌ها، نوع دسترسی و اعلان‌ها', 'sky']] : []),
        ...(isAdminUser() ? [['sec', 'امنیت و پشتیبان', 0, BK_I.shield, 'وضعیت سرور، پشتیبان‌گیری و ورودها', 'bad'], ['up', 'محل آپلود', 0, UP_I.up, 'فضای ابری، سامانه یا گوگل درایو', ''], ['chain', 'زنجیرهٔ تأیید', 0, RVC_I, 'ترتیب بررسی داخلی اسناد', 'ok']] : []),
        ...(ctTool ? [['ct', 'مرکز پرونده‌ها', 0, ST_I.ct, 'طرف‌ها، پرسنل، قرارداد و مالی، تطبیق نام‌ها و اکسل', 'ok']] : []),
        ...(isAdminUser() ? [['data', 'پایگاه داده', 0, ST_I.data, 'دیدن و ویرایش مستقیم جدول‌ها', 'warn'], ['rpt', 'مسئولان ثبت روزانه', 0, ST_I.rpt, 'چه کسانی هر روز باید گزارش بدهند', 'sky']] : []),
        ...(admUsers && can('msg.broadcast') ? [['bc', 'پیام گروهی', 0, PF_I.mega, 'یک پیام برای همهٔ کاربران', '']] : []),
        ...(admUsers ? [['log', 'سابقهٔ فعالیت کاربران', 0, PF_I.log, 'ورودها و کارهای هر کاربر', '']] : [])]);
      if(ctTool){ h += '<div class="pf3-pane" data-pf3p="ct"><div class="ctd" id="ctDir"></div></div>'; setTimeout(() => { try{ ctcRepaint(); }catch(e){} }, 40); }

      if(admUsers){
        h += '<div class="pf3-pane" data-pf3p="bc"><div class="pf2-card pf2-bc">'
          +   '<div class="pf2-ch"><span class="ic">' + PF_I.mega + '</span><span class="tx"><b>پیام گروهی</b><small>برای هر نفر جداگانه فرستاده می‌شود، نه در گفت‌وگوی عمومی</small></span></div>'
          +   '<div class="field" style="margin:10px 0 8px;"><label for="bcMsg" class="sr-only">پیام به همهٔ کاربران</label>'
          +   '<textarea id="bcMsg" placeholder="متن پیام به همهٔ کاربران…"></textarea></div>'
          +   '<div class="pf2-cf"><button type="button" class="mini go" id="bcSend">' + PF_I.mega + 'ارسال به همه</button></div>'
          + '</div></div>'
          + '<div class="pf3-pane" data-pf3p="log"><div class="ulx" id="ulx"></div>' + (isAdminUser() ? '<div class="trs" id="trashBox"></div>' : '') + '</div>';
        setTimeout(() => { try{ if(pf3Sub.settings === 'log') renderUserLog(); }catch(e){} }, 40);

        h += '<div class="pf3-pane" data-pf3p="users"><div id="adminPanel" class="um-host"><div class="empty">در حال دریافت فهرست کاربران…</div></div></div>';
        if(isAdminUser()){
          h += '<div class="pf3-pane" data-pf3p="data"><div id="dataCenter" class="dc-host"><div class="empty">در حال آماده‌سازی…</div></div></div>';
          h += '<div class="pf3-pane" data-pf3p="sec"><div class="sys-host">' + bkPanelHtml() + '</div></div>'
            + '<div class="pf3-pane" data-pf3p="up"><div class="sys-host">' + upCfgHtml() + '</div></div>'
            + '<div class="pf3-pane" data-pf3p="chain"><div class="sys-host">' + (rvcDraft = null, rvcHtml()) + '</div></div>';
          h += '<div class="pf3-pane" data-pf3p="rpt"><div id="rptPanel" class="rpt-host"><div class="empty">در حال دریافت گزارش‌ها…</div></div></div>';
          setTimeout(() => { try{ renderRptPanel(); }catch(e){} try{ renderDataCenter(); }catch(e){} }, 30);
        }
      }
    }

    /* ====== کارتابل ======
       پنل من، پنل مدیریتی، گزارش‌های من و مرخصی یک‌جا. هر بخش همان
       کدی است که پیش‌تر زبانهٔ خودش را می‌ساخت؛ اینجا خروجی هرکدام در
       یک «پنجره» (pf3-pane) جمع می‌شود و کاشی‌ها بینشان جابه‌جا می‌کنند.
       دسترسی‌ها دقیقاً همان قبلی است: بخش‌های مدیریتی با همان شرط‌ها. */
    const K = me && profileState.tab === 'kart';
    const PK = !me && profileState.tab === 'person';
    let kRep = '', kMine = '', kMgrPanes = '', kMgrReps = '', kSubs = [];
    profileState.kProj = null; profileState.kMine = null;
    if(profileState.tab === 'reports' || K || PK){
      const h0 = h; h = '';
      const mineRows = day.rows.filter(r => pick(r,F.engineer) === name);
      const mineIss  = day.issues.filter(r => pick(r,F.engineer) === name);
      const mineMac  = day.machines.filter(r => pick(r,F.engineer) === name);
      day.rows.concat(day.issues, day.machines).forEach(r => {
        const id = pick(r,F.id); if(id) rowMap.setK('day', id, r);
      });

      const pfMen = mineRows.reduce((n, r) => n + num(pick(r,F.ostad)) + num(pick(r,F.shagerd)), 0);
      const pfAm = mineRows.filter(r => isAmani(pick(r,F.contractor))).reduce((n, r) => n + num(pick(r,F.ostad)) + num(pick(r,F.shagerd)), 0);
      h += '<div class="pf2-dbar">'
        + '<button type="button" class="pf2-dn" data-pf-day="-1" title="روز قبل" aria-label="روز قبل">' + PF_I.prev + '</button>'
        + '<div class="field pf2-date"><label for="pfDate" class="sr-only">تاریخ گزارش</label>'
        + '<input type="text" id="pfDate" class="date-in" value="' + esc(profileState.date) + '"></div>'
        + '<button type="button" class="pf2-dn" data-pf-day="1" title="روز بعد" aria-label="روز بعد">' + PF_I.next + '</button>'
        + '<button type="button" class="pf2-copy" id="pfCopy">' + PF_I.copy + '<span>کپی متن گزارش</span></button>'
        + '</div>';
      if(mineRows.length)
        h += '<div class="pf2-sum"><span><b>' + toFa(mineRows.length) + '</b> ردیف</span><span><b>' + toFa(pfMen) + '</b> نفر</span>'
          + '<span class="am"><i></i>امانی ' + toFa(pfAm) + '</span><span class="pe"><i></i>پیمانی ' + toFa(pfMen - pfAm) + '</span>'
          + (mineIss.length ? '<span class="bad"><b>' + toFa(mineIss.length) + '</b> مانع</span>' : '') + '</div>';

      h += pfSh(PF_I.act, 'فعالیت‌ها', toFa(mineRows.length));
      h += mineRows.length
        ? '<div class="pf2-acts">' + mineRows.map(r => {
            const c = pick(r,F.contractor) || '', am = isAmani(c);
            const o = num(pick(r,F.ostad)), sh = num(pick(r,F.shagerd));
            const a2 = pick(r,F.activity), z = pick(r,F.zone), z2 = pick(r,F.sub), sk = pick(r,F.skill);
            return '<div class="rv pf2-r ' + (am ? 'am' : 'pe') + '" data-id="' + esc(pick(r,F.id)) + '" data-scope="view" data-target="activity">'
              + '<div class="rp2-c">'
              +   (c ? '<button type="button" class="rp2-cn" data-hrprof="' + esc(c) + '">' + esc(c) + '</button>' : '<b class="rp2-cn none">—</b>')
              +   '<span class="rp2-tags">' + (am ? '<span class="rp2-t am">امانی</span>' : '')
              +   (sk ? '<span class="rp2-t sk">' + esc(sk) + '</span>' : '')
              +   (r.__balance ? '<span class="rp2-t bal">از گزارش کارگری</span>' : '') + '</span>'
              + '</div>'
              + '<div class="rp2-a' + (a2 ? '' : ' none') + '">' + (a2 ? esc(a2) : 'شرح فعالیت نوشته نشده')
              +   (z ? '<span class="rp2-sub z">' + esc(z) + (z2 ? ' · ' + esc(z2) : '') + '</span>' : '')
              +   (pick(r,F.photos) ? phStripHtml(pick(r,F.photos), c, 0, {d: pick(r,F.date) || '', ctr: c, loc: [z, z2].filter(Boolean).join(' › '), act: a2 || '', by: pick(r,F.engineer) || '', src: 'گزارش روزانه'}) : '') + '</div>'
              + '<div class="rp2-m"><b>' + toFa(o + sh) + '</b><u>نفر</u>'
              +   (r.__balance ? '' : '<span class="rp2-os"><i class="o"></i>' + toFa(o) + '<i class="s"></i>' + toFa(sh) + '</span>') + '</div>'
              + (me && pick(r,F.id) && !r.__balance ? '<span class="row-act rp2-x">' + editIcons(pick(r,F.id)) + '</span>' : '')
              + '</div>';
          }).join('') + '</div>'
        : '<div class="pf2-empty">' + PF_I.act + '<b>برای این تاریخ فعالیتی ثبت نشده است</b><small>با دکمه‌های کنار تاریخ، روز دیگری را ببینید.</small></div>';

      if(mineIss.length){
        h += '<div class="tcal pfp rp2-iss pf2-issp">'
          + '<button type="button" class="tcal-toggle"><span class="tt-ico">' + TD_I.warn + '</span>'
          +   '<b>مشکلات و موانع</b><span class="tt-n">' + toFa(mineIss.length) + ' مورد</span><span class="tt-arrow">▾</span></button>'
          + '<div class="tcal-body">' + mineIss.map(r => issueCardHtml(r, 'view')).join('') + '</div></div>';
      }
      if(mineMac.length){
        h += pfSh(TD_I.mach, 'ماشین‌آلات', toFa(mineMac.length))
          + '<div class="pf2-mach">' + mineMac.map(r => machineCardHtml(r, 'view')).join('') + '</div>';
      }
      if(K || PK){ kRep = h; h = h0; } else h = h0 + h;
    }

    if(!me){
      /* دکمهٔ «ارسال پیام» حالا داخل سربرگ پروفایل است */
    }

    if(profileState.tab === 'msgs' && me){
      await loadMessages();
      const meNow2 = activeUserName();

      // آخرین پیام هر گفت‌وگو
      const lastBy = new Map();
      allMessages.forEach(r => {
        if(pick(r,N.kind) !== MSG_KIND) return;
        const to = pick(r,N.to), from = pick(r,N.from);
        const involved = nameKey(to) === nameKey(meNow2) || nameKey(from) === nameKey(meNow2)
          || to === PUBLIC_ROOM;
        if(!involved) return;
        const key = (to === PUBLIC_ROOM) ? PUBLIC_ROOM
          : (nameKey(from) === nameKey(meNow2) ? to : from);
        const prev = lastBy.get(key);
        if(!prev || String(pick(r,N.time)) > String(pick(prev,N.time))) lastBy.set(key, r);
      });

      const rows2 = Array.from(lastBy.entries())
        .sort((a,b) => String(pick(b[1],N.time)).localeCompare(String(pick(a[1],N.time))));

      h += '<div class="rule"><h3>آخرین پیام‌ها</h3><span class="n">'+toFa(rows2.length)+'</span></div>';
      h += rows2.length
        ? rows2.map(([who, r]) => {
            const mineMsg = nameKey(pick(r,N.from)) === nameKey(meNow2);
            const unread = !mineMsg && pick(r,N.state) !== 'خوانده‌شده';
            const txt = String(pick(r,N.msg) || '');
            return '<button type="button" class="p-card'+(unread ? ' has-new' : '')+'" '
              + 'data-open-chat="'+esc(who)+'">'
              + (who === PUBLIC_ROOM
                  ? '<span class="ava lg" style="background:var(--sky-soft);color:var(--sky);">👥</span>'
                  : avatarHtml(who, 'lg'))
              + '<span class="pi"><b>'+esc(who)+'</b>'
              + '<span class="rl">' + (mineMsg ? 'شما: ' : '')
              + esc(txt.length > 46 ? txt.slice(0,46) + '…' : txt) + '</span></span>'
              + '<span class="rl" style="margin-inline-start:auto;white-space:nowrap;">'
              + esc(clockOf(pick(r,N.time)) || '') + '</span>'
              + '</button>';
          }).join('')
        : '<div class="empty">پیامی رد و بدل نشده است.</div>';

      // کسانی که هنوز با آن‌ها گفت‌وگویی نشده
      const had = new Set(rows2.map(x => nameKey(x[0])));
      const fresh = allPeopleNames()
        .filter(n2 => nameKey(n2) !== nameKey(meNow2) && !had.has(nameKey(n2)))
        .sort((a2,b2) => a2.localeCompare(b2,'fa'));
      if(fresh.length){
        h += '<div class="rule"><h3>شروع گفت‌وگوی تازه</h3>'
          + '<span class="n">' + toFa(fresh.length) + '</span></div>'
          + fresh.map(n2 =>
              '<button type="button" class="p-card slim" data-open-chat="' + esc(n2) + '">'
              + avatarHtml(n2, 'lg')
              + '<span class="pi"><b>' + esc(n2) + '</b>'
              +   (roleOf(n2) ? '<span class="rl">' + esc(roleOf(n2)) + '</span>' : '')
              + '</span>'
              + '<span class="pc-go">پیام</span></button>').join('');
      }
    }

    if(K && (canSendGeneral() || isMgrView())){
      const h0 = h; h = '';
      /* ====== پنل مدیریتی v2 ======
         ۱) وضعیت امروز پروژه در چهار عدد  ۲) کارهای سریع
         ۳) موارد نیازمند توجه (باز)  ۴) اخبار و تغییرات (باز)
         ۵) ابلاغ فعالیت و تقویمش  ۶) یادآورها */
      const allT = (tasks || []).concat(typeof adminAsTasks === 'function' ? (adminAsTasks(adm) || []) : []);
      const openT = allT.filter(r => taskStatus(r).cls !== 'done');
      let critN = 0;
      try{ critN = (typeof criticalList === 'function') ? criticalList(allT, {includeExec:true, ignoreMuted:true, noNudge:true}).length : 0; }catch(e){}
      const engN = new Set(day.rows.map(r => pick(r,F.engineer)).filter(Boolean)).size;
      const menN = day.rows.reduce((n, r) => n + num(pick(r,F.ostad)) + num(pick(r,F.shagerd)), 0);
      /* عددهای امروزِ پروژه حالا در سربرگ کارتابل‌اند (تکراری بود) */
      profileState.kProj = {eng: engN, men: menN, open: openT.length, crit: critN};

      const q = (go, ic, t, d, cls) => '<button type="button" class="mg2-q' + (cls ? ' ' + cls : '') + '" data-pfq="' + go + '">'
        + '<span class="ic">' + ic + '</span><span class="tx"><b>' + t + '</b><small>' + d + '</small></span></button>';
      void q;   /* کارهای سریع دیگر جدا نیستند؛ همه در کاشی‌های «بخش‌ها» آمده‌اند */
      /* ====== پنل مدیریتی v3: زیربخش‌ها ======
         به‌جای شش بخش پشت‌سرهم، هر بار یک بخش؛ کارهای سریع و عددهای
         امروز بالای همه می‌مانند. */
      const subs = [];
      const NEWS_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h11a2 2 0 012 2v13a1 1 0 01-1 1H6a2 2 0 01-2-2V5a1 1 0 011-1z"/><path d="M18 8h2v10a2 2 0 01-2 2M8 8h6M8 12h6M8 16h4"/></svg>';
      if(isMgrView()) subs.push(['crit', 'نیازمند توجه', critN, TD_I.warn, 'موارد بحرانی هر نفر', 'bad'],
                                ['news', 'اخبار و تغییرات', 0, NEWS_IC, 'دو هفتهٔ اخیر', 'sky']);
      if(canSendGeneral()) subs.push(['gen', 'ابلاغ', 0, PF_I.mega, 'فعالیت، صورت وضعیت، قرارداد', 'ok'],
        ['cal', 'تقویم فعالیت‌ها', 0, KT_I.cal, 'همهٔ موعدها روی تقویم', 'sky']);
      if(canRemind()) subs.push(['rem', 'یادآورها', 0, PF_I.log, 'ثبت و فهرست یادآورها', 'warn']);
      if(wrkFineApprover()){
        const nF = (wrkPending || []).filter(isFineAny).length;
        subs.push(['fine', 'جریمه‌ها', nF, TD_I.warn, nF ? 'در انتظار تأیید شما' : 'جریمهٔ تازه‌ای نیست', nF ? 'bad' : 'ink']);
      }
      /* این دو بخشی در پنل ندارند و مستقیم باز می‌شوند */
      subs.push(['deck', 'کارت‌های فعالیت', 0, SEC_ICON.adm, 'مرور کارت‌به‌کارت همه', 'vio', 'deck']);
      if(canAny('users.manage')) subs.push(['bc', 'پیام گروهی', 0, PF_I.msg, 'به همهٔ کاربران', 'ink', 'bc']);
      if(isMgrView()) kMgrReps = '<div class="mg3-h">گزارش‌های پروژه</div><div class="mg2-reps mg3">' + mgLinksHtml() + '</div>';
      kSubs = subs;
      if(isMgrView()){
        h += '<div class="pf3-pane" data-pf3p="crit">';

        h += '<div class="tcal mg2-crit" id="mgCrit">'
          +   '<button type="button" class="tcal-toggle" id="mgCritToggle">'
          +     '<span class="tt-ico">' + WARN_ICON + '</span>'
          +     '<b>وضعیت همهٔ افراد</b>'
          +     '<span class="nf-hint">موارد بحرانی هر نفر، با امکان تلنگر</span>'
          +     '<span class="tt-arrow">▾</span></button>'
          +   '<div class="tcal-body" id="mgCritBody"></div>'
          + '</div></div>';

        h += '<div class="pf3-pane" data-pf3p="news">'
          + '<div class="tcal mgc-panel open" id="mgChangesPanel">'
          +   '<button type="button" class="tcal-toggle" data-mgc-toggle="1">'
          +     '<span class="tt-ico">📰</span><b>دو هفتهٔ اخیر</b>'
          +     '<span class="tt-n" id="mgChangesN"></span><span class="tt-arrow">▴</span></button>'
          +   '<div class="tcal-body"><div id="mgChanges" class="mg-changes">'
          +     '<div class="empty">در حال دریافت…</div></div></div>'
          + '</div></div>';
      }
      if(wrkFineApprover()){
        h += '<div class="pf3-pane" data-pf3p="fine"><div class="mg3-h">جریمه‌های در انتظار تأیید</div>'
          + '<div data-fine-pane="1">' + wrkFinePaneHtml() + '</div></div>';
        /* بعد از نشستن پنل در صفحه، فهرست تازه خوانده می‌شود */
        [60, 700].forEach(ms => setTimeout(() => { try{ wrkFineRefreshUI(); }catch(e){} }, ms));
      }
      if(canSendGeneral()){
        h += '<div id="mgGen" class="pf3-pane" data-pf3p="gen">'
          + '<div class="ab" id="abHost">' + abHtml() + '</div>'
          + '</div>'
          + '<div class="pf3-pane" data-pf3p="cal"><div id="genCal"></div>'
          + '<div class="tcal gpanel" id="genListPanelPf" style="margin-top:12px;">'
          +   '<button type="button" class="tcal-toggle" id="genListTogglePf">'
          +     '<b>فعالیت‌های ابلاغ‌شده</b>'
          +     '<span class="tt-arrow">▾</span></button>'
          +   '<div class="tcal-body" id="genListBodyPf">'
          +     '<div class="empty">در حال دریافت…</div></div>'
          + '</div></div>';
      }

      h += '<div id="mgRem" class="pf3-pane" data-pf3p="rem">'
        + remindBoxHtml() + '</div>';
      kMgrPanes = h; h = h0;
    }

    if(profileState.tab === 'tasks' || K || PK){
      /* ====== پنل من ======
         این تب پیش‌تر همهٔ فهرست فعالیت‌ها را دوباره می‌ساخت (و کند و
         شلوغ بود). حالا فقط تقویم شخص را نشان می‌دهد و دو میان‌بر:
         لیست فعالیت‌ها و کارت‌های فعالیت خودش. */
      const all = kartWorkOf(name, tasks, adm);
      const open = all.filter(r => taskStatus(r).cls !== 'done');
      const wIds = profileState.warnIds || new Set();
      const warn = open.filter(r => wIds.has(String(pick(r,T.id) || r.__admId || ''))).length;

      const doneN = all.length - open.length;
      if(K || PK){
        /* کارهای من: موعددارها به ترتیب نزدیکی موعد، بعد بقیه */
        const now0 = new Date(); now0.setHours(0,0,0,0);
        const dl = r => { const d = taskDue(r); return d ? Math.round((d - now0) / 86400000) : null; };
        const ord = open.slice().sort((a, b) => {
          const wa = wIds.has(String(pick(a,T.id) || a.__admId || '')) ? 0 : 1, wb = wIds.has(String(pick(b,T.id) || b.__admId || '')) ? 0 : 1;
          if(wa !== wb) return wa - wb;
          const da = dl(a), db = dl(b);
          return (da == null ? 1e6 : da) - (db == null ? 1e6 : db);
        });
        /* بخش‌بندی: بحرانی و عقب‌افتاده، موعد تا ۷ روز، بعدتر، بی‌موعد — هر بخش با شمار و رنگ خودش */
        const SEC = [['late', 'عقب از موعد و بحرانی', r => dl(r) != null && dl(r) < 0 || wIds.has(String(pick(r,T.id) || r.__admId || ''))],
          ['soon', 'موعد تا یک هفته', r => dl(r) != null && dl(r) >= 0 && dl(r) <= 7], ['later', 'موعد بعدتر', r => dl(r) != null && dl(r) > 7], ['none', 'بی‌موعد', () => true]];
        /* دسکتاپ: بخش‌ها ستون‌های یک بورد کنار هم‌اند و همه باز */
        const ktDsk = window.matchMedia && matchMedia('(min-width:1180px)').matches;
        const used = new Set(), secH = SEC.map(([k, t, f]) => { const L = ord.filter(r => !used.has(r) && f(r)); L.forEach(r => used.add(r)); if(!L.length) return '';
          const docN = L.filter(r => r.__admKind).length, exN = L.length - docN;
          return '<details class="kt-g g-' + k + '"' + (ktDsk || !(k === 'later' || k === 'none') || L.length <= 4 ? ' open' : '') + '><summary><i></i><b>' + t + '</b><span class="n">' + toFa(L.length) + '</span>'
            + '<small>' + [docN ? toFa(docN) + ' سند' : '', exN ? toFa(exN) + ' اجرایی' : ''].filter(Boolean).join(' · ') + '</small></summary>'
            + '<div class="kt-list">' + L.slice(0, 30).map(r => kartItemHtml(r, wIds, dl(r))).join('') + '</div>'
            + (L.length > 30 ? '<button type="button" class="kt-more" data-pf-go="tasks" data-who="' + esc(name) + '">همهٔ ' + toFa(L.length) + ' مورد در لیست فعالیت‌ها ›</button>' : '') + '</details>'; }).join('');
        const nLate = ord.filter(r => dl(r) != null && dl(r) < 0).length, nSoon = ord.filter(r => dl(r) != null && dl(r) >= 0 && dl(r) <= 7).length, nDoc = ord.filter(r => r.__admKind).length;
        const sumH = '<div class="kt3-sum"><span><b>' + toFa(open.length) + '</b><u>کار باز</u></span><span class="' + (nLate ? 'bad' : '') + '"><b>' + toFa(nLate) + '</b><u>عقب از موعد</u></span>'
          + '<span class="' + (nSoon ? 'warn' : '') + '"><b>' + toFa(nSoon) + '</b><u>موعد این هفته</u></span><span class="' + (warn ? 'bad' : '') + '"><b>' + toFa(warn) + '</b><u>بحرانی</u></span></div>'
          + (nDoc && nDoc < ord.length ? '<div class="kt3-f" role="tablist"><button type="button" data-ktf="all" class="on">همه <em>' + toFa(ord.length) + '</em></button><button type="button" data-ktf="doc">اسناد <em>' + toFa(nDoc) + '</em></button><button type="button" data-ktf="task">اجرایی <em>' + toFa(ord.length - nDoc) + '</em></button></div>' : '');
        kMine = (K && window.sugHtml ? window.sugHtml() : '') + '<div class="pf-sch" data-pfsch="' + esc(name) + '"></div><div class="kt-sec kt3"><div class="mg3-h">' + (K ? 'کارهای باز من' : 'کارهای باز') + '<span class="n">' + toFa(open.length) + '</span></div>'
          + (ord.length ? sumH + '<div class="kt-gs" data-f="all" data-n="' + (secH.match(/<details/g) || []).length + '">' + secH + '</div>'
            : '<div class="pf2-empty">' + SEC_ICON.chore + '<b>' + (K ? 'کار بازی در کارتابل شما نیست' : 'کار بازی برای این شخص ثبت نشده') + '</b>' + (K ? '<small>هر فعالیتی که به شما ابلاغ شود اینجا می‌آید.</small>' : '') + '</div>')
          + '</div>'
                    + '<div class="mg3-h">' + (K ? 'تقویم من' : 'تقویم این شخص') + '</div><div id="pfCal"></div>';
        profileState.calList = all;
        profileState.kMine = {all: all.length, open: open.length, warn: warn, done: doneN,
          soon: open.filter(r => { const d = dl(r); return d != null && d >= 0 && d <= 7; }).length,
          late: open.filter(r => { const d = dl(r); return d != null && d < 0; }).length,
          top: ord.slice(0, 3)};
      }else{
      h += '<div class="pf2-prog">'
        + '<div class="pf2-pr"><span style="--p:' + (all.length ? Math.round(doneN / all.length * 100) : 0) + '"><b>' + toFa(all.length ? Math.round(doneN / all.length * 100) : 0) + '٪</b></span></div>'
        + '<div class="pf2-pt"><b>پیشرفت فعالیت‌ها</b><small>' + toFa(doneN) + ' انجام‌شده از ' + toFa(all.length) + ' مورد</small>'
        +   '<span class="pf2-pc"><em>' + toFa(open.length) + ' باز</em>' + (warn ? '<em class="bad">' + toFa(warn) + ' بحرانی</em>' : '') + '</span></div>'
        + '</div>';
      h += '<div class="pf-links">'
        + '<button type="button" class="pf-link" data-pf-go="tasks" data-who="' + esc(name) + '">'
        +   '<span class="pl-ic">' + SEC_ICON.chore + '</span>'
        +   '<span class="pl-tx"><b>لیست فعالیت‌ها</b>'
        +     '<span>' + toFa(open.length) + ' مورد باز'
        +       (warn ? '، ' + toFa(warn) + ' بحرانی' : '') + '</span></span>'
        +   '<span class="pl-ar">›</span></button>'
        + '<button type="button" class="pf-link" data-pf-go="deck" data-who="' + esc(name) + '">'
        +   '<span class="pl-ic">' + SEC_ICON.adm + '</span>'
        +   '<span class="pl-tx"><b>کارت‌های فعالیت</b>'
        +     '<span>مرور کارت‌به‌کارت موارد این شخص</span></span>'
        +   '<span class="pl-ar">›</span></button>'
        + '</div>';

      h += '<div id="pfCal" style="margin-top:12px;"></div>';
      profileState.calList = all;
      }
    }

    if(K) h += kartHtml(name, day, {rep: kRep, mine: kMine, mgrPanes: kMgrPanes, mgrReps: kMgrReps, subs: kSubs});
    if(PK) h += personHtml(name, day, {rep: kRep, mine: kMine});

    body.innerHTML = h;
    pbMark(body);
    body.dataset.ptab = profileState.tab;
    body.querySelectorAll(':scope > .pf3-nav').forEach(n => pf3Show(body, pf3Sub[n.dataset.pf3] || (n.dataset.pf3 === 'person' ? 'sum' : pf3Sub[n.dataset.pf3])));

    markAlertCards('#profileBody');

    // باز و بستهٔ پنجره‌های تب فعالیت‌ها
    body.querySelectorAll('.pfp > .tcal-toggle').forEach(t => {
      t.addEventListener('click', () => {
        const w = t.parentElement;
        const open = w.classList.toggle('open');
        t.querySelector('.tt-arrow').textContent = open ? '▴' : '▾';
      });
    });

    body.querySelectorAll('[data-pf-go]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const who = btn.dataset.who || '';
        const pm = document.getElementById('profileModal');
        if(pm) pm.hidden = true;
        if(btn.dataset.pfGo === 'tasks'){
          switchTab('tasks');
          try{
            /* فیلتر «مسئول» فهرست را جدولی می‌کند؛ به‌جایش از جست‌وجو
               استفاده می‌کنیم تا همان فهرست گروهی همیشگی بماند. */
            const f = document.getElementById('taskWho');
            if(f) f.value = '';
            if(personCombos && personCombos['comboTaskWho']) personCombos['comboTaskWho'].set('');
            qTask = who;
            const si = document.querySelector('#taskSearch .sd-in');
            if(si) si.value = who;
            const sd = document.getElementById('taskSearch');
            if(sd){ sd.classList.add('open','active'); if(sd.sdSync) sd.sdSync(); }
            /* پنجرهٔ فعالیت‌های باز، باز باشد و روی همان شخص بایستد. */
            tasksPanelOpen = true;
            if(!tasksLoaded) await loadTasks(); else applyTaskFilters();
            setTimeout(() => {
              document.querySelectorAll('#taskView .tcal.tpanel:not(.donep)').forEach(c => {
                c.classList.add('open');
                const a = c.querySelector('.tt-arrow'); if(a) a.textContent = '▴';
              });
              document.querySelectorAll('#taskView .eng.foldable:not(.open)').forEach(c => {
                c.classList.add('open');
                const a = c.querySelector(':scope > .eng-head .eng-ar'); if(a) a.textContent = '▴';
              });
              document.querySelectorAll('#taskView .subsec:not(.open)').forEach(c => {
                c.classList.add('open');
                const a = c.querySelector(':scope > .subsec-head .ss-ar'); if(a) a.textContent = '▴';
              });
              const first = document.querySelector('#taskView .eng, #taskView .line');
              if(first) scrollToSection(first);
            }, 500);
          }catch(e){}
        }else{
          try{ deckWho = who; }catch(e){}
          openDeck();
        }
      });
    });

    if(document.getElementById('mgChanges')) renderMgChanges();
    /* «نیازمند توجه» همان اول باز و پر می‌شود */
    const mcT = document.getElementById('mgCritToggle');
    if(mcT && profileState.tab === 'kart') setTimeout(() => { try{ if(!document.getElementById('mgCrit').classList.contains('open')) mcT.click(); }catch(e){} }, 60);
    body.querySelectorAll('[data-pfq]').forEach(bt => bt.addEventListener('click', () => {
      const go = bt.dataset.pfq;
      const scTo = el => {
        if(!el) return;
        const pn = el.closest('.pf3-pane');
        if(pn) pf3Show(pn.parentElement, pn.dataset.pf3p);
        el.scrollIntoView({behavior:'smooth', block:'start'});
      };
      if(go === 'gen'){
        scTo(document.getElementById('mgGen'));
      }else if(go === 'rem'){
        const rp = document.getElementById('rmPanel');
        if(rp && !rp.classList.contains('open')){ const t2 = document.getElementById('rmPanelToggle'); if(t2) t2.click(); }
        scTo(document.getElementById('mgRem'));
      }else if(go === 'crit'){
        scTo(document.getElementById('mgCrit'));
      }else if(go === 'mydeck'){
        document.getElementById('profileModal').hidden = true;
        try{ deckWho = name; }catch(e){}
        try{ openDeck(); }catch(e){}
      }else if(go === 'deck'){
        document.getElementById('profileModal').hidden = true;
        try{ deckWho = ''; }catch(e){}
        try{ openDeck(); }catch(e){}
      }else if(go === 'tasks'){
        document.getElementById('profileModal').hidden = true;
        try{ switchTab('tasks'); }catch(e){}
      }else if(go === 'rep'){
        document.getElementById('profileModal').hidden = true;
        try{ switchTab('view'); }catch(e){}
      }else if(go === 'bc'){
        profileState.tab = 'settings';
        pf3Sub.settings = 'bc';
        renderProfile().then(() => {
          const m2 = document.getElementById('bcMsg');
          if(m2){ m2.scrollIntoView({behavior:'smooth', block:'center'}); setTimeout(() => m2.focus(), 350); }
        });
      }
    }));
    if(document.getElementById('rmListBody')) renderRemindList();

    // کادر ابلاغ فعالیت در پروفایل
    if(document.getElementById('genBoxProfile')) wireGeneralBox('genBoxProfile');
    if(document.getElementById('genListBodyPf')){
      loadGeneralList('genListBodyPf');

      // تقویم ابلاغ‌ها؛ با انتخاب فرد، فقط ابلاغ‌های همان نفر
      const gcal = document.getElementById('genCal');
      if(gcal){
        if(!profileState.genCal)
          profileState.genCal = {ym:null, open:true, who:'', showWho:true,
                                 title:'تقویم فعالیت‌ها'};
        // همهٔ فعالیت‌ها روی تقویم می‌آیند، نه فقط ابلاغی‌ها
        const genList = (tasks || []).slice()
          .concat(typeof adminAsTasks === 'function' ? (adminAsTasks(adm) || []) : []);
        profileState.genCal.names = () => Array.from(new Set(
          genList.map(r => pick(r,T.m1)).filter(Boolean)))
          .sort((x,y) => x.localeCompare(y,'fa'));
        renderTaskCalendar(genList, gcal, profileState.genCal);
      }
    }

    // تقویم شخصی: موعدها و ابلاغ‌های همین فرد
    const pfCalBox = document.getElementById('pfCal');
    if(pfCalBox){
      if(!profileState.cal) profileState.cal = {ym:null, open:true};
      renderTaskCalendar(profileState.calList || [], pfCalBox, profileState.cal);
    }

    // رویدادها
    body.querySelectorAll('[data-ptab]').forEach(b2 => b2.addEventListener('click', () => {
      profileState.tab = b2.dataset.ptab;
      renderProfile();
    }));
    body.querySelectorAll('#pfAva, [data-pf-ava]').forEach(ava => ava.addEventListener('click', e => {
      e.stopPropagation();
      document.getElementById('profileModal').hidden = true;
      if(typeof pickAvatarFor === 'function') pickAvatarFor(name);
    }));
    body.querySelectorAll('[data-pf-day]').forEach(bt => bt.addEventListener('click', () => {
      const pd0 = document.getElementById('pfDate');
      if(!pd0) return;
      let nv = '';
      try{ nv = faAddDays(toFa(normDate(pd0.value) || profileState.date), parseInt(bt.dataset.pfDay, 10)); }catch(e){}
      if(!nv) return;
      pd0.value = nv;
      pd0.dispatchEvent(new Event('change', {bubbles:true}));
    }));
    const bc = document.getElementById('bcSend');
    if(bc) bc.addEventListener('click', async e => {
      const btn = e.currentTarget;
      const txt = document.getElementById('bcMsg').value.trim();
      if(!txt){ showDialog('warn','پیام خالی است','متن پیام را بنویسید.'); return; }
      const meName = activeUserName();
      const targets = listNames().filter(n => nameKey(n) !== nameKey(meName));
      if(!targets.length){ showDialog('warn','گیرنده‌ای نیست','فهرست کاربران خالی است.'); return; }
      if(!confirm('این پیام برای ' + targets.length + ' نفر فرستاده شود؟')) return;
      btn.disabled = true; btn.textContent = 'در حال ارسال…';
      let failed = 0;
      for(const t of targets){
        const ok = await nudgeTo(t, MSG_KIND, '', txt, '', {from: meName, date: normDate(dateInput.value) || todayShamsi()});
        if(!ok) failed++;
      }
      btn.disabled = false; btn.textContent = 'ارسال به همه';
      document.getElementById('bcMsg').value = '';
      clearNetCache();
      showDialog(failed ? 'warn' : 'ok', 'پیام گروهی',
        failed ? (toFa(failed) + ' مورد ناموفق بود.') : 'پیام برای همهٔ کاربران فرستاده شد.');
    });

    const tpb = document.getElementById('tasksPdfBtn');
    if(tpb) tpb.hidden = !isAdminUser();
    if(me && (canAny('users.manage'))
       && document.getElementById('adminPanel')) renderAdminPanel();

    const ulT = document.getElementById('userLogToggle');
    if(ulT) ulT.addEventListener('click', () => {
      const box = document.getElementById('userLog');
      const open = box.classList.toggle('open');
      ulT.querySelector('.tt-arrow').textContent = open ? '▴' : '▾';
      if(open) renderUserLog();      // فقط در اولین باز شدن خوانده می‌شود
    });

    const lo = document.getElementById('pfLogout');
    if(lo) lo.addEventListener('click', () => {
      if(!confirm('از حساب خود خارج می‌شوید؟')) return;
      try{ localStorage.removeItem('siteLogM.homeCache.v1'); }catch(e){}
      applyUser('');
      document.getElementById('profileModal').hidden = true;
      openUserModal();
    });

    const la = document.getElementById('pfLogoutAll');
    if(la) la.addEventListener('click', async () => {
      const pass = prompt('برای خروج از همهٔ دستگاه‌ها، رمز خود را وارد کنید:');
      if(!pass) return;
      const r = await authRpc('logout_all', {p_name: activeUserName(), p_hash: await sha256(toEn(pass))});
      if(r && r.ok === true){
        setSessionEpoch(r.epoch);
        if(r.token) window.pmTok(r.token);
        showDialog('ok','انجام شد','از همهٔ دستگاه‌های دیگر خارج شدید. این دستگاه وارد می‌ماند.');
      }else showDialog('err','انجام نشد', (r && r.reason === 'bad') ? 'رمز درست نیست.' : 'سرور پاسخ نداد؛ دوباره تلاش کنید.');
    });

    const sw = document.getElementById('pfSwitch');
    if(sw) sw.addEventListener('click', () => {
      document.getElementById('profileModal').hidden = true;
      openUserModal();
    });
    const pfInstall = document.getElementById('pfInstall');
    if(pfInstall) pfInstall.addEventListener('click', () => showInstallGuide());
    const pfSec = document.getElementById('pfSecTeam');
    if(pfSec) pfSec.addEventListener('click', () => {
      document.getElementById('profileModal').hidden = true;
      document.body.style.overflow = '';
      setTimeout(() => { try{ window.accTeamModal(); }catch(e){} }, 120);
    });
    const pfTour = document.getElementById('pfTour');
    if(pfTour) pfTour.addEventListener('click', () => {
      document.getElementById('profileModal').hidden = true;
      document.body.style.overflow = '';
      setTimeout(() => { try{ tourWelcome(); }catch(e){} }, 150);
    });
    const pfChatBtn = document.getElementById('pfChatBtn');
    if(pfChatBtn) pfChatBtn.addEventListener('click', () => {
      document.getElementById('profileModal').hidden = true;
      openMessages(name);
    });

    body.querySelectorAll('[data-open-chat]').forEach(b4 => b4.addEventListener('click', () => {
      document.getElementById('profileModal').hidden = true;
      openMessages(b4.dataset.openChat);
    }));

    const pfChat = document.getElementById('pfChat');
    if(pfChat){
      pfChat.scrollTop = pfChat.scrollHeight;
      pfChat.addEventListener('click', async e => {
        const b3 = e.target.closest('[data-nread]');
        if(!b3) return;
        b3.disabled = true;
        await sendAction({action:'nudgeRead', id: b3.dataset.nread});
        clearNetCache();
        renderProfile();
      });
    }

    const nm = document.getElementById('pfName');
    /* «نام نمایشی» پیش‌تر صفحهٔ ورود را باز می‌کرد. حالا: مدیر کاربران
       مستقیم به ردیف خودش در «کاربران و دسترسی» می‌رود؛ بقیه توضیح
       می‌گیرند که نام را ادمین عوض می‌کند (نام در همهٔ گزارش‌ها ثبت است). */
    if(nm) nm.addEventListener('click', async () => {
      const me2 = activeUserName();
      if(isAdminName(me2)){
        showDialog('warn','نام ادمین سامانه','نام حساب ادمین سامانه ثابت است و از اینجا تغییر نمی‌کند.');
        return;
      }
      if(canAny('users.manage')){
        try{ umState.tab = 'users'; umState.q = ''; umState.open.add(nameKey(me2)); }catch(e2){}
        pf3Sub.settings = 'users';
        await renderProfile();
        setTimeout(() => {
          const r = Array.from(document.querySelectorAll('.um-row')).find(x => nameKey(x.dataset.userRow || '') === nameKey(me2));
          if(r){ r.scrollIntoView({block:'center', behavior:'smooth'}); const f = r.querySelector('.u-fn'); if(f) try{ f.focus({preventScroll:true}); }catch(e3){} }
        }, 350);
        return;
      }
      showDialog('warn','تغییر نام نمایشی','نام شما در همهٔ گزارش‌ها و اسناد ثبت است؛ برای تغییر یا اصلاح آن به ادمین سامانه بگویید تا از «کاربران و دسترسی» یک‌جا اصلاح شود.');
    });
    const pd = document.getElementById('pfDate');
    if(pd) pd.addEventListener('change', async () => {
      const v = normDate(pd.value);
      if(!v || v === profileState.date) return;
      /* رندر دوباره، محتوای پنجره را از نو می‌سازد و اسکرول به بالا
         برمی‌گردد — از بیرون مثل «رفتن به صفحهٔ اول» به نظر می‌رسید.
         محل اسکرول و تبِ جاری پیش از رندر برداشته و بعدش برگردانده
         می‌شوند. */
      const tab = profileState.tab;
      const body = document.getElementById('profileBody');
      const sc = body && body.scrollHeight > body.clientHeight
        ? body : (body ? body.closest('.modal, .modal-bg') : null);
      const top = sc ? sc.scrollTop : 0;
      profileState.date = v;
      profileState.tab = tab;
      await renderProfile();
      const sc2 = document.getElementById('profileBody');
      const t2 = sc2 && sc2.scrollHeight > sc2.clientHeight
        ? sc2 : (sc2 ? sc2.closest('.modal, .modal-bg') : null);
      if(t2) t2.scrollTop = top;
      const pd2 = document.getElementById('pfDate');
      if(pd2) pd2.value = v;
    });
    const cp = document.getElementById('pfCopy');
    if(cp) cp.addEventListener('click', e => {
      const rows = day.rows.filter(r => pick(r,F.engineer) === name);
      const iss  = day.issues.filter(r => pick(r,F.engineer) === name);
      const mac  = day.machines.filter(r => pick(r,F.engineer) === name);
      if(!rows.length && !iss.length && !mac.length){
        showDialog('warn','گزارشی نیست','برای این تاریخ گزارشی ثبت نشده است.');
        return;
      }
      const m = groupRows(rows, iss, mac);
      m.date = profileState.date;
      copyText(reportText(m), e.currentTarget);
    });
  }

