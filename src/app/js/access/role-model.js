  /* ====== حالت «سمت‌محور» ======
     در این حالت برای کسی که سمتش در کاتالوگ چارت است، اجازه‌ها فقط از سمت (و زیرمجموعه و استثنای فردی) می‌آید؛
     سطح فقط پایهٔ مشترک (دیدن فعالیت‌ها و گزارش‌های روزانه/هفتگی، یادآور، اصلاح کار خود) و اعلان‌ها را می‌دهد.
     روش رایج سامانه‌های بزرگ؛ با قانون accMode=pos در «قوانین سامانه» روشن می‌شود. */
  const CO_OK = /^(tab\.admin|tab\.tasks|write\.adm|doc\.(statement|contract|letter|minute|design|design\.all)|remind\.use|write\.editOwn|task\.add|ds\.submit|doc\.mk|ptl\.self)$/;
  const PERM_BASE = new Set(['tab.tasks', 'tab.view', 'rep.time', 'rep.week', 'remind.use', 'write.editOwn']);
  const permPosMode = () => { try{ return window.pmRule && pmRule('accMode', '') === 'pos'; }catch(e){ return false; } };
  const permIsBase = k => PERM_BASE.has(k) || (function(){ const c = PERM_CAPS.find(x => x.k === k); return !!(c && c.g === 'اعلان‌ها'); })();
  function permHasCatPos(name){ try{ const rl = String(roleOf(name) || ''); return !!rl && ogPositions().some(x => x.n && rl.indexOf(x.n) !== -1); }catch(e){ return false; } }
  /* آیا در حالت سمت‌محور، سطحِ این نفر برای اجازهٔ k نادیده گرفته می‌شود؟ */
  const permLvBlocked = (name, k) => permPosMode() && !permIsBase(k) && permHasCatPos(name);
  function can(k, lvl){
    /* کاربر صفر (ادمین اصلی سامانه): به همه‌چیز در همهٔ پروژه‌ها دسترسی دارد — هیچ خاموشی، نقش یا محدودیتی جلویش را نمی‌گیرد */
    /* بخشی که در این پروژه (یا مرحلهٔ پروژه) خاموش است برای همه بسته است، حتی ادمین اصلی؛ با روشن کردن بخش برمی‌گردد */
    if(PJ_OFF && PJ_OFF.has(k)) return false;
    if(lvl == null){ try{ if(isRootUser()) return true; }catch(e){} }
    /* کاربر شرکتی (طراح/مشاور/پیمانکار بیرونی): فقط کارهای سند و کارتابل خودش؛ گزارش‌ها، مالی کل، اعلان‌های دیگران و مدیریت بسته است */
    if(lvl == null){ let co = ''; try{ co = window.coScopeMe ? window.coScopeMe() : ''; }catch(e){}
      if(co && window.coSpaceCur && window.coSpaceCur()) return window.coSpaceCapOk(k);
      /* مدل «نقش × بخش» (پس از فعال‌سازی ادمین) */
      if(accOn()){ let v1 = 3; try{ v1 = rawLevel(); }catch(e){} if(v1 === 1) return true; let me = ''; try{ me = activeUserName(); }catch(e){} return !!me && accCan(me, k); }
      /* عضو تیم بیرونی: مثل سامانه‌های بزرگ (الگوی دسترسی شرکت + استثنای فردی)، فقط قواعد نوع تیمش ملاک است و سمتش فقط عنوان است؛
         استثنای فردی که مدیر برای همین شخص گذاشته بر الگو مقدم است */
      if(co){ let me = ''; try{ me = activeUserName(); }catch(e){} return permCo(me, co, k); } }
    if(lvl != null) return permDecide('', lvl, k);
    { let me0 = ''; try{ me0 = activeUserName(); }catch(e){} if(me0 && accTeamCapOk(me0, k)) return true; }
    let v = 3; try{ v = rawLevel(); }catch(e){}
    let me = ''; if(v !== 1){ try{ me = activeUserName(); }catch(e){} }
    return permDecide(me, v, k);
  }
  /* =====================================================================
     دسترسی نسخهٔ ۲ — «نقش × بخش» (مانند سامانه‌های بزرگ مدیریت پروژه)
     ---------------------------------------------------------------------
     • هر عضو پروژه یک «نقش» دارد. نقش برای هر «بخش» یکی از چهار درجه است:
         ۰ ندارد · ۱ مشاهده · ۲ ثبت (ساختن و اصلاح کار خود) · ۳ مدیریت (تأیید، ویرایش همه، تنظیم)
     • نقش هر نفر: انتخاب صریح برای همان نفر ← نقشِ سمتش در چارت ← نوع تیم بیرونی ← الگوی پایهٔ سمت.
     • استثنای فردی فقط در همین چهار درجه و برای یک بخش.
     • دامنه: نقش‌های «تیمی» (پیمانکار، مشاور/طراح) فقط بخش‌هایی را می‌گیرند که داده‌شان به تفکیک تیم
       فیلتر می‌شود (ACC_SCOPED)؛ اسنادشان هم مثل قبل با coRowOk محدود به تیم خودشان است.
     • ۱۴۸ کلید قدیمی (can('...')) بی‌تغییر می‌مانند؛ هر کلید به (بخش، حداقل درجه) نگاشت شده است.
     • تا ادمین «فعال‌سازی» نزند (قاعدهٔ accModel=v2)، موتور قبلی کار می‌کند؛ برگشت با یک کلید.
     ===================================================================== */
  const ACC_MODULES = [
    ['tasks',  'فعالیت‌ها و برنامه',       'فعالیت‌ها، کارتابل، موانع، زمان‌بندی و پیشرفت'],
    ['site',   'اجرا و کارگاه',            'گزارش روزانهٔ کارگاه، کار پیمانکاران و گزارش‌های زمانی'],
    ['crew',   'نیروی کار و حضور',          'کارگران، حضور پرسنل، مرخصی و جریمه'],
    ['docs',   'دفتر فنی و مکاتبات',        'نامه، صورتجلسه، بایگانی و گردش اسناد'],
    ['design', 'طراحی و ارسال مدارک',       'نقشه‌ها، ترانسمیتال، تأیید مصالح و RFI'],
    ['fin',    'قرارداد و صورت وضعیت',       'قرارداد، الحاقیه، صورت وضعیت، پرداخت و تغییرات'],
    ['cost',   'بودجه و هزینه',              'بودجه، کدهای هزینه، جریان نقدی و آمار مالی'],
    ['qc',     'کنترل کیفیت (QC)',            'درخواست بازرسی، ITP، NCR و چک‌لیست'],
    ['hse',    'ایمنی و بهداشت (HSE)',        'گزارش HSE، حادثه و مجوز کار'],
    ['wh',     'انبار، خرید و مصالح',        'درخواست خرید، انبار، ورود و مصرف مصالح'],
    ['mc',     'ماشین‌آلات',                  'دستگاه‌ها، کارکرد، خرابی و نگهداری'],
    ['qt',     'متره، برآورد و تغییرات',      'متره، برآورد، کارکرد، دستور تغییر و ادعا'],
    ['sp',     'فضاها، فروش و تحویل',        'طبقات، واحدها، پیشرفت فضا، فروش و تحویل'],
    ['pc',     'کنترل پروژه و گزارش‌ها',     'داشبوردها، گزارش‌های مدیریتی، ریسک و تأخیر'],
    ['team',   'تیم و ارتباطات',              'چارت، اطلاعات تماس، پیام گروهی و پیشنهادها'],
    ['admin',  'مدیریت پروژه',                'مشخصات پروژه، کاربران، اکسل و پایگاه داده']
  ];
  const ACC_M = ACC_MODULES.map(x => x[0]);
  const ACC_LV_T = ['ندارد', 'مشاهده', 'ثبت', 'مدیریت'];
  const ACC_CAP = {
    'rep.intro': 'base', 'remind.use': 'base', 'chat.group': 'base', 'att.self': 'base', 'att.qr': 'base', 'ptl.self': 'base', 'write.editOwn': 'base',
    'tab.tasks': 'tasks:1', 'task.export': 'tasks:1', 'task.add': 'tasks:2', 'task.edit': 'tasks:3', 'task.general': 'tasks:3', 'task.approve': 'tasks:3',
    'task.seeMgr': 'tasks:3', 'task.watchAll': 'tasks:3', 'task.blockAdmin': 'tasks:3', 'task.bulk': 'tasks:3', 'review.tickAny': 'tasks:3', 'team.progress': 'tasks:3',
    'team.all': 'tasks:3', 'deck.all': 'tasks:3', 'deck.editAny': 'tasks:3', 'deck.allFirst': 'tasks:3', 'sch.import': 'tasks:3', 'fc.edit': 'tasks:3',
    'notif.task': 'tasks:3', 'notif.taskDone': 'tasks:3', 'gen.edit': 'tasks:3',
    'tab.write': 'site:2', 'write.daily': 'site:2', 'rep.time': 'site:1', 'rep.week': 'site:1', 'rep.month': 'site:1', 'rep.editAny': 'site:3', 'notif.missing': 'site:3', 'rpt.config': 'site:3',
    'rep.crew': 'crew:1', 'rep.hr': 'crew:1', 'att.view': 'crew:1', 'write.crew': 'crew:2', 'crew.boss': 'crew:3', 'crew.manage': 'crew:3', 'crew.editAny': 'crew:3', 'crew.instant': 'crew:3',
    'fine.approve': 'crew:3', 'notif.fine': 'crew:3', 'att.rec': 'crew:3', 'att.ppl': 'crew:3', 'att.edit': 'crew:3', 'leave.approve': 'crew:3',
    'tab.admin': 'docs:1', 'doc.letter': 'docs:1', 'doc.minute': 'docs:1', 'write.adm': 'docs:2', 'write.own': 'docs:2', 'doc.mk': 'docs:2',
    'adm.editAny': 'docs:3', 'adm.upload': 'docs:3', 'adm.bulk': 'docs:3', 'adm.path': 'docs:3', 'due.set': 'docs:3', 'ltr.tpl': 'docs:3', 'inbox.review': 'docs:3', 'ib.review': 'docs:3', 'notif.ib': 'docs:3', 'notif.ibres': 'docs:3',
    'doc.design': 'design:1', 'doc.design.all': 'design:2', 'ds.desk': 'design:2', 'reg.trn': 'design:2', 'reg.smt': 'design:2', 'reg.rfi': 'design:2',
    'reg.rfi.ok': 'design:3', 'notif.ds': 'design:3', 'notif.tr': 'design:3',
    'doc.contract': 'fin:1', 'doc.statement': 'fin:1', 'rep.adm': 'pc:2', 'co.approve': 'fin:3', 'notif.pay': 'fin:3', 'co.view': 'qt:1', 'co.write': 'qt:2',
    'rep.cf': 'cost:1', 'home.fin': 'cost:1', 'bud.manage': 'cost:3', 'reg.cc': 'cost:3',
    'rep.qc': 'qc:1', 'qc.request': 'qc:2', 'reg.itp': 'qc:2', 'qc.inspect': 'qc:3', 'qc.manage': 'qc:3', 'reg.qc.ok': 'qc:3', 'notif.qc': 'qc:3',
    'write.hse': 'hse:2', 'reg.ptw': 'hse:2', 'hse.notify': 'hse:3', 'reg.ptw.ok': 'hse:3',
    'rep.prc': 'wh:1', 'rep.wh': 'wh:1', 'write.prc': 'wh:2', 'wh.request': 'wh:2', 'reg.mrc': 'wh:2', 'reg.rcn': 'wh:2',
    'wh.approve': 'wh:3', 'wh.manage': 'wh:3', 'notif.wh': 'wh:3', 'proc.notify': 'wh:3',
    'rep.mc': 'mc:1', 'mc.log': 'mc:2', 'reg.mnt': 'mc:2', 'mc.manage': 'mc:3',
    'qt.view': 'qt:1', 'qt.edit': 'qt:2',
    'sp.view': 'sp:1', 'sp.prog': 'sp:2', 'reg.hov': 'sp:2', 'sp.edit': 'sp:3', 'sp.sale': 'sp:3',
    'tab.view': 'pc:1', 'rep.show': 'pc:1', 'ui.stats': 'pc:2', 'rep.pc': 'pc:2', 'home.dash': 'pc:2', 'home.tasks': 'pc:2', 'home.docs': 'pc:2', 'home.site': 'pc:1',
    'reg.rsk': 'pc:2', 'reg.dly': 'pc:2', 'home.mgr': 'pc:3', 'mgr.critical': 'pc:3', 'alert.all': 'pc:3', 'deck.manager': 'pc:3', 'reg.dly.ok': 'pc:3', 'reg.vnd': 'pc:3',
    'org.team': 'team:2', 'ctr.callmgmt': 'team:2', 'remind.others': 'team:2', 'org.edit': 'team:3', 'ctr.contact': 'team:3', 'sug.decide': 'team:3',
    'msg.broadcast': 'team:3', 'nudge.presets': 'team:3', 'comment.delAny': 'team:3', 'ptl.view': 'team:3',
    'reg.pf': 'admin:1', 'pj.edit': 'admin:2', 'pj.new': 'admin:3', 'users.manage': 'admin:3', 'db.edit': 'admin:3', 'xl.io': 'admin:3'
  };
  /* بخش‌هایی که داده‌شان برای نقش‌های تیمی (پیمانکار، مشاور) به تفکیک تیم فیلتر می‌شود */
  const ACC_SCOPED = new Set(['tasks', 'docs', 'design', 'fin', 'team']);
  const accLvRow = s => { const o = {}; String(s).split('').forEach((c, i) => { if(ACC_M[i]) o[ACC_M[i]] = +c || 0; }); return o; };
  /*                               tasks site crew docs design fin cost qc hse wh mc qt sp pc team admin */
  const ACC_ROLE_DEF = {
    pm:     {t: 'مدیر پروژه',          side: 'pm',   co: 0, d: 'همهٔ بخش‌ها در حد مدیریت؛ مشخصات پروژه',              lv: accLvRow('3333333333333332')},
    unit:   {t: 'مسئول واحد',          side: 'pm',   co: 0, d: 'سرپرستی واحد خود: تأیید و پیگیری کارها و اسناد',       lv: accLvRow('3323310332222220')},
    expert: {t: 'کارشناس',             side: 'pm',   co: 0, d: 'ثبت و پیگیری کارها، گزارش و اسناد؛ بدون مالی',        lv: accLvRow('2222200222222210')},
    super:  {t: 'سرپرست کارگاه',       side: 'pm',   co: 0, d: 'گزارش روزانه، نیروی کار، ایمنی و کیفیت کارگاه',      lv: accLvRow('2231100222201110')},
    viewer: {t: 'فقط مشاهده',          side: 'pm',   co: 0, d: 'دیدن بدون ثبت و ویرایش',                              lv: accLvRow('1111100111111110')},
    emp:    {t: 'کارفرما',             side: 'emp',  co: 0, d: 'پیشرفت، گزارش‌ها، مکاتبات و صورت وضعیت‌های خودش',     lv: accLvRow('1100211110000121')},
    own:    {t: 'مالک / سرمایه‌گذار',  side: 'own',  co: 0, d: 'داشبورد پیشرفت، فروش و تحویل واحد',                   lv: accLvRow('0000010000000120')},
    cons:   {t: 'مشاور / طراح',        side: 'cons', co: 1, d: 'ارسال و بررسی مدارک طراحی، RFI و مکاتبات تیم خودش',    lv: accLvRow('1002300000000010')},
    ctr:    {t: 'پیمانکار',            side: 'ctr',  co: 1, d: 'کارهای سپرده‌شده، مکاتبات، قرارداد و صورت وضعیت خودش', lv: accLvRow('2002120000000010')}
  };
  const ACC_TIER_ROLE = {2: 'pm', 7: 'unit', 3: 'expert', 5: 'super', 4: 'viewer', 8: 'ctr', 9: 'own'};
  const ACC_K_ROLE = 'دسترسی: نقش', ACC_K_POS = 'دسترسی: سمت', ACC_K_USR = 'دسترسی: فرد', ACC_K_LOG = 'دسترسی: سابقه', ACC_K_SEC = 'دسترسی: بخش';
  const acc = {roles: new Map(), pos: new Map(), usr: new Map(), sec: new Map(), log: [], ver: 0, memo: new Map()};
  /* رکوردهای «کلید¦JSON» یک نوع از lists */
  function accRecs(lists, kind){ const m = new Map(); ((lists && lists[kind]) || []).forEach(v => { v = String(v); const i = v.indexOf('¦'); if(i < 1) return; try{ m.set(v.slice(0, i), JSON.parse(v.slice(i + 1))); }catch(e){} }); return m; }
  function accLoad(lists){ if(!lists) return; acc.roles = accRecs(lists, ACC_K_ROLE); acc.pos = accRecs(lists, ACC_K_POS); acc.usr = accRecs(lists, ACC_K_USR); acc.sec = accRecs(lists, ACC_K_SEC); acc.log = Array.from(accRecs(lists, ACC_K_LOG).values()); acc.ver++; acc.memo.clear(); }
  const accOn = () => { if(accForceOff) return false; try{ return !!window.pmRule && window.pmRule('accModel', '') === 'v2'; }catch(e){ return false; } };
  /* نقش‌ها: پیش‌فرض‌ها (قابل تغییر) + نقش‌های ساخته‌شده؛ نقش حذف‌شده {del:1} */
  function accRoles(){ const out = []; Object.keys(ACC_ROLE_DEF).forEach(k => { const s = acc.roles.get(k); if(s && s.del) return; out.push(Object.assign({k, def: 1}, ACC_ROLE_DEF[k], s || {}, {lv: Object.assign({}, ACC_ROLE_DEF[k].lv, (s && s.lv) || {})})); });
    acc.roles.forEach((s, k) => { if(ACC_ROLE_DEF[k] || s.del) return; out.push(Object.assign({k, side: 'pm', co: 0, lv: {}}, s)); }); return out; }
  function accRole(k){ return accRoles().find(r => r.k === k) || null; }
  /* نقش پیش‌فرض یک سمت (بی‌انتخاب ادمین): از الگوی پایهٔ سمت و طرفش */
  function accPosDefault(pos){ let t = 3; try{ t = posTierOf(pos) || 3; }catch(e){}
    if(t === 6){ let sd = ''; try{ const P = ogPos(pos); sd = (P && P.side) || ''; }catch(e){} return /emp/.test(sd) ? 'emp' : 'cons'; }
    return ACC_TIER_ROLE[t] || 'expert'; }
  const accPosRole = pos => { const x = acc.pos.get(String(pos || '').trim()); return (x && x.r && accRole(x.r)) ? x.r : accPosDefault(pos); };
  const accCoRole = t => ({ctr: 'ctr', own: 'own', emp: 'emp', cons: 'cons'})[t] || 'cons';
  /* پروفایل مؤثر هر نفر (با حافظهٔ موقت تا تغییر بعدی داده‌ها) */
  function accProfile(name){
    const nk = nameKey(name), hit = acc.memo.get(nk), now = Date.now(); if(hit && hit.v === acc.ver && now - hit.t < 3000) return hit.p;
    const u = acc.usr.get(nk) || {}; let co = ''; try{ co = window.extPartyOf ? window.extPartyOf(name) : ''; }catch(e){}
    let rl = ''; try{ rl = String(roleOf(name) || '').trim(); }catch(e){}
    let st = 0; try{ st = lvStored(name); }catch(e){}
    let rk = '', src = '';
    if(u.r && accRole(u.r)){ rk = u.r; src = 'user'; }
    else if(st === 4){ rk = 'viewer'; src = 'view'; }
    else if(co){ let t = 'cons'; try{ t = coTypeOf(co); }catch(e){} rk = (rl && acc.pos.has(rl) && accRole(acc.pos.get(rl).r)) ? acc.pos.get(rl).r : accCoRole(t); src = 'co'; }
    else if(rl){ rk = accPosRole(rl); src = acc.pos.has(rl) ? 'pos' : 'tier'; }
    else { rk = 'expert'; src = 'none'; }
    const R = accRole(rk) || accRole('expert') || {lv: {}}; const lv = {}, from = {};
    ACC_M.forEach(m => { let x = +(R.lv[m] || 0); if((R.co || co) && !ACC_SCOPED.has(m) && R.side !== 'emp' && R.side !== 'own') x = 0; from[m] = 'role';
      const td = accTeamDeg(name, m); if(td >= 0){ x = td; from[m] = 'team'; }
      if(u.ov && u.ov[m] != null){ x = +u.ov[m]; from[m] = 'ov'; } lv[m] = Math.max(0, Math.min(3, x)); });
    let exp = false; try{ exp = !!(u.exp && typeof todayShamsi === 'function' && normDate(u.exp) && normDate(u.exp) < normDate(todayShamsi())); }catch(e){}
    const p = {role: rk, R, src, co, lv, from, exp, pos: rl};
    acc.memo.set(nk, {v: acc.ver, t: now, p}); return p;
  }
  /* تصمیم نهایی برای یک کلید قدیمی */
  function accTrace(name, k){
    const P = accProfile(name); if(P.exp) return {on: false, by: 'exp', P};
    /* ویژگی جداگانه برای همین نفر (دادن یا گرفتن یک اجازه) بر نقش و بخش مقدم است */
    const fo = permUserOf(name, k); if(fo != null) return {on: !!fo, by: 'feat', P};
    const c = ACC_CAP[k]; if(!c) return {on: false, by: 'unk'};
    if(c === 'base') return {on: true, by: 'base', P};
    const [m, n] = c.split(':'); return {on: P.lv[m] >= +n, by: P.from[m], m, need: +n, has: P.lv[m], P};
  }
  const accCan = (name, k) => accTrace(name, k).on;
  /* ---- تیم هر بخش ----
     هر بخش سمت‌های خودش را دارد (مثلاً اجرا: مدیر اجرا، سرپرست کارگاه، سرپرست طبقات، کارشناس اجرا) و هر سمت
     به یکی از چهار سطح اختیار وصل است. رکورد «بخش¦{s:[{id,t,k,p:[نام‌ها]}]}» در همین پروژه.
     سمت در بخش بر نقش مقدم است و استثنای فردی بر هر دو. سطح «مدیریت بخش» افزون بر اجازه‌ها، تیم و سمت‌های
     همان بخش را می‌چیند. در مدل قبلی دسترسی، سمت بخش فقط اجازه اضافه می‌کند. */
  const ACC_TIERS = [
    ['mgr',  'مدیریت بخش',      3, 'هدایت بخش، چیدن تیم و سمت‌ها، تأیید نهایی و تنظیمات'],
    ['lead', 'تأیید و سرپرستی', 3, 'بررسی و تأیید، پیگیری موعدها، ویرایش ثبت‌های همه'],
    ['exp',  'ثبت',             2, 'ثبت و اصلاح کار خود؛ دیدن همهٔ موارد بخش'],
    ['view', 'مشاهده',          1, 'فقط دیدن؛ بدون ثبت و ویرایش']];
  const ACC_TIER_LV = {mgr: 3, lead: 3, exp: 2, view: 1};
  const accTierT = k => (ACC_TIERS.find(x => x[0] === k) || [])[1] || '';
  const ACC_POS_DEF = {
    tasks:  [['مدیر برنامه‌ریزی', 'mgr'], ['کارشناس برنامه‌ریزی و کنترل', 'exp']],
    site:   [['مدیر اجرا', 'mgr'], ['سرپرست کارگاه', 'lead'], ['سرپرست اجرا', 'lead'], ['سرپرست طبقات', 'exp'], ['کارشناس اجرا', 'exp']],
    crew:   [['مدیر منابع انسانی', 'mgr'], ['سرپرست نیروی کار', 'lead'], ['کارشناس منابع انسانی', 'exp'], ['مسئول حضور و غیاب', 'exp']],
    docs:   [['مدیر دفتر فنی', 'mgr'], ['سرپرست دفتر فنی', 'lead'], ['کارشناس دفتر فنی', 'exp'], ['مسئول دبیرخانه و بایگانی', 'exp']],
    design: [['مدیر مهندسی و طراحی', 'mgr'], ['کنترل مدارک (DCC)', 'lead'], ['کارشناس طراحی', 'exp']],
    fin:    [['مدیر قراردادها', 'mgr'], ['کارشناس ارشد قرارداد', 'lead'], ['کارشناس صورت وضعیت', 'exp']],
    cost:   [['مدیر مالی', 'mgr'], ['حسابدار پروژه', 'lead'], ['کارشناس هزینه', 'exp']],
    qc:     [['مدیر کنترل کیفیت', 'mgr'], ['سرپرست QC', 'lead'], ['بازرس کیفیت', 'exp']],
    hse:    [['مدیر HSE', 'mgr'], ['افسر ایمنی', 'lead'], ['کارشناس HSE', 'exp']],
    wh:     [['مدیر تدارکات', 'mgr'], ['مسئول خرید', 'lead'], ['انباردار', 'exp'], ['کارشناس خرید', 'exp']],
    mc:     [['مدیر ماشین‌آلات', 'mgr'], ['سرپرست تعمیرات و نگهداری', 'lead'], ['متصدی کارکرد ماشین‌آلات', 'exp']],
    qt:     [['مدیر متره و برآورد', 'mgr'], ['کارشناس ارشد متره', 'lead'], ['کارشناس متره و برآورد', 'exp']],
    sp:     [['مدیر فروش و تحویل', 'mgr'], ['کارشناس تحویل واحد', 'exp'], ['کارشناس فروش', 'exp']],
    pc:     [['مدیر کنترل پروژه', 'mgr'], ['کارشناس کنترل پروژه', 'exp']],
    team:   [['مدیر اداری', 'mgr'], ['کارشناس اداری و ارتباطات', 'exp']],
    admin:  [['مدیر پروژه', 'mgr'], ['قائم‌مقام مدیر پروژه', 'lead']]
  };
  /* هر بخش برای هر طرف پروژه (همان طرف‌های چارت سازمانی) تیم و سمت‌های جدا دارد.
     کلید: «site» برای تیم اصلی (مدیریت پیمان)، «site@emp» برای همان بخش در کارفرما و … */
  const ACC_ORGS0 = [['pm', 'تیم مدیریت پیمان'], ['emp', 'کارفرما'], ['own', 'مالک و سرمایه‌گذار'], ['cons', 'مشاور و ناظر'], ['ctr', 'پیمانکاران']];
  const accOrgs = () => { const L = window.OG_SIDES_T; return Array.isArray(L) && L.length ? L.filter(x => ACC_ORGS0.some(y => y[0] === x[0])) : ACC_ORGS0; };
  const accOrgT = o => (accOrgs().find(x => x[0] === o) || ACC_ORGS0.find(x => x[0] === o) || [])[1] || o;
  const accSkM = sk => String(sk || '').split('@')[0], accSkO = sk => String(sk || '').split('@')[1] || 'pm';
  const accSk = (m, o) => !o || o === 'pm' ? m : m + '@' + o;
  const ACC_POS_SIDE = {
    emp:  [['نمایندهٔ کارفرما', 'mgr'], ['کارشناس کارفرما', 'exp']],
    own:  [['نمایندهٔ مالک', 'mgr'], ['کارشناس مالک', 'exp']],
    cons: [['ناظر ارشد', 'mgr'], ['ناظر مقیم', 'lead'], ['کارشناس نظارت', 'exp']],
    ctr:  [['مدیر پیمانکار', 'mgr'], ['سرپرست پیمانکار', 'lead'], ['کارشناس پیمانکار', 'exp']]};
  const accPosDef = sk => { const o = accSkO(sk), m = accSkM(sk);
    return ((o !== 'pm' && ACC_POS_SIDE[o]) || ACC_POS_DEF[m] || [['مدیر بخش', 'mgr'], ['کارشناس', 'exp']]).concat([['مشاهده‌گر', 'view']]).map(([t, k], i) => ({id: 'd' + i, t, k, p: []})); };
  /* طرف هر نفر: از اتصالش به یک تیم بیرونی؛ بقیه تیم مدیریت پیمان */
  const accSideOf = n => { try{ const co = window.extPartyOf ? window.extPartyOf(n) : ''; return co ? (window.coTypeOf ? window.coTypeOf(co) : 'cons') : 'pm'; }catch(e){ return 'pm'; } };
  /* تیم‌هایی که یک بخش در طرف‌های دیگر دارد (فقط آن‌هایی که ثبت شده‌اند) */
  const accSkAll = m => [m].concat(Array.from((acc.sec && acc.sec.keys()) || []).filter(k => k.indexOf(m + '@') === 0));
  /* سمت‌های یک بخش (قالب قدیمی {mgr,lead,exp,view} هم خوانده می‌شود) */
  function accTeam(m){
    const x = acc.sec && acc.sec.get(m);
    if(x && Array.isArray(x.s)) return x.s.filter(o => o && o.t && ACC_TIER_LV[o.k]).map(o => ({id: String(o.id || ''), t: String(o.t), k: o.k, p: Array.isArray(o.p) ? o.p.filter(Boolean).map(String) : []}));
    const D = accPosDef(m);
    if(x && typeof x === 'object'){ ['mgr', 'lead', 'exp', 'view'].forEach(k => { const L = Array.isArray(x[k]) ? x[k] : []; if(!L.length) return; const d = D.find(o => o.k === k); if(d) d.p = L.map(String); }); }
    return D;
  }
  function accPosIn(name, sk){ const nk = nameKey(name || ''); if(!nk) return null; try{ return accTeam(sk).find(o => o.p.some(n => nameKey(n) === nk)) || null; }catch(e){ return null; } }
  /* با نام بخش ساده، سمت نفر در هر طرفی که باشد (تیم اصلی اول)؛ با «بخش@طرف» فقط همان */
  function accPosOf(name, m){ if(String(m).indexOf('@') !== -1) return accPosIn(name, m); for(const sk of accSkAll(m)){ const o = accPosIn(name, sk); if(o) return Object.assign({sk}, o); } return null; }
  function accTeamDeg(name, m){ const o = accPosOf(name, m); return o ? ACC_TIER_LV[o.k] : -1; }
  function accTeamCapOk(name, k){ try{ const c = ACC_CAP[k]; if(!c || c === 'base' || !name) return false; const [m, n] = c.split(':'); return accTeamDeg(name, m) >= +n; }catch(e){ return false; } }
  function accSecMgrOf(name){ try{ const R = []; ACC_M.forEach(m => accSkAll(m).forEach(sk => { const o = accPosIn(name, sk); if(o && o.k === 'mgr') R.push(sk); })); return R; }catch(e){ return []; } }
  function accTeamCanEdit(sk){ try{ if(canAny('users.manage')) return true; }catch(e){} const o = accPosIn(activeUserName(), sk); return !!o && o.k === 'mgr'; }
  /* ذخیره از راه تابع سرور (مدیر همان بخش هم مجاز است)؛ اگر تابع هنوز روی سرور نیست، ثبت مستقیم.
     همان سمت‌های پیش‌فرض بی هیچ عضوی = حذف رکورد */
  async function accSaveTeam(m, S){
    const L = (S || []).filter(o => o && String(o.t || '').trim() && ACC_TIER_LV[o.k]).map(o => ({id: o.id, t: String(o.t).trim(), k: o.k, p: o.p || []}));
    /* تیم اصلی با همان سمت‌های پیش‌فرض و بی‌عضو = حذف رکورد؛ بخشِ طرف‌های دیگر تا وقتی خودش برداشته نشود می‌ماند */
    const D = accPosDef(m), same = accSkO(m) === 'pm' && L.length === D.length && L.every((o, i) => o.t === D[i].t && o.k === D[i].k && !o.p.length);
    const clean = S === null || same ? null : {s: L};
    let done = false; try{ await supaFetch('rpc/pm_acc_team_save', {method: 'POST', body: {p_m: m, p_v: clean ? JSON.stringify(clean) : ''}}); done = true; }
    catch(e){ if(!(e && e.status === 404)){
      /* نسخهٔ قدیمی تابع سرور کلید «بخش@طرف» را نمی‌شناسد: ادمین مستقیم ثبت می‌کند، بقیه باید access_sections.sql تازه اجرا شود */
      let adm = false; try{ adm = canAny('users.manage'); }catch(er){}
      if(!(m.indexOf('@') !== -1 && /بخش نامعتبر/.test(String(e && (e.body || e.message) || '')) && adm)) throw e; } }
    if(!done) await recSave(ACC_K_SEC, m, clean);
    if(clean) acc.sec.set(m, clean); else acc.sec.delete(m); accTouch(); }
  /* ---- ذخیره (هر تغییر در سابقه هم ثبت می‌شود) ---- */
  let accForceOff = false;
  async function accLog(what){ const o = {by: activeUserName(), at: new Date().toISOString(), w: what}; acc.log.push(o); try{ await recPut(ACC_K_LOG, Date.now().toString(36) + Math.random().toString(36).slice(2, 5), o, 'ignore'); }catch(e){} }
  function accTouch(){ acc.ver++; acc.memo.clear(); try{ clearNetCache(); }catch(e){} try{ syncTabs(); syncKindCaps(); syncWriteCaps(); }catch(e){} }
  async function accSaveRole(k, o){ await recSave(ACC_K_ROLE, k, o); if(o) acc.roles.set(k, o); else acc.roles.delete(k); accTouch();
    accLog(o && o.del ? 'حذف نقش «' + k + '»' : 'نقش «' + ((o && o.t) || (ACC_ROLE_DEF[k] || {}).t || k) + '» ذخیره شد'); }
  async function accSavePos(pos, rk){ pos = String(pos || '').trim(); if(!pos) return; const o = rk ? {r: rk} : null; await recSave(ACC_K_POS, pos, o);
    if(o) acc.pos.set(pos, o); else acc.pos.delete(pos); accTouch(); accLog('سمت «' + pos + '» ← ' + (rk ? 'نقش «' + ((accRole(rk) || {}).t || rk) + '»' : 'پیش‌فرض')); }
  async function accSaveUser(name, o){ const nk = nameKey(name); const clean = o && (o.r || o.exp || (o.ov && Object.keys(o.ov).length)) ? o : null;
    await recSave(ACC_K_USR, nk, clean); if(clean) acc.usr.set(nk, clean); else acc.usr.delete(nk); accTouch(); accLog('دسترسی «' + name + '» تغییر کرد'); }
  /* قاعدهٔ پروژه (قوانین سامانه، شناسهٔ cfg) */
  async function rulesPatch(patch){ const L = await fxList(RULES_K, true); const x = (L || []).find(r => r.id === 'cfg'); const cur = Object.assign({}, (x && x.o && x.o.v) || {});
    Object.keys(patch).forEach(k => { if(patch[k] == null || patch[k] === '') delete cur[k]; else cur[k] = patch[k]; });
    await fxPut(RULES_K, 'cfg', {v: cur, by: activeUserName(), at: Date.now()});
    Object.keys(window.__pmRules).forEach(k => delete window.__pmRules[k]); Object.assign(window.__pmRules, cur);
    try{ localStorage.setItem('siteLogM.rules.' + pjHdrId(), JSON.stringify(cur)); }catch(e){} return cur; }
  /* ---- مقایسهٔ مدل قبلی و تازه برای هر نفر ---- */
  function accPeople(){ let A = []; try{ A = (window.listNamesAll ? window.listNamesAll() : listNames()) || []; }catch(e){} return A.filter(n => { try{ return !isAdminName(n); }catch(e){ return true; } }); }
  function accDiff(names){
    const ks = Object.keys(ACC_CAP), out = [];
    (names || accPeople()).forEach(n => { const old = new Set(), neu = new Set();
      accForceOff = true; try{ ks.forEach(k => { try{ if(canUser(n, k)) old.add(k); }catch(e){} }); }finally{ accForceOff = false; }
      ks.forEach(k => { try{ if(accCan(n, k)) neu.add(k); }catch(e){} });
      const lost = ks.filter(k => old.has(k) && !neu.has(k)), gain = ks.filter(k => !old.has(k) && neu.has(k));
      out.push({n, role: accProfile(n).role, lost, gain}); });
    return out;
  }
  /* استثنای فردیِ هر اجازه در هر دو مدل مستقیم خوانده می‌شود (accTrace)، پس هنگام فعال‌سازی چیزی به درجهٔ کل بخش تبدیل نمی‌شود */
  const accCarryOver = () => [];
  /* ---- مهاجرت: هر سمتی که ادمین برایش اجازهٔ خاص گذاشته، بی‌کم‌وکاست به مدل تازه می‌آید ----
     اجازه‌های فعلی سمت (مستقیم، زیرمجموعه و الگوی پایه) حساب می‌شود؛ اگر یکی از نقش‌های آماده همه را پوشش دهد
     همان انتخاب می‌شود، وگرنه نقشی به نام همان سمت با کمترین درجهٔ پوشش‌دهنده ساخته می‌شود. */
  function accLegacyPosCaps(pos){ const out = new Set(); let explicit = false, tier = 3; try{ tier = posTierOf(pos) || 3; }catch(e){}
    let cat = false; try{ cat = ogPositions().some(x => x.n && pos.indexOf(x.n) !== -1); }catch(e){}
    Object.keys(ACC_CAP).forEach(k => { let hit = false;
      try{ if(permRolesOf(k).some(r => r && pos.indexOf(r) !== -1)) hit = true; }catch(e){}
      if(!hit){ try{ if(permInhFrom(pos, k)) hit = true; }catch(e){} }
      if(hit){ explicit = true; out.add(k); return; }
      const blocked = permPosMode() && !permIsBase(k) && cat; if(!blocked && permLevelsOf(k).indexOf(tier) !== -1) out.add(k); });
    return {caps: out, explicit, tier}; }
  const accCapsOfLv = lv => new Set(Object.keys(ACC_CAP).filter(k => { const c = ACC_CAP[k]; if(c === 'base') return true; const [m, n] = c.split(':'); return (lv[m] || 0) >= +n; }));
  function accPlan(){ const roles = [], pos = [], seen = new Map(); let used = []; try{ used = Array.from(new Set(accPeople().map(n => String(roleOf(n) || '').trim()).filter(Boolean))); }catch(e){}
    used.forEach(P => { if(acc.pos.has(P)) return; let co = false; try{ co = accPeople().some(n => String(roleOf(n) || '').trim() === P && window.extPartyOf && window.extPartyOf(n)); }catch(e){} if(co) return;
      const L = accLegacyPosCaps(P); if(!L.explicit) return;
      let best = null; accRoles().map(r => r.k).filter(k => !(accRole(k) || {}).co && !/^p\d/.test(k)).forEach(k => { const C = accCapsOfLv((accRole(k) || {}).lv || {}); let lost = 0, gain = 0;
        L.caps.forEach(x => { if(!C.has(x)) lost++; }); C.forEach(x => { if(!L.caps.has(x)) gain++; }); const sc = lost * 100 + gain; if(!best || sc < best.sc) best = {k, sc, lost}; });
      if(best && !best.lost && best.sc <= 3){ pos.push([P, {r: best.k}]); return; }
      const lv = {}; ACC_M.forEach(m => lv[m] = 0); L.caps.forEach(k => { const c = ACC_CAP[k]; if(c === 'base') return; const [m, n] = c.split(':'); lv[m] = Math.max(lv[m], +n); });
      const sig = ACC_M.map(m => lv[m]).join(''); let rk = seen.get(sig);
      if(!rk){ rk = 'p' + sig; seen.set(sig, rk); if(!acc.roles.has(rk)) roles.push([rk, {t: P, side: 'pm', co: 0, d: 'ساخته‌شده از اجازه‌های سمت «' + P + '» در مدل قبلی', lv}]); }
      pos.push([P, {r: rk}]); });
    return {roles, pos}; }
  /* اجرای موقت یک برنامه روی حافظه (برای پیش‌نمایش تفاوت‌ها پیش از ذخیره) */
  function accWithPlan(plan, fn){ const R0 = new Map(acc.roles), P0 = new Map(acc.pos); plan.roles.forEach(([k, o]) => acc.roles.set(k, o)); plan.pos.forEach(([k, o]) => acc.pos.set(k, o)); acc.ver++; acc.memo.clear();
    try{ return fn(); }finally{ acc.roles = R0; acc.pos = P0; acc.ver++; acc.memo.clear(); } }
  const accPreview = () => { const plan = accPlan(); return {plan, diff: accWithPlan(plan, () => accDiff())}; };
  async function accActivate(on){
    if(on){ const plan = accPlan(); for(const [k, o] of plan.roles) await accSaveRole(k, o); for(const [pz, o] of plan.pos) await accSavePos(pz, o.r);
      for(const x of accCarryOver()){ const cur = acc.usr.get(nameKey(x.n)) || {}; await accSaveUser(x.n, Object.assign({}, cur, {ov: Object.assign({}, cur.ov || {}, x.ov)})); } }
    await rulesPatch({accModel: on ? 'v2' : null}); accTouch(); accLog(on ? 'مدل «نقش × بخش» فعال شد' : 'برگشت به مدل قبلی دسترسی');
  }
  Object.assign(window, {accProfile, accTrace, accRoles, accRole, accDiff, accPreview, accPlan, accActivate, accSaveRole, accSavePos, accSaveUser, accOn, accTeam, accPosOf, accSecMgrOf, accSaveTeam, accSideOf});
