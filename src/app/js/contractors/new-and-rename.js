  /* ====== پیمانکار تازه ======
     نام با پرونده‌های موجود سنجیده می‌شود تا تکراری ساخته نشود؛ بعد از ثبت،
     در فهرست‌های انتخاب گزارش روزانه و دفتر فنی هم می‌آید و پرونده‌اش باز می‌شود. */
  function ctcNewHtml(q){
    return '<div class="ctc-ed cnw"><div class="ctc-edh"><span class="ctc-av">' + CDX_I.plus + '</span><span><b>پروندهٔ تازه</b><small class="ctx-sub">سه قدم کوتاه؛ بعد از ثبت، پرونده برای تکمیل (قرارداد، تخصص، اسناد) باز می‌شود</small></span><button type="button" class="ctc-x" data-ctcx="1" aria-label="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div>'
      + '<section class="cnw-st"><div class="cnw-sh"><u>۱</u><b>نوع طرف</b></div>' + ctypHtml('') + '</section>'
      + '<section class="cnw-st"><div class="cnw-sh"><u>۲</u><b>نام و هویت</b><small>با پرونده‌های موجود سنجیده می‌شود تا تکراری ساخته نشود</small></div>'
      + (function(){ const P = ctrNameParts(q || '', {});
          return '<div class="cnm-g"><label class="ctc-f"><span>نام</span><input type="text" class="cnw-fn cnw-k" value="' + esc(P.fn) + '" placeholder="مثلاً حسین" autocomplete="off"></label><label class="ctc-f"><span>نام خانوادگی</span><input type="text" class="cnw-ln cnw-k" value="' + esc(P.ln) + '" placeholder="مثلاً ناظری" autocomplete="off"></label></div>'
            + '<label class="ctc-f"><span>نام شرکت <small>اختیاری؛ اگر پیمانکار شرکت است، فقط همین را هم می‌شود نوشت</small></span><input type="text" class="cnw-co cnw-k" value="' + esc(P.co) + '" placeholder="مثلاً آسمان بالابر توان" autocomplete="off"></label>'
            + '<input type="hidden" class="cnw-n" value="' + esc(q || '') + '"><div class="cnm-pv"><u>روی کارت</u><b>' + esc(q || '—') + '</b></div>'; })()
      + '<div class="cnw-dup"></div>'
      + '<label class="ctc-f"><span>نام قراردادی <small>اگر در قرارداد و صورت وضعیت به نام دیگری آمده</small></span><input type="text" class="cnw-cn" data-list="contractPartyList" autocomplete="off" placeholder="اختیاری"></label>'

      + '</section><section class="cnw-st"><div class="cnw-sh"><u>۳</u><b>تماس اولیه</b><small>اختیاری؛ بعداً هم در «تماس و نمایندگان» تکمیل می‌شود</small></div>'
      + '<div class="ctc-phs"><label class="ctc-f"><span>نام نماینده / مسئول</span><input type="text" class="cnw-c" placeholder="اختیاری"></label><label class="ctc-f"><span>تلفن همراه</span><input type="tel" dir="ltr" inputmode="tel" class="cnw-p" placeholder="09xxxxxxxxx"></label></div></section>'
      + '<div class="ctc-eact"><button type="button" class="mx-btn pri" data-cnwsave="1">ثبت و تکمیل پرونده</button><button type="button" class="mx-btn" data-ctcx="1">انصراف</button></div></div>';
  }
  function ctcSheet(){
    let m = document.getElementById('ctcModal');
    if(!m){ ctcOpen.__mk = true; ctcOpen(''); m = document.getElementById('ctcModal'); }
    return m;
  }
  function ctcNewOpen(q){
    if(!can('ctr.contact')) return;
    const m = ctcSheet();
    m.querySelector('.modal-body').innerHTML = ctcNewHtml(q);
    m.hidden = false; document.body.style.overflow = 'hidden'; document.body.classList.add('ctc-open');
    const i = m.querySelector('.cnw-n'); m.querySelector('.cnw-fn').focus(); if(q) ctcNewDup(i);
  }
  function ctcNewDup(i){
    const box = i.closest('.cnw'), out = box.querySelector('.cnw-dup'), v = String(i.value || '').trim();
    if(v.length < 2){ out.innerHTML = ''; return; }
    const hits = ctdEntities().map(e => { let sim = 0; ctrNamesOf(e.canon).concat([e.canon]).forEach(n => { try{ sim = Math.max(sim, nameSim(n, v)); }catch(er){} }); return {e, sim}; })
      .filter(o => o.sim >= 0.6).sort((a, b) => b.sim - a.sim).slice(0, 4);
    out.innerHTML = hits.length ? '<div class="ctx-sh"><b>' + (hits[0].sim >= 0.999 ? 'این پیمانکار از قبل هست' : 'شاید همین‌ها باشد') + '</b><small>اگر یکی از این‌هاست، پرونده‌اش را باز کنید تا تکراری ساخته نشود</small></div>'
      + hits.map(o => '<button type="button" class="ctm-hit" data-cnwopen="' + esc(o.e.canon) + '"><b>' + esc(o.e.canon) + '</b><small>' + toFa(Math.round(o.sim * 100)) + '٪ شبیه' + (o.e.n ? ' · ' + toFa(o.e.n) + ' ردیف گزارش' : '') + '</small><em>باز کردن پرونده</em></button>').join('') : '';
  }
  document.addEventListener('input', e => {
    const t = e.target; if(!t || !t.classList || !t.classList.contains('cnw-k')) return;
    const box = t.closest('.cnw'), v = c => (box.querySelector(c) || {}).value || '';
    const nn = ctrNameJoin({fn: v('.cnw-fn'), ln: v('.cnw-ln'), co: v('.cnw-co')}), h = box.querySelector('.cnw-n');
    h.value = nn; box.querySelector('.cnm-pv b').textContent = nn || '—'; ctcNewDup(h);
  });
  document.addEventListener('click', async e => {
    const t = e.target; if(!t.closest) return;
    const op = t.closest('[data-cnwopen]'); if(op){ e.stopPropagation(); ctcOpen(op.dataset.cnwopen); return; }
    const sv = t.closest('[data-cnwsave]'); if(!sv) return;
    e.stopPropagation();
    const box = sv.closest('.cnw'), val = c => String((box.querySelector(c) || {}).value || '').replace(/\s+/g, ' ').trim();
    const fn = val('.cnw-fn'), ln = val('.cnw-ln'), co = val('.cnw-co');
    const name = ctrNameJoin({fn, ln, co}), cn = val('.cnw-cn'), d = val('[data-ctk="d2"]') || val('.cnw-d'), c = val('.cnw-c'), p = val('.cnw-p'), ty = val('[data-ctk="t"]'), ro = val('[data-ctk="ro"]');
    if(name.length < 2){ showDialog('warn','نام پیمانکار','نام و نام خانوادگی، یا نام شرکت را بنویسید.'); return; }
    if(p && telOf(p).replace(/^\+/, '').length < 7){ showDialog('warn','شماره درست نیست','«' + p + '» شمارهٔ تلفن معتبری نیست.'); return; }
    const same = ctdEntities().find(x => normName(x.canon) === normName(name) || ctrNamesOf(x.canon).some(n => normName(n) === normName(name)));
    if(same){ showDialog('warn','از قبل هست','«' + same.canon + '» در فهرست هست؛ پرونده‌اش باز شد.'); ctcOpen(same.canon); return; }
    sv.disabled = true;
    try{
      await ctrContactSave(name, {ad: todayShamsi(), cn, d, c, p: p ? [p] : [], fn, ln, co, t: ty, ro});
      /* در فهرست انتخاب پیمانکار و طرف قرارداد، روی همهٔ دستگاه‌ها */
      try{ await listsPut((ty === 'cons' || ty === 'emp' || ty === 'own' ? [] : [{kind:'پیمانکار', value:name}]).concat([{kind:'طرف قرارداد', value: cn || name}]), 'ignore'); }catch(err){}
      try{ if(ty !== 'cons' && ty !== 'emp') mergeIntoList('contractorList', [name]); mergeIntoList('contractPartyList', [cn || name]); }catch(err){}
      if(cn && normName(cn) !== normName(name)){ try{ await kxLink(name, cn, true); await kxSetPrimary(name); }catch(err){} }
      clearNetCache(); try{ ctrInvalidate(); }catch(err){}
      ctdState.q = ''; ctdState.f = 'all'; ctdState.tab = 'list';
      ctcRepaint(); ctcOpen(name);
    }catch(err){ sv.disabled = false; showDialog('err','ثبت نشد', friendlyErr(err)); }
  }, true);
  document.addEventListener('input', e => {
    if(!e.target || e.target.id !== 'ctdQ') return;
    ctdState.q = e.target.value;
    clearTimeout(ctcRepaint.__t); ctcRepaint.__t = setTimeout(() => ctcRepaint('ctdQ'), 200);
  });
  /* بعد از ذخیره داخل دفترچه، ردیف بسته می‌شود */
  document.addEventListener('click', e => { if(e.target.closest && e.target.closest('#ctDir [data-ctcsave], #ctDir [data-ctcdel], .ctd-host [data-ctcsave], .ctd-host [data-ctcdel]')) setTimeout(() => { ctdState.open = ''; }, 0); }, true);
  const ctrRetiredList = () => Array.from(ctrRetired.entries()).map(([k, to]) => k + '\u00a6' + to);
  const ctrPersist = () => { try{ localStorage.setItem(CTR_LS, JSON.stringify({pn: Array.from(ctrPrimaryName.values()), m: Array.from(ctrMulti), r: ctrRetiredList(), h: Array.from(ctrHiddenRaw)})); }catch(e){} };
  let ctrCache = null, ctrVer = 0;
  const ctrInvalidate = () => { ctrVer++; ctrCache = null; };
  /* شمار ردیف هر املا در گزارش‌ها (کل پایگاه‌داده اگر خوانده شده) */
  function ctrRowCounts(){
    const m = new Map();
    const src = (typeof mtAllRows !== 'undefined' && mtAllRows && mtAllRows.length) ? mtAllRows.map(r => r.contractor) : (allRows || []).map(r => pick(r,F.contractor));
    src.forEach(c => { const k = normName(c || ''); if(k) m.set(k, (m.get(k) || 0) + 1); });
    return m;
  }
  /* نام‌هایی که در قرارداد یا صورت وضعیت آمده‌اند؛ اگر نام منتخبی انتخاب
     نشده، همین نام روی کارت پیمانکار می‌نشیند */
  function ctrDocRows(){
    let A = null;
    try{ if(typeof adminAll !== 'undefined' && adminAll && adminAll.length) return adminAll.filter(x => x.kind === 'contract' || x.kind === 'statement').map(x => ({kind: x.kind, row: x.row})); }catch(e){}
    try{ A = lastAdminDay; }catch(e){}
    if(!A) return [];
    return (A.contracts || []).map(r => ({kind:'contract', row:r})).concat((A.statements || []).map(r => ({kind:'statement', row:r})));
  }
  function ctrDocNames(){
    const m = new Map();
    ctrDocRows().forEach(x => ctrPartySplit(ctrRawParty(x.row)).forEach(n => { const k = normName(n); if(k) m.set(k, (m.get(k) || 0) + 1); }));
    return m;
  }
  /* پرونده‌ها از روی پیوندهای «یکی هستند» ساخته می‌شوند */
  /* سرعت: ctrBuild در هر تبدیل نام (هزاران بار در هر رسم صفحه) صدا زده می‌شود؛ امضای
     داده‌ها حداکثر هر ۴۰۰ میلی‌ثانیه یک بار حساب می‌شود (هر تغییر صریح، ctrVer را بالا می‌برد) */
  let ctrSigMemo = {t: 0, v: -1};
  function ctrBuild(){
    const nowT = Date.now();
    if(ctrCache && ctrSigMemo.v === ctrVer && nowT - ctrSigMemo.t < 400) return ctrCache;
    ctrSigMemo = {t: nowT, v: ctrVer};
    let docSig = 0; try{ docSig = ((typeof adminAll !== 'undefined' && adminAll) ? adminAll.length : 0) * 7 + (lastAdminDay ? ((lastAdminDay.contracts || []).length + (lastAdminDay.statements || []).length) : 0); }catch(e){}
    let cnSig = ''; try{ ctrContacts.forEach(o => { if(o && o.cn) cnSig += o.name + '>' + o.cn + ';'; }); }catch(e){}
    const sig = ctrVer + '|' + cnSig.length + ':' + cnSig.slice(-40) + '|' + docSig + '|' + ((allRows || []).length) + '|' + ((typeof mtAllRows !== 'undefined' && mtAllRows) ? mtAllRows.length : 0) + '|' + Object.keys(loadLinks()).length;
    if(ctrCache && ctrCache.sig === sig) return ctrCache;
    const parent = new Map(), names = new Map();
    const find = k => { let r = k; while(parent.get(r) !== r) r = parent.get(r); let x = k; while(parent.get(x) !== r){ const nx = parent.get(x); parent.set(x, r); x = nx; } return r; };
    const add = n => { const k = normName(n); if(!k) return null; if(!parent.has(k)){ parent.set(k, k); names.set(k, String(n).trim()); } return k; };
    Object.values(linkPairs || {}).forEach(pp => {
      if(!pp || !pp.same) return;
      const a = add(pp.a), b = add(pp.b);
      if(a && b){ const ra = find(a), rb = find(b); if(ra !== rb) parent.set(ra, rb); }
    });
    /* نام قراردادیِ ثبت‌شده در پرونده هم از نام‌های همان پرونده است، مگر چند پرونده یک نام
       قراردادی داشته باشند، نام قراردادی خودش پروندهٔ جدا باشد، یا «جدا» علامت خورده باشد */
    const fileK = new Set();
    try{
      const cc = new Map(); ctrContacts.forEach(o => { if(o && o.cn){ const k = normName(o.cn); cc.set(k, (cc.get(k) || 0) + 1); } });
      ctrContacts.forEach(o => {
        if(!o || !o.name) return; fileK.add(normName(o.name));
        const kc = normName(o.cn || ''); if(!kc || kc === normName(o.name) || cc.get(kc) > 1 || ctrContacts.has(kc)) return;
        try{ if(linkState(o.name, o.cn) === false) return; }catch(e){}
        const a = add(o.name), b = add(o.cn); if(a && b){ const ra = find(a), rb = find(b); if(ra !== rb) parent.set(rb, ra); }
      });
    }catch(e){}
    const cnt = ctrRowCounts();
    const groups = new Map();
    parent.forEach((v, k) => { const r = find(k); if(!groups.has(r)) groups.set(r, []); groups.get(r).push(k); });
    const canon = new Map(), members = new Map();
    groups.forEach(keys => {
      if(keys.length < 2) return;
      const pk = keys.find(k => ctrPrimary.has(k));
      const dn = ctrDocNames();
      const docK = keys.filter(k => dn.has(k)).sort((x, y) => (dn.get(y) || 0) - (dn.get(x) || 0))[0];
      const fk = keys.find(k => fileK.has(k));
      const best = pk || fk || docK || keys.slice().sort((x, y) => (cnt.get(y) || 0) - (cnt.get(x) || 0) || names.get(x).length - names.get(y).length)[0];
      const disp = (pk && ctrPrimaryName.get(pk)) || names.get(best);
      keys.forEach(k => { canon.set(k, disp); members.set(k, keys.map(x => names.get(x))); });
    });
    /* نام منتخبِ پیمانکاری که املای دیگری ندارد (مثلاً «شرکت …» به‌جای همان نام) */
    try{ ctrPrimaryName.forEach((nm, k) => { if(nm && !canon.has(k)) canon.set(k, nm); }); }catch(e){}
    /* نام پرونده (و املاهای هم‌ارزش، مثل نام قراردادیِ «مهندسین مشاور …») همان نام روی کارت است */
    try{ ctrContacts.forEach(o => { const k = o && o.name ? normName(o.name) : ''; if(k && !canon.has(k)) canon.set(k, o.name); }); }catch(e){}
    ctrCache = {sig, canon, members, cnt};
    return ctrCache;
  }
  /* نام کوتاهی که خودش پیوند ندارد ولی به شکل «نام — تخصص» جزو یک پرونده است
     (مثلاً «نوری» وقتی «نوری — برق‌کار» زیر «میثم نوری» است) هم نام همان پرونده را می‌گیرد،
     به شرط این‌که فقط یک پرونده چنین عضوی داشته باشد */
  let ctrLooseC = {sig: '', m: null};
  /* آیا دو نام به یک طرف (پیمانکار/مشاور/…) اشاره دارند؟ — نام یکسان یا نام رسمی (ctrCanon) یکسان */
  function ctrSame(a, b){ if(!a || !b) return false; if(nameKey(a) === nameKey(b)) return true; try{ return nameKey(ctrCanon(a)) === nameKey(ctrCanon(b)); }catch(e){ return false; } }
  /* پرکنندهٔ تنبل جاهای خالی پروندهٔ طرف (انبار، کیفیت، تغییرات…): داده یک بار خوانده و هر جا یک بار پر می‌شود */
  async function fillSlots(attr, load, render){ const slots = Array.from(document.querySelectorAll('[data-' + attr + ']:not([data-done])')); if(!slots.length) return; try{ await load(); }catch(e){ return; }
    slots.forEach(el => { el.dataset.done = '1'; let h = ''; try{ h = render(el.getAttribute('data-' + attr)); }catch(e){} if(h) el.innerHTML = h; }); }
  function ctrCanonLoose(v){
    const x = String(v || '').trim(); if(!x) return x;
    let c = x; try{ c = ctrCanon(canonicalName(x)) || x; }catch(e){}
    if(normName(c) !== normName(x)) return c;
    try{
      const B = ctrBuild();
      if(ctrLooseC.sig !== B.sig){
        const m = new Map();
        B.members.forEach((mem, k) => { const cn = B.canon.get(k); if(!cn) return; (mem || []).forEach(nm => { const sp = splitParts(nm); if(!sp || !sp.n) return; const kk = normName(sp.n); const o = m.get(kk); if(!o) m.set(kk, cn); else if(normName(o) !== normName(cn)) m.set(kk, null); }); });
        ctrLooseC = {sig: B.sig, m};
      }
      const r = ctrLooseC.m.get(normName(x));
      return r || x;
    }catch(e){ return x; }
  }
  /* نام اصلیِ پروندهٔ یک املا (اگر پیوندی نداشته باشد، همان نام) */
  function ctrCanon(n){
    let x = String(n || '').trim();
    if(!x) return x;
    for(let i = 0; i < 5 && ctrRetired.size && ctrRetired.has(normName(x)); i++) x = ctrRetired.get(normName(x));
    try{ const c = ctrBuild().canon.get(normName(x)); return c || x; }catch(e){ return x; }
  }
  /* ====== نام اصلی همه‌جا ======
     هر بار داده از سرور می‌آید (و هر بار نامی یکی یا عوض می‌شود)، نام پیمانکار و
     طرف‌ها در همهٔ ردیف‌های حافظه با نام اصلی پرونده جایگزین می‌شود؛ پس گزارش
     روزانه، لیست فعالیت، دفتر فنی، جست‌وجو و فهرست‌ها همه یک نام نشان می‌دهند.
     سوابق روی سرور دست نمی‌خورند و املای قبلی در __raw نگه داشته می‌شود. */
  const CTR_NAME_FIELDS = ['پیمانکار', 'پیمانکار مربوطه', 'طرف قرارداد', 'طراح', 'طرف مقابل', 'طرف عملیات'];
  const ZM_ROW_F = ['محل کارکرد', 'محل مشکل', 'موقعیت', 'موقعیت جزء', 'محل جزء'];
  function ctrCanonRows(arr, memo){
    if(!Array.isArray(arr) || !arr.length) return 0;
    memo = memo || new Map(); let n = 0;
    const cOf1 = v => { let c = v; try{ c = ctrCanon(canonicalName(v)) || v; }catch(e){} return c; };
    const cOf = v => { if(memo.has(v)) return memo.get(v); const P = ctrPartySplit(v); const c = P.length > 1 ? P.map(cOf1).join('، ') : cOf1(v); memo.set(v, c); return c; };
    arr.forEach(x => {
      const r = (x && x.row && typeof x.row === 'object' && x.kind) ? x.row : x;
      if(!r || typeof r !== 'object') return;
      /* مسئولِ فعالیت اگر از پرسنل نیست (پیمانکار)، با نام روی کارت */
      for(const f of ['مسئول 1', 'مسئول 2']){
        if(!(f in r)) continue;
        const raw = (r.__raw && r.__raw[f] != null) ? r.__raw[f] : r[f];
        const v = String(raw == null ? '' : raw).trim(); if(!v || v === 'کارفرما') continue;
        let st = false; try{ st = isStaffName(v); }catch(e){}
        if(st) continue;
        const c = memo.has('~' + v) ? memo.get('~' + v) : (function(){ const z = ctrCanonLoose(v); memo.set('~' + v, z); return z; })();
        if(!c || c === v) continue;
        if(!r.__raw){ try{ Object.defineProperty(r, '__raw', {value: {}, enumerable: false, writable: true}); }catch(e){} }
        if(r.__raw && r.__raw[f] == null) r.__raw[f] = v;
        setCell(r, f, c); n++;
      }
      /* ۸۸۸: محل‌ها با املای درست (تطبیق‌ها و فضاهای تعریف‌شده) */
      for(const f of ZM_ROW_F){ const v = r[f]; if(typeof v !== 'string' || !v) continue; const c = zmRight(v, f === 'موقعیت جزء' || f === 'محل جزء'); if(c !== v){ r[f] = c; n++; } }
      for(const f of CTR_NAME_FIELDS){
        if(!(f in r)) continue;
        const raw = (r.__raw && r.__raw[f] != null) ? r.__raw[f] : r[f];
        const v = String(raw == null ? '' : raw).trim(); if(!v) continue;
        if(f === 'پیمانکار'){ try{ const sk = String(r['تخصص'] || '').trim(); if(sk && isSplit(v, sk)) continue; }catch(e){} }
        const c = cOf(v);
        if(c === String(r[f] == null ? '' : r[f]).trim()) continue;
        if(!r.__raw){ try{ Object.defineProperty(r, '__raw', {value: {}, enumerable: false, writable: true}); }catch(e){} }
        if(r.__raw && r.__raw[f] == null) r.__raw[f] = v;
        setCell(r, f, c); n++;
      }
    });
    return n;
  }
  function ctrCanonBundle(b, memo){
    if(!b) return; memo = memo || new Map();
    if(b.day){ ctrCanonRows(b.day.rows, memo); ctrCanonRows(b.day.issues, memo); }
    ctrCanonRows(b.prevRows, memo);
    if(Array.isArray(b.tasks)) ctrCanonRows(b.tasks, memo);
    const A = b.admin || (b.statements ? b : null);
    if(A) ['statements', 'contracts', 'letters', 'designs'].forEach(k => ctrCanonRows(A[k], memo));
  }
  /* بعد از هر تغییر نام: همهٔ داده‌های در حافظه دوباره یک‌دست می‌شوند و کش‌ها خالی */
  let ctrNamesT = 0;
  function ctrNamesChanged(){
    try{ hrCardMemo.clear(); }catch(e){}
    clearTimeout(ctrNamesT);
    ctrNamesT = setTimeout(() => {
      try{ ctrInvalidate(); }catch(e){}
      const memo = new Map();
      try{ if(bundleCache && bundleCache.data) ctrCanonBundle(bundleCache.data, memo); }catch(e){}
      try{ if(heavyCache && heavyCache.data) ctrCanonBundle(heavyCache.data, memo); }catch(e){}
      try{ ctrCanonBundle(lastAdminDay, memo); }catch(e){}
      try{ ctrCanonRows(adminAll, memo); }catch(e){}
      try{ ctrCanonRows(allRows, memo); ctrCanonRows(allIssues, memo); ctrCanonRows(lastIssues, memo); }catch(e){}
      try{ ctrCanonRows(rangeCache.rows, memo); ctrCanonRows(rangeCache.issues, memo); }catch(e){}
      try{ ctrCanonRows(tasksAll, memo); }catch(e){}
      try{ netCache.clear(); }catch(e){}
      try{ ctdSugCache = {sig: '', v: null}; }catch(e){}
      /* تب‌های دیگر در بازدید بعدی از نو ساخته می‌شوند تا نام تازه را نشان دهند */
      try{ adminLoaded = false; }catch(e){}
      try{ tasksLoaded = false; }catch(e){}
      window.__ctrStale = true;
      try{ ['contractorList', 'contractPartyList'].forEach(id => { const dl = document.getElementById(id); if(!dl) return; const seen = new Set();
        Array.from(dl.options).forEach(o => { let c = o.value; try{ c = ctrCanon(canonicalName(o.value)); }catch(e){} const k = normName(c);
          if(ctrIsHidden(o.value) || seen.has(k)){ o.remove(); return; } seen.add(k); if(c !== o.value) o.value = c; }); }); }catch(e){}
    }, 30);
  }
  /* نامی که در گزارش‌ها برای این ردیف استفاده می‌شود */
  function contractorLabel(name, skill){
    const n = String(name || '').trim();
    const sk = String(skill || '').trim();
    return ctrCanon((sk && isSplit(n, sk)) ? (n + ' — ' + sk) : n);
  }
  const rowContractor = r => contractorLabel(pick(r,F.contractor), pick(r,F.skill));

  /* آیا این دو نام یک نفرند؟ */
  /* ====== هم‌نام‌ها ======
     سه قاعده تا آمار پیمانکاران هم‌نام قاطی نشود:
       ۱) هویت‌های تفکیک‌شده («نام — تخصص») فقط با خودشان یکی‌اند.
       ۲) تطبیقِ خودکار با شباهت نام، وقتی تخصص‌های ثبت‌شدهٔ دو نام
          هیچ اشتراکی ندارند، انجام نمی‌شود.
       ۳) تصمیمِ صریح کاربر (یکی هستند / جدا هستند) همیشه مقدم است. */
  const SPLIT_SEP = ' — ';
  function splitParts(v){
    const t = String(v || '');
    const i = t.indexOf(SPLIT_SEP);
    return i === -1 ? null : {n: t.slice(0, i).trim(), sk: t.slice(i + SPLIT_SEP.length).trim()};
  }
  function sameEntity(a, b){
    if(!a || !b) return false;
    try{
      const C = ctrBuild().canon, ka = normName(a), kb = normName(b);
      const ca = C.size ? C.get(ka) : null, cb = C.size ? C.get(kb) : null;
      if(ca && cb && normName(ca) === normName(cb)) return true;
    }catch(e){}
    const st = linkState(a, b);
    if(st === true) return true;
    if(st === false) return false;
    const pa = splitParts(a), pb = splitParts(b);
    if(pa || pb){
      if(pa && pb) return normName(pa.n) === normName(pb.n)
                       && normName(pa.sk) === normName(pb.sk);
      return false;              // هویت تفکیک‌شده با نامِ خالی یکی نیست
    }
    const na = normName(a), nb = normName(b);
    if(!na || !nb) return false;
    if(na === nb) return true;
    if(nameSim(a, b) < 0.9) return false;
    // شباهت بالا، ولی اگر هیچ تخصص مشترکی ندارند، دو نفرند
    try{
      const sa = skillsOfName(a), sb = skillsOfName(b);
      if(sa.length && sb.length && !sa.some(x => sb.indexOf(x) !== -1)) return false;
    }catch(e){}
    return true;
  }

  /* کاندیداهای تطبیق که هنوز تصمیمی برایشان گرفته نشده */
  const MATCH_MIN = 0.5;
  /* تخصص‌های ثبت‌شدهٔ یک پیمانکار در گزارش‌های روزانه. برای تطبیق
     لازم است: دو نام مشابه اگر تخصصشان یکی نباشد، معمولاً یک نفر
     نیستند — و اگر یکی باشد، اطمینان تصمیم بالا می‌رود. */
  function skillsOfName(name){
    const k = normName(name), out = new Set();
    (allRows || []).forEach(r => {
      if(normName(pick(r,F.contractor) || '') !== k) return;
      const sk = String(pick(r,F.skill) || '').trim();
      if(sk) out.add(sk);
    });
    return Array.from(out);
  }

  /* کارنامهٔ یک نام در گزارش‌های روزانه: پشتوانهٔ تصمیم‌گیری */
  function nameFacts(name){
    const k = normName(name);
    let days = new Set(), md = 0, zones = new Set(), last = '';
    (allRows || []).forEach(r => {
      if(normName(pick(r,F.contractor) || '') !== k) return;
      const d = pick(r,F.date) || '';
      if(d){ days.add(String(d)); if(String(d) > String(last)) last = String(d); }
      md += (num(pick(r,F.ostad)) + num(pick(r,F.shagerd)));
      const z = String(pick(r,F.zone) || '').trim();
      if(z) zones.add(z);
    });
    return {days: days.size, manDays: md, zones: Array.from(zones).slice(0,3), last};
  }
  function factsHtml(name){
    const f = nameFacts(name);
    if(!f.days && !f.manDays) return '';
    return '<div class="mt-facts">'
      + (f.days ? '<span>' + toFa(f.days) + ' روز کارکرد</span>' : '')
      + (f.manDays ? '<span>' + toFa(f.manDays) + ' نفر-روز</span>' : '')
      + (f.zones.length ? '<span>' + esc(f.zones.join('، ')) + '</span>' : '')
      + (f.last ? '<span>آخرین: ' + esc(toFa(f.last)) + '</span>' : '')
      + '</div>';
  }
  /* تعداد اسناد اداری یک طرف قرارداد */
  function partyDocCount(name){
    const k = normName(name);
    let n = 0;
    const A = lastAdminDay || {};
    ['statements','contracts','minutes','letters'].forEach(g => (A[g] || []).forEach(r => {
      const kind = g === 'statements' ? 'statement' : g === 'contracts' ? 'contract'
                 : g === 'minutes' ? 'minute' : 'letter';
      if(normName(admParty(kind, r) || '') === k) n++;
    }));
    return n;
  }

  function pendingMatches(contractors, parties){
    const out = [];
    (contractors || []).filter(Boolean).forEach(c => {
      // اگر با یکی دقیقاً یا با تأیید قبلی می‌خواند، کاری لازم نیست
      if((parties || []).some(pp => {
        const na = normName(c), nb = normName(pp);
        return (na && na === nb) || linkState(c, pp) === true;
      })) return;

      const cands = (parties || []).filter(Boolean)
        .map(pp => ({name: pp, sim: nameSim(c, pp)}))
        .filter(x => x.sim >= MATCH_MIN && linkState(c, x.name) === undefined)
        .sort((a, b) => b.sim - a.sim)
        .slice(0, 3);
      // تخصص‌هایی که همین نام در گزارش‌ها با آنها ثبت شده
      if(cands.length) out.push({from: c, cands, skills: skillsOfName(c)});
    });
    return out;
  }

  /* نام‌های پیمانکار از گزارش‌ها و طرف قرارداد از بخش اداری */
  function namePools(){
    const cs = new Set(), ps = new Set();
    (allRows || []).forEach(r => {
      const c = String(pick(r,F.contractor) || '').trim();
      if(c) cs.add(c);
    });
    (adminAll || []).forEach(x => {
      const pp = String(admParty(x.kind, x.row) || '').trim();
      if(pp) ps.add(pp);
    });
    return {contractors: Array.from(cs), parties: Array.from(ps)};
  }

  /* فهرست «نام + تخصص»هایی که یک نام با چند تخصص ثبت شده‌اند */
  function skillClashes(){
    const byName = new Map();
    (allRows || []).forEach(r => {
      const n = String(pick(r,F.contractor) || '').trim();
      const sk = String(pick(r,F.skill) || '').trim();
      if(!n || !sk || !isContractorName(n)) return;
      if(!byName.has(n)) byName.set(n, new Set());
      byName.get(n).add(sk);
    });
    const out = [];
    byName.forEach((skills, n) => {
      if(skills.size < 2) return;
      out.push({name: n, skills: Array.from(skills).sort((a,b) => a.localeCompare(b,'fa'))});
    });
    return out.sort((a,b) => a.name.localeCompare(b.name,'fa'));
  }

  /* فهرست تصمیم‌های ثبت‌شده، قابل ویرایش */
  /* ====== جایگزینی نام در کل پایگاه‌داده ======
     «یکی هستند» فقط دو نام را هم‌معنی می‌کرد؛ نام قدیمی همچنان در
     فهرست‌ها و گزارش‌ها دیده می‌شد. این تابع خودِ ردیف‌ها را بازنویسی
     می‌کند تا نام قدیمی از همه‌جا برود. */
  const RENAME_COLS = [
    ['activities',  'contractor'],
    ['issues',      'party'],
    ['statements',  'party'],
    ['contracts',   'party'],
    ['letters',     'party'],
    ['material_move','party'],
    ['worker_daily','worker_name'],
    ['worker_ot',   'worker_name']
  ];
  /* رونویسی نامِ یک تخصصِ مشخص: دو «نوری» که یکی تأسیسات است و یکی
     نقاشی، با همین از هم جدا می‌شوند و دیگر گزارششان قاطی نمی‌شود.
     فقط ردیف‌های گزارش روزانه تخصص دارند، پس تفکیک همان‌جا انجام
     می‌شود و اسناد اداری دست‌نخورده می‌مانند. */
  async function renameBySkill(oldName, skill, newName){
    const from = String(oldName || '').trim(), to = String(newName || '').trim();
    const sk = String(skill || '').trim();
    if(!from || !to || !sk || from === to) return {n:0, errs:[]};
    let n = 0; const errs = [];
    try{
      const q = 'contractor=eq.' + encodeURIComponent(from)
              + '&skill=eq.' + encodeURIComponent(sk);
      const got = await supaFetch('activities?' + q + '&select=id',
        {prefer:'return=representation'});
      if(got && got.length){
        await supaFetch('activities?' + q, {method:'PATCH', body:{contractor: to}});
        n = got.length;
      }
    }catch(e){ errs.push(String(e && e.message || e)); }
    try{
      await listsPut([{kind:'پیمانکار', value: to}], 'merge');
    }catch(e){}
    clearNetCache();
    try{ mtAllRows = null; }catch(e){}
    return {n, errs};
  }

  /* ====== تغییر نام یک کاربر ======
     ردیف خودِ شخص (با رمز و عکس) و هر ستونی که نام اعضای پروژه در آن
     است عوض می‌شود. فهرست‌های چندنفره (مسئولین بررسی) جداگانه بازنویسی
     می‌شوند. */
  const PERSON_COLS = [
    ['activities','engineer'], ['issues','engineer'], ['machines','engineer'],
    ['statements','engineer'], ['statements','owner'], ['contracts','engineer'], ['contracts','owner'],
    ['designs','engineer'], ['designs','owner'], ['minutes','engineer'], ['minutes','owner'],
    ['letters','engineer'], ['letters','owner'],
    ['tasks','created_by'], ['tasks','owner1'], ['tasks','owner2'],
    ['nudges','from_name'], ['nudges','to_name'],
    ['worker_daily','engineer'], ['worker_ot','engineer'],
    ['material_move','owner'], ['material_move','expert']
  ];
  const PERSON_LIST_COLS = [['statements','reviewers'], ['statements','reviewers_done'],
    ['contracts','reviewers'], ['contracts','reviewers_done']];
  async function renamePerson(oldName, newName){
    const from = String(oldName || '').trim(), to = String(newName || '').trim();
    const errs = [];
    if(!from || !to || from === to) return {errs};
    // خودِ ردیف شخص؛ اگر این نشد، بقیه انجام نمی‌شود
    await supaFetch('people?name=eq.' + encodeURIComponent(from), {method:'PATCH', body:{name: to}});
    for(const [tbl, col] of PERSON_COLS){
      try{
        const patch = {}; patch[col] = to;
        await supaFetch(tbl + '?' + col + '=eq.' + encodeURIComponent(from), {method:'PATCH', body: patch});
      }catch(e){
        const m = String(e && e.message || e);
        if(!/404|400|42703|PGRST/.test(m)) errs.push(tbl + '.' + col + ': ' + m);
      }
    }
    for(const [tbl, col] of PERSON_LIST_COLS){
      try{
        const rows = await supaFetch(tbl + '?' + col + '=ilike.' + encodeURIComponent('*' + from + '*')
          + '&select=id,' + col + '&limit=2000', {prefer:'return=representation'});
        for(const r of (rows || [])){
          const v = String(r[col] == null ? '' : r[col]);
          const nv = v.split(/([|،,])/).map(t => (t.trim() === from ? t.replace(from, to) : t)).join('');
          if(nv !== v && r.id){
            const patch = {}; patch[col] = nv;
            await supaFetch(tbl + '?id=eq.' + encodeURIComponent(r.id), {method:'PATCH', body: patch});
          }
        }
      }catch(e){
        const m = String(e && e.message || e);
        if(!/404|400|42703|PGRST/.test(m)) errs.push(tbl + '.' + col + ': ' + m);
      }
    }
    // اگر خودِ کاربر فعلی بود، با نام تازه وارد بماند
    try{ if(nameKey(activeUserName()) === nameKey(from)) applyUser(to); }catch(e){}
    clearNetCache();
    return {errs};
  }

  async function renameEverywhere(oldName, newName){
    const from = String(oldName || '').trim(), to = String(newName || '').trim();
    if(!from || !to || from === to) return {n:0, errs:[], hit:{}};
    let n = 0; const errs = [], hit = {};
    for(const [tbl, col] of RENAME_COLS){
      try{
        /* اول تطبیق دقیق. اگر چیزی پیدا نشد، با ilike دنبال همان نام
           می‌گردیم و خودمان trim می‌کنیم — چون نام‌های ذخیره‌شده گاهی
           فاصله یا نیم‌فاصلهٔ اضافه دارند و «eq» ردشان نمی‌کند. همین
           باعث می‌شد دکمهٔ یکسان‌سازی «۰ ردیف» بدهد. */
        let ids = [];
        const exact = await supaFetch(
          tbl + '?' + col + '=eq.' + encodeURIComponent(from) + '&select=id',
          {prefer:'return=representation'});
        if(exact && exact.length){
          const patch = {}; patch[col] = to;
          await supaFetch(tbl + '?' + col + '=eq.' + encodeURIComponent(from),
            {method:'PATCH', body: patch});
          n += exact.length; hit[tbl] = (hit[tbl] || 0) + exact.length;
          continue;
        }
        const like = await supaFetch(
          tbl + '?' + col + '=ilike.' + encodeURIComponent('*' + from + '*')
          + '&select=id,' + col + '&limit=5000',
          {prefer:'return=representation'});
        (like || []).forEach(r => {
          if(String(r[col] == null ? '' : r[col]).trim() === from && r.id) ids.push(r.id);
        });
        if(!ids.length) continue;
        const patch2 = {}; patch2[col] = to;
        for(let i2 = 0; i2 < ids.length; i2 += 40){
          const chunk = ids.slice(i2, i2 + 40).map(encodeURIComponent).join(',');
          await supaFetch(tbl + '?id=in.(' + chunk + ')', {method:'PATCH', body: patch2});
        }
        n += ids.length; hit[tbl] = (hit[tbl] || 0) + ids.length;
      }catch(e){
        const m = String(e && e.message || e);
        /* جدولی که وجود ندارد یا ستونی که نیست، خطا نیست */
        if(!/404|400/.test(m)) errs.push(tbl + ': ' + m);
      }
    }
    /* فهرست‌های انتخابی هم پاک شوند تا نام قدیمی در کمبوها نماند */
    try{
      const ls = await supaFetch('lists?select=kind,value&value=eq.'
        + encodeURIComponent(from), {prefer:'return=representation'});
      for(const r of (ls || [])){
        if(!r || !r.kind) continue;
        try{
          await listsPut([{kind: r.kind, value: to}], 'merge');
          await listsDel(r.kind, {eq: from});
          n++;
        }catch(e2){}
      }
    }catch(e){}
    clearNetCache();
    try{ mtAllRows = null; }catch(e){}
    return {n, errs, hit};
  }

  /* ====== یکسان‌سازی نام‌ها ======
     دو مشکل واقعی پایگاه‌داده: یک نفر با چند املا ثبت شده، و دو نفرِ
     هم‌فامیل زیر یک نام جمع شده‌اند. این بخش هر دو را در یک جا نشان
     می‌دهد و با یک دکمه در کل پایگاه‌داده اصلاح می‌کند. */
  function nameAudit(){
    const m = mtNameSkills();                 // نام → مجموعهٔ تخصص‌ها
    const cnt = new Map();
    const bump = n => { n = String(n || '').trim(); if(n) cnt.set(n, (cnt.get(n) || 0) + 1); };
    /* شمارش از کل پایگاه‌داده اگر بارگذاری شده، وگرنه از روزهای بازشده
       (نه هر دو، که تعداد دو برابر نشان داده نشود) */
    if(mtAllRows && mtAllRows.length) mtAllRows.forEach(r => bump(r.contractor));
    else (allRows || []).forEach(r => bump(pick(r,F.contractor)));
    try{
      const {parties} = namePools();
      (parties || []).forEach(n => { if(!cnt.has(String(n).trim())) bump(n); });
    }catch(e){}

    const names = Array.from(new Set(Array.from(cnt.keys()).concat(Array.from(m.keys()))))
      .filter(n => n && isContractorName(n));

    /* الف) خوشه‌های نام‌های نزدیک به هم */
    const used = new Set(), clusters = [];
    names.forEach(a2 => {
      if(used.has(a2)) return;
      const grp = [a2]; used.add(a2);
      names.forEach(b2 => {
        if(used.has(b2) || b2 === a2) return;
        let sim = 0;
        try{ sim = nameSim(a2, b2); }catch(e){}
        if(sim >= 0.8){ grp.push(b2); used.add(b2); }
      });
      if(grp.length > 1){
        grp.sort((x, y) => (cnt.get(y) || 0) - (cnt.get(x) || 0));
        clusters.push(grp.map(n => ({name:n, n: cnt.get(n) || 0,
          skills: Array.from(m.get(n) || [])})));
      }
    });

    /* ب) یک نام با چند تخصص — احتمالاً چند نفرِ هم‌نام */
    const multi = names.map(n => ({name:n, n: cnt.get(n) || 0,
        skills: Array.from(m.get(n) || [])}))
      .filter(x => x.skills.length > 1)
      .sort((a2, b2) => b2.skills.length - a2.skills.length);

    return {clusters, multi, total: names.length};
  }

  /* کارت‌های «نام‌های تکراری» و «یک نام، چند تخصص» برای صف بررسی */
  function mxAuditParts(){
    let a2 = {clusters:[], multi:[], total:0};
    try{ a2 = nameAudit(); }catch(e){}
    const meta = x => toFa(x.n) + ' ردیف' + (x.skills.length ? ' · ' + esc(x.skills.slice(0,3).join('، ')) : '');
    const clusters = a2.clusters.map((grp, gi) =>
        '<div class="mx-card na-grp" data-na-g="' + gi + '">'
        + '<div class="mx-ch"><span class="mx-kind dup">املای تکراری</span><b>' + esc(grp[0].name) + '</b>'
        +   '<span class="mx-cnt">' + toFa(grp.length) + ' املا</span></div>'
        + '<div class="mx-sub">نامی را که باید بماند انتخاب کنید؛ بقیه در کل پایگاه‌داده به آن تغییر می‌کنند.</div>'
        + '<div class="mx-opts">'
        +   grp.map((x, xi) =>
              '<label class="mx-opt">'
              + '<input type="radio" name="na' + gi + '" value="' + esc(x.name) + '"' + (xi === 0 ? ' checked' : '') + '>'
              + '<span class="mx-rd"></span>'
              + '<span class="mx-on"><b>' + esc(x.name) + '</b><small>' + meta(x) + '</small></span>'
              + '<em class="mx-keep">نام اصلی</em>'
              + '</label>').join('')
        + '</div>'
        + '<div class="mx-foot">'
        +   '<button type="button" class="mx-btn pri" data-na-merge="' + gi + '">یکسان‌سازی</button>'
        +   '<button type="button" class="mx-btn" data-na-skip="' + gi + '">جدا هستند</button>'
        + '</div></div>').join('');
    const multi = a2.multi.map((x, mi) =>
        '<div class="mx-card na-multi" data-na-m="' + mi + '" data-name="' + esc(x.name) + '">'
        + '<div class="mx-ch"><span class="mx-kind sk">چند تخصص</span><b>' + esc(x.name) + '</b>'
        +   '<span class="mx-cnt">' + toFa(x.n) + ' ردیف</span></div>'
        + '<div class="mx-sub">اگر یک نفر است کاری لازم نیست. اگر چند پیمانکارِ هم‌نام‌اند، برای هر تخصص نام جدا بنویسید.</div>'
        + '<div class="mx-skr">'
        +   x.skills.map(sk =>
              '<div class="mx-sr"><span class="mx-skn">' + esc(sk) + '</span>'
              + '<input type="text" class="na-new mx-in" data-sk="' + esc(sk) + '" value="' + esc(x.name + ' — ' + sk) + '">'
              + '<button type="button" class="mx-btn" data-na-split="' + mi + '" data-sk="' + esc(sk) + '">جدا کن</button></div>').join('')
        + '</div></div>').join('');
    return {clusters, multi, nc: a2.clusters.length, nm: a2.multi.length};
  }

  function decidedListHtml(){
    loadLinks();
    const q = String(mxState.dq || '').trim();
    const all = Object.keys(linkPairs || {}).map(k => linkPairs[k]).filter(Boolean)
      .sort((a,b) => String(a.a).localeCompare(String(b.a),'fa'));
    const arr = q ? all.filter(x => (x.a + ' ' + x.b).indexOf(q) !== -1) : all;
    const tools = all.length > 6 ? '<label class="mx-q">' + DC_I.search
      + '<input type="search" id="mxDQ" placeholder="جست‌وجو در تصمیم‌ها…" value="' + esc(String(mxState.dq || '')) + '" autocomplete="off"></label>' : '';
    if(!arr.length)
      return tools + '<div class="mx-empty">' + (all.length ? 'تصمیمی با این جست‌وجو نیست.' : 'هنوز تصمیمی ثبت نشده است.') + '</div>';
    return tools + '<div class="mx-dec">' + arr.map(x =>
        '<div class="mx-dr' + (x.same ? '' : ' no') + '">'
        + '<span class="mx-pr"><b>' + esc(x.a) + '</b><i>' + (x.same ? '=' : '≠') + '</i><b>' + esc(x.b) + '</b></span>'
        + '<span class="mx-st">' + (x.same ? 'یکی هستند' : 'جدا هستند') + '</span>'
        + '<span class="mx-ra">'
        +   (x.same
              ? '<button type="button" class="mx-btn sm" data-mt-rename="1" data-a="' + esc(x.a) + '" data-b="' + esc(x.b) + '" '
                + 'title="نام «' + esc(x.a) + '» در کل پایگاه‌داده به «' + esc(x.b) + '» عوض می‌شود">' + DC_I.swap + 'جایگزین کن</button>'
              : '')
        +   '<button type="button" class="mx-btn sm" data-mt-flip="1" data-a="' + esc(x.a) + '" data-b="' + esc(x.b) + '" data-same="' + (x.same ? '1' : '0') + '">'
        +     (x.same ? 'جدا کن' : 'یکی کن') + '</button>'
        +   '<button type="button" class="mx-btn sm ic dng" data-mt-drop="1" data-a="' + esc(x.a) + '" data-b="' + esc(x.b) + '" title="حذف تصمیم">×</button>'
        + '</span></div>').join('') + '</div>';
  }

  /* ====== انتخاب نام با جست‌وجو ======
     پیش‌تر انتخاب از دو فهرست کشویی بلند انجام می‌شد؛ روی گوشی با
     دهها نام فارسی عملاً نمی‌شد نام درست را پیدا و انتخاب کرد.
     حالا یک کادر با جست‌وجو (همان کمبوی بقیهٔ برنامه) گذاشته شده و
     نام‌های تفکیک‌شده («نام — تخصص») هم در فهرست می‌آیند، تا هر هویت
     جدا بتواند طرف قرارداد خودش را بگیرد. */
  /* نام پیمانکارها و تخصص‌هایشان از کل پایگاه‌داده، نه فقط روزهای
     بارشده. */
  let mtAllRows = null, mtAllBusy = false;
  async function mtLoadAllNames(){
    if(mtAllRows || mtAllBusy) return mtAllRows;
    mtAllBusy = true;
    const out = [];
    try{
      const PAGE = 1000;
      for(let off = 0; off < 60000; off += PAGE){
        const rw = await supaFetch('activities?select=contractor,skill&order=id.desc'
          + '&limit=' + PAGE + '&offset=' + off);
        if(!rw || !rw.length) break;
        out.push.apply(out, rw);
        if(rw.length < PAGE) break;
      }
    }catch(e){}
    mtAllBusy = false;
    mtAllRows = out;
    return out;
  }
  function mtNameSkills(){
    const m = new Map();
    const add = (n, sk) => {
      n = String(n || '').trim();
      if(!n) return;
      if(!m.has(n)) m.set(n, new Set());
      sk = String(sk || '').trim();
      if(sk) m.get(n).add(sk);
    };
    (allRows || []).forEach(r => add(pick(r,F.contractor), pick(r,F.skill)));
    (mtAllRows || []).forEach(r => add(r.contractor, r.skill));
    return m;
  }
  function matchNamePool(){
    const {contractors, parties} = namePools();
    const out = new Set();
    contractors.concat(parties).filter(Boolean).forEach(n => out.add(String(n).trim()));
    mtNameSkills().forEach((sk, n) => out.add(n));       // همهٔ نام‌های پایگاه‌داده
    // هویت‌های تفکیک‌شده
    skillClashes().forEach(x => x.skills.forEach(sk => {
      if(isSplit(x.name, sk)) out.add(x.name + ' — ' + sk);
    }));
    return Array.from(out).sort((a, b) => a.localeCompare(b, 'fa'));
  }
  function ensureMatchList(){
    let dl = document.getElementById('mtNameList');
    if(!dl){
      dl = document.createElement('datalist');
      dl.id = 'mtNameList';
      document.body.appendChild(dl);
    }
    dl.innerHTML = matchNamePool()
      .map(n => '<option value="' + esc(n) + '"></option>').join('');
  }
  const mtPicker = (id, label, val) =>
    '<div class="field" style="margin:0;"><label for="' + id + '">' + label + '</label>'
    + '<input type="text" id="' + id + '" class="mt-pick" data-list="mtNameList" '
    + 'autocomplete="off" placeholder="نام را بنویسید یا انتخاب کنید" value="' + esc(val || '') + '"></div>';

  /* کپسول‌های تخصصِ ثبت‌شدهٔ یک نام؛ برای تفکیک هم‌نام‌ها */
  function mtSkillsHtml(slot, name){
    let sk = name ? skillsOfName(name) : [];
    if(name){
      const m = mtNameSkills().get(String(name).trim());
      if(m) sk = Array.from(new Set(sk.concat(Array.from(m))));
    }
    if(!sk.length) return '<div class="mt-sk empty">تخصصی برای این نام ثبت نشده است.</div>';
    return '<div class="mt-sk">'
      + '<span class="mt-skcap">تخصص</span>'
      + '<button type="button" class="mt-skc on" data-mt-sk="' + slot + '" data-v="">همه</button>'
      + sk.map(x => '<button type="button" class="mt-skc" data-mt-sk="' + slot + '" '
          + 'data-v="' + esc(x) + '">' + esc(x) + '</button>').join('')
      + '</div>';
  }
  let mtSkill = {A:'', B:''};
  function mtFullName(slot){
    const inp = document.getElementById(slot === 'A' ? 'mtManualA' : 'mtManualB');
    const nm = inp ? inp.value.trim() : '';
    const sk = mtSkill[slot] || '';
    return (nm && sk) ? (nm + ' — ' + sk) : nm;
  }
  /* ====== تغییر نام پیمانکار در همهٔ گزارش‌ها ======
     نام قدیم (و در صورت انتخاب، فقط یک تخصصِ آن) در جدول گزارش‌های
     روزانه به نام تازه عوض می‌شود. برای اطمینان، اول تعداد ردیف‌هایی
     که تغییر می‌کنند نشان داده می‌شود و بعد تأیید گرفته می‌شود. */
  let rnSkill = '';
  function renameBoxHtml(){
    return '<div class="mx-card">'
      + '<div class="mx-ch"><span class="mx-ti">' + DC_I.swap + '</span><b>تغییر نام پیمانکار</b><span class="mx-cnt">گزارش‌های روزانه</span></div>'
      + '<div class="mx-sub">نام (و در صورت نیاز فقط یک تخصصِ آن) در همهٔ گزارش‌ها به نام تازه تغییر می‌کند. پیش از تغییر، تعداد ردیف‌ها نشان داده می‌شود.</div>'
      + '<div class="mx-grid">'
      +   '<div>' + mtPicker('rnFrom', 'نام فعلی')
      +     '<div id="rnSk">' + mtSkillsHtml('R', '') + '</div></div>'
      +   '<div class="field" style="margin:0;"><label>نام تازه</label>'
      +     '<input type="text" id="rnTo" data-list="mtNameList" autocomplete="off" placeholder="نام درست یا نام پیمانکار دیگر"></div>'
      + '</div>'
      + '<div class="rn-note" id="rnNote"></div>'
      + '<div class="mx-foot"><button type="button" class="mx-btn pri" id="rnGo">بررسی و تغییر نام</button></div>'
      + '</div>';
  }
  async function renameCount(from, skill){
    let q = 'activities?select=id&contractor=eq.' + encodeURIComponent(from);
    if(skill) q += '&skill=eq.' + encodeURIComponent(skill);
    const rows = [];
    for(let off = 0; off < 50000; off += 1000){
      const rw = await supaFetch(q + '&limit=1000&offset=' + off);
      if(!rw || !rw.length) break;
      rows.push.apply(rows, rw);
      if(rw.length < 1000) break;
    }
    return rows.length;
  }
  document.addEventListener('input', e => {
    const f = e.target.closest ? e.target.closest('#rnFrom') : null;
    if(!f) return;
    rnSkill = '';
    const box = document.getElementById('rnSk');
    if(box) box.innerHTML = mtSkillsHtml('R', f.value.trim());
  });
  document.addEventListener('click', async e => {
    const sk = e.target.closest ? e.target.closest('[data-mt-sk="R"]') : null;
    if(sk){
      rnSkill = sk.dataset.v || '';
      const box = sk.closest('.mt-sk');
      if(box) box.querySelectorAll('.mt-skc').forEach(b2 => b2.classList.toggle('on', b2 === sk));
      return;
    }
    const go = e.target.closest ? e.target.closest('#rnGo') : null;
    if(!go) return;
    const from = ((document.getElementById('rnFrom') || {}).value || '').trim();
    const to   = ((document.getElementById('rnTo') || {}).value || '').trim();
    const note = document.getElementById('rnNote');
    if(!from || !to){ showDialog('warn','دو نام لازم است','نام فعلی و نام تازه را وارد کنید.'); return; }
    /* مقایسهٔ خام: «کلانتري» به «کلانتری» هم تغییر معتبری است */
    if(from === to && !rnSkill){
      showDialog('warn','نام تغییری نکرده','نام تازه با نام فعلی یکی است.'); return;
    }
    go.disabled = true;
    if(note) note.textContent = 'در حال شمارش ردیف‌ها…';
    let n = 0;
    try{ n = await renameCount(from, rnSkill); }catch(err){ n = -1; }
    go.disabled = false;
    if(n < 0){ if(note) note.textContent = ''; showDialog('warn','اتصال برقرار نشد', lastServerError || 'دوباره تلاش کنید.'); return; }
    if(!n){ if(note) note.textContent = 'ردیفی با این نام پیدا نشد.'; return; }
    const what = '«' + from + '»' + (rnSkill ? ' با تخصص «' + rnSkill + '»' : '');
    if(note) note.textContent = toFa(n) + ' ردیف گزارش با نام ' + what + ' پیدا شد.';
    const okGo = await askConfirm('تغییر نام در ' + toFa(n) + ' ردیف',
      'نام ' + what + ' در همهٔ این گزارش‌ها به «' + to + '» تغییر می‌کند. این کار برگشت خودکار ندارد.',
      'تغییر نام');
    if(!okGo) return;
    go.disabled = true;
    try{
      let q = 'activities?contractor=eq.' + encodeURIComponent(from);
      if(rnSkill) q += '&skill=eq.' + encodeURIComponent(rnSkill);
      await supaFetch(q, {method:'PATCH', body:{contractor: to}});
      if(note) note.textContent = '✓ ' + toFa(n) + ' ردیف به «' + to + '» تغییر کرد.';
      try{ mtAllRows = null; if(typeof mtLoadAllNames === 'function') mtLoadAllNames(); }catch(err){}
      try{ if(typeof invalidateCaches === 'function') invalidateCaches(); }catch(err){}
      showDialog('ok','تغییر نام انجام شد', toFa(n) + ' ردیف به‌روز شد.');
    }catch(err){
      showDialog('warn','تغییر نام انجام نشد', friendlyErr(err));
    }
    go.disabled = false;
  });

  function manualMatchHtml(){
    if(matchNamePool().length < 2) return renameBoxHtml();
    return renameBoxHtml() + '<div class="mx-card">'
      + '<div class="mx-ch"><span class="mx-ti">' + DC_I.link + '</span><b>تطبیق دستی</b><span class="mx-cnt">نام + تخصص</span></div>'
      + '<div class="mx-sub">دو نام (مثلاً پیمانکار در گزارش و طرف قرارداد در اسناد) را انتخاب کنید و بگویید یکی‌اند یا نه.</div>'
      + '<div class="mx-grid">'
      +   '<div>' + mtPicker('mtManualA', 'نام نخست') + '<div id="mtSkA">' + mtSkillsHtml('A', '') + '</div></div>'
      +   '<div>' + mtPicker('mtManualB', 'نام دوم') + '<div id="mtSkB">' + mtSkillsHtml('B', '') + '</div></div>'
      + '</div>'
      + '<div class="mx-foot">'
      +   '<button type="button" class="mx-btn pri" data-mt-man="1">یکی هستند</button>'
      +   '<button type="button" class="mx-btn" data-mt-man="0">جدا هستند</button>'
      + '</div></div>';
  }


  function saveBarHtml(){
    const n = pendingOps.length;
    if(!n) return '';
    return '<div class="save-bar">'
      + '<span class="sb-ico">✎</span>'
      + '<span class="sb-tx"><b>' + toFa(n) + '</b> تغییر ثبت‌نشده</span>'
      + '<button type="button" class="mini" data-mt-revert="1">انصراف</button>'
      + '<button type="button" class="mini go" data-mt-commit="1">ثبت تغییرات</button>'
      + '</div>';
  }

