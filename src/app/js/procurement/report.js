  /* ---- گزارش تدارکاتی (تب گزارش‌ها) ---- */
  async function prcReportHtml(){
    await prcLoad(true);
    const L = prcState.list, items = L.flatMap(r => r.items.map(it => ({r, it})));
    if(!items.length) return '<div class="empty">هنوز درخواست خریدی ثبت نشده است.</div>';
    const open = items.filter(x => prIsOpen(x.it)), hot = items.filter(x => prHot(x.r, x.it));
    const bought = items.filter(x => prBought(x.it)), canceled = items.filter(x => x.it.st === 'لغو شد');
    const lead = bought.map(x => prAge(x.r, x.it)); const avg = lead.length ? Math.round(lead.reduce((a, b) => a + b, 0) / lead.length) : null;
    const kpi = (lb, v, cls) => '<div class="prr-k ' + (cls || '') + '"><u>' + lb + '</u><b>' + v + '</b></div>';
    const byCc = new Map(); open.forEach(x => { const k = x.it.cc || 'بدون مرکز هزینه'; byCc.set(k, (byCc.get(k) || 0) + 1); });
    const ccMax = Math.max(1, ...byCc.values());
    const buckets = [['۰ تا ۳ روز', 0, 3], ['۴ تا ۷ روز', 4, 7], ['۸ تا ۱۴ روز', 8, 14], ['بیش از ۱۴ روز', 15, 1e9]]
      .map(([l, a, b]) => [l, open.filter(x => { const g = prAge(x.r, x.it); return g >= a && g <= b; }).length]);
    const bMax = Math.max(1, ...buckets.map(x => x[1]));
    const row = x => '<div class="prr-row' + (prHot(x.r, x.it) ? ' hot' : '') + '"><span class="prc-code">' + esc(toFa(x.r.code)) + '</span><span class="prr-d"><b>' + esc(x.it.d) + '</b><small>'
      + (x.it.q ? esc(toFa(x.it.q)) + ' ' + esc(x.it.u || '') + ' · ' : '') + esc(x.r.requester || x.r.by || '') + '</small></span><span class="prc-st t-' + prTone(x.it.st) + '">' + esc(x.it.st) + '</span><span class="prc-age t-' + (prHot(x.r, x.it) ? 'bad' : 'info') + '">' + toFa(prAge(x.r, x.it)) + ' روز</span></div>';
    return '<div class="prr">'
      + '<div class="prr-kpis">' + kpi('درخواست', toFa(L.length)) + kpi('اقلام باز', toFa(open.length), open.length ? 'info' : '')
      +   kpi('بحرانی', toFa(hot.length), hot.length ? 'bad' : '') + kpi('خریداری‌شده', toFa(bought.length), 'ok')
      +   kpi('میانگین زمان خرید', avg != null ? toFa(avg) + ' روز' : '—') + (canceled.length ? kpi('لغو', toFa(canceled.length)) : '') + '</div>'
      + '<div class="prr-g">'
      +   '<div class="prr-box"><h4>سن اقلام باز</h4>' + buckets.map(([l, n], i) => '<div class="prr-bar"><span>' + l + '</span><i><s class="b' + i + '" style="width:' + (n / bMax * 100).toFixed(1) + '%"></s></i><b>' + toFa(n) + '</b></div>').join('') + '</div>'
      +   '<div class="prr-box"><h4>اقلام باز به تفکیک مرکز هزینه</h4>' + Array.from(byCc).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, n]) => '<div class="prr-bar"><span>' + esc(k) + '</span><i><s style="width:' + (n / ccMax * 100).toFixed(1) + '%"></s></i><b>' + toFa(n) + '</b></div>').join('') + '</div>'
      + '</div>'
      + '<div class="prr-box"><h4>موارد بحرانی و باز <small>قدیمی‌ترین بالا</small></h4>'
      +   (open.length ? open.slice().sort((a, b) => prAge(b.r, b.it) - prAge(a.r, a.it)).slice(0, 40).map(row).join('') : '<div class="empty">قلم بازی نیست. ✓</div>') + '</div>'
      + (bought.length ? '<div class="prr-box"><h4>آخرین خریدها</h4>' + bought.slice().sort((a, b) => String(dayKey(prEnd(b.it))).localeCompare(String(dayKey(prEnd(a.it))))).slice(0, 15).map(row).join('') + '</div>' : '')
      + '<button type="button" class="tk-goadm" data-prgo="1">باز کردن تدارکات در «ثبت گزارش» ‹</button>'
      + '</div>';
  }
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-prcgo]');
    if(!g) return;
    try{ gotoAdminItem('prc', g.dataset.prcgo); }catch(err){}
  });
  document.addEventListener('click', e => {
    if(!e.target.closest('[data-prgo]')) return;
    try{ switchTab('tasks'); window.wpickSetMode && window.wpickSetMode('prc'); prcState.tab = 'list'; prcRender(); }catch(err){}
  });

  let pyS = null;
  function pyModal(){
    let m = document.getElementById('pyModal');
    if(m) return m;
    m = document.createElement('div'); m.id = 'pyModal'; m.className = 'modal-bg ho-bg'; m.hidden = true;
    m.innerHTML = '<div class="modal rf py" role="dialog" aria-modal="true" aria-label="ثبت پرداخت"></div>';
    document.body.appendChild(m);
    const done = v => { const S = pyS; pyS = null; m.hidden = true; if(S) S.res(v); };
    m.addEventListener('click', e => {
      if(!pyS) return;
      if(e.target.closest('[data-pyclose]')) return done(null);
      const q = e.target.closest('[data-pyq]');
      if(q){
        const S = pyS, rest = Math.max(S.amount - S.prev, 0);
        S.val = q.dataset.pyq === 'all' ? rest : Math.round(rest * (+q.dataset.pyq) / 100);
        const inp = m.querySelector('#pyAmt'); if(inp) inp.value = S.val ? toFa(Number(S.val).toLocaleString('en-US')) : '';
        S.finTouched = false; pyPaintSum(); return;
      }
      if(e.target.closest('#pyFin')){ pyS.fin = !pyS.fin; pyS.finTouched = true; pyPaintSum(); return; }
      if(e.target.closest('[data-pygo]')){
        const S = pyS;
        const d = normDate(m.querySelector('#pyDate').value) || '';
        if(!(S.val > 0)){ pyPaintSum('مبلغ این پرداخت را بنویسید.'); return; }
        if(!d){ pyPaintSum('تاریخ پرداخت درست نیست (مثل ۱۴۰۵/۰۷/۱۱).'); return; }
        return done({amount: S.val, date: d, fin: pyFinal(S)});
      }
    });
    m.addEventListener('input', e => {
      if(!pyS) return;
      if(e.target.id === 'pyAmt'){
        const n = moneyNum(e.target.value);
        pyS.val = n; pyS.finTouched = false;
        const caret = e.target.value.length - e.target.selectionStart;
        e.target.value = n ? toFa(Number(n).toLocaleString('en-US')) : '';
        try{ const pos = Math.max(0, e.target.value.length - caret); e.target.setSelectionRange(pos, pos); }catch(e2){}
        pyPaintSum();
      }
    });
    m.addEventListener('keydown', e => { if(e.key === 'Escape' && pyS) done(null);
      if(e.key === 'Enter' && pyS && e.target && e.target.tagName === 'INPUT'){ e.preventDefault(); const g = m.querySelector('[data-pygo]'); if(g) g.click(); } });
    return m;
  }
  function pyFinal(S){
    const total = S.prev + (S.val || 0);
    const auto = S.amount <= 0 || total >= S.amount;
    return S.finTouched ? S.fin : auto;
  }
  function pyPaintSum(err){
    const m = pyModal(), S = pyS; if(!S) return;
    const total = S.prev + (S.val || 0);
    const fin = pyFinal(S); if(!S.finTouched) S.fin = fin;
    const pct = S.amount > 0 ? Math.min(100, Math.round(total / S.amount * 100)) : 100;
    const pct0 = S.amount > 0 ? Math.min(100, Math.round(S.prev / S.amount * 100)) : 0;
    const box = m.querySelector('.py-sum');
    box.innerHTML = '<div class="py-bar"><i class="old" style="width:' + pct0 + '%"></i><i class="new" style="width:' + Math.max(0, pct - pct0) + '%"></i></div>'
      + '<div class="py-res ' + (fin ? 'ok' : 'part') + '">'
      +   (fin ? '<b>تسویه می‌شود</b><span>صورت وضعیت به مرحلهٔ «پرداخت شده» می‌رود' + (S.amount > total ? '؛ ' + esc(arToman(S.amount - total)) + ' تومان کمتر از مبلغ صورت وضعیت' : '') + '</span>'
             : '<b>پرداخت جزئی — ' + toFa(pct) + '٪</b><span>مانده بعد از این پرداخت: ' + esc(arToman(Math.max(S.amount - total, 0))) + ' تومان</span>')
      + '</div>'
      + '<button type="button" class="py-fin' + (fin ? ' on' : '') + '" id="pyFin"><span class="py-ck">' + (fin ? RF_I.ok : '') + '</span>'
      +   '<span><b>تسویهٔ نهایی</b><small>این آخرین پرداخت است و حساب این صورت وضعیت بسته شود (حتی اگر کسورات داشته)</small></span></button>'
      + (err ? '<p class="py-err">' + esc(err) + '</p>' : '');
    m.querySelector('[data-pygo]').textContent = fin ? 'ثبت پرداخت و تسویه' : 'ثبت پرداخت جزئی';
    const hint = m.querySelector('.py-tm'); if(hint) hint.textContent = S.val ? 'معادل ' + arToman(S.val) + ' تومان' : '';
  }
  function pyAsk(id, row, when){
    return new Promise(res => {
      const amount = moneyNum(pick(row,AD.sAmount));
      const prev = payLogSum(row) || (exact(row,'وضعیت پرداخت') === PAY_PART ? moneyNum(pick(row,AD.sPaid)) : 0);
      const rest = Math.max(amount - prev, 0);
      pyS = {res, amount, prev, val: rest, fin: true, finTouched: false};
      const m = pyModal(), box = m.querySelector('.py');
      const L = payLogOf(row);
      const no = pick(row,AD.sNo), party = pick(row,AD.sParty) || pick(row,AD.sName) || '';
      box.innerHTML = '<div class="rf-head"><span class="rf-hic py-hic">' + DECK_CAT_ICON['n-pay'] + '</span><div><b>ثبت پرداخت</b><small>صورت وضعیت' + (no ? ' ' + esc(toFa(no)) : '') + (party ? ' — ' + esc(party) : '') + '</small></div>'
        + '<button type="button" class="tx-x" data-pyclose="1" aria-label="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div>'
        + '<div class="rf-body">'
        + '<div class="py-kpi"><div><small>مبلغ صورت وضعیت</small><b>' + (amount ? esc(arToman(amount)) : '—') + '</b><u>تومان</u></div>'
        +   '<div><small>پرداخت‌شده تا امروز</small><b>' + esc(arToman(prev) || '۰') + '</b><u>تومان</u></div>'
        +   '<div class="rest"><small>مانده</small><b>' + esc(arToman(rest) || '۰') + '</b><u>تومان</u></div></div>'
        + (L.length ? '<div class="py-hist"><h4>پرداخت‌های قبلی</h4>' + L.map((e, k) => '<div class="py-row"><i>' + toFa(k + 1) + '</i><span>' + esc(toFa(faDate(e.date) || e.date)) + '</span><b>' + esc(arToman(moneyNum(e.amount))) + ' تومان</b><small>' + esc(e.by || '') + '</small></div>').join('') + '</div>' : '')
        + '<div class="py-in"><label class="field"><span>مبلغ این پرداخت (ریال)</span><input type="text" id="pyAmt" inputmode="numeric" autocomplete="off" dir="ltr" value="' + (rest ? toFa(Number(rest).toLocaleString('en-US')) : '') + '"><em class="py-tm"></em></label>'
        +   '<label class="field"><span>تاریخ واریز</span><input type="text" id="pyDate" class="date-in" inputmode="text" dir="ltr" value="' + esc(toFa(normDate(when) || todayShamsi())) + '" placeholder="۱۴۰۵/۰۷/۱۱"></label></div>'
        + (rest ? '<div class="py-q"><button type="button" data-pyq="all">کل مانده</button><button type="button" data-pyq="50">۵۰٪</button><button type="button" data-pyq="25">۲۵٪</button></div>' : '')
        + '<div class="py-sum"></div>'
        + '</div>'
        + '<div class="rf-foot"><div class="rf-btns"><button type="button" class="mini" data-pyclose="1">انصراف</button>'
        + '<button type="button" class="send rf-go" data-pygo="1">ثبت پرداخت</button></div></div>';
      m.hidden = false;
      pyPaintSum();
      setTimeout(() => { const i = m.querySelector('#pyAmt'); if(i){ try{ i.focus(); i.select(); }catch(e){} } }, 60);
    });
  }
  /* مقادیر نهایی بعد از جواب پنجره: قسط به تاریخچه اضافه می‌شود؛ اگر
     تسویه نشده، تغییر مرحله به «پرداخت شده» کنار گذاشته می‌شود و فقط
     «پرداخت جزئی» و جمع مبلغ ثبت می‌شود. */
  function pyApply(row, values, ans){
    const prev = payLogSum(row) || (exact(row,'وضعیت پرداخت') === PAY_PART ? moneyNum(pick(row,AD.sPaid)) : 0);
    const total = prev + ans.amount;
    const entry = {type:'pay', amount: ans.amount, date: ans.date, by: activeUserName(), final: !!ans.fin};
    let out = Object.assign({}, values);
    if(!ans.fin){
      if(out['وضعیت رسیدگی'] === RV_PAID){
        let drop = {};
        try{ Object.assign(drop, reviewStamp('statement', row, RV_PAID, '')); }catch(e){}
        try{ Object.assign(drop, stageSideValues('statement', row, RV_PAID)); }catch(e){}
        Object.keys(drop).forEach(k => { delete out[k]; });
        delete out['وضعیت رسیدگی']; delete out['rvStageLog'];
      }
      delete out['وضعیت پرداخت'];
      out['وضعیت پرداخت'] = PAY_PART;
    }else{
      out['وضعیت پرداخت'] = RV_PAID;
    }
    out['مبلغ پرداختی'] = String(total);
    out['تاریخ پرداخت'] = ans.date;
    const log = Array.isArray(out['rvStageLog']) ? out['rvStageLog'] : stageLogOf(row);
    out['rvStageLog'] = log.concat([entry]);
    return out;
  }
  /* ویرایشگر پرداخت‌ها در فرم صورت وضعیت */
  function pyeRow(e, i){
    return '<div class="pye-r" data-by="' + esc((e && e.by) || '') + '"><span class="pye-n">' + toFa(i + 1) + '</span>'
      + '<label class="pye-f1"><small>تاریخ واریز</small><input type="text" class="date-in pye-d" inputmode="text" dir="ltr" value="' + esc(e && e.date ? toFa(normDate(e.date) || e.date) : '') + '" placeholder="تاریخ را بنویسید"></label>'
      + '<label class="pye-f1"><small>مبلغ (ریال)</small><input type="text" class="pye-a money-in" inputmode="numeric" dir="ltr" value="' + esc(e && moneyNum(e.amount) ? toFa(Number(moneyNum(e.amount)).toLocaleString('en-US')) : '') + '"></label>'
      + '<label class="pye-fin"><input type="checkbox" class="pye-f"' + (e && e.final ? ' checked' : '') + '><span>تسویه</span></label>'
      + '<button type="button" class="pye-del" data-pyedel aria-label="حذف این پرداخت" title="حذف این پرداخت"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/></svg></button></div>';
  }
  function pyeHtml(r){
    let L = []; try{ L = payLogOf(r) || []; }catch(e){}
    let base = []; try{ base = stageLogOf(r) || []; }catch(e){}
    /* پرداخت قدیمی بی‌تاریخچه (فقط مبلغ و تاریخ روی خود سند): یک ردیف */
    if(!L.length && moneyNum(pick(r,AD.sPaid)) > 0) L = [{type: 'pay', amount: moneyNum(pick(r,AD.sPaid)), date: pick(r,AD.sPayDate) || '', final: /پرداخت شده/.test(String(pick(r,AD.sPayStatus) || ''))}];
    return '<div class="pye" data-log="' + esc(JSON.stringify(base)) + '" data-amt="' + esc(String(moneyNum(pick(r,AD.sAmount)) || '')) + '">'
      + '<div class="pye-l">' + (L.length ? L.map(pyeRow).join('') : '') + '</div>'
      + '<div class="pye-ft"><button type="button" class="mini" data-pyeadd>+ افزودن پرداخت</button><small>با ثبت فرم، جمع پرداخت‌ها، تاریخ آخرین پرداخت و وضعیت پرداخت از همین فهرست حساب می‌شود.</small></div></div>';
  }
  window.pyeRead = function(host){
    const pe = host && host.querySelector('.pye'); if(!pe) return null;
    let base = []; try{ base = JSON.parse(pe.dataset.log || '[]') || []; }catch(e){}
    const rows = Array.from(pe.querySelectorAll('.pye-r')).map(x => ({type: 'pay', amount: moneyNum((x.querySelector('.pye-a') || {}).value || ''), date: normDate(toEn((x.querySelector('.pye-d') || {}).value || '')) || '',
      by: x.dataset.by || activeUserName(), final: !!(x.querySelector('.pye-f') || {}).checked})).filter(x => x.amount > 0); /* پرداخت قدیمی بی‌تاریخ هم می‌ماند */
    const sig = L => JSON.stringify(L.map(e => [moneyNum(e.amount), toEn(normDate(e.date) || String(e.date || '')), !!e.final]));
    const old = base.filter(e => e && e.type === 'pay');
    const edited = pe.dataset.touched === '1';
    /* دست‌نخورده: ستون‌های خود سند (از جمله «مبلغ پرداختی» که شاید همین حالا در فرم عوض شده) معتبرند */
    if(!edited || sig(old) === sig(rows) && old.length) return null;
    const tot = rows.reduce((t, e) => t + e.amount, 0), amt = moneyNum(pe.dataset.amt || '');
    const dated = rows.filter(e => e.date);
    return {log: base.filter(e => !(e && e.type === 'pay')).concat(rows), paid: tot, date: dated.length ? dated[dated.length - 1].date : '',
      status: rows.some(e => e.final) || (amt > 0 && tot >= amt) ? RV_PAID : (tot > 0 ? PAY_PART : '')};
  };
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('[data-pyeadd]');
    if(a){ e.preventDefault(); const pe = a.closest('.pye'), l = pe.querySelector('.pye-l'); l.insertAdjacentHTML('beforeend', pyeRow({date: todayShamsi(), amount: 0}, l.children.length)); pe.dataset.touched = '1';
      const inp = l.lastElementChild && l.lastElementChild.querySelector('.pye-a'); if(inp) inp.focus(); return; }
    const d = e.target.closest && e.target.closest('[data-pyedel]');
    if(d){ e.preventDefault(); const pe = d.closest('.pye'); d.closest('.pye-r').remove(); pe.dataset.touched = '1'; pe.querySelectorAll('.pye-n').forEach((n, i) => { n.textContent = toFa(i + 1); }); pyeSum(pe); return; }
  });
  /* «مبلغ پرداختی» فرم همیشه برابر جمع فهرست پرداخت‌ها */
  function pyeSum(pe){
    const host = pe && pe.closest('.af, .adm-edit'); const out = host && host.querySelector('.a-sPaid[data-pysum]'); if(!out) return;
    const tot = Array.from(pe.querySelectorAll('.pye-r .pye-a')).reduce((t, x) => t + (moneyNum(x.value || '') || 0), 0);
    out.value = tot ? moneyFa(String(tot)) : '';
  }
  document.addEventListener('input', e => { const pe = e.target.closest && e.target.closest('.pye'); if(!pe) return; pe.dataset.touched = '1';
    if(e.target.classList.contains('pye-a')){ const n = moneyNum(e.target.value); e.target.value = n ? toFa(Number(n).toLocaleString('en-US')) : ''; }
    pyeSum(pe); });
  document.addEventListener('change', e => { const pe = e.target.closest && e.target.closest('.pye'); if(pe) pe.dataset.touched = '1'; });
  /* جعبهٔ پرداخت‌ها روی کارت صورت وضعیت */
  function payBoxHtml(kind, r, editable, id){
    if(kind !== 'statement') return '';
    const L = payLogOf(r), st = String(exact(r,'وضعیت پرداخت') || '');
    if(!L.length && st !== PAY_PART) return '';
    const amount = moneyNum(pick(r,AD.sAmount)), paid = paidOf(r), fin = isPaid(r);
    const pct = amount > 0 ? Math.min(100, Math.round(paid / amount * 100)) : 100;
    /* فشرده: تسویه با یک پرداخت = یک سطر؛ چند قسط = سطر خلاصه + فهرست تاشو */
    const rows = L.slice().reverse().map(e => '<div class="pyb-r"><span>' + esc(toFa(faDate(e.date) || e.date)) + '</span><b>' + esc(arToman(moneyNum(e.amount))) + ' تومان</b>'
          + (e.final ? '<em>تسویه</em>' : '') + '<small>' + esc(e.by || '') + '</small></div>').join('');
    const last = L[L.length - 1];
    if(fin && L.length <= 1)
      return '<div class="pyb fin one"><i class="pyb-ok">✓</i><b>تسویه شد</b><span>' + esc(arToman(paid)) + ' تومان' + (last && last.date ? ' · ' + esc(toFa(faDate(last.date) || last.date)) : '') + '</span>'
        + (last && last.by ? '<small>' + esc(last.by) + '</small>' : '') + '</div>';
    return '<div class="pyb' + (fin ? ' fin' : '') + '">'
      + '<div class="pyb-h"><b>' + (fin ? 'تسویه شد' : 'پرداخت جزئی') + '</b>'
      +   '<span>' + esc(arToman(paid)) + (amount && !fin ? ' از ' + esc(arToman(amount)) : '') + ' تومان' + (fin ? '' : ' · ' + toFa(pct) + '٪') + '</span>'
      +   ((editable && id && !fin) ? '<button type="button" class="pyb-add" data-paynew="' + esc(id) + '">+ پرداخت</button>' : '')
      + '</div>'
      + (fin ? '' : '<div class="pyb-bar"><i style="width:' + pct + '%"></i></div>')
      + (L.length ? '<details class="pyb-d"><summary>' + toFa(L.length) + ' پرداخت' + ((!fin && amount > paid) ? ' · مانده ' + esc(arToman(amount - paid)) + ' تومان' : '') + '</summary><div class="pyb-l">' + rows + '</div></details>'
          : ((!fin && amount > paid) ? '<div class="pyb-rest">مانده: <b>' + esc(arToman(amount - paid)) + '</b> تومان</div>' : ''))
      + '</div>';
  }
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-paynew]');
    if(!b || b.disabled) return;
    e.preventDefault(); e.stopPropagation();
    const id = b.dataset.paynew;
    b.disabled = true;
    const ok = await sendAction({action:'update', target:'statement', id, values:{'وضعیت پرداخت': RV_PAID}});
    b.disabled = false;
    if(!ok){
      if(lastServerError && lastServerError !== PY_CANCEL) showDialog('err','ثبت نشد', lastServerError);
      lastServerError = '';
      return;
    }
    try{ window.__admMarkEdited && window.__admMarkEdited('statement', id); }catch(e2){}
    clearNetCache();
    setTimeout(loadAdmin, 300);
  }, true);

