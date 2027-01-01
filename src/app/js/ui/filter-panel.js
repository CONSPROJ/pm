  /* ====== پنجرهٔ فیلتر (flt): یکی برای کل سایت ======
     دکمهٔ قیف هر فهرست (ui/command-bar.js) همین پنجره را باز می‌کند؛ رایانه کنار دکمه، گوشی برگهٔ پایینی.
     ترتیب فیلترها همه‌جا یکی است: وضعیت، پیمانکار یا طرف، مسئول، طبقه، رشته، باقی، تاریخ و مبلغ.
     منبع فیلترها همان کنترل‌های خود بخش است و منطق و دسترسی هر بخش دست نمی‌خورد:
       ۱) ردیف دکمه‌ها (UF_CHIPS)؛ نام هر گروه در data-t ردیف، جدا با |
       ۲) <select data-ui="flt"> که با fltSel ساخته می‌شود؛ شمار هر گزینه در data-n
       ۳) نوار فیلتر صفحه‌های قدیمی (.fdrawer)؛ هر .field یک فیلتر است
     راهنما: docs/FILTERS_UNIFY.md */
  const FLT_K = [['s', /وضعیت|مرحله|نتیجه/, 'circle-dashed'], ['t', /تاریخ|بازه/, 'calendar-blank'], ['m', /مبلغ/, 'money'], ['p', /مسئول|گزارش‌دهنده|ثبت‌کننده|پیگیر|فرستنده|سرپرست/, 'user'], ['c', /پیمانکار|طرف|کارفرما|مشاور|شرکت|طراح/, 'hard-hat'], ['f', /طبقه|موقعیت|محل/, 'floors'], ['d', /رشته|تخصص/, 'blueprint'], ['k', /./, 'tag']];
  const FLT_R = ['s', 'c', 'p', 'f', 'd', 'k', 't', 'm'];
  const fltKind = t => FLT_K.find(x => x[1].test(t))[0], fltIc = k => FLT_K.find(x => x[0] === k)[2];
  const fltFire = el => { el.dispatchEvent(new Event('input', {bubbles: true})); el.dispatchEvent(new Event('change', {bubbles: true})); };
  /* فیلتری از راه دیگری عوض شد: دکمه و نشانه‌ها تازه شوند */
  const ufSoon = () => { if(window.ufSync) window.ufSync(); };
  /* کشوی یک بخش: L = [[مقدار، نام، شمار]]؛ وقتی فقط یک گزینه هست چیزی برای فیلتر نیست */
  function fltSel(attr, t, L, cur, keep){ L = L.filter(x => x[0]); return L.length < 2 && !cur && !keep ? '' : '<select data-ui="flt" data-uf="1" data-nons="1" data-t="' + esc(t) + '" aria-label="' + esc(t) + '" ' + attr + '><option value="">همه</option>' + L.map(x => '<option value="' + esc(x[0]) + '"' + (x[0] === cur ? ' selected' : '') + (x[2] == null ? '' : ' data-n="' + x[2] + '"') + '>' + esc(x[1] == null ? x[0] : x[1]) + '</option>').join('') + '</select>'; }
  /* گزینه‌های یک کشو از روی ردیف‌ها، پرشمارترین اول؛ val می‌تواند چند مقدار بدهد */
  function fltOpts(rows, val, name){ const M = new Map(); rows.forEach(r => new Set([].concat(val(r)).filter(Boolean)).forEach(v => M.set(v, (M.get(v) || 0) + 1))); return [...M].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0]), 'fa')).map(([v, n]) => [v, name ? name(v) : v, n]); }

  /* فیلترهای کشویی یک بخش با یک خط: defs = [[کلید، نام، مقدار ردیف، نام نمایشی]]؛ مقدارها در X (وضعیت خود بخش) می‌مانند.
     rows ردیف‌هایی است که از جست‌وجو و زبانه گذشته‌اند، تا شمار هر گزینه همان باشد که با زدنش دیده می‌شود.
     خروجی: html کنار جست‌وجو، rows بعد از فیلتر، any */
  const FLT_X = new Map();
  function fltMore(id, X, rows, defs, paint){
    /* کشویی که یک بار دیده شد با تنگ شدن فهرست ناپدید نمی‌شود */
    const seen = (FLT_X.get(id) || {seen: new Set()}).seen; FLT_X.set(id, {X, paint, seen}); const hit = (r, skip) => defs.every(d => !X[d[0]] || d[0] === skip || [].concat(d[2](r)).includes(X[d[0]])), pos = k => BUILDING.findIndex(f => f.key === k || floorLabel(f.key) === k);
    return {hit: r => hit(r), rows: rows.filter(r => hit(r)), any: defs.some(d => X[d[0]]), html: defs.map(d => { const c = X[d[0]] || '', L = fltOpts(rows.filter(r => hit(r, d[0])), d[2], d[3]); if(c && !L.some(x => x[0] === c)) L.push([c, d[3] ? d[3](c) : c, 0]); if(L.length > 1) seen.add(d[0]);
      if(fltKind(d[1]) === 'f') L.sort((a, b) => (pos(a[0]) + 1 || 999) - (pos(b[0]) + 1 || 999)); return fltSel('data-fltx="' + esc(id + '|' + d[0]) + '"', d[1], L, c, seen.has(d[0]) && L.length); }).join('')}; }
  document.addEventListener('change', e => { const a = e.target.dataset && e.target.dataset.fltx; if(!a) return; const i = a.indexOf('|'), o = FLT_X.get(a.slice(0, i)); if(o){ o.X[a.slice(i + 1)] = e.target.value; o.paint(); } });

  /* ---- خواندن فیلترهای یک فهرست ---- */
  const fltTxt = b => { const c = b.querySelector('[data-cn]'); let t = ''; b.childNodes.forEach(n => { if(n !== c && !(n.matches && n.matches('svg, .aq-d, [aria-hidden="true"]'))) t += n.textContent; }); return t.replace(/\s+/g, ' ').trim(); };
  const fltOn = b => b.classList.contains('on') || b.getAttribute('aria-selected') === 'true' || b.getAttribute('aria-pressed') === 'true';
  /* گروه‌های یک ردیف دکمه: هر چیز غیر دکمه (جداکننده) گروه تازه می‌سازد */
  function fltGroups(r){ const G = []; let g = []; Array.from(r.children).forEach(c => { if(c.matches('button, [role="tab"]')){ if(!c.hidden) g.push(c); } else if(g.length){ G.push(g); g = []; } }); if(g.length) G.push(g); return G.filter(x => x.length > 1); }
  const fltN = t => +toEn(String(t || '').replace(/[٬,\s+]/g, '')) || 0;
  function fltOfRow(r){ const T = String(r.dataset.t || '').split('|'); return fltGroups(r).map((g, i) => {
    const all = g.find(b => /^همه/.test(fltTxt(b))), t = T[i] || (all && /طبقات/.test(fltTxt(all)) ? 'طبقه' : 'وضعیت'), on = g.find(b => b !== all && fltOn(b)), o = b => ({v: String(g.indexOf(b)), t: fltTxt(b), n: b.querySelector('[data-cn]') ? fltN(b.querySelector('[data-cn]').textContent) : null, hot: b.matches('.hot, .bad, .alert, .late')});
    return {t, k: fltKind(t), cur: on ? String(g.indexOf(on)) : '', txt: on ? fltTxt(on) : '', opts: () => g.filter(b => b !== all).map(o), set: v => { const b = v === '' ? all || g.find(fltOn) : g[+v]; if(b && (v === '' || !fltOn(b))) b.click(); }}; }); }
  function fltOfSelect(el, t){ const o = el.options[el.selectedIndex], v = el.value; return {t, k: fltKind(t), cur: v, txt: v && o ? o.textContent.trim() : '', opts: () => Array.from(el.options).filter(x => x.value && (!x.disabled || x.value === v) && !x.hidden).map(x => ({v: x.value, t: x.textContent.trim(), n: x.dataset.n == null ? null : +x.dataset.n})), set: x => { if(el.value === x) return; el.value = x; fltFire(el); }}; }
  function fltOfField(f){ if(getComputedStyle(f).display === 'none') return null; const L = f.querySelector('label'), t = L ? L.textContent.trim() : '', sel = f.querySelector('select:not([data-ui="sort"])'), cb = f.querySelector('input[data-fdcombo]'), I = Array.from(f.querySelectorAll('input[type=text]:not([hidden])')).filter(i => !i.closest('.pcombo'));
    if(sel) return fltOfSelect(sel, t);
    if(cb){ const c = personCombos[cb.dataset.fdcombo]; return c ? {t, k: 'p', cur: cb.value, txt: cb.value, opts: () => c.names().map(n => ({v: n, t: n, n: c.count ? c.count(n) : null})), set: v => c.pick(v)} : null; }
    return I.length ? {t, k: fltKind(t), in: I, cur: I.some(i => i.value.trim()) ? '1' : '', txt: I.map((i, j) => i.value.trim() ? ['از ', 'تا '][j] + toFa(i.value.trim()) : '').filter(Boolean).join(' '), set: () => I.forEach(i => { if(i.value){ i.value = ''; fltFire(i); } })} : null; }
  function fltFields(S){ const F = []; S.rows.forEach(r => F.push(...fltOfRow(r))); S.sels.forEach(s => F.push(fltOfSelect(s, s.dataset.t || s.getAttribute('aria-label') || 'نوع'))); S.advs.forEach(d => d.querySelectorAll('.fd-body .field').forEach(f => { const x = fltOfField(f); if(x) F.push(x); }));
    return F.map((f, i) => Object.assign(f, {id: f.t + '~' + i})).sort((a, b) => FLT_R.indexOf(a.k) - FLT_R.indexOf(b.k)); }

  /* بعضی بخش‌ها با کمی تأخیر از نو کشیده می‌شوند؛ پس هر فیلتر فقط یک بار و با نام خودش برداشته می‌شود */
  const fltClear = get => get().filter(f => f.cur).map(f => f.id).forEach(id => { const f = get().find(x => x.id === id); if(f) f.set(''); });

  /* ---- ساخت پنجره ---- */
  const fltFace = (k, v) => k === 'p' || k === 'c' ? '<i class="flt-av">' + avatarHtml(v, 'sm', true) + '</i>' : '';
  const fltShow = (k, t) => k === 'p' || k === 'c' ? dqlShort(t) : t;
  function fltFill(btn){ return pop => {
    const box = document.createElement('div'); box.className = 'flt'; pop.appendChild(box); let at = '', q = '', sole = null; pop.__fb = btn; pop.__fh = btn.closest('.modal-bg, [id$="Area"], [id^="panel"]');
    /* بخش ممکن است با هر انتخاب از نو کشیده شود؛ همیشه نسخهٔ روی صفحه خوانده می‌شود */
    const src = () => { const S = pop.__fb.__uf; if(window.ufNow && (!S || S.rows.concat(S.sels, S.advs).some(x => !x.isConnected))) window.ufNow(); return pop.__fb.__uf; };
    const F = () => { const S = src(); return S ? fltFields(S).filter(f => f.in || f.cur || f.opts().length) : []; }, find = id => F().find(f => f.id === id), phone = pop.classList.contains('sh');
    const opt = (f, o, all) => '<button type="button" role="menuitemradio" class="flt-o' + (o.v === f.cur ? ' on' : '') + (o.n === 0 ? ' z' : '') + (all ? ' all' : '') + '" aria-checked="' + (o.v === f.cur) + '" data-fv="' + esc(o.v) + '">' + (all ? '' : fltFace(f.k, o.t)) + '<span title="' + esc(toFa(o.t)) + '">' + esc(toFa(all ? o.t : fltShow(f.k, o.t))) + '</span>' + (o.n ? '<em' + (o.hot ? ' class="hot"' : '') + '>' + toFa(o.n) + '</em>' : '') + icon('check') + '</button>';
    /* فهرست یک فیلتر؛ طرف‌ها زیر نام سمت خودشان (پیمانکار، کارفرما، مشاور…) */
    const list = f => { const nz = s => faFold(toEn(String(s || '')).toLowerCase()), O = f.opts(), L = q ? O.filter(o => nz(o.t).includes(nz(q))) : O, G = new Map(); let h = q ? '' : opt(f, {v: '', t: 'همه', n: null}, 1);
      if(f.k === 'c') L.forEach(o => { const s = (AVA_SIDE[ckT(() => avaSide(o.t), '')] || [])[1] || 'سایر'; if(!G.has(s)) G.set(s, []); G.get(s).push(o); });
      h += G.size > 1 ? [...G].sort((a, b) => (a[0] === 'سایر') - (b[0] === 'سایر')).map(([s, X]) => '<u class="flt-g">' + esc(s) + '</u>' + X.map(o => opt(f, o)).join('')).join('') : L.map(o => opt(f, o)).join('');
      return '<div class="flt-hd">' + (sole ? '<b>' + esc(f.t) + '</b>' : '<button type="button" class="flt-bk" data-flb="1" aria-label="بازگشت به فیلترها">' + icon('caret-right') + '<b>' + esc(f.t) + '</b></button>') + (f.cur ? '<button type="button" class="flt-x" data-fl0="' + esc(f.id) + '">برداشتن</button>' : '') + '</div>'
        + (O.length > 8 ? '<label class="flt-q">' + icon('magnifying-glass') + '<input type="search" placeholder="جست‌وجو در ' + toFa(O.length) + ' مورد" value="' + esc(q) + '" autocomplete="off"></label>' : '') + '<div class="flt-l" role="group" data-fl="' + esc(f.id) + '">' + (L.length ? h : '<p class="flt-no">موردی پیدا نشد</p>') + '</div>'; };
    const row = f => { const O = f.in ? [] : f.opts();
      if(f.in) return '<div class="flt-s"><u>' + esc(f.t) + '</u><div class="flt-rg">' + f.in.map((i, j) => '<input type="text" data-fli="' + esc(f.id) + '|' + j + '"' + (f.k === 't' ? ' class="date-in" data-fld="' + j + '"' : '') + ' inputmode="numeric" placeholder="' + esc(i.placeholder || ['از', 'تا'][j]) + '" aria-label="' + esc(f.t + '، ' + ['از', 'تا'][j]) + '" value="' + esc(i.value) + '">').join('') + '</div></div>';
      /* گزینه‌های کم و کوتاه همان‌جا؛ باقی در فهرست خودشان */
      if(!/[cpfd]/.test(f.k) && O.length <= 7 && O.reduce((a, o) => a + o.t.length + 4, 0) <= 78) return '<div class="flt-s" data-fl="' + esc(f.id) + '"><u>' + esc(f.t) + '</u><div class="flt-c">' + [{v: '', t: 'همه', n: null}].concat(O).map(o => '<button type="button" role="menuitemradio" aria-checked="' + (o.v === f.cur) + '" class="' + (o.v === f.cur ? 'on' : '') + (o.n === 0 ? ' z' : '') + '" data-fv="' + esc(o.v) + '">' + esc(toFa(o.t)) + (o.n ? '<em' + (o.hot ? ' class="hot"' : '') + '>' + toFa(o.n) + '</em>' : '') + '</button>').join('') + '</div></div>';
      return '<button type="button" role="menuitem" class="flt-r' + (f.cur ? ' on' : '') + '" data-flo="' + esc(f.id) + '">' + (f.cur && fltFace(f.k, f.txt) || '<i class="flt-i">' + icon(fltIc(f.k)) + '</i>') + '<span>' + esc(f.t) + '</span><b title="' + esc(toFa(f.txt)) + '">' + esc(f.cur ? toFa(fltShow(f.k, f.txt)) : 'همه') + '</b>' + icon('caret-left') + '</button>'; };
    const paint = () => { const L = F(); if(sole === null) sole = L.length === 1 && !L[0].in; else if(L.length > 1) sole = false; if(sole && L[0]) at = L[0].id; let f = at && find(at); if(!f) at = '';
      box.dataset.at = f ? 'l' : 'm'; uiPaint(box, f ? list(f) : '<div class="flt-hd"><b>فیلتر</b>' + (L.some(x => x.cur) ? '<button type="button" class="flt-x" data-fl0="*">پاک کردن همه</button>' : '') + '</div><div class="flt-m">' + L.map(row).join('') + '</div>' + (phone ? '<button type="button" class="flt-go" data-fle="1">دیدن فهرست</button>' : '')); };
    const go = to => { at = to; q = ''; paint(); if(!uiReduced()) box.animate([{opacity: .2, transform: 'translateX(' + (to ? -14 : 14) + 'px)'}, {opacity: 1, transform: 'none'}], {duration: 200, easing: 'cubic-bezier(.2,.8,.2,1)'}); const i = box.querySelector('.flt-q input'); if(i && !phone) i.focus({preventScroll: true}); const o = box.querySelector('.flt-o.on:not(.all)'); if(o) o.scrollIntoView({block: 'nearest'}); };
    const after = () => { setTimeout(ufSoon, 40); };
    box.addEventListener('click', e => { const q1 = s => e.target.closest(s); let b;
      if((b = q1('[data-flo]'))) return go(b.dataset.flo); if(q1('[data-flb]')) return go(''); if(q1('[data-fle]')) return window.cbShut();
      if((b = q1('[data-fl0]'))){ const id = b.dataset.fl0; if(id === '*') fltClear(F); else{ const f = find(id); if(f) f.set(''); if(!sole) at = ''; } paint(); return after(); }
      if((b = q1('[data-fv]'))){ const f = find(b.closest('[data-fl]').dataset.fl); if(f) f.set(b.dataset.fv); if(sole) window.cbShut(); else if(at) go(''); else paint(); return after(); } });
    box.addEventListener('input', e => { if(e.target.closest('.flt-q')){ q = e.target.value; paint(); } });
    box.addEventListener('change', e => { const d = e.target.dataset.fli; if(!d) return; e.stopPropagation(); const k = d.lastIndexOf('|'), f = find(d.slice(0, k)), i = f && f.in[+d.slice(k + 1)]; if(i && i.value !== e.target.value){ i.value = e.target.value; fltFire(i); after(); } });
    pop.__fltR = () => { const a = document.activeElement; if(box.isConnected && !(a && a.matches('input') && box.contains(a))) paint(); };
    paint();
  }; }
