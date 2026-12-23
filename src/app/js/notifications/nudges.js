  /* ====== اعلان‌ها و تلنگر ====== */
  /* نقش‌های سامانه (فهرست نام در lists، سراسری؛ رونوشت روی دستگاه، هیچ نامی در کد نیست):
     root «مدیر اصلی»: همهٔ پروژه‌ها و تنظیمات · tech «پشتیبان فنی»: فقط ابزارهای نگهداری (خطاها، نسخه، حالت نگهداری)، بی‌هیچ دسترسی به اطلاعات پروژه‌ها.
     «مدیر پروژه» نقش سوم است و در عضویت همان پروژه می‌آید (__pjAdm) */
  const SYS_ROLE = {root: ['مدیر اصلی سامانه', 'siteLogM.roots'], tech: ['پشتیبان فنی سامانه', 'siteLogM.techs']};
  const sysCached = r => { try{ const c = JSON.parse(localStorage.getItem(SYS_ROLE[r][1]) || 'null'); if(Array.isArray(c)) return c.map(String); }catch(e){} return []; };
  const SYS_U = {root: sysCached('root'), tech: sysCached('tech')}, ADMIN_USERS = SYS_U.root;
  const sysKeep = r => { try{ localStorage.setItem(SYS_ROLE[r][1], JSON.stringify(SYS_U[r])); }catch(e){} };
  window.sysRolesLoad = lists => Object.keys(SYS_ROLE).forEach(r => { const L = ((lists && lists[SYS_ROLE[r][0]]) || []).map(v => String(v || '').trim()).filter(Boolean); if(r === 'root' && !L.length) return; SYS_U[r].splice(0, SYS_U[r].length, ...L); sysKeep(r); });
  window.sysRoleList = r => SYS_U[r].slice();
  window.sysRoleSet = async (r, name, on) => { if(!isRootUser()) throw new Error('فقط مدیر اصلی سامانه.'); name = String(name || '').trim(); if(!name) return; const L = SYS_U[r], i = L.findIndex(x => nameKey(x) === nameKey(name));
    if(r === 'root' && !on && L.length <= 1) throw new Error('دست‌کم یک مدیر اصلی لازم است.');
    if(on) await supaFetch('lists', {method: 'POST', headers: {'Prefer': 'resolution=ignore-duplicates'}, body: [{kind: SYS_ROLE[r][0], value: name, project_id: '*'}]});
    else await listsDel(SYS_ROLE[r][0], {eq: name});
    if(on && i === -1) L.push(name); if(!on && i !== -1) L.splice(i, 1); sysKeep(r); };
  const isAdminName = n => ADMIN_USERS.some(x => nameKey(x) === nameKey(n)) || (function(){ try{ return !!(window.__pjAdm && window.__pjAdm(n)); }catch(e){ return false; } })();
  const isAdminUser = () => isAdminName(activeUserName());
  /* مدیران اصلی (فهرست سرور) — بالاتر از هر ادمین دیگر؛ کسی جز خودش نمی‌تواند سطح یا اجازه‌هایش را عوض کند */
  const isRootName = n => !!n && ADMIN_USERS.some(x => nameKey(x) === nameKey(n));
  function isRootUser(){ try{ return isRootName(activeUserName()); }catch(e){ return false; } }
  window.isRootUser = isRootUser; window.isRootName = isRootName;
  /* نگهداری کل سایت با مدیر اصلی یا پشتیبان فنی است */
  const isTechUser = () => { try{ const me = nameKey(activeUserName()); return isRootUser() || SYS_U.tech.some(x => nameKey(x) === me); }catch(e){ return false; } };
  /* بعد از بار شدن کامل اسکریپت (یکسان‌سازی نام‌ها پایین‌تر تعریف شده) */
  setTimeout(() => { try{ if(window.__realUser && !isRootName(window.__realUser)){ sessionStorage.removeItem('siteLogM.viewAs'); location.reload(); } }catch(e){} }, 0);

  const N = {
    id:['شناسه'], time:['زمان ثبت'], date:['تاریخ'], from:['از'], to:['به'],
    elog:['تاریخچه ویرایش'],
    kind:['نوع مورد'], itemId:['شناسه مورد'], title:['عنوان مورد'],
    msg:['پیام'], state:['وضعیت']
  };
  let notifCache = {items:[], nudges:[], comments:[]};

  /* موعد و هشدار (lib/due): مهلت‌ها از «مرکز قوانین»، و آنچه از برنامه لازم دارد */
  setDueRules(pmRule);
  setDueHooks({muted: id => alertOffSet().has(String(id)), contractEnd: r => ctrEndState(r), contractMsg: S => ctrEndMsg(S)});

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
        if(dl == null || dl <= DUE_LIM.emp) return;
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
          if(left == null || left > DUE_LIM.near) return;
          const who = pick(r, AD_OWNER[kind] || AD_OWNER.statement); if(!mine(who)) return;
          out.push({level: left < 0 ? 'hot' : 'warm', kind, id: pick(r,AD.id), who, stageDays: admStageDays(r), stage: st, title,
            note: 'موعد ' + dueStT(kind, st) + ' ' + (left < 0 ? faDur(-left) + ' گذشته' : left === 0 ? 'امروز است' : faDur(left) + ' مانده') + (SD.by ? ' · تعیین ' + String(SD.by).replace(/^(آقای|خانم|مهندس)\s+/, '') : '')});
          return; } }
      const L = DUE_LIM.a[st] || (st === 'رد داخلی' ? [3, 7] : null);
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
      if(dl == null || dl <= DUE_LIM.draft){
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
      out.push({od: dl, level: dl > DUE_LIM.draftHot ? 'hot' : 'warm', kind:'statement', id: pick(r,AD.id), who,
        stageDays: sd, stage: String(pick(r,AD.review) || ''),
        title: 'صورت وضعیت ' + (pick(r,AD.sNo) || '') + ' — ' + (pick(r,AD.sParty) || ''),
        note: toFa(dl) + ' روز در حال تنظیم و هنوز ارسال نشده'});
    });

    /* اتمام قرارداد: نزدیک اتمام یا گذشته از آن (با جریمهٔ تأخیر) */
    const endSeen = new Set();
    (A.contracts || []).forEach(r => {
      let S = null; try{ S = ctrEndState(r, A.contracts); }catch(e){}
      if(!S || !S.level) return;
      const who = pick(r, AD_OWNER.contract);
      if(!mine(who) && !mgrView) return;
      endSeen.add(String(pick(r,AD.id)));
      out.push({level: S.level, kind:'contract', id: pick(r,AD.id), who,
        stage: 'اتمام قرارداد', stageDays: S.over || 0,
        title: ctLbl(r) + ' — ' + (pick(r,AD.cTitle) || ''),
        note: ctrEndMsg(S) + (S.over ? ' — الحاقیهٔ تمدید ثبت نشده' : '')});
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
      if(dl == null || dl <= DUE_LIM.draft){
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
      out.push({od: dl, level: dl > DUE_LIM.draftHot ? 'hot' : 'warm', kind:'contract', id: pick(r,AD.id), who,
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
      const near = dl != null && dl >= -DUE_LIM.near;   // همان «نزدیک موعد» تنظیمات و کارت سند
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
      let S = null; try{ S = r && ctrEndState(r, A.contracts); }catch(e){}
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
        if(ago == null || ago > MISS_BACK_DAYS()) return false;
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
  /* فیلد موعد در فرم ثبت فقط برای کسی که موعد می‌گذارد؛ ثبت‌کنندهٔ داده موعد خودش را نمی‌گذارد (بقیه از دکمهٔ «تعیین موعد») */
  const dueFormOk = () => { try{ return can('due.set'); }catch(e){ return false; } };
  window.dueFormOk = dueFormOk;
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
  window.dueCanSet = dueCanSet;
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
