  /* ====== نما و ترتیب فهرست اسناد (dvm) ======
     هر دستهٔ اسناد (صورت وضعیت، قرارداد…) انتخاب خودش را دارد: نوع نما، دسته‌بندی، دستهٔ دوم، ستون‌ها و ترتیب.
     این فایل فقط مدل را می‌دهد؛ پنجرهٔ «نمایش» و «ترتیب» در کل سایت یکی است (js/ui/list-tools.js). «ذخیره برای همه» فقط برای مدیر است (vdSave) */
  const DVM_V = [['fast', 'فهرست', 'list-bullets'], ['card', 'کارت', 'squares-four'], ['table', 'جدول', 'table']];
  const DVM_S = {new: 'زمان ثبت', date: 'تاریخ سند', act: 'آخرین فعالیت', due: 'مهلت', no: 'شماره', title: 'عنوان', party: 'پیمانکار', amt: 'مبلغ'};
  const dvmCat = () => ckT(() => ADM_GRP_OPTS[admCat] ? admCat : '', '') || 'statement';
  /* نام طرف سند در هر دسته */
  const DVM_P = {letter: 'طرف مکاتبه', minute: 'پیگیری‌کننده', design: 'طراح'};
  const dvmSorts = k => ADM_SORT_F.filter(f => !(f === 'no' && k === 'minute') && !(f === 'amt' && k !== 'statement' && k !== 'contract') && !(f === 'act' && k === 'design')).map(f => [f,
    f === 'party' ? DVM_P[k] || DVM_S.party : f === 'date' ? {design: 'تاریخ گردش', minute: 'تاریخ جلسه'}[k] || DVM_S.date : DVM_S[f]]);
  const dvmNm = (L, v) => ((L || []).find(o => o[0] === v) || ['', ''])[1];
  /* یک نما به زبان ساده، برای تأیید «ذخیره برای همه» */
  function dvmSay(k, d){ const [f, w] = d.sort.split('-'), G = dvmNm(ADM_GRP_OPTS[k], d.grp), B = dvmNm(ADM_SUB_OPTS[k], d.sub), t = d.view === 'table' ? 'جدول یکجا' : d.grp === 'none' ? (d.sub === 'none' ? 'یک فهرست پیوسته' : 'به تفکیک ' + B) : 'به تفکیک ' + G + (d.sub === 'none' ? '' : '، داخل هر دسته ' + B);
    return (d.view === 'card' ? 'کارت، ' : '') + t + '، به ترتیب ' + (dvmNm(dvmSorts(k), f) || DVM_S[f]) + ' (' + admSortDirTxt(f, w) + ')' + (d.cols ? '، بی ستون ' + ulColNm(k, d.cols) : ''); }
  const dvmSortNow = k => { const [f, d] = String(admSortK(k)).split('-'); return dvmSorts(k).some(o => o[0] === f) ? [f, d] : ['new', 'desc']; };
  function dvmSort(){ const k = dvmCat(), [f, d] = dvmSortNow(k); return {L: dvmSorts(k), k: f, d, dt: [admSortDirTxt(f, 'asc'), admSortDirTxt(f, 'desc')], set: (f1, d1) => dvmSet('sort', f1 + '-' + (d1 || ADM_SORT_DEF[f1] || 'desc'))}; }
  function dvmModel(){ const k = dvmCat(), tab = admView === 'table'; return {k, V: [{t: 'نوع نما', L: DVM_V.map(v => ({at: 'data-dvm="view:' + v[0] + '"', on: admView === v[0], ic: icon(v[2]), t: v[1]}))}], G: tab ? null : ADM_GRP_OPTS[k], g: admGrpOf(k), B: tab ? null : ADM_SUB_OPTS[k], s: admSubOf(k),
    C: admView === 'fast' ? ulColL(k) : null, rows: admView === 'fast', base: vdSame(vdNow(k), vdBase(k)), saved: !!vdAll[k], set: dvmSet}; }
  /* نشان جای فهرست: همیشه درست بالای فهرست دستهٔ باز (زیر فرم ثبت تازه)؛ زبانه‌های ارسالی و دریافتی نامه بالای آن */
  function dvmPaint(){
    const bar = document.getElementById('dvmBox'), list = bar && document.getElementById('admList-' + dvmCat()); ufSoon(); if(!list || !list.parentNode) return; if(bar.nextElementSibling !== list){ list.parentNode.insertBefore(bar, list); ckT(() => aqPaint()); }
    const host = document.getElementById('ltrSegHost'); if(host && host.parentNode === list.parentNode && host.nextElementSibling !== bar) list.parentNode.insertBefore(host, bar);
  }
  window.__admBarPaint = dvmPaint;
  function dvmSet(key, v){ const k = dvmCat(), y = scrollY;
    if(key === 'col'){ ulColFlip(k, v); return; }
    if(key === 'view'){ admView = v; try{ localStorage.setItem(pjLs('admView'), v); }catch(e){} } else if(key === 'grp') admGrpSet(k, v); else if(key === 'sub') admSubSet(k, v); else if(key === 'sort') admSortSet(k, v); else if(key === 'reset') vdPut(k, vdBase(k));
    dvmPaint(); applyAdminFilters(); requestAnimationFrame(() => { if(Math.abs(scrollY - y) > 2) scrollTo({top: y}); }); }
  dvmPaint();
