  /* ====== قراردادهای پایهٔ پروژه (کشویی شماره/طرف/موضوع) — از سرور («قرارداد پایه»)، نه از کد ====== */
  const CT_BASE_K = 'قرارداد پایه';
  let CT_BASE = [];
  window.ctBaseLoad = lists => {
    CT_BASE = ((lists && lists[CT_BASE_K]) || []).map(v => { const t = String(v || ''), k = t.indexOf('\u00a6'); if(k < 1) return null; let o = {}; try{ o = JSON.parse(t.slice(k + 1)) || {}; }catch(e){} return {n: t.slice(0, k).trim(), p: String(o.p || ''), s: String(o.s || '')}; }).filter(Boolean);
    try{ mergeIntoList('contractNoList', CT_BASE.map(x => x.n)); mergeIntoList('contractPartyList', CT_BASE.map(x => x.p)); mergeIntoList('contractSubjectList', CT_BASE.map(x => x.s)); }catch(e){}
  };
  /* انتقال یک‌بارهٔ داده‌های اولیهٔ پروژهٔ اصلی به پایگاه‌داده.
     فقط مدیر سامانه، فقط پروژهٔ اصلی، فقط وقتی نشانِ «انتقال دادهٔ اولیه» نیست؛ هر چه در سرور هست دست نمی‌خورد.
     داده در lib/seed-p1.json است و بعد از انتقال دیگر خوانده نمی‌شود. */
  const SEED_MARK = 'انتقال دادهٔ اولیه';
  window.seedP1Run = async lists => {
    if(window.seedP1Run.__on || window.seedP1Run.__done || BACKEND !== 'supabase' || !lists) return;
    let pj = 'p1'; try{ pj = localStorage.getItem('siteLogM.project.v1') || 'p1'; }catch(e){}
    if(pj !== 'p1' || (lists[SEED_MARK] || []).length) return;
    try{ if(!isAdminUser()) return; }catch(e){ return; }
    window.seedP1Run.__on = 1;
    try{
      const r = await fetch('lib/seed-p1.json', {cache: 'no-store'}); if(!r.ok) throw new Error('seed ' + r.status);
      const D = await r.json();
      const have = k => new Set((lists[k] || []).map(String));
      const put = async (kind, vals) => { const h = have(kind), body = Array.from(new Set(vals.map(v => String(v || '').trim()).filter(v => v && !h.has(v)))).map(value => ({kind, value}));
        for(let i = 0; i < body.length; i += 200) await listsPut(body.slice(i, i + 200), 'ignore'); return body.map(x => x.value); };
      const LID = {'پیمانکار': 'contractorList', 'ماشین‌آلات': 'machineList', 'موقعیت جزء': 'subList', 'تخصص': 'skillList'};
      for(const k of Object.keys(D.lists || {})){ const add = await put(k, D.lists[k]); try{ LID[k] && mergeIntoList(LID[k], add); }catch(e){} }
      const ctHave = new Set(CT_BASE.map(x => x.n));
      const ctAdd = await put(CT_BASE_K, (D.contracts || []).filter(x => !ctHave.has(x.n)).map(x => x.n + '\u00a6' + JSON.stringify({p: x.p, s: x.s})));
      if(ctAdd.length){ const L = {}; L[CT_BASE_K] = (lists[CT_BASE_K] || []).concat(ctAdd); window.ctBaseLoad(L); }
      try{ if(!window.rptHasCfg() && Array.isArray(D.reporters) && D.reporters.length) await window.rptSetReq(D.reporters); }catch(e){}
      try{ window.pjSeedP1 && await window.pjSeedP1(D); }catch(e){}
      await listsPut([{kind: SEED_MARK, value: 'v' + (D.v || 1)}], 'ignore');
      window.seedP1Run.__done = 1;
      try{ clearNetCache(); }catch(e){}
    }catch(e){ try{ console.warn('seedP1', e); }catch(e2){} }
    window.seedP1Run.__on = 0;
  };

  /* ====== موارد اداری ====== */
  const AD = {
    id:['شناسه'], rid:['شناسه گزارش'], time:['زمان ثبت'], date:['تاریخ'],
    project:['پروژه'], eng:['مهندس'],
    sName:['نام قرارداد'], sParty:['طرف قرارداد'], sCno:['شماره قرارداد'],
    sType:['نوع صورت وضعیت'],
    sNo:['شماره صورت وضعیت'], sAmount:['مبلغ صورت وضعیت'], sPaid:['مبلغ پرداختی'],
    sDate:['تاریخ ارسال'], sNotify:['نوع ابلاغ'], sNote:['توضیحات'],
    sPayStatus:['وضعیت پرداخت'], sPayDate:['تاریخ پرداخت'], sRev:['ویرایش صورت وضعیت'],
    cTitle:['عنوان قرارداد'], cNo:['شماره قرارداد'], cParty:['طرف قرارداد'],
    cSubject:['موضوع قرارداد'], cAmount:['مبلغ قرارداد'], cPaid:['مبلغ پرداختی'],
    cDate:['تاریخ ارسال'], cNotify:['وضعیت ابلاغ'], cStart:['تاریخ شروع قرارداد'],
    cAdd:['شماره الحاقیه'], cEnd:['تاریخ اتمام قرارداد'], cType:['نوع قرارداد'],
    hist:['تاریخچهٔ ارسال'], review:['وضعیت رسیدگی'], mTeam:['تیم انجام'],
    rvWho:['rvWho'], rvDone:['rvDone'],
    rvIS:['rvISent'], rvIO:['rvIOk'],
    rvPS:['rvPSent'],    rvPO:['rvPOk'],
    rvCS:['rvCSent'],     rvCO:['rvCOk'],
    rvID:['rvIDays'], rvPD:['rvPDays'],
    rvCD:['rvCDays'], rvTD:['rvTotalDays'], rvLog:['rvStageLog'],
    mMeet:['تاریخ صورتجلسه'], mDone:['انجام شده'], mDoneDate:['تاریخ تکمیل'],
    mNotify:['وضعیت ابلاغ'],
    mId:['شناسه جلسه'], mSubject:['موضوع صورتجلسه'], mOwner:['مسئول'], mFollow:['مسئول پیگیری'],
    mDate:['تاریخ اقدام'], mIdx:['ردیف بند'], mText:['شرح بند'], mCat:['نوع بند'],
    lSubject:['موضوع نامه'], lNo:['شماره نامه'], lParty:['طرف مقابل'],
    lDate:['تاریخ ارسال'], lNotify:['وضعیت ابلاغ'],
    dTitle:['عنوان مدرک'], dNo:['شماره مدرک'], dDisc:['رشته'], dRev:['ویرایش'], dParty:['طراح'],
    dType:['نوع سند'], dOrigin:['مبدأ'], dFloor:['طبقه'], dZone:['محل کارکرد'],
    dDate:['تاریخ ارسال'], dStatus:['وضعیت مدرک'], dNotify:['وضعیت ابلاغ'], dNote:['توضیحات'],
    due:['موعد اتمام'],
    link:['لینک']
  };
  const ST_TYPES = ['موقت', 'مستقل', 'قطعی'];
  /* فاکتور: سندی در دستهٔ قراردادها که شمارهٔ خودِ فروشنده را دارد؛ در «آخرین شماره» حساب نمی‌شود.
     سندهای قدیمی که «فاکتور» در عنوانشان آمده هم فاکتورند. */
  function ctIsInvoice(r){
    if(!r) return false;
    if(String(pick(r,AD.cType) || '').trim() === 'فاکتور') return true;
    return /فاکتور/.test(String(pick(r,AD.cTitle) || '') + ' ' + String(pick(r,AD.cSubject) || ''));
  }
  /* «آخرین شماره» فقط از شماره‌های فرم خودمان: الگوی غالب شماره‌ها (مثلاً «#-#» یا «RA-#-#»)؛
     شماره‌هایی با الگوی دیگر (شمارهٔ طرف مقابل) و فاکتورها کنار می‌روند */
  const noSig = v => toEn(String(v || '')).trim().replace(/\s+/g, '').replace(/\d+/g, '#');
  function admOwnNoRows(kind, rows, noKey){
    let L = rows.filter(r => String(pick(r, noKey) || '').trim());
    if(kind === 'contract') L = L.filter(r => !ctIsInvoice(r));
    const cnt = new Map();
    L.forEach(r => { const g = noSig(pick(r, noKey)); cnt.set(g, (cnt.get(g) || 0) + 1); });
    let best = '', bn = 0; cnt.forEach((n, g) => { if(n > bn){ bn = n; best = g; } });
    return best ? L.filter(r => noSig(pick(r, noKey)) === best) : L;
  }
  /* نامه‌ها دو دسته‌اند: ارسالی (پیش‌فرض همهٔ نامه‌های قبلی) و دریافتی از پیمانکار یا کارفرما */
  /* ====== کدینگ شمارهٔ نامه (قابل تغییر) ======
     قالب با چند جانشین ساخته می‌شود: {ماه} دو رقم ماه، {سال} دو رقم سال، {سال۴} چهار رقم سال،
     {شماره} شمارهٔ ردیف. هر چیز دیگر (مثل «آ» و خط تیره) همان‌طور می‌ماند. پیش‌فرض: «آ-{ماه}-{شماره}».
     شمارهٔ ردیف می‌تواند هر ماه یا هر سال از ۱ شروع شود. قالب در جدول فهرست‌ها برای همه ذخیره می‌شود. */
  const LTR_TPL_KIND = 'کدینگ شماره نامه';
  const LTR_TPL_DEF = {t: 'آ-{ماه}-{شماره}', pad: 2, reset: 'none'};
  let ltrTpl = (function(){ try{ const v = JSON.parse(localStorage.getItem('siteLogM.ltrTpl') || 'null'); if(v && v.t) return v; }catch(e){} return Object.assign({}, LTR_TPL_DEF); })();
  let ltrTplLoaded = false;
  async function ltrTplLoad(){
    if(ltrTplLoaded || BACKEND !== 'supabase') return ltrTpl;
    try{
      const rows = await supaFetch('lists?kind=eq.' + encodeURIComponent(LTR_TPL_KIND) + '&select=value&limit=5', {prefer:'return=representation'}) || [];
      const v = rows.length ? JSON.parse(rows[rows.length - 1].value) : null;
      if(v && v.t){ ltrTpl = v; try{ localStorage.setItem('siteLogM.ltrTpl', JSON.stringify(v)); }catch(e){} }
      ltrTplLoaded = true;
    }catch(e){}
    return ltrTpl;
  }
  async function ltrTplSave(v){
    const old = await supaFetch('lists?kind=eq.' + encodeURIComponent(LTR_TPL_KIND) + '&select=value', {prefer:'return=representation'}).catch(() => []) || [];
    for(const o of old){ try{ await kxListDel(LTR_TPL_KIND, o.value); }catch(e){} }
    await kxListAdd(LTR_TPL_KIND, JSON.stringify(v));
    ltrTpl = v; ltrTplLoaded = true;
    try{ localStorage.setItem('siteLogM.ltrTpl', JSON.stringify(v)); }catch(e){}
  }
  function ltrNow(){ const p = toEn(todayShamsi()).split(/\D+/).filter(Boolean); return {y4: p[0] || '', y2: String(p[0] || '').slice(-2), m: String(p[1] || '').padStart(2, '0')}; }
  const LTR_TOK = /\{(ماه|سال۴|سال4|سال|شماره)\}/g;
  /* قالب ← عبارت منظم برای خواندن شماره‌های قبلی */
  function ltrTplRe(t){
    let re = '', last = 0, m, groups = [];
    LTR_TOK.lastIndex = 0;
    while((m = LTR_TOK.exec(t))){
      re += t.slice(last, m.index).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[-‐–—]/g, '[-‐–—]');
      const k = m[1] === 'سال4' ? 'سال۴' : m[1];
      re += k === 'ماه' ? '(\\d{1,2})' : k === 'سال' ? '(\\d{2})' : k === 'سال۴' ? '(\\d{4})' : '(\\d+)';
      groups.push(k); last = m.index + m[0].length;
    }
    re += t.slice(last).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[-‐–—]/g, '[-‐–—]');
    return {re: new RegExp('^\\s*' + re + '\\s*$'), groups};
  }
  function ltrFormat(tpl, seq){
    const n = ltrNow();
    return toFa(String(tpl.t).replace(LTR_TOK, (x, k) => k === 'ماه' ? n.m : k === 'سال' ? n.y2 : (k === 'سال۴' || k === 'سال4') ? n.y4 : String(seq).padStart(+tpl.pad || 1, '0')));
  }
  /* شمارهٔ بعدیِ نامهٔ ارسالی طبق قالب */
  function ltrNextNo(tpl){
    tpl = tpl || ltrTpl;
    if(!tpl || !tpl.t || tpl.t.indexOf('{شماره}') === -1) return '';
    const {re, groups} = ltrTplRe(toEn(tpl.t)), n = ltrNow();
    const all = (typeof adminAll !== 'undefined' && adminAll) ? adminAll.filter(x => x.kind === 'letter' && ltrDirOf(x.row) === 'ارسالی') : [];
    let mx = 0;
    all.forEach(x => {
      const m = toEn(String(pick(x.row, AD.lNo) || '')).match(re); if(!m) return;
      const g = {}; groups.forEach((k, i) => { g[k] = m[i + 1]; });
      if(tpl.reset === 'month' && ((g['ماه'] && String(g['ماه']).padStart(2, '0') !== n.m) || (g['سال'] && g['سال'] !== n.y2) || (g['سال۴'] && g['سال۴'] !== n.y4))) return;
      if(tpl.reset === 'year' && ((g['سال'] && g['سال'] !== n.y2) || (g['سال۴'] && g['سال۴'] !== n.y4))) return;
      const v = parseInt(g['شماره'], 10); if(!isNaN(v) && v > mx) mx = v;
    });
    return ltrFormat(tpl, mx + 1);
  }
  /* پنجرهٔ تنظیم کدینگ */
  function ltrTplOpen(input){
    let m = document.getElementById('ltrTplModal');
    if(!m){ m = document.createElement('div'); m.id = 'ltrTplModal'; m.className = 'modal-bg ccl-bg'; m.innerHTML = '<div class="modal ccl ltt" role="dialog" aria-modal="true" aria-label="کدینگ شمارهٔ نامه"></div>'; document.body.appendChild(m); }
    const T = Object.assign({}, LTR_TPL_DEF, ltrTpl);
    const box = m.querySelector('.ltt');
    const paint = () => { const v = read(); box.querySelector('.ltt-pv b').textContent = ltrNextNo(v) || ltrFormat(v, 1); };
    const read = () => ({t: box.querySelector('.ltt-t').value.trim() || LTR_TPL_DEF.t, pad: +box.querySelector('.ltt-pad').value || 1, reset: box.querySelector('.ltt-rs').value});
    box.innerHTML = '<div class="ccl-h"><span><b>کدینگ شمارهٔ نامه</b><small>قالب شمارهٔ نامه‌های ارسالی؛ برای همه یکی است</small></span><button type="button" class="ccl-x" data-lttx="1" aria-label="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div>'
      + '<div class="ltt-b">'
      + '<label class="ctc-f"><span>قالب</span><input type="text" class="ltt-t" value="' + esc(T.t) + '" dir="rtl" autocomplete="off"></label>'
      + '<div class="ltt-tok">' + ['{ماه}', '{سال}', '{سال۴}', '{شماره}'].map(x => '<button type="button" data-ltttok="' + x + '">' + x + '</button>').join('') + '</div>'
      + '<p class="ltt-h">{ماه}: دو رقم ماه · {سال}: دو رقم سال · {سال۴}: سال کامل · {شماره}: شمارهٔ ردیف. حرف‌ها و خط تیره همان‌طور می‌مانند؛ مثلاً «آ-{ماه}-{شماره}» یا «ف/{سال}/{شماره}».</p>'
      + '<div class="ltt-g"><label class="ctc-f"><span>تعداد رقم شماره</span><select class="ltt-pad">' + [1,2,3,4].map(n => '<option value="' + n + '"' + (+T.pad === n ? ' selected' : '') + '>' + toFa(n) + ' رقم</option>').join('') + '</select></label>'
      + '<label class="ctc-f"><span>شروع دوباره از ۱</span><select class="ltt-rs">' + [['none','هرگز (پشت سر هم)'],['month','هر ماه'],['year','هر سال']].map(([k, l]) => '<option value="' + k + '"' + (T.reset === k ? ' selected' : '') + '>' + l + '</option>').join('') + '</select></label></div>'
      + '<div class="ltt-pv">شمارهٔ بعدی: <b></b></div>'
      + '<div class="ltt-a"><button type="button" class="mx-btn pri" data-lttsave="1">ذخیره</button><button type="button" class="mx-btn" data-lttdef="1">پیش‌فرض</button></div></div>';
    m.hidden = false; paint();
    box.oninput = box.onchange = paint;
    box.onclick = async e => {
      const t = e.target;
      if(t === m || t.closest('[data-lttx]')){ m.hidden = true; return; }
      const tk = t.closest('[data-ltttok]'); if(tk){ const i = box.querySelector('.ltt-t'); const p = i.selectionStart != null ? i.selectionStart : i.value.length; i.value = i.value.slice(0, p) + tk.dataset.ltttok + i.value.slice(p); i.focus(); paint(); return; }
      if(t.closest('[data-lttdef]')){ box.querySelector('.ltt-t').value = LTR_TPL_DEF.t; box.querySelector('.ltt-pad').value = '2'; box.querySelector('.ltt-rs').value = 'none'; paint(); return; }
      if(t.closest('[data-lttsave]')){
        const v = read();
        if(v.t.indexOf('{شماره}') === -1){ showDialog('warn', 'قالب ناقص', 'قالب باید {شماره} داشته باشد.'); return; }
        t.disabled = true;
        try{ await ltrTplSave(v); m.hidden = true;
          if(input && input.isConnected && (!input.value.trim() || input.value === input.dataset.sug)){ const sg = ltrNextNo(); input.value = sg; input.dataset.sug = sg; }
          showDialog('ok', 'ذخیره شد', 'کدینگ تازه برای نامه‌های بعدی به کار می‌رود.'); }
        catch(err){ t.disabled = false; showDialog('err', 'ذخیره نشد', friendlyErr(err)); }
      }
    };
    m.onclick = e => { if(e.target === m) m.hidden = true; };
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-ltrtpl]'); if(!b) return;
    e.preventDefault(); e.stopPropagation();
    const input = b.closest('.field') && b.closest('.field').querySelector('.a-lNo');
    ltrTplLoad().then(() => ltrTplOpen(input));
  }, true);
  document.addEventListener('focusin', e => {
    const i = e.target; if(!i || !i.classList || !i.classList.contains('a-lNo') || i.value.trim()) return;
    const host = i.closest('[data-new-kind="letter"]'); if(!host) return;
    const dr = host.querySelector('.a-lDir'); if(dr && dr.value === 'دریافتی') return;
    ltrTplLoad().then(() => { if(i.value.trim()) return; const sug = ltrNextNo(); if(sug){ i.value = sug; i.dataset.sug = sug; try{ i.select(); }catch(err){} } });
  });
  const ltrDirOf = r => String((r && exact(r,'جهت نامه')) || '').trim() === 'دریافتی' ? 'دریافتی' : 'ارسالی';
  /* نامه — درون‌سازمانی/برون‌سازمانی و رونوشت؛ در lists («مشخصات نامه»، «شناسه¦JSON {sc, team, cc}») تا ستون تازه لازم نباشد.
     درون‌سازمانی فقط برای تیمِ ثبت‌کننده (و رونوشت‌ها، مسئول، ثبت‌کننده) دیده می‌شود؛ رونوشت نامه را برای آن شخص (حتی بی‌دسترسی به نامه‌ها) نشان می‌دهد. */
  /* طبقه و محل صورت وضعیت و قرارداد (ستون ندارند) — lists «محل سند»: «kind:id¦محل» ؛ همان انتخابگر طبقه/محل گزارش روزانه */
  const DOC_LOC_KIND = 'محل سند', DOC_LOC = new Map();
  window.docLocLoad = lists => { DOC_LOC.clear(); ((lists && lists[DOC_LOC_KIND]) || []).forEach(v => { const s0 = String(v), i = s0.indexOf('¦'); if(i < 1) return; DOC_LOC.set(s0.slice(0, i), s0.slice(i + 1)); }); };
  const docLocOf = (kind, r) => DOC_LOC.get(kind + ':' + String(pick(r,AD.id) || '')) || '';
  window.docLocOf = docLocOf;
  async function docLocSave(kind, id, v){ id = String(id || ''); if(!id) return; const k = kind + ':' + id; v = String(v || '').trim(); if((DOC_LOC.get(k) || '') === v) return;
    await listsDel(DOC_LOC_KIND, {like: k + '¦*'}).catch(() => {});
    if(v){ await listsPut([{kind: DOC_LOC_KIND, value: k + '¦' + v}], 'merge'); DOC_LOC.set(k, v); } else DOC_LOC.delete(k);
    try{ clearNetCache(); }catch(e){} }
  window.docLocSave = docLocSave;
  function docLocSecHtml(kind, r){ const cur = r && pick(r,AD.id) ? docLocOf(kind, r) : '', zi = cur.indexOf(' › '), l1 = zi > 0 ? cur.slice(0, zi) : cur, sub = zi > 0 ? cur.slice(zi + 3) : '', uid = 'dl' + Math.random().toString(36).slice(2, 8);
    try{ return '<div class="field ds-sl" style="grid-column:1 / -1">' + slHtml('a-xLoc', 'a-xLocSub', l1, sub, uid + 'z', uid + 'p', {multi: 1}) + '</div>'; }catch(e){ return ''; } }
  const LTR_META_KIND = 'مشخصات نامه', LTR_META = new Map();
  window.ltrMetaLoad = lists => { LTR_META.clear(); ((lists && lists[LTR_META_KIND]) || []).forEach(v => { const s0 = String(v), i = s0.indexOf('¦'); if(i < 1) return; try{ LTR_META.set(s0.slice(0, i), JSON.parse(s0.slice(i + 1)) || {}); }catch(e){} });
    try{ if(typeof adminAll !== 'undefined' && adminAll.length){ const n0 = adminAll.length; adminAll = adminAll.filter(x => x.kind !== 'letter' || ltrVisible(x.row) !== false); if(adminAll.length !== n0) try{ applyAdminFilters(); }catch(e){} } }catch(e){} };
  const ltrMeta = r => LTR_META.get(String(pick(r,AD.id) || '')) || {};
  window.ltrMeta = ltrMeta;
  const ltrIsIn = r => { const m = ltrMeta(r); return m.sc ? m.sc === 'in' : String(pick(r,AD.lNotify) || '').trim() === 'درون‌سازمانی'; };
  const ltrCcOf = r => (ltrMeta(r).cc || []).filter(Boolean);
  /* رونوشت به شخص، به سمت پروژه («تیم: کارفرما») یا به یک شرکت («شرکت: …»)؛ همهٔ اعضای آن سمت/شرکت نامه را می‌بینند و اعلان می‌گیرند */
  const LTR_TEAMS = [['pm', 'مدیریت پروژه'], ['emp', 'کارفرما'], ['cons', 'مشاور و ناظر'], ['own', 'مالک'], ['dsg', 'طراح'], ['ctr', 'پیمانکاران']];
  window.LTR_TEAMS = LTR_TEAMS;
  function ccParse(e){ e = String(e || '').trim();
    let m = /^تیم\s*[:：]\s*(.+)$/.exec(e); if(m){ const t = LTR_TEAMS.find(x => x[1] === m[1].trim()); return {t: 'side', v: t ? t[0] : '', label: m[1].trim()}; }
    m = /^شرکت\s*[:：]\s*(.+)$/.exec(e); if(m) return {t: 'party', v: m[1].trim(), label: m[1].trim()};
    return {t: 'p', v: e, label: e}; }
  window.ccParse = ccParse;
  const ccPeople = () => { try{ return (window.__peopleAll && window.__peopleAll.length ? window.__peopleAll : peopleRows).filter(p => p && p.name && p.active !== false).map(p => p.name); }catch(e){ return []; } };
  function ccHit(e, n){ const c = ccParse(e); n = n || activeUserName() || ''; if(!n) return false;
    if(c.t === 'p') return nameKey(c.v) === nameKey(n);
    if(c.t === 'side'){ if(!c.v) return false; try{ return (window.avaSide ? window.avaSide(n) : '') === c.v; }catch(er){ return false; } }
    try{ const pt = window.extPartyOf ? window.extPartyOf(n) : ''; return !!pt && nameKey(pt) === nameKey(c.v); }catch(er){ return false; } }
  /* همهٔ افراد یک رونوشت (برای اعلان) */
  function ccMembers(e){ const c = ccParse(e); if(c.t === 'p') return [c.v]; return ccPeople().filter(n => ccHit(e, n)); }
  window.ccMembers = ccMembers;
  const ltrCcMine = r => ltrCcOf(r).some(e => ccHit(e));
  window.ltrCcMine = ltrCcMine;
  /* تیم هر نفر: شرکت بیرونی (پیمانکار، مشاور…)، سازمانِ عضو، وگرنه سمت چارت (تیم مدیریت پروژه، کارفرما…) */
  function ltrTeamOf(n){ n = String(n || ''); try{ const ex = (window.extPartyOf && window.extPartyOf(n)) || (window.ctrOfRep && window.ctrOfRep(n)); if(ex) return 'x:' + nameKey(ex); }catch(e){}
    try{ if(window.orgAll){ const o = window.orgAll().find(o => o.m.some(x => nameKey(x.u) === nameKey(n))); if(o) return 'o:' + nameKey(o.n); } }catch(e){}
    try{ const sd = ogPersonInfo(n).side; if(sd) return 's:' + sd; }catch(e){} return 's:pm'; }
  window.ltrTeamOf = ltrTeamOf;
  /* 'cc' = رونوشت دارد (همیشه می‌بیند)، false = درون‌سازمانیِ تیم دیگر، null = قاعدهٔ معمول */
  function ltrVisible(r){ const m = ltrMeta(r), mk = nameKey(activeUserName() || ''); if(!mk) return null;
    if((m.cc || []).some(n => ccHit(n))) return 'cc';
    if(!ltrIsIn(r)) return null;
    if(nameKey(pick(r, AD_OWNER.letter) || '') === mk || nameKey(pick(r, AD.eng) || '') === mk) return null;
    const team = m.team || ltrTeamOf(pick(r, AD.eng) || pick(r, AD_OWNER.letter) || '');
    return ltrTeamOf(activeUserName()) === team ? null : false; }
  window.ltrVisible = ltrVisible;
  async function ltrMetaSave(id, m, row){ id = String(id || ''); if(!id) return;
    const old = LTR_META.get(id) || {}, cc = Array.from(new Set((m.cc || []).map(x => String(x).trim()).filter(Boolean)));
    const nv = {sc: m.sc === 'in' ? 'in' : 'ex', team: m.sc === 'in' ? (old.team || ltrTeamOf(activeUserName())) : '', cc};
    await listsDel(LTR_META_KIND, {like: id + '¦*'}).catch(() => {});
    if(nv.sc === 'in' || cc.length){ await recPut(LTR_META_KIND, id, nv, 'merge'); LTR_META.set(id, nv); }
    else LTR_META.delete(id);
    /* رونوشتِ تازه: اعلان به همان شخص */
    const was = new Set((old.cc || []).map(nameKey)), me = nameKey(activeUserName() || '');
    let ttl = 'نامه'; try{ if(row) ttl = 'نامه ' + (pick(row,AD.lNo) ? toFa(pick(row,AD.lNo)) + ' — ' : '') + (pick(row,AD.lSubject) || ''); }catch(e){}
    const sent = new Set([me]);
    for(const e0 of cc){ if(was.has(nameKey(e0))) continue; const c0 = ccParse(e0);
      for(const n of ccMembers(e0)){ const k0 = nameKey(n); if(!k0 || sent.has(k0)) continue; sent.add(k0);
        try{ await nudgeTo(n, 'letter', ttl, activeUserName() + ' رونوشت این نامه را ' + (c0.t === 'p' ? 'برای شما' : 'برای «' + c0.label + '»') + ' فرستاد.', id); }catch(e){} } }
    try{ clearNetCache(); }catch(e){}
  }
  window.ltrMetaSave = ltrMetaSave;
  let admLtrSc = ''; try{ const v = localStorage.getItem(pjLs('ltrSc')); if(/^(in|ex|cc)$/.test(v || '')) admLtrSc = v; }catch(e){}
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-ltrscf]'); if(!b) return; e.preventDefault(); e.stopPropagation();
    admLtrSc = b.dataset.ltrscf; try{ localStorage.setItem(pjLs('ltrSc'), admLtrSc); }catch(er){} try{ applyAdminFilters(); }catch(er){} }, true);
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-ltrsc]'); if(!b) return; e.preventDefault(); e.stopPropagation();
    const f = b.closest('.ltr-scf'); if(!f) return; f.querySelectorAll('[data-ltrsc]').forEach(x => x.classList.toggle('on', x === b)); const h = f.querySelector('.a-lSc'); if(h) h.value = b.dataset.ltrsc;
    /* وضعیت ابلاغ نامه همان دامنه است */
    try{ const host = f.closest('.nf-body, [data-new-kind], .rv, .af, form') || document; const ns = host.querySelector('select.a-lNotify'), v = b.dataset.ltrsc === 'in' ? 'درون‌سازمانی' : 'برون‌سازمانی';
      if(ns){ ns.value = v; const w = ns.closest('.af-autonf'); if(w){ const t = w.querySelector('[data-afnf]'); if(t) t.textContent = v; const sm = w.querySelector('small'); if(sm) sm.textContent = b.dataset.ltrsc === 'in' ? 'نامه داخل تیم پروژه' : 'نامه با طرف بیرون از پروژه'; } } }catch(er){} }, true);
  let admLtrDir = 'ارسالی';
  try{ const v = localStorage.getItem('siteLogM.ltrDir'); if(v === 'دریافتی' || v === 'ارسالی') admLtrDir = v; }catch(e){}
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-ltrdir]'); if(!b) return;
    e.preventDefault(); e.stopPropagation();
    const f = b.closest('.ltr-dirf'); if(!f) return;
    f.querySelectorAll('[data-ltrdir]').forEach(x => x.classList.toggle('on', x === b));
    const sel = f.querySelector('.a-lDir'); if(sel){ sel.value = b.dataset.ltrdir; sel.dispatchEvent(new Event('change', {bubbles: true})); }
    /* شمارهٔ پیشنهادی فقط برای نامهٔ ارسالی؛ نامهٔ دریافتی شمارهٔ فرستنده را دارد */
    const host = f.closest('.nf-body, [data-new-kind], .nf') || f.parentElement;
    const no = host && host.querySelector('.a-lNo');
    if(no && no.dataset.sug != null){
      const sug = no.dataset.sug || ltrNextNo();
      if(b.dataset.ltrdir === 'دریافتی'){ if(no.value === sug) no.value = ''; }
      else if(!no.value.trim()){ no.value = sug; no.dataset.sug = sug; }
    }
  }, true);
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-ltrseg]'); if(!b) return;
    e.preventDefault(); e.stopPropagation();
    admLtrDir = b.dataset.ltrseg; try{ localStorage.setItem('siteLogM.ltrDir', admLtrDir); }catch(err){} if(admLtrSc === 'cc'){ admLtrSc = ''; try{ localStorage.setItem(pjLs('ltrSc'), ''); }catch(err){} }
    try{ applyAdminFilters(); }catch(err){}
  }, true);
  const KIND_LABEL = {statement:'صورت وضعیت', contract:'قرارداد', minute:'صورتجلسه', letter:'نامه', design:'اسناد طراحی'};
  // نام مفرد هر دسته، برای «ثبت ... تازه» و شناسهٔ کارت
  const KIND_ONE = k => (k === 'design' ? 'سند طراحی' : KIND_LABEL[k]);
  /* اسناد طراحی: رشته‌ها و وضعیت‌های مدرک */
  const DESIGN_DISC = ['معماری','سازه','تأسیسات مکانیکی','تأسیسات الکتریکال','محوطه','نما','سایر'];
  const DESIGN_STATES = ['در حال بررسی','نزد مشاور/کارفرما','نیاز به اصلاح','تأیید مشروط','تأیید شده','رد شده','برای اجرا','کنسل شده'];
  /* کد نتیجهٔ بررسی، مثل کنترل مدارک: A تأیید، B تأیید با ملاحظات، C اصلاح و ارسال مجدد، D رد */
  window.ST_EN = {'دریافت': 'Received', 'در حال بررسی': 'Under Review', 'نزد مشاور/کارفرما': 'With Consultant / Client', 'نیاز به اصلاح': 'Revise & Resubmit', 'تأیید مشروط': 'Approved with Comments', 'تأیید شده': 'Approved', 'رد شده': 'Rejected', 'برای اجرا': 'For Construction', 'کنسل شده': 'Cancelled', 'تأیید و ثبت شد': 'Accepted', 'رد شد': 'Rejected', 'در صف بررسی': 'In Review Queue'};
  const DS_CODE = {'تأیید شده':'A','تأیید مشروط':'B','نیاز به اصلاح':'C','رد شده':'D','برای اجرا':'IFC'};
  /* پیشرفت هر مدرک بر اساس وضعیتش، به روش کنترل مدارک (DCC): از تهیه تا «برای اجرا» */
  const DS_PCT = {'کنسل شده':100, '':10, 'در حال بررسی':30, 'نزد مشاور/کارفرما':50, 'رد شده':35, 'نیاز به اصلاح':60, 'تأیید مشروط':80, 'تأیید شده':90, 'برای اجرا':100};
  /* ۷۷۴ سرعت: وضعیت سند از روی همان متن ویرایش‌ها حفظ می‌شود */
  const DSST = new WeakMap();
  function dsStOf(r){ if(!r || typeof r !== 'object') return dsStOf0(r); const raw = String(r['ویرایش‌ها'] == null ? '' : typeof r['ویرایش‌ها'] === 'object' ? '\u0000o' : r['ویرایش‌ها']) + '\u0001' + String(r.revs == null ? '' : typeof r.revs === 'object' ? '\u0000o' : r.revs), st0 = pick(r, AD.dStatus);
    const c = DSST.get(r); if(raw.indexOf('\u0000o') >= 0) return dsStOf0(r); if(c && c.raw === raw && c.st0 === st0) return c.v; const v = dsStOf0(r); DSST.set(r, {raw, st0, v}); return v; }
  function dsStOf0(r){ try{ const rv = dsRevsOf(r), c = rv[rv.length - 1], L = (c.log || []).filter(x => x && x.st); return L.length ? L[L.length - 1].st : String(pick(r,AD.dStatus) || ''); }catch(e){ return String(pick(r,AD.dStatus) || ''); } }
  /* درصدهای پیشرفت (WBS) از «مدیریت سامانه ← درصدهای پیشرفت» (قانون pct.نوع)؛ پیش‌فرض همین جدول‌ها */
  window.pctOv = (base, kind) => { let o = null; try{ const v = window.pmRule ? window.pmRule('pct.' + kind, '') : ''; o = v ? (typeof v === 'string' ? JSON.parse(v) : v) : null; }catch(e){} return o && typeof o === 'object' ? Object.assign({}, base, o) : base; };
  window.pctSkip = kind => { try{ const v = window.pmRule ? window.pmRule('pct.skip.' + kind, '') : ''; return new Set(String(v || '').split('|').filter(Boolean)); }catch(e){ return new Set(); } };
  window.PCT_BASE = () => ({design: DS_PCT});
  function dsPct(r){ const st = dsStOf(r), M = window.pctOv(DS_PCT, 'design'); return M[st] != null ? M[st] : (M[''] != null ? M[''] : 10); }
  window.dsPct = dsPct;
  /* خلاصهٔ DCC: پیشرفت وزنیِ کل و هر رشته، و شمار کدهای نتیجه */
  function dsDiscSel(){ try{ return sessionStorage.getItem('siteLogM.dsDisc') || ''; }catch(e){ return ''; } }
  window.dsDiscSel = dsDiscSel;
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-dsdtrn]'); if(!b) return; e.preventDefault(); e.stopPropagation(); const d0 = b.dataset.dsdtrn;
    const L = (adminAll || []).filter(x => x && x.kind === 'design' && dsDiscs(pick(x.row, AD.dDisc)).indexOf(d0) !== -1 && dsStOf(x.row) !== 'کنسل شده').map(x => ({id: String(pick(x.row, AD.id) || ''), c: String(pick(x.row, AD.dNo) || '').trim(), t: dsTitle(x.row), r: String(pick(x.row, AD.dRev) || ''), s: dsStOf(x.row)}));
    if(window.trnNew) window.trnNew(L); }, true);
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-dsdisc]'); if(!b) return; e.preventDefault(); e.stopPropagation();
    const v = b.dataset.dsdisc, cur = dsDiscSel(); try{ if(!v || v === cur) sessionStorage.removeItem('siteLogM.dsDisc'); else sessionStorage.setItem('siteLogM.dsDisc', v); }catch(er){}
    try{ applyAdminFilters(); }catch(er){} }, true);
  function dccSummaryHtml(rows, sel){
    if(!rows || !rows.length) return '';
    const tot = rows.reduce((a, r) => a + dsPct(r), 0) / rows.length;
    const D = new Map(), C = {A:0, B:0, C:0, D:0, IFC:0};
    rows.forEach(r => { const dd = (typeof dsDiscs === 'function' ? dsDiscs(pick(r,AD.dDisc)) : [String(pick(r,AD.dDisc) || '')]).filter(Boolean); (dd.length ? dd : ['بدون رشته']).forEach(d => { const o = D.get(d) || {n:0, s:0}; o.n++; o.s += dsPct(r); D.set(d, o); }); const c = DS_CODE[dsStOf(r)]; if(c) C[c]++; });
    const bar = p => '<span class="dcc-b"><i style="width:' + p.toFixed(0) + '%"></i></span>';
    return '<div class="dcc"><div class="dcc-hd"><span class="dcc-t">پیشرفت مدارک <em>DCC</em></span><b class="dcc-p">' + toFa(Math.round(tot)) + '٪</b>' + bar(tot)
      + '<span class="dcc-codes">' + Object.keys(C).filter(k => C[k]).map(k => '<i class="dcc-c c-' + k + '" title="کد ' + k + '">' + k + ' <b>' + toFa(C[k]) + '</b></i>').join('') + '</span></div>'
      + (sel ? '<button type="button" class="mini dcc-trn" data-dsdtrn="' + esc(sel) + '">ترنسمیتال اسناد «' + esc(sel) + '»</button>' : '')
      + '<div class="dcc-ds">' + (sel ? '<button type="button" class="dcc-d dcc-all" data-dsdisc=""><u>همهٔ رشته‌ها <small>' + toFa(rows.length) + ' مدرک</small></u><b>×</b></button>' : '')
      + Array.from(D.entries()).sort((a, b) => b[1].n - a[1].n).map(([d, o]) => { const p = o.s / o.n; return '<button type="button" class="dcc-d' + (sel === d ? ' on' : '') + '" data-dsdisc="' + esc(d) + '" aria-pressed="' + (sel === d) + '" title="فقط اسناد ' + esc(d) + '"><u>' + esc(d) + ' <small>' + toFa(o.n) + ' مدرک</small></u>' + bar(p) + '<b>' + toFa(Math.round(p)) + '٪</b></button>'; }).join('') + '</div></div>';
  }
  window.dccSummaryHtml = dccSummaryHtml;
  const DOC_TYPES = ['نقشه','رندر','مدل‌سازی (BIM)','شاپ‌دراوینگ','دیتیل اجرایی','محاسبات','مشخصات فنی','گزارش فنی','دستورالعمل','سایر'];
  /* رشته‌های هم‌معنی یکی می‌شوند (الکتریکال، برق، تأسیسات الکتریکال/الکتریکی ← تأسیسات الکتریکال؛ ۶۲۸) */
  const elecNorm0 = v => (window.elecNorm ? window.elecNorm(v) : v);
  const DS_DISC_ALIAS = [[/^(الکتریکال|برق|تاسیسات\s*برق[یي]?|تأسیسات\s*برق[یي]?|تأسیسات\s*الکتریک[یي]?|تاسیسات\s*الکتریک[یي]?|تاسیسات\s*الکتریکال|تأسیسات\s*الکتریکال|electrical)$/i, 'تأسیسات الکتریکال'],
    [/^(مکانیکال|مکانیک|تاسیسات\s*مکانیک[یي]?|تأسیسات\s*مکانیکال|mechanical)$/i, 'تأسیسات مکانیکی'], [/^(سازه‌ای|structure|structural)$/i, 'سازه'], [/^(معمار[یي]|architecture)$/i, 'معماری']];
  function dsDiscNorm(v){ const t = elecNorm0(String(v || '').trim().replace(/ي/g, 'ی')); for(const [re, to] of DS_DISC_ALIAS) if(re.test(t)) return to; return t; }
  /* چند رشته در یک سند: با «، » کنار هم ذخیره می‌شوند */
  function dsDiscs(v){ return Array.from(new Set(String(v || '').split(/\s*[،,]\s*/).map(dsDiscNorm).filter(Boolean))); }
  /* عنوان سند طراحی: پسوند فایل (.pdf، .dwg…) از عنوان می‌افتد و نوع سند (نقشه، رندر…) کنار عنوان می‌نشیند */
  function dsTitle(r){
    let t = String(pick(r,AD.dTitle) || '').trim().replace(/\.(pdf|dwg|dxf|jpe?g|png|webp|zip|rar|docx?|xlsx?|pptx?|rvt|ifc|skp|max|3ds|heic|tiff?)$/i, '').trim();
    const ty = String(pick(r,AD.dType) || '').trim();
    if(!t) t = ty ? ty + (pick(r,AD.dDisc) ? ' ' + pick(r,AD.dDisc) : '') : 'سند طراحی';
    else if(ty && ty !== 'سایر' && t.indexOf(ty) === -1) t += ' (' + ty + ')';
    return t;
  }
  window.dsTitle = dsTitle;
  const DOC_ORIGINS = ['پیمانکار','کارفرما','مشاور','داخل پروژه'];
  const DESIGN_ICON_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" '
    + 'stroke-linecap="round" stroke-linejoin="round">'
    + '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 9v11"/>'
    + '<path d="M11.5 13h6M11.5 16.5h4"/></svg>';
  const SVG_HEAD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" '
                 + 'stroke-linecap="round" stroke-linejoin="round">';
  const KIND_ICON = {
    // صورت وضعیت: برگهٔ مالی
    statement: SVG_HEAD + '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/>'
             + '<path d="M9.5 8h5M9.5 12h5"/></svg>',
    // قرارداد: برگه با امضا
    contract:  SVG_HEAD + '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/>'
             + '<path d="M9 16c1.4-2.2 2.4-2.2 3.2 0 .6 1.6 1.4 1.6 2.8-.6"/></svg>',
    // صورتجلسه: برگهٔ خط‌دار
    minute:    SVG_HEAD + '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/>'
             + '<path d="M9 13h7M9 17h5"/></svg>',
    // نامه: پاکت
    letter:    SVG_HEAD + '<path d="M3 6h18v13H3z"/><path d="M3 7l9 6.5L21 7"/></svg>',
    // اسناد طراحی: برگهٔ نقشه با جدول مشخصات
    design:    DESIGN_ICON_SVG
  };

  // مبلغ‌ها با جداکنندهٔ سه‌رقمی
  function moneyNum2(v){
    const n = parseFloat(toEn(String(v || '')).replace(/[^\d.\-]/g, ''));
    return isNaN(n) ? 0 : n;
  }
  function moneyView(v){
    const n = moneyNum2(v);
    return n ? toFa(n.toLocaleString('en-US')) : '';
  }
  /* مبلغ ریالی به شکل کوتاه تومانی برای نوار: {v:'۱۸۵', u:'میلیون ت'} */
  function moneyShort(v){
    const r = moneyNum2(v); if(!r) return null;
    const t = r / 10;
    if(t >= 1e9) return {v: toFa((Math.round(t / 1e8) / 10).toString()), u:'میلیارد'};
    if(t >= 1e6) return {v: toFa(Math.round(t / 1e6).toLocaleString('en-US')), u:'میلیون'};
    return {v: toFa(Math.round(t).toLocaleString('en-US')), u:'تومان'};
  }
  function moneyFa(v){
    const n = moneyNum2(v);
    return n ? toFa(n.toLocaleString('en-US')) : '';
  }

  // ورودی مبلغ همان لحظه قالب می‌گیرد
  document.addEventListener('input', e => {
    const t = e.target;
    if(t && t.classList && t.classList.contains('money-in')){
      const raw = toEn(t.value).replace(/[^0-9]/g, '');
      const tail = t.value.length - (t.selectionStart || 0);
      t.value = raw ? toFa(Number(raw).toLocaleString('en-US')) : '';
      try{ const pos = Math.max(0, t.value.length - tail); t.setSelectionRange(pos, pos); }catch(e2){}
    }
  }, true);
  const AD_OWNER = {statement:['مسئول'], contract:['مسئول'], minute:['مسئول'], letter:['مسئول'], design:['مسئول']};

  /* ویرایش و حذف در بخش اداری فقط برای:
     ادمین، تهیه‌کنندهٔ همان گزارش، و مسئول همان مورد */
  /* افزودن فایل به سند: هر کس ویرایش می‌کند، به‌علاوهٔ ادمین، مدیر پروژه و کارشناس دفتر فنی */
  function canUploadAdm(kind, r){
    try{ if(canEditAdm(kind, r)) return true; }catch(e){}
    try{ if(canAny('adm.upload', 'write.adm', 'adm.editAny')) return true; }catch(e){}
    return false;
  }
  function canEditAdm(kind, r){
    if(isAdminUser()) return true;
    if(!can('write.own')) return false;    // فقط مشاهده
    /* اجازهٔ «ویرایش موارد اداریِ دیگران» پیش‌تر اینجا خوانده نمی‌شد و کسی که این اجازه را داشت باز نمی‌توانست ویرایش کند */
    try{ if(can('adm.editAny')) return true; }catch(e){}
    const me = nameKey(activeUserName());
    if(!me) return false;
    const writer = nameKey(pick(r, AD.eng) || '');
    const owner  = nameKey(pick(r, AD_OWNER[kind] || ['مسئول']) || '');
    return (!!writer && writer === me) || (!!owner && owner === me);
  }


  function admSentDate(kind, r){
    if(kind === 'statement') return pick(r,AD.sDate);
    if(kind === 'contract')  return pick(r,AD.cDate);
    if(kind === 'letter')    return pick(r,AD.lDate);
    if(kind === 'design')    return exact(r,'تاریخ ارسال');
    /* صورتجلسه: تاریخ خودِ جلسه */
    return pick(r,AD.mMeet) || pick(r,AD.mDate) || exact(r,'تاریخ') || '';
  }
  const NOTIFY_ORDER = ['برون‌سازمانی','درون‌سازمانی','در حال تنظیم','Hold',''];
  function notifyRank(v){
    const i = NOTIFY_ORDER.indexOf(v || '');
    return i === -1 ? NOTIFY_ORDER.length : i;
  }
  // آخرین تاریخ هر مورد: تاریخ ارسال، وگرنه تاریخ ثبت
  function latestDateOf(kind, r){
    let best = null;
    [admSentDate(kind, r), pick(r,AD.date)].filter(Boolean).forEach(v => {
      const d = faToDate(v);
      if(d && (!best || d > best)) best = d;
    });
    return best;
  }
  // در همهٔ بخش‌های اداری، تازه‌ترین تاریخ بالا می‌آید
  // شمارهٔ قرارداد را برای مقایسه به عدد تبدیل می‌کند: RA-1405-416 → 1405416
  function contractNoRank(r){
    const raw = toEn(String(pick(r,AD.cNo) || pick(r,AD.sCno) || ''));
    const nums = raw.match(/\d+/g);
    if(!nums || !nums.length) return -1;
    return nums.reduce((acc, n) => acc * 10000 + (+n), 0);
  }

  /* رتبهٔ عددی شمارهٔ نامه، برای مرتب‌سازی درست ۹ و ۱۰ و ۱۰۰ */
  function letterNoRank(r){
    const raw = toEn(String(pick(r,AD.lNo) || ''));
    const nums = raw.match(/\d+/g);
    if(!nums || !nums.length) return -1;
    return nums.reduce((acc, n) => acc * 10000 + (+n), 0);
  }

  function designNoRank(r){
    const nums = toEn(String(pick(r,AD.dNo) || '')).match(/\d+/g);
    return (nums && nums.length) ? nums.reduce((acc, n) => acc * 10000 + (+n), 0) : -1;
  }

  /* یک قاعده برای هر چهار دسته: اول تاریخ از تازه به قدیم، بعد
     ترتیب ثبت (تازه‌ترین بالا)، و در نهایت شماره سند.
     قبلاً قرارداد و نامه بر اساس شماره مرتب می‌شدند و تاریخ نقشی
     نداشت، پس سندی که امروز ثبت شده ولی شماره‌اش کوچک بود ته فهرست
     می‌افتاد. */
  /* شناسه‌ها گاهی عددی‌اند و گاهی متنی. مقایسهٔ متنی روی عدد،
     «۱۰» را قبل از «۹» می‌گذارد، پس اول عددی امتحان می‌شود. */
  function idRank(r){
    const v = String(pick(r,AD.id) || '').trim();
    const n = Number(toEn(v));
    return Number.isFinite(n) ? n : null;
  }

  function sortAdmin(kind, list){
    const noRank = r => kind === 'contract' ? contractNoRank(r)
      : (kind === 'letter' ? letterNoRank(r)
      : (kind === 'design' ? designNoRank(r) : 0));

    /* ترتیب ورودی به‌عنوان آخرین معیار نگه داشته می‌شود: اگر نه زمان
       ثبت باشد و نه شناسهٔ عددی، دست‌کم ترتیب پایدار می‌ماند و
       تازه‌ترین ردیفِ دریافتی بالا می‌آید. */
    const idx = new Map();
    list.forEach((r, i) => idx.set(r, i));

    return list.slice().sort((a,b) => {
      // ۱) تاریخ
      const ea = admEff(kind, a), eb = admEff(kind, b);
      const da = latestDateOf(kind,ea), db = latestDateOf(kind,eb);
      if(da && db && da.getTime() !== db.getTime()) return db - da;
      if(da && !db) return -1;
      if(!da && db) return 1;

      // ۲) زمان ثبت
      const ta = String(pick(ea,AD.time) || ''), tb = String(pick(eb,AD.time) || '');
      if(ta && tb && ta !== tb) return tb.localeCompare(ta);

      // ۳) شمارهٔ سند، برای دسته‌هایی که شماره دارند
      const ra = noRank(a), rb = noRank(b);
      if(ra !== rb) return rb - ra;

      // ۴) شناسهٔ عددی، تازه‌ترین بالا
      const na = idRank(a), nb = idRank(b);
      if(na != null && nb != null && na !== nb) return nb - na;

      // ۵) شناسهٔ متنی
      const ia = String(pick(a,AD.id) || ''), ib = String(pick(b,AD.id) || '');
      if(ia && ib && ia !== ib) return ib.localeCompare(ia, undefined, {numeric:true});

      // ۶) ترتیب دریافت، معکوس
      return (idx.get(b) || 0) - (idx.get(a) || 0);
    });
  }

  // نشان دایره‌ای مدت سپری‌شده در گوشهٔ کارت
  function ageBadge(days, caption, tone){
    if(days == null) return '';
    // بیش از ۵ روز یعنی کار طول کشیده
    const cls = tone === 'flat' ? ''
      : (days > 30 ? ' hot' : (days > 15 ? ' warm' : (days > 5 ? ' mid' : '')));
    return '<span class="badge-wrap">'
      + (caption ? '<u>'+esc(caption)+'</u>' : '')
      + '<span class="age-badge'+cls+'" title="'+toFa(days)+' روز">'
      + '<b>'+toFa(days)+'</b><i>روز</i></span></span>';
  }

  /* دایرهٔ موعد اتمام: حلقه پر می‌شود تا روز موعد؛ عدد وسط = روز مانده */
  function dueRing(startRaw, dueRaw, caption){
    const due = faToDate(dueRaw);
    if(!due) return '';
    const today = new Date(); today.setHours(0,0,0,0);
    const left  = Math.round((due - today) / 86400000);
    const start = faToDate(startRaw);

    let frac;
    if(start && due > start) frac = (today - start) / (due - start);
    else frac = left <= 0 ? 1 : (1 - Math.min(left, 30) / 30);
    frac = Math.max(0.02, Math.min(1, frac));

    const R = 18, C = 2 * Math.PI * R;
    const off = C * (1 - frac);
    const cls = left < 0 ? 'over' : (left <= 3 ? 'hot' : (left <= 10 ? 'warm' : 'ok'));

    return '<span class="badge-wrap">'
      + '<u>' + esc(caption || 'موعد') + '</u>'
      + '<span class="due-ring ' + cls + '" title="موعد اتمام: ' + esc(faDate(dueRaw)) + '">'
      +   '<svg viewBox="0 0 44 44" aria-hidden="true">'
      +     '<circle class="rg-bg" cx="22" cy="22" r="' + R + '"/>'
      +     '<circle class="rg-fg" cx="22" cy="22" r="' + R + '" '
      +       'stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/>'
      +   '</svg>'
      +   '<b>' + toFa(Math.abs(left)) + '</b>'
      +   '<i>' + (left < 0 ? 'گذشته' : 'روز') + '</i>'
      + '</span></span>';
  }

  // باز و بستهٔ جزئیات کارت اداری
  document.addEventListener('click', e => {
    /* کلیک روی هر جای خالیِ کارت هم جزئیات را باز می‌کند، نه فقط
       دکمه. روی دکمه‌ها، کپسول‌ها، پیوندها، ورودی‌ها و عکس‌ها اثری
       ندارد تا کار خودشان مختل نشود. */
    let t = e.target.closest('.adm-toggle');
    if(!t){
      const c0 = e.target.closest('#adminView .rv.adm-k');
      if(c0 && !e.target.closest(
           'button, a, input, select, textarea, label, .stat-chip, .chip-set, '
         + '.card-meters, .adm-more, .cm-bar, [data-hrprof], [data-person]')){
        t = c0.querySelector(':scope > .adm-toggle');
      }
    }
    if(!t) return;
    const card = t.closest('.rv');
    if(!card) return;
    /* جزئیات کلاس جدای خودش را دارد؛ «open» یعنی کارت باز است */
    if(!card.classList.contains('open')) card.classList.add('open');
    const open = card.classList.toggle('more');
    const txt = t.querySelector('.tg-txt'), ar = t.querySelector('.tg-ar');
    if(txt && ar){
      txt.textContent = open ? 'بستن جزئیات' : 'جزئیات بیشتر';
      ar.textContent  = open ? '▴' : '▾';
    }else{
      t.textContent = open ? 'بستن جزئیات ▴' : 'جزئیات بیشتر ▾';
    }
  });

  function admParty(kind, r){
    if(kind === 'statement') return pick(r,AD.sParty);
    if(kind === 'contract')  return pick(r,AD.cParty);
    if(kind === 'letter')    return pick(r,AD.lParty);
    if(kind === 'design')    return pick(r,AD.dParty);
    return pick(r,AD.mOwner);
  }
  function admNotify(kind, r){
    /* صورت وضعیت و قرارداد: اگر مرحلهٔ رسیدگی دارد، نوع ابلاغ از همان
       می‌آید تا موارد قدیمی هم بدون ویرایش درست نشان داده شوند */
    if(kind === 'statement' || kind === 'contract'){
      let rv = '';
      try{ rv = String(effectiveReview(r) || ''); }catch(e){ rv = String(pick(r,AD.review) || ''); }
      if(NOTIFY_BY_REVIEW[rv]) return NOTIFY_BY_REVIEW[rv];
    }
    if(kind === 'statement') return pick(r,AD.sNotify);
    if(kind === 'contract')  return pick(r,AD.cNotify);
    if(kind === 'letter')    return pick(r,AD.lNotify);
    if(kind === 'minute')    return pick(r,AD.mNotify);
    if(kind === 'design')    return exact(r,'وضعیت ابلاغ');
    return '';
  }

  // وضعیت انجام هر مورد اداری
  /* صورتجلسهٔ بی‌بند (فقط حاضران/موضوع) یک سطر خالی می‌گیرد تا در فهرست بماند؛ این سطر کار نیست و هیچ‌جا «باز» حساب نمی‌شود.
     همهٔ سنجش‌های «بند انجام شده» از همین تابع می‌گذرند. */
  function mnIsRecord(r){ try{ return !String(pick(r,AD.mText) || '').trim() && !String(pick(r,AD.mOwner) || '').trim(); }catch(e){ return false; } }
  function mnDone(r){ try{ const v = pick(r,AD.mDone); return String(v) === 'true' || v === true || mnIsRecord(r); }catch(e){ return false; } }
  window.mnDone = mnDone; window.mnIsRecord = mnIsRecord;
  function admDoneState(kind, r){
    if(kind === 'design'){
      const ds = exact(r,'وضعیت مدرک');
      if(ds === 'تأیید شده' || ds === 'برای اجرا') return {label: ds, cls:'ok'};
      if(ds === 'نیاز به اصلاح') return {label: ds, cls:'warn'};
      if(ds) return {label: ds, cls:'warn'};
    }
    if(admCancelled(r)) return {label:'کنسل شده', cls:'ok'};
    if(kind === 'statement')
      return isPaid(r)
        ? {label:'تسویه شده', cls:'ok'}
        : {label:'در انتظار پرداخت', cls:'warn'};
    /* قراردادِ در گردش: نوع ابلاغ از مرحلهٔ رسیدگی می‌آید و نشانهٔ پایان
       نیست؛ فقط تأیید نهایی کارش را تمام می‌کند. */
    if(kind === 'contract'){
      const rv = String(effectiveReview(r) || '');
      if(rv) return (rv === 'تایید شده' || rv === RV_PAID)
        ? {label: rv === RV_PAID ? 'پرداخت شده' : 'تأیید شده', cls:'ok'}
        : {label: rv, cls:'warn'};
    }
    const n = admNotify(kind, r);
    if(n === 'برون‌سازمانی' || n === 'درون‌سازمانی') return {label:'ابلاغ شده', cls:'ok'};
    if(n === 'در حال تنظیم') return {label:'در حال تنظیم', cls:'warn'};
    if(n === 'Hold') return {label:'متوقف', cls:'warn'};
    return {label:'بدون وضعیت', cls:''};
  }

