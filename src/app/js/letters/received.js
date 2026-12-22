  /* ====== دریافتی‌ها ======
     پیمانکار (یا هر کس) صورت وضعیت، نامه، قرارداد یا فایل را با توضیح می‌فرستد؛ مورد
     در صف بررسی می‌نشیند. بررسی‌کننده همان‌جا اصلاح می‌کند (هر تغییر با نام و تاریخ ثبت
     می‌شود)، و با «تأیید و ثبت» مورد در بخش خودش (صورت وضعیت، نامه، قرارداد) ساخته می‌شود.
     ذخیره در lists: «شناسه¦JSON» */
  const IB_KIND = 'صندوق ورودی';
  const IB_T = {design: 'مدارک و نقشه‌ها', statement: 'صورت وضعیت', letter: 'نامه', contract: 'قرارداد', file: 'فایل و مدرک'};
  /* هدف ارسال (Purpose of Issue) مثل ترانسمیتال‌های استاندارد */
  const IB_POI = ['برای بررسی و اظهارنظر', 'برای تأیید', 'برای اطلاع', 'برای اجرا (IFC)', 'چون‌ساخت (As-built)'];
  const ibDiscOpts = () => { const L = []; try{ window.discCatalog().forEach(([m, sub]) => { L.push(m); sub.forEach(x => L.push(x)); }); }catch(e){} return L; };
  const ibTypeOpts = () => { const L = []; try{ DS_TYPE_G.forEach(([g, A]) => A.forEach(x => L.push(x))); }catch(e){} return L; };
  const IB_ST = {q: ['در صف بررسی', 'run'], ok: ['تأیید و ثبت شد', 'ok'], no: ['رد شد', 'bad'], seen: ['دیده شد', 'ok']};
  const IB_ST_EMP = ['تأیید داخلی · منتظر کارفرما', 'run'];
  const ibStOf = o => (o && o.st === 'ok' && o.t === 'design' && window.dcFinEmp && window.dcFinEmp()) ? IB_ST_EMP : (IB_ST[o && o.st] || IB_ST.q);
  const IB_F = [['ti', 'عنوان / موضوع', 'text'], ['disc', 'رشته', 'sel', ['design'], ibDiscOpts], ['dtype', 'نوع مدرک', 'sel', ['design'], ibTypeOpts], ['party', 'از طرف', 'text'], ['no', 'شماره / کد مدرک', 'text'], ['rev', 'ویرایش (Rev)', 'text', ['design']], ['poi', 'هدف ارسال', 'sel', ['design'], () => IB_POI], ['d', 'تاریخ', 'date'], ['due', 'مهلت پاسخ', 'date', ['design', 'letter']], ['amt', 'مبلغ (ریال)', 'money', ['statement', 'contract']], ['cn', 'نام قرارداد', 'text', ['statement']], ['to', 'گیرنده (اختیاری؛ خالی = صف بررسی دفتر فنی)', 'text'], ['desc', 'توضیحات', 'area']];
  const ib = {list: [], tab: '', open: '', kind: 'letter', busy: false};
  function ibLoad(lists){
    ib.list = [];
    ((lists && lists[IB_KIND]) || []).forEach(v => { const s = String(v), i = s.indexOf('¦'); if(i < 1) return; try{ const o = JSON.parse(s.slice(i + 1)) || {}; o.id = s.slice(0, i); ib.list.push(o); }catch(e){} });
    ib.list.sort((a, b) => String(b.at || '').localeCompare(String(a.at || '')));
    try{ ibBadge(); }catch(e){}
    try{ window.trnCount && window.trnCount(); }catch(e){}
  }
  window.ibLoad = ibLoad;
  /* مکاتبات تازه بی‌نیاز به بارگذاری دوبارهٔ صفحه: با باز شدن مکاتبات، با رسیدن اعلان مکاتبه و هر دو دقیقه از سرور خوانده می‌شود */
  async function ibFresh(){ if(ibFresh.busy || !activeUserName()) return; ibFresh.busy = true;
    try{ const L = await supaFetchRaw('lists?select=value&kind=eq.' + encodeURIComponent(IB_KIND) + '&limit=5000&_=' + Date.now()); if(Array.isArray(L)){ const sig = () => ib.list.map(o => o.id + ':' + o.st + ':' + (o.log || []).length).join('|'), s0 = sig();
        ibLoad({[IB_KIND]: L.map(r => r.value)}); if(sig() !== s0){ try{ if(typeof um !== 'undefined' && um.mode === 'ib') ibRender(); }catch(e){} } } }catch(e){}
    ibFresh.busy = false; }
  window.ibFresh = ibFresh;
  setInterval(() => { if(!document.hidden) ibFresh(); }, 120000);
  document.addEventListener('visibilitychange', () => { if(!document.hidden) ibFresh(); });
  window.ibTrPending = () => { try{ return ibCanR() ? ib.list.filter(o => o.t === 'design' && o.st === 'q') : ib.list.filter(o => o.t === 'design' && o.st === 'q' && ibIn(o)); }catch(e){ return []; } };
  document.addEventListener('click', e => { if(e.target.closest && e.target.closest('[data-ibtrq]')){ e.preventDefault(); try{ ib.tf = 'design'; window.umOpenIb(ibCanR() ? 'q' : 'in', ''); }catch(er){} } });
  const ibCanR = () => { try{ return canAny('inbox.review'); }catch(e){ return false; } };
  window.ibVisible = () => !!activeUserName();
  /* ترنسمیتال‌ها برای بخش اسناد (کنار فرم‌ها): بررسی‌کننده همه را می‌بیند، بقیه ارسالی خودشان و آنچه به آن‌ها رسیده */
  /* صف بررسی هر نوع سند (دریافتی‌های منتظر اقدامِ من) برای بخش‌های اسناد */
  window.ibQueueOf = t => { try{ const R = ibCanR(); return ib.list.filter(o => o && o.t === t && o.st === 'q' && ((R && !o.to) || ibIn(o))); }catch(e){ return []; } };
  window.ibTrAll = () => { try{ const R = ibCanR(); return ib.list.filter(o => o && o.t === 'design' && Array.isArray(o.docs) && (R || ibMine(o) || ibIn(o))); }catch(e){ return []; } };
  window.ibTrSt = o => ibStOf(o);
  window.ibTrWaitMe = o => { try{ return !!o && o.st === 'q' && (ibIn(o) || (ibCanR() && !o.to)); }catch(e){ return false; } };
  window.ibTrOpen = id => { const o = ib.list.find(x => x.id === id); if(!o) return; let R = false; try{ R = ibCanR(); }catch(e){}
    umOpenIb(ibIn(o) ? 'in' : (R && o.st === 'q' && !o.to) ? 'q' : ibMine(o) ? 'mine' : R ? 'arc' : 'in', id); };
  const ibMine = o => nameKey(o.by) === nameKey(activeUserName());
  /* شمار ارسالی‌های من و نتیجه‌های تازه، برای نوار «اسناد من» */
  /* صف کارهای امروز خانه: مکاتبات منتظر من و ارسالی‌های خودم که هنوز در صف بررسی‌اند (ساختاری، نه HTML) */
  window.ibTqRows = () => { try{ const R = ibCanR(), rd = ibReadSet(), now = Date.now();
      /* چند روز در صف: از تاریخ شمسی ثبت (o.d)؛ اگر نبود، از زمان ثبت میلادی */
      const ag = o => { try{ if(o.d){ const d = daysSince(o.d); if(d != null) return Math.max(0, d); } }catch(e){}
        const s0 = String(o.at || ''); if(/^1[34]\d\d[\/-]/.test(toEn(s0))) return 0; const t = Date.parse(s0); return isFinite(t) ? Math.max(0, Math.floor((now - t) / 864e5)) : 0; };
      const mp = o => ({id: o.id, t: o.t === 'design' ? 'ترنسمیتال' + (o.no ? ' ' + toFa(o.no) : '') + (o.ti ? ' — ' + o.ti : '') : (o.ti || o.no || IB_T[o.t] || 'مکاتبه'), k: IB_T[o.t] || 'مکاتبه', by: o.by || '', to: o.to || '', party: o.party || '', d: ag(o)});
      return {inn: ib.list.filter(o => o.st === 'q' && !ibMine(o) && ((R && !o.to) || (ibIn(o) && (o.t === 'design' || !rd.has(o.id))))).map(mp),
              mine: ib.list.filter(o => o.st === 'q' && ibMine(o)).map(mp)}; }catch(e){ return {inn: [], mine: []}; } };
  window.ibMineStat = () => { try{ const M = ib.list.filter(ibMine); return {all: M.length, q: M.filter(o => o.st === 'q').length, news: ibNews().length}; }catch(e){ return {all: 0, q: 0, news: 0}; } };
  /* مورد مستقیم: فرستنده گیرنده را تعیین کرده؛ در صف عمومی بررسی نمی‌آید */
  const ibIn = o => !!o.to && nameKey(o.to) === nameKey(activeUserName());
  /* مکاتبات (غیر نقشه) منتظر من، برای نوار صف بررسی روی خانه */
  window.ibCorPending = () => { try{ return ib.list.filter(o => o.t !== 'design' && o.st === 'q' && ((ibCanR() && !o.to) || (ibIn(o) && !ibReadSet().has(o.id)))); }catch(e){ return []; } };
  document.addEventListener('click', e => { if(e.target.closest && e.target.closest('[data-ibcorq]')){ e.preventDefault(); try{ ib.tf = ''; window.umOpenIb(ibCanR() ? 'q' : 'in', ''); }catch(er){} } });
  window.ibPending = () => (ibCanR() ? ib.list.filter(o => o.st === 'q' && !o.to).length : 0) + ib.list.filter(o => ibIn(o) && o.st === 'q' && !ibReadSet().has(o.id)).length;
  /* نشان روی دکمهٔ بالای صفحه: برای بررسی‌کننده موارد صف، برای فرستنده نتیجه‌های تازه‌ای که هنوز ندیده */
  const IB_SEEN = 'siteLogM.ibSeen.v1';
  const ibSeen = () => { try{ return new Set(JSON.parse(localStorage.getItem(IB_SEEN) || '[]')); }catch(e){ return new Set(); } };
  const ibNews = () => { const S = ibSeen(); return ib.list.filter(o => ibMine(o) && o.st !== 'q' && !S.has(o.id + ':' + o.st)); };
  function ibBadge(){
    const b = document.getElementById('ibCount'); if(!b) return;
    const n = (window.ibPending ? window.ibPending() : 0) + ibNews().length;
    b.hidden = !n; b.textContent = toFa(n > 99 ? 99 : n);
    const bt = document.getElementById('ibBtn'); if(bt) bt.classList.toggle('has-new', !!n);
    const md = document.getElementById('msgIbDot'); if(md) md.hidden = !n;
    try{ umTabsPaint(); }catch(e){}
  }
  function ibMarkSeen(){ try{ const S = ibSeen(); ib.list.filter(o => ibMine(o) && o.st !== 'q').forEach(o => S.add(o.id + ':' + o.st)); localStorage.setItem(IB_SEEN, JSON.stringify(Array.from(S).slice(-400))); }catch(e){} }
  document.addEventListener('click', e => {
    if(!(e.target.closest && e.target.closest('#ibBtn'))) return;
    umOpenIb(ibNews().length && !window.ibPending() ? 'mine' : 'in', '');
  });
  /* حذف مکاتبه/ترانسمیتال فقط برای مدیر؛ سندی که از آن در «اسناد» ثبت شده سر جایش می‌ماند */
  const ibAdm = () => { try{ return can('tab.admin') && !coScopeMe(); }catch(e){ return false; } };
  document.addEventListener('click', async e => { const b = e.target.closest && e.target.closest('[data-ibdel]'); if(!b) return; e.preventDefault(); if(!ibAdm()) return;
    const o = ib.list.find(x => x.id === b.dataset.ibdel); if(!o) return;
    if(!await askConfirm('حذف «' + (o.ti || o.no || 'این مورد') + '»؟', 'از مکاتبات همهٔ کاربران حذف می‌شود و برنمی‌گردد.' + (o.made ? ' سندی که از آن در «اسناد» ثبت شده حذف نمی‌شود.' : ''), 'حذف')) return;
    b.disabled = true;
    try{ await listsDel(IB_KIND, {like: o.id + '¦*'});
      ib.list = ib.list.filter(x => x.id !== o.id);
      for(const x of ib.list.filter(y => y.next === o.id || y.prev === o.id)){ const y = Object.assign({}, x); if(y.next === o.id) delete y.next; if(y.prev === o.id) delete y.prev; await ibSave(y).catch(() => {}); }
      try{ clearNetCache(); }catch(er){} try{ ibBadge(); }catch(er){} ib.open = ''; ibRender(); try{ shrToast('حذف شد'); }catch(er){} }
    catch(err){ b.disabled = false; showDialog('err', 'حذف نشد', friendlyErr(err)); } });
  async function ibSave(o){
    const v = Object.assign({}, o); delete v.id;
    await listsDel(IB_KIND, {like: o.id + '¦*'}).catch(() => {});
    await recPut(IB_KIND, o.id, v, 'merge');
    const k = ib.list.findIndex(x => x.id === o.id); if(k === -1) ib.list.unshift(o); else ib.list[k] = o;
    try{ ibBadge(); }catch(e){}
    try{ clearNetCache(); }catch(e){}
  }
  /* ارسال یک مورد به دریافتی‌ها از بخش‌های دیگر (مثلاً برداشت متره) */
  window.ibSubmit = async o => {
    const me = activeUserName(), now = todayShamsi() + ' ' + new Date().toTimeString().slice(0, 5);
    const n = Object.assign({id: 'ib' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), st: 'q', by: me, at: now, log: [{by: me, at: now, note: 'ارسال شد'}]}, o);
    if(!n.to) delete n.to;
    await ibSave(n);
    if(n.to) ibNotify(n.to, 'دریافتی: ' + (IB_T[n.t] || ''), 'یک مورد تازه برای شما در «دریافتی» رسید.', n.id);
    else ibReviewers().forEach(r => ibNotify(r, 'دریافتی‌ها: ' + (IB_T[n.t] || ''), 'یک مورد تازه برای بررسی در «دریافتی‌ها» رسید.', n.id));
    ntCc('notif.ib', 'رونوشت: ' + (IB_T[n.t] || 'مکاتبه'), (n.party || n.by || '') + ' — ' + (IB_T[n.t] || 'مکاتبه') + ' تازه ارسال کرد.', n.to ? [n.to] : ibReviewers());
    return n;
  };
  const ibMoney = v => { const n = parseFloat(toEn(String(v || '')).replace(/[,٬\s]/g, '')); return isFinite(n) && n > 0 ? n : 0; };
  const ibVal = (o, k) => k === 'poi' ? window.poiFull(o.poi) : k === 'no' ? noFa(String(o.no || '')) : k === 'amt' ? (ibMoney(o.amt) ? toFa(ibMoney(o.amt).toLocaleString('en-US')) + ' ریال' : '') : k === 'd' ? toFa(o.d || '') : String(o[k] || '');
  function ibFieldsHtml(o, ed, only){
    return IB_F.filter(f => (!only || only.indexOf(f[0]) !== -1) && (!f[3] || f[3].indexOf(o.t) !== -1) && !(o.docs && ['disc', 'dtype', 'rev'].indexOf(f[0]) !== -1)).map(([k, lb, ty, kk, opts]) => {
      if(ty === 'sel'){ const v0 = String(o[k] || (k === 'poi' ? IB_POI[0] : ''));
        if(!ed) return v0 ? '<div class="ib-kv"><span>' + lb + '</span><b>' + esc(k === 'poi' ? window.poiFull(v0) : v0) + '</b></div>' : '';
        const L = (opts ? opts() : []).slice(); if(v0 && L.indexOf(v0) === -1) L.unshift(v0);
        return '<label class="te-f"><u>' + lb + (o.t === 'design' && k === 'disc' ? ' <i class="ib-req">*</i>' : '') + '</u><select data-ibk="' + k + '"><option value="">—</option>' + L.map(x => '<option' + (x === v0 ? ' selected' : '') + '>' + esc(x) + '</option>').join('') + '</select></label>'; }
      if(!ed) return ibVal(o, k) ? '<div class="ib-kv' + (ty === 'area' ? ' wide' : '') + '"><span>' + lb + '</span><b>' + esc(ibVal(o, k)) + '</b></div>' : '';
      const v = k === 'amt' ? (ibMoney(o.amt) ? toFa(ibMoney(o.amt).toLocaleString('en-US')) : '') : (k === 'd' || k === 'due') ? toFa(o[k] || '') : String(o[k] || '');
      return '<label class="te-f' + (ty === 'area' ? ' wide' : '') + '"><u>' + lb + '</u>' + (ty === 'area'
        ? '<textarea data-ibk="' + k + '" rows="3">' + esc(v) + '</textarea>'
        : '<input type="text" data-ibk="' + k + '" value="' + esc(v) + '"' + (ty === 'date' ? ' class="date-in"' : '') + (ty === 'money' ? ' inputmode="decimal"' : '') + (k === 'party' ? ' data-list="contractPartyList"' : k === 'to' ? ' data-list="engineerList"' : '') + ' autocomplete="off">') + '</label>';
    }).join('');
  }
  function ibRead(box){
    const o = {};
    box.querySelectorAll('[data-ibk]').forEach(i => { let v = i.value.trim(); if(i.dataset.ibk === 'amt') v = ibMoney(v) ? String(ibMoney(v)) : ''; if(i.dataset.ibk === 'd' || i.dataset.ibk === 'due') v = v ? (normDate(v) || toEn(v)) : ''; o[i.dataset.ibk] = v; });
    const fl = box.querySelector('.up-field .a-link'); if(fl && !box.querySelector('form.trd')) o.files = fl.value;
    const ub = box.querySelector('.um-box'); if(ub) o.refs = umBoxRead(ub);
    return o;
  }
  function ibFilesHtml(v){ let L = []; try{ L = attachList(v || ''); }catch(e){} return L.length ? '<div class="ib-files">' + L.map(a => attachItemHtml(a, false)).join('') + '</div>' : ''; }
  /* ---- نمای صندوق: پوشه‌ها، فهرست با جست‌وجو و فیلتر نوع، و پنجرهٔ خواندن ---- */
  const IB_RD = 'siteLogM.ibRead.v1';
  const ibReadSet = () => { try{ return new Set(JSON.parse(localStorage.getItem(IB_RD) || '[]')); }catch(e){ return new Set(); } };
  const ibMarkRead = id => { try{ const S = ibReadSet(); if(S.has(id)) return; S.add(id); localStorage.setItem(IB_RD, JSON.stringify(Array.from(S).slice(-600))); }catch(e){} };
  const IB_TI = {
    design: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 9v11M12 13h5M12 16h3"/></svg>',
    statement: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/></svg>',
    letter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5 12 13l8.5-6.5"/></svg>',
    contract: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l3 3v15H6z"/><path d="M9 9h6M9 13h6M9 17l2-1 2 1 2-1"/></svg>',
    file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12.5 12.6 20a5 5 0 01-7-7l8-8a3.4 3.4 0 014.8 4.8l-8 8a1.7 1.7 0 01-2.4-2.4l7.3-7.3"/></svg>'};
  const IB_FI = {
    in: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2"/></svg>',
    q: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 13.5l2.6-7.2A2 2 0 018 5h8a2 2 0 011.9 1.3l2.6 7.2V18a1.5 1.5 0 01-1.5 1.5H5A1.5 1.5 0 013.5 18z"/><path d="M3.5 13.5H8l1.5 2.5h5l1.5-2.5h4.5"/></svg>',
    mine: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/></svg>',
    arc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11h14V8M10 12h4"/></svg>'};
  const ibAt = o => toFa(String(o.at || o.d || '').replace(/:\d\d$/, m => m));
  const ibDay = o => { const a = String(o.at || '').split(' '); const d = a[0] || o.d || ''; return d === todayShamsi() ? 'امروز ' + toFa(a[1] || '') : toFa(d); };
