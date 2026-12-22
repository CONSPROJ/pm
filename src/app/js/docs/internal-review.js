  /* ====== مسئولین بررسی داخلی ======
     نام‌ها با | در یک ستون متنی نگه داشته می‌شوند. عکس‌ها اینجا بدون
     کلاس person ساخته می‌شوند، وگرنه کلیک روی عکس پروفایل را باز
     می‌کرد به‌جای اینکه انتخاب را عوض کند. */
  function rvAva(name, done, tick){
    const img = avatarOf(name);
    const body = (img ? '<img src="' + esc(img) + '" alt="">' : ctrAvaIn(name))
      + (tick ? '<i class="rv-tk">' + (done ? '✓' : '') + '</i>' : '');
    if(tick)
      return '<button type="button" class="ava xs rv-pick' + (done ? ' rv-done' : '') + '" '
        + 'data-rvtick="' + esc(name) + '" data-rvtid="' + esc(tick.id) + '" '
        + 'data-rvtkind="' + esc(tick.kind) + '" '
        + 'title="' + esc(name + (done ? ' — انجام داده؛ برای برداشتن بزنید'
                                       : ' — برای تیک زدن بزنید')) + '">'
        + body + '</button>';
    return '<span class="ava xs' + (done ? ' rv-done' : '') + '" '
      + 'title="' + esc(name + (done ? ' — انجام داده' : '')) + '">'
      + body + '</span>';
  }
  // نام مسئولینی که سهم خودشان را انجام‌شده اعلام کرده‌اند
  function reviewersDoneOf(r){
    return new Set(String(pick(r,AD.rvDone) || '').split('|')
      .map(x => nameKey(x.trim())).filter(Boolean));
  }
  /* یک نام فقط یک بار. ستون مسئولین بررسی گاهی یک نفر را دوبار
     دارد («الف|الف») و همان باعث می‌شد عکس و اسم دو بار بیفتد. */
  function reviewersOf(r){
    const seen = new Set(), out = [];
    String(pick(r,AD.rvWho) || '').split('|').map(x => x.trim()).filter(Boolean)
      .forEach(n => { const k = nameKey(n); if(!seen.has(k)){ seen.add(k); out.push(n); } });
    return out;
  }

  /* ====== زنجیرهٔ تأیید داخلی (تنظیم ادمین) ======
     وقتی همهٔ مسئولین بررسی داخلی (مهندسان) تأیید کردند، مورد مستقیم
     «تأیید داخلی» نمی‌شود؛ به ترتیبی که ادمین تعیین کرده دست نفر بعدی
     می‌رود (مثلاً سرپرست کارگاه، بعد مدیریت پروژه). هر پله یک «دور»
     جدا در تاریخچه است، با نام و تاریخ. وقتی آخرین پله تأیید کرد،
     «تأیید داخلی» می‌شود. تنظیم در جدول lists ذخیره می‌شود. */
  const RVC_KIND = 'زنجیرهٔ تأیید داخلی';
  let rvChain = {steps: []};     // [{name, label}]
  function rvChainLoad(lists){
    /* زنجیره برای هر پروژه جداست: ردیفِ پروژهٔ غیر اصلی فیلد pj دارد؛ پروژهٔ اصلی ردیف بی‌pj را می‌خواند */
    const raw = (lists && lists[RVC_KIND]) || [], pid = rvPid();
    const mine = raw.map(v => { try{ return JSON.parse(v) || null; }catch(e){ return null; } }).filter(c => c && (c.pj || 'p1') === pid);
    if(!mine.length){ rvChain = {steps: []}; return; }
    rvChain = {steps: (mine[0].steps || []).filter(s => s && s.name)};
  }
  function rvPid(){ try{ return localStorage.getItem('siteLogM.project.v1') || 'p1'; }catch(e){ return 'p1'; } }
  async function rvChainSave(steps){
    const clean = (steps || []).filter(s => s && String(s.name || '').trim()).map(s => ({name: String(s.name).trim(), label: String(s.label || '').trim()}));
    const pid = rvPid(), scope = pid === 'p1' ? '&value=not.like.' + encodeURIComponent('*"pj":*') : '&value=like.' + encodeURIComponent('*"pj":"' + pid + '"*');
    try{ await supaFetch('lists?kind=eq.' + encodeURIComponent(RVC_KIND) + scope, {method:'DELETE'}); }catch(e){}
    if(clean.length) await listsPut([{kind: RVC_KIND, value: JSON.stringify(pid === 'p1' ? {steps: clean} : {steps: clean, pj: pid})}], 'merge');
    rvChain = {steps: clean};
    try{ clearNetCache(); }catch(e){}
  }
  const rvStepLabel = s => (s && (s.label || roleOf(s.name) || s.name)) || '';
  /* پلهٔ فعلی: ۰ یعنی مسئولین بررسی (مهندسان)، ۱ به بعد پله‌های زنجیره.
     ورود دوباره به بررسی داخلی یا رد، از پلهٔ صفر شروع می‌کند. */
  function rvLevelOf(r){
    let lvl = 0;
    stageLogOf(r).forEach(e => {
      if(!e) return;
      if(e.type === 'rv-start') lvl = +e.lvl || 0;
      else if(!e.type && (e.to === 'بررسی داخلی' || /^رد/.test(String(e.to || '')))) lvl = 0;
    });
    return lvl;
  }
  function rvLevelLabel(r){
    const lvl = rvLevelOf(r);
    if(!lvl) return '';
    let lab = '';
    const lg = stageLogOf(r);
    for(let q = lg.length - 1; q >= 0; q--){ if(lg[q] && lg[q].type === 'rv-start'){ lab = lg[q].step || ''; break; } }
    return lab || rvStepLabel(rvChain.steps[lvl - 1]);
  }
  /* پلهٔ بعدی زنجیره بعد از پلهٔ lvl؛ کسی که همین حالا جزو تأییدکنندگان بوده، رد می‌شود */
  function rvNextStep(lvl, who){
    const had = new Set((who || []).map(nameKey));
    for(let i = lvl; i < rvChain.steps.length; i++){
      const s = rvChain.steps[i];
      if(s && s.name && !had.has(nameKey(s.name))) return {i: i + 1, s};
    }
    return null;
  }

  /* ====== پنل ادمین: زنجیرهٔ تأیید داخلی ====== */
  const RVC_I = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 7h6M9 17h6"/><rect x="3" y="4" width="6" height="6" rx="2"/><rect x="15" y="4" width="6" height="6" rx="2"/><rect x="3" y="14" width="6" height="6" rx="2"/><rect x="15" y="14" width="6" height="6" rx="2"/><path d="M18 10v4"/></svg>';
  let rvcDraft = null;
  function rvcFlowHtml(steps){
    const node = (t, s, cls) => '<span class="rvc-n' + (cls ? ' ' + cls : '') + '"><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</span>';
    return '<div class="rvc-flow">' + node('مسئولین بررسی', 'مهندسان انتخاب‌شده', 'base')
      + steps.filter(s => s.name).map(s => '<i>‹</i>' + node(esc(rvStepLabel(s)), esc(s.name))).join('')
      + '<i>‹</i>' + node('تأیید داخلی', 'پایان گردش داخلی', 'end') + '</div>';
  }
  function rvcHtml(){
    if(!rvcDraft) rvcDraft = rvChain.steps.map(s => Object.assign({}, s));
    const names = listNames();
    const opt = cur => '<option value="">— انتخاب نفر —</option>' + names.map(n => '<option value="' + esc(n) + '"' + (nameKey(n) === nameKey(cur) ? ' selected' : '') + '>' + esc(n) + (roleOf(n) ? ' · ' + esc(roleOf(n)) : '') + '</option>').join('');
    const row = (s, i) => '<div class="rvc-row">'
      + '<span class="rvc-i">' + toFa(i + 1) + '</span>'
      + '<span class="rvc-av">' + (s.name ? avatarHtml(s.name, '', true) : '') + '</span>'
      + '<div class="rvc-fs"><select data-rvcname="' + i + '">' + opt(s.name) + '</select>'
      +   '<input type="text" data-rvclabel="' + i + '" value="' + esc(s.label || '') + '" placeholder="عنوان پله (خالی = سمت شخص' + (s.name && roleOf(s.name) ? ': ' + esc(roleOf(s.name)) : '') + ')"></div>'
      + '<span class="rvc-acts"><button type="button" data-rvcup="' + i + '" title="بالاتر"' + (i ? '' : ' disabled') + '>↑</button>'
      +   '<button type="button" data-rvcdn="' + i + '" title="پایین‌تر"' + (i < rvcDraft.length - 1 ? '' : ' disabled') + '>↓</button>'
      +   '<button type="button" class="del" data-rvcdel="' + i + '" title="حذف"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></span></div>';
    const dirty = JSON.stringify(rvcDraft.filter(s => s.name)) !== JSON.stringify(rvChain.steps);
    return '<div class="rvc" id="rvcBox">'
      + '<div class="upc-hero"><span class="upc-hi">' + RVC_I + '</span><span><b>زنجیرهٔ تأیید داخلی</b>'
      +   '<small>وقتی همهٔ مسئولین بررسی داخلی (مهندسان) تأیید کردند، مورد به ترتیب زیر دست نفر بعدی می‌رود. هر پله یک دور جدا در گردش ثبت می‌شود. با تأیید آخرین پله «تأیید داخلی» می‌شود. اگر فهرست خالی باشد، مثل قبل مستقیم «تأیید داخلی» می‌شود.</small></span></div>'
      + rvcFlowHtml(rvcDraft)
      + '<div class="rvc-list">' + (rvcDraft.length ? rvcDraft.map(row).join('') : '<p class="rvc-empty">هنوز پله‌ای تعیین نشده.</p>') + '</div>'
      + '<div class="rvc-foot"><button type="button" class="mini" data-rvcadd="1">+ افزودن پله</button>'
      +   '<button type="button" class="mini go" data-rvcsave="1"' + (dirty ? '' : ' disabled') + '>ذخیرهٔ زنجیره</button></div>'
      + '</div>';
  }
  function rvcRepaint(){ const b = document.getElementById('rvcBox'); if(b) b.outerHTML = rvcHtml(); }
  document.addEventListener('change', e => {
    const n = e.target.closest && e.target.closest('[data-rvcname]');
    if(n && rvcDraft){ rvcDraft[+n.dataset.rvcname].name = n.value; rvcRepaint(); }
  });
  document.addEventListener('input', e => {
    const l = e.target.closest && e.target.closest('[data-rvclabel]');
    if(l && rvcDraft){ rvcDraft[+l.dataset.rvclabel].label = l.value;
      const b = document.querySelector('#rvcBox [data-rvcsave]'); if(b) b.disabled = false;
      const f = document.querySelector('#rvcBox .rvc-flow'); if(f) f.outerHTML = rvcFlowHtml(rvcDraft); }
  });
  document.addEventListener('click', async e => {
    const t = e.target.closest && e.target.closest('[data-rvcadd],[data-rvcup],[data-rvcdn],[data-rvcdel],[data-rvcsave]');
    if(!t || !rvcDraft) return;
    const d = t.dataset;
    if(d.rvcadd){ rvcDraft.push({name:'', label:''}); rvcRepaint(); return; }
    const sw = (a, b) => { const x = rvcDraft[a]; rvcDraft[a] = rvcDraft[b]; rvcDraft[b] = x; rvcRepaint(); };
    if(d.rvcup != null){ const i = +d.rvcup; if(i > 0) sw(i, i - 1); return; }
    if(d.rvcdn != null){ const i = +d.rvcdn; if(i < rvcDraft.length - 1) sw(i, i + 1); return; }
    if(d.rvcdel != null){ rvcDraft.splice(+d.rvcdel, 1); rvcRepaint(); return; }
    if(d.rvcsave){
      t.disabled = true; t.textContent = 'در حال ذخیره…';
      try{ await rvChainSave(rvcDraft); rvcDraft = null; rvcRepaint(); showDialog('ok','ذخیره شد','زنجیرهٔ تأیید داخلی به‌روز شد و از این به بعد برای همهٔ صورت‌وضعیت‌ها و قراردادها اعمال می‌شود.'); }
      catch(err){ t.disabled = false; t.textContent = 'ذخیرهٔ زنجیره'; showDialog('err','ذخیره نشد', friendlyErr(err)); }
    }
  });

  /* ====== نوار گردش روی کارت (صورت وضعیت و قرارداد) ======
     به‌جای چند کپسول جدا (ابلاغ، رسیدگی، بررسی داخلی، مسئولین): یک نوار.
     چهار تکه مسیر را نشان می‌دهد (داخلی، پیمانکار، کارفرما، تسویه)،
     مرحلهٔ جاری و روزهایش کنارش است و با لمس، برگهٔ گردش رسیدگی باز
     می‌شود. در بررسی داخلی، عکس مسئولین با تیک و شمار تأییدها می‌آید و
     اگر نوبت خودتان باشد، «انجام دادم». */
  const RFB_LANE = {'در حال تنظیم':0,'بررسی داخلی':0,'تأیید داخلی':0,'رد داخلی':0,
    'بررسی پیمانکار':1,'تأیید پیمانکار':1,'رد پیمانکار':1,
    'بررسی کارفرما':2,'تایید شده':2,'رد کارفرما':2,'پرداخت شده':3};
  const RFB_SEG = ['داخلی','پیمانکار','کارفرما','تسویه'];
  /* ====== ۸۸۴: «تعیین موعد» — پنجرهٔ یکتا برای اسناد و کارت‌های فعالیت ======
     مرحله و کسی که کار دست اوست، موعد فعلی و منبعش (تعیین‌شده / مهلت استاندارد / مهلت اصلاح)، انتخاب مرحله (جاری یا بعدی)،
     میان‌بُر روز، تاریخ، توضیح برای مسئول؛ ثبت در تاریخچه و اعلان به مسئول. */
  const DUE_FLOW = ['در حال تنظیم', 'بررسی داخلی', 'تأیید داخلی', 'بررسی پیمانکار', 'تأیید پیمانکار', 'بررسی کارفرما', 'تایید شده'];
  const DUE_ST_T = {'در حال تنظیم': 'تنظیم سند', 'بررسی داخلی': 'بررسی داخلی', 'تأیید داخلی': 'ارسال پس از تأیید داخلی', 'بررسی پیمانکار': 'بررسی و امضای پیمانکار',
    'تأیید پیمانکار': 'ارسال به کارفرما', 'بررسی کارفرما': 'بررسی کارفرما', 'تایید شده': 'پرداخت', 'رد داخلی': 'اصلاح پس از رد داخلی', 'رد پیمانکار': 'اصلاح پس از رد پیمانکار', 'رد کارفرما': 'اصلاح پس از رد کارفرما'};
  const dueStT = (kind, st) => kind === 'contract' && st === 'تایید شده' ? 'ابلاغ' : (DUE_ST_T[st] || st || 'انجام');
  const DUE_I = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/><path d="M12 13.2v3l2 1.2"/></svg>';
  window.DUE_I = DUE_I; window.dueStT = dueStT;
  /* کار الان دست کیست (برای اجازهٔ سرپرست و اعلان) */
  function dueHolders(kind, r){
    const strip = n => String(n || '').trim();
    if(kind === 'task') return [pick(r,T.m1), pick(r,T.m2)].map(strip).filter(Boolean);
    const own = strip(pick(r, AD_OWNER[kind] || AD_OWNER.statement));
    if(kind === 'design'){ try{ const h = dsHolderNow(r); if(h && h.side === 'in' && h.at) return [strip(h.at)]; }catch(e){} return own ? [own] : []; }
    if(DUE_STAGED[kind]){ const st = String(effectiveReview(r) || '');
      if(st === 'بررسی داخلی'){ let w = []; try{ const D = reviewersDoneOf(r); w = (reviewersOf(r) || []).filter(n => !D.has(nameKey(n))); }catch(e){} if(w.length) return w.map(strip); }
      if(/^رد/.test(st)){ try{ const ro = rjOpenOf(r); if(ro && ro.fix) return [strip(ro.fix)]; }catch(e){} } }
    return own ? [own] : [];
  }
  window.dueHolders = dueHolders;
  function dueDocTitle(kind, r){
    try{
      if(kind === 'statement') return 'صورت وضعیت ' + toFa(pick(r,AD.sNo) || '') + ' — ' + (pick(r,AD.sParty) || '');
      if(kind === 'contract') return ctLbl(r) + ' — ' + (pick(r,AD.cTitle) || '');
      if(kind === 'letter') return 'نامه ' + toFa(pick(r,AD.lNo) || '') + ' — ' + (pick(r,AD.lSubject) || '');
      if(kind === 'design') return pick(r,AD.dTitle) || ('سند طراحی ' + (pick(r,AD.dNo) || ''));
    }catch(e){}
    return KIND_LABEL[kind] || 'سند';
  }
  function dueRowOf(kind, id){ return kind === 'task' ? taskById(id) : admRowById(id, kind); }
  /* موعد فعلی هر نوع، یک شکل */
  function dueNowOf(kind, r){
    if(kind === 'task'){ const d = normDate(toEn(String(pick(r,T.due) || ''))); if(!d) return null; const ds = daysSince(d); return {due: d, left: ds == null ? null : -ds, src: 'set', st: ''}; }
    return stageDueOf(kind, r);
  }
  window.dueNowOf = dueNowOf;
  function dueCanFor(kind, r){
    if(!r) return false;
    if(kind === 'task'){ if(r.__adm || r.__admKind) return false; try{ if(canEditTask()) return true; }catch(e){} }
    return dueCanSet(dueHolders(kind, r));
  }
  window.dueCanFor = dueCanFor;
  /* دکمهٔ کوچک موعد (نوار کارت و نمودار گردش): تاریخ و روزهای مانده با رنگ؛ برای مدیر بالادست دکمه، برای بقیه فقط نمایش */
  /* کار تمام‌شده موعد ندارد: فعالیت انجام‌شده، صورت وضعیت تسویه‌شده، قرارداد تأییدشده، نامهٔ ابلاغ‌شده، سند کنسل */
  function dueClosed(kind, r){
    try{
      if(kind === 'task') return taskStatus(r).cls === 'done';
      if(admCancelled(r)) return true;
      if(kind === 'statement') return isPaid(r) || String(effectiveReview(r) || '') === RV_PAID;
      if(kind === 'contract') return /^(تایید شده|تأیید شده|پرداخت شده)/.test(String(effectiveReview(r) || ''));
      if(kind === 'letter') return String(pick(r,AD.lNotify) || '') === 'برون‌سازمانی';
    }catch(e){}
    return false;
  }
  function duePillHtml(kind, r, opt){
    const o = opt || {}; const id = kind === 'task' ? pick(r,T.id) : pick(r,AD.id); if(!id) return '';
    if(dueClosed(kind, r)) return '';
    const D = dueNowOf(kind, r), ok = dueCanFor(kind, r);
    if(!D && !ok) return '';
    const tone = !D ? 'none' : D.left == null ? 'mut' : D.left < 0 ? 'late' : D.left <= NEAR_DUE_DAYS ? 'warn' : 'ok';
    const tt = D ? ('موعد ' + dueStT(kind, D.st) + ': ' + toFa(D.due) + (D.src === 'sla' ? ' (مهلت استاندارد)' : D.src === 'fix' ? ' (مهلت اصلاح)' : D.by ? ' · ' + D.by : '')) : 'موعدی برای این مرحله تعیین نشده';
    const inner = '<i>' + DUE_I + '</i>' + (D ? '<span><b>' + esc(taskDate(D.due) || toFa(D.due)) + '</b>' + (D.left != null ? '<u>' + esc(dueLeftTxt(D.left)) + '</u>' : '') + '</span>' : '<span><b>تعیین موعد</b></span>')
      + (D && D.src === 'sla' ? '<em>استاندارد</em>' : '');
    return ok ? '<button type="button" class="due-pill t-' + tone + (o.cls ? ' ' + o.cls : '') + '" data-dueset="' + esc(id) + '" data-duekind="' + esc(kind) + '" title="' + esc(tt + ' — تعیین یا تغییر موعد') + '" aria-label="' + esc(tt + ' — تعیین موعد') + '">' + inner + '</button>'
      : '<span class="due-pill t-' + tone + ' ro' + (o.cls ? ' ' + o.cls : '') + '" title="' + esc(tt) + '">' + inner + '</span>';
  }
  window.duePillHtml = duePillHtml;
  function openDueSet(kind, id){
    const r = dueRowOf(kind, id);
    if(!r){ showDialog('warn','پیدا نشد','این مورد پیدا نشد؛ صفحه را تازه کنید.'); return; }
    if(!dueCanFor(kind, r)){ showDialog('warn','اجازه ندارید','موعد را مدیر بالادست یا کسی که اجازهٔ «تعیین موعد مراحل» دارد می‌گذارد.'); return; }
    const me = activeUserName();
    const title = kind === 'task' ? String(pick(r,T.title) || 'فعالیت') : dueDocTitle(kind, r);
    const staged = !!DUE_STAGED[kind];
    const cur = staged ? (String(effectiveReview(r) || '') || RV_DRAFT) : '';
    /* مرحله‌ها: جاری و بعدی‌ها (پیمانکار فقط اگر در گردش این سند است) */
    let ST = [];
    if(staged){ const ctr = (function(){ try{ return rvCtrOn(kind, r); }catch(e){ return true; } })();
      const F = DUE_FLOW.filter(x => ctr || !/پیمانکار/.test(x)), at = F.indexOf(cur);
      ST = [cur].concat(at === -1 ? [] : F.slice(at + 1)).filter((x, i, a) => a.indexOf(x) === i); }
    const H = dueHolders(kind, r);
    let days = null; try{ days = staged ? (cur === 'بررسی داخلی' ? rvInternalDays(r) : admStageDays(r)) : null; }catch(e){}
    const D0 = dueNowOf(kind, r);
    const old = document.getElementById('dueSetModal'); if(old) old.remove();
    const bg = document.createElement('div'); bg.id = 'dueSetModal'; bg.className = 'modal-bg';
    const QK = [[3, '۳ روز'], [7, 'یک هفته'], [14, 'دو هفته'], [30, 'یک ماه']];
    const srcT = D => !D ? '' : D.src === 'sla' ? 'مهلت استاندارد مرحله' : D.src === 'fix' ? 'مهلت اصلاح' : (D.by ? 'تعیین‌شده · ' + D.by : 'تعیین‌شده');
    bg.innerHTML = '<div class="modal ds2-m" role="dialog" aria-modal="true" aria-labelledby="dsmT">'
      + '<div class="modal-head"><b id="dsmT">تعیین موعد</b><button type="button" class="x" data-dsmx="1" aria-label="بستن">×</button></div>'
      + '<div class="modal-body">'
      +   '<div class="dsm-doc"><i>' + DUE_I + '</i><span><small>' + esc(kind === 'task' ? 'فعالیت' : (KIND_LABEL[kind] || 'سند')) + '</small><b>' + esc(title) + '</b></span></div>'
      +   '<div class="dsm-now">'
      +     (staged ? '<div><small>مرحلهٔ جاری</small><b>' + esc(cur) + '</b>' + (days != null ? '<u>' + toFa(days) + ' روز در این مرحله</u>' : '') + '</div>' : '')
      +     '<div><small>کار دست</small><b>' + esc(H.length ? H.slice(0, 3).join('، ') : '—') + '</b></div>'
      +     '<div class="dsm-cur"><small>موعد فعلی</small>' + (D0 ? '<b class="t-' + (D0.left != null && D0.left < 0 ? 'late' : D0.left != null && D0.left <= NEAR_DUE_DAYS ? 'warn' : 'ok') + '">' + esc(taskDate(D0.due) || toFa(D0.due)) + (D0.left != null ? ' · ' + esc(dueLeftTxt(D0.left)) : '') + '</b><u>' + esc(srcT(D0)) + (D0.note ? ' — «' + esc(D0.note) + '»' : '') + '</u>' : '<b>ندارد</b>') + '</div>'
      +   '</div>'
      +   (ST.length > 1 ? '<div class="dsm-f"><label>موعد برای کدام مرحله</label><div class="dsm-st" role="radiogroup">' + ST.map((x, i) => '<button type="button" role="radio" aria-checked="' + (i === 0) + '" data-dsmst="' + esc(x) + '"' + (i === 0 ? ' class="on"' : '') + '>' + esc(dueStT(kind, x)) + (i === 0 ? '<small>جاری</small>' : '') + '</button>').join('') + '</div></div>' : '')
      +   '<div class="dsm-f"><label for="dsmDate">موعد</label><div class="dsm-q">' + QK.map(q => '<button type="button" data-dsmq="' + q[0] + '">' + q[1] + '</button>').join('') + '</div>'
      +     '<input type="text" id="dsmDate" class="date-in" dir="ltr" placeholder="مثل ۱۴۰۵/۱۰/۰۵" autocomplete="off"><small class="dsm-hint" id="dsmHint"></small></div>'
      +   '<div class="dsm-f"><label for="dsmNote">توضیح برای مسئول <span>(اختیاری)</span></label><input type="text" id="dsmNote" maxlength="140" placeholder="مثلاً: پیش از جلسهٔ کارفرما آماده باشد"></div>'
      +   (H.some(h => nameKey(h) !== nameKey(me)) ? '<label class="dsm-ck"><input type="checkbox" id="dsmNt" checked><span>اعلان به ' + esc(H.filter(h => nameKey(h) !== nameKey(me)).slice(0, 3).join('، ')) + '</span></label>' : '')
      +   '<div class="dsm-err" id="dsmErr" role="alert"></div>'
      + '</div>'
      + '<div class="modal-foot dsm-acts">'
      +   '<button type="button" class="mini dsm-clr" data-dsmclr="1" hidden>حذف موعد</button><i class="dsm-gap" aria-hidden="true"></i>'
      +   '<button type="button" class="mini" data-dsmx="1">انصراف</button><button type="button" class="mini go" data-dsmsave="1">ثبت موعد</button></div></div>';
    document.body.appendChild(bg);
    const $ = q => bg.querySelector(q), inp = $('#dsmDate'), hint = $('#dsmHint'), err = $('#dsmErr');
    let stSel = ST[0] || cur;
    /* موعدِ تعیین‌شدهٔ همان مرحله در فیلد؛ «حذف موعد» فقط وقتی موعدی ثبت شده */
    const setFor = st => {
      let e = null;
      if(kind === 'task' || !staged || st === RV_DRAFT) e = (D0 && D0.src === 'set' && (!staged || st === cur)) ? D0 : (staged && st === RV_DRAFT && normDate(toEn(String(pick(r,AD.due) || ''))) ? {due: normDate(toEn(String(pick(r,AD.due))))} : null);
      else { const x = stageDueEntry(r, st); e = x ? {due: normDate(toEn(String(x.due))), note: x.note} : null; }
      inp.value = e && e.due ? toFa(e.due) : ''; $('#dsmNote').value = (e && e.note) || '';
      $('[data-dsmclr]').hidden = !(e && e.due); upd(); };
    const upd = () => { const v = normDate(toEn(inp.value.trim())); err.textContent = ''; inp.classList.remove('bad');
      bg.querySelectorAll('[data-dsmq]').forEach(b => b.classList.toggle('on', !!v && faAddDays(todayShamsi(), +b.dataset.dsmq) === toFa(v)));
      if(!inp.value.trim()){ hint.textContent = ''; return; }
      if(!v){ hint.textContent = 'تاریخ را به شکل ۱۴۰۵/۱۰/۰۵ بنویسید'; return; }
      const ds = daysSince(v); hint.textContent = (taskDate(v) || toFa(v)) + ' · ' + dueLeftTxt(ds == null ? null : -ds); };
    inp.addEventListener('input', upd); inp.addEventListener('change', upd);
    setFor(stSel);
    const close = () => bg.remove();
    bg.addEventListener('click', async e => {
      if(e.target === bg || e.target.closest('[data-dsmx]')){ close(); return; }
      const sb = e.target.closest('[data-dsmst]'); if(sb){ bg.querySelectorAll('[data-dsmst]').forEach(x => { const on = x === sb; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); }); stSel = sb.dataset.dsmst; setFor(stSel); return; }
      const q = e.target.closest('[data-dsmq]'); if(q){ inp.value = faAddDays(todayShamsi(), +q.dataset.dsmq); upd(); return; }
      const clr = e.target.closest('[data-dsmclr]'), sv = e.target.closest('[data-dsmsave]');
      if(!clr && !sv) return;
      let d = '';
      if(sv){ d = normDate(toEn(inp.value.trim()));
        if(!d){ err.textContent = 'تاریخ موعد را وارد کنید (مثل ۱۴۰۵/۱۰/۰۵).'; inp.classList.add('bad'); try{ inp.focus(); }catch(er){} return; }
        const ds = daysSince(d); if(ds != null && ds > 0){ err.textContent = 'موعد نمی‌تواند پیش از امروز باشد.'; inp.classList.add('bad'); return; } }
      const note = ($('#dsmNote').value || '').trim();
      const btn = clr || sv; btn.disabled = true;
      try{ await dueSave(kind, id, r, {st: stSel, due: d, note, cur}); }
      catch(er){ btn.disabled = false; err.textContent = (er && er.message) || 'ثبت نشد؛ دوباره تلاش کنید.'; return; }
      const nt = $('#dsmNt');
      if(nt && nt.checked){ const who = H.filter(h => nameKey(h) !== nameKey(me));
        const stL = staged ? ' مرحلهٔ «' + dueStT(kind, stSel) + '»' : '';
        const msg = d ? me + ' موعد' + stL + ' را ' + (taskDate(d) || toFa(d)) + ' تعیین کرد.' + (note ? '\n' + note : '') : me + ' موعد' + stL + ' را برداشت.';
        try{ await nudgeMany(who, kind, title, msg, id, {raw: 1, from: me}); }catch(er){}
        try{ if(typeof invalidateNudges === 'function') invalidateNudges(); }catch(er){} }
      close();
      try{ shrToast(d ? 'موعد ' + (taskDate(d) || toFa(d)) + ' ثبت شد' : 'موعد برداشته شد'); }catch(er){ showDialog('ok', 'ثبت شد', d ? 'موعد ثبت شد.' : 'موعد برداشته شد.'); }
    });
  }
  window.openDueSet = openDueSet;
  async function dueSave(kind, id, r, o){
    const me = activeUserName(), today = todayShamsi();
    if(kind === 'task'){
      await supaFetch('tasks?id=eq.' + encodeURIComponent(id), {method: 'PATCH', body: {due_date: o.due || null}});
      try{ setCell(r, 'موعد اتمام', o.due || ''); }catch(e){ r['موعد اتمام'] = o.due || ''; }
      clearNetCache(); try{ applyTaskFilters(); }catch(e){}
      try{ if(window.deckRefresh) window.deckRefresh(); }catch(e){}
      return;
    }
    const values = {};
    if(DUE_STAGED[kind]){
      const entry = {type: 'due', st: o.st, due: o.due || '', by: me, date: today}; if(o.note) entry.note = o.note;
      values['rvStageLog'] = stageLogOf(r).concat([entry]).slice(-80);
      if(o.st === RV_DRAFT) values['موعد اتمام'] = o.due || '';
    }else values['موعد اتمام'] = o.due || '';
    const ok = await sendAction({action: 'update', target: kind, id: id, values: values});
    if(!ok){ const m = lastServerError || 'ذخیره نشد؛ دوباره تلاش کنید.'; lastServerError = ''; throw new Error(m); }
    try{ Object.keys(values).forEach(k => { if(k === 'rvStageLog'){ const c = (AD.rvLog || []).find(x => r[x] != null) || 'rvStageLog'; r[c] = values[k]; } else setCell(r, k, values[k]); }); }catch(e){}
    clearNetCache();
    try{ window.__admMarkEdited && window.__admMarkEdited(kind, id); }catch(e){}
    setTimeout(() => { try{ loadAdmin(); }catch(e){} try{ if(typeof loadTasks === 'function') loadTasks(); }catch(e){} }, 300);
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-dueset]'); if(!b) return;
    e.preventDefault(); e.stopPropagation();
    openDueSet(b.dataset.duekind || 'task', b.dataset.dueset);
  }, true);
  function rfBarHtml(kind, r, editable){
    const id = pick(r,AD.id);
    const st = String(pick(r,AD.review) || '');
    const nc = !rvCtrOn(kind, r), SEG = nc ? RFB_SEG.filter(t => t !== 'پیمانکار') : RFB_SEG;
    let lane = RFB_LANE[st] != null ? RFB_LANE[st] : -1; if(nc && lane > 1) lane--;
    const bad = REVIEW_BAD.indexOf(st) !== -1;
    const fin = st === 'تایید شده' || st === RV_PAID || /^تأیید/.test(st);
    const draft = !st || st === RV_DRAFT;
    const segs = SEG.map((t, i) => {
      let c = 'ahead';
      if(!draft || i > 0){
        if(i < lane) c = 'done';
        else if(i === lane) c = bad ? 'bad' : (fin ? 'done' : 'now');
      }
      if(draft && i === 0 && st) c = 'now';
      return '<span class="rfb-s ' + c + '" title="' + t + '"><i></i></span>';
    }).join('');
    const tone = bad ? 'bad' : (st === RV_PAID || st === 'تایید شده') ? 'ok' : draft ? 'idle' : 'go';
    const stepLab = (st === 'بررسی داخلی') ? rvLevelLabel(r) : '';
    /* ردِ باز: «رد … · اصلاح: نفر» و روزها از تاریخ رد؛ گذشتن از مهلت اصلاح قرمز */
    let rjO = null; try{ rjO = bad ? rjOpenOf(r) : null; }catch(e){}
    const label = bad ? st + (rjO && rjO.fix ? ' · اصلاح: ' + rjO.fix : '') : stepLab ? 'تأیید ' + stepLab : (st || 'ثبت نشده');
    const notify = String(pick(r, kind === 'statement' ? AD.sNotify : AD.cNotify) || '');
    const days = (() => { try{ return st ? reviewStageDays(r) : null; }catch(e){ return null; } })();
    const lateD = (rjO && rjO.due) ? rjO.left < 0 : (days != null && days > 7);
    const capTxt = (notify && notify !== RV_DRAFT ? notifyLabel(notify) + ' · ' : '') + (lane >= 0 ? 'مرحلهٔ ' + SEG[lane] : 'گردش رسیدگی');
    const main = '<span class="rfb-track">' + segs + '</span>'
      + '<span class="rfb-tx"><u>' + esc(capTxt) + '</u><b>' + esc(label) + '</b></span>'
      + (days != null && days >= 0 ? '<span class="rfb-d' + (lateD ? ' late' : '') + '" title="' + toFa(days) + ' روز در این مرحله"><b>' + toFa(days) + '</b>روز</span>' : '')
      + (editable && id ? '<span class="rfb-go" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 6l-6 6 6 6"/></svg></span>' : '');
    const head = (editable && id)
      ? '<button type="button" class="rfb-main" data-rfopen="' + esc(id) + '" data-rfkind="' + kind + '" title="گردش رسیدگی: مرحله، تاریخ و مسئولین">' + main + '</button>'
      : '<span class="rfb-main">' + main + '</span>';
    /* مسئولین بررسی داخلی با تیک خودشان */
    let ppl = '', mine = '';
    if(rjO && (rjO.fix || rjO.due)){
      /* در ردِ باز، به‌جای تیک بررسی‌کننده‌ها: اصلاح‌کننده و مهلت */
      const lf = rjO.left;
      ppl = '<span class="rfb-ppl rfb-fix">' + (rjO.fix ? '<span class="rfb-av">' + rvAva(rjO.fix) + '</span>' : '')
        + (rjO.due ? '<span class="rfb-due' + (lf < 0 ? ' late' : lf <= 1 ? ' warn' : '') + '" title="مهلت اصلاح ' + esc(toFa(admDate(rjO.due))) + '">'
          + (lf < 0 ? toFa(-lf) + ' روز از مهلت گذشته' : lf === 0 ? 'مهلت امروز' : toFa(lf) + ' روز تا مهلت') + '</span>' : '') + '</span>';
    }else if(st === 'بررسی داخلی'){
      const who = reviewersOf(r), dn = reviewersDoneOf(r);
      const meK = nameKey(activeUserName());
      let boss = false; try{ boss = canAny('review.tickAny'); }catch(e){}
      const tickOf = n => (id && (boss || nameKey(n) === meK)) ? {id: id, kind: kind} : null;
      const nDone = who.filter(n => dn.has(nameKey(n))).length;
      if(who.length){
        const pc = Math.round(nDone / who.length * 100);
        ppl = '<span class="rfb-ppl"><span class="rfb-av">' + who.slice(0, 4).map(n => rvAva(n, dn.has(nameKey(n)), tickOf(n))).join('')
          + (who.length > 4 ? '<span class="ava xs rfb-more">+' + toFa(who.length - 4) + '</span>' : '') + '</span>'
          + '<span class="rfb-ring" style="--p:' + pc + '" title="' + toFa(nDone) + ' از ' + toFa(who.length) + ' تأیید کرده‌اند"><b>' + toFa(nDone) + '/' + toFa(who.length) + '</b></span></span>';
        if(who.some(n => nameKey(n) === meK) && !dn.has(meK) && id)
          mine = '<button type="button" class="rfb-did" data-rvdid="' + esc(id) + '" data-rvkind="' + kind + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>انجام دادم</button>';
      }else if(editable && id){
        ppl = '<button type="button" class="rfb-pick" data-rvpick="' + esc(id) + '" data-rvkind="' + kind + '">+ انتخاب مسئولین</button>';
      }
    }
    return '<span class="rfb t-' + tone + '">' + head + ppl + mine + '</span>';
  }

  function reviewersChip(kind, r, editable){
    if(kind !== 'statement' && kind !== 'contract') return '';
    const cur = String(pick(r,AD.review) || '');
    const who = reviewersOf(r);
    /* فقط در مرحلهٔ بررسی داخلی معنا دارد. تا حالا شرط «یا مسئولی ثبت
       شده» هم بود، و چون نام مسئولین بعد از عبور از این مرحله در ستون
       می‌ماند، کپسول در بررسی پیمانکار و کارفرما هم دیده می‌شد. */
    const inInt = (cur === 'بررسی داخلی' || cur === 'رد داخلی');
    if(!inInt) return '';
    const id = pick(r,AD.id);
    /* عدد داخل دایره، کنار عکس‌ها: چند روز است که این مورد در بررسی
       داخلی مانده. مدت مالِ خودِ مورد است نه هر شخص، پس یک عدد بیشتر
       نمی‌آید. بعد از هفت روز رنگ هشدار می‌گیرد. */
    const dn = reviewersDoneOf(r);
    const dl = daysSince(rvStartOf(r, 'rvIS'));
    const dayDot = (dl != null && dl >= 0)
      ? '<span class="rvw-days' + (dl > 7 ? ' late' : '') + '" '
        + 'title="' + toFa(dl) + ' روز در بررسی داخلی">'
        + toFa(dl) + '<u>روز</u></span>' : '';
    /* هرکس می‌تواند تیک خودش را بزند؛ ادمین و مدیر برای همه. */
    const meK0 = nameKey(activeUserName());
    let boss = false;
    try{ boss = canAny('review.tickAny'); }catch(e){}
    const tickOf = n => (id && (boss || nameKey(n) === meK0)) ? {id: id, kind: kind} : null;
    const stepLab = rvLevelLabel(r);
    const inner = '<u>' + (stepLab ? 'تأیید ' + esc(stepLab) : 'بررسی داخلی') + '</u>'
      + (who.length
          ? '<span class="rvw-ava">'
            + who.slice(0,5).map(n => rvAva(n, dn.has(nameKey(n)), tickOf(n))).join('') + '</span>'
            + (who.length > 5 ? '<b>+' + toFa(who.length - 5) + '</b>' : '')
            + dayDot
          : '<b>مسئولی ثبت نشده</b>');
    /* اگر خودم یکی از مسئولین بررسی‌ام و هنوز اعلام نکرده‌ام، دکمهٔ
       «انجام دادم» می‌آید. این فقط اعلام است؛ تأیید نهایی با مدیریت
       است و وضعیت را خودش عوض نمی‌کند. */
    const meK = nameKey(activeUserName());
    const iAmRv = who.some(n => nameKey(n) === meK);
    const iDid  = dn.has(meK);
    const mineBtn = (iAmRv && !iDid && id)
      ? '<button type="button" class="mini go rvw-did" data-rvdid="' + esc(id) + '" '
        + 'data-rvkind="' + kind + '">انجام دادم</button>' : '';

    /* کپسول دیگر دکمه نیست: داخلش عکس‌های تیک‌خور نشسته‌اند و دکمه
       داخل دکمه معتبر نیست. انتخاب مسئولین با آیکن کنارش انجام می‌شود. */
    const pickBtn = (editable && id)
      ? '<button type="button" class="rvw-edit" data-rvpick="' + esc(id) + '" '
        + 'data-rvkind="' + kind + '" title="انتخاب مسئولین بررسی">مسئولین ▾</button>' : '';
    return '<span class="stat-chip rvw-chip' + (who.length ? '' : ' off') + '">'
      + inner + '</span>' + pickBtn + mineBtn;
  }

  /* ذخیرهٔ فهرست «انجام داده‌ها» و، اگر همه تیک خوردند، رفتن خودکار
     به «تأیید داخلی» — چون وقتی همهٔ مسئولین کارشان را تمام کرده‌اند،
     ماندن در «بررسی داخلی» فقط مرحله را الکی باز نگه می‌دارد. */
  /* ====== سپردن پس از آخرین تأیید داخلی ======
     کسی که آخرین تیک بررسی داخلی را می‌زند خودش انتخاب می‌کند مورد دست
     چه کسی برود (پیشنهاد: پلهٔ بعدیِ زنجیره)، یا گردش داخلی تمام شود
     و «تأیید داخلی» شود. دیگر لازم نیست بعداً روی «تأیید داخلی» بروند و
     بنویسند به چه کسی داده‌اند. انتخاب، یک دور تازه در گردش ثبت می‌کند. */
  let hoS = null;
  function hoModal(){
    let m = document.getElementById('hoModal');
    if(m) return m;
    m = document.createElement('div'); m.id = 'hoModal'; m.className = 'modal-bg ho-bg'; m.hidden = true;
    m.innerHTML = '<div class="modal rf ho" role="dialog" aria-modal="true" aria-label="سپردن به نفر بعد"></div>';
    document.body.appendChild(m);
    const done = v => { const S = hoS; hoS = null; m.hidden = true; if(S) S.res(v); };
    m.addEventListener('click', e => {
      if(!hoS) return;
      if(e.target === m || e.target.closest('[data-hoclose]')) return done(null);
      const p = e.target.closest('[data-hop]');
      if(p){ hoS.pick = p.dataset.hop; hoPaint('list'); return; }
      if(e.target.closest('[data-hofin]')){ hoS.pick = '__fin'; hoPaint('list'); return; }
      if(e.target.closest('[data-hogo]') && hoS.pick) return done(hoS.pick === '__fin' ? {fin:true} : {name: hoS.pick});
    });
    m.addEventListener('input', e => { if(e.target.id === 'hoQ' && hoS){ hoS.q = e.target.value; hoPaint('list'); } });
    return m;
  }
  function hoListHtml(){
    const S = hoS, q = txNorm(S.q || '').toLowerCase();
    let names = listNames().filter(n => S.rej || !S.who.some(w => nameKey(w) === nameKey(n)));
    if(q) names = names.filter(n => (txNorm(n) + ' ' + txNorm(roleOf(n))).toLowerCase().indexOf(q) !== -1);
    const sug = S.sug ? S.sug.s.name : '';
    names.sort((a, b) => (nameKey(b) === nameKey(sug)) - (nameKey(a) === nameKey(sug)) || a.localeCompare(b, 'fa'));
    const fin = S.rej ? '' : '<button type="button" class="rf-pp ho-fin' + (S.pick === '__fin' ? ' on' : '') + '" data-hofin="1"><span class="rf-av ho-fic">✓</span>'
      + '<span class="rf-pt"><b>پایان گردش داخلی</b><small>«تأیید داخلی» می‌شود و از دست بررسی داخلی بیرون می‌رود</small></span><span class="rf-ck">' + (S.pick === '__fin' ? RF_I.ok : '') + '</span></button>';
    return fin + names.map(n => {
      const on = S.pick && nameKey(S.pick) === nameKey(n), sg = sug && nameKey(n) === nameKey(sug);
      return '<button type="button" class="rf-pp' + (on ? ' on' : '') + (sg ? ' sug' : '') + '" data-hop="' + esc(n) + '"><span class="rf-av">' + rvAva(n) + '</span>'
        + '<span class="rf-pt"><b>' + esc(n) + '</b><small>' + esc(roleOf(n) || '—') + (sg ? ' · <em>پیشنهاد زنجیره: ' + esc(rvStepLabel(S.sug.s)) + '</em>' : '') + '</small></span>'
        + '<span class="rf-ck">' + (on ? RF_I.ok : '') + '</span></button>';
    }).join('');
  }
  function hoPaint(part){
    const m = hoModal(), box = m.querySelector('.ho'), S = hoS;
    const go = S.pick === '__fin' ? 'تأیید داخلی' : (S.pick ? (S.rej ? 'برای اصلاح به ' : 'سپردن به ') + S.pick : 'یک گزینه را انتخاب کنید');
    if(part === 'list'){
      box.querySelector('.ho-list').innerHTML = hoListHtml();
      const b = box.querySelector('[data-hogo]'); b.disabled = !S.pick; b.textContent = go;
      return;
    }
    box.innerHTML = '<div class="rf-head"><span class="rf-hic">' + RF_I.flow + '</span><div><b>' + (S.rej ? 'رد شد؛ برای اصلاح به چه کسی بسپارید؟' : 'تأیید شما ثبت می‌شود؛ به چه کسی بسپارید؟') + '</b><small>' + esc(S.title) + '</small></div>'
      + '<button type="button" class="tx-x" data-hoclose="1" aria-label="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div>'
      + '<div class="rf-body"><p class="rf-hint">' + (S.rej ? 'مورد به‌عنوان «رد داخلی» ثبت شد. انتخاب کنید چه کسی آن را اصلاح یا ریوایز کند؛ مسئول مورد می‌شود و برایش تلنگر می‌رود.</p>' : '') + (S.rej ? '' : 'همهٔ مسئولین این پله تأیید کرده‌اند و شما آخرین نفرید. انتخاب کنید مورد دست چه کسی برود؛ یک دور تازه در گردش ثبت می‌شود و برایش اعلان می‌رود.</p>')
      + '<label class="rf-q">' + RF_I.search + '<input type="search" id="hoQ" placeholder="جست‌وجوی نام یا سمت…" autocomplete="off"></label>'
      + '<div class="rf-list ho-list">' + hoListHtml() + '</div></div>'
      + '<div class="rf-foot"><div class="rf-btns"><button type="button" class="mini" data-hoclose="1">انصراف</button>'
      + '<button type="button" class="send rf-go" data-hogo="1"' + (S.pick ? '' : ' disabled') + '>' + go + '</button></div></div>';
  }
  /* رد در گردش: ردکننده انتخاب می‌کند مورد برای اصلاح (ویرایش یا ریوایز) دست چه کسی برود؛ پیش‌فرض مسئول/تهیه‌کننده */
  function hoAskRej(kind, row){
    return new Promise(res => {
      const own = String(pick(row, AD_OWNER[kind] || AD_OWNER.statement) || '').trim();
      hoS = {res, who: [], sug: own ? {s: {name: own, label: 'تهیه‌کننده'}} : null, pick: own, q:'', rej: true, title: (typeof rfTitle === 'function') ? rfTitle(kind, row) : ''};
      hoModal().hidden = false;
      hoPaint();
    });
  }
  window.hoAskRej = hoAskRej;
  function hoAsk(kind, row, who, sug){
    return new Promise(res => {
      hoS = {res, who, sug, pick: sug ? sug.s.name : '', q:'', title: (typeof rfTitle === 'function') ? rfTitle(kind, row) : ''};
      hoModal().hidden = false;
      hoPaint();
    });
  }

  /* ====== رد و اصلاح حرفه‌ای (صورت وضعیت و قرارداد) ======
     هر «رد» از هر مسیری (کارت، منوی سریع، پنجرهٔ گردش، میز کار) از
     sendAction می‌گذرد و پیش از ثبت، پنجرهٔ «ثبت رد» باز می‌شود: تاریخ
     واقعی رد، علت‌ها، شرح بندهای اصلاحی، شمارهٔ نامهٔ مرجع (پیمانکار و
     کارفرما)، اصلاح‌کننده و مهلت اصلاح. انصراف یعنی هیچ چیز ثبت نمی‌شود.
     «ارسال دوباره» هم تاریخ و شرح اصلاحات را می‌گیرد. همه در همان
     تاریخچهٔ مراحل (stage_log) کنار ورودِ «رد …» می‌نشیند: rj و rs.
     دفتر ردها (rjListOf) از همان تاریخچه ساخته می‌شود. */
  const RJ_SIDE = {'رد داخلی':'i', 'رد پیمانکار':'p', 'رد کارفرما':'c'};
  const RJ_BACK = {'رد داخلی':'بررسی داخلی', 'رد پیمانکار':'بررسی پیمانکار', 'رد کارفرما':'بررسی کارفرما'};
  const RJ_SIDE_T = {i:'داخلی', p:'پیمانکار', c:'کارفرما'};
  const RJ_CATS = ['مغایرت مقادیر و مبالغ', 'مدارک و پیوست ناقص', 'اشکال فنی', 'مغایرت با قرارداد', 'فهرست بها و قیمت', 'فرم، امضا و مهر', 'سایر'];
  const RJ_DUE = [1, 2, 3, 5, 7, 10, 14];
  const RJ_CANCEL = 'ثبت رد لغو شد؛ چیزی تغییر نکرد.';
  const RS_CANCEL = 'ارسال دوباره لغو شد؛ چیزی تغییر نکرد.';
  window.RJ_CANCELS = [RJ_CANCEL, RS_CANCEL];
  const rjEn = v => normDate(v) || '';
  const rjCmp = (a, b) => { const x = faToDate(a), y = faToDate(b); return (x && y) ? (x - y) : 0; };

  /* دفتر ردها: هر رد با تاریخ، ردکننده، علت، اصلاح‌کننده، مهلت و پایانش */
  function rjListOf(r){
    const lg = stageLogOf(r), out = [];
    let open = null;
    lg.forEach(e => {
      if(!e || e.t === 'notify') return;
      if(open && (e.type === 'rv-start' || (!e.type && e.to && e.to !== open.st))){
        const d = e.date || '';
        open.res = {d, by: e.by || '', note: (e.rs && e.rs.note) || '', to: e.to || 'بررسی داخلی'};
        open.fixDays = (open.d && d) ? faDiff(open.d, d) : null;
        open.lateBy = (open.due && d) ? faDiff(open.due, d) : null;
        open = null;
      }
      if(!e.type && RJ_SIDE[e.to]){
        const j = e.rj || {};
        open = {st: e.to, side: RJ_SIDE[e.to], d: e.date || '', by: e.by || '', why: j.why || '', cats: j.cats || [],
                fix: j.fix || '', due: j.due || '', ref: j.ref || '', from: e.from || ''};
        out.push(open);
      }
    });
    let cur = ''; try{ cur = String(effectiveReview(r) || ''); }catch(e){ cur = String(pick(r, AD.review) || ''); }
    if(open && cur !== open.st){ open.res = {d: '', by: '', note: '', to: cur}; open.fixDays = null; open = null; }
    if(!open && RJ_SIDE[cur]){
      /* ردی که پیش از این سامانه (بی‌تاریخچه) ثبت شده */
      out.push({st: cur, side: RJ_SIDE[cur], d: '', by: '', why: '', cats: [], fix: '', due: '', ref: '', legacy: true});
    }
    out.forEach((x, i) => {
      x.n = i + 1;
      if(!x.res){ x.live = true; x.days = x.d ? daysSince(x.d) : null; x.left = x.due ? -daysSince(x.due) : null; }
    });
    return out;
  }
  window.rjListOf = rjListOf;
  /* ردِ باز (سند الان رد شده است) */
  function rjOpenOf(r){ const L = rjListOf(r); const x = L[L.length - 1]; return x && x.live ? x : null; }
  window.rjOpenOf = rjOpenOf;
  /* تاریخ آخرین ورود به یک مرحله (برای شمارش روزهای مرحلهٔ جاری پس از ارسال دوباره) */
  function rvLastEnter(r, st){
    const lg = stageLogOf(r);
    for(let i = lg.length - 1; i >= 0; i--){ const e = lg[i]; if(e && !e.type && e.t !== 'notify' && e.to === st && e.date) return e.date; }
    return '';
  }

  let rjS = null;
  function rjModal(){
    let m = document.getElementById('rjModal');
    if(m) return m;
    m = document.createElement('div'); m.id = 'rjModal'; m.className = 'modal-bg rf-bg rj-bg'; m.hidden = true;
    m.innerHTML = '<div class="modal rf rj" role="dialog" aria-modal="true" aria-label="ثبت رد"></div>';
    document.body.appendChild(m);
    const done = v => { const S = rjS; rjS = null; m.hidden = true; if(S) S.res(v); };
    m.addEventListener('click', e => {
      if(!rjS) return;
      if(e.target === m || e.target.closest('[data-rjclose]')) return done(null);
      const c = e.target.closest('[data-rjcat]');
      if(c){ const v = c.dataset.rjcat; rjS.cats = rjS.cats.indexOf(v) !== -1 ? rjS.cats.filter(x => x !== v) : rjS.cats.concat([v]); c.classList.toggle('on'); c.setAttribute('aria-pressed', rjS.cats.indexOf(v) !== -1); rjFoot(); return; }
      const d = e.target.closest('[data-rjdue]');
      if(d){ rjS.dueN = +d.dataset.rjdue; rjS.box.querySelectorAll('[data-rjdue]').forEach(b => b.classList.toggle('on', +b.dataset.rjdue === rjS.dueN)); rjFoot(); return; }
      const p = e.target.closest('[data-rjp]');
      if(p){ rjS.fix = p.dataset.rjp; rjList(); rjFoot(); return; }
      if(e.target.closest('[data-rjgo]')){
        const er = rjCheck(); if(er){ rjFoot(er); return; }
        const S = rjS;
        if(S.mode === 'rs') return done({date: rjEn(S.date), note: S.note.trim()});
        return done({date: rjEn(S.date), why: S.why.trim(), cats: S.cats.slice(), fix: S.fix || '', ref: S.ref.trim(),
                     due: S.dueN ? normDate(faAddDays(rjEn(S.date), S.dueN)) : ''});
      }
    });
    m.addEventListener('input', e => {
      if(!rjS) return;
      const t = e.target;
      if(t.id === 'rjWhy') rjS.why = t.value;
      else if(t.id === 'rjNote') rjS.note = t.value;
      else if(t.id === 'rjRef') rjS.ref = t.value;
      else if(t.id === 'rjDate') rjS.date = t.value;
      else if(t.id === 'rjQ'){ rjS.q = t.value; rjList(); return; }
      else return;
      rjFoot();
    });
    m.addEventListener('change', e => { if(rjS && e.target.id === 'rjDate'){ rjS.date = e.target.value; rjFoot(); } });
    m.addEventListener('keydown', e => { if(e.key === 'Escape' && rjS) done(null); });
    return m;
  }
  /* خطای فرم؛ خالی یعنی آمادهٔ ثبت */
  function rjCheck(){
    const S = rjS, d = rjEn(S.date), today = todayShamsi();
    if(!d || !faToDate(d)) return 'تاریخ را درست وارد کنید (مثل ' + toFa(today) + ')';
    if(rjCmp(d, today) > 0) return 'تاریخ نمی‌تواند بعد از امروز باشد';
    if(S.min && rjCmp(d, S.min) < 0) return (S.mode === 'rs' ? 'ارسال دوباره نمی‌تواند پیش از تاریخ رد (' : 'رد نمی‌تواند پیش از ورود به این مرحله (') + toFa(admDate(S.min)) + ') باشد';
    if(S.mode === 'rj'){
      if(S.why.trim().length < 4 && !S.cats.length) return 'علت رد را انتخاب کنید یا شرح بندهای اصلاحی را بنویسید';
      if(S.why.trim().length < 4) return 'شرح بندهای اصلاحی را بنویسید تا اصلاح‌کننده بداند چه کند';
    }
    return '';
  }
  function rjListHtml(){
    const S = rjS, q = txNorm(S.q || '').toLowerCase();
    let names = listNames().slice();
    if(S.own && !names.some(n => nameKey(n) === nameKey(S.own))) names.push(S.own);
    if(q) names = names.filter(n => (txNorm(n) + ' ' + txNorm(roleOf(n))).toLowerCase().indexOf(q) !== -1);
    names.sort((a, b) => ((nameKey(b) === nameKey(S.fix)) - (nameKey(a) === nameKey(S.fix))) || ((nameKey(b) === nameKey(S.own)) - (nameKey(a) === nameKey(S.own))) || a.localeCompare(b, 'fa'));
    if(!names.length) return '<p class="rf-empty">کسی با این نام پیدا نشد.</p>';
    return names.slice(0, 60).map(n => {
      const on = S.fix && nameKey(S.fix) === nameKey(n), ow = S.own && nameKey(S.own) === nameKey(n);
      return '<button type="button" class="rf-pp' + (on ? ' on' : '') + '" data-rjp="' + esc(n) + '" aria-pressed="' + !!on + '"><span class="rf-av">' + rvAva(n) + '</span>'
        + '<span class="rf-pt"><b>' + esc(n) + '</b><small>' + esc(roleOf(n) || '—') + (ow ? ' · <em>تهیه‌کننده</em>' : '') + '</small></span>'
        + '<span class="rf-ck">' + (on ? RF_I.ok : '') + '</span></button>';
    }).join('');
  }
  function rjList(){ const l = rjS.box.querySelector('.rj-pl'); if(l) l.innerHTML = rjListHtml(); }
  function rjFoot(err){
    const S = rjS, box = S.box.querySelector('.rf-foot'); if(!box) return;
    const d = rjEn(S.date), bits = [];
    if(S.mode === 'rs'){
      const R = S.rj, fd = (R && R.d && d) ? faDiff(R.d, d) : null, lt = (R && R.due && d) ? faDiff(R.due, d) : null;
      if(fd != null && fd >= 0) bits.push('مدت اصلاح <b>' + (fd ? toFa(fd) + ' روز' : 'همان روز') + '</b>');
      if(lt != null) bits.push(lt > 0 ? '<b class="bad">' + toFa(lt) + ' روز دیرتر از مهلت</b>' : '<b class="ok">در مهلت</b>');
    }else{
      if(d) bits.push('رد در <b>' + esc(toFa(admDate(d))) + '</b>');
      if(S.fix) bits.push('اصلاح: <b>' + esc(S.fix) + '</b>');
      if(S.dueN && d) bits.push('مهلت تا <b>' + esc(toFa(admDate(normDate(faAddDays(d, S.dueN))))) + '</b>');
    }
    const due = S.box.querySelector('.rj-duet');
    if(due) due.textContent = (S.dueN && d) ? 'تا ' + toFa(admDate(normDate(faAddDays(d, S.dueN)))) : 'بدون مهلت';
    const e2 = err || '';
    box.innerHTML = '<div class="rf-sum">' + (bits.length ? bits.join('<i></i>') : '<span>—</span>') + (e2 ? '<span class="rf-warn">' + esc(e2) + '</span>' : '') + '</div>'
      + '<div class="rf-btns"><button type="button" class="mini" data-rjclose="1">انصراف</button>'
      + '<button type="button" class="send rf-go' + (S.mode === 'rj' ? ' rj-go' : '') + '" data-rjgo="1">' + (S.mode === 'rs' ? 'ارسال دوباره' : 'ثبت رد') + '</button></div>';
  }
  function rjPaint(){
    const S = rjS, box = S.box;
    const X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>';
    const head = '<div class="rf-head"><span class="rf-hic' + (S.mode === 'rj' ? ' rj-hic' : '') + '">' + (S.mode === 'rj' ? X : RF_I.flow) + '</span><div><b>'
      + (S.mode === 'rj' ? 'ثبت رد — ' + esc(S.cap) : 'ارسال دوباره پس از اصلاح — ' + esc(S.cap)) + '</b><small>' + esc(S.title) + '</small></div>'
      + '<button type="button" class="tx-x" data-rjclose="1" aria-label="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div>';
    const dateSec = '<div class="rj-row"><label class="rj-f"><u>' + (S.mode === 'rj' ? 'تاریخ رد' : 'تاریخ ارسال دوباره') + '</u>'
      + '<input type="text" id="rjDate" class="date-in" inputmode="numeric" value="' + esc(toFa(S.date)) + '" autocomplete="off">'
      + '<small>' + (S.min ? 'از ' + esc(toFa(admDate(S.min))) + ' تا امروز' : 'تا امروز') + '</small></label>'
      + (S.mode === 'rj' && S.side !== 'i' ? '<label class="rj-f"><u>شمارهٔ نامه یا مرجع</u><input type="text" id="rjRef" value="' + esc(S.ref) + '" placeholder="مثلاً ۱۴۰۵/ص/۲۳۱" autocomplete="off"><small>نامه‌ای که ' + (S.side === 'p' ? 'پیمانکار' : 'کارفرما') + ' با آن رد کرده</small></label>' : '')
      + '</div>';
    let body;
    if(S.mode === 'rs'){
      const R = S.rj || {};
      body = '<div class="rj-was"><span class="rj-tag">رد ' + toFa(R.n || 1) + ' · ' + RJ_SIDE_T[R.side || 'i'] + '</span>'
        + '<span>' + (R.d ? esc(toFa(admDate(R.d))) : 'تاریخ ثبت نشده') + (R.by ? ' · ' + esc(R.by) : '') + (R.due ? ' · مهلت ' + esc(toFa(admDate(R.due))) : '') + '</span>'
        + (R.why ? '<p>' + esc(R.why) + '</p>' : '') + (R.cats && R.cats.length ? '<span class="rj-cs">' + R.cats.map(c => '<i>' + esc(c) + '</i>').join('') + '</span>' : '') + '</div>'
        + dateSec
        + '<label class="rj-f rj-wide"><u>اصلاحات انجام‌شده</u><textarea id="rjNote" rows="3" placeholder="چه چیزهایی اصلاح شد؟ (برای بررسی‌کننده و سابقهٔ سند)">' + esc(S.note) + '</textarea></label>';
    }else{
      body = dateSec
        + '<div class="rj-f rj-wide"><u>علت رد</u><div class="rj-cats">' + RJ_CATS.map(c => '<button type="button" class="rj-c' + (S.cats.indexOf(c) !== -1 ? ' on' : '') + '" data-rjcat="' + esc(c) + '" aria-pressed="' + (S.cats.indexOf(c) !== -1) + '">' + esc(c) + '</button>').join('') + '</div></div>'
        + '<label class="rj-f rj-wide"><u>شرح رد و بندهای اصلاحی</u><textarea id="rjWhy" rows="3" placeholder="هر مورد در یک خط؛ مثلاً: مقدار بتن ردیف ۱۲ با صورتجلسه نمی‌خواند">' + esc(S.why) + '</textarea></label>'
        + '<div class="rj-f rj-wide"><u>مهلت اصلاح <b class="rj-duet"></b></u><div class="rj-dues">' + RJ_DUE.map(n => '<button type="button" class="rj-c' + (S.dueN === n ? ' on' : '') + '" data-rjdue="' + n + '">' + toFa(n) + ' روز</button>').join('')
        +   '<button type="button" class="rj-c' + (!S.dueN ? ' on' : '') + '" data-rjdue="0">بدون مهلت</button></div></div>'
        + '<div class="rj-f rj-wide"><u>برای اصلاح به</u><label class="rf-q">' + RF_I.search + '<input type="search" id="rjQ" placeholder="جست‌وجوی نام یا سمت…" autocomplete="off"></label>'
        +   '<div class="rf-list rj-pl">' + rjListHtml() + '</div></div>';
    }
    box.innerHTML = head + '<div class="rf-body">' + body + '</div><div class="rf-foot"></div>';
    rjFoot();
  }
  /* پرسش رد: {date, why, cats, fix, due, ref} یا null */
  function rjAsk(kind, row, val, hint){
    return new Promise(res => {
      const side = RJ_SIDE[val] || 'i';
      const own = String(pick(row, AD_OWNER[kind] || AD_OWNER.statement) || '').trim();
      let min = ''; try{ const back = RJ_BACK[val]; min = rvLastEnter(row, back) || (side === 'i' ? rvStartOf(row, 'rvIS') : side === 'p' ? rvStartOf(row, 'rvPS') : rvStartOf(row, 'rvCS')) || ''; }catch(e){}
      if(min && rjCmp(min, todayShamsi()) > 0) min = '';
      const m = rjModal();
      rjS = {res, mode: 'rj', kind, side, cap: 'بررسی ' + RJ_SIDE_T[side], title: rfTitle(kind, row), date: todayShamsi(), min: rjEn(min),
             why: hint || '', cats: [], ref: '', fix: own, own, q: '', dueN: side === 'i' ? 3 : 7, note: '', box: m.querySelector('.rj')};
      document.body.appendChild(m); m.hidden = false; rjPaint();
      setTimeout(() => { const t = document.getElementById('rjWhy'); if(t && window.matchMedia('(min-width:700px)').matches) t.focus(); }, 60);
    });
  }
  /* پرسش ارسال دوباره: {date, note} یا null */
  function rsAsk(kind, row, rj){
    return new Promise(res => {
      const m = rjModal();
      rjS = {res, mode: 'rs', kind, side: rj ? rj.side : 'i', cap: 'بررسی ' + RJ_SIDE_T[rj ? rj.side : 'i'], title: rfTitle(kind, row), date: todayShamsi(),
             min: rj && rj.d ? rjEn(rj.d) : '', rj, note: '', why: '', cats: [], ref: '', q: '', box: m.querySelector('.rj')};
      document.body.appendChild(m); m.hidden = false; rjPaint();
      setTimeout(() => { const t = document.getElementById('rjNote'); if(t && window.matchMedia('(min-width:700px)').matches) t.focus(); }, 60);
    });
  }
  window.rjAsk = rjAsk; window.rsAsk = rsAsk;
  /* ورودِ تاریخچه برای این تغییر را پیدا یا می‌سازد و اطلاعات تکمیلی را رویش می‌گذارد */
  function rjStampLog(row, values, prev, nv, date, extra){
    let lg = Array.isArray(values['rvStageLog']) ? values['rvStageLog'].slice() : null;
    if(!lg){ const st = reviewStamp(values.__kind || 'statement', row, nv, ''); Object.keys(st).forEach(k => { if(values[k] === undefined) values[k] = st[k]; }); lg = Array.isArray(values['rvStageLog']) ? values['rvStageLog'].slice() : stageLogOf(row).slice(); }
    let at = -1;
    for(let i = lg.length - 1; i >= 0; i--){ const e = lg[i]; if(e && !e.type && e.t !== 'notify' && e.to === nv){ at = i; break; } if(i < lg.length - 4) break; }
    const base = {from: prev, to: nv, date: date, by: activeUserName()};
    if(at === -1){ lg.push(Object.assign(base, extra)); }
    else lg[at] = Object.assign({}, lg[at], {date: date}, extra);
    values['rvStageLog'] = lg.slice(-80);
    delete values.__kind;
    return values;
  }
  function rjApply(kind, row, v, nv, ans){
    const out = Object.assign({}, v, {__kind: kind});
    const prev = String(pick(row, AD.review) || '');
    if(out['rvStageLog'] == null) Object.assign(out, reviewStamp(kind, row, nv, ''));
    if(out['rvDone'] == null) try{ Object.assign(out, stageSideValues(kind, row, nv)); }catch(e){}
    rjStampLog(row, out, prev, nv, ans.date, {rj: {why: ans.why, cats: ans.cats, fix: ans.fix, due: ans.due, ref: ans.ref}});
    if(ans.fix) out[(AD_OWNER[kind] || AD_OWNER.statement)[0]] = ans.fix;
    return out;
  }
  function rsApply(kind, row, v, nv, ans){
    const out = Object.assign({}, v, {__kind: kind});
    const prev = String(pick(row, AD.review) || '');
    if(out['rvStageLog'] == null) Object.assign(out, reviewStamp(kind, row, nv, ''));
    rjStampLog(row, out, prev, nv, ans.date, {rs: {note: ans.note}});
    return out;
  }
  window.rjApply = rjApply; window.rsApply = rsApply;
  /* پس از ثبت رد: اصلاح‌کننده (و تهیه‌کنندهٔ قبلی اگر فرق دارد) یادداشت رد را در نظرهای همان سند می‌گیرند */
  async function rjNotify(kind, id, row, nv, ans){
    const me = activeUserName(), side = RJ_SIDE[nv] || 'i';
    const title = rfTitle(kind, row);
    const msg = (side === 'i' ? me + ' در بررسی داخلی رد کرد' : (side === 'p' ? 'پیمانکار' : 'کارفرما') + ' رد کرد (ثبت: ' + me + ')')
      + (ans.ref ? ' — نامهٔ ' + ans.ref : '')
      + (ans.cats && ans.cats.length ? ' — ' + ans.cats.join('، ') : '')
      + (ans.why ? ': ' + ans.why : '')
      + (ans.fix ? ' — اصلاح: ' + ans.fix : '')
      + (ans.due ? ' — مهلت تا ' + toFa(admDate(ans.due)) : '');
    const own = String(pick(row, AD_OWNER[kind] || AD_OWNER.statement) || '').trim();
    const to = [];
    [ans.fix, own].forEach(n => { if(n && nameKey(n) !== nameKey(me) && !to.some(x => nameKey(x) === nameKey(n))) to.push(n); });
    for(const w of (to.length ? to : [''])){
      try{ await nudgeTo(w, COMMENT_KIND, String(kind) + CM_SEP + '' + CM_SEP + title, msg, id, {raw: 1, from: me}); }catch(e){}
    }
    try{ if(typeof invalidateNudges === 'function') invalidateNudges(); }catch(e){}
  }
  async function rsNotify(kind, id, row, rj, ans){
    const me = activeUserName();
    const who = new Set();
    const L = [];
    if(rj && rj.by && nameKey(rj.by) !== nameKey(me)) L.push(rj.by);
    try{ if(rj && rj.side === 'i') reviewersOf(row).forEach(n => { if(nameKey(n) !== nameKey(me)) L.push(n); }); }catch(e){}
    const msg = me + ' پس از اصلاح دوباره فرستاد' + (rj ? ' (رد ' + toFa(rj.n) + ')' : '') + (ans.note ? ': ' + ans.note : '.');
    for(const w of L){ const k = nameKey(w); if(who.has(k)) continue; who.add(k);
      try{ await nudgeTo(w, COMMENT_KIND, String(kind) + CM_SEP + '' + CM_SEP + rfTitle(kind, row), msg, id, {raw: 1, from: me}); }catch(e){} }
    try{ if(typeof invalidateNudges === 'function') invalidateNudges(); }catch(e){}
  }
  window.rjNotify = rjNotify; window.rsNotify = rsNotify;

  /* ====== دفتر ردها زیر نمودار گردش ====== */
  function rjRegHtml(kind, r){
    let L = []; try{ L = rjListOf(r); }catch(e){}
    if(!L.length) return '';
    const fixed = L.filter(x => x.res && x.fixDays != null && x.fixDays >= 0);
    const avg = fixed.length ? Math.round(fixed.reduce((a, x) => a + x.fixDays, 0) / fixed.length) : null;
    const bySide = {i: 0, p: 0, c: 0}; L.forEach(x => bySide[x.side]++);
    const head = '<div class="rjr-h"><b>سوابق رد و اصلاح</b><span>' + toFa(L.length) + ' رد'
      + ['i', 'p', 'c'].filter(k => bySide[k]).map(k => ' · ' + RJ_SIDE_T[k] + ' ' + toFa(bySide[k])).join('')
      + (avg != null ? ' · میانگین اصلاح ' + (avg ? toFa(avg) + ' روز' : 'همان روز') : '') + '</span></div>';
    const row = x => {
      let st, tone;
      if(x.live){
        const over = x.left != null && x.left < 0;
        tone = over ? 'bad' : (x.left != null && x.left <= 1 ? 'warn' : 'run');
        st = 'در حال اصلاح' + (x.fix ? ' نزد ' + esc(x.fix) : '') + (x.days != null ? ' · ' + (x.days ? toFa(x.days) + ' روز' : 'از امروز') : '')
          + (x.due ? (over ? ' · <b>' + toFa(-x.left) + ' روز از مهلت گذشته</b>' : x.left === 0 ? ' · مهلت امروز' : ' · ' + toFa(x.left) + ' روز تا مهلت') : '');
      }else if(x.res && x.res.d){
        tone = (x.lateBy != null && x.lateBy > 0) ? 'warn' : 'ok';
        st = (x.res.to === RJ_BACK[x.st] || /^بررسی/.test(x.res.to) ? 'دوباره فرستاده شد ' : esc(x.res.to) + ' ') + esc(toFa(admDate(x.res.d)))
          + (x.fixDays != null && x.fixDays >= 0 ? ' · اصلاح در ' + (x.fixDays ? toFa(x.fixDays) + ' روز' : 'همان روز') : '')
          + (x.lateBy != null && x.lateBy > 0 ? ' · ' + toFa(x.lateBy) + ' روز دیرتر از مهلت' : x.due ? ' · در مهلت' : '')
          + (x.res.by ? ' · ' + esc(x.res.by) : '');
      }else{ tone = 'mu'; st = 'بسته شد' + (x.res && x.res.to ? ' (' + esc(x.res.to) + ')' : ''); }
      return '<li class="rjr-i t-' + tone + '"><span class="rjr-n"><b>' + toFa(x.n) + '</b><small>' + RJ_SIDE_T[x.side] + '</small></span>'
        + '<div class="rjr-b"><div class="rjr-t"><span class="rjr-d">' + (x.d ? esc(toFa(admDate(x.d))) : 'تاریخ ثبت نشده') + '</span>'
        + (x.by ? '<span class="rjr-by">' + avatarHtml(x.by, '', true) + esc(x.by) + '</span>' : '')
        + (x.ref ? '<span class="rjr-ref">نامهٔ <bdi>' + esc(x.ref) + '</bdi></span>' : '') + '</div>'
        + (x.cats && x.cats.length ? '<div class="rjr-cs">' + x.cats.map(c => '<i>' + esc(c) + '</i>').join('') + '</div>' : '')
        + (x.why ? '<p class="rjr-w">' + esc(x.why).replace(/\n/g, '<br>') + '</p>' : (x.legacy || !x.d ? '' : '<p class="rjr-w mu">شرحی ثبت نشده</p>'))
        + (x.res && x.res.note ? '<p class="rjr-fx"><u>اصلاحات:</u> ' + esc(x.res.note).replace(/\n/g, '<br>') + '</p>' : '')
        + '<div class="rjr-s"><i></i>' + st + '</div></div></li>';
    };
    return '<div class="rjr">' + head + '<ol class="rjr-l">' + L.slice().reverse().map(row).join('') + '</ol></div>';
  }
  window.rjRegHtml = rjRegHtml;

  window.rvSaveDone = rvSaveDone;
  async function rvSaveDone(kind, id, row, nextArr){
    const who = reviewersOf(row);
    const doneKeys = new Set(nextArr.map(nameKey));
    const all = who.length > 0 && who.every(n => doneKeys.has(nameKey(n)));
    const values = {'rvDone': nextArr.join('|')};
    const curSt = String(pick(row,AD.review) || '');
    /* زنجیره: اگر پلهٔ بعدی تعیین شده، دور تازه با همان نفر؛ نه «تأیید داخلی» */
    const lvl = rvLevelOf(row);
    let nx = (all && (curSt === 'بررسی داخلی' || curSt === 'رد داخلی')) ? rvNextStep(lvl, who) : null;
    /* آخرین تأییدکننده خودش انتخاب می‌کند مورد دست چه کسی برود */
    if(all && (curSt === 'بررسی داخلی' || curSt === 'رد داخلی')){
      const ch = await hoAsk(kind, row, who, nx);
      if(!ch) return false;                          // انصراف: هیچ چیز ثبت نمی‌شود
      if(ch.fin) nx = null;
      else{
        const ci = rvChain.steps.findIndex(st => nameKey(st.name) === nameKey(ch.name));
        nx = ci !== -1 ? {i: ci + 1, s: rvChain.steps[ci]}
                       : {i: lvl, s: {name: ch.name, label: roleOf(ch.name) || 'بررسی'}};
      }
    }
    if(nx){
      const today = todayShamsi(), me = activeUserName();
      const log = stageLogOf(row);
      const nPrev = log.filter(e => e && e.type === 'rv-round').length;
      let curStart = pick(row,['rvISent']) || '', curStep = '';
      for(let q = log.length - 1; q >= 0; q--){ if(log[q] && log[q].type === 'rv-start'){ curStart = log[q].date || curStart; curStep = log[q].step || ''; break; } }
      const label = rvStepLabel(nx.s);
      values['rvWho'] = nx.s.name;
      values['rvDone'] = '';
      values['rvStageLog'] = log.concat([
        {type:'rv-round', n: nPrev + 1, who: who, done: nextArr.slice(), from: curStart, to: today, days: faDiff(curStart, today),
         by: me, lvl: lvl, step: curStep || (lvl ? rvStepLabel(rvChain.steps[lvl - 1]) : 'مسئولین بررسی')},
        {type:'rv-start', n: nPrev + 2, date: today, who: [nx.s.name], by: me, lvl: nx.i, step: label}
      ]).slice(-60);
      if(curSt === 'رد داخلی'){ values['وضعیت رسیدگی'] = 'بررسی داخلی'; }
      const ok = await sendAction({action:'update', target:kind, id:id, values: values, __rjSkip: true});
      if(!ok){ showDialog('err','ثبت نشد', lastServerError || 'دوباره تلاش کنید.'); lastServerError = ''; return false; }
      try{ await notifyNewReviewers(kind, id, [nx.s.name], [nx.s.name]); }catch(e){}
      showDialog('ok','سپرده شد به ' + nx.s.name,
        'مورد برای بررسی به ' + nx.s.name + ' (' + label + ') رسید و برایش اعلان رفت. وقتی او تأیید کند، خودش انتخاب می‌کند دست چه کسی برود.');
      clearNetCache();
      setTimeout(loadAdmin, 300);
      return true;
    }
    if(all && (curSt === 'بررسی داخلی' || curSt === 'رد داخلی')){
      values['وضعیت رسیدگی'] = 'تأیید داخلی';
      try{ Object.assign(values, reviewStamp(kind, row, 'تأیید داخلی', '')); }catch(e){}
      try{ Object.assign(values, stageSideValues(kind, row, 'تأیید داخلی')); }catch(e){}
      values['rvDone'] = nextArr.join('|');
    }
    const ok = await sendAction({action:'update', target:kind, id:id, values: values});
    if(!ok){
      showDialog('err','ثبت نشد',
        lastServerError || 'اگر ستون reviewers_done ساخته نشده، فایل SQL را اجرا کنید.');
      lastServerError = '';
      return false;
    }
    if(all){
      showDialog('ok','تأیید داخلی',
        'همهٔ مسئولین بررسی تیک زدند، پس وضعیت این مورد «تأیید داخلی» شد.');
    }
    clearNetCache();
    setTimeout(loadAdmin, 300);
    return true;
  }

  /* تلنگر یک‌باره به کسی که تازه مسئول بررسی شده. یادآوریِ ماندگار
     کار اعلانِ زندهٔ buildAlerts است، نه این. */
  /* هر کس برای بررسی داخلی ابلاغ شود همان روز اعلان مستقیم می‌گیرد (از هر مسیر: منوی سریع، فرم ویرایش، زنجیره)؛
     یک بار در روز برای هر نفر و هر مورد. نظر خودکار «… ابلاغ کرد» دیگر ساخته نمی‌شود. */
  const rvNotified = new Set();
  async function notifyNewReviewers(kind, id, added, allNames){
    if(!added || !added.length) return;
    const me = activeUserName(), day = todayShamsi();
    const r = rowMap.get(id, kind) || {};
    const title = (kind === 'statement')
      ? ('صورت وضعیت ' + (pick(r,AD.sNo) || '') + ' — ' + (pick(r,AD.sParty) || ''))
      : (ctLbl(r) + ' — ' + (pick(r,AD.cTitle) || ''));
    const msg = me + ' بررسی داخلی این مورد را به شما سپرد.';
    for(const w of added){
      if(!w || nameKey(w) === nameKey(me)) continue;
      const k = [kind, id, nameKey(w), day].join('|'); if(rvNotified.has(k)) continue;
      let dup = false; try{ dup = ((typeof nudgeCache !== 'undefined' ? nudgeCache.rows : []) || []).some(x => String(pick(x,N.itemId) || '') === String(id) && nameKey(pick(x,N.to)) === nameKey(w) && /بررسی داخلی این مورد را به شما سپرد/.test(String(pick(x,N.msg) || '')) && dayKey(pick(x,N.date)) === dayKey(day)); }catch(e){}
      rvNotified.add(k); if(dup) continue;
      try{ await nudgeTo(w, kind, title, msg, id, {from: me, date: day}); }catch(e){}
    }
    if(typeof invalidateNudges === 'function') invalidateNudges();
  }




