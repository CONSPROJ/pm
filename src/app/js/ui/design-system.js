/* سامانهٔ طراحی v1 — رفتارها:
   ۱) «در حال دریافت…» به‌جای متن، اسکلت بارگذاری (کلاس is-loading؛ با رسیدن داده خودش برمی‌گردد)
   ۲) گوشی: هر پنجره برگهٔ پایین‌کش؛ کشیدن از بالای برگه به پایین آن را می‌بندد */
(function(){
  const mqM = window.matchMedia ? matchMedia('(max-width:760px)') : {matches: false};
  const LOAD = /^\s*(در حال|درحال)\s/;
  const SKIP = '#confirmModal, #askConfirmModal, .pg-mode, .fx-page, .a2hs, #fvModal, .nfpop';
  /* اسکلت بارگذاری: شکلش از جایی که در آن است می‌آید */
  function sklKind(el){
    if(el.closest('#homeView')) return 'home';
    if(el.closest('#reportView, #panelView, .rcp')) return 'report';
    if(el.closest('[id^="admList-"], #adminView, .adm-host, #taskView, .la-board, .kt-list, #rcModal .rc-grid')) return 'rows';
    if(el.closest('#wsHost, #wsCtd, #regM, .fx-bd, .wh-in, #profileBody')) return 'cards';
    return 'rows';
  }
  const SK_W = [[68, 40], [54, 32], [74, 46], [48, 28], [62, 38], [58, 34]];
  function sklHtml(k){
    const bar = (w, c) => '<b class="' + (c || '') + '" style="width:' + w + '%"></b>';
    if(k === 'report') return '<div class="skl skl-rep" aria-hidden="true"><div class="sk-ks">' + [0, 1, 2, 3].map(() => '<div class="sk-k">' + bar(42, 's') + bar(64, 'l') + '</div>').join('') + '</div>'
      + '<div class="sk-ch"><div class="sk-ax">' + [58, 82, 46, 70, 90, 64, 76].map(h => '<i style="height:' + h + '%"></i>').join('') + '</div></div>'
      + '<div class="sk-rows">' + SK_W.slice(0, 3).map(w => '<div class="sk-r">' + '<i class="c"></i><span>' + bar(w[0]) + bar(w[1], 's') + '</span></div>').join('') + '</div></div>';
    if(k === 'home') return '<div class="skl skl-home" aria-hidden="true"><div class="sk-hero"><i class="av"></i><span>' + bar(30, 's') + bar(52, 'l') + '</span></div><div class="sk-ks">' + [0, 1, 2, 3].map(() => '<div class="sk-k">' + bar(40, 's') + bar(60, 'l') + '</div>').join('') + '</div>'
      + '<div class="sk-rows">' + SK_W.slice(0, 4).map(w => '<div class="sk-r"><i class="c"></i><span>' + bar(w[0]) + bar(w[1], 's') + '</span><i class="p"></i></div>').join('') + '</div></div>';
    if(k === 'cards') return '<div class="skl skl-cards" aria-hidden="true">' + SK_W.slice(0, 4).map(w => '<div class="sk-cd"><div class="sk-ct"><i class="c"></i><span>' + bar(w[0]) + bar(w[1], 's') + '</span><i class="p"></i></div>' + bar(88, 's') + bar(64, 's') + '</div>').join('') + '</div>';
    return '<div class="skl skl-rows" aria-hidden="true">' + SK_W.map(w => '<div class="sk-r"><i class="c"></i><span>' + bar(w[0]) + bar(w[1], 's') + '</span><i class="p"></i></div>').join('') + '</div>';
  }
  window.sklHtml = sklHtml;
  function scan(){
    t = 0;
    try{ atbPrep(); }catch(e){}
    document.querySelectorAll('div.empty, div.fx-wait').forEach(el => { if(el.classList.contains('tc-cell')) return; const on = LOAD.test(el.textContent || '') && el.childElementCount <= 2; if(on !== el.classList.contains('is-loading')) el.classList.toggle('is-loading', on);
      /* اسکلت هم‌شکلِ محتوای همان جا، به‌جای چرخک */
      if(on && !el.querySelector(':scope > .skl')){ el.insertAdjacentHTML('beforeend', sklHtml(sklKind(el))); el.classList.add('has-skl'); el.setAttribute('aria-busy', 'true'); }
      else if(!on && el.classList.contains('has-skl')){ el.querySelectorAll(':scope > .skl').forEach(x => x.remove()); el.classList.remove('has-skl'); el.removeAttribute('aria-busy'); } });
    if(!mqM.matches) return;
    /* صفحه‌ای که قبلاً برگه بوده و حالا تمام‌قد باز شده (پروفایل ← کارهای من)، برگه نماند */
    document.querySelectorAll('.modal-bg.ds-sheet:is(.pg-mode, .fx-page)').forEach(bg => { bg.classList.remove('ds-sheet'); const c = bg.firstElementChild; if(c){ c.classList.remove('ds-card'); c.style.transform = ''; c.style.transition = ''; } });
    document.querySelectorAll('.modal-bg:not([hidden]):not(.ds-sheet)').forEach(bg => { if(bg.matches(SKIP)) return; const c = bg.firstElementChild; if(!c) return; bg.classList.add('ds-sheet'); c.classList.add('ds-card'); });
  }
  let t = 0; const soon = () => { if(!t) t = setTimeout(scan, 60); };
  new MutationObserver(soon).observe(document.body, {childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden']});
  scan();
  /* مسیر صفحه: زدن روی نام بخش = برگشت به صفحهٔ آغاز همان بخش */
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#pageTitle.has-crumb .pt-tx'); if(!t) return;
    const cur = (document.getElementById('tabBar') || {dataset: {}}).dataset.cur; const id = {tasks: 'tabTasks', admin: 'tabAdmin', view: 'tabView'}[cur];
    if(cur === 'tasks' && window.wsSet){ window.wsSet(''); return; } const b = id && document.getElementById(id); if(b) b.click(); });
  /* جدول اسناد: مرتب‌سازی با زدن سرستون (دوباره = برعکس) — ترتیب برای هر نوع سند یادش می‌ماند */
  const ATS = {}; const faN = v => String(v || '').replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).trim();
  const cellKey = td => { const t = faN(td ? td.textContent : ''); if(/^\d{4}\/\d{1,2}\/\d{1,2}/.test(t)) return t.replace(/\/(\d)(?=\/|$)/g, '/0$1'); const n = parseFloat(t.replace(/[,٬\s]/g, '').replace(/[^\d.\-]/g, '')); return /\d/.test(t) && !isNaN(n) && /^[\d\s,٬.\-]+(\s*(میلیون|میلیارد|هزار|تومان|ریال|روز|٪|%))?/.test(t) ? n * (/میلیارد/.test(t) ? 1e9 : /میلیون/.test(t) ? 1e6 : /هزار/.test(t) ? 1e3 : 1) : t; };
  function atbSort(tb, col, dir){
    const body = tb.tBodies[0]; if(!body) return;
    const rows = Array.from(body.rows).filter(r => r.classList.contains('atb-r'));
    rows.sort((a, b) => { const x = cellKey(a.cells[col]), y = cellKey(b.cells[col]); const c = (typeof x === 'number' && typeof y === 'number') ? x - y : String(x).localeCompare(String(y), 'fa'); return dir === 'd' ? -c : c; });
    rows.forEach(r => body.appendChild(r));
    Array.from(tb.tHead.rows[0].cells).forEach((th, i) => { if(i === col) th.dataset.srt = dir; else delete th.dataset.srt; });
  }
  document.addEventListener('click', e => { const th = e.target.closest && e.target.closest('table.atb thead th'); if(!th || th.classList.contains('atb-i')) return;
    const tb = th.closest('table'), k = (tb.className.match(/atb-([a-z]+)/) || [])[1] || '', col = th.cellIndex;
    const dir = th.dataset.srt === 'a' ? 'd' : 'a'; ATS[k] = {col, dir}; atbSort(tb, col, dir); });
  /* خروجی CSV همان جدولی که دیده می‌شود (با همان ترتیب) */
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.atb-csv'); if(!b) return; const tb = b.parentElement.querySelector('table.atb'); if(!tb) return;
    const q = v => '"' + String(v || '').replace(/\s+/g, ' ').trim().replace(/"/g, '""') + '"';
    const head = Array.from(tb.tHead.rows[0].cells).slice(1).map(c => q(c.textContent.replace(/[↑↓]/g, '')));
    const rows = Array.from(tb.tBodies[0].rows).filter(r => r.classList.contains('atb-r')).map(r => Array.from(r.cells).slice(1).map(c => q(c.textContent)).join(','));
    const blob = new Blob(['﻿' + [head.join(',')].concat(rows).join('\n')], {type: 'text/csv'}); const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = ((tb.className.match(/atb-([a-z]+)/) || [])[1] || 'docs') + '.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); });
  function atbPrep(){ document.querySelectorAll('.atb-wrap').forEach(w => {
    const tb = w.querySelector('table.atb'); if(!tb || tb.__srt) return; tb.__srt = 1; const k = (tb.className.match(/atb-([a-z]+)/) || [])[1] || ''; if(ATS[k]) atbSort(tb, ATS[k].col, ATS[k].dir); }); }
  /* «زیر نظر …» در کارت شخص: کارت همان سرپرست */
  document.addEventListener('click', e => { const g = e.target.closest && e.target.closest('[data-pfgo]'); if(!g || !window.openProfile) return; e.preventDefault(); e.stopPropagation(); openProfile(g.dataset.pfgo); });
  /* کشیدن برگه */
  let drag = null;
  function sheetAtTop(el, c){
    for(let n = el; n && n !== c.parentElement; n = n.parentElement){
      if(n.nodeType !== 1) continue;
      if((n.scrollTop || 0) > 0){ const oy = getComputedStyle(n).overflowY; if(oy === 'auto' || oy === 'scroll' || n === c) return false; }
    }
    return true;
  }
  const closeSheet = (bg, c) => {
    const x = c.querySelector('[data-ctx], .dk-modal .x, .tx-x, .sp-x, [data-x], [data-ucdx], [data-fvx], .mc-x, [data-close], .modal-close, button[aria-label="بستن"], button.x');
    if(x){ x.click(); }
    else { bg.dispatchEvent(new MouseEvent('click', {bubbles: true})); }
    setTimeout(() => { c.style.transform = ''; c.classList.remove('ds-drag', 'ds-back'); if(document.body.contains(bg) && !bg.hidden && bg.offsetParent !== null && getComputedStyle(bg).display !== 'none'){ c.classList.add('ds-back'); } }, 60);
  };
  document.addEventListener('touchstart', e => {
    if(!mqM.matches) return; const c = e.target.closest && e.target.closest('.ds-sheet > .ds-card'); if(!c) return;
    const r = c.getBoundingClientRect(), y = e.touches[0].clientY;
    /* فقط از نوار بالای برگه (دستگیره و سربرگ) یا وقتی محتوا در بالاست.
       «بالا بودن» باید برای هر لایهٔ اسکرول‌شونده بین انگشت و برگه درست باشد — پیش‌تر فقط scrollTop خود برگه دیده می‌شد
       (همیشه ۰، چون اسکرول در modal-body است) و برگشتن به بالای محتوا برگه را می‌بست */
    const inHead = y - r.top < 64, top = sheetAtTop(e.target, c);
    if(!inHead && !top) return;
    if(e.target.closest('input, textarea, select, [contenteditable], .no-sheet-drag, .dk-track, .pf3-nav, [style*="overflow-x"]')) return;
    drag = {c, bg: c.parentElement, y0: y, x0: e.touches[0].clientX, dy: 0, head: inHead, t0: Date.now(), tg: e.target};
  }, {passive: true});
  document.addEventListener('touchmove', e => {
    if(!drag) return; const dy = e.touches[0].clientY - drag.y0, dx = e.touches[0].clientX - drag.x0;
    /* کشیدن افقی (ورق زدن، اسکرول افقی) برگه را نمی‌کشد */
    if(drag.dy === 0 && Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 6){ drag = null; return; }
    if(dy <= 0){ if(drag.dy > 0){ drag.c.style.transform = ''; } drag.dy = 0; if(!drag.head) drag = null; return; }
    if(!drag.head && !sheetAtTop(drag.tg, drag.c)){ drag.c.style.transform = ''; drag = null; return; }
    drag.dy = dy; drag.c.classList.add('ds-drag'); drag.c.style.transform = 'translateY(' + dy + 'px)';
  }, {passive: true});
  document.addEventListener('touchend', () => {
    if(!drag) return; const d = drag; drag = null; d.c.classList.remove('ds-drag');
    const fast = d.dy > 40 && Date.now() - d.t0 < 260;
    if(d.dy > 110 || fast){ d.c.style.transform = 'translateY(100%)'; d.c.classList.add('ds-back'); setTimeout(() => closeSheet(d.bg, d.c), 170); }
    else if(d.dy > 0){ d.c.classList.add('ds-back'); d.c.style.transform = ''; setTimeout(() => d.c.classList.remove('ds-back'), 220); }
  }, {passive: true});
})();
