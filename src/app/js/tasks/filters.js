  /* ====== فهرست کشویی تازهٔ فیلترها ======
     select هر کشوی فیلتر سر جایش می‌ماند (منطق فیلترها دست نمی‌خورد) ولی پنهان
     می‌شود و یک دکمهٔ هم‌شکل با فیلتر v2 جایش می‌نشیند: مقدار فعلی، نشان فعال
     بودن، و فهرستی با تیک گزینهٔ انتخابی؛ اگر گزینه‌ها زیاد باشد کادر جست‌وجو هم
     دارد. روی موبایل از پایین صفحه باز می‌شود. انتخاب، همان change را می‌فرستد. */
  (function(){
    /* همهٔ فهرست‌های کشویی سایت (به‌جز طبقه که انتخابگر خودش را دارد) */
    const NS_SEL = 'select:not([multiple]):not([size]):not([data-flp]):not([data-nons])';
    const CHK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    const CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
    let open = null;   // {sel, btn, pop, q}
    const labelOf = sel => { const o = sel.options[sel.selectedIndex]; return o ? o.textContent.trim() : ''; };
    const isEmpty = sel => !sel.value;
    function sync(sel, full){
      const b = sel.__nsBtn; if(!b) return;
      /* سرعت: اگر مقدار، تعداد گزینه‌ها و حالت فهرست عوض نشده، کاری نیست */
      const sig = sel.value + '|' + sel.options.length + '|' + sel.disabled + '|' + sel.hidden + '|' + sel.style.display;
      if(!full && sel.__nsSig === sig) return;
      sel.__nsSig = sig;
      b.querySelector('.ns-v').textContent = labelOf(sel) || '—';
      b.classList.toggle('on', !isEmpty(sel));
      b.disabled = sel.disabled;
      if(full === true) sel.__nsCssHide = sel.isConnected && getComputedStyle(sel).display === 'none';
      b.hidden = sel.hidden || sel.style.display === 'none' || !!sel.__nsCssHide;
    }
    /* تغییرهای پشت سر هم یک بار و در فریم بعد اعمال می‌شوند (getComputedStyle در وسط کار، کل صفحه را دوباره می‌چید) */
    const nsQ = new Set(); let nsQRaf = 0;
    function nsQueue(sel){ nsQ.add(sel); if(!nsQRaf) nsQRaf = requestAnimationFrame(() => { nsQRaf = 0; const L = Array.from(nsQ); nsQ.clear();
      /* اول همهٔ خواندن‌ها، بعد همهٔ نوشتن‌ها: یک بار چیدمان صفحه به‌جای یک بار برای هر فهرست */
      L.forEach(x => { x.__nsCssHide = x.isConnected && getComputedStyle(x).display === 'none'; }); L.forEach(x => sync(x, 2)); }); }
    /* اندازه از خود select: هم‌قد کادرهای کنارش؛ اگر جا کم بود به اندازهٔ متن باز می‌شود */
    function fit(sel, b){
      const cs = getComputedStyle(sel), par = sel.parentElement;
      /* select بی‌زمینه درون یک قرص (نوار نما و ترتیب): دکمه هم بی‌قاب می‌ماند */
      if(/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor) && cs.backgroundImage === 'none' && !(parseFloat(cs.borderTopWidth) > 0)){ b.classList.add('bare'); return; }
      if(!sel.offsetWidth) return;
      const h = Math.round(sel.offsetHeight);
      if(h) b.style.height = Math.max(32, Math.min(44, h)) + 'px';
      if(h && h < 38) b.classList.add('sm');
      if(sel.closest('.field, .af, form, .te-f, .ctc-f, .dbx-pf') && parseFloat(cs.borderTopWidth) > 0 && cs.borderTopColor && !/rgba\(0, 0, 0, 0\)|transparent/.test(cs.borderTopColor)) b.style.borderColor = cs.borderTopColor;
      if(par){
        const pcs = getComputedStyle(par);
        const inner = par.clientWidth - parseFloat(pcs.paddingLeft) - parseFloat(pcs.paddingRight);
        const flexRow = /flex/.test(pcs.display) && !/column/.test(pcs.flexDirection);
        if(flexRow && parseFloat(cs.flexGrow) > 0){ b.style.flex = cs.flexGrow + ' 1 0'; b.style.minWidth = '0'; }
        else if(sel.offsetWidth < inner - 4) b.classList.add('inl');
        if(/grid/.test(pcs.display)) b.classList.remove('inl');
      }
    }
    /* سرعت: چند فهرست با هم — اول همهٔ خواندن‌ها (اندازه و سبک)، بعد همهٔ نوشتن‌ها */
    function enhanceMany(L){
      const P = [];
      L.forEach(sel => { if(sel.__nsBtn || !sel.options || !sel.isConnected) return; try{ P.push(enhance(sel, 1)); }catch(e){} });
      P.forEach(f => { try{ f && f.ins(); }catch(e){} });
      P.forEach(f => { try{ if(f) f.sel.__nsCssHide = getComputedStyle(f.sel).display === 'none'; }catch(e){} });
      P.forEach(f => { try{ f && sync(f.sel, 2); }catch(e){} });
    }
    function enhance(sel, defer){
      if(sel.__nsBtn || !sel.options) return;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'ns-btn';
      b.setAttribute('aria-haspopup', 'listbox');
      const lab = sel.id ? document.querySelector('label[for="' + CSS.escape(sel.id) + '"]') : null;
      const fl = sel.closest('.field');
      const lt = sel.getAttribute('aria-label') || (lab ? lab.textContent : '') || (sel.closest('label') ? (sel.closest('label').querySelector('span, u') || {}).textContent : '') || (fl && fl.querySelector('label') ? fl.querySelector('label').textContent : '');
      if(lt && lt.trim()) b.setAttribute('aria-label', lt.trim().replace(/[:：]\s*$/, ''));
      b.innerHTML = '<span class="ns-v"></span><i class="ns-ar">' + CHEV + '</i>';
      if(sel.classList.contains('ns-native') === false) fit(sel, b);
      const ins = () => {
        sel.__nsBtn = b; b.__sel = sel;
        sel.classList.add('ns-native');
        sel.insertAdjacentElement('afterend', b);
        b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); open && open.sel === sel ? close() : show(sel); });
        sel.addEventListener('change', () => sync(sel));
        new MutationObserver(() => nsQueue(sel)).observe(sel, {childList:true, subtree:true, attributes:true, attributeFilter:['disabled','hidden','style','class']});
      };
      if(defer) return {sel, ins};
      ins(); sync(sel, true);
    }
    function listHtml(sel, q){
      const n = s => toEn(String(s || '')).toLowerCase().replace(/[يى]/g, 'ی').replace(/ك/g, 'ک');
      const qq = n(q || '');
      const opts = Array.from(sel.options).filter(o => !o.disabled || o.value === sel.value);
      const shown = qq ? opts.filter(o => n(o.textContent).indexOf(qq) !== -1) : opts;
      if(!shown.length) return '<div class="ns-none">موردی پیدا نشد</div>';
      return shown.map(o => {
        const on = o.value === sel.value;
        return '<button type="button" role="option" class="ns-o' + (on ? ' on' : '') + (o.value ? '' : ' all') + '" data-nsv="' + esc(o.value) + '" aria-selected="' + on + '">'
          + '<span>' + esc(o.textContent.trim() || '—') + '</span><i>' + (on ? CHK : '') + '</i></button>';
      }).join('');
    }
    function show(sel){
      close();
      const btn = sel.__nsBtn;
      const many = sel.options.length > 8;
      const pop = document.createElement('div');
      pop.className = 'ns-pop';
      pop.setAttribute('role', 'listbox');
      const t = (btn.getAttribute('aria-label') || '').trim();
      pop.innerHTML = (t ? '<div class="ns-h">' + esc(t) + '</div>' : '')
        + (many ? '<label class="ns-q"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input type="search" placeholder="جست‌وجو…" autocomplete="off"></label>' : '')
        + '<div class="ns-l">' + listHtml(sel, '') + '</div>';
      document.body.appendChild(pop);
      const mob = window.matchMedia('(hover:none)').matches;
      /* همیشه کشویی واقعی، چسبیده به همان دکمه؛ به اندازهٔ جای خالی بالا یا پایین */
      const r = (btn.classList.contains('bare') && btn.parentElement ? btn.parentElement : btn).getBoundingClientRect();
      const vv = window.visualViewport, vh = vv ? vv.height : window.innerHeight, vw = window.innerWidth;
      const nav = document.querySelector('.bnav, #bottomNav, .bottom-nav');
      const navH = (mob && nav && nav.offsetParent) ? nav.getBoundingClientRect().height : 0;
      pop.style.minWidth = Math.min(Math.max(r.width, 180), vw - 16) + 'px';
      pop.style.maxWidth = Math.min(420, vw - 16) + 'px';
      const w = Math.min(Math.max(pop.offsetWidth, r.width, 180), vw - 16);
      pop.style.width = w + 'px';
      /* راست‌چین: لبهٔ راست فهرست با لبهٔ راست دکمه */
      pop.style.left = Math.min(Math.max(8, r.right - w), vw - w - 8) + 'px';
      const below = vh - navH - r.bottom - 10, above = r.top - 10;
      const need = Math.min(pop.scrollHeight, 340);
      if(below < need && above > below){ pop.style.bottom = (window.innerHeight - r.top + 4) + 'px'; pop.style.maxHeight = Math.min(340, above) + 'px'; pop.classList.add('up'); }
      else{ pop.style.top = (r.bottom + 4) + 'px'; pop.style.maxHeight = Math.max(140, Math.min(340, below)) + 'px'; }
      btn.classList.add('open'); btn.setAttribute('aria-expanded', 'true');
      open = {sel, btn, pop};
      pop.addEventListener('click', e => {
        const o = e.target.closest('[data-nsv]'); if(!o) return;
        e.stopPropagation();
        if(sel.value !== o.dataset.nsv){ sel.value = o.dataset.nsv; sel.dispatchEvent(new Event('input', {bubbles:true})); sel.dispatchEvent(new Event('change', {bubbles:true})); }
        sync(sel); close(); btn.focus({preventScroll:true});
      });
      const qi = pop.querySelector('.ns-q input');
      if(qi){ qi.addEventListener('input', () => { pop.querySelector('.ns-l').innerHTML = listHtml(sel, qi.value); }); if(!mob) setTimeout(() => qi.focus(), 20); }
      void mob;
      const cur = pop.querySelector('.ns-o.on'); if(cur) cur.scrollIntoView({block:'nearest'});
    }
    function close(){
      if(!open) return;
      open.btn.classList.remove('open'); open.btn.setAttribute('aria-expanded', 'false');
      if(open.pop.__bg) open.pop.__bg.remove();
      open.pop.remove(); open = null;
    }
    document.addEventListener('click', e => { if(open && !open.pop.contains(e.target)) close(); });
    document.addEventListener('keydown', e => {
      if(!open) return;
      if(e.key === 'Escape'){ e.preventDefault(); const b = open.btn; close(); b.focus(); return; }
      if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){
        e.preventDefault();
        const os = Array.from(open.pop.querySelectorAll('.ns-o'));
        let i = os.indexOf(document.activeElement);
        i = e.key === 'ArrowDown' ? Math.min(os.length - 1, i + 1) : Math.max(0, i - 1);
        if(os[i]) os[i].focus();
      }
    });
    window.addEventListener('resize', close);
    document.addEventListener('scroll', e => { if(open && !open.pop.contains(e.target)) close(); }, true);
    /* مقدارهایی که کد عوض می‌کند (حذف فیلترها، کپسول ✕) بی‌رویداد change: بعد از هر کلیک همگام می‌شوند */
    let raf = 0;
    const syncAll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
      /* بی‌اندیس: آرگومان دوم sync یعنی «همگام‌سازی کامل»؛ forEach(sync) هر کلیک همهٔ دکمه‌ها را دوباره می‌نوشت */
      document.querySelectorAll('select.ns-native').forEach(x => sync(x));
      /* دکمه‌ای که select اش رفته یا عوض شده، می‌رود */
      document.querySelectorAll('.ns-btn').forEach(b => { if(!b.__sel || !b.__sel.isConnected || b.__sel.__nsBtn !== b || b.previousElementSibling !== b.__sel) b.remove(); });
    }); };
    /* مقداری که کد بی‌رویداد می‌گذارد هم فوراً روی دکمه می‌آید */
    ['value', 'selectedIndex'].forEach(k => {
      const d = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, k);
      if(d && d.set) Object.defineProperty(HTMLSelectElement.prototype, k, {configurable:true, enumerable:d.enumerable, get(){ return d.get.call(this); }, set(v){ d.set.call(this, v); if(this.__nsBtn) sync(this); }});
    });
    /* کلیک روی برچسبِ فهرست هم بازش می‌کند */
    document.addEventListener('click', e => {
      const lab = e.target.closest && e.target.closest('label'); if(!lab || e.target.closest('.ns-btn, .ns-pop, input, button, a')) return;
      const sel = lab.htmlFor ? document.getElementById(lab.htmlFor) : lab.querySelector('select.ns-native');
      if(sel && sel.__nsBtn && !sel.__nsBtn.hidden && !sel.__nsBtn.disabled){ e.preventDefault(); setTimeout(() => show(sel), 0); }
    });
    document.addEventListener('click', () => setTimeout(syncAll, 0), true);
    document.addEventListener('change', syncAll, true);
    /* سرعت بارگذاری: پیش‌تر همهٔ فهرست‌های کل صفحه (صدها، بیشترشان در بخش‌های پنهان) یکجا
       در DOMContentLoaded آراسته می‌شدند و نیم ثانیه صفحهٔ خانه را نگه می‌داشتند؛
       حالا تکه‌تکه در زمان بیکاری، بی‌آنکه صفحه منتظر بماند */
    const scan = () => {
      const L = Array.from(document.querySelectorAll(NS_SEL)); let i = 0;
      const idle = window.requestIdleCallback || (f => setTimeout(f, 16));
      const step = () => { const t = performance.now();
        const B = []; while(i < L.length && B.length < 40 && performance.now() - t < 8){ const x = L[i++]; if(x.isConnected && !x.__nsBtn) B.push(x); }
        enhanceMany(B);
        if(i < L.length) idle(step, {timeout: 500}); };
      idle(step, {timeout: 300});
    };
    /* سرعت: فقط گره‌های تازه بررسی می‌شوند و در هر قاب حداکثر یک بار */
    let nsPend = [], nsT = 0;
    new MutationObserver(muts => {
      muts.forEach(m => m.addedNodes.forEach(n => { if(n.nodeType === 1) nsPend.push(n); }));
      if(!nsPend.length || nsT) return;
      nsT = requestAnimationFrame(() => {
        nsT = 0; const L = nsPend; nsPend = []; let hit = false;
        const B = [];
        L.forEach(n => { if(!n.isConnected) return; if(n.matches && n.matches('select')){ if(n.matches(NS_SEL)){ B.push(n); hit = true; } return; }
          if(n.querySelector && n.querySelector('select')){ n.querySelectorAll(NS_SEL).forEach(x => { B.push(x); hit = true; }); } });
        enhanceMany(B);
        if(hit) syncAll();
      });
    }).observe(document.documentElement, {childList:true, subtree:true});
    if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else setTimeout(scan, 0);
  })();

  /* کشوی جست‌وجو، زیر کشوی فیلتر — در هر سه برگه.
     هم‌شکل فیلتر v2: دکمهٔ قرصی، پنل با کادر بزرگ، و وقتی عبارتی فعال
     است، کپسولش زیر دکمه می‌ماند (حتی با کشوی بسته) و با ✕ پاک می‌شود.
     جست‌وجوهای اخیر هر بخش جدا نگه داشته می‌شوند. */
  function makeSearchDrawer(afterEl, id, placeholder, onType){
    if(!afterEl || document.getElementById(id)) return document.getElementById(id);
    const SEARCH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" '
      + 'stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'
      + '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>';
    const CLOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
    const RKEY = 'siteLogM.sdRecent.' + id;
    const recent = () => { try{ return JSON.parse(localStorage.getItem(RKEY) || '[]') || []; }catch(e){ return []; } };
    const remember = q => {
      q = String(q || '').trim(); if(q.length < 2) return;
      try{ localStorage.setItem(RKEY, JSON.stringify([q].concat(recent().filter(x => x !== q)).slice(0, 6))); }catch(e){}
    };
    const d = document.createElement('div');
    d.className = 'fdrawer sdrawer fd2 sd2';
    d.id = id;
    d.innerHTML = '<button type="button" class="fd-toggle" aria-expanded="false" aria-label="جست‌وجو" title="جست‌وجو">'
      +   '<span class="fd-ic">' + SEARCH + '</span><b>جست‌وجو</b>'
      +   '<span class="fd-n"></span><span class="fd-ar">▾</span>'
      + '</button>'
      + '<div class="fd-chips sd-chips"></div>'
      + '<div class="fd-body"><div class="sd-row">'
      +   '<span class="sd-ic" aria-hidden="true">' + SEARCH + '</span>'
      +   '<input type="text" class="sd-in" inputmode="search" enterkeyhint="search" autocomplete="off" '
      +     'placeholder="' + esc(placeholder || 'جست‌وجو…') + '" aria-label="جست‌وجو">'
      +   '<button type="button" class="sd-clear" aria-label="پاک کردن" title="پاک کردن" hidden><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button>'
      + '</div>'
      + '<div class="sd-foot"><div class="sd-rec"></div><span class="sd-hint">چند کلمه را با فاصله بنویسید؛ مواردی می‌آیند که همه را داشته باشند.</span></div>'
      + '</div>';
    afterEl.parentNode.insertBefore(d, afterEl.nextSibling);
    /* همه‌جا یک‌شکل: کادر جست‌وجو همیشه باز است و دکمهٔ فیلتر کنارش در همان
       ردیف؛ برچسب‌ها و پنل فیلتر زیر هر دو، تمام‌عرض. */
    d.classList.add('sd-open');
    if(afterEl.classList && afterEl.classList.contains('fdrawer') && !d.closest('#taskFiltersHost')){
      const tb = document.createElement('div');
      tb.className = 'ftb';
      afterEl.parentNode.insertBefore(tb, afterEl);
      tb.appendChild(d); tb.appendChild(afterEl);
    }

    const btn = d.querySelector('.fd-toggle');
    const inp = d.querySelector('.sd-in');
    const clr = d.querySelector('.sd-clear');
    const chips = d.querySelector('.sd-chips');
    const rec = d.querySelector('.sd-rec');
    const paintRec = () => {
      const r = recent().filter(x => x !== inp.value.trim());
      rec.innerHTML = r.length ? '<u>' + CLOCK + 'اخیر</u>' + r.map(x => '<button type="button" class="sd-r" data-sdr="' + esc(x) + '">' + esc(x) + '</button>').join('') : '';
    };
    const setOpen = open => {
      d.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.querySelector('.fd-ar').textContent = open ? '▴' : '▾';
      if(open){ paintRec(); setTimeout(() => inp.focus(), 30); }
    };
    btn.addEventListener('click', () => setOpen(!d.classList.contains('open')));
    let tmr = null, saveT = null;
    const paint = () => {
      const q = inp.value.trim();
      clr.hidden = !inp.value;
      d.classList.toggle('active', !!q);
      d.querySelector('.fd-n').textContent = q ? '۱' : '';
      chips.innerHTML = q ? '<button type="button" class="fd-chip sd-chip" title="پاک کردن جست‌وجو"><u>جست‌وجو</u><b>«' + esc(q) + '»</b><i>✕</i></button>' : '';
      return q;
    };
    /* وقتی جای دیگری مقدار کادر را عوض می‌کند (مثلاً رفتن به فعالیت‌های یک نفر) */
    d.sdSync = paint;
    /* پاک کردن از بیرون (رفتن به صفحه یا پوشهٔ دیگر): همان مسیر دکمهٔ ✕، تا فیلتر هم برداشته شود */
    d.sdClear = () => { if(!inp.value && !d.classList.contains('active')) return false; clearTimeout(tmr); inp.value = ''; fire(); return true; };
    const fire = () => {
      clearTimeout(tmr);
      const q = paint();
      clearTimeout(saveT);
      if(q) saveT = setTimeout(() => remember(q), 1500);
      onType(q);
    };
    // فهرست‌های بلند با هر حرف دوباره کشیده نمی‌شوند؛ کمی صبر تا تایپ تمام شود
    inp.addEventListener('input', () => {
      clr.hidden = !inp.value;
      clearTimeout(tmr);
      tmr = setTimeout(fire, 180);
    });
    inp.addEventListener('keydown', e => {
      if(e.key === 'Enter'){ e.preventDefault(); fire(); remember(inp.value); paintRec(); }
      if(e.key === 'Escape'){ e.preventDefault(); if(inp.value){ inp.value = ''; fire(); } else setOpen(false); }
    });
    clr.addEventListener('click', () => { inp.value = ''; fire(); paintRec(); inp.focus({preventScroll:true}); });
    chips.addEventListener('click', () => { inp.value = ''; fire(); paintRec(); });
    /* لمس «اخیر» فوکوس کادر را نگیرد، وگرنه فهرست پیش از کلیک بسته می‌شود */
    d.querySelector('.sd-foot').addEventListener('mousedown', e => e.preventDefault());
    inp.addEventListener('focus', paintRec);
    rec.addEventListener('click', e => {
      const b = e.target.closest('[data-sdr]'); if(!b) return;
      inp.value = b.dataset.sdr; fire(); remember(inp.value); paintRec();
    });
    return d;
  }

  // آیا متن ردیف با عبارت جست‌وجو می‌خواند؟
  function rowMatches(vals, q){
    if(!q) return true;
    const hay = toEn(vals.filter(Boolean).join(' ')).toLowerCase();
    return toEn(q).toLowerCase().split(/\s+/).filter(Boolean)
      .every(w => hay.indexOf(w) !== -1);
  }

  let qReport = '', qTask = '', qAdmin = '';

  function wrapFilterDrawer(barId, drawerId, label){
    // نشانهٔ قیف داخل خود تابع ساخته می‌شود تا به ترتیب اجرا وابسته نباشد
    const FUNNEL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" '
      + 'stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'
      + '<path d="M3 5h18l-7 8v6l-4 2v-8z"/></svg>';
    const bar = document.getElementById(barId);
    if(!bar || bar.closest('.fdrawer')) return document.getElementById(drawerId);
    const d = document.createElement('div');
    d.className = 'fdrawer fd2';
    d.id = drawerId;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'fd-toggle';
    btn.setAttribute('aria-label', label || 'فیلترها'); btn.title = label || 'فیلترها';
    btn.innerHTML = '<span class="fd-ic">' + FUNNEL + '</span>'
      + '<b>' + esc(label || 'فیلترها') + '</b>'
      + '<span class="fd-n"></span><span class="fd-ar">▾</span>';
    const body = document.createElement('div');
    body.className = 'fd-body';
    /* برچسب‌های فیلترهای فعال، زیر دکمه؛ با ✕ همان فیلتر برداشته می‌شود */
    const chips = document.createElement('div');
    chips.className = 'fd-chips';
    bar.parentNode.insertBefore(d, bar);
    body.appendChild(bar);
    d.appendChild(btn); d.appendChild(chips); d.appendChild(body);
    const sync = () => setTimeout(() => fdChipsPaint(d), 0);
    body.addEventListener('change', sync);
    body.addEventListener('input', sync);
    body.addEventListener('click', e => { if(e.target.closest('button')) setTimeout(() => fdChipsPaint(d), 60); });
    setTimeout(() => fdChipsPaint(d), 300);
    bar.style.display = 'flex';
    bar.style.marginTop = '0';
    btn.addEventListener('click', () => {
      const open = d.classList.toggle('open');
      btn.querySelector('.fd-ar').textContent = open ? '▴' : '▾';
    });
    return d;
  }

  /* فیلترهای فعالِ یک کشو: هر select یا کادر متنیِ پرشده یک برچسب */
  function fdActive(d){
    const out = [];
    const body = d.querySelector(':scope > .fd-body');
    if(!body) return out;
    body.querySelectorAll('select, input[type=text], input[type=search], input[type=date], input:not([type])').forEach(el => {
      if(el.disabled || ((el.hidden || el.closest('[hidden]')) && !el.dataset.fdcombo)) return;
      const v = String(el.value || '').trim();
      if(!v) return;
      const fld = el.closest('.field');
      const lab = (fld && fld.querySelector('label')) ? fld.querySelector('label').textContent.trim()
        : (el.getAttribute('aria-label') || el.placeholder || '');
      let txt = v;
      if(el.tagName === 'SELECT'){
        // مرتب‌سازی و مانند آن («همه» ندارد) فیلتر حساب نمی‌شود
        if(!Array.from(el.options).some(o => o.value === '')) return;
        const o = el.options[el.selectedIndex];
        if(!o || o.value === '' ) return;
        txt = o.textContent.replace(/^[\u2600-\u27BF\uD83C-\uDBFF\uDC00-\uDFFF\uFE0F\s]+/, '').trim();
      }
      out.push({el, lab, txt});
    });
    return out;
  }
  function fdChipsPaint(d){
    try{ pkSelectsSync(); }catch(e){}
    const c = d && d.querySelector(':scope > .fd-chips');
    if(!c) return;
    const A = fdActive(d);
    d.__fdA = A;
    c.innerHTML = A.length
      ? A.map((a, i) => '<button type="button" class="fd-chip" data-fdx="' + i + '" title="برداشتن این فیلتر">'
          + (a.lab ? '<u>' + esc(a.lab) + '</u>' : '') + '<b>' + esc(a.txt) + '</b><i>✕</i></button>').join('')
        + (A.length > 1 ? '<button type="button" class="fd-clear" data-fdclear="1">پاک کردن همه</button>' : '')
      : '';
    const n = d.querySelector('.fd-n');
    if(n && A.length){ n.textContent = toFa(A.length); d.classList.add('active'); }
  }
  document.addEventListener('click', e => {
    const x = e.target.closest('.fd-chips [data-fdx], .fd-chips [data-fdclear]');
    if(!x) return;
    const d = x.closest('.fdrawer');
    const A = (d && d.__fdA) || [];
    const clear = a => {
      a.el.value = '';
      if(a.el.dataset.fdcombo && personCombos[a.el.dataset.fdcombo]) personCombos[a.el.dataset.fdcombo].set('');
      a.el.dispatchEvent(new Event('input', {bubbles:true}));
      a.el.dispatchEvent(new Event('change', {bubbles:true}));
    };
    if(x.dataset.fdclear){
      const rs = d.querySelector('.fd-body button[id$="Reset"], .fd-body [data-freset]');
      if(rs) rs.click(); else A.forEach(clear);
    }else{
      const a = A[+x.dataset.fdx]; if(a) clear(a);
    }
    setTimeout(() => fdChipsPaint(d), 60);
  });

  // شمارندهٔ فیلترهای فعال روی دکمهٔ کشو
  function markDrawer(drawerId, n){
    const d = document.getElementById(drawerId);
    if(!d) return;
    setTimeout(() => fdChipsPaint(d), 0);
    const el = d.querySelector('.fd-n');
    if(!el) return;
    el.textContent = n ? toFa(n) : '';
    d.classList.toggle('active', !!n);
  }

  function buildTaskFilters(){
    stashTaskFilters();   // اگر داخل پنجره بود، اول به جای امن برمی‌گردد
    taskFilters.refresh();
    const d = wrapFilterDrawer('taskFilters', 'taskFilterDrawer', 'فیلتر');
    if(d){
      d.style.display = '';
      makeSearchDrawer(d, 'taskSearch', 'عنوان، مسئول، موقعیت…',
        q => { qTask = q; applyTaskFilters(); });
    }
    markDrawer('taskFilterDrawer', taskFilters.any() ? 1 : 0);
  }

  function applyTaskFilters(){
    markDrawer('taskFilterDrawer', taskFilters.any() ? 1 : 0);
    const who = elVal('taskWho');
    const list = taskFilters.apply(tasksForWho()).filter(r => rowMatches([
      pick(r,T.title), pick(r,T.m1), pick(r,T.m2), pick(r,T.side),
      pick(r,T.pos), pick(r,T.blockers)], qTask));
    lastTasks = {list, who, all: tasksAll};
    /* زبانهٔ کارها باز نیست: فهرست بعداً (با باز شدن زبانه) ساخته می‌شود — روی گوشی ساختنش در پس‌زمینه ~۶۰۰ms قفل می‌کرد */
    const pt = document.getElementById('panelTasks');
    if(pt && (pt.hidden || pt.classList.contains('ws-mod'))){ applyTaskFilters.dirty = true; return; }
    applyTaskFilters.dirty = false;
    renderTasks(list, who);
  }

  let tasksLoaded = false;

  // موارد اداری به شکل فعالیت، برای مسئولان اداری
  function adminAsTasks(A){
    if(!A) return [];
    const out = [];
    const mk = (title, owner, side, start, due, status, pos, kind, id, extra) => {
      if(!owner) return;
      const o = {
        'عنوان فعالیت': title, 'مسئول 1': owner, 'طرف عملیات': side,
        'موقعیت': pos || '', 'تاریخ ابلاغ': start || '', 'موعد اتمام': due || '',
        'انجام شده': status === 'done' ? 1 : '',
        'در حال اجرا': status === 'doing' ? 1 : '',
        'انجام نشده': status === 'todo' ? 1 : '',
        '__adm': true, '__admKind': kind || '', '__admId': id || '',
        '__amount': (extra && extra.amount) || '',
        // سطر خام، تا بتوان همان کارت بخش اداری را اینجا هم کشید
        '__admRow': (extra && extra.row) || null
      };
      out.push(o);
    };

    /* وقتی سند در گردش پیمانکار یا کارفرماست، توپ در زمین آن‌هاست: ردیف
       به‌نام همان پیمانکار (طرف قرارداد) یا «کارفرما» ساخته می‌شود و دیگر
       زیر نام مسئولِ داخلی نمی‌آید. با رد یا تأیید، دوباره به مسئول برمی‌گردد. */
    const outsideOwner = (r, partyKeys) => {
      const st = String(effectiveReview(r) || '');
      if(st === 'بررسی پیمانکار') return String(pick(r, partyKeys) || '').trim() || 'پیمانکار';
      if(st === 'بررسی کارفرما') return 'کارفرما';
      return '';
    };
    const mkOut = () => { const o = out[out.length - 1]; if(o) o.__offsite = true; };
    /* ۸۸۴: موعدِ هر ردیف، موعدِ همان مرحله برای کسی است که کار دست اوست — نه «موعد تنظیم» مسئول سند
       (پیش‌تر بررسی‌کننده‌ها و پیگیرِ مرحله‌های بعد، موعد تنظیمِ شخص دیگری را در کانبان و کارهای من می‌دیدند) */
    const dueAt = (k, r) => { try{ const o = stageDueOf(k, r); return o ? o.due : ''; }catch(e){ return ''; } };

    /* سندِ ردشده کارِ اصلاح‌کننده است: عنوان «اصلاح پس از رد …»، شروع از تاریخ رد و موعد = مهلت اصلاح */
    const rjOf = r => { try{ return rjOpenOf(r); }catch(e){ return null; } };
    const rjTi = (ro, t) => ro ? 'اصلاح پس از ' + ro.st + ': ' + t : t;
    (A.statements || []).forEach(r => {
      const ow = outsideOwner(r, AD.sParty);
      const before = out.length, ro = rjOf(r);
      mk(rjTi(ro, 'صورت وضعیت ' + (pick(r,AD.sNo) || '') + ' — ' + (pick(r,AD.sName) || pick(r,AD.sParty) || '')),
        ow || pick(r, AD_OWNER.statement), 'صورت وضعیت',
        (ro && ro.d) || pick(r,AD.sDate), (ro && ro.due) || dueAt('statement', r),
        (isPaid(r) || admCancelled(r)) ? 'done' : 'doing', pick(r,AD.sParty),
        'statement', pick(r,AD.id), {amount: pick(r,AD.sAmount), row: r});
      if(ow && out.length > before) mkOut();
    });

    (A.contracts || []).forEach(r => {
      const n = pick(r,AD.cNotify);
      const rv = String(effectiveReview(r) || '');
      /* نوع ابلاغ حالا از مرحلهٔ رسیدگی می‌آید، پس قراردادِ در گردش را
         «انجام‌شده» نمی‌کند؛ اگر رسیدگی دارد، فقط تأیید نهایی تمامش می‌کند. */
      const status = rv ? ((rv === 'تایید شده' || rv === RV_PAID || rv === RV_CANCEL) ? 'done' : 'doing')
        : ((n === 'برون‌سازمانی' || n === 'درون‌سازمانی') ? 'done' : (n === 'Hold' ? 'todo' : 'doing'));
      const ow = outsideOwner(r, AD.cParty);
      const before = out.length, ro = rjOf(r);
      mk(rjTi(ro, ctLbl(r) + ' — ' + (pick(r,AD.cTitle) || '')),
        ow || pick(r, AD_OWNER.contract), 'قرارداد',
        (ro && ro.d) || pick(r,AD.cDate) || pick(r,AD.cStart), (ro && ro.due) || dueAt('contract', r),
        status, pick(r,AD.cParty), 'contract', pick(r,AD.id), {row: r});
      if(ow && out.length > before) mkOut();
    });

    /* ---- بررسی داخلی: یک ردیف برای هر مسئول بررسی ----
       تا حالا مورد اداری فقط برای مسئول اصلی‌اش ردیف می‌ساخت. کسی که
       به بررسی داخلی سپرده شده بود، آن را در فهرست فعالیت‌های خودش
       نمی‌دید و فقط از زنگوله خبردار می‌شد. این ردیف‌ها تا وقتی
       وضعیت روی «بررسی داخلی» یا «رد داخلی» است ساخته می‌شوند و به
       محض «تأیید داخلی» خودشان ناپدید می‌شوند. */
    const rvRows = (rows, kind, sideName, titleOf, startOf) => {
      (rows || []).forEach(r => {
        const st = String(pick(r,AD.review) || '');
        /* در «رد داخلی» نوبتِ اصلاح‌کننده است (ردیف مسئول)، نه بررسی‌کننده‌ها */
        if(st !== 'بررسی داخلی') return;
        const who = String(pick(r,AD.rvWho) || '').split('|')
          .map(x => x.trim()).filter(Boolean);
        if(!who.length) return;
        const doneSet = reviewersDoneOf(r);
        who.forEach(n => {
          const before = out.length;
          /* وضعیت این ردیف مالِ خودِ همین شخص است، نه مالِ کل مورد.
             تا حالا همیشه «در حال اجرا» می‌ماند چون از وضعیت مورد
             خوانده می‌شد و اعلامِ خودِ شخص هیچ اثری نداشت. */
          const didIt = doneSet.has(nameKey(n));
          mk('بررسی داخلی: ' + titleOf(r), n, sideName,
            rvStartOf(r, 'rvIS') || startOf(r), dueAt(kind, r),
            didIt ? 'done' : (st === 'رد داخلی' ? 'todo' : 'doing'),
            '', kind, pick(r,AD.id), {row: r});
          if(out.length > before){
            const o = out[out.length - 1];
            o.__rv = true;
            o.__rvName = n;                        // این ردیف مالِ چه کسی است
            o.__rvWho = who;                       // عکس همهٔ مسئولین بررسی
            o.__rvDone = reviewersDoneOf(r);
            o.__rvDays = daysSince(rvStartOf(r, 'rvIS'));
          }
        });
      });
    };
    rvRows(A.statements, 'statement', 'صورت وضعیت',
      r => 'صورت وضعیت ' + (pick(r,AD.sNo) || '') + ' — '
           + (pick(r,AD.sName) || pick(r,AD.sParty) || ''),
      r => pick(r,AD.sDate));
    rvRows(A.contracts, 'contract', 'قرارداد',
      r => ctLbl(r) + ' — ' + (pick(r,AD.cTitle) || ''),
      r => pick(r,AD.cDate) || pick(r,AD.cStart));

    (A.minutes || []).forEach(r => mkMinute(r));
    function mkMinute(r){
      const o = minuteTaskRow(r);
      /* نامِ کوتاهِ پرسنل («نوری») به نام کامل همان نفر برگردانده می‌شود تا
         بند زیر پرسنل بنشیند؛ اگر مسئول انجام پیمانکار است، ردیف «خارج سازمان» است */
      o['مسئول 1'] = staffResolve(o['مسئول 1']);
      if(o['مسئول 2']) o['مسئول 2'] = staffResolve(o['مسئول 2']);
      if(o['مسئول 1'] && !isStaffName(o['مسئول 1']) && !mnRoleL(r, AD.mOwner).some(isStaffName)) o.__offsite = true;
      /* بندِ بی‌مسئول (فقط پیگیر یا حاضران) هم به کارتابل پیگیر و حاضرانش می‌رود */
      if(o['مسئول 1'] || o['مسئول 2'] || (function(){ try{ return mnAttOf(r).length > 0; }catch(e){ return false; } })()) out.push(o);
    }
    (A.letters || []).forEach(r => {
      const n = pick(r,AD.lNotify);
      /* نامه‌ای که رد شده (رد داخلی، رد پیمانکار، رد کارفرما) کار بازی
         نیست. */
      const rv = String(pick(r,AD.review) || '');
      if(REVIEW_BAD.indexOf(rv) !== -1) return;
      mk('نامه ' + (pick(r,AD.lNo) || '') + ' — ' + (pick(r,AD.lSubject) || ''),
        pick(r, AD_OWNER.letter), 'نامه',
        pick(r,AD.lDate), pick(r,AD.due),
        (n === 'برون‌سازمانی' || n === 'درون‌سازمانی') ? 'done' : (n === 'Hold' ? 'todo' : 'doing'),
        pick(r,AD.lParty), 'letter', pick(r,AD.id), {row: r});
    });

    /* اسناد طراحی در گردش: زیر نام کسی که سند الان دست اوست — نفر داخل
       پروژه، یا «کارفرما»، مشاور و پیمانکار در دستهٔ خارج سازمان */
    (A.designs || []).forEach(r => {
      const hn = dsHolderNow(r);
      if(!hn) return;
      let ow = '', off = false;
      if(hn.side === 'in') ow = hn.at || pick(r, AD_OWNER.design) || '';
      else if(hn.side === 'emp'){ ow = 'کارفرما'; off = true; }
      else { ow = hn.at || pick(r,AD.dParty) || dsSideOf(hn.side).t; off = true; }
      if(!ow) return;
      mk(pick(r,AD.dTitle) || ('سند طراحی ' + (pick(r,AD.dNo) || '')),
        ow, 'سند طراحی', hn.d || exact(r,'تاریخ ارسال'), dueAt('design', r), 'doing', pick(r,AD.dZone) || '', 'design', pick(r,AD.id), {row: r});
      if(off){ const o = out[out.length - 1]; if(o) o.__offsite = true; }
    });

    /* تدارکات: هر درخواست خریدی که قلم باز دارد، یک ردیف کلی به نام
       «کارفرما» — خرید با کارفرماست و پیگیری‌اش زیر همان دسته می‌آید */
    try{
      (prcState.list || []).forEach(req => {
        const open = req.items.filter(prIsOpen);
        if(!open.length) return;
        const hot = open.filter(it => prHot(req, it)).length;
        mk('تدارکات \u2066' + req.code + '\u2069 — ' + toFa(open.length) + ' قلم باز' + (hot ? '، ' + toFa(hot) + ' بحرانی' : '')
          + ' (' + open.slice(0, 2).map(it => it.d).join('، ') + (open.length > 2 ? '، …' : '') + ')',
          'کارفرما', 'تدارکات', req.date, '', 'doing', req.unit || '', 'prc', req.code, {});
        const o = out[out.length - 1];
        if(o){ o.__offsite = true; o.__prc = req; o.__prcHot = hot; }
      });
    }catch(e){}

    /* اگر یک نفر هم مسئول اصلیِ یک مورد باشد و هم مسئول بررسی داخلی‌اش،
       دو ردیف برای یک کار می‌گرفت. فقط مرحله‌ای می‌ماند که جلوتر است:
       تا وقتی در بررسی داخلی است، ردیف بررسی؛ و به محض «تأیید داخلی»
       ردیف بررسی خودش می‌رود و ردیف عادیِ همان مورد برمی‌گردد تا
       نوبت تأیید نهایی. */
    const rvOwned = new Set(out.filter(o => o.__rv)
      .map(o => String(o.__admId) + '|' + nameKey(o['مسئول 1'])));
    return out.filter(o =>
      o.__rv || !rvOwned.has(String(o.__admId) + '|' + nameKey(o['مسئول 1'])));
  }

  /* توابع بارگذاری با پوششِ حفظ اسکرول جایگزین می‌شوند. بعد از
     تعریفشان انجام می‌شود تا همه‌جای برنامه نسخهٔ پوشیده را صدا بزند. */
  loadAdmin = keepPlace('#adminView', loadAdmin);
