  /* ====== پنجرهٔ فیلتر (flt): یکی برای کل سایت ======
     دکمهٔ قیف هر فهرست (ui/command-bar.js) همین پنجره را باز می‌کند؛ رایانه کنار دکمه، گوشی برگهٔ پایینی.
     همهٔ فیلترهای بخش یکجا دیده می‌شوند: پیمانکارها با عکس کارشان، افراد با چهره، وضعیت‌ها با رنگ، باقی دکمهٔ کوچک.
     منبع فیلترها همان کنترل‌های خود بخش است و منطق و دسترسی هر بخش دست نمی‌خورد:
       ۱) ردیف دکمه‌ها (UF_CHIPS)؛ نام هر گروه در data-t ردیف، جدا با |
       ۲) <select data-ui="flt"> که با fltSel ساخته می‌شود؛ شمار هر گزینه در data-n. بخش‌های میز کار: یک خط fltMore (ui/list-tools.js) با چند انتخاب، بازه، ترتیب و دسته‌بندی
       ۳) نوار فیلتر صفحه‌های قدیمی (.fdrawer)؛ هر .field یک فیلتر است
     راهنما: docs/FILTERS_UNIFY.md */
  const FLT_K = [['s', /وضعیت|مرحله|نتیجه/], ['t', /تاریخ|بازه|زمان|موعد|مهلت/], ['m', /مبلغ/], ['p', /مسئول|گزارش‌دهنده|ثبت‌کننده|پیگیر|فرستنده|سرپرست|نزد|درخواست‌کننده/], ['c', /پیمانکار|طرف|کارفرما|مشاور|شرکت|طراح|تحویل‌گیرنده|مالک/], ['f', /طبقه|موقعیت|محل/], ['d', /رشته|تخصص/], ['k', /./]];
  const FLT_R = ['c', 's', 'f', 'p', 'd', 't', 'k', 'm'];
  const fltKind = t => FLT_K.find(x => x[1].test(t))[0];
  const fltFire = el => { el.dispatchEvent(new Event('input', {bubbles: true})); el.dispatchEvent(new Event('change', {bubbles: true})); };
  /* فیلتری از راه دیگری عوض شد: دکمه و نشانه‌ها تازه شوند */
  const ufSoon = () => { if(window.ufSync) window.ufSync(); };
  /* کشوی یک بخش: L = [[مقدار، نام، شمار]]؛ وقتی فقط یک گزینه هست چیزی برای فیلتر نیست */
  function fltSel(attr, t, L, cur, keep){ L = L.filter(x => x[0]); return L.length < 2 && !cur && !keep ? '' : '<select data-ui="flt" data-uf="1" data-nons="1" data-t="' + esc(t) + '" aria-label="' + esc(t) + '" ' + attr + '><option value="">همه</option>' + L.map(x => '<option value="' + esc(x[0]) + '"' + (x[0] === cur ? ' selected' : '') + (x[2] == null ? '' : ' data-n="' + x[2] + '"') + '>' + esc(x[1] == null ? x[0] : x[1]) + '</option>').join('') + '</select>'; }
  /* ---- خواندن فیلترهای یک فهرست ---- */
  const fltTxt = b => { const c = b.querySelector('[data-cn]'); let t = ''; b.childNodes.forEach(n => { if(n !== c && !(n.matches && n.matches('svg, .aq-d, [aria-hidden="true"]'))) t += n.textContent; }); return t.replace(/\s+/g, ' ').trim(); };
  const fltOn = b => b.classList.contains('on') || b.getAttribute('aria-selected') === 'true' || b.getAttribute('aria-pressed') === 'true';
  /* گروه‌های یک ردیف دکمه: هر چیز غیر دکمه (جداکننده) گروه تازه می‌سازد */
  function fltGroups(r){ const G = []; let g = []; Array.from(r.children).forEach(c => { if(c.matches('button, [role="tab"]')){ if(!c.hidden) g.push(c); } else if(g.length){ G.push(g); g = []; } }); if(g.length) G.push(g); return G.filter(x => x.length > 1); }
  const fltN = t => +toEn(String(t || '').replace(/[٬,\s+]/g, '')) || 0;
  function fltOfRow(r){ const T = String(r.dataset.t || '').split('|'); return fltGroups(r).map((g, i) => {
    const all = g.find(b => /^همه/.test(fltTxt(b))), t = T[i] || (all && /طبقات/.test(fltTxt(all)) ? 'طبقه' : 'وضعیت'), on = g.find(b => b !== all && fltOn(b)), o = b => ({v: String(g.indexOf(b)), t: fltTxt(b), n: b.querySelector('[data-cn]') ? fltN(b.querySelector('[data-cn]').textContent) : null, hot: b.matches('.hot, .bad, .alert, .late')});
    return {t, k: fltKind(t), vals: on ? [String(g.indexOf(on))] : [], cur: on ? String(g.indexOf(on)) : '', txt: on ? fltTxt(on) : '', opts: () => g.filter(b => b !== all).map(o), set: v => { const b = v === '' ? all || g.find(fltOn) : g[+v]; if(b && (v === '' || !fltOn(b))) b.click(); }}; }); }
  const fltJoin = (k, L) => L.length ? toFa(fltShow(k, L[0])) + (L.length > 1 ? ' و ' + toFa(L.length - 1) + ' مورد دیگر' : '') : '';
  function fltOfSelect(el, t){ const mu = el.dataset.multi === '1', C = selVals(el), nm = v => { const o = Array.from(el.options).find(x => x.value === v); return o ? o.textContent.trim() : v; }; return {t, k: fltKind(t), mu, vals: C, cur: C[0] || '', txt: C.length ? nm(C[0]) : '', say: () => fltJoin(fltKind(t), C.map(nm)), opts: () => Array.from(el.options).filter(x => x.value && (!x.disabled || C.includes(x.value)) && !x.hidden).map(x => ({v: x.value, t: x.textContent.trim(), n: x.dataset.n == null ? null : +x.dataset.n})), set: v => { const L = mu ? fltFlip(C, v) : v === '' || C[0] === v ? [] : [v]; if(!L.length && !C.length) return; selPut(el, L); fltFire(el); }}; }
  /* فیلترهای یک بخش که با fltMore تعریف شده‌اند */
  function fltOfX(id){ const o = FLT_X.get(id); if(!o) return []; return o.defs.filter(d => o.seen.has(d[0])).map(d => { const c = d[0], k = fltRng(d) ? d[4] : fltKind(d[1]), C = fltRng(d) ? [] : fltArr(o.X[c]), go = () => { o.paint(); ufSoon(); };
    if(fltRng(d)){ const R = o.X[c] || {}, say = (v, j) => v ? ['از ', 'تا '][j] + toFa(k === 'm' ? (v / 10).toLocaleString('en-US') : v) : ''; return {t: d[1], k, due: d[5], cur: R.a || R.b ? '1' : '', vals: [], txt: [say(R.a, 0), say(R.b, 1)].filter(Boolean).join(' '), in: ['a', 'b'].map((x, j) => ({placeholder: ['از', 'تا'][j], value: R[x] ? toFa(k === 'm' ? (R[x] / 10).toLocaleString('en-US') : R[x]) : ''})),
      put: V => { o.X[c] = k === 'm' ? {a: fltN(V[0]) * 10, b: fltN(V[1]) * 10} : {a: normDate(V[0]) || '', b: normDate(V[1]) || ''}; go(); }, set: () => { delete o.X[c]; go(); }}; }
    const nm = v => d[3] ? d[3](v) : v; return {t: d[1], k, mu: 1, vals: C, cur: C[0] || '', txt: C.length ? nm(C[0]) : '', say: () => fltJoin(k, C.map(nm)), opts: () => o.opts(d).map(([v, t, n]) => ({v, t, n})), set: v => { const L = fltFlip(C, v); if(L.length) o.X[c] = L; else delete o.X[c]; go(); }}; }); }
  const fltPut = I => V => I.forEach((i, j) => { if(i.value !== V[j]){ i.value = V[j]; fltFire(i); } });
  function fltOfField(f){ if(getComputedStyle(f).display === 'none') return null; const L = f.querySelector('label'), t = L ? L.textContent.trim() : '', sel = f.querySelector('select:not([data-ui="sort"])'), cb = f.querySelector('input[data-fdcombo]'), I = Array.from(f.querySelectorAll('input[type=text]:not([hidden])')).filter(i => !i.closest('.pcombo'));
    if(sel) return fltOfSelect(sel, t);
    if(cb){ const c = personCombos[cb.dataset.fdcombo], C = selVals(cb), mu = cb.dataset.multi === '1'; return c ? {t, k: 'p', mu, vals: C, cur: C[0] || '', txt: C[0] || '', say: () => fltJoin('p', C), opts: () => c.names().map(n => ({v: n, t: n, n: c.count ? c.count(n) : null})), set: v => { const X = mu ? fltFlip(C, v) : v === '' || C[0] === v ? [] : [v]; cb.__vals = X; c.pick(X[0] || ''); }} : null; }
    return I.length ? {t, k: fltKind(t), in: I, vals: [], cur: I.some(i => i.value.trim()) ? '1' : '', txt: I.map((i, j) => i.value.trim() ? ['از ', 'تا '][j] + toFa(i.value.trim()) : '').filter(Boolean).join(' '), put: fltPut(I), set: () => fltPut(I)(I.map(() => ''))} : null; }
  function fltFields(S){ const F = []; S.rows.forEach(r => F.push(...fltOfRow(r))); S.sels.forEach(s => F.push(...(s.dataset.fltd ? fltOfX(s.dataset.fltd) : [fltOfSelect(s, s.dataset.t || s.getAttribute('aria-label') || 'نوع')]))); S.advs.forEach(d => d.querySelectorAll('.fd-body .field, .fd-body [data-fltd]').forEach(f => { if(f.dataset.fltd) return F.push(...fltOfX(f.dataset.fltd)); const x = fltOfField(f); if(x) F.push(x); }));
    return F.map((f, i) => Object.assign(f, {id: f.t + '~' + i})).sort((a, b) => FLT_R.indexOf(a.k) - FLT_R.indexOf(b.k)); }

  /* بعضی بخش‌ها با کمی تأخیر از نو کشیده می‌شوند؛ پس هر فیلتر فقط یک بار و با نام خودش برداشته می‌شود */
  const fltClear = get => get().filter(f => f.cur).map(f => f.id).forEach(id => { const f = get().find(x => x.id === id); if(f) f.set(''); });

  /* ---- ساخت پنجره ---- */
  const fltTone = t => dqgTone(t) || (/بحرانی|خراب|دیرکرد|گذشته|رد/.test(t) ? 'r' : /نشده|^بدون/.test(t) ? 'n' : /انجام شد|بسته|تمام|آماده|پذیرفته|فروخته|تحویل شد/.test(t) ? 'g' : /توجه|باز|انتظار/.test(t) ? 'p' : /در حال|منتظر/.test(t) ? 'i' : 'n');
  const fltFace = (k, v) => k === 'p' || k === 'c' ? '<i class="flt-av">' + avatarHtml(v, 'sm', true) + '</i>' : '';
  const fltShow = (k, t) => k === 'p' || k === 'c' ? dqlShort(t) : t;
  /* آخرین عکس کار هر پیمانکار (گالری پیشرفت و گزارش روزانه)؛ تا وقتی نرسیده یا نیست، کارت با چهرهٔ خودش می‌آید */
  function fltPics(again){ const M = new Map(), L = ckT(() => window.glHeroPics(), null); if(!L){ ckT(() => window.glHeroLoad().then(x => { if(x && x.length) again(); }).catch(() => {})); return M; } L.forEach(x => { const k = x.who && nameKey(x.who); if(k && !M.has(k)){ const h = attThumb(x.a) || wsImgFull(x.a); if(h) M.set(k, h); } }); return M; }
  /* بازه‌های آماده؛ هفته از شنبه. برای مهلت، «گذشته» هم هست */
  function fltQuick(due){ const t = normDate(todayShamsi()), w = (faToDate(t).getDay() + 1) % 7, m = t.slice(0, 8), m1 = normDate(m + '01'), nx = normDate(faAddDays(m1, 32)).slice(0, 8) + '01', e0 = normDate(faAddDays(m1, -1)), d = (a, n) => normDate(faAddDays(a, n));
    return [['امروز', t, t], ['این هفته', d(t, -w), d(t, 6 - w)], ['این ماه', m1, d(nx, -1)], due ? ['گذشته', '', d(t, -1)] : ['ماه قبل', e0.slice(0, 8) + '01', e0]]; }
  function fltFill(btn){ return pop => {
    const box = document.createElement('div'); box.className = 'flt'; pop.appendChild(box); let at = '', q = '', PIC = null; pop.__fb = btn; pop.__fc = '.uf-btn'; pop.__fh = btn.closest('.modal-bg, [id$="Area"], [id^="panel"]');
    /* بخش ممکن است با هر انتخاب از نو کشیده شود؛ همیشه نسخهٔ روی صفحه خوانده می‌شود */
    const src = () => { const S = pop.__fb.__uf; if(window.ufNow && (!S || S.rows.concat(S.sels, S.advs).some(x => !x.isConnected))) window.ufNow(); return pop.__fb.__uf; };
    const F = () => { const S = src(); return S ? fltFields(S).filter(f => f.in || f.cur || f.opts().length) : []; }, find = id => F().find(f => f.id === id), phone = pop.classList.contains('sh');
    const pic = v => { if(!PIC) PIC = fltPics(() => { PIC = null; if(box.isConnected) paint(); }); return PIC.get(nameKey(v)) || ''; };
    const at1 = (f, o, c) => { const on = f.vals.includes(o.v); return 'type="button" role="menuitem' + (f.mu ? 'checkbox' : 'radio') + '" aria-checked="' + on + '" class="' + [c, on ? 'on' : '', o.n === 0 ? 'z' : ''].filter(Boolean).join(' ') + '" data-fv="' + esc(o.v) + '" title="' + esc(toFa(o.t)) + '"'; }, num = o => o.n ? '<em' + (o.hot ? ' class="hot"' : '') + '>' + toFa(o.n) + '</em>' : '';
    const opt = (f, o) => '<button ' + at1(f, o, 'flt-o') + '>' + (f.k === 's' ? '<i class="flt-dt dqt-' + fltTone(o.t) + '"></i>' : fltFace(f.k, o.t)) + '<span>' + esc(toFa(fltShow(f.k, o.t))) + '</span>' + num(o) + icon('check') + '</button>';
    const head = (f, more) => '<div class="flt-u"><u>' + esc(f.t) + '</u>' + (f.cur ? '<button type="button" class="flt-x" data-fl0="' + esc(f.id) + '">برداشتن</button>' : '') + (more ? '<button type="button" class="flt-x all" data-flo="' + esc(f.id) + '">همه، ' + toFa(more) + icon('caret-left') + '</button>' : '') + '</div>';
    /* چند گزینهٔ اول؛ انتخاب‌شده‌ها همیشه دیده می‌شوند */
    const top = (f, O, n) => { const T = O.slice(0, n); O.slice(n).filter(o => f.vals.includes(o.v)).forEach((o, i) => { T[n - 1 - i] = o; }); return T; };
    const wrap = (f, h, n) => '<section class="flt-s" data-fl="' + esc(f.id) + '">' + head(f, n) + h + '</section>', flr = t => t.replace(/^طبقهٔ?\s+(?=\S)/, '');
    /* هر فیلتر با شکل خودش: طرف‌ها کارت عکس، افراد چهره، وضعیت سطر رنگی، باقی دکمهٔ کوچک. خروجی [html، بلندی تقریبی] */
    const part = f => {
      if(f.in){ const Q = f.k === 't' ? fltQuick(f.due) : [], I = f.in.map(i => normDate(i.value) || ''); return [wrap(f, (Q.length ? '<div class="flt-c">' + Q.map(([t, a, b], i) => '<button type="button" class="' + (f.cur && I[0] === a && I[1] === b ? 'on' : '') + '" data-flq="' + esc(f.id) + '|' + i + '">' + t + '</button>').join('') + '</div>' : '')
        + '<div class="flt-rg">' + f.in.map((i, j) => '<input type="text" data-fli="' + esc(f.id) + '|' + j + '"' + (f.k === 't' ? ' class="date-in" data-fld="' + j + '"' : '') + ' inputmode="numeric" placeholder="' + ['از', 'تا'][j] + '" aria-label="' + esc(f.t + '، ' + ['از', 'تا'][j]) + '" value="' + esc(i.value) + '">').join('') + '</div>'), Q.length ? 122 : 84]; }
      /* گزینه‌ای که الان هیچ موردی ندارد در نگاه اول نمی‌آید؛ در «همه» هست */
      const O0 = f.opts(), O = f.k === 's' && O0.some(o => o.n) ? O0.filter(o => o.n !== 0 || f.vals.includes(o.v)) : O0;
      if(f.k === 'c'){ const n = 6, T = top(f, O, n); return [wrap(f, '<div class="flt-ks">' + T.map(o => { const p = pic(o.t); return '<button ' + at1(f, o, 'flt-k' + (p ? ' im' : '')) + '>' + (p ? '<span class="ph">' + p + '</span>' : fltFace('c', o.t)) + '<span class="nm"><b>' + esc(dqlShort(o.t)) + '</b>' + (o.n == null ? '' : '<small>' + toFa(o.n) + '</small>') + '</span><i class="ck">' + icon('check') + '</i></button>'; }).join('') + '</div>', O.length > n && O.length), 40 + Math.ceil(T.length / 3) * 76]; }
      if(f.k === 's' && O.length <= 7) return [wrap(f, O.map(o => opt(f, o)).join('')), 40 + O.length * 36];
      const n = f.k === 'p' ? 8 : f.k === 'f' ? 15 : 10, T = top(f, O, n), W = T.reduce((a, o) => a + (f.k === 'f' ? flr(o.t) : fltShow(f.k, o.t)).length * 7 + (f.k === 'p' ? 62 : f.k === 'f' ? 30 : 46), 0);
      return [wrap(f, '<div class="flt-c' + (f.k === 'p' ? ' fc' : '') + '">' + T.map(o => '<button ' + at1(f, o, '') + '>' + fltFace(f.k, o.t) + '<span>' + esc(toFa(f.k === 'f' ? flr(o.t) : fltShow(f.k, o.t))) + '</span>' + (f.k === 'f' ? '' : num(o)) + '</button>').join('') + '</div>', O.length > n && O.length), 44 + Math.ceil(W / 270) * 38]; };
    /* همهٔ گزینه‌های یک فیلتر با جست‌وجو؛ طرف‌ها زیر نام سمت خودشان (پیمانکار، کارفرما، مشاور…) */
    const list = f => { const nz = s => faFold(toEn(String(s || '')).toLowerCase()), O = f.opts(), L = q ? O.filter(o => nz(o.t).includes(nz(q))) : O, G = new Map();
      if(f.k === 'c') L.forEach(o => { const s = (AVA_SIDE[ckT(() => avaSide(o.t), '')] || [])[1] || 'سایر'; if(!G.has(s)) G.set(s, []); G.get(s).push(o); });
      const h = G.size > 1 ? [...G].sort((a, b) => (a[0] === 'سایر') - (b[0] === 'سایر')).map(([s, X]) => '<u class="flt-g">' + esc(s) + '</u>' + X.map(o => opt(f, o)).join('')).join('') : L.map(o => opt(f, o)).join('');
      return '<div class="flt-hd"><button type="button" class="flt-bk" data-flb="1" aria-label="بازگشت به فیلترها">' + icon('caret-right') + '<b>' + esc(f.t) + '</b></button>' + (f.cur ? '<button type="button" class="flt-x" data-fl0="' + esc(f.id) + '">برداشتن</button>' : '') + '</div>'
        + '<label class="flt-q">' + icon('magnifying-glass') + '<input type="search" placeholder="جست‌وجو در ' + toFa(O.length) + ' مورد" value="' + esc(q) + '" autocomplete="off"></label><div class="flt-l" role="group" data-fl="' + esc(f.id) + '">' + (L.length ? h : '<p class="flt-no">موردی پیدا نشد</p>') + '</div>'; };
    const unit = () => { const S = pop.__fb.__uf; return S ? S.unit() : 'مورد'; };
    const paint = () => { const S = src(), L = F(), f = at && find(at); if(!f) at = '';
      let h; if(f) h = list(f); else { const P = L.map(part), C = [['', 0], ['', 0]], two = !phone && P.length > 1 && P.reduce((a, x) => a + x[1], 0) > 330; if(two) P.forEach(x => { const c = C[0][1] <= C[1][1] ? C[0] : C[1]; c[0] += x[0]; c[1] += x[1]; });
        const so = phone && ulSortOf(S); pop.classList.toggle('w2', two); h = '<div class="flt-hd"><b>فیلتر</b></div><div class="flt-m">' + (two ? C.map(x => '<div class="flt-cl">' + x[0] + '</div>').join('') : P.map(x => x[0]).join('')) + (so && so.L.length > 1 ? ulSortChips(so, ulModelS(S)) : '') + '</div>'; }
      const n = S && S.count(); uiPaint(box, h + '<div class="flt-ft">' + (L.some(x => x.cur) ? '<button type="button" class="flt-t" data-fl0="*">پاک کردن</button>' : '') + '<button type="button" class="flt-go" data-fle="1">' + (n == null ? 'دیدن فهرست' : n ? 'نمایش ' + toFa(n) + ' ' + unit() : 'موردی نیست') + '</button></div>'); fxImgFill(box); if(pop.__place) pop.__place(); };
    const go = to => { at = to; q = ''; paint(); if(!uiReduced()) box.animate([{opacity: .2, transform: 'translateX(' + (to ? -14 : 14) + 'px)'}, {opacity: 1, transform: 'none'}], {duration: 200, easing: 'cubic-bezier(.2,.8,.2,1)'}); const i = box.querySelector('.flt-q input'); if(i && !phone) i.focus({preventScroll: true}); };
    const after = () => { setTimeout(ufSoon, 40); };
    box.addEventListener('click', e => { const q1 = s => e.target.closest(s); let b;
      if((b = q1('[data-flo]'))) return go(b.dataset.flo); if(q1('[data-flb]')) return go(''); if(q1('[data-fle]')) return window.cbShut();
      if((b = q1('[data-uos]'))){ const m = ulSortOf(src()); if(m) ulSortGo(m, b.dataset.uos); paint(); return after(); }
      if((b = q1('[data-flq]'))){ const a = b.dataset.flq, i = a.lastIndexOf('|'), f = find(a.slice(0, i)), Q = f && fltQuick(f.due)[+a.slice(i + 1)]; if(f) b.classList.contains('on') ? f.set('') : f.put([toFa(Q[1]), toFa(Q[2])]); paint(); return after(); }
      if((b = q1('[data-fl0]'))){ const id = b.dataset.fl0; if(id === '*') fltClear(F); else{ const f = find(id); if(f) f.set(''); } paint(); return after(); }
      if((b = q1('[data-fv]'))){ const f = find(b.closest('[data-fl]').dataset.fl); if(f) f.set(!f.mu && f.vals.includes(b.dataset.fv) ? '' : b.dataset.fv); paint(); return after(); } });
    box.addEventListener('input', e => { if(e.target.closest('.flt-q')){ q = e.target.value; paint(); } });
    box.addEventListener('change', e => { const d = e.target.dataset.fli; if(!d) return; e.stopPropagation(); const k = d.lastIndexOf('|'), f = find(d.slice(0, k)), j = +d.slice(k + 1); if(f && f.in[j] && f.in[j].value !== e.target.value){ const V = f.in.map(i => i.value); V[j] = e.target.value; f.put(V); paint(); after(); } });
    pop.__fltR = () => { const a = document.activeElement; if(box.isConnected && !(a && a.matches('input') && box.contains(a))) paint(); };
    paint();
  }; }
