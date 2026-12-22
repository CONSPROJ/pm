  /* ====== تغییرات و ادعاها ======
     «تغییر و ادعا» در nudges: دستور تغییر کار (CO)، ادعای پیمانکار (CL) و ادعای ما
     از کارفرما (EC). هر مورد اثر مالی (ریال، مثبت یا منفی) و اثر زمانی (روز) دارد؛
     ثبت شد ← تأیید شد / تأیید جزئی / رد شد ← اعمال شد (در صورت وضعیت). */
  const CO_KIND = 'تغییر و ادعا', CO_NOTE = 'تغییرات';
  const CO_T = {co:{t:'دستور تغییر کار', p:'CO', c:'run'}, cl:{t:'ادعای پیمانکار', p:'CL', c:'adj'}, ec:{t:'ادعا از کارفرما', p:'EC', c:'loan'}};
  const CO_WHY = ['تغییر نقشه یا مشخصات','درخواست کارفرما','شرایط پیش‌بینی‌نشدهٔ کارگاه','کار اضافه','حذف کار','تأخیر در تحویل یا ابلاغ','تغییر قیمت مصالح','توقف کار','سایر'];
  const co = {t: 0, busy: null, list: [], tab: 'list', q: '', f: 'open', ty: '', draft: null, saving: false};
  const coCanW = () => { try{ return canAny('co.write', 'co.approve'); }catch(e){ return false; } };
  const coCanA = () => { try{ return canAny('co.approve'); }catch(e){ return false; } };
  async function coLoad(force){
    if(!force && co.t && Date.now() - co.t < 30000) return co;
    if(co.busy) return co.busy;
    co.busy = (async () => { try{ co.list = (await ndLoadKinds([CO_KIND])).map(o => Object.assign(o, {no: String(o.no || o.__t), st: o.st || 'ثبت شد', log: Array.isArray(o.log) ? o.log : []})); co.t = Date.now(); }catch(e){} co.busy = null; return co; })();
    return co.busy;
  }
  const CO_KEYS = ['no','t','date','ctr','contract','title','desc','why','amt','days','st','appr','stNo','files','log','proj'];
  const coOk = x => x.st === 'تأیید شد' || x.st === 'تأیید جزئی' || x.st === 'اعمال شد';
  const coOpen = x => x.st === 'ثبت شد' || x.st === 'در بررسی';
  const coAmt = x => coOk(x) ? (x.appr && x.appr.amt != null ? x.appr.amt : x.amt) || 0 : 0;
  const coDays = x => coOk(x) ? (x.appr && x.appr.days != null ? x.appr.days : x.days) || 0 : 0;
  const coTone = st => st === 'رد شد' ? 'out' : st === 'اعمال شد' ? 'ok' : coOk({st}) ? 'ok' : st === 'در بررسی' ? 'run' : 'warn';
  function coKpis(){
    const k = whKpi;
    const sum = t => co.list.filter(x => x.t === t).reduce((a, x) => a + coAmt(x), 0);
    const pend = co.list.filter(coOpen);
    const days = co.list.filter(x => x.t !== 'ec').reduce((a, x) => a + coDays(x), 0);
    return '<div class="wh-kpis">' + k(arToman(sum('co')), 'تغییرات تأییدشده', 'تومان') + k(arToman(sum('cl')), 'ادعای پذیرفته پیمانکار', 'تومان', sum('cl') ? 'warn' : '')
      + k(toFa(pend.length), 'در انتظار تصمیم', pend.length ? arToman(pend.reduce((a, x) => a + (x.amt || 0), 0)) + ' تومان' : '', pend.length ? 'run' : '') + k(toFa(days), 'روز تمدید پذیرفته', '') + '</div>';
  }
  function coFormHtml(){
    const D = co.draft || (co.draft = {t: 'co', date: todayShamsi(), sign: 1});
    const cl = ndContractList();
    let dl = document.getElementById('coCtList'); if(!dl){ dl = document.createElement('datalist'); dl.id = 'coCtList'; document.body.appendChild(dl); }
    dl.innerHTML = cl.filter(c => !D.ctr || qcSame(c.p, D.ctr)).map(c => '<option value="' + esc(c.t) + '">').join('');
    return '<div class="wh-form"><div class="wh-fh"><b>ثبت تغییر یا ادعا</b><span class="wh-fno" dir="ltr">' + esc(whNextNo(CO_T[D.t].p, co.list)) + '</span></div>'
      + '<div class="wh-seg">' + Object.keys(CO_T).map(k => '<button type="button" data-cot="' + k + '" class="' + (D.t === k ? 'on' : '') + '">' + CO_T[k].t + '</button>').join('') + '</div>'
      + '<div class="wh-g"><label class="te-f"><u>' + (D.t === 'ec' ? 'کارفرما' : 'پیمانکار') + '</u><input type="text" data-cof="ctr" data-list="contractorList" autocomplete="off" value="' + esc(D.ctr || '') + '"></label>'
      + '<label class="te-f"><u>قرارداد مربوط</u><input type="text" data-cof="contract" data-list="coCtList" autocomplete="off" value="' + esc(D.contract || '') + '" placeholder="از فهرست قراردادها"></label>'
      + '<label class="te-f"><u>تاریخ</u><input type="text" class="date-in" data-cof="date" inputmode="numeric" value="' + esc(toFa(D.date || '')) + '"></label>'
      + '<label class="te-f"><u>علت</u><input type="text" data-cof="why" data-list="coWhyList" autocomplete="off" value="' + esc(D.why || '') + '"></label></div>'
      + '<label class="te-f"><u>عنوان</u><input type="text" data-cof="title" value="' + esc(D.title || '') + '" placeholder="مثلاً افزایش ضخامت دال طبقه ۳"></label>'
      + '<label class="te-f"><u>شرح و مستندات</u><textarea data-cof="desc" rows="3">' + esc(D.desc || '') + '</textarea></label>'
      + '<div class="wh-g"><div class="te-f co-af"><u>اثر مالی</u><div class="co-amt"><div class="wh-seg sm"><button type="button" data-cosign="1" class="' + (D.sign !== -1 ? 'on' : '') + '">افزایش</button><button type="button" data-cosign="-1" class="' + (D.sign === -1 ? 'on' : '') + '">کاهش</button></div>'
      + '<input type="text" data-cof="amt" inputmode="numeric" class="money-in" value="' + esc(D.amt ? toFa(Math.abs(D.amt).toLocaleString('en-US')) : '') + '" placeholder="مبلغ به ریال"></div></div>'
      + '<label class="te-f"><u>اثر زمانی (روز)</u><input type="text" data-cof="days" inputmode="numeric" value="' + esc(D.days ? toFa(D.days) : '') + '" placeholder="تمدید مدت؛ اختیاری"></label></div>'
      + '<div class="te-f qc-ph"><u>پیوست <em>اختیاری — صورتجلسه، نقشه، برآورد</em></u>' + attachFieldHtml(D.files || '', 'contract') + '</div>'
      + '<div class="wh-foot"><button type="button" class="mini" data-cocancel="1">پاک کردن</button><button type="button" class="send rf-go" data-cosave="1"' + (co.saving ? ' disabled' : '') + '>' + (co.saving ? 'در حال ثبت…' : 'ثبت و ارسال برای بررسی') + '</button></div>'
      + '<datalist id="coWhyList">' + CO_WHY.map(w => '<option value="' + esc(w) + '">').join('') + '</datalist></div>';
  }
  function coRow(x){
    const T = CO_T[x.t] || CO_T.co, a = coOk(x) ? coAmt(x) : x.amt || 0, d = coOk(x) ? coDays(x) : x.days || 0;
    return '<div class="wh-mv"><div class="wh-mvh"><span class="wh-chip ' + coTone(x.st) + '">' + esc(x.st) + '</span><span class="wh-chip ' + T.c + '">' + T.t + '</span><b dir="ltr">' + esc(x.no) + '</b><span class="atb-d">' + esc(toFa(x.date || '')) + '</span><span class="wh-mvw">' + esc(x.ctr || '') + '</span></div>'
      + '<div class="qc-t">' + esc(x.title || '') + '</div>'
      + '<div class="co-fx"><span class="' + (a < 0 ? 'dn' : 'up') + '"><b>' + (a < 0 ? '−' : a ? '+' : '') + esc(tmn(a)) + '</b><u>' + (coOk(x) ? 'تأییدشده' : 'درخواستی') + '</u></span>' + (d ? '<span><b>' + toFa(d) + ' روز</b><u>اثر زمانی</u></span>' : '')
      + (coOk(x) && x.appr && x.appr.amt != null && x.appr.amt !== x.amt ? '<span class="mu"><b>' + esc(tmn(x.amt)) + '</b><u>درخواست اولیه</u></span>' : '') + '</div>'
      + '<div class="wh-mvl">' + [x.contract, x.why, x.stNo ? 'اعمال در صورت وضعیت ' + x.stNo : ''].filter(Boolean).map(s => '<span>' + esc(s) + '</span>').join('') + '</div>'
      + (x.desc ? '<div class="qc-n">' + esc(x.desc) + '</div>' : '') + qcFilesView(x.files)
      + (x.log.length ? '<div class="qc-log">' + x.log.map(l => '<div><b>' + esc(l.st) + '</b> · ' + esc(l.by || '') + ' · ' + esc(toFa(l.d || '')) + (l.n ? '<span>' + esc(l.n) + '</span>' : '') + '</div>').join('') + '</div>' : '')
      + '<div class="wh-mvf"><span class="wh-mvb">ثبت: ' + esc(x.by || '') + '</span>'
      + (coOpen(x) && coCanA() ? (x.st === 'ثبت شد' ? '<button type="button" class="dz-b" data-coact="rev|' + esc(x.id) + '">در بررسی</button>' : '') + '<button type="button" class="dz-b dng" data-coact="rej|' + esc(x.id) + '">رد</button><button type="button" class="dz-b pri" data-coact="ok|' + esc(x.id) + '">تأیید</button>' : '')
      + (coOk(x) && x.st !== 'اعمال شد' && coCanA() ? '<button type="button" class="dz-b" data-coact="app|' + esc(x.id) + '">اعمال در صورت وضعیت</button>' : '')
      + '</div></div>';
  }
  function coListHtml(){
    const q = arcNorm(co.q);
    const L = co.list.slice().reverse().filter(x => (!co.ty || x.t === co.ty) && (co.f === 'all' || (co.f === 'open' && coOpen(x)) || (co.f === 'ok' && coOk(x)) || (co.f === 'rej' && x.st === 'رد شد'))
      && (!q || arcNorm([x.no, x.ctr, x.title, x.contract, x.why, x.desc].join(' ')).indexOf(q) !== -1));
    return coKpis()
      + '<div class="wh-bar"><label class="arc-q">' + CTX_I.search + '<input type="search" data-coq placeholder="شماره، پیمانکار، عنوان، قرارداد…" value="' + esc(co.q) + '"></label></div>'
      + '<div class="arc-chips">' + [['open','در انتظار'],['ok','تأییدشده'],['rej','ردشده'],['all','همه']].map(([k, t]) => '<button type="button" data-cofl="' + k + '" class="' + (co.f === k ? 'on' : '') + '">' + t + '</button>').join('')
      + '<span class="arc-sep"></span>' + [['','همهٔ انواع']].concat(Object.keys(CO_T).map(k => [k, CO_T[k].t])).map(([k, t]) => '<button type="button" data-coty="' + k + '" class="' + (co.ty === k ? 'on' : '') + '">' + t + '</button>').join('') + '</div>'
      + (L.length ? '<div class="wh-mvs">' + L.slice(0, 100).map(coRow).join('') + '</div>' : '<div class="arc-none"><b>موردی نیست</b><small>' + (coCanW() ? 'از «ثبت تازه» دستور تغییر کار یا ادعا را ثبت کنید.' : '') + '</small></div>');
  }
  async function coRender(){
    const body = document.getElementById('coBody'); if(!body) return;
    if(!co.t) body.innerHTML = '<div class="empty">در حال دریافت…</div>';
    await coLoad();
    const side = document.getElementById('coSide'); if(side){ const p = co.list.filter(coOpen).length; side.innerHTML = p ? '<b class="prc-hotlbl">' + toFa(p) + ' در انتظار تصمیم</b>' : toFa(co.list.length) + ' مورد'; }
    const tabs = document.getElementById('coTabs');
    if(!coCanW()) co.tab = 'list';
    if(tabs) tabs.innerHTML = '<button type="button" class="kcap sm' + (co.tab === 'list' ? ' on' : '') + '" data-cotab="list">فهرست تغییرات و ادعاها' + (co.list.filter(coOpen).length ? '<i class="wh-n">' + toFa(co.list.filter(coOpen).length) + '</i>' : '') + '</button>'
      + (coCanW() ? '<button type="button" class="kcap sm' + (co.tab === 'new' ? ' on' : '') + '" data-cotab="new">ثبت تازه</button>' : '');
    body.innerHTML = '<div class="wh-in">' + (co.tab === 'new' ? coFormHtml() : coListHtml()) + '</div>';
  }
  window.coRender = coRender;
  window.coVisible = () => { try{ return coCanW() || can('co.view'); }catch(e){ return false; } };

