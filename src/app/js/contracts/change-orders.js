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
    const sum = t => co.list.filter(x => x.t === t).reduce((a, x) => a + coAmt(x), 0);
    const pend = co.list.filter(coOpen);
    const days = co.list.filter(x => x.t !== 'ec').reduce((a, x) => a + coDays(x), 0);
    return sumBar([[arToman(sum('co')), 'تغییرات تأییدشده', 'تومان'], [arToman(sum('cl')), 'ادعای پذیرفته پیمانکار', 'تومان', sum('cl') ? 'warn' : ''], [toFa(pend.length), 'در انتظار تصمیم', pend.length ? arToman(pend.reduce((a, x) => a + (x.amt || 0), 0)) + ' تومان' : '', pend.length ? 'run' : ''], [toFa(days), 'روز تمدید پذیرفته']], {sw: 1});
  }
  function coFormHtml(){
    const D = co.draft || (co.draft = {t: 'co', date: todayShamsi(), sign: 1});
    const cl = ndContractList();
    let dl = document.getElementById('coCtList'); if(!dl){ dl = document.createElement('datalist'); dl.id = 'coCtList'; document.body.appendChild(dl); }
    dl.innerHTML = cl.filter(c => !D.ctr || qcSame(c.p, D.ctr)).map(c => '<option value="' + esc(c.t) + '">').join('');
    dlFill('coWhyList', CO_WHY);
    const f = (t, k, a, v, o) => frmF(t, '<input type="text" class="' + (o && o.c || '') + (o && o.rq ? ' rq' : '') + '" data-cof="' + k + '" ' + a + ' value="' + esc(v || '') + '">', o);
    return frmHtml({key: 'co', of: D, cls: 'pg', title: 'تغییر یا ادعا', no: whNextNo(CO_T[D.t].p, co.list), steps: [
      {t: 'موضوع', h: frmF('نوع', frmSeg(Object.keys(CO_T).map(k => [k, CO_T[k].t]), D.t, 'data-cot')) + '<div class="frm-g">' + f('عنوان', 'title', 'placeholder="مثلاً افزایش ضخامت دال طبقه ۳"', D.title, {rq: 1, w: 1})
        + frmF('شرح و مستندات', '<textarea data-cof="desc" rows="3">' + esc(D.desc || '') + '</textarea>') + f('علت', 'why', 'data-list="coWhyList" autocomplete="off"', D.why) + f('تاریخ', 'date', 'inputmode="numeric"', toFa(D.date || ''), {c: 'date-in'}) + '</div>'},
      {t: 'طرف و قرارداد', h: '<div class="frm-g">' + f(D.t === 'ec' ? 'کارفرما' : 'پیمانکار', 'ctr', 'data-list="contractorList" autocomplete="off"', D.ctr, {rq: 1}) + f('قرارداد مربوط', 'contract', 'data-list="coCtList" autocomplete="off" placeholder="از فهرست قراردادها"', D.contract) + '</div>'},
      {t: 'اثر مالی و زمانی', h: frmF('جهت', frmSeg([[1, 'افزایش'], [-1, 'کاهش']], D.sign === -1 ? -1 : 1, 'data-cosign')) + '<div class="frm-g">' + f('مبلغ (ریال)', 'amt', 'inputmode="numeric"', D.amt ? toFa(Math.abs(D.amt).toLocaleString('en-US')) : '', {c: 'money-in'})
        + f('تمدید مدت (روز)', 'days', 'inputmode="numeric"', D.days ? toFa(D.days) : '') + '</div>'},
      {t: 'پیوست', h: '<div class="frm-g">' + attachFieldHtml(D.files || '', 'contract') + '</div>'}],
      foot: '<button type="button" class="frm-cx" data-cocancel="1">پاک کردن</button><button type="button" class="go" data-cosave="1"' + (co.saving ? ' disabled' : '') + '>' + (co.saving ? 'در حال ثبت…' : 'ثبت و ارسال') + '</button>'});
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
    const X = fltMore('co', co.x || (co.x = {}), co.list.slice().reverse().filter(x => (!co.ty || x.t === co.ty) && (co.f === 'all' || (co.f === 'open' && coOpen(x)) || (co.f === 'ok' && coOk(x)) || (co.f === 'rej' && x.st === 'رد شد'))
      && (!q || arcNorm([x.no, x.ctr, x.title, x.contract, x.why, x.desc].join(' ')).indexOf(q) !== -1)),
      [['ctr', 'پیمانکار', x => x.ctr], ['contract', 'قرارداد', x => x.contract], ['by', 'ثبت‌کننده', x => x.by], ['d', 'تاریخ', x => x.date, null, 't'], ['amt', 'مبلغ (تومان)', x => coOk(x) ? coAmt(x) : x.amt || 0, null, 'm']], () => coRender(),
      {sort: [['at', 'زمان ثبت', null], ['d', 'تاریخ', x => normDate(x.date)], ['amt', 'مبلغ', x => coOk(x) ? coAmt(x) : x.amt || 0, 'desc', 'n'], ['days', 'اثر زمانی', x => coOk(x) ? coDays(x) : x.days || 0, 'desc', 'n'], ['ctr', 'پیمانکار', x => x.ctr, 'asc', 't']]}), L = X.rows;
    return coKpis()
      + '<div class="wh-bar"><label class="arc-q">' + CTX_I.search + '<input type="search" data-coq placeholder="شماره، پیمانکار، عنوان، قرارداد…" value="' + esc(co.q) + '"></label>' + X.html + '</div>'
      + '<div class="arc-chips" data-t="نوع">' + [['','همهٔ انواع']].concat(Object.keys(CO_T).map(k => [k, CO_T[k].t])).map(([k, t]) => '<button type="button" data-coty="' + k + '" class="' + (co.ty === k ? 'on' : '') + '">' + t + '</button>').join('') + '</div>'
      + (L.length ? X.wrap(L.slice(0, 100), R => '<div class="wh-mvs">' + R.map(coRow).join('') + '</div>') : secNone('co') + '<b>موردی نیست</b><small>' + (coCanW() ? 'از «ثبت تازه» دستور تغییر کار یا ادعا را ثبت کنید.' : '') + '</small></div>');
  }
  async function coRender(){
    const body = document.getElementById('coBody'); if(!body) return;
    if(!co.t) body.innerHTML = '<div class="empty">در حال دریافت…</div>';
    await coLoad();
    const side = document.getElementById('coSide'); if(side){ const p = co.list.filter(coOpen).length; side.innerHTML = p ? '<b class="prc-hotlbl">' + toFa(p) + ' در انتظار تصمیم</b>' : toFa(co.list.length) + ' مورد'; }
    if(!coCanW()) co.tab = 'list';
    secStrip('coTabs', [['all', 'همه', co.list.length], ['open', 'در انتظار', co.list.filter(coOpen).length, 'warn'], ['ok', 'تأییدشده', co.list.filter(coOk).length], ['rej', 'ردشده', co.list.filter(x => x.st === 'رد شد').length]], 'cofl', co.f, coCanW() && ['cotab', 'ثبت تازه', co.tab === 'new']);
    uiView(body, '<div class="wh-in">' + (co.tab === 'new' ? coFormHtml() : coListHtml()) + '</div>');
  }
  window.coRender = coRender;
  window.coVisible = () => { try{ return coCanW() || can('co.view'); }catch(e){ return false; } };

