  /* ====== پروفایل کاربر ====== */
  (function(){
    const bg = document.getElementById('profileModal');
    const close = () => { bg.hidden = true; };
    document.getElementById('profileX').addEventListener('click', close);
    bg.addEventListener('click', e => { if(e.target === bg) close(); });
    document.addEventListener('keydown', e => { if(e.key === 'Escape' && !bg.hidden) close(); });
    document.addEventListener('click', e => {
      const el = e.target.closest('[data-person]');
      if(!el) return;
      // جاهایی که خودِ کارت کار دیگری دارد (انتخاب گفت‌وگو، روز تقویم، انتخاب گیرنده)
      if(e.target.closest('.p-card, .day-item, .nd-p, .jcal, [data-cm-tagp], .mtg-who, #userModal')) return;
      e.stopPropagation();
      openProfile(el.dataset.person);
    });
  })();


  // ---------- پنل مدیریت کاربران (فقط ادمین) ----------
  const ROLE_LIST = ['مدیریت پروژه','سرپرست کارگاه','سرپرست مشاعات','مهندس اجرا',
                     'کارشناس HSE','مدیر HSE','مدیریت کارگران',
                     'امور قراردادی','کنترل پروژه','دفتر فنی پروژه','—'];

  /* ====== تطبیق نام پیمانکار با طرف قرارداد ======
     نام‌ها در گزارش روزانه و بخش اداری یکسان نوشته نمی‌شوند:
     «آقای احمدی» / «شرکت ساختمانی احمدی» / «احمدی». اینجا نام‌ها را
     ساده می‌کنیم، نزدیک‌ترین کاندیداها را پیدا می‌کنیم و تصمیم نهایی
     را ادمین می‌گیرد. تصمیم‌ها ذخیره می‌شوند و دوباره پرسیده نمی‌شوند. */

  const NAME_NOISE = [
    'شرکت','مهندسی','مهندسین','گروه','پیمانکاری','پیمانکار','تعاونی','موسسه','مؤسسه',
    'سهامی','خاص','عام','بازرگانی','ساختمانی','عمرانی','صنعتی','تولیدی','خدمات','خدماتی',
    'آقای','اقای','جناب','خانم','مهندس','استاد','حاج','حاجی','برادران','اولاد','و','شرکای'
  ];

  // نتیجهٔ ساده‌سازی نام‌ها کش می‌شود؛ در گزارش‌های بزرگ هزاران بار صدا زده می‌شود
  /* بیشینه بدون گستراندنِ آرایه — روی فهرست‌های بزرگ هم امن است */
  function maxOf(arr, base){
    let m = (base === undefined ? -Infinity : base);
    for(let i = 0; i < arr.length; i++){ const v = +arr[i]; if(v > m) m = v; }
    return m;
  }

  /* اگر خطایی رخ داد، به‌جای سکوت، متنش را نشان می‌دهیم */
  window.addEventListener('error', ev => {
    try{
      if(window.__opaqueErr && window.__opaqueErr(ev)) return;
      const bar = document.getElementById('errBar');
      if(!bar) return;
      if(/ResizeObserver loop/i.test(String(ev.message || ''))) return;
      bar.hidden = false;
      /* همهٔ کد در یک خط ساخته می‌شود؛ شمارهٔ خط به‌تنهایی جایی را نشان نمی‌داد — نام تابع و ستون هم می‌آید */
      let fn = ''; try{ const m = String((ev.error && ev.error.stack) || '').split('\n').map(x => x.trim()).find(x => /^at /.test(x)); if(m) fn = m.replace(/^at\s+/, '').replace(/\s*\(.*$/, '').replace(/https?:\S+/, '').trim(); }catch(e){}
      bar.textContent = 'خطا: ' + (ev.message || '')
        + (ev.lineno ? ' (خط ' + ev.lineno + (ev.colno ? '، ستون ' + ev.colno : '') + (fn ? '، ' + fn : '') + ')' : '');
    }catch(e){}
  });
  window.addEventListener('unhandledrejection', ev => {
    try{
      const bar = document.getElementById('errBar');
      if(!bar) return;
      const r = ev.reason;
      bar.hidden = false;
      bar.textContent = 'خطا: ' + String(r && r.message ? r.message : r);
    }catch(e){}
  });

  const NORM_CACHE = new Map();
  /* ====== نمای جدول کامل ======
     هر جدول (اسناد، انبار، پایگاه‌داده، برآورد متره…) تمام‌صفحه باز می‌شود: سرستون چسبان، جست‌وجوی
     ردیف‌ها و همان ویرایش درجا (عنصر جابه‌جا نمی‌شود، پس همهٔ دکمه‌ها و ورودی‌ها کار می‌کنند). */
  const FT_I = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  let ftCur = null;
  function fullTableClose(){
    if(!ftCur) return;
    const {el, bar, lifted, onClose} = ftCur; ftCur = null;
    try{ bar.remove(); }catch(e){}
    el.classList.remove('ft-on'); lifted.forEach(x => x.classList.remove('ft-lift'));
    document.documentElement.classList.remove('ft-open');
    el.querySelectorAll('.ft-hide').forEach(r => r.classList.remove('ft-hide'));
    if(onClose) try{ onClose(); }catch(e){}
  }
  function fullTableOpen(el, title, onClose){
    if(!el) return; fullTableClose();
    const lifted = []; for(let p = el.parentElement; p && p !== document.body; p = p.parentElement){ p.classList.add('ft-lift'); lifted.push(p); }
    const rows = () => el.querySelector('tbody') ? Array.from(el.querySelectorAll('tbody > tr')) : Array.from(el.children).filter(c => !c.classList.contains('ft-bar') && !/(qx-th|qt-th|qx-tt|qx-tg)/.test(c.className));
    const bar = document.createElement('div'); bar.className = 'ft-bar';
    bar.innerHTML = '<b>' + esc(title || 'جدول') + '</b><small class="ft-n">' + toFa(rows().length) + ' ردیف</small><input type="search" class="ft-q" placeholder="جست‌وجو در ردیف‌ها…" autocomplete="off"><button type="button" class="ft-x" aria-label="بستن">✕ بستن</button>';
    el.insertBefore(bar, el.firstChild);
    el.classList.add('ft-on'); document.documentElement.classList.add('ft-open');
    ftCur = {el, bar, lifted, onClose};
    const q = bar.querySelector('.ft-q');
    q.addEventListener('input', () => { const v = toEn(q.value.trim()).toLowerCase(); let n = 0;
      rows().forEach(r => { const tx = toEn((r.textContent || '') + ' ' + Array.from(r.querySelectorAll('input')).map(i => i.value).join(' ')).toLowerCase(); const hide = !!v && tx.indexOf(v) === -1; r.classList.toggle('ft-hide', hide); if(!hide) n++; });
      bar.querySelector('.ft-n').textContent = toFa(n) + ' ردیف'; });
    bar.querySelector('.ft-x').addEventListener('click', fullTableClose);
    setTimeout(() => q.focus(), 30);
  }
  window.fullTableOpen = fullTableOpen; window.fullTableClose = fullTableClose;
  document.addEventListener('keydown', e => { if(e.key === 'Escape' && ftCur){ e.stopPropagation(); fullTableClose(); } }, true);
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-ftfull]'); if(!b) return;
    e.preventDefault(); e.stopPropagation();
    const el = b.parentElement;
    if(ftCur && ftCur.el === el){ fullTableClose(); return; }
    let t = ''; try{ const sec = el.closest('.block, .wh-in, .ctd, section, .panel'); const h = sec && sec.querySelector('h2, h3, h4, .sp-sh, .rc-title'); t = h ? h.textContent.trim().slice(0, 60) : ''; }catch(err){}
    fullTableOpen(el, t || 'جدول');
  }, true);
  function normName(v){
    const key = String(v == null ? '' : v);
    const hit = NORM_CACHE.get(key);
    if(hit !== undefined) return hit;
    let out = normNameRaw(key);
    if(NORM_ALIAS.size && NORM_ALIAS.has(out)) out = NORM_ALIAS.get(out);
    if(NORM_CACHE.size > 4000) NORM_CACHE.clear();
    NORM_CACHE.set(key, out);
    return out;
  }
  function normNameRaw(key){
    let x = toEn(key);
    x = x.replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/ۀ|ة/g,'ه')
         .replace(/[\u200c\u200f\u200e]/g,' ')
         .replace(/[^\u0600-\u06FF\w\s]/g,' ')
         .replace(/\s+/g,' ').trim().toLowerCase();
    const words = x.split(' ').filter(w => w && NAME_NOISE.indexOf(w) === -1);
    /* نام شرکتی که همه‌اش کلمه‌های عمومی است (مثل «خدمات ساختمانی») خالی نشود */
    return words.join(' ').trim() || x;
  }
  const nameTokens = v => normName(v).split(' ').filter(Boolean);

  // فاصلهٔ لِوِنشتاین ساده
  function editDist(a, b){
    if(a === b) return 0;
    const m = a.length, n = b.length;
    if(!m) return n; if(!n) return m;
    let prev = Array.from({length:n+1}, (_, i) => i);
    for(let i = 1; i <= m; i++){
      const cur = [i];
      for(let j = 1; j <= n; j++){
        cur[j] = Math.min(prev[j] + 1, cur[j-1] + 1,
                          prev[j-1] + (a[i-1] === b[j-1] ? 0 : 1));
      }
      prev = cur;
    }
    return prev[n];
  }

  /* شباهت دو نام بین ۰ تا ۱ (با حافظه: کارت پیمانکار هر بار صدها مقایسه می‌کرد) */
  const NSIM_C = new Map(); setInterval(() => NSIM_C.clear(), 120000);
  function nameSim(a, b){ const k = a + '\u0001' + b; let v = NSIM_C.get(k); if(v === undefined){ v = nameSim0(a, b); if(NSIM_C.size > 60000) NSIM_C.clear(); NSIM_C.set(k, v); } return v; }
  function nameSim0(a, b){
    const na = normName(a), nb = normName(b);
    if(!na || !nb) return 0;
    if(na === nb) return 1;

    const ta = nameTokens(a), tb = nameTokens(b);
    // اگر یکی زیرمجموعهٔ دیگری باشد («احمدی» داخل «ساختمانی احمدی»)
    const small = ta.length <= tb.length ? ta : tb;
    const big   = ta.length <= tb.length ? tb : ta;
    const covered = small.filter(w => big.indexOf(w) !== -1).length;
    if(small.length && covered === small.length) return 0.92;

    // اشتراک واژه‌ها
    const shared = ta.filter(w => tb.indexOf(w) !== -1).length;
    const jac = shared / (new Set(ta.concat(tb)).size || 1);

    // شباهت نویسه‌ای
    const d = editDist(na, nb);
    const lev = 1 - d / Math.max(na.length, nb.length);

    return Math.max(jac, lev * 0.95);
  }

  /* ---- حافظهٔ تصمیم‌ها ----
     تصمیم‌ها هم در مرورگر و هم روی سرور (جدول fehrest ها) نگه داشته می‌شوند،
     تا روی دستگاه دیگر دوباره پرسیده نشوند. */
  const LINK_KEY = 'siteLogM.partyLinks.v1';
  const LINK_LIST_KIND = 'تطبیق نام';
  const SPLIT_LIST_KIND = 'تفکیک پیمانکار';
  const LK_SEP = '\u00a6';
  let partyLinks = null;          // {'a||b': true/false}
  let linkPairs = null;           // {'a||b': {a, b, same}}  برای فهرست قابل ویرایش
  const linkId = (a, b) => [normName(a), normName(b)].sort().join('||');

  function loadLinks(){
    if(partyLinks) return partyLinks;
    try{ partyLinks = JSON.parse(localStorage.getItem(LINK_KEY) || '{}'); }
    catch(e){ partyLinks = {}; }
    try{ linkPairs = JSON.parse(localStorage.getItem(LINK_KEY + '.pairs') || '{}'); }
    catch(e){ linkPairs = {}; }
    if(!linkPairs) linkPairs = {};
    return partyLinks;
  }
  function persistLinks(){
    try{
      localStorage.setItem(LINK_KEY, JSON.stringify(partyLinks || {}));
      localStorage.setItem(LINK_KEY + '.pairs', JSON.stringify(linkPairs || {}));
    }catch(e){}
  }
  /* تغییرهای ثبت‌نشده؛ تا زمانی که «ثبت» زده نشود روی سرور نمی‌روند */
  let pendingOps = [];

  function saveLink(a, b, same){
    const m = loadLinks();
    const k = linkId(a, b);
    m[k] = !!same;
    linkPairs[k] = {a: String(a), b: String(b), same: !!same};
    pendingOps.push({t:'link', a:String(a), b:String(b), same: !!same});
  }
  function dropLink(a, b){
    const m = loadLinks();
    const k = linkId(a, b);
    const had = linkPairs[k];
    delete m[k]; delete linkPairs[k];
    if(had) pendingOps.push({t:'drop', a: had.a, b: had.b});
  }

  function aliasesOf(name){
    loadLinks();
    const out = new Set([String(name).trim()]);
    let grew = true;
    while(grew){
      grew = false;
      Object.values(linkPairs || {}).forEach(p => {
        if(!p || !p.same) return;
        const ka = normName(p.a), kb = normName(p.b);
        const hasA = Array.from(out).some(x => normName(x) === ka);
        const hasB = Array.from(out).some(x => normName(x) === kb);
        if(hasA && !hasB){ out.add(p.b); grew = true; }
        if(hasB && !hasA){ out.add(p.a); grew = true; }
      });
    }
    return Array.from(out);
  }
  /* یکی کردن واقعی داده‌ها: گزارش‌های نام‌های فرعی به نام اصلی */
  async function mergeAliasRows(canon, aliases){
    let total = 0;
    for(const al of aliases){
      if(!al || al === canon) continue;
      if(splitParts(al)) continue;                 // هویت تفکیک‌شده دست نمی‌خورد
      try{
        const cnt = await renameCount(al, '');
        if(cnt > 0){
          await supaFetch('activities?contractor=eq.' + encodeURIComponent(al),
            {method:'PATCH', body:{contractor: canon}});
          total += cnt;
        }
      }catch(e){}
    }
    return total;
  }

  /* ثبت نهایی: هم در مرورگر، هم روی سرور */
  async function commitDecisions(){
    const ops = pendingOps.slice();
    pendingOps = [];
    persistLinks();
    persistSplits();
    for(const op of ops){
      try{
        if(op.t === 'link') await pushLinkToServer(op.a, op.b, op.same);
        else if(op.t === 'drop') await removeLinkFromServer(op.a, op.b);
        else if(op.t === 'split') await pushSplitToServer(op.name, op.skill, op.on);
      }catch(e){}
    }
    clearNetCache();
    /* برای هر «یکی هستند»، پیشنهاد یکی کردن واقعی گزارش‌ها */
    const sameOps = ops.filter(o => o.t === 'link' && o.same && !splitParts(o.a) && !splitParts(o.b));
    if(sameOps.length){
      const groups = new Map();
      sameOps.forEach(o => {
        const c = canonicalName(o.a);
        if(!groups.has(c)) groups.set(c, new Set());
        aliasesOf(c).forEach(a => groups.get(c).add(a));
      });
      const lines = Array.from(groups.entries()).map(([c, set]) =>
        '«' + Array.from(set).filter(a => a !== c).join('»، «') + '» ← «' + c + '»').join('\n');
      const go = await askConfirm('یکی کردن گزارش‌ها',
        'گزارش‌های قبلیِ این نام‌ها به نام اصلی منتقل شوند تا آمار یک‌جا باشد:\n' + lines,
        'یکی کن');
      if(go){
        let moved = 0;
        for(const [c, set] of groups.entries()) moved += await mergeAliasRows(c, Array.from(set));
        try{ mtAllRows = null; if(typeof mtLoadAllNames === 'function') mtLoadAllNames(); }catch(e){}
        clearNetCache();
        if(moved) showDialog('ok','یکی شد', toFa(moved) + ' ردیف گزارش به نام اصلی منتقل شد.');
      }
    }
    return ops.length;
  }

  /* انصراف: برگشت به آخرین وضعیت ثبت‌شده */
  function revertDecisions(){
    pendingOps = [];
    partyLinks = null; linkPairs = null;
    loadLinks();
    try{ contractorSplits = new Set(JSON.parse(localStorage.getItem(SPLIT_KEY) || '[]')); }
    catch(e){ contractorSplits = new Set(); }
  }
  const linkState = (a, b) => loadLinks()[linkId(a, b)];
  const linkValue = (a, b, same) => String(a) + LK_SEP + String(b) + LK_SEP + (same ? '1' : '0');

  async function pushLinkToServer(a, b, same){
    if(BACKEND !== 'supabase') return;
    try{
      // تصمیم قبلی همین جفت پاک می‌شود تا دو ردیف متضاد نماند
      await removeLinkFromServer(a, b);
      await listsPut([{kind: LINK_LIST_KIND, value: linkValue(a, b, same)}], 'ignore');
    }catch(e){}
  }
  async function removeLinkFromServer(a, b){
    if(BACKEND !== 'supabase') return;
    for(const v of [linkValue(a, b, true), linkValue(a, b, false),
                    linkValue(b, a, true), linkValue(b, a, false)]){
      try{
        await listsDel(LINK_LIST_KIND, {eq: v});
      }catch(e){}
    }
  }

  /* تصمیم‌های ذخیره‌شده روی سرور را با حافظهٔ محلی یکی می‌کند */
  function applyLinkLists(lists){
    if(!lists) return;
    try{
      if(lists[CTR_PRIMARY_KIND]) ctrSetPrimaries(lists[CTR_PRIMARY_KIND]);
      if(lists[CTR_MULTI_KIND]) ctrMulti = new Set(lists[CTR_MULTI_KIND].map(v => normName(v)).filter(Boolean));
      if(lists[CTR_RETIRED_KIND]) ctrSetRetired(lists[CTR_RETIRED_KIND]);
      if(lists[CTR_CONTACT_KIND] || lists[CTR_PRIMARY_KIND] || lists[CTR_HIDE_KIND]) ctrSetHidden(lists[CTR_HIDE_KIND] || []);
      if(lists[CTR_CONTACT_KIND] || lists[SK_HIDE_KIND] || lists[SK_NO_KIND]){ skHidden = new Set((lists[SK_HIDE_KIND] || []).map(x => String(x).trim())); skNo = new Set(lists[SK_NO_KIND] || []); skPersist(); }
      if(lists[CTR_CONTACT_KIND]) ctrSetContacts(lists[CTR_CONTACT_KIND]);
      ctrPersist(); ctrInvalidate();
    }catch(e){}
    if(typeof pendingOps !== 'undefined' && pendingOps.length) return;   // تغییرهای ثبت‌نشده حفظ شوند
    loadLinks();
    let touched = false;
    (lists[LINK_LIST_KIND] || []).forEach(v => {
      const a = String(v).split(LK_SEP);
      if(a.length < 3) return;
      const k = linkId(a[0], a[1]);
      const same = a[2] === '1';
      if(partyLinks[k] !== same || !linkPairs[k]){
        partyLinks[k] = same;
        linkPairs[k] = {a: a[0], b: a[1], same: same};
        touched = true;
      }
    });
    (lists[SPLIT_LIST_KIND] || []).forEach(v => {
      const a = String(v).split(LK_SEP);
      if(a.length < 2) return;
      contractorSplits.add(splitKey(a[0], a[1]));
    });
    if(touched) persistLinks();
  }

  /* ---- پیمانکارانِ هم‌نام با تخصص متفاوت ----
     اگر ادمین یک «نام + تخصص» را جدا اعلام کند، در گزارش‌ها
     به‌صورت «نام — تخصص» جداگانه ثبت و شمرده می‌شود. */
  const SPLIT_KEY = 'siteLogM.ctrSplits.v1';
  let contractorSplits = new Set();
  try{ contractorSplits = new Set(JSON.parse(localStorage.getItem(SPLIT_KEY) || '[]')); }catch(e){}
  const splitKey = (name, skill) => normName(name) + LK_SEP + normName(skill);
  const isSplit = (name, skill) =>
    !!(skill && contractorSplits.size && contractorSplits.has(splitKey(name, skill)));

  function persistSplits(){
    try{ localStorage.setItem(SPLIT_KEY, JSON.stringify(Array.from(contractorSplits))); }catch(e){}
  }
  function setSplit(name, skill, on){
    const k = splitKey(name, skill);
    if(on) contractorSplits.add(k); else contractorSplits.delete(k);
    pendingOps.push({t:'split', name:String(name), skill:String(skill), on: !!on});
  }
  async function pushSplitToServer(name, skill, on){
    if(BACKEND !== 'supabase') return;
    const v = String(name) + LK_SEP + String(skill);
    if(on){
      await listsPut([{kind: SPLIT_LIST_KIND, value: v}], 'ignore');
    }else{
      await listsDel(SPLIT_LIST_KIND, {eq: v});
    }
  }

  /* ====== هویت پیمانکار ======
     هر پیمانکار یک «پرونده» است: چند املا (از گزارش‌ها یا اسناد اداری) که
     با «پیوند» به هم وصل شده‌اند، یک نام اصلی، و تخصص‌ها. گزارش‌ها همه
     با نام اصلیِ پرونده شمرده می‌شوند، بی‌آنکه رکوردی عوض شود. «یکسان‌سازی»
     جدا از این است و خودِ رکوردها را به یک نام برمی‌گرداند. */
  const CTR_PRIMARY_KIND = 'پیمانکار — نام اصلی';
  const CTR_MULTI_KIND = 'پیمانکار — چند تخصص';
  const CTR_LS = 'siteLogM.ctrReg.v1';
  /* نام‌هایی که «یکسان‌سازی» شده‌اند: نام قدیم → نام تازه. دیگر در هیچ
     فهرست کشویی پیشنهاد نمی‌شوند و اگر کسی دوباره تایپشان کند، به نام تازه برمی‌گردند. */
  const CTR_RETIRED_KIND = 'پیمانکار — نام قدیمی';
  const ctrRetired = new Map();
  const ctrSetRetired = arr => { ctrRetired.clear(); (arr || []).forEach(v => { const a = String(v).split('\u00a6'); if(a.length >= 2 && normName(a[0]) && normName(a[0]) !== normName(a[1])) ctrRetired.set(normName(a[0]), String(a[1]).trim()); }); };
  /* پیمانکارهای حذف‌شده: از پرونده‌ها و همهٔ فهرست‌های کشویی برداشته می‌شوند؛
     سوابق گزارش و اسناد سر جایشان می‌مانند و پرونده برگشت‌پذیر است */
  /* تخصص‌های حذف‌شده یا یکی‌شده (از فهرست‌های کشویی برداشته می‌شوند) و جفت‌هایی که «جدا هستند» */
  const SK_HIDE_KIND = 'تخصص — حذف‌شده', SK_NO_KIND = 'تخصص — جدا';
  let skHidden = new Set(), skNo = new Set();
  try{ const o = JSON.parse(localStorage.getItem('siteLogM.skReg.v1') || '{}'); skHidden = new Set(o.h || []); skNo = new Set(o.n || []); }catch(e){}
  const skPersist = () => { try{ localStorage.setItem('siteLogM.skReg.v1', JSON.stringify({h: Array.from(skHidden), n: Array.from(skNo)})); }catch(e){} };
  const skPairId = (a, b) => [normName(a), normName(b)].sort().join('|');
  const CTR_HIDE_KIND = 'پیمانکار — حذف‌شده';
  const ctrHidden = new Set();
  /* املای دقیق (بی‌ادغام) هر نام حذف‌شده هم نگه داشته می‌شود؛ حذف املای قدیمیِ ادغام‌شده («ارسلانبیک») از راه
     ادغام هم‌کلید نام اصلی («ارسلان بیک») می‌شد و کل پیمانکار با گزارش‌هایش از فهرست و جست‌وجوی جامع می‌افتاد */
  const ctrHiddenRaw = new Set();
  const ctrHideAdd = v => { const k = normName(v); if(k) ctrHidden.add(k); const r = normNameRaw(String(v || '')); if(r) ctrHiddenRaw.add(r); };
  const ctrSetHidden = arr => { ctrHidden.clear(); ctrHiddenRaw.clear(); (arr || []).forEach(ctrHideAdd); };
  function ctrIsHidden(n){
    if(!ctrHidden.size || !n) return false;
    const k = normName(n); if(!k) return false;
    if(ctrHidden.has(k)){
      if(ctrHiddenRaw.has(normNameRaw(String(n)))) return true;
      /* فقط از راه ادغام هم‌کلید شده: پنهان فقط وقتی نام اصلی گروه هم دقیقاً حذف شده باشد */
      try{ const cn = ctrCanon(n); if(cn && ctrHiddenRaw.has(normNameRaw(String(cn)))) return true; }catch(e){}
      return false;
    }
    /* از راه نام اصلی فقط وقتی پنهان است که همهٔ املاهای همان گروه حذف شده باشند (حذف کل پرونده). */
    try{ const cn = ctrCanon(n); if(!ctrHidden.has(normName(cn))) return false;
      const all = (typeof ctrNamesOf === 'function' ? ctrNamesOf(cn) : []).concat([cn]); return all.every(x => ctrHidden.has(normName(x))); }catch(e){ return false; }
  }
  let ctrPrimary = new Set(), ctrMulti = new Set();     // کلید: normName
  const ctrPrimaryName = new Map();                       // normName → نامِ دقیقِ انتخاب‌شده
  const ctrSetPrimaries = arr => { ctrPrimary = new Set(); ctrPrimaryName.clear(); (arr || []).forEach(v => { const k = normName(v); if(k){ ctrPrimary.add(k); ctrPrimaryName.set(k, String(v).trim()); } }); };
  try{ const o = JSON.parse(localStorage.getItem(CTR_LS) || '{}'); ctrSetPrimaries(o.pn || []); ctrMulti = new Set(o.m || []); ctrSetRetired(o.r || []); ctrSetHidden(o.h || []); }catch(e){}
