  /* ====== انتخاب طبقه (یکدست در همهٔ فرم‌ها) ======
     select اصلی پنهان می‌ماند تا فرم‌ها همان‌طور بخوانندش؛ روی آن یک دکمهٔ
     ظریف و یک پنجرهٔ کوچک با شبکهٔ طبقه‌ها (از بالا به پایین ساختمان) می‌نشیند */
  function flpEnhance(sel){
    if(!sel || sel.__flp) return;
    sel.__flp = true;
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'flp-btn';
    sel.insertAdjacentElement('afterend', btn);
    sel.classList.add('flp-hidden');
    const paint = () => {
      const o = sel.options[sel.selectedIndex];
      const v = sel.value;
      if(sel.dataset.flpm === '1' && /,/.test(v)){
        const L = v.split(',').map(k => { const f = BUILDING.find(x => x.key === k); return f ? String(f.label).replace(/^طبقهٔ\s*/, '') : k; });
        btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M5 9h14M5 15h14"/></svg>'
          + '<span>' + esc(toFa(L.length) + ' طبقه: ' + L.join('، ')) + '</span><i>▾</i>';
        return;
      }
      btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M5 9h14M5 15h14"/></svg>'
        + '<span class="' + (v ? '' : 'ph') + '">' + esc(o ? o.textContent : '—') + '</span><i>▾</i>';
    };
    paint();
    sel.addEventListener('change', paint);
    btn.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); flpOpen(sel, btn); });
  }
  function flpClose(){ const p = document.getElementById('flpPop'); if(p) p.remove(); }
  function flpOpen(sel, btn){
    flpClose();
    const opts = Array.from(sel.options);
    const special = opts.filter(o => !o.value || o.value === 'ALL');
    const floors = opts.filter(o => o.value && o.value !== 'ALL');
    const order = BUILDING.map(f => f.key);
    floors.sort((a, b) => order.indexOf(a.value) - order.indexOf(b.value));
    const multi = sel.dataset.flpm === '1';
    const curSet = new Set(String(sel.value || '').split(',').filter(Boolean));
    const it = o => '<button type="button" class="flp-it' + ((multi ? curSet.has(o.value) : o.value === sel.value) ? ' on' : '') + (/^B\d|^GF$/.test(o.value) ? ' bs' : '') + '" data-flpv="' + esc(o.value) + '">' + esc(o.textContent.replace(/^طبقهٔ\s*/, '')) + '</button>';
    const pop = document.createElement('div');
    pop.id = 'flpPop'; pop.className = 'flp-pop';
    pop.innerHTML = '<div class="flp-sp">' + special.map(o => '<button type="button" class="flp-wide' + (o.value === sel.value ? ' on' : '') + '" data-flpv="' + esc(o.value) + '">' + esc(o.textContent) + '</button>').join('') + '</div>'
      + '<div class="flp-grid">' + floors.map(it).join('') + '</div>'
      + (multi ? '<div class="flp-ft"><small>چند طبقه را با هم انتخاب کنید</small><button type="button" class="flp-done" data-flpdone="1">تمام</button></div>' : '');
    document.body.appendChild(pop);
    const r = btn.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight;
    const w = Math.min(320, vw - 24);
    pop.style.width = w + 'px';
    let left = Math.min(Math.max(12, r.right - w), vw - w - 12);
    pop.style.left = left + 'px';
    const below = vh - r.bottom > 300 || r.top < 300;
    pop.style.top = (below ? r.bottom + 6 : Math.max(12, r.top - 6 - Math.min(340, pop.offsetHeight))) + 'px';
    const on = pop.querySelector('.flp-it.on'); if(on) on.scrollIntoView({block: 'nearest'});
    pop.addEventListener('click', e => {
      if(e.target.closest('[data-flpdone]')){ flpClose(); return; }
      const b = e.target.closest('[data-flpv]'); if(!b) return;
      /* چندانتخابی: هر طبقه روشن/خاموش می‌شود و پنجره باز می‌ماند؛ «کل ساختمان» یا خالی تک‌انتخاب است */
      if(multi && b.dataset.flpv && b.dataset.flpv !== 'ALL'){
        e.stopPropagation();
        const v0 = b.dataset.flpv; if(curSet.has(v0)) curSet.delete(v0); else curSet.add(v0);
        const v = order.filter(k => curSet.has(k)).join(',');
        if(v && !Array.from(sel.options).some(o => o.value === v)){ const o = document.createElement('option'); o.value = v; o.textContent = v; sel.appendChild(o); }
        sel.value = v;
        b.classList.toggle('on', curSet.has(v0));
        pop.querySelectorAll('.flp-wide').forEach(x => x.classList.toggle('on', !v && !x.dataset.flpv));
        sel.dispatchEvent(new Event('change', {bubbles: true}));
        sel.dispatchEvent(new Event('input', {bubbles: true}));
        return;
      }
      sel.value = b.dataset.flpv;
      sel.dispatchEvent(new Event('change', {bubbles: true}));
      sel.dispatchEvent(new Event('input', {bubbles: true}));
      flpClose();
    });
  }
  document.addEventListener('click', e => { if(!e.target.closest || (!e.target.closest('#flpPop') && !e.target.closest('.flp-btn'))) flpClose(); }, true);
  window.addEventListener('scroll', e => { if(!(e.target && e.target.closest && e.target.closest('#flpPop'))) flpClose(); }, true);
  window.addEventListener('resize', flpClose);
  (function(){
    const scan = root => { if(root && root.querySelectorAll) root.querySelectorAll('select[data-flp]').forEach(flpEnhance); };
    scan(document);
    onAdded('select[data-flp]', flpEnhance, {now: true});
  })();

