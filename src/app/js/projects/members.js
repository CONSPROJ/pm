  /* ---- اعضا ---- */
  function pjMemHtml(){
    const p = PJ.all.get(pjSt.pid) || pjCur();
    const L = PJ.mem.filter(m => m.pid === p.id);
    const stName = s => s === PJ_ST_ON ? 'عضو' : s === PJ_ST_INV ? 'منتظر پذیرش' : s === PJ_ST_NO ? 'رد کرد' : s;
    let names = []; try{ names = listNames(); }catch(e){}
    const have = new Set(L.map(m => nameKey(m.name)));
    let h = '<div class="pj-pn">' + pjCoverHtml(p, 'pj-av') + '<b>' + esc(p.name || '') + '</b></div>';
    if(p.id === 'p1') h += '<p class="pj-hint">همهٔ کاربران فعلی سامانه عضو پروژهٔ اصلی‌اند؛ دعوت در اینجا فقط سمتِ مخصوص همین پروژه را ثبت می‌کند.</p>';
    h += '<div class="pj-inv"><div class="pj-sh2">دعوت عضو تازه</div><div class="pj-gr">'
      + '<label class="pj-fl w2"><span>شخص</span><input type="text" id="pjInvName" list="pjInvNames" placeholder="نام کاربر سامانه" autocomplete="off"><datalist id="pjInvNames">' + names.filter(n => !have.has(nameKey(n))).map(n => '<option value="' + esc(n) + '">').join('') + '</datalist></label>'
      + '<label class="pj-fl"><span>سمت در این پروژه</span><input type="text" id="pjInvRole" placeholder="مثلاً مهندس اجرا" list="pjInvRoles"><datalist id="pjInvRoles">' + (function(){ try{ return window.ogPosNames ? window.ogPosNames() : []; }catch(e){ return []; } })().map(r => '<option value="' + esc(r) + '">').join('') + '</datalist></label>'
      + '<label class="pj-fl"><span>نوع دسترسی</span><select id="pjInvLv">' + window.lvOptGroups(3) + '</select></label>'
      + '</div><button type="button" class="pj-pri" data-pjinv="1">' + PJ_I.mail + 'فرستادن دعوت</button><p class="pj-hint">دعوت به کارتابل و «پروژه‌ها»ی آن شخص می‌رود؛ پس از پذیرش، با همین سمت وارد پروژه می‌شود.</p></div>';
    h += '<div class="pj-sh2">اعضا<em>' + toFa(L.length) + '</em></div>' + (L.length ? '<div class="pj-list">' + L.map(m =>
      '<div class="pj-row mem st-' + (m.state === PJ_ST_ON ? 'on' : m.state === PJ_ST_INV ? 'inv' : 'no') + '"><span class="pj-ava">' + avatarHtml(m.name, 'sm', true) + '</span><span class="pj-rx"><b>' + esc(m.name) + '</b><small>' + esc([m.role || 'بدون سمت', m.level === 1 ? 'مدیر سامانه' : m.level === 4 ? 'فقط مشاهده' : ''].filter(Boolean).join(' · ')) + '</small></span>'
      + '<span class="pj-stt">' + esc(stName(m.state)) + '</span><button type="button" class="pj-rm" data-pjmrm="' + esc(m.name) + '" aria-label="برداشتن">' + PJ_I.x + '</button></div>').join('') + '</div>'
      : '<div class="pj-empty">هنوز کسی دعوت نشده است.</div>');
    return h;
  }
  /* ---- بخش‌ها ---- */
  function pjModsHtml(){
    const p = PJ.all.get(pjSt.pid) || pjCur(); const M = p.mods || {};
    return '<div class="pj-pn">' + pjCoverHtml(p, 'pj-av') + '<b>' + esc(p.name || '') + '</b></div>'
      + '<p class="pj-hint">بخش خاموش از منوها، میز کار، گزارش‌ها و دکمهٔ + همین پروژه برداشته می‌شود؛ داده‌هایش پاک نمی‌شود و هر وقت روشن شود برمی‌گردد. دسترسی هر نفر به بخش‌های روشن از «مدیریت کاربران ← دسترسی‌ها» تنظیم می‌شود.</p>'
      + '<div class="pj-mods">' + PJ_MODS.map(m => '<label class="pj-md"><input type="checkbox" data-pjmod="' + m.k + '"' + (M[m.k] !== false ? ' checked' : '') + '><span class="pj-sw"></span><span class="pj-mx"><b>' + m.t + (m.core ? '<em>پایه</em>' : '') + '</b><small>' + m.d + '</small></span></label>').join('') + '</div>'
      + '<div class="pj-save"><button type="button" class="pj-pri" data-pjsave="mods">ذخیرهٔ بخش‌ها</button><button type="button" class="pj-sec" data-pjv="list">انصراف</button></div>';
  }
  /* ---- پروژهٔ تازه (سه قدم) ---- */
  const PJ_PRESET = {
    'کامل': PJ_MODS.map(m => m.k),
    'پایه': ['daily','tasks','admin','leave'],
    'کارگاه کوچک': ['daily','tasks','admin','crew','prc','hse','leave'],
    'طراحی (فاز ۱ و ۲)': ['tasks','admin','leave']
  };
  /* رشته یا تخصص طرف از فهرست، بنا به نوع طرف: طراح و مشاور ← رشته‌ها و زیرشاخه‌ها؛ پیمانکار ← تخصص‌های اجرایی؛ تأمین‌کننده ← گروه کالا؛ کارفرما ← ندارد */
  const PJ_TRADES = ['گودبرداری و پایدارسازی', 'اسکلت بتنی', 'اسکلت فلزی', 'قالب‌بندی', 'آرماتوربندی', 'بتن‌ریزی', 'بنایی و سفت‌کاری', 'گچ و خاک', 'کاشی و سرامیک', 'سنگ‌کاری', 'نما', 'نازک‌کاری', 'عایق‌کاری',
    'تأسیسات مکانیکی', 'تأسیسات الکتریکال', 'لوله‌کشی', 'کانال‌کشی و تهویه', 'اطفای حریق', 'آسانسور', 'درب و پنجره', 'کابینت و دکوراسیون', 'نقاشی', 'محوطه‌سازی', 'سقف کاذب', 'اپوکسی و کفپوش'];
  const PJ_SUPPLY = ['مصالح ساختمانی', 'میلگرد و فولاد', 'بتن آماده', 'سیمان', 'تجهیزات مکانیکی', 'تجهیزات برقی', 'آسانسور', 'نما و سنگ', 'کاشی و سرامیک', 'درب و پنجره', 'ماشین‌آلات و اجاره', 'سایر'];
  function pjSpecOpts(t){
    if(t === 'cons'){ const L = []; try{ (typeof DS_TREE !== 'undefined' ? DS_TREE : []).forEach(([m, subs]) => { L.push([m, m]); subs.forEach(x => L.push([x, '— ' + x])); }); }catch(e){} L.push(['نظارت عالیه', 'نظارت عالیه'], ['نظارت مقیم', 'نظارت مقیم'], ['مدیریت طرح', 'مدیریت طرح']); return L; }
    if(t === 'ctr'){ const S = new Set(PJ_TRADES); try{ const sl = document.getElementById('skillList'); if(sl) Array.from(sl.options).forEach(o => o.value && S.add(o.value)); }catch(e){} return Array.from(S).map(x => [x, x]); }
    if(t === 'sup') return PJ_SUPPLY.map(x => [x, x]);
    return [];
  }
  function pjSpecSel(x, i){
    const L = pjSpecOpts(x.t); if(!L.length) return '<span class="pjw-nospec">—</span><input type="hidden" data-pjw="pty|' + i + '|d" value="">';
    const has = !x.d || L.some(o => o[0] === x.d);
    return '<select data-pjw="pty|' + i + '|d"><option value="">' + (x.t === 'cons' ? 'رشته…' : x.t === 'sup' ? 'گروه کالا…' : 'تخصص…') + '</option>' + (has ? '' : '<option selected>' + esc(x.d) + '</option>')
      + L.map(o => '<option value="' + esc(o[0]) + '"' + (o[0] === x.d ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select>';
  }
  document.addEventListener('change', e => { const t = e.target; if(!t.matches || !t.matches('#pjBody [data-pjw$="|t"]') || !pjSt.draft) return; pjReadForm(pjSt.draft); const i = +t.dataset.pjw.split('|')[1]; if(pjSt.draft.pty && pjSt.draft.pty[i]) pjSt.draft.pty[i].d = ''; pjPaint(); });
  function pjNewHtml(){
    const d = pjSt.draft && pjSt.draft.__new ? pjSt.draft : (pjSt.draft = {__new:1, id:'', name:'', type:PJ_TYPES[0], status:'تجهیز کارگاه', mods:{}, floorsUp:'', floorsDown:'', unitsPer:'', start:'', city:''});
    const st = pjSt.step;
    const dots = '<div class="pj-steps">' + ['نوع پروژه','بخش‌ها','اطلاعات پایه','تیم و طرف‌ها'].map((t, i) => '<span class="' + (i + 1 === st ? 'on' : i + 1 < st ? 'done' : '') + '"><i>' + toFa(i + 1) + '</i>' + t + '</span>').join('') + '</div>';
    let h = dots;
    if(st === 1){
      h += '<div class="pj-q">این پروژه چیست؟</div><div class="pj-gr">' + pjFieldHtml({k:'name', t:'نام پروژه', req:1, w:2}, d.name) + '</div>'
        + '<div class="pj-chips">' + PJ_TYPES.map(t => '<button type="button" class="' + (d.type === t ? 'on' : '') + '" data-pjtype="' + esc(t) + '">' + esc(t) + '</button>').join('') + '</div>'
        + '<div class="pj-q">پروژه در چه مرحله‌ای است؟ <small>بخش‌های سایت بنا به مرحله روشن می‌شوند (طراحی: بدون گزارش کارگاه، انبار، کارگری…). بعداً از «بخش‌های فعال پروژه» عوض می‌شود.</small></div>'
        + '<div class="pj-chips">' + (window.MOD_PH || []).map(([k, t]) => '<button type="button" class="' + ((d.phase || 'build') === k ? 'on' : '') + '" data-pjph="' + k + '">' + esc(t) + '</button>').join('') + '</div>';
    }else if(st === 2){
      const on = k => d.mods[k] !== false;
      h += '<div class="pj-q">چه بخش‌هایی در سایت این پروژه باشد؟</div><div class="pj-chips sm">' + Object.keys(PJ_PRESET).map(k => '<button type="button" data-pjpre="' + k + '">' + k + '</button>').join('') + '</div>'
        + '<div class="pj-mods">' + PJ_MODS.map(m => '<label class="pj-md"><input type="checkbox" data-pjnmod="' + m.k + '"' + (on(m.k) ? ' checked' : '') + '><span class="pj-sw"></span><span class="pj-mx"><b>' + m.t + (m.core ? '<em>پایه</em>' : '') + '</b><small>' + m.d + '</small></span></label>').join('') + '</div>';
    }else if(st === 4){
      /* پروژه از صفر: افراد (با سمت در چارت) و طرف‌ها (پیمانکار، تیم طراحی/مشاور، کارفرما، تأمین‌کننده) همین‌جا تعریف می‌شوند */
      d.ppl = d.ppl || [{n: '', r: ''}]; d.pty = d.pty || [{n: '', t: 'cons', d: ''}];
      const TY = [['ctr', 'پیمانکار'], ['cons', 'تیم طراحی / مشاور'], ['emp', 'کارفرما'], ['sup', 'تأمین‌کننده']];
      /* همهٔ سمت‌های کاتالوگ (پایه + کتابخانه)؛ پروژهٔ تازه همین کاتالوگ کامل را دارد */
      const ROLES = [...new Set(window.OG_DEF_NAMES().concat(window.ogLibAll ? window.ogLibAll() : []))];
      /* طرف‌های پروژهٔ فعلی خودکار پیشنهاد نمی‌شوند؛ فقط اگر خودتان انتخاب کنید از پروژهٔ دیگر می‌آیند */
      const cur = pjCur(), imp = [], seenI = new Set(d.pty.map(x => nameKey(x.n)));
      const addI = o => { if(!o || !o.name || seenI.has(nameKey(o.name))) return; seenI.add(nameKey(o.name)); imp.push(o); };
      try{ ctrContacts.forEach(addI); }catch(e){}
      try{ const dl = document.getElementById('contractorList'); if(dl) Array.from(dl.options).forEach(o => addI({name: o.value, t: 'ctr'})); }catch(e){}
      h += '<div class="pj-q">چه کسانی در این پروژه‌اند؟ <small>هر نفر با سمتش دعوت می‌شود و دسترسی‌اش از همین سمت تعیین می‌شود.</small></div>'
        + '<datalist id="pjRoleDL">' + ROLES.map(r => '<option value="' + r + '">').join('') + '</datalist>'
        + '<div class="pjw-rows">' + d.ppl.map((x, i) => '<div class="pjw-r"><input type="text" data-pjw="ppl|' + i + '|n" value="' + esc(x.n) + '" placeholder="نام و نام خانوادگی" data-list="pjPartyNames" autocomplete="off"><input type="text" data-pjw="ppl|' + i + '|r" value="' + esc(x.r) + '" placeholder="سمت (مثلاً طراح سازه)" list="pjRoleDL" autocomplete="off"><button type="button" class="pjw-x" data-pjwdel="ppl|' + i + '">×</button></div>').join('')
        + '<button type="button" class="pjw-add" data-pjwadd="ppl">+ نفر دیگر</button></div>'
        + '<div class="pj-q">طرف‌های پروژه <small>تیم‌های طراحی و مشاوران، پیمانکاران، کارفرما — هر کدام کارت خودش را می‌گیرد.</small></div>'
        + '<div class="pjw-rows">' + d.pty.map((x, i) => '<div class="pjw-r three"><input type="text" data-pjw="pty|' + i + '|n" value="' + esc(x.n) + '" placeholder="نام شرکت یا تیم" autocomplete="off"><select data-pjw="pty|' + i + '|t">' + TY.map(([k, t]) => '<option value="' + k + '"' + (x.t === k ? ' selected' : '') + '>' + t + '</option>').join('') + '</select>' + pjSpecSel(x, i) + '<button type="button" class="pjw-x" data-pjwdel="pty|' + i + '">×</button></div>').join('')
        + '<button type="button" class="pjw-add" data-pjwadd="pty">+ طرف دیگر</button></div>'
        + (imp.length ? '<details class="pjw-imp"><summary>آوردن طرف از پروژهٔ «' + esc(cur.name || 'فعلی') + '» <small>' + toFa(imp.length) + ' مورد · فقط آنچه انتخاب کنید</small></summary><div class="pjw-impl">'
          + imp.slice(0, 80).map(o => '<label><input type="checkbox" data-pjimp="' + esc(o.name) + '" data-pjimpt="' + esc(o.t || 'ctr') + '"><span>' + esc(o.name) + '</span><small>' + esc(({emp:'کارفرما', cons:'مشاور / طراح', own:'مالک', sup:'تأمین‌کننده'})[o.t] || 'پیمانکار') + '</small></label>').join('')
          + '</div><button type="button" class="pjw-add" data-pjimpgo="1">افزودن انتخاب‌شده‌ها</button></details>' : '') + pjNewDL();
    }else{
      h += '<div class="pj-q">چند اطلاعات پایه — بقیه را بعداً از «اطلاعات پروژه» کامل کنید.</div><div class="pj-gr">'
        + pjFieldHtml({k:'status', t:'وضعیت فعلی', opt:PJ_STATUS}, d.status) + pjFieldHtml({k:'start', t:'تاریخ شروع', ph:'از تقویم انتخاب کنید', date:1}, d.start)
        + pjFieldHtml({k:'province', t:'استان', opt:PJ_PROVINCES}, d.province) + pjFieldHtml({k:'city', t:'شهر', dl:'pjCities'}, d.city) + pjFieldHtml({k:'employer', t:'کارفرما', multi:1}, d.employer) + pjNewDL()
        + pjFieldHtml({k:'floorsUp', t:'طبقات روی زمین', num:1}, d.floorsUp) + pjFieldHtml({k:'floorsDown', t:'طبقات زیرزمین', num:1}, d.floorsDown)
        + pjFieldHtml({k:'unitsPer', t:'واحد در هر طبقه', num:1}, d.unitsPer) + pjFieldHtml({k:'units', t:'تعداد کل واحد', num:1}, d.units) + '</div>'
        /* پروژهٔ چندساختمانی (شهرک، مجتمع، چند کاربری): بلوک‌ها همین‌جا؛ طبقات و کدینگ هر بلوک از همین ساخته می‌شود */
        + '<p class="pj-hint" style="margin:14px 0 6px">تک‌ساختمان؟ همین طبقات بالا کافی است. شهرک، مجتمع یا چند کاربری؟ ساختمان‌ها و بلوک‌ها را پایین تعریف کنید (هر کدام کد، کاربری و طبقات خودش).</p>'
        + pjBlksHtml(d);
    }
    h += '<div class="pj-save">' + (st < 4 ? '<button type="button" class="pj-pri" data-pjstep="' + (st + 1) + '">ادامه</button>' : '<button type="button" class="pj-pri" data-pjcreate="1">ساختن پروژه</button>')
      + (st > 1 ? '<button type="button" class="pj-sec" data-pjstep="' + (st - 1) + '">قبلی</button>' : '<button type="button" class="pj-sec" data-pjv="list">انصراف</button>') + '</div>';
    return h;
  }
  function pjReadForm(d){
    try{ pjBlkRead(d); }catch(e){}
    document.querySelectorAll('#pjBody [data-pjw]').forEach(el => { const [g, i, f] = el.dataset.pjw.split('|'); if(!d[g] || !d[g][+i]) return; d[g][+i][f] = String(el.value || '').trim(); });
    /* برچسب تصاویر: نوع (واقعی، رندر، نقشه)، محل (نما، طبقه…) و فضا */
    document.querySelectorAll('#pjBody [data-pjimty]').forEach(el => { const i = +el.dataset.pjimty, T = d.imgTags = Array.isArray(d.imgTags) ? d.imgTags : [];
      const fl = (document.querySelector('#pjBody [data-pjimfl="' + i + '"]') || {}).value || '', z = String((document.querySelector('#pjBody [data-pjimz="' + i + '"]') || {}).value || '').trim();
      T[i] = {ty: el.value || '', fl, z}; Object.keys(T[i]).forEach(k => { if(!T[i][k]) delete T[i][k]; }); });
    if(Array.isArray(d.imgTags)){ d.imgTags.length = Math.min(d.imgTags.length, (d.images || []).length); for(let i = 0; i < d.imgTags.length; i++) if(!d.imgTags[i]) d.imgTags[i] = {}; if(!d.imgTags.some(x => x && Object.keys(x).length)) delete d.imgTags; }
    document.querySelectorAll('#pjBody [data-pjtags]').forEach(box => {
      const L = Array.from(box.querySelectorAll('.pj-tag')).map(t => t.dataset.v);
      const pend = String((box.querySelector('.pj-tagin') || {}).value || '').trim(); if(pend) pjArr(pend).forEach(n => { if(L.indexOf(n) === -1) L.push(n); });
      if(L.length) d[box.dataset.pjtags] = L; else delete d[box.dataset.pjtags];
    });
    document.querySelectorAll('#pjBody [data-pjf]').forEach(el => {
      const k = el.dataset.pjf; let v = String(el.value || '').trim();
      const f = PJ_F.reduce((a, g) => a || g.f.find(x => x.k === k), null) || {};
      if(f.num || /^(floorsUp|floorsDown|unitsPer|units)$/.test(k)) v = toEn(v).replace(/[,٬،\s]/g, '');
      if(v) d[k] = v; else delete d[k];
    });
  }
  function pjFlRead(d){
    if(!d || !d.__fl) return;
    document.querySelectorAll('#pjBody .pj-flr').forEach(r => { const f = d.__fl[+r.dataset.fi]; if(!f) return;
      f.label = r.querySelector('.pj-fl-lb').value.trim() || f.label; f.kind = r.querySelector('.pj-fl-kd').value;
      f.key = toEn(r.querySelector('.pj-fl-key').value.trim()) || f.key;
      f.units = toEn(r.querySelector('.pj-fl-un').value).split(/[،,\s]+/).map(x => x.trim()).filter(Boolean); });
  }
  function pjTagAdd(inp){
    const box = inp.closest('[data-pjtags]'); if(!box) return;
    const vals = pjArr(inp.value); if(!vals.length) return;
    /* شخص تازه فقط با نام و نام خانوادگی؛ نام‌های موجود در سامانه همان‌طور پذیرفته می‌شوند */
    if(box.dataset.pname === '1'){
      const bad = vals.filter(n => personNameIssue(n));
      if(bad.length){ inp.classList.add('pj-bad'); showDialog('warn', 'نام و نام خانوادگی', '«' + bad[0] + '» کامل نیست. نام و نام خانوادگی را با هم بنویسید (مثلاً «علی رضایی»)، یا از فهرست انتخاب کنید.'); return; }
      inp.classList.remove('pj-bad');
    }
    vals.forEach(n => { if(Array.from(box.querySelectorAll('.pj-tag')).some(t => nameKey(t.dataset.v) === nameKey(n))) return;
      const sp = document.createElement('span'); sp.className = 'pj-tag'; sp.dataset.v = n;
      sp.innerHTML = (pjIsPerson(n) ? avatarHtml(n, 'xs', true) : '') + '<b>' + esc(n) + '</b><button type="button" data-pjtagrm="1" aria-label="برداشتن">×</button>';
      box.insertBefore(sp, inp); });
    inp.value = ''; inp.placeholder = box.dataset.pname === '1' ? 'نفر دیگر…' : 'مورد دیگر…';
  }
  document.addEventListener('keydown', e => { const i = e.target; if(i && i.classList && i.classList.contains('pj-tagin') && (e.key === 'Enter' || e.key === '،' || e.key === ',')){ e.preventDefault(); pjTagAdd(i); } });
  document.addEventListener('change', e => { const i = e.target; if(i && i.classList && i.classList.contains('pj-tagin')) pjTagAdd(i); });
  document.addEventListener('focusout', e => { const i = e.target; if(i && i.classList && i.classList.contains('pj-tagin') && i.value.trim()){ const bx = i.closest('[data-pjtags]'); if(bx && bx.dataset.pname === '1') return; setTimeout(() => { if(i.isConnected && i.value.trim() && document.activeElement !== i) pjTagAdd(i); }, 250); } });
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-pjtagrm]'); if(b){ e.preventDefault(); e.stopPropagation(); b.closest('.pj-tag').remove(); } }, true);
  function pjInput(e){
    const el = e.target;
    if(el.dataset && el.dataset.pjf && el.closest('[data-pjf]')){ const f = PJ_F.reduce((a, g) => a || g.f.find(x => x.k === el.dataset.pjf), null) || {};
      if(f.money){ const raw = toEn(el.value).replace(/[^\d]/g, ''); el.value = raw ? toFa(Number(raw).toLocaleString('en')) : ''; } }
  }
  async function pjChange(e){
    if(e.target.id === 'pjLogoIn'){
      const f0 = (e.target.files || [])[0]; if(!f0) return; const d = pjSt.draft; pjReadForm(d); pjFlRead(d);
      const host = e.target.closest('.pj-lgu'); if(host) host.classList.add('busy');
      try{ let f = f0; try{ f = await upPrep(f0); }catch(er){} d.logo = await upEnqueue(() => upTry(f, null, 'design')); }
      catch(err){ showDialog('err', 'عکس بالا نرفت', friendlyErr(err)); }
      pjSt.draft = d; pjPaint(); return;
    }
    if(e.target.id === 'pjImgIn'){
      const files = Array.from(e.target.files || []).slice(0, 12); if(!files.length) return;
      const d = pjSt.draft; pjReadForm(d); pjFlRead(d);
      const host = e.target.closest('.pj-imadd'); if(host) host.classList.add('busy');
      try{
        for(const f0 of files){ let f = f0; try{ f = await upPrep(f0); }catch(er){} const u = await upEnqueue(() => upTry(f, null, 'design')); (d.images = d.images || []).push(u); }
      }catch(err){ showDialog('err', 'تصویر بالا نرفت', friendlyErr(err)); }
      pjSt.draft = d; pjPaint();
    }
  }
  async function pjClick(e){
    const t = e.target;
    if(t === e.currentTarget){ e.currentTarget.hidden = true; return; }
    if(t.closest('.pj-x')){ document.getElementById('pjModal').hidden = true; return; }
    const fr = t.closest('.pj-flr'), fd = pjSt.draft;
    if(fr && fd && t.closest('[data-flu],[data-flmv],[data-flrm]')){
      pjReadForm(fd); pjFlRead(fd); const i = +fr.dataset.fi, L = fd.__fl, f = L[i];
      const u = t.closest('[data-flu]'), mv = t.closest('[data-flmv]');
      if(u){ const n = Math.max(0, f.units.length + (+u.dataset.flu)); const base = /^\d+$/.test(f.key) ? +f.key * 100 : 0;
        if(n > f.units.length) f.units.push(base ? String(base + f.units.length + 1) : (f.key + '-' + (f.units.length + 1))); else f.units.pop(); }
      else if(mv){ const j = i + (+mv.dataset.flmv); if(j >= 0 && j < L.length){ L[i] = L[j]; L[j] = f; } }
      else L.splice(i, 1);
      pjPaint(); return;
    }
    const fa = t.closest('[data-fladd]');
    if(fa && fd){ pjReadForm(fd); pjFlRead(fd); const L = fd.__fl;
      if(fa.dataset.fladd === 'top'){ const mx = L.reduce((m, f) => /^\d+$/.test(f.key) ? Math.max(m, +f.key) : m, 0) + 1; const at = L.findIndex(f => /^\d+$/.test(f.key)); L.splice(at < 0 ? 0 : at, 0, {key: String(mx), label: 'طبقهٔ ' + toFa(mx), units: [], kind: ''}); }
      else { const mx = L.reduce((m, f) => /^B\d+$/i.test(f.key) ? Math.max(m, +f.key.slice(1)) : m, 0) + 1; L.push({key: 'B' + mx, label: 'B' + mx, units: [], kind: 'base'}); }
      pjPaint(); return; }
    if(t.closest('[data-pjlogorm]') && fd){ pjReadForm(fd); pjFlRead(fd); delete fd.logo; pjPaint(); return; }
    const v = t.closest('[data-pjv]'); if(v){ pjSt.v = v.dataset.pjv; pjSt.pid = v.dataset.pid || pjSt.pid || PJ.cur; pjSt.step = 1; if(pjSt.v !== 'info' && pjSt.v !== 'new') pjSt.draft = null; if(pjSt.v === 'info' && pjSt.draft && pjSt.draft.id !== pjSt.pid) pjSt.draft = null; if(pjSt.v === 'new' && !(pjSt.draft && pjSt.draft.__new)) pjSt.draft = null; pjPaint(); return; }
    const go = t.closest('[data-pjgo]'); if(go){ if(go.dataset.pjgo !== PJ.cur) pjSwitch(go.dataset.pjgo); return; }
    if(t.closest('[data-pjrep]')){ document.getElementById('pjModal').hidden = true; try{ homeOpenView('intro'); }catch(err){} return; }
    const acc = t.closest('[data-pjacc],[data-pjrej]');
    if(acc){ const pid = acc.dataset.pjacc || acc.dataset.pjrej, ok = !!acc.dataset.pjacc; const m = pjInvites().find(x => x.pid === pid); if(!m) return;
      acc.disabled = true; try{ await pjAnswer(m, ok); pjPaint();
        if(ok){ const go2 = await askConfirm('به پروژه پیوستید', 'همین حالا وارد «' + ((PJ.all.get(pid) || {}).name || '') + '» شوید؟', 'ورود به پروژه'); if(go2) pjSwitch(pid); } }
      catch(err){ acc.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(err)); } return; }
    /* تصاویر */
    const hu = t.closest('[data-pjhue]'); if(hu){ pjReadForm(pjSt.draft); pjFlRead(pjSt.draft); if(hu.dataset.pjhue === '') delete pjSt.draft.hue; else pjSt.draft.hue = +hu.dataset.pjhue; pjPaint(); return; }
    const hi = t.closest('[data-pjhueimg]'); if(hi){ pjReadForm(pjSt.draft); pjFlRead(pjSt.draft); const img = document.querySelector('#pjBody .pj-logo img'); hi.disabled = true;
      pjHueFromImg(img && img.currentSrc || img && img.src).then(v => { hi.disabled = false; if(v === null){ showDialog('warn', 'رنگ از عکس برداشته نشد', 'عکس پروفایل پروژه را بگذارید یا رنگ را از پالت انتخاب کنید.'); return; } pjSt.draft.hue = v; pjPaint(); try{ shrToast('رنگ پروژه از عکس برداشته شد؛ برای ثبت «ذخیره» را بزنید'); }catch(e){} }); return; }
    const cv = t.closest('[data-pjcov]'); if(cv){ pjReadForm(pjSt.draft); pjFlRead(pjSt.draft); pjSt.draft.cover = +cv.dataset.pjcov; pjPaint(); return; }
    const imr = t.closest('[data-pjimrm]'); if(imr){ pjReadForm(pjSt.draft); pjFlRead(pjSt.draft); const i = +imr.dataset.pjimrm; (pjSt.draft.images || []).splice(i, 1); if(Array.isArray(pjSt.draft.imgTags)) pjSt.draft.imgTags.splice(i, 1); if((pjSt.draft.cover || 0) >= (pjSt.draft.images || []).length) pjSt.draft.cover = 0; pjPaint(); return; }
    if(t.closest('[data-pjblkadd]')){ pjReadForm(pjSt.draft); const B = pjSt.draft.blocks = Array.isArray(pjSt.draft.blocks) ? pjSt.draft.blocks : [];
      const used = new Set(B.map(b => b.c)); let c = ''; for(let i = 0; i < 26 && !c; i++){ const x = String.fromCharCode(65 + i); if(!used.has(x)) c = x; } if(!c) c = 'B' + (B.length + 1);
      B.push({c, n: 'بلوک ' + c}); pjPaint(); return; }
    const brm = t.closest('[data-pjblkrm]'); if(brm){ pjReadForm(pjSt.draft); const b = (pjSt.draft.blocks || [])[+brm.dataset.pjblkrm]; if(!b) return;
      if(!(await askConfirm('حذف ' + (b.n || b.c), '«' + (b.n || b.c) + '» از ساختمان‌های پروژه برداشته شود؟ سوابق ثبت‌شده روی طبقه‌هایش دست نمی‌خورد.', 'حذف'))) return;
      pjSt.draft.blocks.splice(+brm.dataset.pjblkrm, 1); pjPaint(); return; }
    if(t.closest('[data-pjblkbulk]')){ pjReadForm(pjSt.draft);
      const m = fxModal('pjBlkBulk', 'افزودن چند بلوک مشابه', 'برای مجموعه‌هایی مثل ده‌ها ویلا یا چند برج یکسان: یک بار مشخصات را بنویسید، همه با شماره ساخته می‌شوند. بعد هر کدام جدا قابل ویرایش است.', '', false);
      const B0 = m.querySelector('.fx-bd');
      B0.innerHTML = '<div class="pj-bulk"><label>نام پایه<input data-bk="n" value="ویلا"></label><label>پیشوند کد<input data-bk="c" dir="ltr" value="V"></label><label>از شمارهٔ<input data-bk="s" inputmode="numeric" value="1"></label><label>تعداد<input data-bk="k" inputmode="numeric" value="10"></label>'
        + '<label>کاربری<select data-bk="use">' + PJ_USES.map(u => '<option' + (u === 'ویلا' ? ' selected' : '') + '>' + u + '</option>').join('') + '</select></label><label>طبقات روی زمین<input data-bk="up" inputmode="numeric" value="2"></label><label>زیرزمین<input data-bk="dn" inputmode="numeric" value="0"></label><label>واحد در طبقه<input data-bk="per" inputmode="numeric" value="0"></label></div>'
        + '<div class="mod-f"><small data-bkprev="1"></small><button type="button" class="mini go" data-bkgo="1">ساختن</button></div>';
      const val = k => (B0.querySelector('[data-bk="' + k + '"]') || {}).value || '', num = k => parseInt(toEn(val(k)).replace(/[^\d]/g, ''), 10) || 0;
      const prev = () => { const st = num('s') || 1, k = Math.min(200, num('k')); B0.querySelector('[data-bkprev]').textContent = k ? val('n') + ' ' + toFa(st) + ' (' + toEn(val('c')).toUpperCase() + st + ') تا ' + val('n') + ' ' + toFa(st + k - 1) : ''; };
      B0.oninput = prev; prev();
      B0.onclick = e2 => { if(!e2.target.closest('[data-bkgo]')) return; const st = num('s') || 1, k = Math.min(200, num('k')); if(!k) return;
        const B = pjSt.draft.blocks = Array.isArray(pjSt.draft.blocks) ? pjSt.draft.blocks : [], used = new Set(B.map(b => b.c)), pre = toEn(val('c')).replace(/[^A-Za-z0-9-]/g, '').toUpperCase() || 'B';
        let added = 0; for(let i = st; i < st + k; i++){ const c = pre + i; if(used.has(c)) continue; const o = {c, n: val('n') + ' ' + toFa(i), use: val('use')}; if(num('up')) o.up = num('up'); if(num('dn')) o.dn = num('dn'); if(num('per')) o.per = num('per'); B.push(o); added++; }
        m.remove(); pjPaint(); try{ shrToast(toFa(added) + ' بلوک اضافه شد؛ برای ثبت «ذخیرهٔ اطلاعات» را بزنید'); }catch(er){} };
      return; }
    if(t.closest('[data-pjgen]')){ const n = id => parseInt(toEn((document.getElementById(id) || {}).value || ''), 10) || 0;
      const up = n('pjGenUp'), dn = n('pjGenDn'), per = n('pjGenPer');
      if(!up){ showDialog('warn', 'تعداد طبقات', 'تعداد طبقات روی زمین را بنویسید.'); return; }
      pjReadForm(pjSt.draft); pjSt.draft.floorsUp = up; pjSt.draft.floorsDown = dn; pjSt.draft.unitsPer = per;
      pjSt.draft.__fl = pjFloorsGen(up, dn, per, true).map(f => Object.assign({kind:''}, f)); pjPaint(); return; }
    if(t.closest('[data-pjsave="info"]')){
      const d = pjSt.draft; pjReadForm(d);
      if(!d.name){ showDialog('warn', 'نام پروژه', 'نام پروژه را بنویسید.'); return; }
      pjFlRead(d);
      /* وضعیت تازه ← مرحلهٔ سامانه (طراحی/اجرا/تحویل) با تأیید */
      { const stOld = (PJ.all.get(d.id) || {}).status, ph = pjStPhase(d.status); if(d.id === PJ.cur && d.status !== stOld && ph && ph !== (window.__pjPhase || '') && window.pjPhaseApply){
          const lb = (window.MOD_PH.find(x => x[0] === ph) || [])[1] || ph; setTimeout(async () => { const re = await askConfirm('مرحلهٔ پروژه: ' + lb, 'وضعیت پروژه «' + d.status + '» شد. بخش‌های فعال پروژه (گزارش‌ها، کارگاه، اسناد…) هم متناسب با مرحلهٔ «' + lb + '» از نو تنظیم شوند؟ با «انصراف»، بخش‌ها همان که هست می‌ماند و فقط مرحله عوض می‌شود.', 'بله، تنظیم شود');
            try{ await window.pjPhaseApply(ph, !re); shrToast('مرحلهٔ پروژه: ' + lb); }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); } }, 900); } }
      /* بلوک‌ها: کد یکتا و خالی‌نبودن؛ با داشتن بلوک، طبقه‌ها از خود بلوک‌ها ساخته می‌شود */
      if(Array.isArray(d.blocks)){ const seen = new Set(); for(const b of d.blocks){ if(!b.c){ showDialog('warn', 'کد بلوک', 'برای «' + (b.n || 'بلوک') + '» کد کوتاه بنویسید (مثلاً A).'); return; } if(seen.has(b.c)){ showDialog('warn', 'کد تکراری', 'کد «' + b.c + '» دو بار آمده؛ هر بلوک کد یکتا می‌خواهد.'); return; } seen.add(b.c); if(!b.n) b.n = 'بلوک ' + b.c; }
        if(!d.blocks.length) delete d.blocks; }
      /* عوامل پروژه ← پرونده‌ها و چارت: هر طرف با نوع خودش (کارفرما، مشاور/ناظر، پیمانکار) ثبت می‌شود تا در گروه درست چارت بیاید */
      const pjPtySync = async () => { if(d.id !== PJ.cur) return; for(const [k, ty] of [['employer', 'emp'], ['consultant', 'cons'], ['supervisor', 'cons'], ['contractor', 'ctr']]){ for(const n0 of pjArr(d[k])){ const n = String(n0 || '').trim(); if(!n) continue;
          try{ const c = ctrContactOf(n) || {}; if(c.t === ty || (c.t && ty === 'ctr')) continue; await ctrContactSave(n, Object.assign({}, c, {t: ty})); }catch(e){} } }
        try{ ogRepaintChart(); }catch(e){} };
      if(pjBlks(d).length){ d.floors = null; delete d.__fl; d.updated = todayShamsi(); d.updatedBy = activeUserName(); await pjSaveBtn(t.closest('button'), async () => { await pjSaveReg(d); await pjPtySync(); }, 'اطلاعات پروژه ذخیره شد'); return; }
      const fl = (d.__fl || []).filter(f => f.key);
      d.floors = fl.length ? fl.map(f => { const o = {key: f.key, label: f.label || f.key, units: f.units}; if(f.kind) o.kind = f.kind; return o; }) : null;
      delete d.__fl;
      const per = parseInt(toEn((document.getElementById('pjGenPer') || {}).value || ''), 10); if(per) d.unitsPer = per;
      d.updated = todayShamsi(); d.updatedBy = activeUserName();
      await pjSaveBtn(t.closest('button'), async () => { await pjSaveReg(d); await pjPtySync(); }, 'اطلاعات پروژه ذخیره شد');
      return;
    }
    if(t.closest('[data-pjsave="mods"]')){
      const p = Object.assign({}, PJ.all.get(pjSt.pid)); const M = {};
      document.querySelectorAll('#pjBody [data-pjmod]').forEach(c => { if(!c.checked) M[c.dataset.pjmod] = false; });
      p.mods = M;
      await pjSaveBtn(t.closest('button'), () => pjSaveReg(p), 'بخش‌های پروژه ذخیره شد');
      if(p.id === PJ.cur){ try{ homeRender(); }catch(err){} try{ syncKindCaps(); }catch(err){} try{ if(window.wsRefresh) window.wsRefresh(); }catch(err){} }
      return;
    }
    if(t.closest('[data-pjinv]')){
      const nm = String(document.getElementById('pjInvName').value || '').trim(), role = String(document.getElementById('pjInvRole').value || '').trim(), lv = +document.getElementById('pjInvLv').value || 3;
      if(!nm){ showDialog('warn', 'شخص', 'نام کسی را که دعوت می‌کنید بنویسید یا انتخاب کنید.'); return; }
      let real = nm; try{ const L = listNames(); real = L.find(n => nameKey(n) === nameKey(nm)) || (typeof chatKey === 'function' ? L.find(n => chatKey(n) === chatKey(nm)) : '') || nm; }catch(err){}
      await pjSaveBtn(t.closest('button'), () => pjInvite(pjSt.pid, real, role, lv), 'دعوت برای ' + real + ' فرستاده شد');
      pjPaint(); return;
    }
    const mrm = t.closest('[data-pjmrm]'); if(mrm){ const m = pjMemOf(pjSt.pid, mrm.dataset.pjmrm); if(!m) return;
      if(!(await askConfirm('برداشتن از پروژه', m.name + ' دیگر به این پروژه دسترسی ندارد.', 'برداشتن'))) return;
      try{ await pjSaveMem(null, m); pjPaint(); }catch(err){ showDialog('err', 'انجام نشد', friendlyErr(err)); } return; }
    /* پروژهٔ تازه */
    const ph = t.closest('[data-pjph]'); if(ph){ pjReadForm(pjSt.draft); pjSt.draft.phase = ph.dataset.pjph;
      /* طراحی: بخش‌های اجرایی پروژه هم از پیش خاموش */ if(/^design/.test(ph.dataset.pjph)) ['daily', 'crew', 'prc', 'wh', 'qc', 'hse', 'mc', 'sp', 'leave'].forEach(k => { pjSt.draft.mods[k] = false; }); else ['daily', 'crew', 'prc', 'wh', 'qc', 'hse', 'mc', 'sp'].forEach(k => { delete pjSt.draft.mods[k]; });
      pjPaint(); return; }
    const ty = t.closest('[data-pjtype]'); if(ty){ pjReadForm(pjSt.draft); pjSt.draft.type = ty.dataset.pjtype; pjPaint(); return; }
    const pre = t.closest('[data-pjpre]'); if(pre){ const on = new Set(PJ_PRESET[pre.dataset.pjpre]); PJ_MODS.forEach(m => { pjSt.draft.mods[m.k] = on.has(m.k) ? true : false; }); pjPaint(); return; }
    const ig = t.closest('[data-pjimpgo]'); if(ig){ const d = pjSt.draft; pjReadForm(d); d.pty = (d.pty || []).filter(x => x.n);
      document.querySelectorAll('#pjBody [data-pjimp]:checked').forEach(c => { if(!d.pty.some(x => nameKey(x.n) === nameKey(c.dataset.pjimp))) d.pty.push({n: c.dataset.pjimp, t: c.dataset.pjimpt === 'own' ? 'emp' : (c.dataset.pjimpt || 'ctr'), d: ''}); });
      if(!d.pty.length) d.pty.push({n: '', t: 'cons', d: ''}); pjPaint(); return; }
    const wa = t.closest('[data-pjwadd]'); if(wa){ const d = pjSt.draft; pjReadForm(d); d[wa.dataset.pjwadd].push(wa.dataset.pjwadd === 'ppl' ? {n: '', r: ''} : {n: '', t: 'cons', d: ''}); pjPaint(); return; }
    const wd = t.closest('[data-pjwdel]'); if(wd){ const d = pjSt.draft; pjReadForm(d); const [g, i] = wd.dataset.pjwdel.split('|'); d[g].splice(+i, 1); if(!d[g].length) d[g].push(g === 'ppl' ? {n: '', r: ''} : {n: '', t: 'cons', d: ''}); pjPaint(); return; }
    const stp = t.closest('[data-pjstep]'); if(stp){ const d = pjSt.draft; pjReadForm(d);
      document.querySelectorAll('#pjBody [data-pjnmod]').forEach(c => { d.mods[c.dataset.pjnmod] = c.checked; });
      if(pjSt.step === 1 && +stp.dataset.pjstep > 1 && !d.name){ showDialog('warn', 'نام پروژه', 'نام پروژه را بنویسید.'); return; }
      pjSt.step = +stp.dataset.pjstep; pjPaint(); return; }
    if(t.closest('[data-pjcreate]')){
      const d = pjSt.draft; pjReadForm(d);
      const id = 'p' + Date.now().toString(36);
      const M = {}; PJ_MODS.forEach(m => { if(d.mods[m.k] === false) M[m.k] = false; });
      const up = parseInt(d.floorsUp, 10) || 0, dn = parseInt(d.floorsDown, 10) || 0, per = parseInt(d.unitsPer, 10) || 0;
      const p = {id, name: d.name, type: d.type, status: d.status, start: d.start || '', province: d.province || '', city: d.city || '', employer: d.employer || '', floorsUp: d.floorsUp || '', floorsDown: d.floorsDown || '', unitsPer: per || '', units: d.units || '',
        mods: M, floors: up ? pjFloorsGen(up, dn, per, true) : null, blocks: (Array.isArray(d.blocks) ? d.blocks.filter(b => b && b.c) : []), created: todayShamsi(), by: activeUserName(), posLib: true, phase: d.phase || 'build',
        /* طرف‌ها همین‌جا ذخیره نمی‌شوند (آن موقع پروژهٔ فعلی پروژهٔ دیگری است)؛ با اولین ورود به پروژهٔ تازه در همان پروژه ثبت می‌شوند */
        seed: (d.pty || []).filter(x => x.n).length ? {pty: (d.pty || []).filter(x => x.n)} : undefined};
      p.seed = Object.assign({}, p.seed || {}, {phase: d.phase || 'build', chart: 1});
      Object.keys(p).forEach(k => { if(p[k] === '') delete p[k]; });
      const ok = await pjSaveBtn(t.closest('button'), async () => { await pjSaveReg(p); await pjSaveMem({pid: id, name: activeUserName(), role: '', level: 1, state: PJ_ST_ON, by: activeUserName()}, null);
        /* تیم: هر نفر با سمتش دعوت می‌شود؛ طرف‌ها پرونده (کارت) می‌گیرند */
        for(const x of (d.ppl || []).filter(x => x.n && nameKey(x.n) !== nameKey(activeUserName()))){ try{ await pjSaveMem({pid: id, name: x.n, role: x.r || '', state: PJ_ST_INV, by: activeUserName()}, null); }catch(e){} }
      }, 'پروژهٔ «' + p.name + '» ساخته شد');
      if(ok){ pjSt.draft = null; pjSt.v = 'mem'; pjSt.pid = id; pjPaint(); }
      return;
    }
  }
  const pjPtyRole = x => x.t === 'cons' ? (/طراح/.test(x.d || '') || !x.d ? 'طراح' + (x.d ? ' ' + x.d.replace(/^طراح(ی)?\s*/, '') : '') : 'مشاور ' + x.d) : undefined;
  /* بعد از بارگذاری داده‌های هر پروژه (یک بار در هر نشست) —
     ۱) پروژهٔ تازه: طرف‌هایی که هنگام ساختن تعریف شدند، حالا در خود همین پروژه ثبت می‌شوند؛
     ۲) به‌روزرسانی دسترسی‌ها با قالب تازهٔ سمت‌ها (فقط افزودنی) و روشن شدن حالت سمت‌محور اگر کسی اجازه‌ای از دست ندهد. */
  const OG_TPL_VER = '4';
  window.pjAfterLoad = function(){
    if(window.pjAfterLoad.done) return; window.pjAfterLoad.done = true;
    setTimeout(async () => {
      let adm = false; try{ adm = isAdminUser(); }catch(e){} if(!adm) return;
      const p = pjCur();
      if(p && p.id && p.id !== 'p1' && p.seed && PJ.cur === p.id){
        try{ if(p.seed.phase){ const P0 = (window.MOD_PH || []).find(x => x[0] === p.seed.phase); await fxPut('ماژول‌های پروژه', 'cfg', {off: P0 ? P0[2].slice() : [], phase: p.seed.phase, use: '', by: activeUserName(), at: Date.now()}); try{ window.modLoad && window.modLoad(true); }catch(e){} } }catch(e){ console.warn('seed phase', e); }
        const openChart = !!p.seed.chart;
        try{ for(const x of (p.seed.pty || [])){ if(!x || !x.n) continue; await ctrContactSave(x.n, Object.assign({}, ctrContactOf(x.n) || {}, {t: x.t, d: x.d || undefined, ro: pjPtyRole(x)})); }
          const q = Object.assign({}, p); delete q.seed; await pjSaveReg(q); }catch(e){ console.warn('seed', e); }
        /* بعد از ساختن پروژه: چارت سازمانی باز می‌شود تا همه جایگاه و سمت بگیرند (دسترسی‌ها از سمت می‌آید) */
        if(openChart) setTimeout(() => { try{ window.ogSetupStart ? window.ogSetupStart() : window.ogDeskOpen(); shrToast('پروژه آماده است؛ گروه‌ها و تیم‌ها را در چارت بچینید. اعضا در اولین ورود اطلاعات و جایگاهشان را تکمیل می‌کنند'); }catch(e){} }, 800);
      }
      try{
        const L = await fxList(RULES_K, true), x = (L || []).find(r => r.id === 'cfg'), cur = Object.assign({}, (x && x.o && x.o.v) || {});
        if(String(cur.tplVer || '') === OG_TPL_VER) return;
        const n = await ogApplyTpl(ogTplMissing());
        let posOn = cur.accMode === 'pos';
        if(!posOn){ let I = []; try{ I = permModeImpact(ogPeople()); }catch(e){ I = [{}]; } if(!I.length){ cur.accMode = 'pos'; posOn = true; } }
        cur.tplVer = OG_TPL_VER;
        await fxPut(RULES_K, 'cfg', {v: cur, by: activeUserName(), at: Date.now()});
        try{ Object.keys(window.__pmRules).forEach(k => delete window.__pmRules[k]); Object.assign(window.__pmRules, cur); localStorage.setItem('siteLogM.rules.' + pjHdrId(), JSON.stringify(cur)); }catch(e){}
        /* بی‌صدا: به‌روزرسانی داخلی؛ فقط در کنسول ثبت می‌شود */
        if(n || posOn) console.info('tpl migrate', n);
      }catch(e){ console.warn('tpl migrate', e); }
    }, 4000);
  };
  async function pjSaveBtn(b, fn, okMsg){
    if(pjSt.busy) return false; pjSt.busy = true; const t0 = b ? b.innerHTML : ''; if(b){ b.disabled = true; b.textContent = 'در حال ذخیره…'; }
    try{ await fn(); if(okMsg) shrToast(okMsg); if(b){ b.innerHTML = PJ_I.ok + 'ذخیره شد'; setTimeout(() => { if(b.isConnected){ b.disabled = false; b.innerHTML = t0; } }, 1400); } return true; }
    catch(err){ if(b){ b.disabled = false; b.innerHTML = t0; } showDialog('err', 'ذخیره نشد', friendlyErr(err)); return false; }
    finally{ pjSt.busy = false; }
  }

