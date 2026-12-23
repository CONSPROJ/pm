  /* ====== پروژهٔ تازه (سه قدم) ======
     ۱) پروژه چیست و در چه مرحله‌ای است  ۲) چه کسی آن را پیش می‌برد و طرف‌ها کدام‌اند  ۳) تیم ما، مرور و ساختن.
     برای هر طرف یک نماینده کافی است: سرپرست تیم خودش می‌شود و بقیهٔ نفراتش را از «فضای تیم» معرفی می‌کند.
     «چه کسی پیش می‌برد» همان نقش کارفرما در «دسترسی‌ها ← طرف‌ها» است (lib/party.mjs)، نه تنظیمی جدا؛ مرحله از «وضعیت» خوانده می‌شود. */
  const PJ_PRESET = {'کامل': PJ_MODS.map(m => m.k), 'کارگاه کوچک': ['daily','tasks','admin','crew','prc','hse','leave'], 'پایه': ['daily','tasks','admin','leave']};
  const PJN_LEAD = [['std', 'تیم ما', 'کارفرما فقط سهم خودش را می‌بیند. اگر خودتان کارفرما هستید هم همین را بزنید'],
    ['watch', 'تیم ما، زیر نظر کارفرما', 'کارفرما همهٔ پروژه را می‌بیند ولی چیزی ثبت نمی‌کند'],
    ['partner', 'ما و کارفرما با هم', 'کارفرما همهٔ پروژه را می‌بیند و ثبت می‌کند؛ تأیید نهایی با ماست'],
    ['lead', 'کارفرما', 'کارفرما همه‌چیز را می‌بیند و مدیریت می‌کند، مثل تیم ما']];
  const PJN_T = {emp: 'کارفرما', cons: 'مشاور یا طراح', ctr: 'پیمانکار', sup: 'تأمین‌کننده'}, PJN_REP = {emp: 'نمایندهٔ کارفرما', cons: 'نمایندهٔ مشاور', ctr: 'نمایندهٔ پیمانکار'};
  /* رشته یا تخصص طرف از فهرست، بنا به نوع طرف: طراح و مشاور ← رشته‌ها و زیرشاخه‌ها؛ پیمانکار ← تخصص‌های اجرایی؛ تأمین‌کننده ← گروه کالا؛ کارفرما ← ندارد */
  const PJ_TRADES = ['گودبرداری و پایدارسازی', 'اسکلت بتنی', 'اسکلت فلزی', 'قالب‌بندی', 'آرماتوربندی', 'بتن‌ریزی', 'بنایی و سفت‌کاری', 'گچ و خاک', 'کاشی و سرامیک', 'سنگ‌کاری', 'نما', 'نازک‌کاری', 'عایق‌کاری',
    'تأسیسات مکانیکی', 'تأسیسات الکتریکال', 'لوله‌کشی', 'کانال‌کشی و تهویه', 'اطفای حریق', 'آسانسور', 'درب و پنجره', 'کابینت و دکوراسیون', 'نقاشی', 'محوطه‌سازی', 'سقف کاذب', 'اپوکسی و کفپوش'];
  const PJ_SUPPLY = ['مصالح ساختمانی', 'میلگرد و فولاد', 'بتن آماده', 'سیمان', 'تجهیزات مکانیکی', 'تجهیزات برقی', 'آسانسور', 'نما و سنگ', 'کاشی و سرامیک', 'درب و پنجره', 'ماشین‌آلات و اجاره', 'سایر'];
  function pjSpecOpts(t){
    if(t === 'cons'){ const L = []; try{ (typeof DS_TREE !== 'undefined' ? DS_TREE : []).forEach(([m, subs]) => { L.push([m, m]); subs.forEach(x => L.push([x, '— ' + x])); }); }catch(e){} L.push(['نظارت عالیه', 'نظارت عالیه'], ['نظارت مقیم', 'نظارت مقیم'], ['مدیریت طرح', 'مدیریت طرح']); return L; }
    if(t === 'ctr'){ const S = new Set(PJ_TRADES); try{ const sl = document.getElementById('skillList'); if(sl) Array.from(sl.options).forEach(o => o.value && S.add(o.value)); }catch(e){} return Array.from(S).map(x => [x, x]); }
    return t === 'sup' ? PJ_SUPPLY.map(x => [x, x]) : [];
  }
  function pjSpecSel(x, i){
    const L = pjSpecOpts(x.t); if(!L.length) return ''; const has = !x.d || L.some(o => o[0] === x.d);
    return '<label><span>' + (x.t === 'cons' ? 'رشته' : x.t === 'sup' ? 'گروه کالا' : 'تخصص') + '</span><select data-pjw="pty|' + i + '|d"><option value="">انتخاب کنید</option>' + (has ? '' : '<option selected>' + esc(x.d) + '</option>')
      + L.map(o => '<option value="' + esc(o[0]) + '"' + (o[0] === x.d ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select></label>';
  }
  const pjPtyRole = x => x.t === 'cons' ? (/طراح/.test(x.d || '') || !x.d ? 'طراح' + (x.d ? ' ' + x.d.replace(/^طراح(ی)?\s*/, '') : '') : 'مشاور ' + x.d) : undefined;

  /* ---- پیش‌نویس ---- */
  const pjNewD = () => pjSt.draft && pjSt.draft.__new ? pjSt.draft : (pjSt.draft = {__new: 1, id: '', name: '', type: '', status: '', mods: {}, lead: 'std', pty: [{n: '', t: 'emp', d: '', r: ''}], ppl: [{n: '', r: ''}], op: {}});
  /* بخش‌ها از مرحله می‌آیند؛ d.mods فقط آن‌هایی است که سازنده خودش عوض کرده */
  const pjNewModDef = (d, k) => { const ph = pjStPhase(d.status), P = phOf(ph); return !(P && P.off.indexOf(modWsK(k)) !== -1) && !(/^design/.test(ph) && PJ_DZ_OFF.indexOf(k) !== -1); }, pjNewModOn = (d, k) => k in d.mods ? d.mods[k] : pjNewModDef(d, k);
  const pjNewModSet = (d, k, on) => { if(on === pjNewModDef(d, k)) delete d.mods[k]; else d.mods[k] = on; };
  function pjNewRead(){ const d = pjNewD(); pjReadForm(d); return d; }
  const pjNewPty = d => (d.pty || []).filter(x => x.n), pjNewAcc = n => { const k = nameKey(n || ''); return k && (window.listNamesAll ? window.listNamesAll() : []).find(a => nameKey(a) === k) || ''; };

  /* ---- نما ---- */
  const pjNewFold = (d, k, t, note, body) => '<details class="pjn-f"' + (d.op[k] ? ' open' : '') + ' data-pjnf="' + k + '"><summary><b>' + t + '</b><small>' + note + '</small></summary>' + body + '</details>';
  function pjNew1(d){
    const nOn = PJ_MODS.filter(m => pjNewModOn(d, m.k)).length, B = pjBlks(d).length;
    return '<div class="pj-gr">' + pjFieldHtml({k: 'name', t: 'نام پروژه', req: 1, w: 2}, d.name) + pjFieldHtml({k: 'type', t: 'نوع پروژه'}, d.type) + pjFieldHtml({k: 'status', t: 'الان در چه مرحله‌ای است؟', req: 1}, d.status)
        + pjFieldHtml({k: 'province', t: 'استان', opt: PJ_PROVINCES}, d.province) + pjFieldHtml({k: 'city', t: 'شهر', dl: 'pjCities'}, d.city) + '</div>' + pjNewDL()
      + '<p class="pj-hint">بخش‌های سایت با مرحله هماهنگ می‌شوند: در طراحی، بخش‌های کارگاه پنهان است و با رسیدن به اجرا روشن می‌شود. بقیهٔ مشخصات را هر وقت خواستید از «اطلاعات پروژه» کامل کنید.</p>'
      + pjNewFold(d, 'fl', 'طبقات و ساختمان‌ها', B ? toFa(B) + ' ساختمان' : +d.floorsUp ? toFa(d.floorsUp) + ' طبقه' : 'اختیاری؛ بعداً هم می‌شود',
          '<div class="pj-gr">' + pjFieldHtml({k: 'floorsUp', t: 'طبقات روی زمین', num: 1}, d.floorsUp) + pjFieldHtml({k: 'floorsDown', t: 'طبقات زیرزمین', num: 1}, d.floorsDown) + pjFieldHtml({k: 'unitsPer', t: 'واحد در هر طبقه', num: 1}, d.unitsPer) + '</div>' + pjBlksHtml(d))
      + pjNewFold(d, 'mod', 'بخش‌های سایت', toFa(nOn) + ' از ' + toFa(PJ_MODS.length) + ' روشن' + (Object.keys(d.mods).length ? '، با تغییر شما' : '، بنا به مرحله'),
          '<div class="pj-chips sm">' + Object.keys(PJ_PRESET).map(k => '<button type="button" data-pjpre="' + k + '">' + k + '</button>').join('') + '</div>'
          + '<div class="pj-mods">' + PJ_MODS.map(m => '<label class="pj-md"><input type="checkbox" data-pjnmod="' + m.k + '"' + (pjNewModOn(d, m.k) ? ' checked' : '') + '><span class="pj-sw"></span><span class="pj-mx"><b>' + m.t + (m.core ? '<em>پایه</em>' : '') + '</b><small>' + m.d + '</small></span></label>').join('') + '</div>');
  }
  function pjNew2(d){
    const inp = (i, f, v, ph, dl) => '<input type="text" data-pjw="pty|' + i + '|' + f + '" value="' + esc(v || '') + '" placeholder="' + ph + '"' + (dl ? ' data-list="' + dl + '"' : '') + ' autocomplete="off">';
    /* طرف‌های پروژهٔ فعلی خودکار پیشنهاد نمی‌شوند؛ فقط اگر خودتان انتخاب کنید */
    const imp = [], seen = new Set(d.pty.map(x => nameKey(x.n))), addI = o => { if(!o || !o.name || seen.has(nameKey(o.name))) return; seen.add(nameKey(o.name)); imp.push(o); };
    try{ ctrContacts.forEach(addI); }catch(e){} try{ const dl = document.getElementById('contractorList'); if(dl) Array.from(dl.options).forEach(o => addI({name: o.value, t: 'ctr'})); }catch(e){}
    return '<div class="pj-q">چه کسی پروژه را در سایت پیش می‌برد؟</div><div class="axp-roles pjn-lead" role="group">' + PJN_LEAD.map(([k, t, s]) => '<button type="button" class="' + (d.lead === k ? 'on' : '') + '" aria-pressed="' + (d.lead === k) + '" data-pjnlead="' + k + '"><b>' + t + '</b><small>' + s + '</small></button>').join('') + '</div>'
      + '<p class="pj-hint">مشاور و پیمانکار فقط کارها و اسناد خودشان را می‌بینند و اسناد محرمانه را هیچ طرفی نمی‌بیند. همهٔ این‌ها بعداً از «دسترسی‌ها، طرف‌ها» عوض می‌شود.</p>'
      + '<div class="pj-q">طرف‌های پروژه <small>برای هر شرکت یک نماینده کافی است؛ بقیهٔ تیمش را خودش معرفی می‌کند و شما تأیید می‌کنید.</small></div>'
      + '<div class="pjn-ps">' + d.pty.map((x, i) => '<fieldset class="pjn-p"><legend>' + PJN_T[x.t] + '</legend><button type="button" class="pjw-x" data-pjwdel="pty|' + i + '" aria-label="برداشتن ' + PJN_T[x.t] + '">' + PJ_I.x + '</button>'
          + '<label><span>نام شرکت یا تیم</span>' + inp(i, 'n', x.n, 'مثلاً ' + ({emp: 'شرکت سرمایه‌گذاری آفتاب', cons: 'مهندسین مشاور طرح نو', ctr: 'شرکت سازه‌گستر', sup: 'فولاد مرکزی'})[x.t]) + '</label>' + pjSpecSel(x, i)
          + (x.t in PJN_REP ? '<label><span>نماینده</span>' + inp(i, 'r', x.r, 'نام و نام خانوادگی', 'pjPartyNames') + '</label>' : '') + '</fieldset>').join('') + '</div>'
      + '<div class="pjn-add">' + Object.keys(PJN_T).map(t => '<button type="button" data-pjwadd="' + t + '">+ ' + PJN_T[t] + '</button>').join('') + '</div>'
      + (imp.length ? '<details class="pjw-imp"><summary>آوردن طرف از پروژهٔ «' + esc(pjCur().name || 'فعلی') + '» <small>' + toFa(imp.length) + ' مورد؛ فقط آنچه انتخاب کنید</small></summary><div class="pjw-impl">'
          + imp.slice(0, 80).map(o => '<label><input type="checkbox" data-pjimp="' + esc(o.name) + '" data-pjimpt="' + (o.t === 'own' ? 'emp' : o.t in PJN_T ? o.t : 'ctr') + '"><span>' + esc(o.name) + '</span><small>' + esc(o.t === 'own' ? 'مالک' : PJN_T[o.t] || PJN_T.ctr) + '</small></label>').join('')
          + '</div><button type="button" class="pjw-add" data-pjimpgo="1">افزودن انتخاب‌شده‌ها</button></details>' : '') + pjNewDL();
  }
  function pjNew3(d){
    /* همهٔ سمت‌های کاتالوگ (پایه + کتابخانه)؛ پروژهٔ تازه همین کاتالوگ کامل را دارد */
    const ROLES = [...new Set(window.OG_DEF_NAMES().concat(window.ogLibAll ? window.ogLibAll() : []))], P = pjNewPty(d), R = P.filter(x => x.r), no = R.filter(x => !pjNewAcc(x.r)).map(x => x.r), ph = pjStPhase(d.status);
    const row = (t, v) => v ? '<div><dt>' + t + '</dt><dd>' + v + '</dd></div>' : '';
    return '<div class="pj-q">چه کسانی از تیم خودتان در این پروژه‌اند؟ <small>هر نفر با سمتش دعوت می‌شود و دسترسی‌اش از همان سمت می‌آید. خودتان مدیر این پروژه می‌شوید؛ بقیه را بعداً هم می‌شود اضافه کرد.</small></div>'
      + '<datalist id="pjRoleDL">' + ROLES.map(r => '<option value="' + esc(r) + '">').join('') + '</datalist>'
      + '<div class="pjw-rows">' + d.ppl.map((x, i) => '<div class="pjw-r"><input type="text" data-pjw="ppl|' + i + '|n" value="' + esc(x.n) + '" placeholder="نام و نام خانوادگی" aria-label="نام" data-list="pjPartyNames" autocomplete="off"><input type="text" data-pjw="ppl|' + i + '|r" value="' + esc(x.r) + '" placeholder="سمت، مثلاً طراح سازه" aria-label="سمت" list="pjRoleDL" autocomplete="off"><button type="button" class="pjw-x" data-pjwdel="ppl|' + i + '" aria-label="برداشتن">' + PJ_I.x + '</button></div>').join('')
      + '<button type="button" class="pjw-add" data-pjwadd="ppl">+ نفر دیگر</button></div>'
      + '<section class="pjn-rv"><b>مرور</b><dl>' + row('پروژه', esc([d.name, d.type, d.city].filter(Boolean).join('، '))) + row('مرحله', esc(d.status) + (ph ? ' <em>' + esc(phT(ph)) + '</em>' : ''))
      + row('پیش‌برنده', PJN_LEAD.find(x => x[0] === d.lead)[1]) + row('طرف‌ها', P.map(x => '<span>' + esc(PJN_T[x.t] + ': ' + x.n) + (x.r ? ' <small>نماینده: ' + esc(x.r) + '</small>' : '') + '</span>').join('')) + '</dl>'
      + (no.length ? '<p class="pj-hint">' + esc(no.join('، ')) + ' هنوز در سایت حساب ندارد. بعد از ساختن پروژه، با یک دکمه در فهرست اعضا برایش حساب بسازید.</p>' : '') + '</section>' + pjNewDL();
  }
  function pjNewHtml(){
    const d = pjNewD(), st = pjSt.step;
    return '<div class="pj-steps">' + ['پروژه', 'راهبر و طرف‌ها', 'تیم ما و ساختن'].map((t, i) => '<span class="' + (i + 1 === st ? 'on" aria-current="step' : i + 1 < st ? 'done' : '') + '"><i>' + toFa(i + 1) + '</i>' + t + '</span>').join('') + '</div>'
      + (st === 1 ? pjNew1(d) : st === 2 ? pjNew2(d) : pjNew3(d))
      + '<div class="pj-save">' + (st < 3 ? '<button type="button" class="pj-pri" data-pjstep="' + (st + 1) + '">ادامه</button>' : '<button type="button" class="pj-pri" data-pjcreate="1">ساختن پروژه</button>')
      + (st > 1 ? '<button type="button" class="pj-sec" data-pjstep="' + (st - 1) + '">قبلی</button>' : '<button type="button" class="pj-sec" data-pjv="list">انصراف</button>') + '</div>';
  }

  /* ---- رفتار ---- */
  const pjNewEl = a => document.querySelector('#pjBody [data-pjw="' + a + '"]');
  /* چه چیزی از این قدم کم است؟ همان خانه نشان داده می‌شود؛ true یعنی کامل است */
  function pjNewStepOk(d, st){
    if(st === 1){ if(!d.name){ needField(document.querySelector('#pjBody [data-pjf="name"]'), 'نام پروژه را بنویسید'); return false; }
      if(!d.status){ needField(document.querySelector('#pjBody .pj-pk-status .pj-pkb'), 'مرحلهٔ فعلی پروژه را انتخاب کنید'); return false; }
      const c = pjBlks(d).map(b => b.c); if(c.some((x, i) => c.indexOf(x) !== i)){ showDialog('warn', 'کد تکراری', 'هر بلوک کد یکتا می‌خواهد.'); return false; } }
    if(st === 2){ const seen = new Set(), me = nameKey(activeUserName());
      for(let i = 0; i < d.pty.length; i++){ const x = d.pty[i], k = nameKey(x.r || ''); if(!k) continue; const el = pjNewEl('pty|' + i + '|r');
        if(!x.n){ needField(pjNewEl('pty|' + i + '|n'), 'نام شرکت یا تیم را بنویسید'); return false; }
        if(k === me){ needField(el, 'خودتان مدیر این پروژه‌اید؛ نفر دیگری از این شرکت را بنویسید'); return false; }
        if(seen.has(k)){ needField(el, 'این نفر نمایندهٔ طرف دیگری هم هست'); return false; } seen.add(k);
        if(personNameIssue(x.r)){ needField(el, 'نام و نام خانوادگی را کامل بنویسید'); return false; } } }
    if(st === 3) for(let i = 0; i < d.ppl.length; i++) if(d.ppl[i].n && personNameIssue(d.ppl[i].n)){ needField(pjNewEl('ppl|' + i + '|n'), 'نام و نام خانوادگی را کامل بنویسید'); return false; }
    return true;
  }
  document.addEventListener('change', e => { const c = e.target; if(!c.matches || !c.matches('#pjBody [data-pjnmod]')) return; const d = pjNewRead(); pjNewModSet(d, c.dataset.pjnmod, c.checked); pjPaint(); });
  document.addEventListener('toggle', e => { const f = e.target; if(f.matches && f.matches('#pjBody [data-pjnf]')) pjNewD().op[f.dataset.pjnf] = f.open; }, true);
  /* کلیک‌های فرم پروژهٔ تازه؛ از pjClick صدا زده می‌شود. true یعنی همین‌جا انجام شد */
  function pjNewClick(t){
    const g = a => t.closest('[' + a + ']'); let x;
    if(g('data-pjpk')){ setTimeout(() => { pjNewRead(); pjPaint(); }, 0); return true; }     /* نوع یا مرحله انتخاب شد: بخش‌ها دنبالش می‌آیند */
    if(x = g('data-pjnlead')){ const d = pjNewRead(); d.lead = x.dataset.pjnlead; if(d.lead !== 'std' && !d.pty.some(p => p.t === 'emp')) d.pty.unshift({n: '', t: 'emp', d: '', r: ''}); pjPaint(); return true; }
    if(x = g('data-pjpre')){ const d = pjNewRead(), on = new Set(PJ_PRESET[x.dataset.pjpre]); PJ_MODS.forEach(m => pjNewModSet(d, m.k, on.has(m.k))); pjPaint(); return true; }
    if(g('data-pjimpgo')){ const d = pjNewRead(); d.pty = d.pty.filter(p => p.n || p.r); document.querySelectorAll('#pjBody [data-pjimp]:checked').forEach(c => { if(!d.pty.some(p => nameKey(p.n) === nameKey(c.dataset.pjimp))) d.pty.push({n: c.dataset.pjimp, t: c.dataset.pjimpt, d: '', r: ''}); }); pjPaint(); return true; }
    if(x = g('data-pjwadd')){ const d = pjNewRead(), k = x.dataset.pjwadd, L = k === 'ppl' ? d.ppl : d.pty; L.push(k === 'ppl' ? {n: '', r: ''} : {n: '', t: k, d: '', r: ''}); pjPaint(); const el = pjNewEl((k === 'ppl' ? 'ppl|' : 'pty|') + (L.length - 1) + '|n'); if(el) el.focus(); return true; }
    if(x = g('data-pjwdel')){ const d = pjNewRead(), [k, i] = x.dataset.pjwdel.split('|'); d[k].splice(+i, 1); if(k === 'ppl' && !d.ppl.length) d.ppl.push({n: '', r: ''}); pjPaint(); return true; }
    if(x = g('data-pjstep')){ const d = pjNewRead(), to = +x.dataset.pjstep; if(to > pjSt.step && !pjNewStepOk(d, pjSt.step)) return true; pjSt.step = to; pjPaint(); const b = document.getElementById('pjBody'); b.scrollTop = 0; return true; }
    if(x = g('data-pjcreate')){ const d = pjNewRead(); if(pjNewStepOk(d, 3)) pjNewMake(d, x); return true; }
    return false;
  }

  /* ---- ساختن ---- */
  async function pjNewMake(d, btn){
    const id = 'p' + Date.now().toString(36), me = activeUserName(), num = k => parseInt(toEn(String(d[k] || '')), 10) || 0, up = num('floorsUp'), dn = num('floorsDown'), per = num('unitsPer');
    const pty = pjNewPty(d), of = t => pty.filter(x => x.t === t).map(x => x.n);
    const p = {id, name: d.name, type: d.type, status: d.status, province: d.province, city: d.city, employer: of('emp'), consultant: of('cons'), contractor: of('ctr'), floorsUp: up, floorsDown: dn, unitsPer: per,
      mods: Object.assign({}, d.mods), floors: up && !pjBlks(d).length ? pjFloorsGen(up, dn, per, true) : null, blocks: pjBlks(d), created: todayShamsi(), by: me, posLib: true, seed: {pty, lead: d.lead, chart: 1, phase: pjStPhase(d.status)}};
    Object.keys(p).forEach(k => { const v = p[k]; if(!v || (Array.isArray(v) && !v.length)) delete p[k]; });
    const ok = await pjSaveBtn(btn, async () => {
      await pjSaveReg(p); await pjSaveMem({pid: id, name: me, role: '', level: 1, state: PJ_ST_ON, by: me}, null);
      try{ await pjSeedGo(p); }catch(e){ console.warn('seed', e); }
      for(const x of d.ppl) if(x.n && nameKey(x.n) !== nameKey(me) && !pjMemOf(id, x.n)) await pjNewInvite(id, x.n, x.r);
    }, 'پروژهٔ «' + p.name + '» ساخته شد');
    if(ok){ pjSt.draft = null; pjSt.v = 'mem'; pjSt.pid = id; pjSt.made = id; pjPaint(); }
  }
  /* دعوت؛ کسی که هنوز حساب ندارد فقط در فهرست اعضا می‌ماند تا حسابش ساخته شود */
  const pjNewInvite = (pid, n, role) => { const a = pjNewAcc(n); return a ? pjInvite(pid, a, role || '', 3) : pjSaveMem({pid, name: n, role: role || '', level: 3, state: PJ_ST_INV, by: activeUserName()}, null); };
  /* آنچه در خودِ پروژهٔ تازه می‌نشیند: نقش کارفرما، پروندهٔ طرف‌ها و اتصال نماینده به تیمش (پیش از دعوت، تا هیچ نماینده‌ای بی‌تیم وارد نشود).
     همان لحظهٔ ساختن با سرآیند آن پروژه نوشته می‌شود؛ اگر نشد، seed می‌ماند و با اولین ورود مدیر به آن پروژه از همین تابع انجام می‌شود. */
  async function pjSeedGo(p){
    const s = p.seed || {}, P = (s.pty || []).filter(x => x && x.n), here = PJ.cur === p.id, by = activeUserName(), at = Date.now(), rows = [], add = (kind, value) => rows.push({kind, value, project_id: p.id});
    if(s.phase){ const c = {off: phInit(s.phase, p.mods), phase: s.phase, use: '', by, at}; if(here) await fxPut(MOD_K, 'cfg', c); else add(MOD_K, 'cfg¦' + JSON.stringify(c)); }     /* بخش‌های مرحله (PH_SC) */
    if(s.lead && s.lead !== 'std'){ const R = axpPatch(partyRoleOf(s.lead), 'emp'); if(here) await window.coRuleSet(R); else{ Object.keys(R).forEach(k => { if(R[k] === null) delete R[k]; }); add('قوانین سامانه', 'cfg¦' + JSON.stringify({v: R, by, at})); } }
    P.forEach(x => { if(!(here && ctrContactOf(x.n))){ const c = {}; if(x.t !== 'ctr'){ c.t = x.t; const ro = pjPtyRole(x); if(ro) c.ro = ro; } if(x.d) c.d = x.d; if(Object.keys(c).length) add(CTR_CONTACT_KIND, x.n + '¦' + JSON.stringify(c)); }
      if(x.r && x.t in PJN_REP){ const r = pjNewAcc(x.r) || x.r; add(EXT_KIND, r + '¦' + x.n + '¦' + x.t); add(CO_MGR_KIND, r + '¦' + x.n); } });
    if(rows.length) await supaFetchRaw('lists?on_conflict=kind,value', {method: 'POST', headers: {'x-pm-project': p.id, 'Prefer': 'resolution=ignore-duplicates'}, body: rows});
    for(const x of P) if(x.r && x.t in PJN_REP && !pjMemOf(p.id, x.r)) await pjNewInvite(p.id, x.r, PJN_REP[x.t]);
    const q = Object.assign({}, PJ.all.get(p.id) || p, {seed: s.chart ? {chart: 1} : undefined}); await pjSaveReg(q);
  }
