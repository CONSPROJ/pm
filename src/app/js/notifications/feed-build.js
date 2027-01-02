  /* سندی که نزد طرف بیرونی است (کارفرما یا پیمانکار): نام آن طرف؛ در فهرست و سربرگ به‌جای مسئول داخلی می‌آید */
  function admExtHolder(kind, r){
    if(!r || (kind !== 'statement' && kind !== 'contract')) return '';
    const st = String(pick(r,AD.review) || '');
    if(st === 'بررسی کارفرما') return 'کارفرما';
    if(/پیمانکار/.test(st) && !/تأیید پیمانکار/.test(st)){ let p = ''; try{ p = admParty(kind, r); }catch(e){} return String(p || '').trim() || 'پیمانکار'; }
    return '';
  }
  window.admExtHolder = admExtHolder;
  /* سند الان دست کیست و چند روز است آنجا مانده؛ برای «موعد گذشته» در اعلان‌ها */
  function admHeldBy(kind, r){
    if(!r) return null;
    const st = String(pick(r,AD.review) || '');
    const ok = (who, d) => (who && d != null && d >= 0) ? {who, days: d} : null;
    try{
      if(kind === 'design'){
        const sn = dsStageNow(r); if(!sn) return null;
        return ok(sn.st === 'نزد مشاور/کارفرما' ? (String(pick(r,AD.dParty) || '').trim() || 'مشاور/کارفرما') : 'دفتر فنی', sn.days);
      }
      if(kind === 'minute' || kind === 'letter') return null;
      if(st === 'بررسی کارفرما') return ok(aprOf(kind, r, 'c').slice(0, 2).join('، ') || 'کارفرما', rvEmployerDays(r));
      if(st === 'رد داخلی'){
        let f = '', d = null; try{ const ro = rjOpenOf(r); f = (ro && ro.fix) || pick(r, AD_OWNER[kind] || AD_OWNER.statement) || ''; d = ro && ro.days != null ? ro.days : admStageDays(r); }catch(e){}
        return ok(String(f || 'مسئول سند').replace(/^(آقای|خانم|مهندس|دکتر)\s+/, ''), d);
      }
      if(st === 'بررسی داخلی'){
        let w = []; try{ const D = reviewersDoneOf(r); w = (reviewersOf(r) || []).filter(n => !D.has(nameKey(n))); if(!w.length) w = reviewersOf(r) || []; }catch(e){}
        return ok(w.length ? w.map(n => String(n).replace(/^(آقای|خانم|مهندس|دکتر)\s+/, '')).slice(0, 2).join('، ') : 'بررسی داخلی', rvInternalDays(r));
      }
      if(/پیمانکار/.test(st)){ let p = ''; try{ p = admParty(kind, r); }catch(e){} return ok(String(p || '').trim() || 'پیمانکار', admStageDays(r)); }
      if(st === 'تأیید داخلی' || st === 'تایید شده') return ok('دفتر فنی', admStageDays(r));
    }catch(e){}
    return null;
  }
  const ADM_FEED_K = ['statement','contract','design'];
  /* جریان کامل اعلان‌ها */
  function buildFeed(){
    const me = activeUserName();
    const mgr = canAny('alert.all');
    const lseen = feedSeenSet();
    let out = [];

    // ---- ۱) موعد نزدیک یا گذشته و هنوز باز ----
    /* هشدار دقیقِ سند (مرحله، کارفرما، پرداخت) اول؛ فهرست بحرانی فقط چیزی را اضافه می‌کند که آنجا نیست */
    const dueSrc = (notifCache.items || []).concat(notifCritical || []);
    const dueIds = new Set();
    /* ۸۸۵: سندی که هشدار دقیق خودش را دارد (مثلاً «منتظر تأیید داخلی» با کلید id|rv) از فهرست بحرانی دوباره نمی‌آید؛
       پیش‌تر یک صورت وضعیت دو اعلان با دو عنوان می‌گرفت */
    const admHas = new Set(), critSet = new Set(notifCritical || []);
    dueSrc.forEach(x => {
      if(x && critSet.has(x) && x.kind && x.kind !== 'task' && admHas.has(x.kind + ':' + String(x.id))) return;
      // یک مورد می‌تواند بیش از یک هشدار داشته باشد (مثلاً هم تسویه‌نشده
      // هم منتظر بررسی)، پس کلید یکتا از tag می‌آید نه از شناسهٔ خام
      const key = String((x && (x.tag || x.id)) || '');
      /* یکتایی با نوع سند: شمارهٔ هر نوع سند از ۱ شروع می‌شود و بند صورتجلسه با صورت وضعیتِ هم‌شماره یکی گرفته می‌شد و از اعلان‌ها می‌افتاد */
      const dk = String((x && x.kind) || '') + ':' + key;
      if(!x || !x.id || !key || dueIds.has(dk)) return;
      /* «مالِ من» یعنی مسئولش باشم، یا در بررسی داخلی‌اش، یا فعالیت
         به نامم. موارد بقیه فقط برای سطح ۱ و ۲ ساخته می‌شوند و در
         بخش «نیاز به اقدام» نمی‌آیند — فقط در نوار بحرانی. */
      /* سندی که نزد کارفرما یا پیمانکار است کارِ مسئول داخلی نیست (توپ در زمین طرف بیرونی است)؛ فقط برای مدیران بحرانی است */
      let extHeld = x.side === 'employer';
      if(!extHeld && (x.kind === 'statement' || x.kind === 'contract')){ try{ const a0 = (adminAll || []).find(a => a.kind === x.kind && String(pick(a.row,AD.id)) === String((x.row && x.row.__admId) || x.id)); extHeld = !!(a0 && admExtHolder(x.kind, a0.row)); }catch(e){} }
      const mineItem = !extHeld && ((x.who && nameKey(x.who) === nameKey(me))
        || (x.avatars || []).some(n => nameKey(n) === nameKey(me)));
      /* موارد بقیه فقط وقتی وارد فهرست می‌شوند که بحرانی باشند و
         بیننده سطح ۱ یا ۲ باشد. غیر از این ساخته نمی‌شوند، وگرنه
         شمرده می‌شدند ولی هیچ‌جا دیده نمی‌شدند. */
      /* بند صورتجلسهٔ نزدیک موعد هم برای مدیر تصویر پروژه است (زبانهٔ «پروژه»)، نه فقط گذشته از موعد */
      if(!mineItem && !(mgr && (x.level === 'hot' || x.kind === 'minute'))) return;
      /* شناسهٔ اعلان (fid) همان قبلی می‌ماند تا خوانده‌شده‌ها دوباره تازه نشوند؛ فقط در برخورد دو نوع، نوع هم در آن می‌آید */
      const fkey = dueIds.has('@' + key) ? dk : key; dueIds.add(dk); dueIds.add('@' + key);
      if(!critSet.has(x) && x.kind && x.kind !== 'task') admHas.add(x.kind + ':' + String(x.id));
      /* موعد گذشته و سند دست کسی است: «دست کارفرما · N روز» */
      let held = null;
      if(ADM_FEED_K.indexOf(x.kind) !== -1){
        try{ const aid = String((x.row && x.row.__admId) || x.id); const a0 = (adminAll || []).find(a => a.kind === x.kind && String(pick(a.row,AD.id)) === aid); held = a0 && admHeldBy(x.kind, a0.row); }catch(e){}
        try{ if(held && nameKey(held.who) === nameKey(String(me || '').replace(/^(آقای|خانم|مهندس|دکتر)\s+/, ''))) held = Object.assign({}, held, {who: 'شما'}); }catch(e){}
      }
      /* کارِ خودم: هر بامداد دوباره تازه (تا حل نشده یادم بماند).
         بحرانیِ دیگران (نظارتی): یک بار خوانده = خوانده؛ فقط وقتی مرحله‌اش عوض شود دوباره تازه می‌شود. */
      const fid0 = mineItem ? ('due:' + todayShamsi() + ':' + fkey) : ('crit:' + fkey + ':' + normName(String((held ? 'نزد ' + held.who : x.stage) || '')) + (x.kind === 'minute' ? ':' + (x.level === 'hot' ? 'late' : 'near') : ''));
      out.push({
        cat:'due', fid: fid0,
        level: x.level === 'hot' ? 'hot' : 'warm',
        side: x.side || '',                    // 'employer' = بحرانی به حساب کارفرما
        who: x.who || '', avatars: x.avatars || null, title: x.title || 'مورد باز',
        stageDays: held ? held.days : (x.stageDays == null ? null : x.stageDays), stage: held ? 'نزد ' + held.who : (x.stage || ''),
        od: (function(){ const v = [x.od, held && held.days, x.stageDays].find(v => typeof v === 'number' && isFinite(v)); return v == null ? null : v; })(),
        text: x.note || '', time:'', tFa:'',
        // باید همان کلیدی باشد که در fid رفته؛ برای هشدارهایی که tag
        // دارند (مثل بررسی داخلی) این دو یکی نبودند و «خواندم» هیچ‌وقت
        // اثر نمی‌کرد
        seen: lseen.has(fid0),
        goto:{kind: x.kind || '', id: x.id, who: x.who || ''},
        canRemind: mgr && !!x.who && !mineItem,
        mine: mineItem
      });
    });

    /* ابلاغ مشترک: برای هر گیرنده یک فعالیت جدا ساخته می‌شود، پس موعدِ
       گذشته برای هر نفر یک اعلان می‌ساخت. موارد هم‌عنوان و هم‌دلیل از
       نوع فعالیت یک کارت می‌شوند، با عکس و نام همهٔ مسئول‌ها. */
    (function(){
      const TK = ['task','tasks','activity','فعالیت','general',''];
      const groups = new Map(), keep = [];
      out.forEach(x => {
        if(x.cat !== 'due' || TK.indexOf(String((x.goto && x.goto.kind) || '')) === -1){ keep.push(x); return; }
        const k = [normName(x.title || ''), String(x.text || ''), x.level, x.side || ''].join('|');
        if(!groups.has(k)){ groups.set(k, x); keep.push(x); return; }
        const g = groups.get(k);
        if(!g.__members) g.__members = [g];
        g.__members.push(x);
      });
      keep.forEach(g => {
        if(!g.__members) return;
        const ms = g.__members;
        const names = [];
        ms.forEach(m => (m.avatars && m.avatars.length ? m.avatars : [m.who]).forEach(n => { if(n && !names.some(y => nameKey(y) === nameKey(n))) names.push(n); }));
        /* «من» اگر بین مسئول‌ها باشم، کارت به مورد خودم می‌رود */
        const mineM = ms.find(m => m.mine);
        const base = mineM || g;
        g.avatars = names; g.who = names[0] || g.who;
        g.goto = base.goto; g.mine = ms.some(m => m.mine);
        g.fid = (ms.some(m => m.mine) ? 'due:' + todayShamsi() : 'crit') + ':grp:' + ms.map(m => String(m.goto && m.goto.id)).sort().join(',');
        g.seen = ms.every(m => m.seen) || lseen.has(g.fid);
        const others = names.filter(n => nameKey(n) !== nameKey(me));
        g.canRemind = mgr && others.length > 0;
        g.remindWho = others.join('|');
        delete g.__members;
      });
      out = keep;
    })();

    // ---- ۲) تلنگرهایی که به من زده‌اند ----
    const hseDup = new Set();
    (notifCache.nudges || []).forEach(r => {
      if(pick(r,N.kind) === MISS_KIND) return;
      if(isRemindRow(r)){
        if(!remindDue(r)) return;
        const rp = remindParts(r) || {};
        out.push({
          cat:'nudge', fid:'nd:' + pick(r,N.id), nid: pick(r,N.id), level:'warm',
          who: pick(r,N.from) || '', title: 'یادآور' + (rp.time ? ' — ساعت ' + toFa(rp.time) : ''),
          text: pick(r,N.msg) || '', time: pick(r,N.time),
          seen: pick(r,N.state) === 'خوانده‌شده' || lseen.has('nd:' + pick(r,N.id)),
          reply: nameKey(pick(r,N.from)) === nameKey(me) ? '' : (pick(r,N.from) || ''), forMe: true
        });
        return;
      }
      if(isMentionRow(r)){
        const t0 = String(pick(r,N.title) || '').replace(CM_SEP + 'TAG', '');
        const parts = t0.split(CM_SEP);
        const legacy = pick(r,N.kind) !== MENTION_KIND;
        const target = legacy ? pick(r,N.kind) : parts[0];
        const itTitle = legacy ? parts[0] : (parts[1] || '');
        out.push({
          cat:'mention', fid:'nd:' + pick(r,N.id), nid: pick(r,N.id), level:'info', openCm: true, itT: itTitle,
          who: pick(r,N.from) || '', title: 'شما را در نظرات نام برد' + (itTitle ? ' — ' + itTitle : ''),
          text: String(pick(r,N.msg) || '').replace(/^در نظرات شما را تگ کرد:\s*/, ''), time: pick(r,N.time),
          seen: pick(r,N.state) === 'خوانده‌شده' || lseen.has('nd:' + pick(r,N.id)),
          goto:{kind: target || '', id: pick(r,N.itemId) || '', who: ''},
          reply: pick(r,N.from) || '', forMe: true
        });
        return;
      }
      /* اعلان HSE — عنوان روشن (نوع رخداد، محل)، شدت، پیمانکار؛ هر گزارش یک بار */
      if(pick(r,N.kind) === 'ایمنی'){
        const code = String(pick(r,N.itemId) || ''), dk = code + '|' + nameKey(pick(r,N.from));
        if(code && hseDup.has(dk)) return; hseDup.add(dk);
        const L = String(pick(r,N.msg) || '').split('\n'), H = (L[0] || '').split(' · ').map(t => t.trim()).filter(Boolean);
        const SV = {'جزئی':'low', 'متوسط':'mid', 'شدید':'high'}, svT = H.slice(1).find(t => SV[t]) || '';
        let zone = '', ctr = '';
        if(H.length === 4){ zone = H[2] === '—' ? '' : H[2]; ctr = H[3] === '—' ? '' : H[3]; }
        else { const rest = H.slice(1).filter(t => t !== svT && t !== '—');
          try{ ctr = rest.find(t => window.isContractorName && window.isContractorName(t)) || ''; }catch(e){}
          if(!ctr && rest.length > 1) ctr = rest[rest.length - 1];
          zone = rest.find(t => t !== ctr) || ''; }
        out.push({cat:'nudge', fid:'nd:' + pick(r,N.id), nid: pick(r,N.id),
          hse: {typ: H[0] || 'رخداد ایمنی', sev: SV[svT] || '', svT, zone, ctr, code},
          level: SV[svT] === 'high' ? 'hot' : 'warm',
          who: pick(r,N.from) || '', title: (H[0] || 'رخداد ایمنی') + (zone ? ' در ' + zone : ''),
          text: L.slice(1).map(t => t.trim()).filter(Boolean).join(' · '), time: pick(r,N.time),
          seen: pick(r,N.state) === 'خوانده‌شده' || lseen.has('nd:' + pick(r,N.id)),
          goto:{kind:'ایمنی', id: code, who: pick(r,N.to) || ''},
          reply: pick(r,N.from) || '', forMe: true});
        return;
      }
      const pr = cmParts(r);
      const isDone = pick(r,N.kind) === DONE_KIND;
      out.push({
        cat: isDone ? 'done' : 'nudge',
        fid: 'nd:' + pick(r,N.id), nid: pick(r,N.id),
        level: isDone ? 'info' : (ndParse(pick(r,N.msg)).urg === 'فوری' ? 'hot' : 'warm'),
        /* در تلنگرِ تگ، عنوان به‌شکل «عنوان⟂TAG» ذخیره می‌شود. */
        who: pick(r,N.from) || '',
        title: pr.itemTitle || pr.target
               || String(pick(r,N.title) || '').replace(CM_SEP + 'TAG', '').split(CM_SEP)[0]
               || 'تلنگر',
        text: (function(){ const p = ndParse(pick(r,N.msg)); return (p.urg ? p.urg + ' · ' : '') + p.text + (p.dl ? ' · مهلت: ' + p.dl : ''); })(),
        urg: ndParse(pick(r,N.msg)).urg,
        /* واگذاری خودکار بررسی/اصلاح سند: جملهٔ خودش را دارد، نه «یادآوری فرستاد» */
        asg: (function(){ const m = String(pick(r,N.msg) || ''); return /بررسی داخلی این مورد را به شما سپرد/.test(m) ? 'rv' : /برای اصلاح به شما سپرد/.test(m) ? 'fix' : /مسئولیت این مورد را به شما سپرد/.test(m) ? 'own' : /این مورد را برای بررسی داخلی ابلاغ کرد/.test(m) ? 'ntf' : ''; })(),
        time: pick(r,N.time),
        /* پرداخت و … — تاریخ خودِ رویداد (نه روز ثبتش) از متن پیام: «… در ۱۴۰۵/۰۷/۱۱ واریز شد» */
        evDate: isDone ? feedEvDate(pick(r,N.msg)) : '', evLbl: isDone && /پرداخت|واریز|تسویه/.test(String(pick(r,N.title) || '') + String(pick(r,N.msg) || '')) ? 'تاریخ پرداخت' : 'تاریخ رویداد',
        seen: pick(r,N.state) === 'خوانده‌شده' || lseen.has('nd:' + pick(r,N.id)),
        goto:{kind: isDone ? (/^(statement|contract)$/.test(pr.target) ? pr.target : 'task') : (pick(r,N.kind) || ''),
              id: pick(r,N.itemId) || '', who: pick(r,N.to) || ''},
        reply: pick(r,N.from) || '', forMe: true   // تلنگر همیشه به خودِ من زده شده
      });
    });

    /* ---- ۳) نظر، پاسخ و تگ ----
       وقتی کسی در یک نظر شما را تگ می‌کند، دو ردیف در پایگاه‌داده ساخته می‌شود:
       خودِ نظر و یک تلنگر با همان متن. تا حالا هر دو در اعلان‌ها می‌آمدند.
       اینجا اگر تلنگری با همان فرستنده، همان مورد و همان متن آمده باشد،
       ردیفِ نظر حذف می‌شود و فقط تلنگر می‌ماند. */
    const nudgeKeys = new Set();
    out.forEach(x => {
      if(x.cat !== 'nudge' && x.cat !== 'mention') return;
      nudgeKeys.add(nameKey(x.who) + '|' + String(x.goto && x.goto.id || '') + '|' + String(x.text || '').trim());
    });
    (notifCache.comments || []).forEach(r => {
      if(cmIsAuto(r)) return;
      const dupKey = nameKey(pick(r,N.from)) + '|' + String(pick(r,N.itemId) || '')
                   + '|' + String(pick(r,N.msg) || '').trim();
      if(nudgeKeys.has(dupKey)) return;
      const pr = cmParts(r);
      const isTag = String(pick(r,N.title) || '').indexOf(CM_SEP + 'TAG') !== -1;
      out.push({
        cat:'comment', fid: 'cm:' + pick(r,N.id),
        nid: (nameKey(pick(r,N.to)) === nameKey(me)) ? pick(r,N.id) : null,
        level:'info', openCm: true, tag: isTag, cmId: String(pick(r,N.id) || ''), itT: pr.itemTitle || '',
        who: pick(r,N.from) || '',
        title: (isTag ? 'شما را تگ کرد' : (pr.parent ? 'به نظر شما پاسخ داد' : 'نظر تازه'))
               + (pr.itemTitle ? ' — ' + pr.itemTitle : ''),
        text: pick(r,N.msg) || '', time: pick(r,N.time),
        /* ردیف نظر در پایگاه‌داده مشترک است و ستون «خوانده‌شده»اش یکی
           بیشتر نیست. اگر به آن تکیه می‌کردیم، خواندنِ یک نفر برای
           همه خوانده حساب می‌شد. پس ستون سرور فقط وقتی معتبر است که
           نظر مستقیماً به خودِ من مربوط باشد؛ در بقیهٔ موارد نشانِ
           محلی همین دستگاه ملاک است. */
        seen: ((nameKey(pick(r,N.to)) === nameKey(me)
                && pick(r,N.state) === 'خوانده‌شده')
               || lseen.has('cm:' + pick(r,N.id))),
        goto:{kind: pr.target || '', id: pick(r,N.itemId) || '', who: pick(r,N.to) || ''},
        reply: pick(r,N.from) || '', forMe: !!r.__forMe
      });
    });

    // ---- ۴) نقص گزارش ----
    const siteOn = (() => { try{ return !window.pjSiteOn || window.pjSiteOn(); }catch(e){ return true; } })();
    const isRequired = n => siteOn && REQUIRED_REPORTERS.some(x => nameKey(x) === nameKey(n)) && (() => { try{ return !window.__pjPeopleOk || window.__pjPeopleOk(n); }catch(e){ return true; } })();
    let missRows = ((typeof nudgeCache !== 'undefined' ? nudgeCache.rows : []) || [])
      .filter(r => pick(r,N.kind) === MISS_KIND
        && !(typeof missResolved !== 'undefined'
             && missResolved.has(String(pick(r,N.title) || ''))));
    /* فقط گزارش‌های سه روز اخیر. نقص گزارشِ قدیمی‌تر دیگر قابل اقدام
       نیست و نه در زنگوله می‌آید نه در کارت‌های فعالیت. */
    missRows = missRows.filter(r => {
      const d0 = String(pick(r,N.title) || '').split(' — ')[1] || '';
      const ago = daysSince(d0);
      return ago != null && ago >= 0 && ago <= MISS_BACK_DAYS();
    });
    /* چه کسی نقص گزارش دیگران را می‌بیند: سطح‌های مجاز (پیش‌فرض ۱ و ۲)
       و هر کسی با سمت مدیریت پروژه یا سرپرست کارگاه — حتی اگر سطحش در
       پنل چیز دیگری ثبت شده باشد. */
    const missMgr = (() => {
      /* اجازهٔ «دیدن نقص گزارش دیگران» (با سطح، سمت یا استثنای فردی) */
      try{ return can('notif.missing'); }catch(e){ return mgr; }
    })();

    /* یک اعلانِ «گزارش نفرستاده» برای خودِ شخص و برای هر مدیر یک ردیف جدا
       دارد. اینجا بر اساس عنوان (تاریخ + نام) یکتا می‌شود تا تکرار نشود. */
    const missSeenTitles = new Set();
    missRows.forEach(r => {
      const title0 = String(pick(r,N.title) || '');
      const parts = title0.split(' — ');
      const subject = (parts[2] || '').trim();        // نامِ کسی که گزارش نداده
      // فقط سه نفرِ موظف؛ ردیف‌های قدیمیِ بقیه نادیده گرفته می‌شوند
      if(!subject || !isRequired(subject)) return;
      const to = pick(r,N.to) || '';
      const mineMiss = nameKey(subject) === nameKey(me);
      if(!mineMiss && !missMgr) return;
      // کلید یکتا: روز + نام. دو ردیف با نگارش متفاوتِ عنوان هم یکی می‌شوند.
      const uk = dayKey(parts[1] || '') + '|' + nameKey(subject);
      // اگر بعداً گزارش داده، اعلان اصلاً نمایش داده نمی‌شود
      if(typeof reportedSet !== 'undefined' && reportedSet.has(uk)) return;
      if(missSeenTitles.has(uk)) return;
      missSeenTitles.add(uk);
      out.push({
        cat:'missing', fid: 'ms:' + uk, nid: mineMiss ? pick(r,N.id) : null,
        rowId: pick(r,N.id), forMe: mineMiss,
        level:'hot', who: subject || to,
        title: mineMiss ? 'گزارش شما ثبت نشده'
                        : ('نقص گزارش — ' + (subject || to)),
        text: (parts[1] ? 'تاریخ ' + parts[1] : '') + (pick(r,N.msg) ? ' — ' + pick(r,N.msg) : ''),
        time: pick(r,N.time),
        seen: lseen.has('ms:' + uk)
              || (mineMiss && pick(r,N.state) === 'خوانده‌شده'),
        /* زدن اعلان «گزارش ثبت نشده»: خود شخص به فرم گزارش همان روز، مدیر به گزارش روزانهٔ همان روز */
        goto:{kind: 'daily', id: parts[1] || '', who: subject || to},
        canRemind: missMgr && !mineMiss,
        remindWho: subject || to, remindDate: parts[1] || '',
        mine: mineMiss
      });
    });

    // تازه‌ها بالا، بعد بر اساس زمان
    const gone = feedClearedSet();
    /* سپردن بررسی یا اصلاح یک سند تا وقتی کار سر جایش است می‌ماند (ndStale خودش بعد از انجام برش می‌دارد)؛
       تلنگر نخوانده تا یک هفته؛ بقیه همان امروز و دیروز */
    const ndKeep = x => x.cat === 'nudge' && !!x.asg;
    out = out.filter(x =>
      (x.cat !== 'nudge' && x.cat !== 'comment' && x.cat !== 'mention') || ndKeep(x)
      || (!x.seen && x.cat !== 'comment' ? !feedTooOld(x.time, 7) : !feedTooOld(x.time)));
    /* ترتیب: نخوانده‌ها بالا، بعد شدت (بحرانی پیش از هشدار پیش از خبر)،
       و در آخر تازه‌ترین. مورد بحرانیِ خوانده‌شده نباید بالای یک تلنگر
       نخوانده بنشیند، برای همین «خوانده‌نشده» اول می‌آید. */
    const rank = l => (l === 'hot' ? 0 : (l === 'warm' ? 1 : 2));
    /* فضای تیم: کار و بازبینی که هم‌تیمی‌ها به من سپرده‌اند، از همهٔ پروژه‌ها */
    try{ (window.orgFeedItems ? window.orgFeedItems(lseen) : []).forEach(x => out.push(x)); }catch(e){}
    // دستهٔ نمایشی: هر مورد بحرانیِ غیرِ «نقص گزارش» به دستهٔ بحرانی می‌رود
    out.forEach(x => {
      /* بحرانیِ خودم در «نیاز به اقدام من» می‌ماند (با نشان بحرانی)؛ فقط موارد دیگران «بحرانی‌های پروژه» است */
      x.dcat = (((x.level === 'hot') || (x.cat === 'due' && !x.mine && x.goto && x.goto.kind === 'minute')) && x.cat !== 'missing' && x.cat !== 'done' && !(x.cat === 'due' && x.mine) && x.cat !== 'nudge' && x.cat !== 'mention' && x.cat !== 'comment')
        ? 'critical' : x.cat;
    });
    return out.filter(x => !gone.has(String(x.fid))).sort((a,b) => {
      if(a.seen !== b.seen) return a.seen ? 1 : -1;
      if(rank(a.level) !== rank(b.level)) return rank(a.level) - rank(b.level);
      return String(b.time || '').localeCompare(String(a.time || ''));
    });
  }

