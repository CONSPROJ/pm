  /* ====== برچسب اسناد: یک سند در چند دسته + اسناد مرتبط ======
     هر سند دفتر فنی می‌تواند برچسب دسته‌های دیگر را هم داشته باشد (مثلاً سند طراحی که نامه هم هست)
     و به اسناد ثبت‌شدهٔ دیگر ارجاع دهد. سند در دستهٔ خودش می‌ماند و در دسته‌های برچسب‌خورده
     به شکل ارجاع دیده می‌شود.   «برچسب سند»  kind:id¦{"t":["letter"],"r":["design:12"]} */
  const DT_KIND = 'برچسب سند';
  const DT = new Map(), DT_LOC = new Map();
  const dtKey = (k, id) => k + ':' + id;
  function dtLoad(lists){
    DT.clear();
    ((lists && lists[DT_KIND]) || []).forEach(v => { const s0 = String(v), i = s0.indexOf('¦'); if(i < 1) return; try{ DT.set(s0.slice(0, i), JSON.parse(s0.slice(i + 1)) || {}); }catch(e){} });
    /* ذخیره‌های همین چند لحظه پیش که شاید هنوز در دادهٔ سرور نیامده‌اند */
    DT_LOC.forEach((x, k) => { if(Date.now() - x.at > 120e3){ DT_LOC.delete(k); return; } if(x.o) DT.set(k, x.o); else DT.delete(k); });
  }
  window.dtLoad = dtLoad;
  function dtTitle(k, r){
    const no = k === 'statement' ? pick(r,AD.sNo) : k === 'contract' ? pick(r,AD.cNo) : k === 'letter' ? pick(r,AD.lNo) : k === 'design' ? pick(r,AD.dNo) : '';
    const t = k === 'statement' ? pick(r,AD.sName) : k === 'contract' ? pick(r,AD.cTitle) : k === 'letter' ? pick(r,AD.lSubject) : k === 'design' ? pick(r,AD.dTitle) : pick(r,AD.mSubject);
    return (t || KIND_ONE(k)) + (no ? ' · ' + window.noFa(no) : '');
  }
  const dtRow = key => { const i = key.indexOf(':'), k = key.slice(0, i), id = key.slice(i + 1); const r = (adminAll || []).find(a => a.kind === k && String(pick(a.row,AD.id)) === id); return r ? {k, id, r: r.row} : null; };
  /* ارجاع‌های برگشتی: اسنادی که به این سند ارجاع داده‌اند */
  const dtBack = key => { const o = []; DT.forEach((v, k2) => { if(k2 !== key && (v.r || []).indexOf(key) !== -1) o.push(k2); }); return o; };
  function dtChip(key, x){
    const d = dtRow(key); if(!d) return '';
    return '<span class="dt-ref" data-dtgo="' + esc(key) + '"><i>' + esc(KIND_ONE(d.k)) + '</i><b>' + esc(dtTitle(d.k, d.r)) + '</b>' + (x ? '<button type="button" class="sp-x" data-dtrm="' + esc(key) + '" aria-label="حذف">×</button>' : '') + '</span>';
  }
  function dtFormHtml(kind, r){
    const id = pick(r,AD.id), o = (id && DT.get(dtKey(kind, id))) || {}, T = o.t || [], R = o.r || [];
    return '<section class="af-sec dt" data-dt="' + kind + '">'
      + '<div class="af-h"><span class="af-hi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.4"/></svg></span><b>برچسب و پیوست اسناد</b></div>'
      + '<div class="dt-b"><u>این سند در این دسته‌ها هم دیده شود</u><div class="af-cg">'
      +   ADM_ORDER.filter(k => k !== kind).map(k => '<button type="button" class="af-c' + (T.indexOf(k) !== -1 ? ' on' : '') + '" data-dtt="' + k + '">' + esc(KIND_ONE(k)) + '</button>').join('')
      + '</div>'
      + '<u>پیوست اسناد دیگر <small>مثلاً نامهٔ مربوط به همین صورت وضعیت</small></u>' + umBoxHtml(R.map(k2 => { const d = dtRow(k2); return d ? {k: d.k, id: d.id, t: dtTitle(d.k, d.r)} : null; }).filter(Boolean))
      + '</div></section>';
  }
  const dtRead = box => { const ub = box.querySelector('.um-box'); return {t: Array.from(box.querySelectorAll('[data-dtt].on')).map(b => b.dataset.dtt), r: ub ? umBoxRead(ub).filter(x => KIND_LABEL[x.k]).map(x => x.k + ':' + x.id) : []}; };
  async function dtSave(key, o){
    const has = o && ((o.t && o.t.length) || (o.r && o.r.length));
    if(has) DT.set(key, o); else DT.delete(key);
    DT_LOC.set(key, {o: has ? o : null, at: Date.now()});
    await sfSaveRow(DT_KIND, key, has ? o : null).catch(() => {});
  }
  /* روی کارت: برچسب‌ها، ارجاع‌ها و ارجاع‌های برگشتی */
  function dtCardHtml(kind, r){
    const id = pick(r,AD.id); if(!id) return '';
    const key = dtKey(kind, id), o = DT.get(key) || {}, R = (o.r || []).filter(dtRow), B = dtBack(key).filter(dtRow);
    if(!(o.t || []).length && !R.length && !B.length) return '';
    return '<div class="dt-card">'
      + ((o.t || []).length ? '<div><u>برچسب</u>' + o.t.map(k => '<em class="dt-tg">' + esc(KIND_ONE(k)) + '</em>').join('') + '</div>' : '')
      + (R.length ? '<div><u>ارجاع به</u>' + R.map(k2 => dtChip(k2)).join('') + '</div>' : '')
      + (B.length ? '<div><u>ارجاع از</u>' + B.map(k2 => dtChip(k2)).join('') + '</div>' : '')
      + '</div>';
  }
  window.dtCardHtml = dtCardHtml;
  /* بالای هر دسته: اسنادی از دسته‌های دیگر که برچسب این دسته را دارند */
  function dtStrips(items){
    ADM_ORDER.forEach(k => {
      const box = document.getElementById('admList-' + k); if(!box || !box.parentElement) return;
      let sm = document.getElementById('dtStrip-' + k);
      const keys = []; DT.forEach((v, key) => { if((v.t || []).indexOf(k) !== -1 && dtRow(key) && (!items || items.some(x => dtKey(x.kind, String(pick(x.row,AD.id))) === key))) keys.push(key); });
      if(!keys.length){ if(sm) sm.remove(); return; }
      if(!sm){ sm = document.createElement('div'); sm.id = 'dtStrip-' + k; sm.className = 'dt-strip'; box.parentElement.insertBefore(sm, box); }
      sm.style.display = box.style.display;
      sm.innerHTML = '<u>برچسب‌خورده با «' + esc(KIND_ONE(k)) + '» از دسته‌های دیگر</u>' + keys.map(key => dtChip(key)).join('');
    });
  }
  window.dtStrips = dtStrips;
  let dtT = 0;
  document.addEventListener('input', e => {
    const q = e.target; if(!q || !q.classList || !q.classList.contains('dt-q')) return;
    clearTimeout(dtT); dtT = setTimeout(() => {
      const box = q.closest('.dt'), res = box.querySelector('.dt-res'), v = normName(q.value);
      const af = box.closest('.rv[data-id], [data-id]'), self = af ? dtKey(box.dataset.dt, af.dataset.id) : '';
      const have = new Set(dtRead(box).r);
      if(!v){ res.innerHTML = ''; return; }
      const L = (adminAll || []).map(a => ({key: dtKey(a.kind, String(pick(a.row,AD.id))), a})).filter(x => x.key !== self && !have.has(x.key)
        && normName([dtTitle(x.a.kind, x.a.row), admParty(x.a.kind, x.a.row), KIND_ONE(x.a.kind)].join(' ')).indexOf(v) !== -1).slice(0, 8);
      res.innerHTML = L.length ? L.map(x => '<button type="button" data-dtadd="' + esc(x.key) + '"><i>' + esc(KIND_ONE(x.a.kind)) + '</i>' + esc(dtTitle(x.a.kind, x.a.row)) + '</button>').join('') : '<p>سندی پیدا نشد.</p>';
    }, 160);
  });
  document.addEventListener('click', e => {
    const t = e.target; if(!t.closest) return;
    const tg = t.closest('[data-dtt]'); if(tg){ e.preventDefault(); tg.classList.toggle('on'); return; }
    const ad = t.closest('[data-dtadd]'); if(ad){ e.preventDefault(); const box = ad.closest('.dt'); box.querySelector('.dt-rl').insertAdjacentHTML('beforeend', dtChip(ad.dataset.dtadd, true)); box.querySelector('.dt-q').value = ''; box.querySelector('.dt-res').innerHTML = ''; return; }
    const rm = t.closest('[data-dtrm]'); if(rm){ e.preventDefault(); e.stopPropagation(); rm.closest('[data-dtgo]').remove(); return; }
    const go = t.closest('[data-dtgo]'); if(go && !go.closest('.dt')){ e.preventDefault(); e.stopPropagation(); const d = dtRow(go.dataset.dtgo); if(d) try{ gotoAdminItem(d.k, d.id); }catch(err){} return; }
    /* ذخیرهٔ ویرایش: برچسب‌ها با شناسهٔ همان سند ثبت می‌شوند؛ سند تازه بعد از ساخته‌شدن */
    const sv = t.closest('[data-save]'); if(!sv) return;
    const af = sv.closest('.af'), box = af && af.querySelector('.dt'); if(!box) return;
    const id = sv.dataset.save;
    if(id && id !== 'new') dtSave(dtKey(box.dataset.dt, id), dtRead(box));
  }, true);
  function admValues(kind, host){
    const __loc = (kind === 'statement' || kind === 'contract') ? (function(){ const z = host.querySelector('.a-xLoc'); if(!z) return null; const sb = (host.querySelector('.a-xLocSub') || {}).value || ''; return String(z.value || '').trim() + (String(sb).trim() ? ' › ' + String(sb).trim() : ''); })() : null;
    const q = c => { const el = host.querySelector('.'+c); return el ? el.value.trim() : null; };
    const put = (o, key, c) => { const v = q(c); if(v !== null) o[key] = v; };
    const o = {};
    if(kind === 'statement'){
      put(o,'نام قرارداد','a-sName'); put(o,'طرف قرارداد','a-sParty'); put(o,'شماره قرارداد','a-sCno');
      put(o,'شماره صورت وضعیت','a-sNo'); put(o,'مبلغ صورت وضعیت','a-sAmount'); put(o,'مبلغ پرداختی','a-sPaid');
      put(o,'نوع صورت وضعیت','a-sType');
      { const el = host.querySelector('.a-sRev'); if(el){ const v = toEn(el.value.trim()); if(v !== toEn(String(el.dataset.orig || ''))) o['ویرایش صورت وضعیت'] = v; } }
      put(o,'تاریخ ارسال','a-sDate'); put(o,'موعد اتمام','a-due');
      put(o,'نوع ابلاغ','a-sNotify'); put(o,'توضیحات','a-sNote');
      put(o,'وضعیت رسیدگی','a-sReview'); put(o,'rvWho','a-rvWho');
      if(o['rvWho']) o['rvISentIfNew'] = '1';
      put(o,'مسئول','a-owner'); put(o,'لینک','a-link');
      if(o['مبلغ صورت وضعیت'] != null) o['مبلغ صورت وضعیت'] = String(moneyNum(o['مبلغ صورت وضعیت']) || '');
      if(o['مبلغ پرداختی'] != null)   o['مبلغ پرداختی']   = String(moneyNum(o['مبلغ پرداختی']) || '');
      /* فهرست پرداخت‌ها ویرایش شده؟ تاریخچه، جمع، تاریخ و وضعیت پرداخت از آن */
      try{ const py = window.pyeRead && window.pyeRead(host);
        if(py){ o['rvStageLog'] = py.log; o['مبلغ پرداختی'] = py.paid ? String(py.paid) : ''; o['تاریخ پرداخت'] = py.date; o['وضعیت پرداخت'] = py.status; } }catch(e){}
    }else if(kind === 'contract'){
      put(o,'عنوان قرارداد','a-cTitle'); put(o,'شماره قرارداد','a-cNo'); put(o,'طرف قرارداد','a-cParty');
      put(o,'نوع قرارداد','a-cType');
      put(o,'مبلغ قرارداد','a-cAmount'); put(o,'مبلغ پرداختی','a-cPaid');
      put(o,'تاریخ شروع قرارداد','a-cStart'); put(o,'تاریخ ارسال','a-cDate');
      put(o,'موعد اتمام','a-due');
      /* شمارهٔ الحاقیه فقط وقتی فرستاده می‌شود که عوض شده باشد؛ تا وقتی
         ستونش در پایگاه‌داده ساخته نشده، ویرایش بقیهٔ قراردادها نشکند. */
      (() => {
        const ai = host.querySelector('.a-cAdd'), tg = host.querySelector('.a-cIsAdd');
        if(!ai) return;
        const v = (tg && !tg.checked) ? '' : toEn(String(ai.value || '').trim());
        if(v !== toEn(String(ai.dataset.orig || ''))) o['شماره الحاقیه'] = v;
      })();
      /* تاریخ اتمام هم فقط اگر عوض شده (ستون end_date) */
      (() => { const el = host.querySelector('.a-cEnd'); if(!el) return; const v = el.value.trim(), w = String(el.dataset.orig || '');
        if((normDate(v) || v) !== (normDate(w) || w)) o['تاریخ اتمام قرارداد'] = normDate(v) || v; })();
      put(o,'وضعیت ابلاغ','a-cNotify'); put(o,'موضوع قرارداد','a-cSubject'); put(o,'مسئول','a-owner');
      put(o,'وضعیت رسیدگی','a-cReview'); put(o,'rvWho','a-rvWho');
      if(o['rvWho']) o['rvISentIfNew'] = '1';
      put(o,'لینک','a-link');
      if(o['مبلغ قرارداد'] != null) o['مبلغ قرارداد'] = String(moneyNum(o['مبلغ قرارداد']) || '');
      if(o['مبلغ پرداختی'] != null) o['مبلغ پرداختی'] = String(moneyNum(o['مبلغ پرداختی']) || '');
    }else if(kind === 'minute'){
      put(o,'موضوع صورتجلسه','a-mSubject'); put(o,'تاریخ صورتجلسه','a-mMeet');
      put(o,'نوع بند','a-mCat'); put(o,'مسئول','a-mOwner'); put(o,'مسئول پیگیری','a-mFollow');
      put(o,'تاریخ اقدام','a-mDate'); put(o,'شرح بند','a-mText'); put(o,'لینک','a-link');
      const bval = (b, c) => { const el = b.querySelector('.'+c); return el ? el.value.trim() : ''; };
      const blocks = Array.from(host.querySelectorAll('.band-block')).map(b => ({
        text: bval(b,'a-mBand'), owner: bval(b,'a-mBandOwner'), follower: bval(b,'a-mBandFollow'),
        actionDate: bval(b,'a-mBandDate')
      })).filter(x => x.text);
      if(blocks.length) o.__bands = blocks;
      { const at = host.querySelector('.a-mAtt'); if(at) o.__att = mnAttSplit(at.value); }
    }else if(kind === 'design'){
      put(o,'عنوان مدرک','a-dTitle'); put(o,'شماره مدرک','a-dNo'); put(o,'رشته','a-dDisc');
      put(o,'ویرایش','a-dRev'); put(o,'طراح','a-dParty'); put(o,'تاریخ ارسال','a-dDate');
      put(o,'وضعیت مدرک','a-dStatus'); put(o,'وضعیت ابلاغ','a-dNotify');
      { const at = host.querySelector('.a-dAt'); if(at && at.value.trim()){ o.__dsAt0 = at.value.trim(); try{ const ty = ctrTypeOf(o.__dsAt0); if(ty === 'emp' || ty === 'cons' || ty === 'ctr') o.__dsSide0 = ty; }catch(e){} } } put(o,'موعد اتمام','a-due');
      put(o,'مسئول','a-owner'); put(o,'توضیحات','a-dNote'); put(o,'لینک','a-link');
      { const hz = host.querySelector('.a-dSlZ'); if(hz){ let P = {fs: [], l1: ''}; try{ P = slParse(hz.value); }catch(e){}
          const sb = String((host.querySelector('.a-dSub') || {}).value || '').trim(), l1 = String(P.l1 || '').trim();
          const hf = host.querySelector('.a-dFloor'), hzn = host.querySelector('.a-dZone');
          if(hf) hf.value = (P.fs || []).join(','); if(hzn) hzn.value = (l1 && l1 !== 'همهٔ فضاها' ? l1 : '') + (sb ? ' › ' + sb : ''); } }
      put(o,'نوع سند','a-dType'); put(o,'مبدأ','a-dOrigin'); put(o,'طبقه','a-dFloor'); put(o,'محل کارکرد','a-dZone');
      try{ window.dcRemember && window.dcRemember(host); }catch(e){}
    }else{
      put(o,'موضوع نامه','a-lSubject'); put(o,'شماره نامه','a-lNo'); put(o,'طرف مقابل','a-lParty');
      put(o,'تاریخ ارسال','a-lDate'); put(o,'موعد اتمام','a-due');
      put(o,'وضعیت ابلاغ','a-lNotify'); put(o,'مسئول','a-owner');
      /* جهت نامه: فقط وقتی «دریافتی» است یا قبلاً ثبت شده، تا ستونش اجباری نباشد */
      { const dr = host.querySelector('.a-lDir'); if(dr && (dr.value === 'دریافتی' || dr.dataset.had === '1')) o['جهت نامه'] = dr.value; }
      { const sc = host.querySelector('.a-lSc'), cc = host.querySelector('.a-lCc'); if(sc || cc) o.__lmeta = {sc: sc ? sc.value : 'ex', cc: cc ? String(cc.value || '').split(/\s*[،,]\s*/).filter(Boolean) : []}; }
      put(o,'لینک','a-link');
    }
    // صورت وضعیت و قرارداد: نوع ابلاغ از مرحلهٔ رسیدگی پیروی می‌کند
    if((kind === 'statement' || kind === 'contract') && NOTIFY_BY_REVIEW[o['وضعیت رسیدگی']])
      o[kind === 'statement' ? 'نوع ابلاغ' : 'وضعیت ابلاغ'] = NOTIFY_BY_REVIEW[o['وضعیت رسیدگی']];
    /* تاریخ‌ها همیشه به شکل یکسان ۱۴۰۵/۰۸/۰۳ ذخیره می‌شوند (هر شکلی که تایپ شده باشد) */
    Object.keys(o).forEach(k => { if(!/^(تاریخ|موعد)/.test(k) || typeof o[k] !== 'string' || !o[k].trim()) return; const n = normDate(o[k]); if(n) o[k] = n; });
    if(__loc !== null) o.__dloc = __loc;
    if(kind === 'contract'){ const rt = host.querySelector('[data-cend="rate"]'); if(rt){ const dn = host.querySelector('[data-cend="done"]'); o.__cend = {rate: rt.value, done: !!(dn && dn.checked)}; } }
    /* جدول بها با خود فرم ذخیره می‌شود (ثبت تازه و ویرایش) */
    if(kind === 'contract'){ const bx = host.querySelector('.cbh'); if(bx) try{ o.__cbh = {k: bx.dataset.cbhk, rows: cbhRead(bx), isNew: !!bx.dataset.cbhnew}; }catch(e){} }
    return o;
  }

  let adminAll = [];   // [{kind, row}]
  /* دسترسی سند به سند: هر نوع سند اجازهٔ خودش را دارد (سطح، سمت چارت، یا فرد — از پنل دسترسی‌ها)؛
     اسناد طراحی برای کسی که «همهٔ رشته‌ها» ندارد فقط رشته‌های سمت خودش. کاربر صفر همه را می‌بیند. */
  function docKindOk(kind){ try{ return can('doc.' + kind); }catch(e){ return true; } }
  function docMine(kind, row){
    if(!row || (kind !== 'statement' && kind !== 'contract' && kind !== 'design')) return false;
    try{
      const me = nameKey(activeUserName() || ''); if(!me) return false;
      const own = [pick(row, AD_OWNER[kind] || ['مسئول']), pick(row, AD.eng)].some(n => n && nameKey(n) === me);
      return own || reviewersOf(row).some(n => nameKey(n) === me);
    }catch(e){ return false; }
  }
  function docRowOk(x){
    if(!x) return false;
    /* نامهٔ درون‌سازمانیِ تیم دیگر دیده نمی‌شود؛ رونوشت همیشه */
    if(x.kind === 'letter' && window.ltrVisible){ const lv = window.ltrVisible(x.row); if(lv === false) return false; if(lv === 'cc') return true; }
    /* صورتجلسه‌ای که در آن حاضر، مسئول یا پیگیر هستم، حتی بی‌دسترسی به کل صورتجلسه‌ها */
    if(x.kind === 'minute' && !docKindOk('minute')){ try{ return !!(window.mnIsMine && window.mnIsMine(x.row, '')); }catch(e){ return false; } }
    /* سندی که خودم مسئول، نویسنده یا بررسی‌کننده‌اش هستم، حتی بی‌دسترسی به کل آن بخش دیده می‌شود؛
       وگرنه کارتش باز نمی‌شد و نه می‌شد برای بررسی فرستاد، نه سهم خود را تأیید یا رد کرد */
    if(!docKindOk(x.kind) && !docMine(x.kind, x.row)) return false;
    { const co = window.coScopeMe ? window.coScopeMe() : ''; if(co && !(window.coRowOk && window.coRowOk(x.kind, x.row, co))) return false; }
    if(x.kind !== 'design') return true;
    try{ if(can('doc.design.all')) return true; }catch(e){ return true; }
    let rl = ''; try{ rl = String(roleOf(activeUserName()) || ''); }catch(e){}
    const D = (typeof dsDiscs === 'function') ? dsDiscs(pick(x.row, AD.dDisc)) : [String(pick(x.row, AD.dDisc) || '')];
    if(!D.length) return true;
    return D.some(d => d && rl.indexOf(d) !== -1) || (/معمار/.test(rl) && D.some(d => /معمار/.test(d))) || (/سازه/.test(rl) && D.some(d => /سازه/.test(d))) || (/مکانیک|تأسیسات مکانیکی/.test(rl) && D.some(d => /مکانیک/.test(d))) || (/برق/.test(rl) && D.some(d => /برق/.test(d)));
  }
  window.docKindOk = docKindOk;
  /* یک پیمایش DOM به‌جای پنج پیمایش در هر تیک (روی اندروید پرهزینه‌ترین تایمر بیکاری بود) */
  uiSync(() => { try{ const OK = {}; ['statement', 'contract', 'letter', 'minute', 'design'].forEach(k => { OK[k] = !!(docKindOk(k) || (k === 'minute' && (adminAll || []).some(x => x.kind === 'minute' && window.mnIsMine && window.mnIsMine(x.row, '')))); });
    const set = (e, ok) => { if(e && ok !== undefined && e.hidden === ok) e.hidden = !ok; };
    Object.keys(OK).forEach(k => set(document.getElementById('secAdm' + k), OK[k]));
    document.querySelectorAll('[data-admcat], .kcap[data-acat]').forEach(e => { const k = e.getAttribute('data-admcat'); if(k != null && OK.hasOwnProperty(k)) set(e, OK[k]); if(e.classList.contains('kcap')){ const c = e.getAttribute('data-acat'); if(c != null && OK.hasOwnProperty(c)) set(e, OK[c]); } }); }catch(e){} }, 2500);
  const pendingAdmin = new Map();   // id → {target, values, del}
  const pendingNewAdmin = [];       // [{kind, item, label}]

  /* خلاصهٔ یک مورد تازه، برای بازبینی پیش از ثبت */
  function pendingNewSummary(x){
    const label = KIND_LABEL[x.kind] || x.kind;
    const pairs = [];
    const add = (k, v) => { if(v != null && String(v).trim()) pairs.push([k, String(v).trim()]); };
    if(x.kind === 'statement'){
      add('نام', x.name); add('شماره', x.number); add('شمارهٔ قرارداد', x.contractNo);
      add('طرف قرارداد', x.party); add('مبلغ', moneyFa(x.amount));
      add('پرداختی', moneyFa(x.paid)); add('تاریخ ابلاغ', x.sentDate && admDate(x.sentDate));
      add('موعد', x.dueDate && admDate(x.dueDate)); add('مسئول', x.owner);
    }else if(x.kind === 'contract'){
      add('عنوان', x.title); add('شماره', x.number); add('طرف قرارداد', x.party);
      add('مبلغ', moneyFa(x.amount)); add('شروع', x.startDate && admDate(x.startDate));
      add('تاریخ ابلاغ', x.sentDate && admDate(x.sentDate)); add('مسئول', x.owner);
    }else if(x.kind === 'minute'){
      add('موضوع', x.subject); add('تاریخ جلسه', x.meetDate && admDate(x.meetDate));
      add('نوع بند', x.category); add('مسئول', x.owner);
      if(x.items && x.items.length) add('بندها', toFa(x.items.length) + ' بند');
    }else if(x.kind === 'design'){
      add('عنوان', x.title); add('شماره', x.number); add('رشته', x.discipline);
      add('ویرایش', x.revision); add('طراح', x.party); add('وضعیت', x.status);
      add('نوع', x.docType); add('از طرف', x.origin);
      add('تاریخ دریافت', x.sentDate && admDate(x.sentDate)); add('مسئول', x.owner);
    }else{
      add('موضوع', x.subject); add('شماره', x.number); add('طرف مقابل', x.party);
      add('تاریخ ابلاغ', x.sentDate && admDate(x.sentDate));
      add('موعد', x.dueDate && admDate(x.dueDate)); add('مسئول', x.owner);
    }
    return '<div class="pv-item new">'
      + '<div class="pv-top"><span class="pv-tag new">تازه</span>'
      +   '<b>' + esc(label) + '</b></div>'
      + '<div class="pv-grid">'
      +   pairs.map(([k,v]) =>
          '<span class="pv-cell"><u>'+esc(k)+'</u><b>'+esc(v)+'</b></span>').join('')
      + '</div></div>';
  }

  /* خلاصهٔ یک ویرایش یا حذف */
  function pendingEditSummary(id, cur){
    const label = KIND_LABEL[cur.target] || cur.target;
    const row = rowMap.get(id, cur.target) || {};
    const title = pick(row,AD.sName) || pick(row,AD.cTitle)
                || pick(row,AD.mSubject) || pick(row,AD.lSubject) || pick(row,AD.dTitle) || '—';
    if(cur.del)
      return '<div class="pv-item del">'
        + '<div class="pv-top"><span class="pv-tag del">حذف</span>'
        +   '<b>' + esc(label) + ' — ' + esc(title) + '</b></div></div>';
    const keys = Object.keys(cur.values || {}).filter(k => String(cur.values[k] || '').trim() !== '');
    return '<div class="pv-item edit">'
      + '<div class="pv-top"><span class="pv-tag edit">ویرایش</span>'
      +   '<b>' + esc(label) + ' — ' + esc(title) + '</b></div>'
      + '<div class="pv-grid">'
      +   keys.map(k =>
          '<span class="pv-cell"><u>'+esc(k)+'</u><b>'+esc(cur.values[k])+'</b></span>').join('')
      + '</div></div>';
  }

  function admPendingBar(){
    /* نوار فقط وقتی می‌آید که واقعاً چیزی برای ثبت باشد.
       قبلاً با باز شدن هر فرم هم ظاهر می‌شد و سه دکمه‌اش روی صف خالی
       کاری نمی‌کردند — همان حالتی که «می‌آید و می‌رود» به نظر می‌رسید. */
    const n = pendingAdmin.size + pendingNewAdmin.length;
    if(!n) return '';
    const parts = [];
    if(pendingNewAdmin.length) parts.push(toFa(pendingNewAdmin.length) + ' مورد تازه');
    if(pendingAdmin.size) parts.push(toFa(pendingAdmin.size) + ' ویرایش/حذف');
    return '<div class="pending-bar">'
      + '<div class="pb-line">'
      +   '<span class="pb-txt">ثبت‌نشده: <b>' + parts.join(' و ') + '</b></span>'
      +   '<button type="button" class="dock-btn ghost" id="admReview">'
      +     '<span class="db-ic">'
      +       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" '
      +       'stroke-linecap="round" stroke-linejoin="round">'
      +       '<path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6z"/>'
      +       '<circle cx="12" cy="12" r="2.6"/></svg></span>'
      +     '<span class="db-tx">بازبینی</span></button>'
      +   '<button type="button" class="dock-btn ghost" id="admCancelAll">'
      +     '<span class="db-ic">'
      +       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" '
      +       'stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></span>'
      +     '<span class="db-tx">انصراف</span></button>'
      +   '<button type="button" class="dock-btn send" id="admSaveAll">'
      +     '<span class="db-ic">'
      +       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" '
      +       'stroke-linecap="round" stroke-linejoin="round">'
      +       '<path d="M21 3L10.5 13.5"/><path d="M21 3l-6.8 18-3.7-7.5L3 9.8z"/></svg></span>'
      +     '<span class="db-tx">ثبت تغییرات</span></button>'
      + '</div>'
      + '<div class="pv-box" id="admReviewBox" hidden>'
      +   pendingNewAdmin.map(pendingNewSummary).join('')
      +   Array.from(pendingAdmin.entries())
            .map(([id, cur]) => pendingEditSummary(id, cur)).join('')
      + '</div></div>';
  }
  function refreshAdmPending(){
    const bar = document.getElementById('admPendingBar');
    if(bar) bar.innerHTML = admPendingBar();
  }
  /* true = موارد تازهٔ صف روی سرور نشستند؛ با false فرم ثبت خالی نمی‌شود تا نوشتهٔ کاربر گم نشود */
  async function commitAdmin(){
    const items = Array.from(pendingAdmin.entries());
    if(!items.length && !pendingNewAdmin.length) return true;
    const btn = document.getElementById('admSaveAll');
    if(btn){
      btn.disabled = true;
      const tx = btn.querySelector('.db-tx');
      if(tx) tx.textContent = 'در حال ثبت...'; else btn.textContent = 'در حال ثبت...';
    }
    // نوار بلافاصله بسته می‌شود تا منتظر پایان ارسال نماند
    const bar0 = document.getElementById('admPendingBar');
    if(bar0) bar0.innerHTML = '';
    let failed = 0, failedNew = 0;

    // موارد تازه
    const newDocs = [];
    for(const rec of pendingNewAdmin.slice()){
      const key = {statement:'statements', contract:'contracts', minute:'minutes', letter:'letters', design:'designs'}[rec.kind];
      const payload = {
        type:'admin',
        /* تاریخ ثبت سند تازه همیشه امروز است */
        date: todayShamsi(),
        project: document.getElementById('projectName').value.trim(),
        engineer: rec.owner || admUserName()
      };
      payload[key] = [rec.item];
      if(rec.learn && rec.learn.length) payload.listPairs = rec.learn;
      const r = await post(payload);
      if(r.state === 'failed'){ failed++; failedNew++; if(r.detail) lastServerError = r.detail; }
      else if(r.created && r.created.length){
        newDocs.push(r.created[0]);
        try{ if(rec.dt) await dtSave(dtKey(r.created[0].kind || rec.kind, r.created[0].id), rec.dt); }catch(e){}
        try{ if(rec.kind === 'letter' && rec.item && rec.item.__lmeta) await window.ltrMetaSave(r.created[0].id, rec.item.__lmeta, null); }catch(e){}
        try{ if(rec.item && rec.item.__dloc) await window.docLocSave(rec.kind, r.created[0].id, rec.item.__dloc); }catch(e){}
        try{ if(rec.item && rec.item.__cend && rec.item.__cend.no) await window.cendSaveFrom(window.cendKeyOfNo(rec.item.__cend.no), rec.item.__cend); }catch(e){}
        try{ if(rec.item && rec.item.__cbh && rec.item.__cbh.rows.length) await window.cbhSaveKey(window.cendKeyOfNo(rec.item.__cbh.no) || ('#' + r.created[0].id), rec.item.__cbh.rows); }catch(e){}
        try{ await admNewMilestones(r.created[0], rec.item); }catch(e){}
        try{ const k0 = r.created[0].kind || rec.kind; if(rec.item && k0 !== 'minute' && ['statement','contract','letter','design'].indexOf(k0) !== -1) await admOwnerNotify(k0, r.created[0].id, rec.item.owner, admItemTitle(k0, rec.item)); }catch(e){}
        try{ if(rec.item && rec.item.items) await mnNotifyFollowers(r.created.filter(c => c.kind === 'minute'), rec.item); }catch(e){}
      }
    }
    pendingNewAdmin.length = 0;
    for(const [id, ch] of items){
      const ok = ch.del
        ? await sendAction({action:'delete', id, target: ch.target})
        : await sendAction({action:'update', id, target: ch.target, values: ch.values});
      if(!ok) failed++;
      else if(!ch.del){ try{ window.__admMarkEdited && window.__admMarkEdited(ch.target, id); }catch(e){} }
    }
    pendingAdmin.clear();
    if(failedNew && failedNew === failed) showDialog('err','ثبت نشد',
      (lastServerError || 'اتصال را بررسی کنید.') + ' — نوشته‌های شما در فرم مانده است؛ دوباره «ثبت» را بزنید.');
    else if(failed) showDialog('err','ثبت ناقص',
      (lastServerError || 'بعضی تغییرات ثبت نشد') + ' — ' + toFa(failed) + ' مورد ناموفق بود.');
    else if(!newDocs.length) showDialog('ok','ثبت شد','همهٔ تغییرات دفتر فنی با موفقیت ثبت شدند.');
    lastServerError = '';
    /* مدرک تازه: بعد از ثبت، همان مورد در دفتر فنی باز می‌شود */
    if(newDocs.length && !failed){
      const nd = newDocs[newDocs.length - 1];
      try{ const K = {statement: 'صورت‌وضعیت', contract: 'قرارداد', letter: 'نامه', minute: 'صورتجلسه', design: 'مدرک فنی'}, lb = K[nd.kind] || 'سند';
        let tt = ''; try{ tt = admItemTitle(nd.kind, nd) || ''; }catch(e){}
        shrToast(newDocs.length > 1 ? toFa(newDocs.length) + ' سند در دفتر فنی ثبت شد.' : (tt ? '«' + String(tt).slice(0, 70) + '» در دفتر فنی نشست.' : 'در دفتر فنی نشست و باز می‌شود.'), {title: newDocs.length > 1 ? 'اسناد ثبت شد' : lb + ' ثبت شد', kind: 'ok'}); }catch(e){}
      setTimeout(async () => {
        try{ await loadAdmin(); }catch(e){}
        try{ window.__admMarkEdited && window.__admMarkEdited(nd.kind, nd.id); }catch(e){}
        try{ await gotoAdminItem(nd.kind, nd.id); }catch(e){}
      }, 400);
    }else if(!failedNew) setTimeout(loadAdmin, 600);
    return !failedNew;
  }
  let adminLoaded = false;
  const admUserName = () => document.getElementById('admOwner').value.trim();


  // ثبت مورد اداری تازه (چه از جعبهٔ افزودن، چه از فرم خالی داخل فهرست)
  /* ====== هشدار ثبت تکراری قرارداد و نامه ======
     قرارداد: همان شماره (و همان شمارهٔ الحاقیه)؛ اگر شماره ندارد، همان عنوان با همان طرف.
     نامه: همان شماره (و اگر هر دو جهت دارند، همان جهت)؛ اگر شماره ندارد، همان موضوع، همان طرف و همان تاریخ.
     هم ردیف‌های ثبت‌شده و هم موارد در صف ثبت سنجیده می‌شوند. فقط هشدار است؛ کاربر می‌تواند باز هم ثبت کند. */
  const dupK = v => toEn(String(v == null ? '' : v)).toLowerCase().replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[\s\-_\/\\.,،:ـ()«»"'#]+/g, '');
  const dupAdd = v => +(toEn(String(v || '')).match(/\d+/) || [0])[0] || (String(v || '').trim() ? 1 : 0);
  function admDupFind(kind, it){
    if(kind !== 'contract' && kind !== 'letter') return [];
    const rows = [];
    try{ (adminAll || []).forEach(a => { if(a.kind === kind && a.row) rows.push({r: a.row}); }); }catch(e){}
    try{ (pendingNewAdmin || []).forEach(x => { if(x.kind === kind && x.item && x.item !== it) rows.push({q: x.item}); }); }catch(e){}
    const same = (a, b) => { const x = String(a || '').trim(), y = String(b || '').trim(); if(!x || !y) return false; try{ return sameEntity(x, y); }catch(e){ return dupK(x) === dupK(y); } };
    const out = [];
    if(kind === 'contract'){
      const no = dupK(it.number), ad = dupAdd(it.addendum), ti = dupK(it.title);
      rows.forEach(o => { const g = o.r ? {no: pick(o.r, AD.cNo), ad: pick(o.r, AD.cAdd), ti: pick(o.r, AD.cTitle), pa: pick(o.r, AD.cParty), d: pick(o.r, AD.cStart) || pick(o.r, AD.cDate)} : {no: o.q.number, ad: o.q.addendum, ti: o.q.title, pa: o.q.party, d: o.q.startDate || o.q.sentDate, q: 1};
        if(no ? (dupK(g.no) === no && dupAdd(g.ad) === ad) : (ti && dupK(g.ti) === ti && same(g.pa, it.party) && !dupAdd(g.ad) === !ad)) out.push(g); });
    }else{
      const no = dupK(it.number), su = dupK(it.subject), dt = dupK(normDate(it.sentDate) || it.sentDate), dir = String(it.direction || '').trim();
      rows.forEach(o => { const g = o.r ? {no: pick(o.r, AD.lNo), ti: pick(o.r, AD.lSubject), pa: pick(o.r, AD.lParty), d: pick(o.r, AD.lDate), dir: pick(o.r, ['جهت نامه'])} : {no: o.q.number, ti: o.q.subject, pa: o.q.party, d: o.q.sentDate, dir: o.q.direction, q: 1};
        const gd = String(g.dir || '').trim();
        if(no ? (dupK(g.no) === no && (!dir || !gd || gd === dir)) : (su && dupK(g.ti) === su && same(g.pa, it.party) && dt && dupK(normDate(g.d) || g.d) === dt)) out.push(g); });
    }
    return out;
  }
  async function admDupAsk(kind, it){
    const L = admDupFind(kind, it); if(!L.length) return true;
    const one = KIND_ONE(kind), g = L[0];
    const desc = [g.no ? 'شمارهٔ ' + toFa(g.no) + (kind === 'contract' && dupAdd(g.ad) ? ' · الحاقیهٔ ' + toFa(dupAdd(g.ad)) : '') : '', g.ti ? '«' + g.ti + '»' : '', g.pa ? 'طرف: ' + g.pa : '', g.d ? 'تاریخ ' + toFa(g.d) : ''].filter(Boolean).join(' · ');
    return await askConfirm(one + ' تکراری؟',
      (L.length > 1 ? toFa(L.length) + ' ' + one + ' مشابه' : 'یک ' + one + ' با همین ' + (String(it.number || '').trim() ? 'شماره' : kind === 'contract' ? 'عنوان و طرف' : 'موضوع، طرف و تاریخ')) + (g.q ? ' در صف ثبت' : '') + ' از قبل هست:\n' + desc + '\n\nباز هم ثبت شود؟',
      'باز هم ثبت کن');
  }
  window.admDupAsk = admDupAsk;
  async function saveNewAdmin(host, saveBtn){
    if(host.__saving) return;
    const kind = host.dataset.newKind;
    const next = host.dataset.afnext === '1'; delete host.dataset.afnext;
    if(window.afReqCheck && !window.afReqCheck(host)) return;
    const v = admValues(kind, host);
    
    const item = {};
    if(kind === 'statement'){
      Object.assign(item, {contractName:v['نام قرارداد'], party:v['طرف قرارداد'], contractNo:v['شماره قرارداد'],
        number:v['شماره صورت وضعیت'], amount:v['مبلغ صورت وضعیت'], paid:v['مبلغ پرداختی'],
        sentDate:v['تاریخ ارسال'], dueDate:v['موعد اتمام'], notify:v['نوع ابلاغ'], note:v['توضیحات'], owner:v['مسئول'],
        link:v['لینک'], review:v['وضعیت رسیدگی'], stType:v['نوع صورت وضعیت'], revision:v['ویرایش صورت وضعیت']});
    }else if(kind === 'contract'){
      Object.assign(item, {title:v['عنوان قرارداد'], number:v['شماره قرارداد'], party:v['طرف قرارداد'],
        subject:v['موضوع قرارداد'], amount:v['مبلغ قرارداد'], paid:v['مبلغ پرداختی'],
        startDate:v['تاریخ شروع قرارداد'], addendum:v['شماره الحاقیه'], endDate:v['تاریخ اتمام قرارداد'],
        sentDate:v['تاریخ ارسال'], dueDate:v['موعد اتمام'], notify:v['وضعیت ابلاغ'], owner:v['مسئول'], link:v['لینک'],
        review:v['وضعیت رسیدگی']});
    }else if(kind === 'minute'){
      Object.assign(item, {subject:v['موضوع صورتجلسه'], meetDate:v['تاریخ صورتجلسه'],
        category:v['نوع بند'] || 'اداری',
        owner:v['مسئول'], actionDate:v['تاریخ اقدام'],
        items: v.__bands || (v['شرح بند'] ? [{text:v['شرح بند'], owner:v['مسئول'], follower:v['مسئول پیگیری'],
          actionDate:v['تاریخ اقدام']}] : []), link:v['لینک']});
      /* صورتجلسهٔ بی‌بند هم یک سطر می‌گیرد تا بعد از ثبت در فهرست بماند */
      if(!item.items.length && String(item.subject || '').trim()) item.items = [{text: '', owner: '', follower: '', actionDate: ''}];
      if(v.__att) try{ mnAttSave(item.subject, item.meetDate, v.__att); }catch(e){}
    }else if(kind === 'design'){
      Object.assign(item, {title:v['عنوان مدرک'], number:v['شماره مدرک'], discipline:v['رشته'],
        revision:v['ویرایش'], party:v['طراح'], sentDate:v['تاریخ ارسال'], status:v['وضعیت مدرک'],
        notify:v['وضعیت ابلاغ'], dueDate:v['موعد اتمام'], owner:v['مسئول'], link:v['لینک'], note:v['توضیحات'],
        docType:v['نوع سند'], origin:v['مبدأ'], floor:v['طبقه'], zone:v['محل کارکرد'], side: v.__dsSide0 || '', at: v.__dsAt0 || ''});
    }else{
      Object.assign(item, {direction:v['جهت نامه'] || '', subject:v['موضوع نامه'], number:v['شماره نامه'], party:v['طرف مقابل'],
        sentDate:v['تاریخ ارسال'], dueDate:v['موعد اتمام'], notify:v['وضعیت ابلاغ'], owner:v['مسئول'], link:v['لینک']});
      if(v.__lmeta) item.__lmeta = v.__lmeta;
    }
    /* ثبت تازه در مرحله‌ای جلوتر از «در حال تنظیم»: تاریخ همان مرحله (تاریخ ابلاغ، وگرنه امروز) و یک سطر تاریخچه، تا نمودار گردش از همان روز اول درست باشد */
    if((kind === 'statement' || kind === 'contract') && item.review && item.review !== RV_DRAFT){
      if(window.rvJumpOk && !window.rvJumpOk(RV_DRAFT, item.review)){
        showDialog('warn', 'ثبت در این مرحله مجاز نیست', 'سند تازه از «در حال تنظیم» شروع می‌شود. ثبت مستقیم در مرحلهٔ «' + item.review + '» فقط با اجازهٔ «ویرایش مسیر گردش اسناد» (مسئول دفتر فنی) ممکن است.');
        return;
      }
      try{
        const base = {'وضعیت رسیدگی': RV_DRAFT};
        if(kind === 'statement'){ base['مبلغ صورت وضعیت'] = item.amount || ''; base['مبلغ پرداختی'] = item.paid || ''; }
        if(v['rvWho']) base['rvWho'] = v['rvWho'];
        const st = Object.assign({}, reviewStamp(kind, base, item.review, normDate(item.sentDate || '') || ''), stageSideValues(kind, base, item.review));
        delete st['نوع ابلاغ']; delete st['وضعیت ابلاغ'];
        /* مسئولین بررسی داخلی انتخاب‌شده در همان ثبت ذخیره می‌شوند؛ اگر مرحله از بررسی داخلی گذشته، بررسی‌شان انجام‌شده حساب می‌شود */
        if(v['rvWho']) st['rvWho'] = v['rvWho']; else delete st['rvDone'];
        /* ثبت مستقیم «پرداخت شده»: پرداخت با تاریخ در فهرست پرداخت‌ها هم ثبت می‌شود */
        if(kind === 'statement' && item.review === RV_PAID){
          const amt = moneyNum(st['مبلغ پرداختی'] || item.paid || '') || 0;
          if(amt > 0){ const lg = Array.isArray(st['rvStageLog']) ? st['rvStageLog'] : [];
            st['rvStageLog'] = lg.concat([{type: 'pay', amount: amt, date: st['تاریخ پرداخت'] || todayShamsi(), by: activeUserName(), final: true}]);
            st['مبلغ پرداختی'] = String(amt); }
        }
        item.__stage = st;
      }catch(e){}
    }
    if(v.__cend && kind === 'contract') item.__cend = Object.assign({no: v['شماره قرارداد']}, v.__cend);
    if(v.__cbh && kind === 'contract' && v.__cbh.rows && v.__cbh.rows.length) item.__cbh = Object.assign({no: v['شماره قرارداد']}, v.__cbh);
    if(v.__dloc != null && (kind === 'statement' || kind === 'contract')){ item.__dloc = v.__dloc;
    }
    delete v.__bands; delete v.__att; delete v.__dsSide0; delete v.__dsAt0; delete v.__lmeta; delete v.__dloc; delete v.__cend; delete v.__cbh;
    if(!document.getElementById('admOwner').value.trim()){
      showDialog('warn','تهیه‌کننده انتخاب نشده','اول تهیه‌کنندهٔ گزارش را در همین تب انتخاب کنید.');
      return;
    }
    const filled = Object.keys(item).some(k => k !== 'items' && String(item[k] || '').trim() !== '')
      || (item.items && item.items.length);
    if(!filled){ showDialog('warn','فرم خالی است','اول فیلدهای این مورد را پر کنید.'); return; }
    /* قرارداد یا نامهٔ تکراری */
    host.__saving = true;   // کلیک دوباره تا پایان همین ثبت، سند تکراری نسازد
    let go = false; try{ go = await admDupAsk(kind, item); }catch(e){ console.error(e); go = true; }
    if(!go){ host.__saving = false; return; }

    // مقادیر تازه برای فراخوانی بعدی ذخیره می‌شوند
    const learn = [];
    const addPair = (kindName, val) => { if(val) learn.push([kindName, String(val).trim()]); };
    if(kind === 'statement'){
      addPair('طرف قرارداد', item.party); addPair('موضوع قرارداد', item.contractName);
      addPair('شماره قرارداد', item.contractNo); addPair('تهیه‌کننده', item.owner);
    }else if(kind === 'contract'){
      addPair('طرف قرارداد', item.party); addPair('موضوع قرارداد', item.title);
      addPair('شماره قرارداد', item.number); addPair('تهیه‌کننده', item.owner);
    }else if(kind === 'letter'){
      addPair('طرف قرارداد', item.party); addPair('موضوع نامه', item.subject);
      addPair('تهیه‌کننده', item.owner);
    }else if(kind === 'design'){
      addPair('تهیه‌کننده', item.owner);
    }else if(kind === 'minute'){
      addPair('موضوع صورتجلسه', item.subject);
      (item.items || []).forEach(b => addPair('تهیه‌کننده', b.owner));
    }
    item.__learn = learn;

    // فهرست‌های محلی هم بلافاصله به‌روز می‌شوند
    learn.forEach(([kindName, val]) => {
      const map = {'طرف قرارداد':'contractPartyList', 'موضوع قرارداد':'contractSubjectList',
                   'شماره قرارداد':'contractNoList', 'تهیه‌کننده':'engineerList'};
      const dlId = map[kindName];
      if(!dlId) return;
      const dl = document.getElementById(dlId);
      if(!dl || Array.from(dl.options).some(o => o.value === val)) return;
      const o = document.createElement('option');
      o.value = val;
      dl.appendChild(o);
    });

    /* همین حالا ثبت می‌شود. تا سرور تأیید نکند نه «ثبت شد» گفته می‌شود و نه فرم و پیش‌نویس خالی می‌شوند */
    const dtB = host.querySelector('.dt');
    pendingNewAdmin.push({kind, item, owner: admUserName(), learn, dt: dtB ? dtRead(dtB) : null});
    host.classList.add('busy');
    let okN = false;
    try{ okN = await commitAdmin(); }
    catch(e){ console.error(e); pendingNewAdmin.length = 0; showDialog('err', 'ثبت نشد', friendlyErr(e)); }
    finally{ host.__saving = false; host.classList.remove('busy'); }
    if(!okN) return;

    // فرم ثابت هر دسته خالی می‌شود، فرم‌های موقت حذف
    try{ window.afDraftClear && window.afDraftClear(kind); }catch(e){}
    if(host.dataset.persist === '1'){
      /* «ثبت و بعدی» — فرم باز می‌ماند و فیلدهای مشترک (قرارداد، طرف، مسئول…) برای مورد بعدی می‌مانند */
      const keep = next && window.afKeepRead ? window.afKeepRead(host, kind) : null;
      host.innerHTML = newFormHead(kind)
        + '<div class="nf-body">'
        +   admEditHtml(kind, {}, 'new') + addMoreBtn(kind)
        + '</div>';
      if(next){
        try{ window.afKeepApply(host, keep); }catch(e){}
        try{ shrToast(KIND_ONE(kind) + ' ثبت شد ✓ — مورد بعدی را وارد کنید'); }catch(e){}
      }else{
        /* پنل کناری: بعد از ثبت بسته می‌شود و پیام کوتاه می‌آید؛ «+ ثبت … تازه» دوباره بازش می‌کند */
        host.classList.remove('open');
        try{ shrToast(KIND_ONE(kind) + ' ثبت شد ✓'); }catch(e){}
      }
    }else{
      host.remove();
    }
    const nb = document.getElementById('admNewBox');
    if(nb) nb.innerHTML = '';
  }

  /* ثبت پرداخت صورت وضعیت از دکمهٔ کارت: مستقیم همان پنجرهٔ «ثبت پرداخت» (مبلغ، تاریخ واریز، تسویه) باز می‌شود.
     sendAction با رفتن به «پرداخت شده» خودش پنجره را می‌پرسد و قسط را با تاریخ واقعی ثبت می‌کند. */
  let markPaidBusy = false;
  async function markPaid(id){
    if(markPaidBusy) return;
    const r = rowMap.get(id, 'statement') || admRowById(id, 'statement');
    if(!r) return;
    markPaidBusy = true;
    try{
      let okP = false;
      try{ okP = await sendAction({action:'update', target:'statement', id: id, values: {'وضعیت پرداخت': RV_PAID}}); }
      catch(er){ console.error(er); lastServerError = (typeof friendlyErr === 'function' ? friendlyErr(er) : '') || String(er && er.message || er); }
      if(!okP){
        if(lastServerError && lastServerError !== PY_CANCEL) showDialog('err','ثبت نشد', lastServerError);
        lastServerError = '';
        return;
      }
      if(typeof clearNetCache === 'function') clearNetCache();
      msg('ok','پرداخت ثبت شد.');
      setTimeout(loadAdmin, 350);
    }finally{ markPaidBusy = false; }
  }

  /* چرخ ماوس روی ردیف‌های کپسول، افقی اسکرول می‌کند. بدون این، روی
     دسکتاپ تنها راه، کشیدن نوار اسکرول باریک بود. فقط وقتی دخالت
     می‌کند که ردیف واقعاً جای اسکرول داشته باشد، وگرنه اسکرول عمودی
     صفحه را نمی‌گیرد. */
  document.addEventListener('wheel', e => {
    const row = e.target.closest(
      '#adminView .tag-row, #adminView .adm-tags .chip-set, '
      + '#panelView .tag-row, #panelView .adm-tags .chip-set');
    if(!row) return;
    if(row.scrollWidth <= row.clientWidth + 1) return;
    const dy = e.deltaY, dx = e.deltaX;
    if(Math.abs(dx) > Math.abs(dy)) return;   // خودِ کاربر افقی می‌چرخاند
    const atStart = row.scrollLeft >= -1 && row.scrollLeft <= 1;
    const max = row.scrollWidth - row.clientWidth;
    const atEnd = Math.abs(row.scrollLeft) >= max - 1;
    // در دو سر ردیف، اسکرول را به صفحه پس می‌دهیم
    if((dy < 0 && atStart) || (dy > 0 && atEnd)) return;
    e.preventDefault();
    row.scrollLeft += dy;
  }, {passive:false});

  function wireAdminNew(container){
    container.addEventListener('click', async e => {
      if(await wireFastEdit(e)) return;
      // باز و بستهٔ فرم ثبت مورد تازه
      const nfBtn = e.target.closest('.nf-toggle');
      if(nfBtn && !nfBtn.closest('.gen-box') && !nfBtn.closest('.chore-box')){
        const card = nfBtn.closest('.nf');
        /* بستن پنجرهٔ ویرایش = انصراف (ردیف به حالت قبل برمی‌گردد) */
        if(card && card.classList.contains('adm-edit')){
          if(e.isTrusted && !e.target.closest('.nf-ar, [data-nfx]')) return;
          const cx = card.querySelector('button[data-cancel]');
          if(cx) cx.click(); else { card.classList.remove('open'); try{ loadAdmin(); }catch(er){} }
          return;
        }
        /* پنجرهٔ باز ثبت فقط با × (یا انصراف/Esc که برنامه‌ای می‌زنند) بسته می‌شود */
        if(card && card.classList.contains('open') && e.isTrusted && !e.target.closest('.nf-ar, [data-nfx]')) return;
        if(card){
          const open = card.classList.toggle('open');
          const ar = nfBtn.querySelector('.nf-ar');
          if(ar) ar.textContent = open ? '▴' : '▾';
          refreshAdmPending();
          if(open && card.dataset.persist !== '1') card.scrollIntoView({block:'nearest', behavior:'smooth'});
        }
        return;
      }
      const bandBtn = e.target.closest('button.a-addband');
      if(bandBtn){
        const wrap = bandBtn.previousElementSibling;
        if(wrap){
          const tmp = document.createElement('div');
          tmp.innerHTML = bandBlock();
          wrap.appendChild(tmp.firstElementChild);
        }
        return;
      }
      const bandRm = e.target.closest('button.a-bandrm');
      if(bandRm){
        const blk = bandRm.closest('.band-block');
        if(blk) blk.remove();
        return;
      }
      const addBtn = e.target.closest('button[data-addkind]');
      if(addBtn){
        const k = addBtn.dataset.addkind;
        const box = document.createElement('div');
        box.className = 'rv adm-k adm-' + k + ' extra-form';
        box.dataset.newKind = k;
        box.innerHTML = '<div class="tag-row" style="margin-bottom:10px;">'
          + '<span class="kind-tag">' + (KIND_ICON[k] || '') + esc(KIND_LABEL[k]) + '</span>'
          + '<span class="no-tag"><b>تازه</b></span></div>'
          + admEditHtml(k, {}, 'new') + addMoreBtn(k);
        // کارت تازه بعد از همان کارتی که دکمه‌اش زده شد می‌نشیند
        const holder = addBtn.closest('.extra-form') || addBtn.closest('.nf');
        if(holder) holder.after(box); else addBtn.before(box);
        refreshAdmPending();
        box.scrollIntoView({block:'nearest'});
        return;
      }
      const payBtn = e.target.closest('button[data-pay]');
      if(payBtn){
        markPaid(payBtn.dataset.pay);
        return;
      }
      const host = e.target.closest('[data-new-kind]');
      if(!host) return;
      const cancel = e.target.closest('button[data-cancel]');
      if(cancel){
        if(host.dataset.persist === '1'){
          host.classList.remove('open');
          host.innerHTML = newFormHead(host.dataset.newKind)
            + '<div class="nf-body">' + admEditHtml(host.dataset.newKind, {}, 'new')
              + addMoreBtn(host.dataset.newKind) + '</div>';
        }
        else if(container.id === 'admNewBox') container.innerHTML = '';
        else host.remove();
        return;
      }
      const save = e.target.closest('button[data-save]');
      if(save) saveNewAdmin(host, save);
    });
  }
  wireAdminNew(document.getElementById('admNewBox'));
  wireAdminNew(document.getElementById('adminView'));
  /* کارت دفتر فنی بیرون از خود دفتر فنی (کارت‌های فعالیت، پرونده‌ها): مرحله، مسئولین بررسی و منوهای سریع همان رفتار را دارند */
  document.addEventListener('click', async e => {
    if(!e.target.closest || e.target.closest('#adminView, #admNewBox')) return;
    if(!e.target.closest('.adm-host, .rv.adm-k')) return;
    try{ await wireFastEdit(e); }catch(er){ console.warn(er); }
  });
  /* دکمهٔ «پرداخت» روی کارت‌هایی که بیرون از دفتر فنی دیده می‌شوند (کارت‌های فعالیت، پرونده‌ها) */
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('button[data-pay]');
    if(!b || b.closest('#adminView, #admNewBox')) return;
    e.preventDefault();
    markPaid(b.dataset.pay);
  });
  /* ====== فرم سند تازه در پنل کناری ======
     فرم ثبت (صورت وضعیت، قرارداد، نامه، صورتجلسه، سند طراحی) سر جای خودش در صفحه می‌ماند (رویدادها
     همان‌جا وصل‌اند) ولی با باز شدن، پنل کناری تمام‌قد می‌شود (گوشی: برگهٔ پایین) با پس‌زمینهٔ تیره؛
     سرتیتر و دکمه‌های ثبت/انصراف همیشه دیده می‌شوند. بستن با ×، Esc یا زدن بیرون؛ نوشته‌ها می‌مانند. */
  (function(){
    const av = document.getElementById('adminView'); if(!av) return;
    let back = null, raf = 0;
    const openForm = () => av.querySelector('.nf[data-persist="1"].open');
    const sync = () => { raf = 0; const f = openForm(), on = !!(f && f.getClientRects().length);
      document.documentElement.classList.toggle('nf-dr', on);
      if(on && !back){ back = document.createElement('div'); back.className = 'nf-back'; document.body.appendChild(back);
        /* زدن بیرون پنجره دیگر آن را نمی‌بندد (فرم نیمه‌کاره با یک کلیک اشتباه بسته می‌شد)؛ فقط × ، «انصراف» یا Esc */
        back.addEventListener('click', () => { const g = openForm(); if(!g) return; g.classList.remove('nf-nudge'); void g.offsetWidth; g.classList.add('nf-nudge'); try{ shrToast('برای بستن، × یا «انصراف» را بزنید'); }catch(e){} }); }
      if(back) back.hidden = !on;
      if(on && !f.__drIn){ f.__drIn = 1; try{ f.scrollTop = 0; }catch(e){} }
      av.querySelectorAll('.nf[data-persist="1"]:not(.open)').forEach(x => { x.__drIn = 0; }); };
    try{ new MutationObserver(() => { if(!raf) raf = requestAnimationFrame(sync); }).observe(av, {subtree:true, attributes:true, attributeFilter:['class']}); }catch(e){}
    document.addEventListener('keydown', e => { if(e.key !== 'Escape' || !document.documentElement.classList.contains('nf-dr')) return;
      if(document.querySelector('.combo-pop:not([hidden]), .dp-pop:not([hidden]), .modal-bg:not([hidden])')) return;
      const g = openForm(); const tg = g && g.querySelector(':scope > .nf-toggle'); if(tg){ e.preventDefault(); tg.click(); } });
    window.addEventListener('hashchange', sync); document.addEventListener('click', () => { if(!raf) raf = requestAnimationFrame(sync); });
  })();

  // فرم‌های خالی بلافاصله نشان داده می‌شوند تا کاربر معطل دریافت داده نماند
  const ADM_ORDER = ['statement','contract','minute','letter','design'];

  function newFormHead(k){
    return '<button type="button" class="nf-toggle">'
      + '<span class="nf-plus">+</span>'
      + '<b>ثبت ' + KIND_ONE(k) + ' تازه</b>'
      + '<span class="nf-hint">برای وارد کردن اطلاعات باز کنید</span>'
      + '<span class="nf-ar">▾</span></button>';
  }
  const addMoreBtn = k =>
    '<button type="button" class="add ghost add-more" data-addkind="'+k+'">'
    + '+ افزودن ' + esc(KIND_ONE(k)) + ' دیگر</button>';

  function admNewFormHtml(k){
    /* بدون اجازهٔ «ثبت مورد اداری تازه»، فرم خالی هم نمی‌آید */
    if(!can('write.adm')) return '';
    /* تیم بیرونی فقط نوع‌هایی که قاعدهٔ «می‌تواند ثبت کند» اجازه می‌دهد */
    if(window.docNewOk && !window.docNewOk(k)) return '';
    return '<div class="rv adm-k adm-'+k+' nf" data-new-kind="'+k+'" data-persist="1">'
      + newFormHead(k)
      + '<div class="nf-body">' + admEditHtml(k, {}, 'new') + addMoreBtn(k) + '</div></div>';
  }

  // فرم‌های خالی بلافاصله می‌آیند؛ موارد ثبت‌شده بعداً زیر همان دسته اضافه می‌شوند
