  /* ====== تقویم کاری ======
     تعطیلی‌های رسمی از lib/holidays می‌آید؛ این‌جا مدیر پروژه هر روز را تعطیل (با علت) یا کاری می‌کند و می‌گوید تعطیل رسمی در حساب‌ها چه اثری دارد.
     تغییرها در lists «قوانین سامانه»، برای هر سال یک ردیف «off۱۴۰۵»: {'10/14': 'علت'} یا صفر یعنی روز کاری. */
  let offMap = {}; const offLS = () => 'siteLogM.off.' + pjHdrId(), offRead = L => { const o = {}; (L || []).forEach(r => { const m = /^off(\d{4})$/.exec(r.id), v = m && r.o && r.o.v; if(v) Object.keys(v).forEach(k => { o[m[1] + '/' + k] = v[k]; }); }); return o; };
  try{ offMap = JSON.parse(localStorage.getItem(offLS()) || '{}') || {}; }catch(e){}
  setHolidayHooks({edits: () => offMap, off: () => pmRule('holOff', true)});
  /* همراه قانون‌ها رسید (rulesApply)؛ true یعنی چیزی عوض شده */
  window.offSync = L => { const n = offRead(L), a = JSON.stringify(n), ch = a !== JSON.stringify(offMap); offMap = n; try{ localStorage.setItem(offLS(), a); }catch(e){} return ch; };
  async function offPut(set){
    const Y = {}; Object.keys(set).forEach(k => { const y = k.slice(0, 4); (Y[y] = Y[y] || {})[k.slice(5)] = set[k]; });
    const L = (await fxList(RULES_K, true)) || [];
    for(const y of Object.keys(Y)){ const x = L.find(r => r.id === 'off' + y), v = Object.assign({}, (x && x.o && x.o.v) || {}, Y[y]); Object.keys(v).forEach(k => { if(v[k] === null) delete v[k]; });
      if(JSON.stringify(v).length > 1400) throw new Error('علت‌ها خیلی طولانی شده‌اند؛ کوتاه‌تر بنویسید.');
      await fxPut(RULES_K, 'off' + y, {v, by: activeUserName(), at: Date.now()}); if(x) x.o = {v}; else L.push({id: 'off' + y, o: {v}}); }
    window.offSync(L); rulesNow();
  }
  /* ---- پنجره ---- */
  const WCL_R = [['holOff', true, 'تعطیل رسمی مثل جمعه است', 'یادآوری گزارش نمی‌رود، نبودن کسی غیبت نیست و در مهلت‌های «روز کاری» شمرده نمی‌شود.'],
    ['wrkHolOff', false, 'کارگر بی‌ثبت در تعطیل رسمی حاضر نیست', 'روشن: روز تعطیل رسمی فقط با ثبت کارکرد در جمع ماه و لیست حقوق می‌آید. خاموش: مثل روز عادی حاضر شمرده می‌شود.'],
    ['wrkFriWork', false, 'جمعه روز کاری کارگاه است', 'روشن: کارگری که جمعه برایش چیزی ثبت نشده هم حاضر شمرده می‌شود (گزارش، جمع ماه و لیست حقوق).']];
  let wcl = null; const wclK = () => holKey(wcl.y, wcl.s[0], wcl.s[1]), wclLong = fa => faDateLong(fa).replace(/ [۰-۹]{4}$/, '');
  function wclMonth(m){
    const y = wcl.y, W = monthWork(y, m), t = faParts(todayShamsi()), H = new Map(W.H.map(h => [h.d, h.n])), a = wcl.s ? wclK() : '', b = a && wcl.to ? toEn(normDate(wcl.to)) : a; let c = '<i></i>'.repeat(W.lead);
    for(let d = 1; d <= W.n; d++){ const k = holKey(y, m, d), e = offMap[k], h = H.get(d), f = (W.lead + d - 1) % 7 === 6, on = a && k >= a && k <= (b > a ? b : a);
      c += '<button type="button" data-wcld="' + m + '/' + d + '" class="' + [f ? 'f' : '', h ? (e ? 'c' : 'h') : '', e === 0 ? 'w' : '', t && t[0] === y && t[1] === m && t[2] === d ? 't' : '', on ? 'on' : ''].filter(Boolean).join(' ') + '"' + (h || e === 0 ? ' title="' + esc(toFa(h || 'روز کاری (تعطیل رسمی)')) + '"' : '') + ' aria-label="' + esc(toFa(d) + ' ' + FA_MONTHS[m - 1] + (h ? '، ' + toFa(h) : '')) + '">' + toFa(d) + '</button>'; }
    return '<section class="wcl-m' + (m === wcl.m ? ' cur' : '') + '"><header><b>' + FA_MONTHS[m - 1] + '</b><small>' + toFa(W.work) + ' روز کاری</small></header><div class="wcl-g"><u>ش</u><u>ی</u><u>د</u><u>س</u><u>چ</u><u>پ</u><u class="f">ج</u>' + c + '</div></section>';
  }
  function wclDay(){
    const [m, d] = wcl.s, k = wclK(), base = faHolBase(wcl.y, m, d), h = holidayAt(k), e = offMap[k], off = wcl.off == null ? !!h : wcl.off, fri = isFridayFa(k);
    return '<section class="wcl-d frm"><header><div><b>' + esc(wclLong(k)) + '</b><small>' + esc(toFa(base || (fri ? 'جمعه' : e ? 'تعطیلی اعلام‌شده' : 'روز کاری'))) + '</small></div><button type="button" class="ico-btn" data-wclx="1" aria-label="بستن">' + icon('x') + '</button></header>'
      + frmSeg([['1', 'تعطیل'], ['0', 'روز کاری']], off ? '1' : '0', 'data-wclo')
      + (off && !(base && wcl.why === '' && e == null) || (off && !base) ? '<div class="field"><label>علت تعطیلی</label><input type="text" maxlength="60" data-wclw="1" value="' + esc(toFa(wcl.why)) + '" placeholder="مثلاً آلودگی هوا"></div>' : '')
      + '<div class="field"><label>تا تاریخ (برای چند روز پشت سر هم)</label><input type="text" class="date-in" inputmode="numeric" data-wclt="1" value="' + esc(toFa(wcl.to)) + '" placeholder="همین یک روز"></div>'
      + '<div class="wcl-f">' + (e != null ? '<button type="button" class="mini" data-wclr="1">برگشت به تقویم رسمی</button>' : '') + '<button type="button" class="mini go" data-wcls="1">ذخیره</button></div></section>';
  }
  function wclSide(){
    const y = wcl.y, td = toEn(todayShamsi()); let L = '';
    for(let m = 1; m <= 12; m++){ const H = monthWork(y, m).H, W = Object.keys(offMap).filter(k => offMap[k] === 0 && k.startsWith(y + '/' + String(m).padStart(2, '0'))).map(k => ({d: +k.slice(8), n: faHolBase(y, m, +k.slice(8)), w: 1})); H.concat(W).sort((a, b) => a.d - b.d).forEach(h => { const k = holKey(y, m, h.d), nx = !wclSide.nx && k >= td && !h.w; if(nx) wclSide.nx = 1;
      L += '<li><button type="button" class="' + (h.w ? 'w' : offMap[k] ? 'c' : h.fri ? 'fr' : '') + (k < td ? ' p' : '') + '" data-wcld="' + m + '/' + h.d + '"><b>' + toFa(h.d) + ' ' + FA_MONTHS[m - 1] + '</b><span>' + esc(toFa(h.n || 'تعطیل')) + (h.w ? '<em>کاری</em>' : '') + (nx && String(y) === td.slice(0, 4) ? '<em class="n">بعدی</em>' : '') + '</span><small>' + (AX_WD[axWd(k)] || '') + '</small></button></li>'; }); }
    wclSide.nx = 0;
    return (wcl.s ? wclDay() : '') + '<section><h4>تعطیلی‌های ' + toFa(y) + '</h4><ul class="wcl-l">' + L + '</ul>' + (faHolSure(y) ? '' : '<p class="wcl-n">تقویم رسمی این سال هنوز در سایت نیست؛ مناسبت‌های قمری ممکن است یک روز فرق کنند.</p>') + '</section>'
      + '<section><h4>اثر در حساب‌ها</h4><div class="wcl-l">' + WCL_R.map(r => '<label class="wcl-r"><span><b>' + r[2] + '</b><small>' + r[3] + '</small></span><input type="checkbox" role="switch" data-wclk="' + r[0] + '"' + (pmRule(r[0], r[1]) ? ' checked' : '') + '><i></i></label>').join('') + '</div></section>';
  }
  function wclPaint(){
    const m = document.getElementById('wclModal'); if(!m || !wcl) return; let w = 0, o = 0, f = 0, h = ''; for(let i = 1; i <= 12; i++){ const x = monthWork(wcl.y, i); w += x.work; o += x.off; f += x.fri; h += wclMonth(i); }
    uiPaint(m.querySelector('.wcl-hd'), '<div class="wcl-y"><button type="button" class="ico-btn" data-wcln="-1" aria-label="قبلی">' + icon('caret-right') + '</button><b><span>' + FA_MONTHS[wcl.m - 1] + ' </span>' + toFa(wcl.y) + '</b><button type="button" class="ico-btn" data-wcln="1" aria-label="بعدی">' + icon('caret-left') + '</button></div><p>' + toFa(w) + ' روز کاری، ' + toFa(f) + ' جمعه و ' + toFa(o) + ' تعطیلی دیگر در سال</p>');
    uiPaint(m.querySelector('.wcl-ms'), h); uiPaint(m.querySelector('.wcl-s'), wclSide());
  }
  const wclPick = (m, d) => { const k = holKey(wcl.y, m, d); Object.assign(wcl, {m, s: [m, d], off: holidayAt(k) ? null : true, why: String(offMap[k] || ''), to: ''}); };
  async function wclSave(back){
    const a = wclK(), b = wcl.to ? toEn(normDate(wcl.to)) : a, n = faDiff(a, b), off = wcl.off == null ? !!holidayAt(a) : wcl.off, inp = document.querySelector('#wclModal [data-wclt]');
    if(wcl.to && (!faToDate(wcl.to) || n < 0)){ needField(inp, 'تاریخ پایان باید بعد از ' + wclLong(a) + ' باشد'); return; } if(n > 60){ needField(inp, 'حداکثر دو ماه را یک‌جا می‌شود تعطیل کرد'); return; }
    const S = {}; for(let i = 0; i <= n; i++){ const p = faParts(faAddDays(a, i)), k = holKey(p[0], p[1], p[2]), base = faHolBase(p[0], p[1], p[2]), why = wcl.why.trim(); S[k] = back ? null : off ? (base && (!why || why === base) ? null : why || 'تعطیلی کارگاه') : base ? 0 : null; }
    wcl.busy = 1; try{ await offPut(S); wcl.s = null; wclPaint(); shrToast(back || !off ? 'روز کاری ذخیره شد' : 'تعطیلی ذخیره شد'); }catch(er){ showDialog('err', 'ذخیره نشد', friendlyErr(er)); } wcl.busy = 0;
  }
  window.workCalOpen = function(){
    const m = fxModal('wclModal', 'تقویم کاری', 'تعطیلی‌ها و روزهای کاری این پروژه', '<div class="wcl"><div class="wcl-a"><div class="wcl-hd"></div><div class="wcl-ms"></div></div><div class="wcl-s"></div></div>', true), t = faParts(todayShamsi());
    wcl = {y: t[0], m: t[1], s: null, off: null, why: '', to: ''}; wclPaint(); fxList(RULES_K, true).then(L => { if(window.offSync(L)) rulesNow(); wclPaint(); }).catch(() => 0);
    m.addEventListener('input', e => { if(e.target.matches('[data-wclw]')) wcl.why = e.target.value; });
    m.addEventListener('change', async e => { const t = e.target; if(t.matches('[data-wclt]')){ wcl.to = t.value; wclPaint(); return; }
      if(t.matches('[data-wclk]')){ const r = WCL_R.find(x => x[0] === t.dataset.wclk); try{ await window.coRuleSet({[r[0]]: t.checked === r[1] ? null : t.checked}); shrToast('ذخیره شد'); }catch(er){ t.checked = !t.checked; showDialog('err', 'ذخیره نشد', friendlyErr(er)); } } });
    m.addEventListener('click', e => { const g = a => e.target.closest('[' + a + ']'); let b; if(!wcl || wcl.busy) return;
      if((b = g('data-wcln'))){ const s = +b.dataset.wcln; if(frmMob()){ wcl.m += s; if(wcl.m < 1){ wcl.m = 12; wcl.y--; } if(wcl.m > 12){ wcl.m = 1; wcl.y++; } } else wcl.y += s; wcl.s = null; wclPaint(); }
      else if((b = g('data-wcld'))){ const [x, d] = b.dataset.wcld.split('/').map(Number); wclPick(x, d); wclPaint(); const p = m.querySelector('.wcl-d'); if(p && frmMob()) p.scrollIntoView({block: 'nearest', behavior: uiReduced() ? 'auto' : 'smooth'}); }
      else if((b = g('data-wclo'))){ wcl.off = b.dataset.wclo === '1'; wclPaint(); }
      else if(g('data-wclx')){ wcl.s = null; wclPaint(); } else if(g('data-wclr')) wclSave(true); else if(g('data-wcls')) wclSave(); });
  };
