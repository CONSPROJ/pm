  /* ====== لیست فعالیت: نمای فهرستی و کارتی ======
     مثل بخش اداری: فهرستی (پایه) هر کار را در یک سطر نشان می‌دهد و با
     لمس، همان کارت کامل زیرش باز می‌شود؛ کارتی همه را باز نشان می‌دهد. */
  let taskView = 'list';
  try{ const tv = localStorage.getItem(pjLs('taskView')); if(tv === 'card' || tv === 'list') taskView = tv; }catch(e){}
  /* دسته‌بندی لیست فعالیت: پرسنل (مسئول)، پیمانکار، یا طبقه */
  /* دسته‌بندی همیشه با کاشی‌هاست (افراد، کارفرما، مشاور، پیمانکاران، طبقه)؛ دکمه‌های جدا حذف شد */
  let taskGroup = 'person';
  let tfrScope = false;
  const tfrCards = new Map();   // کارت کامل هر سطر؛ فقط با باز شدن سطر ساخته می‌شود
  let tfrSeq = 0;
  const TFR_AR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
  function tfrDue(r, st){
    if(st.cls === 'done') return {t:'', c:''};
    /* سند اداری‌ای که نزد پیمانکار یا کارفرماست، از دست ما خارج است؛
       شمارش معکوس تا موعد اینجا گمراه‌کننده بود («۱۷۰ روز مانده» برای
       سندی که مدت‌هاست نزد کارفرماست). مدت ماندن نزد آن‌ها نشان داده می‌شود. */
    if(r && r.__admRow && (r.__admKind === 'statement' || r.__admKind === 'contract')){
      let rv = '';
      try{ rv = String(effectiveReview(r.__admRow) || ''); }catch(e){}
      const sk = MS_STAGE[rv] || '';
      if(sk === 'c' || sk === 'p'){
        const since = rvStartOf(r.__admRow, sk === 'c' ? 'rvCS' : 'rvPS');
        const g = since ? daysSince(since) : null;
        return {t: 'نزد ' + (sk === 'c' ? 'کارفرما' : 'پیمانکار') + (g != null && g >= 0 ? ' ' + toFa(g) + ' روز' : ''), c: 'mute'};
      }
      if(sk === 'ok' || sk === 'pay') return {t:'', c:''};
    }
    const due = pick(r,T.due);
    const dl = due ? daysSince(due) : null;
    if(dl == null){
      const ag = pick(r,T.start) ? daysSince(pick(r,T.start)) : null;
      return (ag != null && ag >= 0) ? {t: faDur(ag) + ' از ابلاغ', c: ag > 30 ? 'warn' : 'mute'} : {t:'', c:''};
    }
    if(dl > 0) return {t: faDur(dl) + ' گذشته', c:'bad'};
    if(dl === 0) return {t:'امروز', c:'warn'};
    return {t: faDur(-dl) + ' مانده', c: (-dl <= 3 ? 'warn' : 'ok')};
  }
  function tfrStatusHtml(st){
    return '<span class="tfr-chip ' + st.cls + '"><i></i>' + esc(st.label) + '</span>';
  }

  /* ====== رشته و پیوستگی فعالیت‌ها، و ویرایش از روی کارت ======
     رشته (ابنیه، مکانیکال، …) در ستون category و پیش‌نیازها مثل برنامهٔ
     زمان‌بندی در ستون deps ذخیره می‌شوند: [{id, t:'FS'|'SS'|'FF'|'SF', lag}].
     فهرست رشته‌ها پیش‌فرض دارد و هر رشتهٔ تازه در جدول lists هم ثبت می‌شود. */
  const TK_CAT_KIND = 'رشتهٔ فعالیت';
  const TK_CAT_DEF = ['ابنیه','سازه','معماری','مکانیکال','الکتریکال','نازک‌کاری','نما','محوطه'];
  let tkCatList = TK_CAT_DEF.slice();
  /* دیسیپلین‌هایی که در بخش «دیسیپلین‌ها» حذف یا با دیگری یکی شده‌اند */
  const TK_CAT_HIDE = 'رشتهٔ حذف‌شده';
  let tkCatHidden = new Set();
  function tkCatLoad(lists){
    const extra = ((lists && lists[TK_CAT_KIND]) || []).map(x => String(x).trim()).filter(Boolean);
    if(lists && lists[TK_CAT_HIDE]) tkCatHidden = new Set(lists[TK_CAT_HIDE].map(x => String(x).trim()).filter(Boolean));
    tkCatList = Array.from(new Set(TK_CAT_DEF.concat(extra))).filter(x => !tkCatHidden.has(x));
    pdMap = new Map();
    ((lists && lists[PD_KIND]) || []).forEach(v => { const [n, d] = String(v).split('¦'); if(n && d) pdMap.set(nameKey(n.trim()), d.trim()); });
    try{ daLoad(lists); }catch(e){}
  }
  /* رشتهٔ هر نفر (ابنیه، مکانیکال، …) که ادمین جلوی نامش در لیست فعالیت ثبت می‌کند */
  const PD_KIND = 'رشتهٔ افراد';
  let pdMap = new Map();
  const pdOf = n => pdMap.get(nameKey(n || '')) || '';
  function pdChipHtml(n){
    const d = pdOf(n), adm = (function(){ try{ return isAdminUser(); }catch(e){ return false; } })();
    if(!d && !adm) return '';
    return '<span class="tkp-disc' + (d ? '' : ' add') + '"' + (d ? ' style="--c:' + tkCatColor(d) + '"' : '')
      + (adm ? ' data-pdset="' + esc(n) + '" role="button" tabindex="0" title="تعیین رشته"' : '') + '>' + esc(d || '+ رشته') + '</span>';
  }
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-pdset]');
    if(!b) return;
    e.preventDefault(); e.stopPropagation();
    const name = b.dataset.pdset, cur = pdOf(name);
    let m = document.getElementById('pdModal');
    if(!m){ m = document.createElement('div'); m.id = 'pdModal'; m.className = 'modal-bg ho-bg'; m.hidden = true;
      m.innerHTML = '<div class="modal rf pdm" role="dialog" aria-modal="true"></div>'; document.body.appendChild(m); }
    const box = m.querySelector('.pdm');
    box.innerHTML = '<div class="rf-head"><span class="rf-hic">' + avatarHtml(name, '', true) + '</span><div><b>رشتهٔ ' + esc(name) + '</b><small>' + esc(roleOf(name) || '') + '</small></div>'
      + '<button type="button" class="tx-x" data-pdx="1" aria-label="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div>'
      + '<div class="rf-body"><div class="te-cats">' + tkCatsAll().map(c => '<button type="button" class="te-cat' + (c === cur ? ' on' : '') + '" data-pdv="' + esc(c) + '" style="--c:' + tkCatColor(c) + '">' + esc(c) + '</button>').join('') + '</div>'
      + '<div class="te-catnew"><input type="text" id="pdNew" placeholder="رشتهٔ دیگر…"><button type="button" class="mini" data-pdv="__new">ثبت</button></div>'
      + (cur ? '<button type="button" class="te-add" data-pdv="">برداشتن رشته</button>' : '') + '</div>';
    m.hidden = false;
    m.onclick = async ev => {
      if(ev.target === m || ev.target.closest('[data-pdx]')){ m.hidden = true; return; }
      const v0 = ev.target.closest('[data-pdv]'); if(!v0) return;
      let v = v0.dataset.pdv;
      if(v === '__new'){ v = String((m.querySelector('#pdNew') || {}).value || '').trim(); if(!v) return; }
      if(v) pdMap.set(nameKey(name), v); else pdMap.delete(nameKey(name));
      m.hidden = true;
      const rows = []; pdMap.forEach((d, k) => { const nm = (listNames().find(x => nameKey(x) === k)) || (k === nameKey(name) ? name : k); rows.push(nm + '¦' + d); });
      try{ await zmSaveKind(PD_KIND, rows); }catch(err){ showDialog('err','ثبت نشد', friendlyErr(err)); }
      try{ applyTaskFilters(); }catch(err){}
    };
  }, true);
  function tkCatsAll(){
    const used = (typeof tasksAll !== 'undefined' ? tasksAll : []).map(r => String(pick(r,T.cat) || '').trim()).filter(Boolean);
    return Array.from(new Set(tkCatList.concat(used)));
  }
  const TK_CAT_COLORS = ['#2f6f8f','#b0631c','#6b4fb8','#2a8a6a','#b8456b','#7a7a1f','#3f62c4','#8a5a3c'];
  function tkCatColor(c){
    const i = tkCatsAll().indexOf(String(c || ''));
    let h = 0; String(c || '').split('').forEach(ch => { h = (h * 31 + ch.charCodeAt(0)) >>> 0; });
    return TK_CAT_COLORS[(i >= 0 ? i : h) % TK_CAT_COLORS.length];
  }
  /* ====== دیسیپلین خودکار ======
     دیسیپلین هر پیمانکار از روی تخصص‌هایش (پرونده + همهٔ گزارش‌های روزانه) و
     دیسیپلین هر نفر از روی سمتش، خودکار تعیین و به‌روز می‌شود. هر تعیین خودکار
     در «دیسیپلین خودکار» ثبت می‌شود؛ اگر کسی دستی دیسیپلین دیگری بگذارد،
     مقدار دستی محترم است و دیگر خودکار عوض نمی‌شود. */
  const DA_KIND = 'دیسیپلین خودکار', DA_SEP = '¦';
  let daMap = new Map();          // 'p:key' | 'c:key' → دیسیپلینی که خودکار گذاشته شد
  let daDone = false, daBusy = false;
  const daNorm = t => String(t || '').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[\u200c\u200f\u0654\u064b-\u065f]/g, ' ').replace(/أ/g, 'ا').replace(/\s+/g, ' ').trim();
  /* ترتیب مهم است: «سنگ نما» نما است نه نازک‌کاری، «لوله‌کش گاز» مکانیکال */
  const DA_RULES = [
    {k:'الکتریکال', n:/الکتریکال|برق/, w:/برق|الکتر|کابل|سیم ?کش|روشنایی|تابلو|جریان ضعیف|دوربین|اعلام حریق|ارتینگ|ژنراتور|\bups\b|نورپرداز/i},
    {k:'مکانیکال', n:/مکانیکال|مکانیک|تاسیسات|تآسیسات/, w:/مکانیک|تاسیسات|تآسیسات|لوله|کانال ?کش|کانال|داکت|هواساز|چیلر|موتورخانه|آبرسان|فاضلاب|گازکش|گاز|اسپرینکلر|آتش ?نشان|اطفا|تهویه|فن ?کویل|پمپ|آسانسور|بالابر|سرمایش|گرمایش|شوفاژ|رادیاتور|hvac|عایق ?کار ?لوله/i},
    {k:'نما', n:/نما/, w:/نما|کرتین|شیشه|کامپوزیت|اسکوپ|آلومینیوم|upvc|یو ?پی ?وی ?سی|لوور|اسپایدر/i},
    {k:'سازه', n:/سازه/, w:/سازه|اسکلت|بتن|آرماتور|قالب ?بند|قالب|جوشکار|جوش|آهنگر|فلزکار|شمع|نیلینگ|انکراژ|فونداسیون|عمران|دیوار حائل|خاکبردار|گودبردار/i},
    {k:'نازک‌کاری', n:/نازک/, w:/نازک|گچ|کاشی|سرامیک|نقاش|رنگ|کف ?پوش|سقف کاذب|کناف|کابینت|درب|در و پنجره|پنجره|لمینت|پارکت|موزاییک|سنگ ?کار|سنگ کف|سنگ|اپوکسی|بتونه|کاغذ دیواری|نجار|سفیدکاری|پلاستر|پرداخت/i},
    {k:'معماری', n:/معماری/, w:/معمار|طراحی داخلی|دکوراسیون/i},
    {k:'محوطه', n:/محوطه/, w:/محوطه|فضای سبز|باغبان|آسفالت|جدول ?گذار|زهکش|حصار/i},
    {k:'ابنیه', n:/ابنیه/, w:/ابنیه|بنا|بنایی|آجر|بلوک|سفت ?کار|ایزوگام|عایق|تیغه|دیوار ?چین|اندود/i}
  ];
  /* نام دیسیپلین در فهرست خود پروژه (اگر «تأسیسات مکانیکی» دارند، همان) */
  function daTarget(rule){
    const all = tkCatsAll().filter(x => !tkCatHidden.has(x));
    return all.find(x => x === rule.k) || all.find(x => rule.n.test(daNorm(x))) || rule.k;
  }
  /* بهترین دیسیپلین برای چند متن (تخصص‌ها یا سمت): بیشترین تطابق، به ترتیب قواعد */
  function daGuess(texts){
    const score = new Map();
    (texts || []).forEach(t => {
      const x = daNorm(t); if(!x) return;
      const r = DA_RULES.find(r0 => r0.w.test(x));
      if(r) score.set(r, (score.get(r) || 0) + 1);
    });
    let best = null, bs = 0;
    DA_RULES.forEach(r => { const v = score.get(r) || 0; if(v > bs){ bs = v; best = r; } });
    return best ? daTarget(best) : '';
  }
  function daLoad(lists){
    daMap = new Map();
    ((lists && lists[DA_KIND]) || []).forEach(v => { const a = String(v).split(DA_SEP); if(a.length >= 3 && a[2]) daMap.set(a[0] + ':' + nameKey(a[1]), a[2].trim()); });
    if(!daDone) setTimeout(() => { const go = () => { try{ daRun(false); }catch(e){} }; if(window.requestIdleCallback) requestIdleCallback(go, {timeout: 15000}); else go(); }, 25000);
  }
  /* همه را می‌بیند و فقط خالی‌ها و تعیین‌های خودکارِ قبلی را به‌روز می‌کند */
  async function daRun(report){
    if(daBusy) return null;
    try{ if(!isAdminUser()) return null; }catch(e){ return null; }
    daBusy = true;
    const out = {p: [], c: [], kept: 0};
    try{
      try{ await mtLoadAllNames(); }catch(e){}
      const rows = [];
      /* افراد پروژه: از روی سمت */
      let pdTouched = false;
      (listNames() || []).forEach(n => {
        let isCtr = false; try{ isCtr = isContractorPerson(n); }catch(e){}
        if(isCtr) return;
        const want = daGuess([roleOf(n) || '']);
        const key = 'p:' + nameKey(n), cur = pdOf(n), was = daMap.get(key);
        if(cur && cur !== was){ out.kept++; return; }            // دستی
        if(want && want !== cur){ pdMap.set(nameKey(n), want); pdTouched = true; out.p.push([n, want]); }
        if(want) rows.push('p' + DA_SEP + n + DA_SEP + want);
        else if(cur && cur === was){ rows.push('p' + DA_SEP + n + DA_SEP + cur); }
      });
      /* پیمانکاران: از روی تخصص‌های پرونده و گزارش‌ها */
      const sk = new Map();
      const addSk = (n, s) => { let c = n; try{ c = ctrCanon(canonicalName(n)); }catch(e){} c = String(c || '').trim(); if(!c) return; try{ if(ctrIsHidden(c)) return; }catch(e){}
        if(!sk.has(c)) sk.set(c, []); if(s) sk.get(c).push(s); };
      try{ mtNameSkills().forEach((set, n) => set.forEach(s => addSk(n, s))); }catch(e){}
      ctrContacts.forEach(c => { if(c.t && c.t !== 'ctr') return; ctrTagsOf(c.s).forEach(s => addSk(c.name, s)); });
      for(const [n, list] of sk){
        /* اگر تخصص‌ها چیزی نگفتند، نام خود پیمانکار (مثلاً «تأسیسات فلانی») */
        const want = daGuess(list) || daGuess([n]);
        const o = ctrContactOf(n), cur = String((o && o.d) || '').trim(), key = 'c:' + nameKey(n), was = daMap.get(key);
        if(o && o.t && o.t !== 'ctr') continue;
        if(cur && cur !== was){ out.kept++; continue; }
        if(want && want !== cur){
          const cp = Object.assign({}, o || {}, {d: want}); delete cp.name;
          try{ await ctrContactSave((o && o.name) || n, cp); out.c.push([n, want]); }catch(e){ continue; }
        }
        if(want) rows.push('c' + DA_SEP + ((o && o.name) || n) + DA_SEP + want);
        else if(cur && cur === was) rows.push('c' + DA_SEP + ((o && o.name) || n) + DA_SEP + cur);
      }
      if(pdTouched){
        const pr = []; pdMap.forEach((d, k) => { const nm = (listNames().find(x => nameKey(x) === k)) || k; pr.push(nm + '¦' + d); });
        await zmSaveKind(PD_KIND, pr);
      }
      const old = Array.from(daMap.entries()).map(([k, v]) => k + v).sort().join('|');
      daMap = new Map(); rows.forEach(v => { const a = v.split(DA_SEP); daMap.set(a[0] + ':' + nameKey(a[1]), a[2]); });
      if(Array.from(daMap.entries()).map(([k, v]) => k + v).sort().join('|') !== old) await zmSaveKind(DA_KIND, rows);
      daDone = true;
      if(out.p.length || out.c.length){
        try{ ctrInvalidate(); }catch(e){}
        try{ applyTaskFilters(); }catch(e){}
        try{ ctcRepaint(); }catch(e){}
        try{ const dk = 'siteLogM.discToast'; if(localStorage.getItem(dk) !== todayShamsi()){ localStorage.setItem(dk, todayShamsi()); shrToast('دیسیپلین ' + [out.p.length ? toFa(out.p.length) + ' نفر' : '', out.c.length ? toFa(out.c.length) + ' پیمانکار' : ''].filter(Boolean).join(' و ') + ' خودکار به‌روز شد'); } }catch(e){}
      }else if(report){ try{ shrToast('همهٔ دیسیپلین‌ها به‌روز است'); }catch(e){} }
    }catch(e){ if(report) showDialog('err', 'به‌روزرسانی نشد', friendlyErr(e)); }
    daBusy = false;
    return out;
  }
  window.daRun = daRun; window.daGuess = daGuess;
  const canEditTask = () => { try{ return canAny('task.edit', 'adm.editAny'); }catch(e){ return false; } };
  const canAddTask = () => { try{ return canAny('task.add'); }catch(e){ return false; } };
  const TK_DEP_T = {FS:'پایان به شروع', SS:'شروع به شروع', FF:'پایان به پایان', SF:'شروع به پایان'};
  function tkDepsOf(r){
    if(!r) return [];
    let v = null;
    for(const k of ['پیش‌نیازها','deps']){ if(r[k] != null && r[k] !== ''){ v = r[k]; break; } }
    if(typeof v === 'string'){ try{ v = JSON.parse(v); }catch(e){ v = []; } }
    return Array.isArray(v) ? v.filter(d => d && d.id).map(d => ({id: String(d.id), t: TK_DEP_T[d.t] ? d.t : 'FS', lag: +d.lag || 0})) : [];
  }
  /* تاریخ شروع واقعی: تاریخ ابلاغ اگر کار شروع شده یا تمام است */
  function tkStarted(r){ try{ const c = taskStatus(r).cls; return c === 'doing' || c === 'done'; }catch(e){ return false; } }
  function tkFinished(r){ try{ return taskStatus(r).cls === 'done'; }catch(e){ return false; } }
  function tkDoneDate(r){ return faDateOf(pick(r,['تاریخ تکمیل']) || '') || ''; }
  function tkAddDays(fa, n){ const d = faToDate(fa); if(!d) return ''; d.setDate(d.getDate() + n); const [y, m, dd] = g2j(d.getFullYear(), d.getMonth() + 1, d.getDate()); return y + '/' + String(m).padStart(2,'0') + '/' + String(dd).padStart(2,'0'); }
  /* وضعیت هر پیش‌نیاز: آیا رعایت شده؟ */
  function tkDepState(r, d){
    const p = taskById(d.id);
    if(!p) return {p: null, ok: true, why: 'فعالیت پیش‌نیاز پیدا نشد'};
    const meStart = tkStarted(r), meDone = tkFinished(r);
    let ok = true, why = '';
    if(d.t === 'FS' && meStart && !tkFinished(p)){ ok = false; why = 'این کار شروع شده ولی پیش‌نیازش هنوز تمام نشده'; }
    if(d.t === 'SS' && meStart && !tkStarted(p)){ ok = false; why = 'این کار شروع شده ولی پیش‌نیازش هنوز شروع نشده'; }
    if(d.t === 'FF' && meDone && !tkFinished(p)){ ok = false; why = 'این کار تمام شده ولی پیش‌نیازش هنوز تمام نشده'; }
    if(d.t === 'SF' && meDone && !tkStarted(p)){ ok = false; why = 'این کار تمام شده ولی پیش‌نیازش هنوز شروع نشده'; }
    /* زودترین زمان مجاز */
    let earliest = '';
    const base = (d.t === 'FS' || d.t === 'FF') ? (tkFinished(p) ? tkDoneDate(p) || '' : faDateOf(pick(p,T.due)) || '')
                                               : (faDateOf(pick(p,T.start)) || '');
    if(base) earliest = d.lag ? tkAddDays(base, d.lag) : base;
    const ready = (d.t === 'FS' || d.t === 'FF') ? tkFinished(p) : tkStarted(p);
    return {p, ok, why, earliest, ready};
  }
  function tkDepViolations(r){ return tkDepsOf(r).map(d => tkDepState(r, d)).filter(x => x.p && !x.ok); }
  function tkSuccessorsOf(id){
    id = String(id);
    return (typeof tasksAll !== 'undefined' ? tasksAll : []).filter(t => !t.__adm && tkDepsOf(t).some(d => d.id === id));
  }
  /* ====== پیوند با برنامهٔ زمان‌بندی (plan.html) ======
     برنامه برای هر فعالیت پیوندخورده شروع و پایان برنامه، شناوری و بحرانی بودن را در «زمان‌بندی: محاسبه» می‌نویسد. */
  const TKP = {m: null, at: 0, end: '', busy: null};
  function tkPlanLoad(){ if(TKP.busy) return TKP.busy; if(TKP.m && Date.now() - TKP.at < 3 * 60000) return Promise.resolve(TKP.m);
    TKP.busy = supaFetch('lists?select=value&kind=eq.' + encodeURIComponent('زمان‌بندی: محاسبه') + '&limit=500', {prefer: 'return=representation'}).then(R => {
      const P = []; let n = 0; (R || []).forEach(r => { const v = String(r.value || ''), i = v.indexOf('¦'), m = v.slice(0, i).match(/^cpm~(\d+)\/(\d+)$/); if(!m) return; n = +m[2]; try{ P[+m[1]] = JSON.parse(v.slice(i + 1)); }catch(e){} });
      let o = null; if(n && P.filter(x => typeof x === 'string').length === n){ try{ o = JSON.parse(P.join('')); }catch(e){} }
      /* برنامهٔ پروژهٔ دیگری نباشد (انتشار قدیمی بی‌پروژه پذیرفته می‌شود) */
      if(o && o.pj && o.pj !== pjHdrId()) o = null;
      TKP.m = (o && o.m) || {}; TKP.A = (o && Array.isArray(o.A)) ? o.A : []; TKP.R = (o && Array.isArray(o.R)) ? o.R : []; TKP.at2 = (o && o.at) || 0; TKP.end = (o && o.end) || ''; TKP.at = Date.now();
      document.querySelectorAll('[data-tkplan]').forEach(el => { const h = tkPlanInner(el.dataset.tkplan); el.innerHTML = h; el.hidden = !h; });
      document.querySelectorAll('.tfr-item[data-task-id] > .tfr').forEach(row => { if(row.querySelector('.tkpl-chip')) return; const c = tkPlanChip(row.parentElement.dataset.taskId); if(!c) return; const st = row.querySelector('.tfr-chip'); if(st) st.insertAdjacentHTML('beforebegin', c); });
      return TKP.m; }).catch(() => { TKP.m = TKP.m || {}; TKP.at = Date.now(); return TKP.m; }).finally(() => { TKP.busy = null; });
    return TKP.busy; }
  window.tkPlanLoad = tkPlanLoad;
  /* فعالیت پیوسته به برنامهٔ زمان‌بندی که پیمانکار ندارد «مهندسی و طراحی» است، نه «فعالیت عمومی» (ابلاغ همگانی که از شمار فعالیت‌ها کنار می‌رود و هم‌نام‌هایش یکی می‌شوند).
     برنامه پیش‌تر به آن‌ها «فعالیت عمومی» می‌داد؛ این‌جا همان لحظه در حافظه اصلاح می‌شود و هم‌گامی بعدی برنامه روی سرور هم درستش می‌کند. */
  window.tkPlanLinked = id => !!(id != null && TKP.m && TKP.m[String(id)]);
  function tkPlanSideFix(){ if(!TKP.m) return 0; let n = 0; const K = 'طرف عملیات';
    const fix = L => (L || []).forEach(r => { if(!r || r.__adm) return; const id = pick(r, T.id); if(id == null || !TKP.m[String(id)]) return; if(String(pick(r, T.side) || '').trim() !== 'فعالیت عمومی') return;
      if(Object.prototype.hasOwnProperty.call(r, K)) r[K] = ''; if(Object.prototype.hasOwnProperty.call(r, 'طرف')) r['طرف'] = ''; if(!(K in r) && !('طرف' in r)) r[K] = ''; n++; });
    try{ fix(tasksAll); }catch(e){} try{ fix(bundleCache && bundleCache.data && bundleCache.data.tasks); }catch(e){} try{ fix(heavyCache && heavyCache.data && heavyCache.data.tasks); }catch(e){}
    if(n){ try{ if(window.homeSoon) window.homeSoon(); else if(window.homeRender) window.homeRender(); }catch(e){} try{ window.applyTaskFilters && window.applyTaskFilters(); }catch(e){} } return n; }
  setTimeout(function tpf(){ tkPlanLoad().then(() => tkPlanSideFix()).catch(() => {}); }, 3500);
  uiSync(() => { try{ if(TKP.m) tkPlanSideFix(); }catch(e){} }, 6000);
  /* ====== تقویم: فعالیت‌های برنامهٔ زمان‌بندی که مسئول یا منبعشان این شخص یا تیم اوست ======
     رکورد A در «زمان‌بندی: محاسبه»: [id, نام, شروع, پایان, پیشرفت, مسئولان[], منابع[], بحرانی, گروه] */
  function schMine(who){ const A = TKP.A || []; if(!who || !A.length) return [];
    const k = nameKey(who), tm = window.schTeamOf ? window.schTeamOf(who) : '', tk = tm ? nameKey(tm) : '';
    /* تیم‌های چارت سازمانی که این شخص زیر سرپرستشان است */
    const OT = new Set((window.ogTeamsOf ? window.ogTeamsOf(who) : []).map(nameKey));
    const hit = n => { const x = nameKey(n); return x && (x === k || (tk && x === tk) || OT.has(x)); };
    return A.filter(a => (a[5] || []).some(hit) || (a[6] || []).some(hit)).map(a => ({id: a[0], n: a[1], s: a[2], e: a[3], pc: a[4] || 0, crit: !!a[7], g: a[8] || '', team: !(a[5] || []).concat(a[6] || []).some(n => nameKey(n) === k) })); }
  window.schMine = schMine;
  function schPfPaint(){ document.querySelectorAll('[data-pfsch]').forEach(el => { el.dataset.done = '1'; const L = schMine(el.dataset.pfsch); if(!L.length){ el.innerHTML = ''; return; }
    const today = todayShamsi(), ed = schCanEdit(); L.sort((a, b) => String(a.s).localeCompare(String(b.s)));
    const act = L.filter(a => a.pc < 100);
    el.innerHTML = '<div class="mg3-h">برنامهٔ زمان‌بندی<span class="n">' + toFa(act.length) + '</span></div><div class="tc2-ag tc2-sch">' + act.slice(0, 12).map(a => { const late = a.e && toEn(a.e) < toEn(today);
      return '<div class="tc2-si' + (a.crit || late ? ' crit' : '') + '"><span class="tc2-at"><b>' + esc(a.n) + '</b><small>' + esc(toFa(a.s) + ' تا ' + toFa(a.e)) + (a.g ? ' · ' + esc(a.g) : '') + ' · ' + toFa(a.pc) + '٪' + (late ? ' · عقب از برنامه' : a.crit ? ' · بحرانی' : '') + (a.team ? ' · از طریق تیم' : '') + '</small></span>'
        + '<span class="tc2-sb"><button type="button" data-schact="' + esc(a.id) + '">' + (ed ? 'ویرایش' : 'نمایش') + '</button></span></div>'; }).join('')
      + (act.length > 12 ? '<div class="tc2-more">و ' + toFa(act.length - 12) + ' فعالیت دیگر</div>' : '') + (!act.length ? '<div class="tc2-none">همهٔ فعالیت‌های برنامه انجام شده‌اند.</div>' : '') + '</div>'; }); }
  window.schPfPaint = schPfPaint;
  /* فقط وقتی جای برنامه تازه به صفحه آمد */
  let schPfQ = 0; onAdded('[data-pfsch]:not([data-done])', () => { if(schPfQ) return; schPfQ = 1; setTimeout(() => { schPfQ = 0; tkPlanLoad().then(schPfPaint).catch(() => {}); }, 0); });
  function schCanEdit(){ try{ return canAny('tab.admin'); }catch(e){ return false; } }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-schact]'); if(!b) return; e.preventDefault(); e.stopPropagation();
    const ed = schCanEdit(); try{ window.open('plan.html?r=' + Date.now().toString(36) + '&theme=' + (document.documentElement.dataset.theme || '') + (ed ? '&ed=1' : '') + '&act=' + encodeURIComponent(b.dataset.schact) + (b.dataset.schdel ? '&del=1' : ''), '_blank', 'noopener'); }catch(er){} });
  function tkPlanInner(id){ const x = TKP.m && TKP.m[id]; if(!x) return '';
    const late = (function(){ try{ const t = toEn(todayShamsi()); return x[4] < 100 && String(x[1]) < t; }catch(e){ return false; } })();
    return '<span class="tkpl-h">برنامهٔ زمان‌بندی</span><span class="tkpl-d">' + toFa(x[0]) + ' تا ' + toFa(x[1]) + '</span>'
      + (x[3] ? '<span class="tkpl-c">مسیر بحرانی</span>' : '<span class="tkpl-f">شناوری ' + toFa(x[2]) + ' روز</span>') + (late ? '<span class="tkpl-c">عقب از برنامه</span>' : '')
      + '<button type="button" class="tkpl-go" data-tkplango="' + esc(id) + '">باز کردن در برنامه ›</button>'; }
  function tkPlanChip(id){ if(!TKP.m || Date.now() - TKP.at > 3 * 60000) tkPlanLoad(); const x = TKP.m && TKP.m[id]; if(!x) return '';
    return '<span class="tkpl-chip' + (x[3] ? ' c' : '') + '" title="برنامهٔ زمان‌بندی: ' + esc(toFa(x[0]) + ' تا ' + toFa(x[1])) + (x[3] ? ' · مسیر بحرانی' : ' · شناوری ' + toFa(x[2]) + ' روز') + '">' + (x[3] ? 'بحرانی' : 'در برنامه') + '</span>'; }
  function tkPlanHtml(r){ if(!r || r.__adm) return ''; const id = String(pick(r,T.id) || ''); if(!id) return '';
    if(!TKP.m || Date.now() - TKP.at > 3 * 60000) tkPlanLoad();
    const h = tkPlanInner(id); return '<div class="tkpl" data-tkplan="' + esc(id) + '"' + (h ? '' : ' hidden') + '>' + h + '</div>'; }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-tkplango]'); if(!b) return; e.preventDefault(); e.stopPropagation();
    let ed = false; try{ ed = canAny('tab.admin'); }catch(er){} try{ window.open('plan.html?r=' + Date.now().toString(36) + '&theme=' + (document.documentElement.dataset.theme || '') + (ed ? '&ed=1' : '') + '&focus=' + encodeURIComponent(b.dataset.tkplango), '_blank', 'noopener'); }catch(er){} }, true);
  function tkDepsHtml(r){
    if(!r || r.__adm) return '';
    const id = pick(r,T.id);
    const deps = tkDepsOf(r), succ = id ? tkSuccessorsOf(id) : [];
    if(!deps.length && !succ.length) return '';
    const chip = (t, lbl, cls, extra) => '<button type="button" class="tkd-i ' + cls + '" data-tkgo="' + esc(pick(t,T.id)) + '" title="' + esc(extra || '') + '">'
      + '<span class="tkd-st st-' + taskStatus(t).cls + '"></span><b>' + esc(pick(t,T.title) || 'بدون عنوان') + '</b><u>' + lbl + '</u></button>';
    return '<div class="tkd">'
      + (deps.length ? '<div class="tkd-row"><span class="tkd-h">پیش‌نیاز</span><span class="tkd-l">' + deps.map(d => {
          const x = tkDepState(r, d);
          if(!x.p) return '<span class="tkd-i miss">' + esc(x.why) + '</span>';
          const lbl = d.t + (d.lag ? ' ' + (d.lag > 0 ? '+' : '−') + toFa(Math.abs(d.lag)) + ' روز' : '');
          return chip(x.p, lbl, x.ok ? (x.ready ? 'ok' : 'wait') : 'bad',
            TK_DEP_T[d.t] + (d.lag ? ' با ' + toFa(Math.abs(d.lag)) + ' روز ' + (d.lag > 0 ? 'فاصله' : 'هم‌پوشانی') : '')
            + (x.earliest ? ' — زودترین زمان: ' + toFa(admDate(x.earliest)) : '') + (x.why ? ' — ' + x.why : ''));
        }).join('') + '</span></div>' : '')
      + (succ.length ? '<div class="tkd-row"><span class="tkd-h">بعدی‌ها</span><span class="tkd-l">' + succ.map(t => {
          const d = tkDepsOf(t).find(z => z.id === String(id));
          return chip(t, d ? d.t : '', 'next', 'منتظر این فعالیت: ' + TK_DEP_T[d ? d.t : 'FS']);
        }).join('') + '</span></div>' : '')
      + (tkDepViolations(r).length ? '<div class="tkd-warn">' + UI_I.warn + esc(tkDepViolations(r).map(x => x.why).join('؛ ')) + '</div>' : '')
      + '</div>';
  }
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-tkgo]');
    if(!g) return;
    e.preventDefault(); e.stopPropagation();
    try{ gotoAdminItem('task', g.dataset.tkgo); }catch(err){}
  }, true);

  /* ---- پنجرهٔ ویرایش فعالیت ---- */
  let teS = null;
  function teModal(){
    let m = document.getElementById('teModal');
    if(m) return m;
    m = document.createElement('div'); m.id = 'teModal'; m.className = 'modal-bg ho-bg'; m.hidden = true;
    m.innerHTML = '<div class="modal rf te" role="dialog" aria-modal="true" aria-label="ویرایش فعالیت"></div>';
    document.body.appendChild(m);
    m.addEventListener('click', e => {
      if(!teS) return;
      if(e.target === m || e.target.closest('[data-teclose]')){ m.hidden = true; teS = null; return; }
      const c = e.target.closest('[data-tecat]');
      if(c){ teS.cat = teS.cat === c.dataset.tecat ? '' : c.dataset.tecat; teCatPaint(); return; }
      if(e.target.closest('[data-tecatnew]')){
        const i = m.querySelector('#teCatNew'); const v = String(i && i.value || '').trim();
        if(v){ if(tkCatList.indexOf(v) === -1) tkCatList.push(v); teS.cat = v; teS.newCat = v; i.value = ''; teCatPaint(); }
        return;
      }
      if(e.target.closest('[data-tedepadd]')){ teReadDeps(); teS.deps.push({id:'', t:'FS', lag:0}); teDepsPaint(); return; }
      const rm = e.target.closest('[data-tedeprm]');
      if(rm){ teReadDeps(); teS.deps.splice(+rm.dataset.tedeprm, 1); teDepsPaint(); return; }
      if(e.target.closest('[data-tesave]')) teSave();
    });
    return m;
  }
  function teCatPaint(){
    const box = document.querySelector('#teModal .te-cats'); if(!box) return;
    box.innerHTML = tkCatsAll().map(c => '<button type="button" class="te-cat' + (c === teS.cat ? ' on' : '') + '" data-tecat="' + esc(c) + '" style="--c:' + tkCatColor(c) + '">' + esc(c) + '</button>').join('');
  }
  function teTaskOpts(sel){
    const me = String(teS.id);
    const all = (tasksAll || []).filter(t => !t.__adm && pick(t,T.id) && String(pick(t,T.id)) !== me && !isNoteSide(t));
    all.sort((a, b) => String(pick(a,T.title) || '').localeCompare(String(pick(b,T.title) || ''), 'fa'));
    return '<option value="">انتخاب فعالیت…</option>' + all.map(t => '<option value="' + esc(pick(t,T.id)) + '"' + (String(pick(t,T.id)) === String(sel) ? ' selected' : '') + '>'
      + esc(pick(t,T.title) || 'بدون عنوان') + (pick(t,T.cat) ? ' · ' + esc(pick(t,T.cat)) : '') + (pick(t,T.m1) ? ' — ' + esc(pick(t,T.m1)) : '') + '</option>').join('');
  }
  function teReadDeps(){
    const rows = document.querySelectorAll('#teModal .te-dep');
    teS.deps = Array.from(rows).map(rw => ({id: rw.querySelector('.te-dt').value, t: rw.querySelector('.te-dk').value, lag: parseInt(toEn(rw.querySelector('.te-dl').value || '0'), 10) || 0}));
  }
  function teDepsPaint(){
    const box = document.querySelector('#teModal .te-deps'); if(!box) return;
    box.innerHTML = teS.deps.map((d, i) => '<div class="te-dep">'
      + '<select class="te-dt">' + teTaskOpts(d.id) + '</select>'
      + '<select class="te-dk">' + Object.keys(TK_DEP_T).map(k => '<option value="' + k + '"' + (k === d.t ? ' selected' : '') + '>' + k + ' — ' + TK_DEP_T[k] + '</option>').join('') + '</select>'
      + '<label class="te-lag"><input type="text" class="te-dl" inputmode="numeric" value="' + esc(d.lag ? toFa(d.lag) : '') + '" placeholder="۰"><u>روز فاصله</u></label>'
      + '<button type="button" class="te-x" data-tedeprm="' + i + '" aria-label="حذف"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div>').join('')
      + (teS.deps.length ? '' : '<p class="te-empty">پیش‌نیازی ثبت نشده است.</p>');
  }
  function openTaskEdit(id){
    const isNew = id == null;
    const r = isNew ? {'تاریخ ابلاغ': todayShamsi(), 'طرف عملیات': EXEC_SIDE} : taskById(id);
    if(!r){ showDialog('warn','پیدا نشد','این فعالیت در فهرست نیست.'); return; }
    teS = {isNew, id: isNew ? '' : String(id), cat: String(pick(r,T.cat) || ''), deps: tkDepsOf(r).map(d => Object.assign({}, d)), newCat: ''};
    const m = teModal(), box = m.querySelector('.te');
    const names = Array.from(new Set((isNew ? [activeUserName()] : []).concat(listNames(), [pick(r,T.m1), pick(r,T.m2)].filter(Boolean))));
    const nameSel = (cls, cur, opt) => '<select class="' + cls + '">' + (opt ? '<option value="">—</option>' : '') + names.map(n => '<option' + (nameKey(n) === nameKey(cur || '') ? ' selected' : '') + '>' + esc(n) + '</option>').join('') + '</select>';
    const flr = String(pick(r,T.floor) || '');
    const exec = isNew || String(pick(r,T.side) || '').trim() === EXEC_SIDE || !isNoteSide(r);
    /* پیمانکارِ فعالیت اجرایی همان «طرف عملیات» است؛ «اجرایی» یعنی بدون پیمانکار */
    const ctrNow = (function(){ const k = taskCtrKeys(r)[0]; return k && k !== TK_NO_CTR ? k : ''; })();
    box.innerHTML = '<div class="rf-head"><span class="rf-hic">' + RF_I.flow + '</span><div><b>' + (isNew ? 'فعالیت اجرایی تازه' : 'ویرایش فعالیت') + '</b><small>' + esc(isNew ? 'به مسئول اعلان می‌رود و در لیست فعالیت می‌نشیند' : (pick(r,T.title) || '')) + '</small></div>'
      + '<button type="button" class="tx-x" data-teclose="1" aria-label="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div>'
      + '<div class="rf-body te-body">'
      + '<label class="te-f wide"><u>عنوان فعالیت</u><input type="text" class="te-title" value="' + esc(pick(r,T.title) || '') + '"></label>'
      + '<div class="te-g2"><label class="te-f"><u>مسئول</u>' + nameSel('te-m1', pick(r,T.m1), !pick(r,T.m1)) + '</label>'
      +   '<label class="te-f"><u>مسئول دوم</u>' + nameSel('te-m2', pick(r,T.m2), true) + '</label></div>'
      + '<div class="te-g2"><label class="te-f"><u>تاریخ ابلاغ</u><input type="text" class="te-start" inputmode="numeric" value="' + esc(toFa(faDateOf(pick(r,T.start)) || '')) + '" placeholder="۱۴۰۵/۰۷/۰۱"></label>'
      +   '<label class="te-f"><u>موعد اتمام</u><input type="text" class="te-due" inputmode="numeric" value="' + esc(toFa(faDateOf(pick(r,T.due)) || '')) + '" placeholder="بدون موعد"></label></div>'
      + (exec ? '<div class="te-g2"><label class="te-f"><u>طبقه</u><select class="te-floor" data-flp="1"><option value="">از روی محل کارکرد</option>'
          + flOptions(flr)
          + '<option value="ALL"' + (flr === 'ALL' ? ' selected' : '') + '>کل ساختمان / چند طبقه</option></select></label>'
          + '<label class="te-f"><u>محل کارکرد</u><input type="text" class="te-pos" data-list="zoneList" autocomplete="off" value="' + esc(pick(r,T.pos) || '') + '"></label></div>'
          + '<label class="te-f wide"><u>پیمانکار</u><input type="text" class="te-ctr" data-list="contractorList" autocomplete="off" value="' + esc(ctrNow) + '" placeholder="بدون پیمانکار (داخلی)"></label>' : '')
      + '<div class="te-sec"><h4>رشته</h4><div class="te-cats"></div>'
      +   '<div class="te-catnew"><input type="text" id="teCatNew" placeholder="رشتهٔ تازه، مثلاً «تأسیسات آتش‌نشانی»"><button type="button" class="mini" data-tecatnew="1">افزودن</button></div></div>'
      + (exec ? '<div class="te-sec"><h4>پیش‌نیازها <small>مثل برنامهٔ زمان‌بندی</small></h4>'
          + '<p class="te-hint"><b>FS</b> این کار بعد از پایان پیش‌نیاز شروع می‌شود · <b>SS</b> هم‌زمان با شروع آن · <b>FF</b> با پایان آن تمام می‌شود · <b>SF</b> با شروع آن تمام می‌شود. «روز فاصله» منفی یعنی هم‌پوشانی.</p>'
          + '<div class="te-deps"></div><button type="button" class="te-add" data-tedepadd="1">+ افزودن پیش‌نیاز</button></div>' : '')
      + (TASK_PLAN_COL === false ? '<p class="te-warn">ستون‌های «رشته» و «پیش‌نیازها» هنوز در پایگاه‌داده ساخته نشده‌اند؛ تا اجرای SQL این دو ذخیره نمی‌شوند.</p>' : '')
      + '</div>'
      + '<div class="rf-foot"><div class="rf-btns"><button type="button" class="mini" data-teclose="1">انصراف</button>'
      + '<button type="button" class="send rf-go" data-tesave="1">' + (isNew ? 'ثبت و ابلاغ' : 'ذخیرهٔ تغییرات') + '</button></div></div>';
    teCatPaint(); if(exec) teDepsPaint();
    m.hidden = false;
  }
  /* پیش‌نیاز حلقه‌ای (الف ← ب ← الف) ساخته نشود */
  function tkHasCycle(id, deps){
    const seen = new Set(); const stack = deps.map(d => d.id);
    while(stack.length){
      const x = stack.pop();
      if(x === String(id)) return true;
      if(seen.has(x)) continue; seen.add(x);
      const t = taskById(x); if(t) tkDepsOf(t).forEach(d => stack.push(d.id));
    }
    return false;
  }
  async function teSave(){
    const S = teS, m = teModal(); if(!S || S.busy) return;
    const q = c => m.querySelector('.' + c);
    const r = S.isNew ? {} : taskById(S.id); if(!r) return;
    const title = String(q('te-title').value || '').trim();
    if(!title){ needField(q('te-title'), 'عنوان فعالیت را بنویسید'); return; }
    const start = normDate(q('te-start').value || ''), dueRaw = String(q('te-due').value || '').trim(), due = dueRaw ? normDate(dueRaw) : '';
    if(!start){ needField(q('te-start'), 'تاریخ ابلاغ را به شکل ۱۴۰۵/۰۷/۰۱ بنویسید'); return; }
    if(dueRaw && !due){ needField(q('te-due'), 'موعد اتمام را به شکل ۱۴۰۵/۰۷/۰۱ بنویسید'); return; }
    if(due && faToDate(due) < faToDate(start)){ showDialog('warn','موعد نادرست','موعد اتمام پیش از تاریخ ابلاغ است.'); return; }
    if(m.querySelector('.te-deps')) teReadDeps();
    const deps = S.deps.filter(d => d.id);
    if(!S.isNew && tkHasCycle(S.id, deps)){ showDialog('warn','پیوستگی حلقه‌ای','این پیش‌نیازها حلقه می‌سازند (فعالیتی به خودش برمی‌گردد). یکی را بردارید.'); return; }
    if(!q('te-m1').value){ needField(q('te-m1'), 'مسئول فعالیت را انتخاب کنید'); return; }
    const body = {title, owner1: q('te-m1').value || null, owner2: (q('te-m2').value || '') || null, start_date: start, due_date: due || null};
    if(q('te-ctr')){ let c = String(q('te-ctr').value || '').trim(); try{ c = c ? (canonicalName(c) || c) : ''; }catch(e){} body.side = c || EXEC_SIDE; }
    if(q('te-pos')) body.position = String(q('te-pos').value || '').trim() || null;
    if(q('te-floor') && await probeTaskFloorCol()) body.floor = q('te-floor').value || null;
    if(await probeTaskPlanCol()){ body.category = S.cat || null; if(m.querySelector('.te-deps')) body.deps = deps.length ? deps : null; }
    S.busy = true; const b = m.querySelector('[data-tesave]'); if(b){ b.disabled = true; b.textContent = 'در حال ذخیره…'; }
    if(S.isNew){
      try{
        const owners = [body.owner1, body.owner2].filter(Boolean);
        const made = await createExec(owners, title, start, due, '', body.position || '', body.floor || '', body.category || '', body.side && body.side !== EXEC_SIDE ? body.side : '');
        const nid = made && made[0] && made[0].id;
        if(nid && body.deps && body.deps.length){ try{ await supaFetch('tasks?id=eq.' + encodeURIComponent(nid), {method:'PATCH', body:{deps: body.deps}}); }catch(e){} }
        if(S.newCat && S.cat === S.newCat){
          try{ await listsPut([{kind: TK_CAT_KIND, value: S.newCat}], 'merge'); }catch(e){}
        }
        clearNetCache(); m.hidden = true; teS = null;
        try{ await loadTasks(); }catch(e){}
        showDialog('ok','ثبت شد','«' + title + '» در فعالیت‌های اجرایی نشست و به ' + owners.join(' و ') + ' اعلان رفت.');
      }catch(err){
        S.busy = false; if(b){ b.disabled = false; b.textContent = 'ثبت و ابلاغ'; }
        showDialog('err','ثبت نشد', friendlyErr(err));
      }
      return;
    }
    try{
      await supaFetch('tasks?id=eq.' + encodeURIComponent(S.id), {method:'PATCH', body});
      if(S.newCat && S.cat === S.newCat){
        try{ await listsPut([{kind: TK_CAT_KIND, value: S.newCat}], 'merge'); }catch(e){}
      }
      const set = (k, v) => setCell(r, k, v == null ? '' : v);
      set('عنوان فعالیت', body.title); set('مسئول 1', body.owner1); set('مسئول 2', body.owner2);
      set('تاریخ ابلاغ', body.start_date); set('موعد اتمام', body.due_date);
      if('position' in body) set('موقعیت', body.position);
      if('side' in body) set('طرف عملیات', body.side);
      if('floor' in body) set('طبقه', body.floor);
      if('category' in body) set('رشته', body.category);
      if('deps' in body) r['پیش‌نیازها'] = body.deps || [];
      clearNetCache();
      m.hidden = true; teS = null;
      try{ applyTaskFilters(); }catch(e){}
      setTimeout(() => { try{ const el = document.querySelector('#taskView [data-task-id="' + CSS.escape(String(S.id)) + '"]'); if(el){ const it = el.closest('.tfr-item') || el; if(it.classList.contains('tfr-item')) tfrToggle(it, true); flashItem(it); } }catch(e){} }, 250);
    }catch(err){
      S.busy = false; if(b){ b.disabled = false; b.textContent = 'ذخیرهٔ تغییرات'; }
      showDialog('err','ذخیره نشد', friendlyErr(err));
    }
  }
  document.addEventListener('click', e => {
    if(!e.target.closest('[data-tkadd]')) return;
    e.preventDefault();
    if(!canAddTask()){ showDialog('warn','اجازه ندارید','افزودن فعالیت فقط برای ادمین و کسانی است که دسترسی دارند.'); return; }
    openTaskEdit(null);
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-tkedit]');
    if(!b) return;
    e.preventDefault(); e.stopPropagation();
    if(!canEditTask()){ showDialog('warn','اجازه ندارید','ویرایش فعالیت فقط برای ادمین و کسانی است که دسترسی دارند.'); return; }
    openTaskEdit(b.dataset.tkedit);
  }, true);

  function taskLineHtml(r){
    if(!tfrScope) return taskCardHtml(r);
    const key = 'c' + (++tfrSeq);
    tfrCards.set(key, r);
    const rowId = pick(r,T.id) || r.__admId || '';
    /* سند طراحی: وضعیت خودِ سند، شماره و Rev، و این‌که نزد کیست — نه «در حال اجرا» و موعدِ فعالیت */
    if(r.__admKind === 'design' && r.__admRow){
      try{
        const row = r.__admRow, revs = dsRevsOf(row), cur = revs[revs.length - 1];
        const L = (cur.log || []).filter(x => x && x.st), dst = L.length ? L[L.length - 1].st : (pick(row,AD.dStatus) || '');
        const hn = dsHolderNow(row), tone = dst ? dsTone(dst) : 'info';
        const lim = hn ? DS_STAGE_LIM[hn.st] : null, dT = (lim && hn && hn.days != null) ? (hn.days > lim[1] ? 'bad' : hn.days > lim[0] ? 'warn' : '') : '';
        const b2 = ['<span class="ti-k">سند طراحی</span>'];
        if(pick(row,AD.dNo)) b2.push('<span dir="ltr">' + esc(pick(row,AD.dNo)) + '</span>');
        b2.push('<span dir="ltr">Rev ' + esc(cur.rev) + '</span>');
        if(hn) b2.push('نزد ' + esc(hn.txt));
        return '<div class="tfr-item tfr-ds' + (dT === 'bad' ? ' late' : '') + '" data-tfr="' + key + '"' + (rowId ? ' data-task-id="' + esc(rowId) + '"' : '') + '>'
          + '<div class="tfr" role="button" tabindex="0" aria-expanded="false">'
          +   '<span class="tfr-mark"></span>'
          +   '<span class="tfr-main"><b>' + esc(pick(row,AD.dTitle) || pick(r,T.title) || 'سند طراحی') + '</b><small>' + b2.join('<i></i>') + '</small></span>'
          +   '<span class="dz-st t-' + tone + ' tfr-dst">' + (DS_CODE[dst] ? '<b dir="ltr">' + DS_CODE[dst] + '</b>' : '') + esc(dst || '—') + '</span>'
          +   (hn && hn.days != null ? '<span class="tfr-due ' + dT + '">' + toFa(hn.days) + ' روز</span>' : '<span class="tfr-due"></span>')
          +   admDlBtnHtml('design', row, 'flr-dl')
          +   '<span class="tfr-ar">' + TFR_AR + '</span>'
          + '</div>'
          + '<div class="tfr-body"><div class="tfr-in"></div></div>'
          + '</div>';
      }catch(e){}
    }
    const st = taskStatus(r);
    const d = tfrDue(r, st);
    const bits = [];
    const sd = String(pick(r,T.side) || '').trim(); if(sd) bits.push(esc(sd));
    if(!r.__adm && pick(r,T.cat)) bits.push('<span class="tk-disc sm" style="--c:' + tkCatColor(pick(r,T.cat)) + '">' + esc(pick(r,T.cat)) + '</span>');
    taskPlaceBits(r).forEach(x => bits.push(x));
    if(!r.__adm){ const dv = tkDepViolations(r); if(dv.length) bits.push('<span class="tk-depwarn">⛓ پیش‌نیاز</span>'); }
    let hot = false;
    try{
      hot = !!criticalOf(pick(r,T.id) || r.__admId, pick(r,T.due), st.cls === 'done',
        {kind: r.__admKind || 'task', startRaw: pick(r,T.start), review: inReview(r)});
    }catch(e){}
    const wait = (typeof needsApproval === 'function') && needsApproval(r);
    return '<div class="tfr-item st-' + st.cls + (hot ? ' hot' : '') + (d.c === 'bad' ? ' late' : '') + '"'
      + ' data-tfr="' + key + '"' + (rowId ? ' data-task-id="' + esc(rowId) + '"' : '') + '>'
      + '<div class="tfr" role="button" tabindex="0" aria-expanded="false">'
      +   '<span class="tfr-mark">' + (st.cls === 'done'
            ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' : '') + '</span>'
      +   '<span class="tfr-main"><b>' + esc(pick(r,T.title) || 'بدون عنوان') + '</b>'
      +     (bits.length ? '<small>' + bits.join('<i></i>') + '</small>' : '') + '</span>'
      +   (hot ? '<span class="tfr-hot" title="نیازمند پیگیری">!</span>' : '')
      +   (wait ? '<span class="tfr-wait">در انتظار تأیید</span>' : '')
      +   (rowId && !r.__adm ? tkPlanChip(rowId) : '')
      +   tfrStatusHtml(st)
      +   (d.t ? '<span class="tfr-due ' + d.c + '">' + d.t + '</span>' : '<span class="tfr-due"></span>')
      +   (r.__adm && r.__admRow ? admDlBtnHtml(r.__admKind, r.__admRow, 'flr-dl') : '')
      +   '<span class="tfr-ar">' + TFR_AR + '</span>'
      + '</div>'
      + '<div class="tfr-body"><div class="tfr-in"></div></div>'
      + '</div>';
  }
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-tkgoadm]');
    if(!g) return;
    e.preventDefault(); e.stopPropagation();
    const [k, id] = String(g.dataset.tkgoadm).split('|');
    try{ pushNavBack('لیست فعالیت', () => switchTab('tasks')); }catch(err){}
    gotoAdminItem(k, id);
  }, true);
  function tfrToggle(item, force){
    if(!item) return;
    const open = (force === true) ? true : (force === false ? false : !item.classList.contains('open'));
    const inn = item.querySelector(':scope > .tfr-body > .tfr-in');
    if(open && inn && !inn.firstChild){
      const r = tfrCards.get(item.dataset.tfr);
      /* سندِ دفتر فنی همان کارت دفتر فنی را می‌گیرد، نه نسخهٔ قدیمی کارت اداری */
      if(r && r.__admKind === 'design' && r.__admRow){ try{ inn.innerHTML = taskDesignCardHtml(r, true); }catch(e){ inn.innerHTML = taskCardHtml(r); } }
      else if(r && r.__adm && r.__admRow && r.__admKind === 'minute'){
        /* بند صورتجلسه: همان کارت صورتجلسهٔ دفتر فنی (با همهٔ اختیارات کاربر) */
        try{ inn.innerHTML = '<div class="adm-host tk-admhost">' + minuteCard([r.__admRow])
          + '<button type="button" class="tk-goadm" data-tkgoadm="minute|' + esc(r.__admId) + '">باز کردن در دفتر فنی ‹</button></div>'; }
        catch(e){ inn.innerHTML = taskCardHtml(r); }
      }
      else if(r && r.__adm && r.__admRow && ['statement','contract','letter'].indexOf(r.__admKind) !== -1)
        inn.innerHTML = '<div class="adm-host tk-admhost">' + admCard(r.__admKind, r.__admRow)
          + '<button type="button" class="tk-goadm" data-tkgoadm="' + esc(r.__admKind) + '|' + esc(r.__admId) + '">باز کردن در دفتر فنی ‹</button></div>';
      else if(r && r.__admKind === 'prc' && r.__prc){
        const req = r.__prc;
        inn.innerHTML = '<div class="tk-prc">' + req.items.filter(prIsOpen).map(it =>
            '<div class="tk-prc-it' + (prHot(req, it) ? ' hot' : '') + '"><b>' + esc(it.d) + '</b><small>'
            + (it.q ? esc(toFa(it.q)) + ' ' + esc(it.u || '') + ' · ' : '') + esc(it.st) + '</small>'
            + '<em>' + toFa(prAge(req, it)) + ' روز</em></div>').join('')
          + '<button type="button" class="tk-goadm" data-prcgo="' + esc(req.code) + '">پیگیری در تدارکات ‹</button></div>';
      }
      else if(r) inn.innerHTML = taskCardHtml(r);
      try{ if(typeof markAlertCards === 'function') markAlertCards('#taskView'); }catch(e){}
    }
    item.classList.toggle('open', open);
    const h = item.querySelector(':scope > .tfr'); if(h) h.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  document.addEventListener('click', e => {
    const h = e.target.closest('.tfr');
    if(!h || e.target.closest('.person, [data-person], a')) return;
    tfrToggle(h.parentElement);
  });
  document.addEventListener('keydown', e => {
    if((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('tfr')){
      e.preventDefault(); tfrToggle(e.target.parentElement);
    }
  });
  /* بعد از عوض شدن وضعیت در کارت باز، سطر فهرست هم همان را نشان دهد */
  function tfrSync(line){
    const it = line && line.closest && line.closest('.tfr-item');
    if(!it) return;
    const stEl = line.querySelector('.st-cell .st');
    if(!stEl) return;
    const cls = ['done','doing','todo','none'].find(c => stEl.classList.contains(c)) || 'none';
    const chip = it.querySelector(':scope > .tfr .tfr-chip');
    if(chip){ chip.className = 'tfr-chip ' + cls; chip.innerHTML = '<i></i>' + esc(stEl.textContent.trim()); }
    ['done','doing','todo','none'].forEach(c => it.classList.toggle('st-' + c, c === cls));
  }

  // یک ردیف فعالیت (کارت کامل)
  /* سند طراحی در لیست فعالیت: وضعیت سند (نه «در حال اجرا»)، نزد کیست و چند روز،
     گردش کل سند به جای خط ابلاغ تا انجام، فایل‌های آخرین ویرایش و اقدام بعدی */
  function taskDesignCardHtml(r, inRow){
    const row = r.__admRow, id = r.__admId || pick(row,AD.id);
    const revs = dsRevsOf(row); revs.forEach(x => { try{ Object.defineProperty(x, '__r', {value: row, enumerable: false, configurable: true}); }catch(e){} });
    const cur = revs[revs.length - 1], L = (cur.log || []).filter(x => x && x.st), st = L.length ? L[L.length - 1].st : (pick(row,AD.dStatus) || '');
    const tone = st ? dsTone(st) : 'info';
    const ttl = pick(row,AD.dTitle) || 'سند طراحی';
    
    const ed = (function(){ try{ return canEditAdm('design', row); }catch(e){ return false; } })();
    
    /* کارت مخصوص سند طراحی: همان پنل کارت دفتر فنی (وضعیت، نزد کیست، ثبت مرحلهٔ جدید،
       گردش پشت «جزئیات» و همهٔ ویرایش‌ها با فایل‌ها)، به‌اضافهٔ مشخصات کوتاه و نظرات */
    const body = (function(){ try{ return designDocHtml(row, ed, id); }catch(e){ return ''; } })();
    const fk = pick(row,AD.dFloor), party = pick(row,AD.dParty);
    const meta = [
      pick(row,AD.dType) ? '<span>' + esc(pick(row,AD.dType)) + '</span>' : '',
      fk ? '<button type="button" class="dz-lk" data-flr="' + esc(fk) + '">' + esc(fk === 'ALL' ? 'کل ساختمان' : (floorLabel(fk) || fk)) + '</button>' : '',
      pick(row,AD.dZone) ? '<span>' + esc(pick(row,AD.dZone)) + '</span>' : '',
      party ? '<button type="button" class="dz-lk" data-hrprof="' + esc(party) + '">' + esc(party) + '</button>' : ''
    ].filter(Boolean).join('<i></i>');
    const foot = '<button type="button" class="tkd2-go" data-gotodoc="design¦' + esc(id) + '"><span>باز کردن در دفتر فنی</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 7l-5 5 5 5"/></svg></button>';
    if(inRow) return '<div class="tkd2 in-row" data-go-kind="design" data-go-id="' + esc(id) + '">'
      + (meta ? '<div class="tkd2-meta">' + meta + '</div>' : '')
      + body + foot
      + commentBarHtml('design', id, ttl)
      + '</div>';
    return '<div class="line tkd2" data-task-id="' + esc(id) + '" data-go-kind="design" data-go-id="' + esc(id) + '">'
      + '<div class="top"><b>' + esc(ttl) + '</b>'
      +   alertFlagHtml(id, criticalOf(id, '', dsDone(st), {kind: 'design', startRaw: pick(r,T.start)}))
      +   '<span class="st-cell"><span class="dz-st t-' + tone + '">' + (DS_CODE[st] ? '<b dir="ltr">' + DS_CODE[st] + '</b>' : '') + esc(st || '—') + '</span></span></div>'
      + '<div class="tkd2-meta"><span class="ti-k">سند طراحی</span>' + (meta ? '<i></i>' + meta : '') + '</div>'
      + body + foot
      + commentBarHtml('design', id, ttl)
      + '</div>';
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-gotodoc]'); if(!b) return;
    e.preventDefault(); e.stopPropagation();
    const [k, id] = b.dataset.gotodoc.split('¦');
    try{ gotoAdminItem(k, id); }catch(err){}
  }, true);
  function taskCardHtml(r){
    const today = new Date(); today.setHours(0,0,0,0);
    const st = taskStatus(r);
    
    /* دایره‌های موعد و «از ابلاغ» جای خود را به خط زمانی زیر کارت
       داده‌اند (taskTimelineHtml)؛ ستون کناری فقط برای عکس
       بررسی‌کنندگان می‌ماند. */
    let rail = '';
    /* بدون این شناسه، «نمایش مورد» در اعلان‌ها هیچ‌وقت ردیف را پیدا نمی‌کرد */
    const rowId = pick(r,T.id) || r.__admId || '';
    /* ردیف بررسی داخلی: به‌جای دایرهٔ سنِ معمولی، عکس مسئولین با
       همان دایرهٔ روزِ بررسی — یک زبان با کپسول بخش اداری. */
    if(r.__rv && r.__rvWho && r.__rvWho.length){
      const d = r.__rvDays;
      /* map ایندکس را به آرگومان دوم می‌فرستد؛ با rvAva مستقیم، هر
         عکس بعد از اولی تیکِ الکی می‌گرفت. */
      const dset = r.__rvDone || new Set();
      rail = '<span class="rvw-ava inline" title="بررسی داخلی'
        + ((d != null && d >= 0) ? ' — ' + toFa(d) + ' روز' : '') + '">'
        + r.__rvWho.slice(0,4).map(n => rvAva(n, dset.has(nameKey(n)))).join('')
        + ((d != null && d >= 0)
            ? '<span class="rvw-days' + (d > 7 ? ' late' : '') + '">' + toFa(d) + '</span>' : '')
        + '</span>';
    }
    if(r.__admKind === 'design' && r.__admRow){ try{ return taskDesignCardHtml(r); }catch(e){} }
    return '<div class="line' + (rail ? ' has-age' : '') + '"'
      + (rowId ? ' data-task-id="' + esc(rowId) + '"' : '')
      + (r.__adm ? ' data-go-kind="' + esc(r.__admKind || '') + '"'
                 + ' data-go-id="' + esc(r.__admId || '') + '"' : '') + '>'
      + (rail ? '<span class="line-rail">' + rail + '</span>' : '')
      /* ====== سطر یک: عنوان، وضعیت، کارها ====== */
      + '<div class="top">'
      + '<b>' + esc(pick(r,T.title) || 'بدون عنوان') + '</b>'
      + alertFlagHtml(pick(r,T.id) || r.__admId,
          criticalOf(pick(r,T.id) || r.__admId, pick(r,T.due), st.cls === 'done',
            {kind: r.__admKind || 'task', startRaw: pick(r,T.start), review: inReview(r)}))
      /* ظرف پایدار: منوی وضعیت فقط داخل همین می‌نشیند. */
      + '<span class="st-cell">' + statusCell(r) + '</span>'
      + ((!r.__adm && String(pick(r,T.side) || '').trim() === CHORE_SIDE
          && (nameKey(pick(r,T.m1)) === nameKey(activeUserName()) || isAdminUser()))
          ? '<span class="row-act">' + editIcons(pick(r,T.id)) + '</span>' : '')
      + ((!r.__adm && pick(r,T.id) && canEditTask())
          ? '<button type="button" class="tk-edbtn" data-tkedit="' + esc(pick(r,T.id)) + '" title="ویرایش فعالیت" aria-label="ویرایش فعالیت">'
            + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg><span>ویرایش</span></button>' : '')
      + '</div>'

      /* ====== سطر دو: شناسه به‌صورت متن، مثل کارت اداری ====== */
      + (function(){
          const bits = [];
          const sd = String(pick(r,T.side) || '').trim();
          const ck = (function(){ try{ const k = taskCtrKeys(r)[0]; return k !== TK_NO_CTR ? k : ''; }catch(e){ return ''; } })();
          if(sd) bits.push(ck && nameKey(ck) === nameKey(canonicalName(sd) || sd)
            ? '<button type="button" class="ti-k lnk" data-hrprof="' + esc(ck) + '" title="پروندهٔ پیمانکار">' + esc(sd) + '</button>'
            : '<span class="ti-k">' + esc(sd) + '</span>');
          if(r.__adm && ck) bits.push('<button type="button" class="ti-k lnk" data-hrprof="' + esc(ck) + '" title="پروندهٔ پیمانکار">' + esc(ck) + '</button>');
          if(!r.__adm && pick(r,T.cat)) bits.push('<span class="tk-disc" style="--c:' + tkCatColor(pick(r,T.cat)) + '">' + esc(pick(r,T.cat)) + '</span>');
          if(r.__admKind === 'minute')
            bits.push('<span>' + (r.__exec ? 'اجرایی' : 'اداری') + '</span>');
          taskPlaceBits(r).forEach(x => bits.push(x));
          const who = [pick(r,T.m1), pick(r,T.m2)]
            .map(x => String(x || '').trim()).filter(Boolean);
          if(who.length) bits.push('<span class="ti-w">' + esc(who.join('، ')) + '</span>');
          return bits.length
            ? '<div class="task-meta">' + bits.join('<i></i>') + '</div>' : '';
        })()

      /* ====== سطر سه: در انتظار تأیید ====== */
      + (needsApproval(r)
          ? '<div class="task-wait"><span class="wait-tag">در انتظار تأیید</span>'
            + (canApprove()
                ? '<button type="button" class="mini go ap-btn" data-approve="'
                  + esc(pick(r,T.id) || '') + '">تأیید</button>' : '')
            + '</div>'
          : '')
      /* ====== سطر چهار: خط زمانی ابلاغ، امروز، موعد و انجام ====== */
      /* درصد پیشرفت، درست زیر نمودار و داخل همان قاب */
      + taskTlBlockHtml(r)
      + tkDepsHtml(r) + tkPlanHtml(r)

      /* ====== سطر پنج: موانع (قابل رفع، با تاریخچه) یا توضیحات ابلاغ ====== */
      + (taskNoteText(r) ? '<div class="task-note-txt"><b>توضیحات</b>' + esc(taskNoteText(r)) + '</div>' : '')
      + blockerSectionHtml(r)
      + commentBarHtml(r.__admKind || 'task', pick(r,T.id) || r.__admId || '',
          pick(r,T.title) || 'فعالیت', {
            owner: pick(r,T.m1) || pick(r,T.m2) || '',
            shareBody: [
              pick(r,T.side) ? String(pick(r,T.side)) : '',
              pick(r,T.m1) ? 'مسئول: ' + pick(r,T.m1) : '',
              'وضعیت: ' + st.label,
              pick(r,T.due) ? 'موعد: ' + taskDate(pick(r,T.due)) : '',
              pick(r,T.blockers)
                ? ((isNoteSide(r) ? 'توضیحات: ' : 'مانع: ') + String(pick(r,T.blockers)).slice(0,140))
                : ''
            ].filter(Boolean).join('\n')
          })
      + '</div>';
  }

  // گروه‌بندی فعالیت‌ها زیر عنوان دسته (اجرایی / اداری)
  /* نشان‌های ساده و خطی برای انواع فعالیت */
  const SEC_ICON = {
    // کلاه ایمنی کارگاه
    exec:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" '
         + 'stroke-linecap="round" stroke-linejoin="round">'
         + '<path d="M12 5.2c-3.6 0-6.5 3.1-6.5 6.9v3.4h13v-3.4c0-3.8-2.9-6.9-6.5-6.9z"/>'
         + '<path d="M12 5.2V3.4"/>'
         + '<path d="M8.6 15.5v-4.2M15.4 15.5v-4.2"/>'
         + '<path d="M3 18.6h18a1.4 1.4 0 001.4-1.4v-.3a1.4 1.4 0 00-1.4-1.4H3a1.4 1.4 0 00-1.4 1.4v.3A1.4 1.4 0 003 18.6z"/></svg>',
    minute:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" '
         + 'stroke-linecap="round" stroke-linejoin="round">'
         + '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/>'
         + '<path d="M9 13h7M9 17h5"/></svg>',
    adm:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" '
         + 'stroke-linecap="round" stroke-linejoin="round">'
         + '<path d="M3 8h18v11a1 1 0 01-1 1H4a1 1 0 01-1-1z"/>'
         + '<path d="M3 8l2-4h6l1.5 2H19l2 2"/></svg>',
    // بلندگو — فعالیت ابلاغی
    general:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" '
         + 'stroke-linecap="round" stroke-linejoin="round">'
         + '<path d="M4 10v4a1 1 0 001 1h3l5 4V5L8 9H5a1 1 0 00-1 1z"/>'
         + '<path d="M17.5 8.5a5 5 0 010 7"/></svg>',
    // فهرست تیک‌خورده — فعالیت عمومی
    chore:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" '
         + 'stroke-linecap="round" stroke-linejoin="round">'
         + '<path d="M9 11l2 2 4-4"/><path d="M6 3h12v18H6z"/></svg>'
  };

  // زیر نام هر فرد: اجرایی، صورتجلسه، اداری — و داخل هرکدام گروه‌بندی طبقه یا شاخه
  /* فعالیت‌های هر نفر: اول بازها با دسته‌بندی خودشان، بعد تکمیل‌شده‌ها
     در یک پنجرهٔ جدا (بسته) با همان دسته‌بندی. */
  /* بدنهٔ کارت هر نفر: یک نوار بخش‌بندی (اجرایی، صورتجلسه، دفتر فنی… و تکمیل‌شده)؛
     با زدن هر بخش فهرستش زیر نوار باز می‌شود. پنجره‌ها همان .subsec هستند تا پرش به
     مورد، جست‌وجو و نگه‌داشتن حالت باز مثل قبل کار کند. */
  function personOpenDoneHtml(items){
    const isDone = r => taskStatus(r).cls === 'done' && !needsApproval(r);
    /* ترتیب: بازها با موعد (معوق‌ها و نزدیک‌ترین اول، بی‌موعد آخر، هم‌موعد با شروع و عنوان)؛ تکمیل‌شده‌ها تازه‌ترین اول */
    const tOf = v => { const d = v ? faToDate(normDate(v) || v) : null; return d ? d.getTime() : null; };
    const byDue = (a, b) => { const da = tOf(pick(a,T.due)), db = tOf(pick(b,T.due)); if(da !== db){ if(da == null) return 1; if(db == null) return -1; return da - db; }
      const sa = tOf(pick(a,T.start)), sb = tOf(pick(b,T.start)); if(sa !== sb){ if(sa == null) return 1; if(sb == null) return -1; return sa - sb; }
      return String(pick(a,T.title) || '').localeCompare(String(pick(b,T.title) || ''), 'fa'); };
    const doneT = r => tOf(r['تاریخ تکمیل'] || r.__doneDate || '') || tOf(pick(r,T.due)) || 0;
    const op = items.filter(r => !isDone(r)).sort(byDue), dn = items.filter(isDone).sort((a, b) => doneT(b) - doneT(a));
    const critOf = L => { let n = 0; L.forEach(r => { try{ if(taskStatus(r).cls !== 'done' && criticalOf(pick(r,T.id) || r.__admId, pick(r,T.due), false, {kind: r.__admKind || 'task', startRaw: pick(r,T.start), review: inReview(r)})) n++; }catch(e){} }); return n; };
    /* هر بخش (باز / تکمیل‌شده): نوار نازک نوع‌ها + فهرست هر نوع */
    const pane = (key, list, label, open) => {
      const secs = personSecsOf(list);
      const S = secs.length ? secs : [{list, label:'همه', ico:''}];
      const types = S.length > 1 ? '<div class="tks2-types" role="tablist"><button type="button" class="on" data-tty="all">همه<em>' + toFa(list.length) + '</em></button>'
        + S.map((x, k) => { const c = key === 'o' ? critOf(x.list) : 0; return '<button type="button" data-tty="' + k + '">' + x.label + '<em>' + toFa(x.list.length) + '</em>' + (c ? '<i>' + toFa(c) + '</i>' : '') + '</button>'; }).join('') + '</div>' : '';
      return '<div class="subsec tks2-p' + (open ? ' open' : '') + '" data-tsp="' + key + '" data-ty="all"><button type="button" class="subsec-head" style="display:none !important"><b>' + label + '</b><span class="ss-ar"></span></button>'
        + types + '<div class="subsec-body">'
        + S.map((x, k) => '<div class="tks2-g" data-tg="' + k + '">' + (S.length > 1 ? '<div class="tks2-gh">' + (x.ico || '') + '<b>' + x.label + '</b><u>' + toFa(x.list.length) + '</u></div>' : '') + tasksByPosHtml(x.list) + '</div>').join('')
        + '</div></div>';
    };
    if(!items.length) return '<div class="tk-catnone">کاری ثبت نشده است.</div>';
    const crit = critOf(op);
    return '<div class="tks2">'
      + '<div class="tks2-seg" role="tablist">'
      +   '<button type="button" data-tst="o"' + (op.length ? '' : ' disabled') + '><span>باز</span><em>' + toFa(op.length) + '</em>' + (crit ? '<i title="نیازمند پیگیری">' + toFa(crit) + '</i>' : '') + '</button>'
      +   '<button type="button" data-tst="d" class="dn"' + (dn.length ? '' : ' disabled') + '><span>تکمیل‌شده</span><em>' + toFa(dn.length) + '</em></button>'
      + '</div>'
      + (op.length ? pane('o', op, 'باز', true) : '<div class="tk-catnone">کار بازی نمانده است.</div>')
      + (dn.length ? pane('d', dn, 'تکمیل‌شده', !op.length) : '')
      + '</div>';
  }
  document.addEventListener('click', e => {
    const st = e.target.closest && e.target.closest('.tks2-seg > [data-tst]');
    if(st){ e.stopPropagation(); const root = st.closest('.tks2'); const k = st.dataset.tst;
      root.querySelectorAll(':scope > .tks2-p').forEach(p => p.classList.toggle('open', p.dataset.tsp === k)); return; }
    const ty = e.target.closest && e.target.closest('.tks2-types > [data-tty]');
    if(ty){ e.stopPropagation(); const p = ty.closest('.tks2-p'); p.dataset.ty = ty.dataset.tty;
      p.querySelectorAll('.tks2-types > [data-tty]').forEach(b => b.classList.toggle('on', b === ty));
      p.querySelectorAll('.subsec-body > .tks2-g').forEach(g => { g.hidden = ty.dataset.tty !== 'all' && g.dataset.tg !== ty.dataset.tty; });
      try{ ty.scrollIntoView({inline:'nearest', block:'nearest', behavior:'smooth'}); }catch(err){} }
  }, true);
  function personSecsOf(items){
    const isGeneral = r => String(pick(r,T.side) || '').trim() === GENERAL_SIDE;
    const isChore = r => String(pick(r,T.side) || '').trim() === CHORE_SIDE;
    const isMinute = r => r.__admKind === 'minute';
    const isExec = r => !r.__adm || r.__exec === true;
    const rest0 = items.filter(r => !isGeneral(r) && !isChore(r));
    const rest = rest0.filter(r => !isMinute(r));
    return [
      {list: items.filter(isGeneral), label:'ابلاغی', ico: SEC_ICON.general},
      {list: items.filter(isChore), label:'عمومی', ico: SEC_ICON.chore},
      {list: rest.filter(isExec), label:'اجرایی', ico: SEC_ICON.exec},
      {list: rest0.filter(isMinute), label:'صورتجلسه', ico: SEC_ICON.minute},
      {list: rest.filter(r => !isExec(r)), label:'دفتر فنی', ico: SEC_ICON.adm}
    ].filter(x => x.list.length);
  }
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('.tks-bar > [data-tks]'); if(!t) return;
    e.stopPropagation();
    const root = t.closest('.tks'), k = t.dataset.tks;
    const pane = root.querySelector(':scope > [data-tksp="' + k + '"]'); if(!pane) return;
    const was = pane.classList.contains('open');
    root.querySelectorAll(':scope > .tks-p').forEach(p => p.classList.toggle('open', !was && p === pane));
    try{ t.scrollIntoView({inline:'nearest', block:'nearest', behavior:'smooth'}); }catch(err){}
  }, true);
  function personSectionsHtml(items){
    const isGeneral = r => String(pick(r,T.side) || '').trim() === GENERAL_SIDE;
    const isChore = r => String(pick(r,T.side) || '').trim() === CHORE_SIDE;
    const isMinute = r => r.__admKind === 'minute';
    const isExec = r => !r.__adm || r.__exec === true;
    const general = items.filter(isGeneral);
    const chores  = items.filter(isChore);
    const rest0 = items.filter(r => !isGeneral(r) && !isChore(r));
    const minutes = rest0.filter(isMinute);
    const rest = rest0.filter(r => !isMinute(r));
    const exec = rest.filter(isExec);
    const adm  = rest.filter(r => !isExec(r));

    const secs = [
      {list: general, label:'فعالیت ابلاغی', ico: SEC_ICON.general},
      {list: chores,  label:'فعالیت عمومی',  ico: SEC_ICON.chore},
      {list: exec,    label:'اجرایی',        ico: SEC_ICON.exec},
      {list: minutes, label:'صورتجلسه',      ico: SEC_ICON.minute},
      {list: adm,     label:'دفتر فنی',      ico: SEC_ICON.adm}
    ].filter(x => x.list.length);

    if(!secs.length) return tasksByPosHtml(items);

    // هر نوع فعالیت، پنجرهٔ تاشوی خودش را دارد و پیش‌فرض بسته است
    // حتی وقتی فقط یک نوع باشد، تا ساختار برای همه یکسان بماند
    return secs.map(x => {
      let done = 0;
      x.list.forEach(r => { if(taskStatus(r).cls === 'done') done++; });
      // چند مورد از این دسته هشدار دارند؟
      let alerts = 0;
      x.list.forEach(r => {
        const st2 = taskStatus(r);
        if(st2.cls === 'done') return;
        if(criticalOf(pick(r,T.id) || r.__admId, pick(r,T.due), false,
             {kind: r.__admKind || 'task', startRaw: pick(r,T.start), review: inReview(r)})) alerts++;
      });

      return '<div class="subsec' + (alerts ? ' has-alert' : '') + '">'
        + '<button type="button" class="subsec-head">'
        +   '<span class="ss-ico">' + x.ico + '</span>'
        +   '<b>' + x.label + '</b>'
        +   '<span class="n">' + toFa(x.list.length) + ' مورد'
        +     (done ? ' · ' + toFa(done) + ' انجام‌شده' : '') + '</span>'
        +   '<span class="ss-ar">▾</span>'
        +   (alerts
              ? '<span class="sec-alert-wrap">'
                + '<span class="sec-alert" data-secjump="1" '
                +   'title="' + toFa(alerts) + ' مورد نیازمند پیگیری">'
                +   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" '
                +   'stroke-width="2.2" stroke-linecap="round">'
                +   '<path d="M12 7.5v6"/><path d="M12 17h.01"/></svg></span>'
                + '<span class="sec-count">' + toFa(alerts) + '</span></span>'
              : '')
        + '</button>'
        + '<div class="subsec-body">' + tasksByPosHtml(x.list) + '</div></div>';
    }).join('');
  }

  // هر بخش (اجرایی، صورتجلسه، اداری) داخل پنجرهٔ تاشو و پیش‌فرض بسته


  // نوار پرش لیست فعالیت: در نمای گروهی نام افراد، در نمای جدولی بخش‌ها
  function rebuildTaskJump(mode, names){
    const bar = document.getElementById('taskJumpBar');
    if(!bar) return;
    bar.innerHTML = (mode === 'people')
      ? (names || []).map((n,i) =>
          '<button type="button" class="mini" data-jumpt="taskP'+i+'">'+esc(n)+'</button>').join('')
      : '<button type="button" class="mini" data-jumpt="taskStats">آمار</button>'
        + '<button type="button" class="mini" data-jumpt="taskTable">جدول فعالیت‌ها</button>';
    if(window.updateJumpActive) setTimeout(window.updateJumpActive, 60);
  }

  // گروه‌بندی بر اساس نام افراد — برای هر دو پنجرهٔ باز و تکمیل‌شده
  function renderPersonGroups(list, idPrefix){
    const pre = idPrefix || 'doneP';
    const people = new Map();
    const push = (p, r) => {
      if(!people.has(p)) people.set(p, []);
      people.get(p).push(r);
    };
    (list || []).forEach(r => {
      const who = [pick(r,T.m1), pick(r,T.m2)].filter(Boolean);
      if(who.length) who.forEach(p => push(p, r));
      else push('بدون مسئول', r);
    });
    const sp = taskPeopleSplit(people);
    return tkLevelsHtml(sp, people, (p, i) => {
        const items = people.get(p);
        return '<div class="eng foldable" id="'+pre+i+'">'
          + '<button type="button" class="eng-head">' + avatarHtml(p) + personName(p)
          + '<span class="meta">' + toFa(items.length) + ' مورد</span>'
          + '<span class="eng-ar">▾</span></button>'
          + '<div class="eng-body">' + personSectionsHtml(items) + '</div></div>';
      }, pre);
  }

