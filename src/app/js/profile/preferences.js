  /* ====== تنظیمات شخصی، بخش‌بندی‌شده ======
     پروفایل · ظاهر · اعلان‌ها · شروع کار · حساب · دربارهٔ سامانه.
     همهٔ ترجیحات روی همین دستگاه ذخیره می‌شوند (upref). */
  const ST2_I = {
    sun:icon('sun'),
    txt:icon('text-aa'),
    mo:icon('pulse'),
    snd:icon('speaker-high'),
    bell:icon('bell'),
    badge:icon('notification'),
    home:icon('house'),
    deck:icon('cards'),
    info:icon('info'),
    ref:icon('arrow-clockwise')
  };
  /* ====== حالت نمایش دسکتاپ ====== */
  const VM_I = {
    studio: icon('layout'),
    classic: icon('list')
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
      + '<span class="vm-tx"><b>' + VM_I[m] + VM_T[m][0] + '</b><small>' + VM_T[m][1] + '</small></span><span class="vm-ck" aria-hidden="true">' + icon('check') + '</span></button>';
    return '<span class="vm-cards" role="radiogroup" aria-label="حالت نمایش">' + card('studio') + card('classic') + '</span>';
  }
  function vmSettingsLine(){
    return '';
    return '<div class="st2-ln col vm-ln"><span class="ict m ic">' + VM_I[vmMode()] + '</span><span class="stx"><b>حالت نمایش</b><small>فقط روی همین رایانه؛ با انتخاب، صفحه یک لحظه تازه می‌شود</small></span>' + vmCardsHtml() + '</div>';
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
    return '<div class="st2-ln' + (col ? ' col' : '') + '"><span class="ict m ic">' + ic + '</span><span class="stx"><b>' + t + '</b>'
      + (d ? '<small>' + d + '</small>' : '') + '</span>' + ctl + '</div>';
  }
