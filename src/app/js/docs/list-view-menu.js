  /* ====== منوی «نمایش» (dvm) ======
     یک منو برای اسناد و فعالیت‌ها؛ هر بخش گزینه‌های خودش را به dvmHtml می‌دهد. فعالیت‌ها: js/tasks/task-list.js
     نوع نما، گروه‌بندی، دستهٔ دوم داخل هر گروه و ترتیب؛ همهٔ انتخاب‌ها یک‌جا دیده می‌شوند و با یک کلیک همان لحظه اعمال می‌شوند.
     هر دسته (صورت وضعیت، قرارداد…) انتخاب خودش را دارد. «ذخیره برای همه» فقط برای مدیر است (vdSave) */
  const DVM_V = [['fast', 'فهرست', 'list-bullets'], ['card', 'کارت', 'squares-four'], ['table', 'جدول', 'table']];
  const DVM_S = {new: 'زمان ثبت', date: 'تاریخ سند', act: 'آخرین فعالیت', due: 'سررسید', no: 'شماره', title: 'عنوان', party: 'طرف قرارداد', amt: 'مبلغ'};
  const dvmCat = () => ckT(() => ADM_GRP_OPTS[admCat] ? admCat : '', '') || 'statement';
  const dvmSorts = k => ADM_SORT_F.filter(f => !(f === 'no' && k === 'minute') && !(f === 'amt' && k !== 'statement' && k !== 'contract') && !(f === 'act' && k === 'design')).map(f => [f,
    f === 'party' ? {letter: 'طرف مکاتبه', minute: 'پیگیری‌کننده', design: 'طراح'}[k] || DVM_S.party : f === 'date' ? {design: 'تاریخ گردش', minute: 'تاریخ جلسه'}[k] || DVM_S.date : DVM_S[f]]);
  const dvmNm = (L, v) => ((L || []).find(o => o[0] === v) || ['', ''])[1];
  /* یک نما به زبان ساده؛ همین جمله در تأیید «ذخیره برای همه» هم می‌آید */
  function dvmSay(k, d){ const [f, w] = d.sort.split('-'), G = dvmNm(ADM_GRP_OPTS[k], d.grp), B = dvmNm(ADM_SUB_OPTS[k], d.sub), t = d.view === 'table' ? 'جدول یکجا' : d.grp === 'none' ? (d.sub === 'none' ? 'یک فهرست پیوسته' : 'به تفکیک ' + B) : 'به تفکیک ' + G + (d.sub === 'none' ? '' : '، داخل هر گروه ' + B);
    return (d.view === 'card' ? 'کارت، ' : '') + t + '، به ترتیب ' + (dvmNm(dvmSorts(k), f) || DVM_S[f]) + ' (' + admSortDirTxt(f, w) + ')'; }
  /* بدنهٔ منو. G و B: گزینه‌های گروه و دستهٔ دوم (دستهٔ دوم هم‌نام گروه نشان داده نمی‌شود)، S: ترتیب‌ها، base: همان حالت اولیه است */
  function dvmHtml(o){
    const col = (t, key, L, on) => '<div class="dvm-c" role="radiogroup" aria-label="' + t + '"><h4>' + t + '</h4>' + L.map(x => '<button type="button" role="radio" aria-checked="' + (x[0] === on) + '" class="dvm-o' + (x[0] === on ? ' on' : '') + '" data-dvm="' + key + ':' + x[0] + '">' + icon('check') + '<span>' + esc(x[1]) + '</span></button>').join('') + '</div>';
    const B = (o.B || []).filter(x => x[0] !== o.g), last = L => L.filter(x => x[0] !== 'none').concat(L.filter(x => x[0] === 'none'));
    return (o.view ? '<div class="dvm-v" role="radiogroup" aria-label="نوع نما">' + DVM_V.map(v => '<button type="button" role="radio" aria-checked="' + (o.view === v[0]) + '" class="' + (o.view === v[0] ? 'on' : '') + '" data-dvm="view:' + v[0] + '">' + icon(v[2]) + v[1] + '</button>').join('') + '</div>' : '')
      + '<div class="dvm-g">' + (o.G ? col('گروه‌بندی', 'grp', last(o.G), o.g) : '') + (B.length ? col('داخل هر گروه', 'sub', last(B).map(x => x[0] === 'none' ? ['none', 'هیچ‌کدام'] : x), o.s) : '') + col('ترتیب', 'sort', o.S, o.f) + '</div>'
      + '<div class="dvm-f"><button type="button" class="dvm-d" data-dvm="dir:' + (o.d === 'asc' ? 'desc' : 'asc') + '" title="وارونه کردن ترتیب">' + icon('arrows-down-up') + o.dt + '</button><p>' + esc(o.say) + '</p>' + (o.base ? (o.saved ? '<span class="dvm-ok">' + icon('check') + 'پیش‌فرض همه</span>' : '') : '<button type="button" class="dvm-x" data-dvm="reset:1">حالت اولیه</button>' + (ckT(isAdminUser, false) ? '<button type="button" class="dvm-x" data-vdsave="' + o.k + '" title="همین نما برای همهٔ کاربران پیش‌فرض شود؛ هر کس می‌تواند برای خودش عوضش کند">' + VD_PIN + 'ذخیره برای همه</button>' : '')) + '</div>'; }
  /* باز و بسته کردن، کنار دکمهٔ خودش. ردیف تازه: [دکمه، جعبه، پهنا] */
  const DVM_P = [['admViewBtn', 'dvmBox', () => ADM_SUB_OPTS[admCat] && admView !== 'table' ? 640 : 460], ['akViewBtn', 'akvBox', () => 660]];
  function dvmPop(id, open){ const P = DVM_P.find(x => x[0] === id), vb = document.getElementById(P[1]), btn = document.getElementById(id); if(!vb || !btn) return;
    if(open == null) open = !vb.classList.contains('pop'); if(open) ckT(() => window.cbShut()); vb.classList.toggle('pop', open); btn.classList.toggle('on', open); btn.setAttribute('aria-expanded', open ? 'true' : 'false'); if(!open) return;
    const H = vb.parentNode, hr = H.getBoundingClientRect(), br = btn.getBoundingClientRect(), w = Math.min(P[2](), hr.width);
    vb.style.top = Math.round(br.bottom - hr.top + 8) + 'px'; vb.style.left = Math.round(Math.max(0, Math.min(br.left - hr.left, hr.width - w))) + 'px'; vb.style.width = w + 'px'; }
  const dvmShut = () => DVM_P.forEach(([id, box]) => { const vb = document.getElementById(box); if(vb && vb.classList.contains('pop')) dvmPop(id, false); });
  document.addEventListener('click', e => { if(!e.target.closest) return; const b = e.target.closest('#admViewBtn, #akViewBtn'); if(b){ e.preventDefault(); dvmPop(b.id); return; }
    DVM_P.forEach(([id, box]) => { const vb = document.getElementById(box); if(vb && vb.classList.contains('pop') && !e.composedPath().includes(vb) && !e.target.closest('#askConfirmModal')) dvmPop(id, false); }); });   /* دکمه‌ای که با کلیک از نو ساخته شده هم داخل منو حساب شود */
  document.addEventListener('keydown', e => { if(e.key === 'Escape') dvmShut(); });
  function dvmPaint(){
    const bar = document.getElementById('dvmBox'); if(!bar) return; const k = dvmCat(), tab = admView === 'table', g = admGrpOf(k), s = admSubOf(k), S = dvmSorts(k);
    let [f, d] = String(admSortK(k)).split('-'); if(!S.some(o => o[0] === f)){ f = 'new'; d = 'desc'; } const now = vdNow(k), base = vdSame(now, vdBase(k));
    uiPaint(bar, dvmHtml({k, view: admView, G: tab ? null : ADM_GRP_OPTS[k], g, B: tab ? null : ADM_SUB_OPTS[k], s, S, f, d, dt: admSortDirTxt(f, d), say: dvmSay(k, now), base, saved: !!vdAll[k]}));
    /* همیشه درست بالای فهرست دستهٔ باز (زیر فرم ثبت تازه)؛ زبانه‌های ارسالی و دریافتی نامه بالای آن */
    const list = document.getElementById('admList-' + k); if(!list || !list.parentNode) return; if(bar.nextElementSibling !== list){ list.parentNode.insertBefore(bar, list); ckT(() => aqPaint()); }
    const host = document.getElementById('ltrSegHost'); if(host && host.parentNode === list.parentNode && host.nextElementSibling !== bar) list.parentNode.insertBefore(host, bar);
  }
  window.__admBarPaint = dvmPaint;
  function dvmSet(key, v){ const k = dvmCat(), y = scrollY, [f, d] = String(admSortK(k)).split('-'), view = x => { admView = x; try{ localStorage.setItem(pjLs('admView'), x); }catch(e){} };
    if(key === 'view') view(v); else if(key === 'grp') admGrpSet(k, v); else if(key === 'sub') admSubSet(k, v); else if(key === 'sort') admSortSet(k, v + '-' + (f === v ? d : ADM_SORT_DEF[v] || 'desc')); else if(key === 'dir') admSortSet(k, f + '-' + v);
    else if(key === 'reset') vdPut(k, vdBase(k));
    dvmPaint(); applyAdminFilters(); const b = document.getElementById('dvmBox'); if(b.classList.contains('pop')) dvmPop('admViewBtn', true); requestAnimationFrame(() => { if(Math.abs(scrollY - y) > 2) scrollTo({top: y}); }); }
  document.getElementById('dvmBox').addEventListener('click', e => { const b = e.target.closest('[data-dvm]'); if(!b) return; const [key, v] = b.dataset.dvm.split(':'); dvmSet(key, v); });
  dvmPaint();

