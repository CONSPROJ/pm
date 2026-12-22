  /* ====== تنظیمات شخصی، بخش‌بندی‌شده ======
     پروفایل · ظاهر · اعلان‌ها · شروع کار · حساب · دربارهٔ سامانه.
     همهٔ ترجیحات روی همین دستگاه ذخیره می‌شوند (upref). */
  const ST2_I = {
    sun:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1 1M17.4 17.4l1 1M18.4 5.6l-1 1M6.6 17.4l-1 1"/></svg>',
    txt:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 18l5-12 5 12M5.8 14h6.4"/><path d="M15 18l3-7 3 7M15.9 16h4.2"/></svg>',
    mo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l2-5 4 10 2-5h6"/></svg>',
    snd:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11"/></svg>',
    bell:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M18 9a6 6 0 10-12 0c0 6.5-2.5 8-2.5 8h17S18 15.5 18 9"/><path d="M13.7 20.5a2 2 0 01-3.4 0"/></svg>',
    badge:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5.5" width="15" height="15" rx="4"/><circle cx="18" cy="6" r="3" fill="currentColor" stroke="none"/></svg>',
    home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11l8-6.5 8 6.5V20H4z"/><path d="M10 20v-5h4v5"/></svg>',
    deck:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="6" width="12" height="14" rx="2.5"/><path d="M18.5 8.5c1 .4 1.5 1.2 1.5 2.2V18"/></svg>',
    info:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.5"/></svg>',
    ref:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 11-2.4-5.7"/><path d="M20 4v5h-5"/></svg>'
  };
  /* ====== حالت نمایش دسکتاپ ====== */
  const VM_I = {
    studio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4" width="19" height="15" rx="2.5"/><path d="M16 4v15M5.5 8h7M5.5 11.5h7M5.5 15h4"/></svg>',
    classic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2.5" width="10" height="19" rx="2.6"/><path d="M10.5 18.5h3M9.5 7h5M9.5 10h5M9.5 13h3"/></svg>'
  };
  const VM_T = {studio: ['استودیو', 'میز کار گسترده با ستون کناری و چند ستون'], classic: ['کلاسیک', 'یک ستون فشرده، مثل گوشی']};
  function vmMode(){ return (window.__vm && window.__vm.mode) || 'studio'; }
  function vmWide(){ try{ return (window.__vmMM || window.matchMedia)('(min-width:1180px)').matches; }catch(e){ return window.innerWidth >= 1180; } }
  function vmSet(m){
    if(m !== 'classic') m = 'studio';
    if(m === vmMode()) return;
    try{ localStorage.setItem('siteLogM.vm.v1', m); }catch(e){}
    const de = document.documentElement; de.dataset.vmTo = m; de.classList.add('vm-going');
    setTimeout(() => { try{ location.reload(); }catch(e){} }, uiReduced() ? 0 : 340);
  }
  window.vmSet = vmSet;
  /* کارت انتخاب با پیش‌نمایش کوچک هر حالت */
  function vmCardsHtml(){
    const cur = vmMode();
    const card = m => '<button type="button" class="vm-card vm-' + m + (cur === m ? ' on' : '') + '" data-vmset="' + m + '" role="radio" aria-checked="' + (cur === m) + '">'
      + '<span class="vm-pv" aria-hidden="true">' + (m === 'studio'
          ? '<i class="vp-side"></i><i class="vp-main"><u></u><u></u><u></u><u class="w"></u></i>'
          : '<i class="vp-col"><u class="t"></u><u></u><u></u><u></u></i>') + '</span>'
      + '<span class="vm-tx"><b>' + VM_I[m] + VM_T[m][0] + '</b><small>' + VM_T[m][1] + '</small></span>'
      + '<span class="vm-ck" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span></button>';
    return '<span class="vm-cards" role="radiogroup" aria-label="حالت نمایش">' + card('studio') + card('classic') + '</span>';
  }
  function vmSettingsLine(){
    return '';
    return '<div class="st2-ln col vm-ln"><span class="ic">' + VM_I[vmMode()] + '</span><span class="stx"><b>حالت نمایش</b><small>فقط روی همین رایانه؛ با انتخاب، صفحه یک لحظه تازه می‌شود</small></span>' + vmCardsHtml() + '</div>';
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-vmset]'); if(!b) return; e.preventDefault(); e.stopPropagation();
    const m = b.dataset.vmset === 'toggle' ? (vmMode() === 'classic' ? 'studio' : 'classic') : b.dataset.vmset;
    const g = b.closest('.vm-cards, .sbf-vm'); if(g) g.querySelectorAll('[data-vmset]').forEach(x => { const on = x.dataset.vmset === m; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });
    if(g) g.dataset.cur = m;
    vmSet(m); }, true);
  /* کلاسیک روی رایانه: دکمهٔ کوچک برگشت به استودیو، گوشهٔ پایین */
  (function(){ if(vmMode() !== 'classic' || !vmWide()) return; const go = () => { if(document.getElementById('vmBack')) return; const b = document.createElement('button'); b.type = 'button'; b.id = 'vmBack'; b.dataset.vmset = 'studio'; b.title = 'برگشت به حالت استودیو';
      b.innerHTML = VM_I.studio + '<span>استودیو</span>'; document.body.appendChild(b); }; if(document.body) go(); else document.addEventListener('DOMContentLoaded', go); })();
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-pmlang]'); if(!b) return; e.preventDefault(); e.stopPropagation(); if(b.dataset.pmlang !== (window.pmLang || 'fa') && window.pmSetLang) window.pmSetLang(b.dataset.pmlang); }, true);
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button[data-ui2p]'); if(!b) return; e.preventDefault(); e.stopPropagation();
    const v = b.dataset.ui2p, H = document.documentElement; H.classList.toggle('ui2', v !== '0'); if(v !== '0') H.dataset.ui2p = v; else delete H.dataset.ui2p;
    try{ localStorage.setItem('siteLogM.themeUi2', v); }catch(er){}
    b.parentElement.querySelectorAll('button').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', String(on)); }); }, true);
  function stSeg(key, cur, opts){
    return '<span class="st2-seg" role="radiogroup">' + opts.map(([v, t]) =>
      '<button type="button" role="radio" aria-checked="' + (String(cur) === String(v)) + '" class="' + (String(cur) === String(v) ? 'on' : '')
      + '" data-stp="' + key + '|' + v + '">' + t + '</button>').join('') + '</span>';
  }
  function stTog(key, on, dis){
    return '<button type="button" class="st2-tog' + (on ? ' on' : '') + '" role="switch" aria-checked="' + !!on + '" data-stt="' + key + '"' + (dis ? ' disabled' : '') + '><i></i></button>';
  }
  function stLine(ic, t, d, ctl, col){
    return '<div class="st2-ln' + (col ? ' col' : '') + '"><span class="ic">' + ic + '</span><span class="stx"><b>' + t + '</b>'
      + (d ? '<small>' + d + '</small>' : '') + '</span>' + ctl + '</div>';
  }
