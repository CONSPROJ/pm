  /* عکس کارت پیمانکار و طرف‌ها؛ مدیر سامانه و مسئول پرونده‌ها دکمهٔ تغییر عکس دارند */
  function ctAvaHtml(name){
    let ed = false; try{ ed = canAny('ctr.contact', 'ctr.edit', 'write.adm'); }catch(e){}
    return '<span class="ct-ava">' + avatarHtml(name, 'lg', true) + (ed ? '<button type="button" class="ct-cam" data-ctava="' + esc(name) + '" title="تغییر عکس" aria-label="تغییر عکس">' + PF_I.cam + '</button>' : '') + '</span>';
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-ctava]'); if(!b) return;
    e.stopPropagation(); e.preventDefault(); pickAvatarFor(b.dataset.ctava, true);
  }, true);
  /* حروف اول — عنوان‌ها (آقای، مهندس، دکتر…) و واژه‌های سازمانی (شرکت، گروه، مؤسسه…) کنار می‌روند؛
     دو حرف با نیم‌فاصله جدا تا فارسی به هم نچسبد و کلمه نسازد («پ‌م» نه «پم»)؛ نام تک‌کلمه‌ای یک حرف؛ لاتین بزرگ */
  const INI_SKIP = /^(آقای|آقا|خانم|سرکار|جناب|مهندس|مهندسی|دکتر|استاد|حاج|حاجی|شرکت|گروه|موسسه|مؤسسه|موسسهٔ|مؤسسهٔ|پیمانکاری|پیمانکار|سازمان|کارخانه|فروشگاه|بازرگانی|تولیدی|صنایع|مجتمع|دفتر|مهندسین|مشاور|مشاوران|تعاونی|سهامی|خاص|عام|و|the|co\.?|inc\.?|ltd\.?|group)$/i;
  function initialsOf(name){
    const all = String(name || '').replace(/[()«»"'،,.\-_/]+/g, ' ').trim().split(/\s+/).filter(Boolean);
    let w = all.filter(x => !INI_SKIP.test(x)); if(!w.length) w = all;
    const ch = x => { const c = Array.from(x || '').find(c => /[\p{L}\p{N}]/u.test(c)) || ''; return /[a-z]/i.test(c) ? c.toUpperCase() : c; };
    if(w.length < 2) return ch(w[0]);
    const a = ch(w[0]), b = ch(w[w.length > 2 && w[1].length <= 2 ? 2 : 1]);
    /* دو الف کنار هم («اا») مثل دو خط دیده می‌شود: فقط یک حرف */
    if(/[اآأإ]/.test(a) && /[اآأإ]/.test(b)) return a;
    return a + '\u200c' + b;
  }
  window.initialsOf = initialsOf;
  // پیام‌های خوانده‌نشدهٔ هر فرستنده (برای نشان روی عکس)
  let unreadFromMap = {};
  function refreshUnreadMap(){
    unreadFromMap = {};
    const me = activeUserName();
    (allMessages || []).forEach(r => {
      // فقط پیام‌های واقعی نشان قرمز روی عکس می‌سازند
      if(pick(r,N.kind) !== MSG_KIND) return;
      if(nameKey(pick(r,N.to)) !== nameKey(me)) return;
      if(pick(r,N.state) === 'خوانده‌شده') return;
      const k = nameKey(pick(r,N.from));
      unreadFromMap[k] = (unreadFromMap[k] || 0) + 1;
    });
  }

  /* نشان نقش: «مدیریت» (سطح ۲ یا سمت مدیر) و «سرپرست کارگاه» — روی
     عکس هر جا (فهرست‌ها، کارت‌ها، نمودارها) و کنار نام */
  /* برچسب متنی رسمی کنار نام. مدیریت کارگران برچسب ندارد (در سطح مدیریت نیست). */
  const ROLE_TAG = {mgr:{t:'مدیریت پروژه'}, sup:{t:'سرپرست کارگاه'}};
  /* حافظهٔ کوتاه‌عمر (۱٫۵ ثانیه) — در یک بار کشیدن فهرست هر نام ده‌ها بار پرسیده می‌شد */
  function roleTagOf(name){
    if(!name) return '';
    const RTO = roleTagOf.__c || (roleTagOf.__c = {m: new Map(), t: 0});
    const now = Date.now(); if(now - RTO.t > 1500){ RTO.m.clear(); RTO.t = now; }
    if(RTO.m.has(name)) return RTO.m.get(name);
    const v = roleTagOf0(name); RTO.m.set(name, v); return v;
  }
  function roleTagOf0(name){
    /* از اجازه‌های همان شخص (قابل تنظیم در دسترسی‌ها)، نه از متن نام سمت یا عدد سطح */
    const cu = k => { try{ return canUser(name, k); }catch(e){ return false; } };
    try{ if(isAdminName(name)) return ''; }catch(e){}
    if(cu('crew.boss') && !cu('home.mgr')) return '';      // مدیریت کارگران نشان ندارد
    if(cu('home.mgr')) return 'mgr';
    if(cu('fine.approve')) return 'sup';
    return '';
  }
  /* برچسب حدسی «مدیریت پروژه / سرپرست کارگاه» برداشته شد (از اجازه‌ها حدس زده می‌شد و غلط درمی‌آمد)؛ هر جا لازم است سمت واقعی شخص نوشته می‌شود */
  const roleTagHtml = name => '';
  /* «مونوگرام نرم» برای افراد و طرف‌های بی‌عکس — رنگ پایه از نام، و از همان نام جای هالهٔ نور و رنگ دوم کمی جابه‌جا،
     پس دو نفرِ هم‌رنگ هم یکسان دیده نمی‌شوند. سازمان‌ها (شرکت، گروه…) گوشه‌گرد مربعی، افراد دایره. */
  const AVA_ORG = /(^|\s)(شرکت|گروه|موسسه|مؤسسه|موسسهٔ|مؤسسهٔ|سازمان|کارخانه|فروشگاه|بازرگانی|تولیدی|صنایع|مجتمع|دفتر|مهندسین|مشاوران|تعاونی|امانی|co\.?|inc\.?|ltd\.?|group)(\s|$)/i;
  /* رنگ آواتار بی‌عکس = طرفِ فرد در پروژه (نه نام): پرسنل/تیم مدیریت آبی، کارفرما کهربایی، مالک بنفش، مشاور و ناظر سبز،
     طراح صورتی، پیمانکار آجری، تأمین‌کننده فیروزه‌ای؛ نامعلوم خاکستری. هم‌خانوادهٔ رنگ‌های گروه‌های چارت سازمانی. */
  const AVA_SAT = {};
  const AVA_SIDE = {pm: [208, 'پرسنل'], emp: [44, 'کارفرما'], own: [268, 'مالک'], cons: [152, 'مشاور و ناظر'], dsg: [332, 'طراح'], ctr: [6, 'پیمانکار'], sup: [186, 'تأمین‌کننده'], x: [215, '']};
  const AVA_SD = new Map(); let AVA_SDT = 0;
  function avaSide(n){
    n = String(n || '').trim(); if(!n) return 'x';
    if(Date.now() - AVA_SDT > 30000){ AVA_SD.clear(); AVA_SDT = Date.now(); }
    if(AVA_SD.has(n)) return AVA_SD.get(n);
    let k = '';
    try{
      const isP = typeof personRow === 'function' && !!(personRow(n) || (window.__peopleAll || []).some(p => p && nameKey(p.name) === nameKey(n)));
      let rl = ''; try{ rl = String(roleOf(n) || ''); }catch(e){}
      if(isP){ let sd = ''; try{ sd = typeof ogPersonInfo === 'function' ? ogPersonInfo(n).side : ''; }catch(e){}
        k = sd || 'pm'; if(/طراح/.test(rl) && k !== 'emp' && k !== 'own') k = 'dsg'; }
      else if(/(^|\s)کارفرما(\s|$)/.test(n)) k = 'emp';
      else { let t = ''; try{ t = typeof ctrTypeOf === 'function' ? ctrTypeOf(n) : ''; }catch(e){}
        if(/امانی/.test(n)) k = 'pm';
        else if(t === 'cons' && /طرح|طراح/.test(n)) k = 'dsg';
        else if(AVA_SIDE[t]) k = t;
        else if(/(^|\s)(مشاور|ناظر)/.test(n)) k = 'cons'; else if(/طراح/.test(n)) k = 'dsg';
        /* کاربر سامانه نیست و نوعش ثبت نشده: طرف قرارداد/کارگاه = پیمانکار */
        else k = 'ctr'; }
    }catch(e){}
    k = AVA_SIDE[k] ? k : 'x'; if(k !== 'x') AVA_SD.set(n, k); return k;
  }
  window.avaSide = avaSide; window.AVA_SIDE = AVA_SIDE;
  function avaVars(n){ let h = 7; String(n || '').split('').forEach(c => { h = (h * 131 + c.charCodeAt(0)) % 1000003; });
    const sd = avaSide(n);
    return AVA_SIDE[sd][0] + ';--as:' + (sd === 'x' ? '8%' : (AVA_SAT[sd] || 62) + '%') + ';--ax:' + (18 + h % 64) + '%;--ay:' + (12 + (h >> 3) % 40) + '%;--ad:' + (((h >> 6) % 5) * 12 - 24) + ';--aa:' + (115 + (h >> 9) % 130) + 'deg'; }
  const avaOrg = n => AVA_ORG.test(String(n || '').trim()) ? ' org' : '';
  window.avaVars = avaVars; window.avaOrg = avaOrg;
