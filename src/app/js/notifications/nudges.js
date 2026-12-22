  /* ====== اعلان‌ها و تلنگر ====== */
  /* مدیران اصلی سامانه: فقط از سرور (lists «مدیر اصلی سامانه»، سراسری) و رونوشتش روی دستگاه — هیچ نامی در کد نیست */
  const ROOT_K = 'مدیر اصلی سامانه';
  const ADMIN_USERS = (function(){ try{ const c = JSON.parse(localStorage.getItem('siteLogM.roots') || 'null'); if(Array.isArray(c) && c.length) return c.map(String); }catch(e){} return []; })();
  window.rootsLoad = lists => { const L = ((lists && lists[ROOT_K]) || []).map(v => String(v || '').trim()).filter(Boolean); if(!L.length) return;
    ADMIN_USERS.length = 0; L.forEach(x => ADMIN_USERS.push(x)); try{ localStorage.setItem('siteLogM.roots', JSON.stringify(L)); }catch(e){} };
  window.rootsList = () => ADMIN_USERS.slice();
  window.rootSet = async (name, on) => { if(!isRootUser()) throw new Error('فقط مدیر اصلی سامانه.'); name = String(name || '').trim(); if(!name) return;
    if(!on && ADMIN_USERS.length <= 1) throw new Error('دست‌کم یک مدیر اصلی لازم است.');
    if(on) await supaFetch('lists', {method: 'POST', headers: {'Prefer': 'resolution=ignore-duplicates'}, body: [{kind: ROOT_K, value: name, project_id: '*'}]});
    else await listsDel(ROOT_K, {eq: name});
    const i = ADMIN_USERS.findIndex(x => nameKey(x) === nameKey(name)); if(on && i === -1) ADMIN_USERS.push(name); if(!on && i !== -1) ADMIN_USERS.splice(i, 1);
    try{ localStorage.setItem('siteLogM.roots', JSON.stringify(ADMIN_USERS)); }catch(e){} };
  const isAdminName = n => ADMIN_USERS.some(x => nameKey(x) === nameKey(n)) || (function(){ try{ return !!(window.__pjAdm && window.__pjAdm(n)); }catch(e){ return false; } })();
  const isAdminUser = () => isAdminName(activeUserName());
  /* مدیران اصلی (فهرست سرور) — بالاتر از هر ادمین دیگر؛ کسی جز خودش نمی‌تواند سطح یا اجازه‌هایش را عوض کند */
  const isRootName = n => !!n && ADMIN_USERS.some(x => nameKey(x) === nameKey(n));
  function isRootUser(){ try{ return isRootName(activeUserName()); }catch(e){ return false; } }
  window.isRootUser = isRootUser; window.isRootName = isRootName;
  /* بعد از بار شدن کامل اسکریپت (یکسان‌سازی نام‌ها پایین‌تر تعریف شده) */
  setTimeout(() => { try{ if(window.__realUser && !isRootName(window.__realUser)){ sessionStorage.removeItem('siteLogM.viewAs'); location.reload(); } }catch(e){} }, 0);

  const N = {
    id:['شناسه'], time:['زمان ثبت'], date:['تاریخ'], from:['از'], to:['به'],
    elog:['تاریخچه ویرایش'],
    kind:['نوع مورد'], itemId:['شناسه مورد'], title:['عنوان مورد'],
    msg:['پیام'], state:['وضعیت']
  };
  let notifCache = {items:[], nudges:[], comments:[]};

  /* یک مورد اداری بعد از این تعداد روز «بحرانی» می‌شود. زیر این عدد
     هشدار عادی است. اگر برای پروژه کم یا زیاد بود، همین یک عدد را
     عوض کنید. */
  const ADM_HOT_DAYS = pmRule('admHotDays', 15);

  // ساخت فهرست هشدارها از داده‌های اداری
  function buildAlerts(A){
    const out = [];
    if(!A) return out;
    const me = activeUserName();
    /* سطح ۱ و ۲ موارد همه را می‌بینند، سطح ۳ فقط مال خودش را.
       جدا کردنِ «نیاز به اقدام» از «بحرانی» پایین‌تر انجام می‌شود:
       اولی همیشه فقط شخصی است، دومی برای مدیریت سراسری. */
    /* همان معیار مدیرِ زنگوله (canAny): پیش‌تر اینجا can بود و برای ادمینی که نقشش alert.all صریح نداشت، بندهای دیگران اصلاً ساخته نمی‌شد */
    const mgrView = canAny('alert.all');
    const mine = who => mgrView || (nameKey(who) === nameKey(me));

    /* موردی که در بررسی داخلی است، توپ در زمین مسئولین بررسی است نه
       مسئول اصلی. پس هشدارهای معمولی‌اش کنار می‌روند و فقط یک اعلانِ
       بررسی داخلی می‌ماند. */
    const inInternal = r => {
      const st = String(pick(r,AD.review) || '');
      if(st !== 'بررسی داخلی') return false;   /* «رد داخلی» کار اصلاح‌کننده است و با مهلت اصلاح سنجیده می‌شود */
      return !!String(pick(r,AD.rvWho) || '').trim();
    };

    const dueOver = r => {
      if(!dueTracked(r)) return 0;
      const d = daysSince(pick(r,AD.due)); return (d != null && d > 0) ? d : 0;
    };
    /* ماندنِ طولانی نزد کارفرما: بحرانی، با ذکر اینکه توپ زمین کارفرماست */
    const empWatch = (rows, kind, titleOf) => {
      (rows || []).forEach(r => {
        if(!inEmployerReview(r)) return;
        const dl = rvEmployerDays(r);
        if(dl == null || dl <= EMP_HOT_DAYS) return;
        const who = pick(r, AD_OWNER[kind] || AD_OWNER.statement);
        if(!mine(who)) return;
        out.push({level:'hot', kind: kind, id: pick(r,AD.id), who: who,
          side:'employer', stage:'بررسی کارفرما', stageDays: dl,
          title: titleOf(r),
          note: toFa(dl) + ' روز نزد کارفرما مانده — پیگیری از کارفرما'});
      });
    };
    /* پس از «در حال تنظیم»: هر مرحله با مدت ماندن در خودش */
    const stageWatch = (r, kind, title) => {
      const st = String(pick(r,AD.review) || '');
      /* ردِ باز با مهلت اصلاح: نزدیک یا گذشتنِ مهلت، هشدار برای اصلاح‌کننده (مسئول) */
      let ro = null; try{ ro = RJ_SIDE[st] ? rjOpenOf(r) : null; }catch(e){}
      /* ردِ باز و هنوز دور از مهلت: کار اصلاح‌کننده است و در «نیاز به اقدام» او می‌ماند تا دوباره بفرستد
         (پیش‌تر فقط یک نظر می‌رفت که فردایش از فهرست می‌افتاد و سند ردشده گم می‌شد) */
      if(ro && !(ro.due && ro.left != null && ro.left <= 1)){
        const who = ro.fix || pick(r, AD_OWNER[kind] || AD_OWNER.statement);
        if(!mine(who)) return;
        const w = String(ro.why || ro.cats.join('، ') || '').split('\n')[0];
        out.push({level: 'warm', kind, id: pick(r,AD.id), who, stageDays: ro.days, stage: st, title,
          note: st + (ro.by ? ' توسط ' + String(ro.by).replace(/^(آقای|خانم|مهندس)\s+/, '') : '') + (w ? ' («' + (w.length > 60 ? w.slice(0, 60) + '…' : w) + '»)' : '')
            + '؛ منتظر اصلاح و ارسال دوباره' + (ro.due && ro.left != null ? ' · مهلت ' + toFa(ro.left) + ' روز دیگر' : '')});
        return;
      }
      if(ro && ro.due && ro.left != null){
        if(ro.left > 1) return;
        const who = ro.fix || pick(r, AD_OWNER[kind] || AD_OWNER.statement);
        if(!mine(who)) return;
        const w = String(ro.why || ro.cats.join('، ') || '').split('\n')[0];
        out.push({level: ro.left < 0 ? 'hot' : 'warm', kind, id: pick(r,AD.id), who, stageDays: ro.days, stage: st, title,
          note: st + (w ? ' («' + (w.length > 60 ? w.slice(0, 60) + '…' : w) + '»)' : '')
            + (ro.left < 0 ? '؛ مهلت اصلاح ' + faDur(-ro.left) + ' گذشته' : ro.left === 0 ? '؛ مهلت اصلاح امروز است' : '؛ مهلت اصلاح فرداست')});
        return;
      }
      /* ۸۸۴: موعدی که مدیر برای همین مرحله گذاشته، جای مهلت استاندارد را می‌گیرد: نزدیک موعد هشدار، گذشته بحرانی */
      { const SD = stageDueEntry(r, st);
        if(SD){ const ds = daysSince(normDate(toEn(String(SD.due)))); const left = ds == null ? null : -ds;
          if(left == null || left > NEAR_DUE_DAYS) return;
          const who = pick(r, AD_OWNER[kind] || AD_OWNER.statement); if(!mine(who)) return;
          out.push({level: left < 0 ? 'hot' : 'warm', kind, id: pick(r,AD.id), who, stageDays: admStageDays(r), stage: st, title,
            note: 'موعد ' + dueStT(kind, st) + ' ' + (left < 0 ? faDur(-left) + ' گذشته' : left === 0 ? 'امروز است' : faDur(left) + ' مانده') + (SD.by ? ' · تعیین ' + String(SD.by).replace(/^(آقای|خانم|مهندس)\s+/, '') : '')});
          return; } }
      const L = ADM_STAGE_LIM[st] || (st === 'رد داخلی' ? [3, 7] : null);
      if(!L) return;
      const dl = admStageDays(r);
      /* ۸۸۳: قرارداد یا الحاقیه‌ای که نزد پیمانکار است (امضا یا بررسی) از همان روز اول در «نیاز به اقدام» مسئولش می‌آید؛
         از مهلت هشدار به بعد مثل بقیهٔ مراحل هشدار و بعد بحرانی می‌شود */
      if(kind === 'contract' && st === 'بررسی پیمانکار' && dl != null && dl >= 0 && dl <= L[0]){
        const who = pick(r, AD_OWNER[kind] || AD_OWNER.statement);
        if(!who || nameKey(who) !== nameKey(me)) return;
        const pa = String(pick(r, AD.cParty) || '').trim();
        out.push({level: 'warm', kind, id: pick(r,AD.id), who, stageDays: dl, stage: st, title,
          note: 'نزد ' + (pa || 'پیمانکار') + ' برای بررسی و امضا' + (dl > 0 ? ' · ' + toFa(dl) + ' روز' : ' · از امروز') + ' — پیگیری کنید'});
        return;
      }
      if(dl == null || dl <= L[0]) return;
      const who = pick(r, AD_OWNER[kind] || AD_OWNER.statement);
      if(!mine(who)) return;
      out.push({level: dl > L[1] ? 'hot' : 'warm', kind, id: pick(r,AD.id), who,
        stageDays: dl, stage: st, title,
        note: admStageNote(kind, st, dl, r)});
    };
    empWatch(A.statements, 'statement',
      r => 'صورت وضعیت ' + (pick(r,AD.sNo) || '') + ' — ' + (pick(r,AD.sParty) || ''));
    empWatch(A.contracts, 'contract',
      r => ctLbl(r) + ' — ' + (pick(r,AD.cTitle) || ''));

    (A.statements || []).forEach(r => {
      if(isPaid(r)) return;
      const od0 = dueOver(r);
      if(inInternal(r) && !od0) return;
      if(!od0 && !admInDraft(r)){ stageWatch(r, 'statement', 'صورت وضعیت ' + (pick(r,AD.sNo) || '') + ' — ' + (pick(r,AD.sParty) || '')); return; }
      const dl = daysSince(pick(r,AD.sDate));
      const od = od0;
      if(od){
        const who0 = pick(r, AD_OWNER.statement);
        if(!mine(who0)) return;
        out.push({od: od, level:'hot', kind:'statement', id: pick(r,AD.id), who: who0,
          stageDays: reviewStageDays(r), stage: String(pick(r,AD.review) || ''),
          title: 'صورت وضعیت ' + (pick(r,AD.sNo) || '') + ' — ' + (pick(r,AD.sParty) || ''),
          note: 'موعد تنظیم ' + faDur(od) + ' گذشته و هنوز به گردش نرفته'});
        return;
      }
      if(dl == null || dl <= 5){
        /* سند تازه در حال تنظیم: از همان روز اول در «منتظر اقدام» مسئولش (فقط خودش، نه مدیران) */
        const ow = pick(r, AD_OWNER.statement);
        if(ow && nameKey(ow) === nameKey(me) && !isPaid(r) && !admCancelled(r))
          out.push({level:'warm', kind:'statement', id: pick(r,AD.id), who: ow, stage: 'در حال تنظیم',
            title: 'صورت وضعیت ' + (pick(r,AD.sNo) || '') + ' — ' + (pick(r,AD.sParty) || ''),
            note: 'به شما سپرده شده · در حال تنظیم' + (dl != null && dl > 0 ? ' · ' + toFa(dl) + ' روز' : '')});
        return;
      }
      const who = pick(r, AD_OWNER.statement);
      if(!mine(who)) return;
      const sd = reviewStageDays(r);
      out.push({od: dl, level: dl > ADM_HOT_DAYS ? 'hot' : 'warm', kind:'statement', id: pick(r,AD.id), who,
        stageDays: sd, stage: String(pick(r,AD.review) || ''),
        title: 'صورت وضعیت ' + (pick(r,AD.sNo) || '') + ' — ' + (pick(r,AD.sParty) || ''),
        note: toFa(dl) + ' روز در حال تنظیم و هنوز ارسال نشده'});
    });

    /* اتمام قرارداد: نزدیک اتمام یا گذشته از آن (با جریمهٔ تأخیر) */
    const endSeen = new Set();
    (A.contracts || []).forEach(r => {
      let S = null; try{ S = window.ctrEndState(r, A.contracts); }catch(e){}
      if(!S || !S.level) return;
      const who = pick(r, AD_OWNER.contract);
      if(!mine(who) && !mgrView) return;
      endSeen.add(String(pick(r,AD.id)));
      out.push({level: S.level, kind:'contract', id: pick(r,AD.id), who,
        stage: 'اتمام قرارداد', stageDays: S.over || 0,
        title: ctLbl(r) + ' — ' + (pick(r,AD.cTitle) || ''),
        note: window.ctrEndMsg(S) + (S.over ? ' — الحاقیهٔ تمدید ثبت نشده' : '')});
    });
    (A.contracts || []).forEach(r => {
      if(endSeen.has(String(pick(r,AD.id)))) return;
      if(inInternal(r)) return;
      const n = pick(r,AD.cNotify);
      const od = dueOver(r);
      /* ۸۸۳: «ابلاغ‌شده» فقط وقتی پایان کار است که گردش هم تمام شده باشد. رفتن به «بررسی پیمانکار» خودش ستون ابلاغ را
         «برون‌سازمانی» می‌کند و همین شرط پیش‌تر قرارداد و الحاقیهٔ نزد پیمانکار را از همهٔ اعلان‌ها بیرون می‌انداخت */
      const rvC = String(pick(r,AD.review) || '');
      const flowOpen = !!rvC && rvC !== 'در حال تنظیم' && rvC !== 'تایید شده' && !/^تأیید شده/.test(rvC) && rvC !== 'پرداخت شده';
      if((n === 'برون‌سازمانی' || n === 'درون‌سازمانی') && !od && !flowOpen) return;
      if(!od && !admInDraft(r)){ stageWatch(r, 'contract', ctLbl(r) + ' — ' + (pick(r,AD.cTitle) || '')); return; }
      const dl = daysSince(pick(r,AD.cDate) || pick(r,AD.cStart));
      if(od){
        const who0 = pick(r, AD_OWNER.contract);
        if(!mine(who0)) return;
        out.push({od: od, level:'hot', kind:'contract', id: pick(r,AD.id), who: who0,
          stageDays: reviewStageDays(r), stage: String(pick(r,AD.review) || ''),
          title: ctLbl(r) + ' — ' + (pick(r,AD.cTitle) || ''),
          note: 'موعد ' + faDur(od) + ' گذشته و هنوز ابلاغ نشده'});
        return;
      }
      if(dl == null || dl <= 5){
        const ow = pick(r, AD_OWNER.contract);
        if(ow && nameKey(ow) === nameKey(me) && !admCancelled(r))
          out.push({level:'warm', kind:'contract', id: pick(r,AD.id), who: ow, stage: 'در حال تنظیم',
            title: ctLbl(r) + ' — ' + (pick(r,AD.cTitle) || ''),
            note: 'به شما سپرده شده · در حال تنظیم' + (dl != null && dl > 0 ? ' · ' + toFa(dl) + ' روز' : '')});
        return;
      }
      const who = pick(r, AD_OWNER.contract);
      if(!mine(who)) return;
      const cd = reviewStageDays(r);
      out.push({od: dl, level: dl > ADM_HOT_DAYS ? 'hot' : 'warm', kind:'contract', id: pick(r,AD.id), who,
        stageDays: cd, stage: String(pick(r,AD.review) || ''),
        title: ctLbl(r) + ' — ' + (pick(r,AD.cTitle) || ''),
        note: toFa(dl) + ' روز در حال تنظیم و هنوز ابلاغ نشده'});
    });

    (A.minutes || []).forEach(r => {
      if(mnDone(r)) return;   // بند انجام‌شده
      const d = pick(r,AD.mDate);
      const dl = d ? daysSince(d) : null;          // مثبت یعنی گذشته
      const who = String(pick(r,AD.mOwner) || '').trim(), fol = String(pick(r,AD.mFollow) || '').trim();
      /* مسئول انجام و مسئول پیگیری هر بند باز را همیشه در کارهای خود می‌بینند (حتی دور از موعد یا بی‌موعد)؛
         مدیران فقط بندهای نزدیک یا گذشته از موعد را (بحرانی پروژه) */
      const mk0 = nameKey(me), meOwn = !!who && mnRoleL(r, AD.mOwner).some(n => nameKey(n) === mk0), meFol = !!fol && mnRoleL(r, AD.mFollow).some(n => nameKey(n) === mk0);
      const near = dl != null && dl >= -NEAR_DUE_DAYS;   // همان «نزدیک موعد» تنظیمات و کارت سند
      /* بند بی‌مسئول هم برای مدیران (نزدیک یا گذشته از موعد) دیده می‌شود */
      if(!(meOwn || meFol || (near && mine(who)))) return;
      out.push({od: dl, level: dl != null && dl > 0 ? 'hot' : 'warm', kind:'minute', id: pick(r,AD.id), who: who || fol,
        avatars: [who, fol].filter((n, i, a) => n && a.findIndex(y => nameKey(y) === nameKey(n)) === i),
        title: window.mnTitleOf ? window.mnTitleOf(r, 90) : ((pick(r,AD.mSubject) || 'صورتجلسه') + ' — بند ' + toFa(pick(r,AD.mIdx) || '')),
        note: (meFol && !meOwn ? 'پیگیری · ' : '') + (dl == null ? 'موعد اقدام ثبت نشده'
          : dl > 0 ? ('موعد اقدام ' + faDur(dl) + ' گذشته')
          : dl === 0 ? 'موعد اقدام امروز است'
          : ('تا موعد اقدام ' + faDur(Math.abs(dl)) + ' مانده'))});
    });

    (A.designs || []).forEach(r => {
      const sn = dsStageNow(r);
      if(!sn || sn.days <= sn.lim[0]) return;
      const who = pick(r, AD_OWNER.design);
      if(!mine(who)) return;
      out.push({level: sn.days > sn.lim[1] ? 'hot' : 'warm', kind:'design', id: pick(r,AD.id), who,
        stageDays: sn.days, stage: sn.st,
        title: 'سند طراحی ' + (pick(r,AD.dNo) || '') + ' — ' + (pick(r,AD.dTitle) || ''),
        note: toFa(sn.days) + ' روز در مرحلهٔ «' + sn.st + '» مانده'});
    });

    // نامه‌ها هشدار زمانی نمی‌گیرند، مگر موعد اتمام داشته باشند و از آن گذشته باشد.
    (A.letters || []).forEach(r => {
      if(String(pick(r,AD.lNotify) || '') === 'برون‌سازمانی') return;   // تمام‌شده
      const od = dueOver(r);
      if(!od) return;
      const who = pick(r, AD_OWNER.letter);
      if(!mine(who)) return;
      out.push({od: od, level:'hot', kind:'letter', id: pick(r,AD.id), who,
        title: 'نامه ' + (pick(r,AD.lNo) || '') + ' — ' + (pick(r,AD.lSubject) || ''),
        note: 'موعد ' + faDur(od) + ' گذشته است'});
    });

    /* ---- بررسی داخلیِ سپرده‌شده و هنوز تأییدنشده ----
       این اعلان در جا از روی داده ساخته می‌شود، نه از یک ردیف ذخیره‌شده.
       یعنی تا وقتی وضعیت روی «بررسی داخلی» یا «رد داخلی» است سر جایش
       می‌ماند، و لحظه‌ای که «تأیید داخلی» بخورد خودش محو می‌شود —
       بدون اینکه لازم باشد چیزی پاک شود. */
    const meKey = nameKey(me);
    const rvWaiting = (rows, kind, titleOf) => (rows || []).forEach(r => {
      const st = String(pick(r,AD.review) || '');
      if(st !== 'بررسی داخلی') return;   /* ردِ داخلی منتظر بررسی‌کننده‌ها نیست؛ هشدارش با مهلت اصلاح برای اصلاح‌کننده است */
      const rev = String(pick(r,AD.rvWho) || '').split('|').map(x => x.trim()).filter(Boolean);
      if(!rev.length) return;
      const forMe = rev.some(n => nameKey(n) === meKey);
      if(!forMe && !mgrView) return;    // مسئولین بررسی، و مدیریت برای نظارت
      const dn = reviewersDoneOf(r);
    const dl = daysSince(rvStartOf(r, 'rvIS'));
      /* ۸۸۴: موعد تعیین‌شدهٔ بررسی داخلی، وگرنه ۷ روز */
      const SDi = stageDueEntry(r, 'بررسی داخلی'), lI = SDi ? (function(){ const ds = daysSince(normDate(toEn(String(SDi.due)))); return ds == null ? null : -ds; })() : null;
      out.push({od: dl,
        level: SDi ? (lI != null && lI < 0 ? 'hot' : 'warm') : (dl != null && dl > 7) ? 'hot' : 'warm',
        kind: kind, id: pick(r,AD.id), tag: pick(r,AD.id) + '|rv',
        who: forMe ? me : rev[0],
        avatars: rev,                   // یک اعلان، عکس همهٔ مسئولین بررسی
        stageDays: reviewStageDays(r), stage: st,
        title: titleOf(r),
        note: (function(){
          const doneK = dn instanceof Set ? dn : new Set();
          const wait = rev.filter(n => !doneK.has(nameKey(n)));
          const iWait = wait.some(n => nameKey(n) === meKey);
          const others = wait.filter(n => nameKey(n) !== meKey).map(n => String(n).replace(/^(آقای|خانم|مهندس)\s+/, ''));
          const t = st === 'رد داخلی' ? 'در بررسی داخلی رد شده؛ منتظر اصلاح و ارسال دوباره'
            : iWait ? 'منتظر تأیید داخلی شما' + (others.length ? ' و ' + others.slice(0, 2).join('، ') : '')
            : others.length ? 'منتظر تأیید داخلی ' + others.slice(0, 2).join('، ') + (others.length > 2 ? ' و ' + toFa(others.length - 2) + ' نفر دیگر' : '') : 'در بررسی داخلی';
          return t + (dl != null && dl > 0 ? ' · ' + faDur(dl) : '') + (SDi && lI != null ? ' · موعد ' + dueLeftTxt(lI) : '');
        })()
      });
    });
    rvWaiting(A.statements, 'statement', r =>
      'صورت وضعیت ' + (pick(r,AD.sNo) || '') + ' — ' + (pick(r,AD.sParty) || ''));
    rvWaiting(A.contracts, 'contract', r =>
      ctLbl(r) + ' — ' + (pick(r,AD.cTitle) || ''));

    /* قرارداد بدون تاریخ اتمام بحرانی نمی‌شود؛ فقط هشدار عادی */
    out.forEach(x => {
      if(x.kind !== 'contract' || x.level !== 'hot') return;
      const r = (A.contracts || []).find(y => String(pick(y,AD.id)) === String(x.id));
      let S = null; try{ S = r && window.ctrEndState(r, A.contracts); }catch(e){}
      if(!S) x.level = 'warm';
    });
    return out.sort((a,b) => (a.level === b.level) ? 0 : (a.level === 'hot' ? -1 : 1));
  }

  /* اعلانِ گردش از وضعیت فعلی سند سنجیده می‌شود، نه فقط از ثبتِ قدیمی‌اش:
     «بررسی داخلی این مورد را به شما سپرد» فقط تا وقتی می‌آید که گیرنده هنوز در مسیر بررسی داخلی همان سند است و تأیید نکرده؛
     «برای اصلاح به شما سپرد» فقط تا وقتی سند رد داخلی و مسئولش همان شخص است. ویرایش مسیر گردش (برداشتن نفر) اعلانش را هم می‌برد. */
  function ndStale(r){
    try{
      const k = pick(r,N.kind), m = String(pick(r,N.msg) || '');
      if(/مسئولیت این مورد را به شما سپرد/.test(m)){
        /* سپردن مسئولیت: تا وقتی همان شخص مسئول (یا پیگیر بند) است و کار باز است */
        const id0 = String(pick(r,N.itemId) || ''); if(!id0 || !(adminAll || []).length) return false;
        const a0 = adminAll.find(x => x.kind === k && String(pick(x.row,AD.id)) === id0); if(!a0) return true;
        const to0 = nameKey(pick(r,N.to) || '');
        if(k === 'minute') return mnDone(a0.row) || !mnHas(a0.row, to0, true);
        if(admCancelled(a0.row) || (k === 'statement' && isPaid(a0.row))) return true;
        try{ if(admExtHolder(k, a0.row)) return true; }catch(e){}   /* نزد کارفرما/پیمانکار: کار مسئول داخلی نیست */
        return nameKey(pick(a0.row, AD_OWNER[k] || ['مسئول']) || '') !== to0;
      }
      if(k !== 'statement' && k !== 'contract') return false;
      const asg = /بررسی داخلی این مورد را به شما سپرد/.test(m), fix = /برای اصلاح به شما سپرد/.test(m);
      if(!asg && !fix) return false;
      const id = String(pick(r,N.itemId) || ''); if(!id || !(adminAll || []).length) return false;
      const a = adminAll.find(x => x.kind === k && String(pick(x.row,AD.id)) === id); if(!a) return true;   // سند حذف شده
      const to = nameKey(pick(r,N.to) || ''), st = String(pick(a.row,AD.review) || '');
      if(asg){ if(st !== 'بررسی داخلی' && st !== 'رد داخلی') return true;
        if(!reviewersOf(a.row).some(n => nameKey(n) === to)) return true;
        return reviewersDoneOf(a.row).has(to); }
      if(fix){ if(!/^رد/.test(st)) return true; return nameKey(pick(a.row, AD_OWNER[k] || ['مسئول']) || '') !== to; }
    }catch(e){}
    return false;
  }
  window.ndStale = ndStale;
  function myNudges(all){
    const me = activeUserName();
    // پیام‌های معمولی در بخش پیام‌ها دیده می‌شوند، نه در زنگوله
    return (all || []).filter(r => {
      if(nameKey(pick(r,N.to)) !== nameKey(me)) return false;
      const k = pick(r,N.kind);
      if(k === MSG_KIND || k === COMMENT_KIND || isReactRow(r) || isTbRow(r) || k === PR_KIND) return false;
      if(ndStale(r)) return false;
      /* رکوردهای داده (برنامهٔ زمان‌بندی، منابع، دورهٔ همکاری) اعلان نیستند */
      if(k === 'برنامه زمانبندی' || k === 'منابع برنامه' || k === 'دوره همکاری' || k === 'کالای انبار' || k === 'گردش انبار' || k === 'درخواست انبار' || k === 'درخواست بازرسی' || k === 'عدم انطباق' || k === 'چک‌لیست کیفیت' || k === 'کاور پروفایل' || k === 'تغییر و ادعا' || k === 'ماشین‌آلات' || k === 'کارکرد ماشین' || k === 'بودجه پروژه' || k === 'عکس پیشرفت' || k === 'پشتیبان سامانه') return false;
      // اعلان گزارش‌نفرستاده‌ای که گزارشش بعداً ثبت شده، نمایش داده نمی‌شود
      if(k === MISS_KIND && typeof missResolved !== 'undefined'
         && missResolved.has(String(pick(r,N.title) || ''))) return false;
      // نقص گزارشِ قدیمی‌تر از سه روز دیگر نمی‌آید
      if(k === MISS_KIND){
        const ago = daysSince(String(pick(r,N.title) || '').split(' — ')[1] || '');
        if(ago == null || ago > MISS_BACK_DAYS) return false;
      }
      return true;
    });
  }

  const NOTIF_SEEN_KEY = 'siteLogM.notifSeen.v1';
  function markNotifSeen(){
    try{ localStorage.setItem(NOTIF_SEEN_KEY, todayShamsi()); }catch(e){}
    refreshBell();
  }
  /* شمارنده باید دقیقاً همان چیزهایی را بشمارد که در پنجره دیده
     می‌شوند. قبلاً هر ردیفِ نخوانده را می‌شمرد، از جمله ردیف‌هایی که
     به هیچ دستهٔ نمایشی نمی‌خوردند و در فهرست ظاهر نمی‌شدند — نتیجه‌اش
     شمارنده‌ای بود که عدد داشت ولی پنجره خالی بود. */
  const FEED_CATS = ['critical','done','due','nudge','mention','comment','missing'];
  /* بی‌صدا کردن یک سند/کار در اعلان‌ها (روی همین دستگاه): نه در شمارنده می‌آید نه در فهرست، مگر «بی‌صداها» باز شود */
  const FEED_MUTE_K = () => 'siteLogM.feedMute.v1.' + nameKey(activeUserName() || '');
  let feedMuteSet = null, feedShowMuted = false;
  const feedMutes = () => { if(!feedMuteSet){ try{ feedMuteSet = new Set(JSON.parse(localStorage.getItem(FEED_MUTE_K()) || '[]')); }catch(e){ feedMuteSet = new Set(); } } return feedMuteSet; };
  /* «گزارش روزانه» کلیدش فقط تاریخ است؛ نقص گزارشِ چند نفر در یک روز نباید یک ردیف شود — نام شخص هم در کلید */
  const feedDocKey = x => (x && x.goto && x.goto.id && x.goto.id !== 'general') ? (x.goto.kind || '') + ':' + x.goto.id + (x.goto.kind === 'daily' || x.cat === 'missing' ? ':' + nameKey(x.goto.who || x.who || '') : '') : '';
  const feedIsMuted = x => { const k = feedDocKey(x); return !!k && feedMutes().has(k); };
  function feedMuteToggle(k){ const S = feedMutes(); if(S.has(k)) S.delete(k); else S.add(k); try{ localStorage.setItem(FEED_MUTE_K(), JSON.stringify(Array.from(S).slice(-500))); }catch(e){} }
  /* تنظیمات اعلان هر کاربر (روی همین دستگاه): خاموش کردن دسته‌ها و نوع عدد زنگوله.
     «نیاز به اقدام» خاموش نمی‌شود تا کاری از دست نرود. */
  const FEED_PREF_K = () => 'siteLogM.feedPref.v1.' + nameKey(activeUserName() || '');
  let feedPrefC = null, feedPrefKey = '';
  const feedPrefs = () => { const k = FEED_PREF_K(); if(!feedPrefC || feedPrefKey !== k){ let o = {}; try{ o = JSON.parse(localStorage.getItem(k) || '{}') || {}; }catch(e){} feedPrefKey = k; feedPrefC = {off: Array.isArray(o.off) ? o.off.filter(g => g !== 'act') : [], bell: o.bell === 'act' ? 'act' : 'all'}; } return feedPrefC; };
  function feedPrefSave(p){ feedPrefC = p; feedPrefKey = FEED_PREF_K(); try{ localStorage.setItem(feedPrefKey, JSON.stringify(p)); }catch(e){} }
  /* دستهٔ نمایشی هر اعلان: نیاز به اقدام / گفتگو / کارگاه / بحرانی */
  const feedGrpOf = x => x.hse ? 'site' : (x.dcat || x.cat) === 'critical' ? 'crit' : ({due:'act', nudge:'act', mention:'talk', comment:'talk', missing:'site', done:'site'})[x.dcat || x.cat] || 'act';
  const feedGrpOff = x => { const g = feedGrpOf(x); return g !== 'act' && feedPrefs().off.indexOf(g) !== -1; };
  const feedShown = feed => (feed || []).filter(x =>
    x && FEED_CATS.indexOf(x.dcat || x.cat) !== -1 && !feedIsMuted(x) && !feedGrpOff(x));

  /* در شروع برنامه داده‌ها چند مرحله‌ای می‌رسند (اعلان‌ها، وضعیت بررسی،
     گزارش‌های ثبت‌نشده) و شمارنده چند لحظه عدد نادرست (مثلاً «۱») نشان
     می‌داد و بعد عوض می‌شد. حالا شمارنده فقط وقتی نشان داده می‌شود که
     بررسی گزارش‌ها تمام شده و عدد دست‌کم ۲ ثانیه ثابت مانده باشد. */
  /* شمارندهٔ زنگوله فقط چیزهایی را می‌شمارد که پس از آخرین باز کردن فهرست رسیده‌اند؛
     خوانده‌نشده‌ها در خود فهرست همان‌طور تازه می‌مانند. */
  const BELL_ACK_K = () => 'siteLogM.bellAck.v1.' + nameKey(activeUserName() || '');
  let bellAckSet = null;
  const bellAcks = () => { if(!bellAckSet){ try{ bellAckSet = new Set(JSON.parse(localStorage.getItem(BELL_ACK_K()) || '[]')); }catch(e){ bellAckSet = new Set(); } } return bellAckSet; };
  function bellAck(){
    const S = bellAcks();
    try{ feedShown(buildFeed()).forEach(x => { if(x && !x.seen && x.fid) S.add(String(x.fid)); }); }catch(e){ return; }
    try{ localStorage.setItem(BELL_ACK_K(), JSON.stringify(Array.from(S).slice(-1500))); }catch(e){}
  }
  window.bellAckReset = () => { bellAckSet = null; };
  let bellSettled = false, bellMissDone = false, bellBootVal = null, bellBootT = 0, bellBootTimer = 0;
  function settleBell(){ bellMissDone = true; try{ refreshBell(); }catch(e){} }
  setTimeout(() => { bellSettled = true; try{ refreshBell(); }catch(e){} }, 12000);
  function refreshBell(){
    const el = document.getElementById('bellCount');
    if(!el) return;
    if(!bellSettled){
      el.hidden = true;
      let v = 0;
      try{ v = feedShown(buildFeed()).filter(x => !x.seen).length; }catch(e){}
      if(v !== bellBootVal){ bellBootVal = v; bellBootT = Date.now(); }
      clearTimeout(bellBootTimer);
      bellBootTimer = setTimeout(() => {
        if(bellMissDone && notifAt && Date.now() - bellBootT >= 2000) bellSettled = true; /* notifAt: هشدارها هم رسیده باشند، وگرنه عدد ناقص است */
        try{ refreshBell(); }catch(e){}
      }, 2100);
      return;
    }
    let feed = [];
    try{ feed = buildFeed(); }catch(e){ feed = []; }
    const acks = bellAcks();
    const fresh = feedShown(feed).filter(x => !x.seen && !(x.fid && acks.has(String(x.fid))) && (x.dcat !== 'critical' || !window.feedCritOk || window.feedCritOk(x)));
    /* عدد شمارنده فقط موارد شخصی (تلنگر، نظر، نام‌بردن، کار من…)؛ بحرانی‌های کل پروژه فقط یک نقطه */
    const own = fresh.filter(x => (x.dcat || x.cat) !== 'critical' && x.cat !== 'done' && (feedPrefs().bell !== 'act' || feedGrpOf(x) === 'act')).length;
    el.hidden = !fresh.length;
    el.classList.toggle('only-dot', !own && !!fresh.length);
    el.textContent = own ? (own > 99 ? '+۹۹' : toFa(own)) : '';
    const by = {};
    fresh.forEach(x => { by[x.dcat || x.cat] = (by[x.dcat || x.cat] || 0) + 1; });
    const lbl = {critical:'بحرانی', done:'اعلام تکمیل', due:'نیاز به اقدام',
                 nudge:'تلنگر', mention:'نام‌بردن', comment:'نظر', missing:'نقص گزارش'};
    el.title = Object.keys(by).map(k => toFa(by[k]) + ' ' + (lbl[k] || k)).join(' · ')
      || 'بدون مورد تازه';
  }


  /* شمارنده‌ها خودشان را تازه نگه می‌دارند:
     هر ۹۰ ثانیه، و هر بار که به برنامه برمی‌گردید. */
  let badgeBusy = false;
  async function refreshBadges(force){
    if(badgeBusy) return;
    badgeBusy = true;
    try{
      if(typeof loadMessages === 'function') await loadMessages(!!force);
      if(typeof loadNotif === 'function') await loadNotif(false);
      if(typeof primeCommentCounts === 'function') await primeCommentCounts(false);
      if(typeof renderNotif === 'function'
         && !document.getElementById('notifModal').hidden) renderNotif();
    }catch(e){}
    badgeBusy = false;
  }
  window.refreshBadges = refreshBadges;
  try{ applyLoginGate(); }catch(e){}
  /* اگر جایی پنجرهٔ ورود بسته شد ولی کاربری وارد نشده، دوباره باز شود */
  uiSync(() => {
    if(currentUser) return;
    const bg2 = document.getElementById('userModal');
    if(bg2 && bg2.hidden){ bg2.hidden = false; applyLoginGate(); }
  }, 1500);
  setInterval(() => { if(!document.hidden){ try{ refreshBell(); }catch(e){} } }, 60000);
  setInterval(() => { if(!document.hidden) refreshBadges(true); }, 4 * 60 * 1000);

  /* بررسی سبک هر ۲۵ ثانیه، حتی وقتی هیچ پنجره‌ای باز نیست:
     فقط یک درخواست برای پیام‌ها و تلنگرها، تا شمارنده‌ها بدون
     باز کردن صفحهٔ چت هم به‌روز بمانند. */
  setInterval(async () => {
    if(document.hidden) return;
    const chatOpen = !(document.getElementById('chatModal') || {hidden:true}).hidden;
    const notifOpen = !(document.getElementById('notifModal') || {hidden:true}).hidden;
    if(chatOpen || notifOpen) return;     // حلقهٔ تند خودش کار را می‌کند
    try{
      await loadMessages(true);
      notifCache.nudges = myNudges(nudgeCache.rows || []);
      refreshBell();
    }catch(e){}
  }, 60000);
  /* وقتی پنجرهٔ گفت‌وگو یا اعلان‌ها باز است، هر ۲۰ ثانیه تازه می‌شود
     تا پیام و نظر تازه فوری دیده شود. */
  /* حلقهٔ تند: فقط تلنگر و پیام را می‌گیرد (یک درخواست سبک)،
     و صفحه را وقتی چیزی عوض شده باشد دوباره می‌کشد. */
  let fastTick = 0;
  setInterval(async () => {
    if(document.hidden) return;
    const chatOpen = !(document.getElementById('chatModal') || {hidden:true}).hidden;
    const notifOpen = !(document.getElementById('notifModal') || {hidden:true}).hidden;
    const openPanels = Array.from(document.querySelectorAll('.cm-panel'))
      .filter(b => !b.hidden && !b.querySelector('.cm-editbox'));
    if(!chatOpen && !notifOpen && !openPanels.length) return;
    fastTick++;
    /* با گفت‌وگوی باز هر ۲٫۵ ثانیه (فقط ردیف‌های تازه/تغییرکرده)؛ بقیهٔ پنجره‌ها مثل قبل حدود ۸ ثانیه */
    if(!chatOpen && fastTick % 3) return;
    if(chatOpen && fastTick % 12 === 0){ try{ await chatGroupsFetch(); }catch(e){} }
    try{
      await loadMessages(true);           // یک درخواست سبک، شمارنده‌ها فوری
      if(notifOpen || fastTick % 12 === 0) await loadNotif(notifOpen);
      refreshBell();
    }catch(e){}
    try{
      const pw = document.getElementById('msgPeopleWrap');
      if(chatOpen && pw && !pw.hidden
         && typeof renderPeoplePicker === 'function') renderPeoplePicker('');
      // اگر گفت‌وگویی باز است، همان را دوباره بکش
      const wrap = document.getElementById('msgChatWrap');
      const cur = (document.getElementById('msgTo') || {}).value || '';
      if(chatOpen && cur && wrap && !wrap.hidden
         && typeof renderMessages === 'function') renderMessages(cur);
      if(notifOpen && typeof renderNotif === 'function') renderNotif();
      // پنجره‌های باز نظرات هم تازه می‌شوند تا نظر تازه فوری دیده شود
      for(const b of openPanels){
        if(b.hidden || b.querySelector('.cm-editbox')) continue;
        const kk = String(b.dataset.cmp || '').split(CM_SEP);
        if(!kk[1]) continue;
        // وقتی کاربر داخل پنجره کاری می‌کند (تایپ، تگ، منو) دست نمی‌زنیم
        if(b.contains(document.activeElement)) continue;
        const tbar = b.querySelector('.cm-tagbar');
        if(tbar && !tbar.hidden) continue;
        if(b.querySelector('.cm-menu:not([hidden])')) continue;
        cmRedraw(b, kk[0], kk[1]);
      }
      if(typeof refreshCommentCounts === 'function') refreshCommentCounts();
    }catch(e){}
  }, 2500);
  let lastBadgeAt = 0;
  document.addEventListener('visibilitychange', () => {
    // فقط اگر بیش از یک دقیقه گذشته باشد، وگرنه از کش استفاده می‌شود
    if(document.hidden) return;
    const now = Date.now();
    if(now - lastBadgeAt < 60000) return;
    lastBadgeAt = now;
    refreshBadges(true);
  });

  // شناسهٔ مواردی که تلنگرِ پاسخ‌داده‌نشده دارند
  let openNudgeIds = new Set();
  function rebuildOpenNudges(all){
    const set = new Set();
    (all || []).forEach(r => {
      /* فقط تلنگرِ واقعی. */
      const kk = pick(r,N.kind);
      if(kk === MSG_KIND || kk === COMMENT_KIND || kk === MISS_KIND
         || isReactRow(r) || isRemindRow(r) || isTbRow(r) || isMentionRow(r)) return;
      if(pick(r,N.state) === 'خوانده‌شده') return;
      const id = String(pick(r,N.itemId) || '').trim();
      if(id) set.add(id);
    });
    openNudgeIds = set;
  }

  /* هشدارهای بحرانی: تلنگر بی‌پاسخ، یا موعدی که گذشته و کار تمام نشده.
     هر هشدار را می‌شود برای همان روز بست. */
  const alertKey = () => 'admAlertOff:' + todayShamsi();
  function alertOffSet(){
    try{ return new Set(JSON.parse(localStorage.getItem(alertKey()) || '[]')); }
    catch(e){ return new Set(); }
  }
  function muteAlert(id){
    try{
      const set = alertOffSet();
      set.add(String(id));
      localStorage.setItem(alertKey(), JSON.stringify(Array.from(set)));
    }catch(e){}
  }
  const NEAR_DUE_DAYS = pmRule('nearDueDays', 3);    // چند روز مانده به موعد، هشدار بدهد
  const STALE_DAYS    = pmRule('staleDays', 30);   // چند روز از ابلاغ گذشته و هنوز باز مانده (قابل تغییر در قوانین)

  /* رفتن به هر مرحلهٔ «بررسی» یعنی کار در موعد تحویل داده شده؛
     از این پس هشداری برای موعدش نمی‌آید. */
  const REVIEW_DONE = ['بررسی داخلی','تأیید داخلی','بررسی پیمانکار',
                       'تأیید پیمانکار','بررسی کارفرما','تایید شده','پرداخت شده'];
  function inReview(r){
    if(!r) return false;
    const v = String(pick(r,['وضعیت رسیدگی']) || '').trim();
    return REVIEW_DONE.indexOf(v) !== -1;
  }

  /* opt.ignoreMuted: فهرست «فعلاً نشانم نده»ی همین دستگاه نادیده گرفته
     شود. گزارش مدیریتی باید تصویر کامل بدهد؛ خاموش کردن یک هشدار روی
     مرورگر یک نفر نباید مورد را از دید مدیریت پنهان کند. */
  function criticalOf(id, dueRaw, done, opt){
    if(!id) return '';
    if(!(opt && opt.ignoreMuted) && alertOffSet().has(String(id))) return '';
    if(done) return '';                       // کار تمام‌شده هشدار ندارد
    const o = opt || {};
    if(o.review) return '';                   // در مرحلهٔ بررسی، موعد رعایت شده
    // نامه‌ها هیچ سازوکار هشداری ندارند
    if(o.kind === 'letter') return '';
    // opt.noNudge: در گزارش مدیریتی این دلیل کاربردی ندارد و کنار می‌رود
    /* «تلنگر بی‌پاسخ» به‌عنوان دلیل هشدار برداشته شد؛ تلنگر در زنگوله
       دیده می‌شود و روی کارت‌ها فقط شلوغی بود. */

    // موعد: گذشته یا نزدیک
    if(dueRaw){
      const d = daysSince(dueRaw);
      if(d != null){
        if(d > 0) return 'موعد ' + faDur(d) + ' گذشته است';
        const left = -d;
        if(left <= NEAR_DUE_DAYS)
          return left === 0 ? 'موعدش امروز است' : (toFa(left) + ' روز تا موعد مانده');
      }
    }

    // مانده از ابلاغ — نامه‌ها از این شرط مستثنا هستند
    /* بند صورتجلسه فقط با «موعد اقدام» بحرانی می‌شود؛ بندِ بی‌موعد با گذشت زمان از تاریخ جلسه بحرانی نمی‌شد و نباید بشود */
    if(o.kind !== 'letter' && o.kind !== 'minute' && o.startRaw){
      const a2 = daysSince(o.startRaw);
      if(a2 != null && a2 >= STALE_DAYS)
        return faDur(a2) + ' از ابلاغ گذشته و هنوز باز است';
    }
    return '';
  }
  /* هشدار روی کارت اداری — دقیقاً همان قاعدهٔ زنگوله (buildAlerts):
       صورت وضعیت: تسویه‌نشده و بیش از ۵ روز از ارسال
       قرارداد: ابلاغ‌نشده و بیش از ۵ روز
       صورتجلسه: بند انجام‌نشده که موعد اقدامش گذشته یا ۳ روز مانده
       نامه: هشدار ندارد
     به‌علاوهٔ تلنگر بی‌پاسخ و موعد اتمامِ ثبت‌شده.cls === 'done'» کار تمام‌شده را تشخیص می‌داد، درحالی‌که
     admDoneState برای کار تمام‌شده 'ok' برمی‌گرداند؛ پس صورت وضعیتِ
     تسویه‌شده و قراردادِ ابلاغ‌شده هم هشدار می‌گرفتند. */
  /* موردی که از موعدش گذشته «بحرانی» است؛ بقیهٔ هشدارها «پیگیری». */
  /* موعدِ اتمام فقط تا وقتی پیگیری می‌شود که کار دست ماست. بعد از
     رفتن به کارفرما یا تأیید نهایی یا تسویه، موعد دیگر شمرده نمی‌شود
     و هشدار «موعد گذشته» نمی‌دهد. */
  function dueTracked(r){
    if(!r) return true;
    const rv = String(pick(r,AD.review) || '');
    /* موعد فقط تا وقتی کار در مرحلهٔ داخلی است شمرده می‌شود؛ با رفتن
       به هر مرحلهٔ بعدی (تأیید داخلی، پیمانکار، کارفرما، تأیید نهایی)
       دیگر هشدار موعد نمی‌دهد. */
    /* موعد فقط تا وقتی سند «در حال تنظیم» است شمرده می‌شود. از رفتن به
       گردش به بعد، هر مرحله با مدت ماندن در خودش سنجیده می‌شود
       (ADM_STAGE_LIM)، نه با موعد. */
    if(rv && rv !== 'در حال تنظیم') return false;
    const pay = String(pick(r,AD.sPayStatus) || '');
    if(/پرداخت شده/.test(pay)) return false;
    return true;
  }

  /* چند روز است نزد کارفرما مانده (مرحلهٔ «بررسی کارفرما») */
  const EMP_HOT_DAYS = pmRule('empHotDays', 7);           // بیش از این، بحرانی — به حساب کارفرما
  function rvEmployerDays(r){
    /* فقط زمانِ خودِ مرحلهٔ کارفرما: از روزی که سند به کارفرما رفت. */
    let start = '';
    try{ start = pick(r,['rvCSent']) || ''; }catch(e){}
    if(!start){
      const log = stageLogOf(r);
      for(let i = log.length - 1; i >= 0; i--){
        const e2 = log[i];
        if(e2 && e2.to === 'بررسی کارفرما' && e2.date){ start = e2.date; break; }
      }
    }
    if(!start) return null;
    const d = daysSince(start);
    return (d == null || d < 0) ? null : d;
  }
  function inEmployerReview(r){
    const st = String(pick(r,AD.review) || '');
    return st === 'بررسی کارفرما';
  }

  /* چند روز است در بررسی داخلی مانده */
  function rvInternalDays(r){
    let d = null;
    /* از شروع دورِ جاری اگر ثبت شده، وگرنه از ورود به بررسی داخلی */
    try{
      const lg = stageLogOf(r);
      for(let q = lg.length - 1; q >= 0; q--){
        if(lg[q] && lg[q].type === 'rv-start' && lg[q].date){ d = daysSince(lg[q].date); break; }
      }
    }catch(e){}
    if(d == null) try{ d = daysSince(rvStartOf(r, 'rvIS')); }catch(e){}
    if(d == null){ try{ d = reviewStageDays(r); }catch(e){} }
    return (d == null || d < 0) ? null : d;
  }
  /* کل مدت بررسی داخلی از اولین دور (نه فقط دور جاری)؛ دور تازه شمارش را صفر می‌کرد و سندی که دورهای «سر موعد» پشت‌سرهم داشت هرگز بحرانی نمی‌شد */
  function rvInternalTotalDays(r){
    let d = null;
    try{ const lg = stageLogOf(r); for(let q = 0; q < lg.length; q++){ if(lg[q] && lg[q].type === 'rv-start' && lg[q].date){ d = daysSince(lg[q].date); break; } } }catch(e){}
    if(d == null) try{ d = daysSince(rvStartOf(r, 'rvIS')); }catch(e){}
    return (d == null || d < 0) ? null : d;
  }
  const RV_TOTAL_HOT_DAYS = pmRule('rvTotalHotDays', 10);
  const RV_HOT_DAYS = pmRule('rvHotDays', 4);    // بعد از این، ماندن در بررسی داخلی بحرانی است
  /* سقف روزهای هر مرحلهٔ گردش: [هشدار، بحرانی]. بررسی داخلی و کارفرما
     قاعدهٔ خودشان را دارند (RV_HOT_DAYS و EMP_HOT_DAYS). */
  /* مهلت هر مرحله [هشدار، بحرانی] از «قوانین و مهلت‌ها» (کلید sla.a.<مرحله>.w/.h)؛ این‌ها فقط پیش‌فرض‌اند */
  const SLA_DEF = {a: {'تأیید داخلی':[3,7], 'بررسی پیمانکار':[7,14], 'رد پیمانکار':[7,14], 'تأیید پیمانکار':[3,7], 'رد کارفرما':[3,7], 'تایید شده':[15,30]},
    d: {'دریافت':[2,4], 'در حال بررسی':[4,7], 'نزد مشاور/کارفرما':[7,14], 'نیاز به اصلاح':[7,14], 'تأیید مشروط':[7,14]}};
  window.SLA_DEF = SLA_DEF;
  /* مرحلهٔ «بی‌هشدار» (قوانین سامانه): سند در این مرحله هیچ‌وقت هشدار یا بحرانی نمی‌شود و تصمیمش اعلان نمی‌فرستد */
  const slaQuiet = (p, st) => { try{ return !!st && pmRule('sla.' + p + '.' + st + '.q', false); }catch(e){ return false; } };
  window.slaQuiet = slaQuiet;
  const slaOf = p => { const o = {}; Object.keys(SLA_DEF[p]).forEach(k => { if(slaQuiet(p, k)) return; const D = SLA_DEF[p][k]; const w = +pmRule('sla.' + p + '.' + k + '.w', D[0]) || D[0], h = +pmRule('sla.' + p + '.' + k + '.h', D[1]) || D[1]; o[k] = [Math.min(w, h), Math.max(w, h)]; }); return o; };
  const ADM_STAGE_LIM = slaOf('a');
  /* متن هر مرحله به زبان کار، نه «X روز در مرحلهٔ …»؛ صورت وضعیتِ تأییدشده یعنی منتظر پرداخت (با پرداخت‌های جزئی) */
  function admPayPart(r){
    try{ const a = moneyNum(pick(r,AD.sAmount)), p0 = payLogSum(r) || moneyNum(pick(r,AD.sPaid)); if(p0 > 0 && a > 0 && p0 < a) return '؛ ' + arToman(p0) + ' از ' + arToman(a) + ' تومان پرداخت شده'; }catch(e){}
    return '';
  }
  function admStageNote(kind, st, dl, r){
    const d = toFa(dl) + ' روز', st0 = kind === 'statement';
    switch(st){
      case 'تأیید داخلی': return 'تأیید داخلی شده؛ ' + d + ' منتظر ارسال' + (st0 ? ' به پیمانکار یا کارفرما' : '');
      case 'بررسی پیمانکار': return d + ' نزد پیمانکار برای بررسی';
      case 'رد پیمانکار': return 'پیمانکار رد کرده؛ ' + d + ' منتظر اصلاح';
      case 'تأیید پیمانکار': return 'پیمانکار پذیرفته؛ ' + d + ' منتظر ارسال به کارفرما';
      case 'رد کارفرما': return 'کارفرما رد کرده؛ ' + d + ' منتظر اصلاح و ارسال دوباره';
      case 'رد داخلی': return 'در بررسی داخلی رد شده؛ ' + d + ' منتظر اصلاح و ارسال دوباره';
      case 'تایید شده': return st0 ? 'تأیید کارفرما؛ ' + d + ' منتظر پرداخت' + admPayPart(r) : 'تأیید شده؛ ' + d + ' منتظر ابلاغ';
    }
    return d + ' در مرحلهٔ «' + st + '» مانده';
  }
  /* اسناد طراحی «در حال تنظیم» ندارند: از دریافت، هر مرحله با خودش */
  const DS_STAGE_LIM = slaOf('d');
  function dsStageNow(r){
    try{
      const revs = dsRevsOf(r), cur = revs[revs.length - 1];
      const L = (cur.log || []).filter(x => x && x.st);
      const last = L[L.length - 1]; if(!last) return null;
      const lim = DS_STAGE_LIM[last.st]; if(!lim) return null;
      const d = last.d ? daysSince(last.d) : null;
      return (d == null || d < 0) ? null : {st: last.st, days: d, lim};
    }catch(e){ return null; }
  }
  const admInDraft = r => { const v = String(pick(r,AD.review) || ''); return !v || v === 'در حال تنظیم'; };
  /* چند روز است در مرحلهٔ فعلی گردش مانده */
  function admStageDays(r){
    const rv = String(pick(r,AD.review) || '');
    if(!rv) return null;
    let d = null;
    try{ d = reviewStageDays(r); }catch(e){}
    if(d == null){
      try{
        const lg = stageLogOf(r);
        for(let q = lg.length - 1; q >= 0; q--){
          if(lg[q] && lg[q].to === rv && lg[q].date){ d = daysSince(lg[q].date); break; }
        }
      }catch(e){}
    }
    return (d == null || d < 0) ? null : d;
  }
  /* ====== ۸۸۴: موعد هر مرحله ======
     موعد را کسی که داده وارد می‌کند نمی‌گذارد؛ مدیر بالادست (اجازهٔ «تعیین موعد مراحل» یا سرپرستِ شخص در چارت) برای مرحلهٔ جاری یا بعدی سند می‌گذارد.
     صورت وضعیت و قرارداد: هر مرحله موعد خودش را در تاریخچهٔ مراحل دارد ({type:'due', st, due, by, date, note})؛ «در حال تنظیم» همان ستون «موعد اتمام» است.
     موعدِ یک مرحله تا وقتی آن مرحله ترک نشده معتبر است؛ برگشت دوباره به همان مرحله موعد تازه می‌خواهد.
     نامه و سند طراحی یک موعد دارند (ستون «موعد اتمام»). بی‌موعدِ تعیین‌شده: مهلت استاندارد همان مرحله از «قوانین و مهلت‌ها».
     خروجی: {due (شمسی), left (روز مانده؛ منفی = گذشته), src: 'set' | 'fix' | 'sla', st (مرحله), by, note, date} */
  const DUE_STAGED = {statement: 1, contract: 1};
  /* فیلد موعد در فرم ثبت فقط برای کسی که موعد می‌گذارد؛ ثبت‌کنندهٔ داده موعد خودش را نمی‌گذارد (بقیه از دکمهٔ «تعیین موعد») */
  const dueFormOk = () => { try{ return can('due.set'); }catch(e){ return false; } };
  window.dueFormOk = dueFormOk;
  function stageDueEntry(r, st){
    const lg = stageLogOf(r);
    for(let i = lg.length - 1; i >= 0; i--){ const e = lg[i]; if(!e) continue;
      if(e.type === 'due' && e.st === st) return e.due ? e : null;
      if(!e.type && e.from === st && e.to && e.to !== st) return null; }
    return null;
  }
  function stageDueOf(kind, r){
    if(!r) return null;
    const out = (due, src, st, e) => { const d = normDate(toEn(String(due || ''))); if(!d) return null; const ds = daysSince(d);
      return {due: d, left: ds == null ? null : -ds, src, st: st || '', by: (e && e.by) || '', note: (e && e.note) || '', date: (e && e.date) || ''}; };
    if(admCancelled(r)) return null;
    if(kind === 'letter'){ if(String(pick(r,AD.lNotify) || '') === 'برون‌سازمانی') return null; return out(pick(r,AD.due), 'set', 'پاسخ'); }
    if(kind === 'design'){ const sn = dsStageNow(r); const o = out(pick(r,AD.due), 'set', sn ? sn.st : ''); if(o) return o;
      return sn ? out(faAddDays(todayShamsi(), sn.lim[1] - sn.days), 'sla', sn.st) : null; }
    if(!DUE_STAGED[kind]) return null;
    const st = String(effectiveReview(r) || '') || RV_DRAFT;
    if(st === RV_PAID || st === RV_CANCEL || (kind === 'contract' && (st === 'تایید شده' || /^تأیید شده/.test(st)))) return null;
    if(kind === 'statement' && isPaid(r)) return null;
    if(st === RV_DRAFT) return out(pick(r,AD.due), 'set', RV_DRAFT);
    const e = stageDueEntry(r, st); if(e) return out(e.due, 'set', st, e);
    if(/^رد/.test(st)){ let ro = null; try{ ro = rjOpenOf(r); }catch(er){} if(ro && ro.due) return out(ro.due, 'fix', st); }
    let lim = ADM_STAGE_LIM[st], dl = null;
    if(st === 'بررسی داخلی'){ lim = [Math.max(1, RV_HOT_DAYS - 2), RV_HOT_DAYS]; dl = rvInternalDays(r); }
    else if(st === 'بررسی کارفرما'){ lim = [Math.max(1, EMP_HOT_DAYS - 2), EMP_HOT_DAYS]; dl = rvEmployerDays(r); }
    else if(st === 'رد داخلی') lim = lim || [3, 7];
    if(!lim) return null;
    if(dl == null) dl = admStageDays(r);
    if(dl == null) return null;
    return out(faAddDays(todayShamsi(), lim[1] - dl), 'sla', st);
  }
  /* موعد به زبان کار: «۳ روز مانده»، «امروز»، «۲ روز گذشته» */
  const dueLeftTxt = l => l == null ? '' : l < 0 ? faDur(-l) + ' گذشته' : l === 0 ? 'امروز' : l === 1 ? 'فردا' : faDur(l) + ' مانده';
  /* چه کسی موعد می‌گذارد: اجازهٔ «تعیین موعد مراحل»، یا سرپرستِ (مستقیم یا بالاتر در چارت) کسی که کار دست اوست */
  function ogAbove(me, who){
    try{ let n = who, g = 0; const mk = nameKey(me); if(!mk || !n) return false;
      while(n && g++ < 8){ const B = window.ogBoss ? window.ogBoss(n) : null; if(!B || B.t !== 'p') return false; if(nameKey(B.n) === mk) return true; n = B.n; } }catch(e){}
    return false;
  }
  function dueCanSet(holders, sec){
    try{ if(can('due.set')) return true; }catch(e){}
    const me = activeUserName();
    return (holders || []).some(h => h && nameKey(h) !== nameKey(me) && (ogAbove(me, h) || ogSecAbove(me, h, sec)));
  }
  /* بالادستی که فقط برای یک بخش تعیین شده (صفحهٔ «دسترسی‌ها») */
  function ogSecAbove(me, who, sec){ if(!sec) return false; try{ const a = ogRoleOf(me), b = ogRoleOf(who); return !!a && !!b && secAbove(ogIx(), a, b, sec); }catch(e){ return false; }
  }
  window.stageDueOf = stageDueOf; window.dueCanSet = dueCanSet; window.dueLeftTxt = dueLeftTxt; window.stageDueEntry = stageDueEntry;
  function admCardHot(kind, r){
    if(admCancelled(r)) return false;
    if(!admCardAlert(kind, r)) return false;
    if(kind === 'contract'){ try{ const S = window.ctrEndState(r); if(!S) return false; if(S.level === 'hot') return true; }catch(e){ return false; } }
    if(kind === 'minute'){ const d = daysSince(pick(r,AD.mDate)); return d != null && d > 0; }
    if(kind === 'letter' && String(pick(r,AD.lNotify) || '') === 'برون‌سازمانی') return false;
    if(kind === 'design'){ const sn = dsStageNow(r); return !!(sn && sn.days > sn.lim[1]); }
    const d = dueTracked(r) ? daysSince(pick(r,AD.due)) : null;
    if(d != null && d > 0) return true;
    const rvSt0 = String(pick(r,AD.review) || '');
    if(DUE_STAGED[kind] && rvSt0 && rvSt0 !== RV_DRAFT){ const SD = stageDueEntry(r, rvSt0); if(SD){ const ds = daysSince(normDate(toEn(String(SD.due)))); return ds != null && ds > 0; } }
    if(rvSt0 === 'بررسی کارفرما'){
      const dl = rvEmployerDays(r);
      return dl != null && dl > EMP_HOT_DAYS;
    }
    if(rvSt0 === 'بررسی داخلی' || rvSt0 === 'رد داخلی'){
      const dl = rvInternalDays(r), tl = rvInternalTotalDays(r);
      return (dl != null && dl > RV_HOT_DAYS) || (tl != null && tl > RV_TOTAL_HOT_DAYS);
    }
    if(ADM_STAGE_LIM[rvSt0]){ const dl = admStageDays(r); return dl != null && dl > ADM_STAGE_LIM[rvSt0][1]; }
    if(!admInDraft(r)) return false;
    if(kind === 'statement'){ const dl = daysSince(pick(r,AD.sDate)); return dl != null && dl > ADM_HOT_DAYS; }
    if(kind === 'contract'){ const dl = daysSince(pick(r,AD.cDate) || pick(r,AD.cStart)); return dl != null && dl > ADM_HOT_DAYS; }
    return false;
  }
  function admCardAlert(kind, r){
    const id = pick(r,AD.id);
    if(!id) return '';
    if(alertOffSet().has(String(id))) return '';   // برای امروز بسته شده
    if(kind === 'contract'){ try{ const m = window.ctrEndMsg(window.ctrEndState(r)); if(m) return m; }catch(e){} }

    if(kind === 'minute'){
      const done = mnDone(r);
      if(done) return '';
      const dl = daysSince(pick(r,AD.mDate));
      if(dl == null || dl < -NEAR_DUE_DAYS) return '';
      return dl > 0 ? ('موعد اقدام ' + faDur(dl) + ' گذشته است')
        : (dl === 0 ? 'موعد اقدام امروز است' : ('تا موعد اقدام ' + faDur(-dl) + ' مانده'));
    }

    /* موعد اتمام، پیش از هر شرط دیگری بررسی می‌شود.
       فقط صورت وضعیتِ تسویه‌شده از این قاعده بیرون است، چون پرونده‌اش
       واقعاً بسته است. */
    /* نامه‌ای که برون‌سازمانی ابلاغ شده، کارش تمام است: نه بحرانی، نه
       هشدار موعد. */
    if(kind === 'letter' && String(pick(r,AD.lNotify) || '') === 'برون‌سازمانی') return '';
    if(kind === 'design'){
      const sn = dsStageNow(r);
      return (sn && sn.days > sn.lim[0]) ? toFa(sn.days) + ' روز در مرحلهٔ «' + sn.st + '»' : '';
    }
    const dOver = dueTracked(r) ? daysSince(pick(r,AD.due)) : null;
    const paidDone = (kind === 'statement') && isPaid(r);
    if(!paidDone && dOver != null){
      if(dOver > 0) return 'موعد ' + faDur(dOver) + ' گذشته است';
      if(-dOver <= NEAR_DUE_DAYS)
        return dOver === 0 ? 'موعدش امروز است' : (toFa(-dOver) + ' روز تا موعد مانده');
    }

    if(kind === 'letter') return '';

    let doneCls = '';
    try{ doneCls = admDoneState(kind, r).cls; }catch(e){}
    if(doneCls === 'ok') return '';

    /* بررسی داخلیِ سپرده‌شده: پیش‌تر کارت هیچ هشداری نشان نمی‌داد و
       ماندنِ طولانی مورد نزد مسئولین بررسی دیده نمی‌شد. حالا مثل
       زنگوله هشدار می‌گیرد و پس از ۷ روز بحرانی می‌شود. */
    const rvSt = String(pick(r,AD.review) || '');
    /* ۸۸۴: موعد تعیین‌شدهٔ همین مرحله: نزدیک یا گذشته پیام می‌دهد؛ دور از موعد، مهلت استاندارد دیگر هشدار نمی‌دهد */
    if(DUE_STAGED[kind] && rvSt && rvSt !== RV_DRAFT){ const SD = stageDueEntry(r, rvSt);
      if(SD){ const ds = daysSince(normDate(toEn(String(SD.due)))), left = ds == null ? null : -ds;
        if(left != null && left <= NEAR_DUE_DAYS) return 'موعد ' + dueStT(kind, rvSt) + ' ' + (left < 0 ? faDur(-left) + ' گذشته است' : left === 0 ? 'امروز است' : faDur(left) + ' مانده');
        if(rvSt !== 'بررسی داخلی') return ''; } }
    /* نزد کارفرما: بعد از مدت طولانی بحرانی می‌شود، ولی به حساب
       کارفرما نوشته می‌شود، نه مسئول داخلی. */
    if(rvSt === 'بررسی کارفرما'){
      const dl = rvEmployerDays(r);
      if(dl == null) return '';
      if(dl <= 2) return '';            // از روز سوم نزد کارفرما، هشدار پیگیری
      return 'نزد کارفرما ' + toFa(dl) + ' روز';
    }
    if(rvSt === 'بررسی داخلی' || rvSt === 'رد داخلی'){
      const rev = reviewersOf(r);
      if(rev.length){
        const dn = reviewersDoneOf(r);
        const pend = rev.filter(n => !dn.has(nameKey(n)));
        if(!pend.length) return '';         // همه سهم خودشان را تأیید کرده‌اند
        const dl = rvInternalDays(r), tl = rvInternalTotalDays(r);
        return (rvSt === 'رد داخلی' ? 'رد داخلی؛ منتظر بررسی دوبارهٔ ' : 'در بررسی داخلی نزد ')
          + pend.join('، ') + (dl != null && dl > 0 ? ' — ' + toFa(dl) + ' روز' : '') + (tl != null && dl != null && tl > dl ? ' (کل بررسی داخلی ' + toFa(tl) + ' روز)' : '');
      }
    }
    if(ADM_STAGE_LIM[rvSt]){
      const dl = admStageDays(r);
      return (dl != null && dl > ADM_STAGE_LIM[rvSt][0]) ? admStageNote(kind, rvSt, dl, r) : '';
    }
    if(!admInDraft(r)) return '';
    if(kind === 'statement'){
      const dl = daysSince(pick(r,AD.sDate));
      if(dl != null && dl > 5) return toFa(dl) + ' روز در حال تنظیم و هنوز ارسال نشده';
    }else if(kind === 'contract'){
      const dl = daysSince(pick(r,AD.cDate) || pick(r,AD.cStart));
      if(dl != null && dl > 5) return toFa(dl) + ' روز در حال تنظیم و هنوز ابلاغ نشده';
    }
    return '';
  }

  function alertFlagHtml(id, reason, hot){
    if(!reason) return '';
    return '<button type="button" class="nudge-flag' + (hot ? ' hot' : '') + '" data-alert="' + esc(id) + '" '
      + 'title="' + esc(reason) + ' — برای بستن تا پایان امروز کلیک کنید">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" '
      + 'stroke-linecap="round"><path d="M12 7.5v6"/><path d="M12 17h.01"/></svg></button>';
  }

  let notifAt = 0, notifTry = 0;
  async function loadNotif(force){
    /* تا ۴۵ ثانیه بعد از بار قبل، دوباره از سرور خوانده نمی‌شود (سرعت + مصرف کمتر Supabase) */
    if(!force && notifAt && Date.now() - notifAt < 45000) return;
    try{
      /* درخواست‌ها هم‌زمان */
      const cmP = loadComments(false).catch(() => null);
      const [b, allN] = await Promise.all([fetchBundle(normDate(dateInput.value) || todayShamsi()), loadAllNudges(force), loadFeedReads().catch(() => {})]);
      try{ await mergeReviewCols(b.admin); }catch(e){}
      notifCache.items = buildAlerts(b.admin);
      notifCache.nudges = myNudges(allN);
      // نظرها و پاسخ‌هایی که به من مربوط‌اند
      try{
        const rows = await cmP;
        const me = activeUserName();
        notifCache.comments = (rows || []).filter(r => {
          if(nameKey(pick(r,N.from)) === nameKey(me)) return false;   // نظر خودم نه
          /* ستون «به» در ردیف نظر، صاحبِ همان پست است. پس این شرط یعنی
             «نظری که زیر پست خودم گذاشته شده». حالت دوم هم پاسخ به
             نظرِ خودم است. ادمین قبلاً نظرهای همه را می‌گرفت و همین
             فهرست را پر می‌کرد؛ آن استثنا برداشته شد. */
          let mineFlag = nameKey(pick(r,N.to)) === nameKey(me);
          if(!mineFlag){
            const par = cmParts(r).parent;
            if(par){
              const pr = (rows || []).find(x => String(pick(x,N.id)) === String(par));
              if(pr && nameKey(pick(pr,N.from)) === nameKey(me)) mineFlag = true;
            }
          }
          r.__forMe = mineFlag;
          return mineFlag;
        })
          .sort((x,y) => String(pick(y,N.time)).localeCompare(String(pick(x,N.time))))
          .slice(0, 30);
      }catch(e){ notifCache.comments = []; }
      rebuildOpenNudges(allN);
      try{
        /* ۸۷۰: برای مدیر (alert.all) کارهای اجرایی عقب‌افتادهٔ همه هم می‌آیند — زبانهٔ «پروژه» کلید «نمایش موارد اجرایی» دارد
           و بدون این، کلید روشن بود ولی فقط کارهای به نام خود مدیر دیده می‌شد. شمارندهٔ زنگوله این‌ها را نمی‌شمارد (فقط نقطه). */
        notifCritical = criticalList(
          (b.tasks || []).concat(adminAsTasks(b.admin) || []), canAny('alert.all') ? {includeExec: true, all: true} : {});
      }catch(e){ notifCritical = []; }
      /* فقط بار کامل «تازه» حساب می‌شود؛ بار ناموفق جلوی تلاش بعدی را نمی‌گیرد */
      notifAt = Date.now(); window.__notifAt = notifAt; notifTry = 0;
      refreshBell();
    }catch(e){
      console.warn('loadNotif', e && e.message);
      if(!notifAt && notifTry < 3){ notifTry++; setTimeout(() => { loadNotif(false); }, 4000 * notifTry); }
    }
  }

  let feedCache = [];
  let feedShowSeen = false;
  /* اعلان‌هایی که در همین دور خواندن باز شدند: سر جایشان با نشان «خوانده‌شده» می‌مانند تا رشتهٔ کار گم نشود */
  const feedKeep = new Set();
  let notifCritical = [];
