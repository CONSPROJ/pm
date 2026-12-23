  /* ====== ساختمان‌ها و بلوک‌ها ======
     هر پروژه می‌تواند چند ساختمان/بلوک/ویلا/هتل داشته باشد؛ هر کدام کد، نام، کاربری، طبقات و اطلاعات خودش.
     طبقه‌ها با «کد بلوک:کد طبقه» (مثلاً A:3) در BUILDING می‌نشینند تا همهٔ انتخاب‌گرهای طبقه/محل سایت (اسناد، گزارش، چارت، نقشه‌خوان) خودکار بلوک‌دار شوند.
     تک‌ساختمان همان روش قبلی است. */
  const PJ_USES = ['مسکونی', 'تجاری', 'اداری', 'هتل', 'ویلا', 'مختلط', 'درمانی', 'آموزشی', 'پارکینگ', 'خدماتی', 'تفریحی', 'صنعتی', 'زیرساخت'];
  const pjBlks = p => (p && Array.isArray(p.blocks)) ? p.blocks.filter(b => b && b.c) : [];
  /* طبقات هر بلوک: تعریف خودش؛ وگرنه از تعداد طبقات؛ بلوک اول بی‌تعریف همان طبقات فعلی پروژه را به ارث می‌برد (سوابق قبلی بی‌جابه‌جایی می‌مانند) */
  const pjFlBase = p => p && Array.isArray(p.floors) && p.floors.length ? p.floors : null;
  function pjBlkFloors(b, p){ if(Array.isArray(b.fl) && b.fl.length) return b.fl; const up = +b.up || 0, dn = +b.dn || 0; if(up || dn) return pjFloorsGen(up, dn, +b.per || 0, true);
    const base = p && pjBlks(p)[0] === b ? pjFlBase(p) : null; return base ? base.map(f => ({key: String(f.key), label: f.label || String(f.key), units: (f.units || []).slice(), kind: f.kind || undefined})) : [{key: 'GF', label: 'همکف', units: [], kind: 'gf'}]; }
  function pjBuildingFrom(p){
    const B = pjBlks(p); if(!B.length) return null;
    const multi = B.length > 1, out = [];
    B.forEach(b => {
      if(multi) out.push({key: b.c + ':*', label: (b.n || b.c) + ' — کل', units: [], kind: 'blk', blk: b.c});
      pjBlkFloors(b, p).forEach(f => out.push({key: multi ? b.c + ':' + f.key : String(f.key), label: multi ? (b.n || b.c) + ' · ' + (f.label || f.key) : (f.label || f.key),
        units: (f.units || []).map(u => multi ? b.c + '-' + u : u), kind: f.kind || undefined, blk: b.c}));
    });
    return out;
  }
  document.addEventListener('click', e => {
    const ob = e.target.closest && e.target.closest('[data-pjpkb]');
    document.querySelectorAll('.pj-pkp:not([hidden])').forEach(p => { if(!ob || p.parentElement !== ob.parentElement) p.hidden = true; });
    if(ob){ e.preventDefault(); const pp = ob.parentElement.querySelector('.pj-pkp'); pp.hidden = !pp.hidden; return; }
    const b = e.target.closest && e.target.closest('[data-pjpk]'); if(!b) return; e.preventDefault(); const box = b.closest('.pj-pk'), inp = box && box.querySelector('[data-pjf]'); if(!inp) return;
    inp.value = b.dataset.v; box.querySelectorAll('[data-pjpk]').forEach(x => x.classList.toggle('on', x === b)); box.querySelector('.pj-pkb b').textContent = b.dataset.v;
    const st = b.closest('.pj-pkr'); const gk = st && (st.className.match(/st-(\w+)/) || [])[1] || ''; const pb = box.querySelector('.pj-pkb'); pb.className = 'pj-pkb' + (gk ? ' st-' + gk : '');
    const sm = pb.querySelector('small'); if(sm && st) sm.textContent = st.querySelector('u').textContent;
    const sp = box.querySelector('.pj-stp'); if(sp){ const ks = ['design', 'build', 'handover'], ci = ks.indexOf(gk); sp.querySelectorAll('i').forEach((x, n) => { x.className = n === ci ? 'on st-' + gk : ci > n ? 'done' : ''; }); }
    box.querySelector('.pj-pkp').hidden = true; });
  window.pjBlocks = () => { try{ return pjBlks(pjCur()); }catch(e){ return []; } };
  window.pjBlockFloorsOf = c => { try{ const b = pjBlks(pjCur()).find(x => x.c === c); return b ? pjBlkFloors(b, pjCur()).map(f => Object.assign({}, f, {units: (f.units || []).slice()})) : []; }catch(e){ return []; } };
  /* طبقات یک بلوک از «فضاها و واحدها» ذخیره می‌شود (همان ثبت پروژه)؛ همهٔ انتخاب‌گرها خودکار تازه می‌شوند */
  window.pjBlockFloorsSave = async (c, fl) => { const p = Object.assign({}, pjCur()); p.blocks = (p.blocks || []).map(b => b.c === c ? Object.assign({}, b, {fl: fl.map(f => { const o = {key: String(f.key), label: f.label || String(f.key), units: (f.units || []).slice()}; if(f.kind) o.kind = f.kind; return o; })}) : b);
    p.updated = todayShamsi(); p.updatedBy = activeUserName(); await pjSaveReg(p); };
  function pjBlkRead(d){
    const R = document.querySelectorAll('#pjBody [data-pjblk]'); if(!R.length || !Array.isArray(d.blocks)) return;
    R.forEach(el => { const [i, f] = el.dataset.pjblk.split('|'), b = d.blocks[+i]; if(!b) return; let v = String(el.value || '').trim();
      if(f === 'up' || f === 'dn' || f === 'per' || f === 'area') v = v ? (parseInt(toEn(v).replace(/[^\d]/g, ''), 10) || 0) : '';
      if(f === 'c') v = toEn(v).replace(/[^A-Za-z0-9-]/g, '').toUpperCase().slice(0, 8);
      if(v === '' || v === 0) delete b[f]; else b[f] = v; });
  }
  function pjBlksHtml(p){
    const B = Array.isArray(p.blocks) ? p.blocks : [];
    const inp = (i, f, v, ph, w, num) => '<input type="text" data-pjblk="' + i + '|' + f + '" value="' + esc(v == null ? '' : (num ? toFa(v) : v)) + '" placeholder="' + esc(ph) + '"' + (num ? ' inputmode="numeric"' : '') + (f === 'c' ? ' dir="ltr"' : '') + (w ? ' style="max-width:' + w + 'px"' : '') + '>';
    return '<fieldset class="pj-g pj-blks"><legend>ساختمان‌ها و بلوک‌ها<em>' + (B.length > 1 ? toFa(B.length) + ' ساختمان/بلوک' : B.length ? 'یک ساختمان' : 'تک‌ساختمان') + '</em></legend>'
      + '<p class="pj-hint">اگر پروژه چند ساختمان، بلوک، ویلا یا هتل دارد هر کدام را جدا تعریف کنید؛ هر کدام کاربری، طبقات و اطلاعات خودش را دارد. محل‌ها و واحدهای هر بلوک در «فضاها و واحدها» کامل می‌شود و در همهٔ فرم‌ها و اسناد با نام بلوک انتخاب‌شدنی است. کد کوتاه (مثل A یا V12) در کدینگ اسناد هم به کار می‌رود.</p>'
      + (B.length ? '<div class="pj-blkl">' + B.map((b, i) => '<div class="pj-blk">'
          + '<div class="pj-blk1">' + inp(i, 'c', b.c, 'کد', 80) + inp(i, 'n', b.n, 'نام (مثلاً بلوک A، ویلای ۱۲، هتل)') + '<select data-pjblk="' + i + '|use"><option value="">کاربری…</option>' + PJ_USES.map(u => '<option' + (b.use === u ? ' selected' : '') + '>' + u + '</option>').join('') + '</select>'
          + '<button type="button" class="pj-blkx" data-pjblkrm="' + i + '" aria-label="حذف">' + PJ_I.x + '</button></div>'
          + '<div class="pj-blk2"><label>طبقات روی زمین' + inp(i, 'up', b.up, '۰', 70, 1) + '</label><label>زیرزمین' + inp(i, 'dn', b.dn, '۰', 70, 1) + '</label><label>واحد در طبقه' + inp(i, 'per', b.per, '۰', 70, 1) + '</label><label>زیربنا (m²)' + inp(i, 'area', b.area, '', 100, 1) + '</label>'
          + '<label class="w">توضیح' + inp(i, 'desc', b.desc, 'مشخصات، سازه، وضعیت…') + '</label></div></div>').join('') + '</div>' : '')
      + '<div class="pj-blka"><button type="button" data-pjblkadd="1">+ ساختمان / بلوک</button><button type="button" data-pjblkbulk="1">چند بلوک مشابه (مثلاً ۶۵ ویلا)</button></div></fieldset>';
  }
  function pjFloorsGen(up, down, per, roof){
    const L = [];
    if(roof) L.push({key:'R', label:'بام', units:[], kind:'top'});
    for(let i = up; i >= 1; i--){ const u = []; for(let j = 1; j <= per; j++) u.push(String(i * 100 + j)); L.push({key: String(i), label: 'طبقهٔ ' + toFa(i), units: u}); }
    L.push({key:'GF', label:'همکف', units:[], kind:'gf'});
    for(let i = 1; i <= down; i++) L.push({key: 'B' + i, label: 'B' + i, units:[], kind:'base'});
    return L;
  }
  function pjInfoHtml(){
    const p = pjSt.draft && pjSt.draft.id === pjSt.pid ? pjSt.draft : (pjSt.draft = pjMnyDraft(PJ.all.get(pjSt.pid) || pjDefault()));
    if(!p.country) p.country = 'ایران';
    let h = '<div class="pj-form">' + pjPartyDL() + pjLogHtml(PJ.all.get(p.id))
      + '<div class="pj-logo">' + pjCoverHtml(p, 'pj-lg') + '<span class="pj-lgx"><b>عکس پروفایل پروژه</b><small>لوگو یا تصویر شاخص؛ در فهرست پروژه‌ها و سربرگ دیده می‌شود</small>'
      +   '<span class="pj-lgb"><label class="pj-lgu">' + PJ_I.img + (p.logo ? 'تغییر عکس' : 'انتخاب عکس') + '<input type="file" id="pjLogoIn" accept="image/*" hidden></label>' + (p.logo ? '<button type="button" data-pjlogorm="1">برداشتن</button>' : '') + '</span></span></div>';
    /* رنگ پروژه: انتخاب از پالت یا برداشت خودکار از عکس پروفایل پروژه */
    { const cur = (p.hue !== undefined && p.hue !== '' && isFinite(+p.hue)) ? +p.hue : null;
      h += '<div class="pj-hue"><span><b>رنگ پروژه</b><small>در نوار کناری، کارت‌ها و فهرست پروژه‌ها؛ هر پروژه رنگ خودش</small></span><span class="pj-hues">'
        + PJ_HUE_SET.map(([v, t]) => '<button type="button" class="' + (cur === v ? 'on' : '') + '" data-pjhue="' + v + '" title="' + t + '" style="--h:' + v + '"></button>').join('')
        + '<button type="button" class="pj-hueimg" data-pjhueimg="1">از روی عکس</button>' + (cur !== null ? '<button type="button" class="pj-hueimg" data-pjhue="">خودکار</button>' : '') + '</span></div>'; }
    PJ_F.forEach(g => { h += '<fieldset class="pj-g"><legend>' + g.g + '</legend><div class="pj-gr">' + g.f.filter(f => !f.money || pjMnyOf(p)).map(f => pjFieldHtml(f, p[f.k])).join('') + '</div>' + (g.f.some(f => f.money) ? pjMnyHtml(p) : '') + '</fieldset>'; });
    try{ h += '<fieldset class="pj-g"><legend>مالکان، سرمایه‌گذاران و سهام</legend>' + shBoardHtml(true) + '</fieldset>'; }catch(e){}
    /* تصاویر */
    const imgs = p.images || [];
    h += '<fieldset class="pj-g"><legend>تصاویر و نقشه‌ها</legend><div class="pj-imgs" data-fvl="' + esc(imgs.join('\n')) + '" data-fvtitle="' + esc(p.name || 'پروژه') + '">' + imgs.map((u, i) => { let a = null; try{ a = attachList(u)[0]; }catch(e){}
        return '<span class="pj-im' + ((p.cover || 0) === i ? ' cv' : '') + '"><button type="button" class="pj-imb" data-fv="' + i + '">' + (a ? (attThumb(a) || '<i>' + esc(a.name) + '</i>') : '') + '</button>'
          + '<span class="pj-imt"><button type="button" data-pjcov="' + i + '" title="عکس اصلی">' + ((p.cover || 0) === i ? 'اصلی' : 'اصلی شود') + '</button><button type="button" data-pjimrm="' + i + '" aria-label="حذف">' + PJ_I.x + '</button></span>'
          + (function(){ const tg = (p.imgTags || [])[i] || {}, o = (v, t, c) => '<option value="' + esc(v) + '"' + (c === v ? ' selected' : '') + '>' + esc(t) + '</option>';
              return '<span class="pj-imtg"><select data-pjimty="' + i + '" aria-label="نوع">' + o('', 'عکس واقعی', tg.ty || '') + o('رندر', 'رندر', tg.ty || '') + o('نقشه', 'نقشه', tg.ty || '') + '</select>'
                + '<select data-pjimfl="' + i + '" aria-label="محل">' + o('', 'محل…', tg.fl || '') + o('نما', 'نما', tg.fl || '') + o('کل ساختمان', 'کل ساختمان', tg.fl || '') + o('محوطه', 'محوطه', tg.fl || '') + spFloors().map(f => o(f.label, f.label, tg.fl || '')).join('') + '</select>'
                + '<input type="text" data-pjimz="' + i + '" value="' + esc(tg.z || '') + '" placeholder="فضا / شرح" data-list="zoneList" autocomplete="off"></span>'; })()
          + '</span>'; }).join('')
      + '<label class="pj-imadd">' + PJ_I.img + '<span>افزودن تصویر</span><small>نما، رندر، کارگاه، نقشهٔ استقرار</small><input type="file" id="pjImgIn" accept="image/*,application/pdf" multiple hidden></label></div></fieldset>';
    /* طبقات: هر طبقه یک ردیف قابل ویرایش */
    if(!p.__fl) p.__fl = (Array.isArray(p.floors) && p.floors.length ? p.floors : []).map(f => ({key: String(f.key), label: f.label || String(f.key), units: (f.units || []).slice(), kind: f.kind || ''}));
    const KN = {'':'طبقه', base:'زیرزمین', gf:'همکف', tech:'فنی / پنت‌هاوس', top:'بام / هلی‌پد'};
    h += pjBlksHtml(p);
    if(pjBlks(p).length){ h += '</div><div class="pj-save"><button type="button" class="pj-pri" data-pjsave="info">ذخیرهٔ اطلاعات</button><button type="button" class="pj-sec" data-pjv="list">انصراف</button></div>'; return h; }
    h += '<fieldset class="pj-g"><legend>طبقات و واحدها<em>' + toFa(p.__fl.length) + ' طبقه · ' + toFa(p.__fl.reduce((n, f) => n + f.units.length, 0)) + ' واحد</em></legend>'
      + '<p class="pj-hint">مبنای «نمای ساختمان»، گزارش طبقات و محل‌های کار. از بالا به پایین. تعداد واحد هر طبقه را عوض کنید تا شماره‌ها خودکار ساخته شوند، یا شماره‌ها را دستی بنویسید.</p>'
      + '<div class="pj-gen"><label>روی زمین<input type="text" inputmode="numeric" id="pjGenUp" value="' + toFa(p.floorsUp || '') + '"></label><label>زیرزمین<input type="text" inputmode="numeric" id="pjGenDn" value="' + toFa(p.floorsDown || '') + '"></label><label>واحد در طبقه<input type="text" inputmode="numeric" id="pjGenPer" value="' + toFa(p.unitsPer || 2) + '"></label><button type="button" data-pjgen="1">ساخت خودکار</button></div>'
      + '<div class="pj-fls">' + p.__fl.map((f, i) => '<div class="pj-flr k-' + (f.kind || 'fl') + '" data-fi="' + i + '">'
          + '<span class="pj-flh"><input type="text" class="pj-fl-lb" value="' + esc(f.label) + '" aria-label="نام طبقه"><select class="pj-fl-kd" aria-label="نوع">' + Object.keys(KN).map(k => '<option value="' + k + '"' + (k === (f.kind || '') ? ' selected' : '') + '>' + KN[k] + '</option>').join('') + '</select>'
          + '<span class="pj-flc"><button type="button" data-flu="-1" aria-label="یک واحد کمتر">−</button><b>' + toFa(f.units.length) + '</b><button type="button" data-flu="1" aria-label="یک واحد بیشتر">+</button><small>واحد</small></span>'
          + '<span class="pj-flm"><button type="button" data-flmv="-1" aria-label="بالا">▲</button><button type="button" data-flmv="1" aria-label="پایین">▼</button><button type="button" data-flrm="1" aria-label="حذف">' + PJ_I.x + '</button></span></span>'
          + '<span class="pj-flu"><span>کد</span><input type="text" class="pj-fl-key" dir="ltr" value="' + esc(f.key) + '" aria-label="کد طبقه"><span>واحدها</span><input type="text" class="pj-fl-un" dir="ltr" value="' + esc(f.units.join('، ')) + '" placeholder="بدون واحد" aria-label="شماره واحدها"></span></div>').join('') + '</div>'
      + '<div class="pj-fladd"><button type="button" data-fladd="top">+ طبقه بالاتر</button><button type="button" data-fladd="bot">+ زیرزمین</button></div></fieldset>';
    h += '</div><div class="pj-save"><button type="button" class="pj-pri" data-pjsave="info">ذخیرهٔ اطلاعات</button><button type="button" class="pj-sec" data-pjv="list">انصراف</button></div>';
    return h;
  }
