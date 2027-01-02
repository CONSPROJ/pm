  /* ====== ابزار فهرست‌ها (ul): فیلتر، ترتیب، دسته‌بندی و «نمایش» ======
     هر فهرست میز کار با یک خط fltMore این چهار را با هم می‌گیرد و ظاهرشان در کل سایت یکی است.
     نوار هر بخش: [جست‌وجو] [فیلتر] [ترتیب] [نمایش] [⋯]؛ دکمه‌ها را ui/command-bar.js می‌سازد، پنجرهٔ فیلتر ui/filter-panel.js است.
     انتخاب هر کس برای هر بخش روی همین دستگاه می‌ماند؛ مدیر می‌تواند آن را پیش‌فرض همه کند (docs/view-default.js، کلید lv-شناسه). */
  const FLT_X = new Map(), UL_K = 'siteLogM.listView.v1';
  const fltArr = v => v == null || v === '' ? [] : [].concat(v).filter(x => x !== '' && x != null), fltRng = d => d[4] === 't' || d[4] === 'm';
  /* چند انتخاب روی یک کشو یا خانهٔ قدیمی: اولی مقدار خود خانه است، همه در __vals. اگر جای دیگری مقدار را عوض کند، __vals دیگر معتبر نیست */
  const selVals = el => !el || !el.value ? [] : el.__vals && el.__vals[0] === el.value ? el.__vals : [el.value];
  const selPut = (el, L) => { el.__vals = L.slice(); el.value = L[0] || ''; };
  /* افزودن یا برداشتن یک گزینه */
  const fltFlip = (L, v) => v === '' ? [] : L.includes(v) ? L.filter(x => x !== v) : L.concat(v);

  /* نام هر جهت به زبان همان معیار. نوع‌ها: d تاریخ، u مهلت، n عدد، w فوریت، t نام، f طبقه */
  const UL_DIR = {d: ['قدیم به جدید', 'جدید به قدیم'], u: ['نزدیک‌ترین اول', 'دورترین اول'], n: ['کم به زیاد', 'زیاد به کم'], w: ['کم‌فوریت اول', 'فوری‌ترین اول'], t: ['الف تا ی', 'ی تا الف'], f: ['از پایین', 'از بالا']};
  const ulDirTxt = (ty, d) => (UL_DIR[ty] || UL_DIR.d)[d === 'asc' ? 0 : 1];

  /* ---- انتخاب هر بخش: g دسته‌بندی، s ترتیب ---- */
  const ulSorts = o => o.opt.sort || [];
  const ulS0 = o => { const f = ulSorts(o)[0]; return f ? f[0] + '-' + (f[3] || 'desc') : ''; };
  const ulGrps = o => o.opt.grp === false ? [] : o.defs.filter(d => !fltRng(d) && o.seen.has(d[0]) && !(o.opt.nogrp || []).includes(d[0])).map(d => [d[0], d[1]]).concat(o.defs.filter(d => d[4] === 't' && o.seen.has(d[0])).slice(0, (o.opt.nogrp || []).includes('mo') ? 0 : 1).map(() => ['mo', 'ماه']));
  const ulOk = (o, v) => ({g: v && ulGrps(o).some(x => x[0] === v.g) ? v.g : 'none', s: v && ulSorts(o).some(x => [x[0] + '-asc', x[0] + '-desc'].includes(v.s)) ? v.s : ulS0(o)});
  const ulBase = o => ulOk(o, (vdAll['lv-' + o.id] || {}).v);
  function ulSt(o){ const me = vdLs(UL_K)[o.id], ad = vdAll['lv-' + o.id]; return me && !(ad && ad.ts > me.ts) ? ulOk(o, me) : ulBase(o); }
  /* همان انتخاب به زبان ساده، برای تأیید «ذخیره برای همه» */
  const ulSay = o => { const s = ulSt(o), G = ulGrps(o).find(x => x[0] === s.g), [k, d] = s.s.split('-'), f = ulSorts(o).find(x => x[0] === k); return (G ? 'به تفکیک ' + G[1] : 'یک فهرست پیوسته') + (f ? '، به ترتیب ' + f[1] + ' (' + ulDirTxt(f[4], d) + ')' : ''); };
  function ulPut(o, v){ const M = vdLs(UL_K); M[o.id] = Object.assign(ulSt(o), v, {ts: Date.now()}); vdLs(UL_K, M); o.paint(); ufSoon(); }

  /* ---- ترتیب: ردیف بی‌مقدار همیشه آخر؛ معیاری که تابع ندارد همان ترتیب خود بخش است ---- */
  function ulSorted(o, rows, s){ const [k, d] = s.split('-'), f = ulSorts(o).find(x => x[0] === k); if(!f) return rows; if(!f[2]) return d === (f[3] || 'desc') ? rows : rows.slice().reverse();
    const w = d === 'desc' ? -1 : 1, V = rows.map((r, i) => [ckT(() => f[2](r), ''), i, r]), no = v => v == null || v === '' || v === Infinity || Number.isNaN(v);
    return V.sort((a, b) => no(a[0]) - no(b[0]) || (no(a[0]) ? 0 : typeof a[0] === 'number' && typeof b[0] === 'number' ? (a[0] - b[0]) * w : String(a[0]).localeCompare(String(b[0]), 'fa', {numeric: true}) * w) || a[1] - b[1]).map(x => x[2]); }

  /* ---- دسته‌بندی: همان سرگروه فهرست اسناد و فعالیت‌ها ---- */
  const ulFlr = k => { const i = BUILDING.findIndex(f => f.key === k || floorLabel(f.key) === k); return i < 0 ? 999 : i; };
  function ulWrap(o, rows, fn){ const g = ulSt(o).g; if(g === 'none' || !rows.length) return fn(rows);
    const dt = o.defs.find(x => x[4] === 't'), d = g === 'mo' ? [0, 'ماه', r => String(toEn(normDate(dt[2](r)) || '')).slice(0, 7), faMonName] : o.defs.find(x => x[0] === g), k = g === 'mo' ? 't' : fltKind(d[1]), G = new Map(); if(!d) return fn(rows);
    rows.forEach(r => { const v = fltArr(d[2](r))[0] || ''; if(!G.has(v)) G.set(v, []); G.get(v).push(r); });
    const L = [...G].sort((a, b) => !a[0] - !b[0] || (k === 't' ? b[0].localeCompare(a[0]) : k === 'f' ? ulFlr(a[0]) - ulFlr(b[0]) : b[1].length - a[1].length) || String(a[0]).localeCompare(String(b[0]), 'fa'));
    return '<div class="dqg-u">' + L.map(([v, R]) => { const key = g + '|' + v, op = !o.shut.has(key), t = v ? (d[3] ? d[3](v) : v) : 'بدون ' + d[1]; return '<section class="dqg dqt-' + (k === 's' && v && dqgTone(t) || (v ? 'i' : 'n')) + (op ? ' open' : '') + '" data-ulg="' + esc(key) + '"><button type="button" class="dqg-h" data-ulgo="' + esc(o.id + '¦' + key) + '" aria-expanded="' + op + '">' + (v && (k === 'c' || k === 'p') ? dqlPic(v, 's') : '') + '<span class="g-tx"><b>' + esc(toFa(t)) + '</b></span><span class="gn">' + toFa(R.length) + ' ' + o.u + '</span><span class="grp-ar" aria-hidden="true">' + icon('caret-down') + '</span></button><div class="dqg-b">' + fn(R) + '</div></section>'; }).join('') + '</div>'; }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-ulgo]'); if(!b) return; const a = b.dataset.ulgo, i = a.indexOf('¦'), o = FLT_X.get(a.slice(0, i)), k = a.slice(i + 1), op = b.parentElement.classList.toggle('open'); b.setAttribute('aria-expanded', op); if(o) op ? o.shut.delete(k) : o.shut.add(k); });

  /* گزینه‌های یک فیلتر از روی ردیف‌ها، پرشمارترین اول؛ val می‌تواند چند مقدار بدهد */
  function fltOpts(rows, val, name){ const M = new Map(); rows.forEach(r => new Set(fltArr(val(r))).forEach(v => M.set(v, (M.get(v) || 0) + 1))); return [...M].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0]), 'fa')).map(([v, n]) => [v, name ? name(v) : v, n]); }

  /* ---- فیلتر، ترتیب و دسته‌بندی یک بخش ----
     defs = [[کلید، نام، مقدار ردیف، نام نمایشی، نوع]]؛ نوع 't' بازهٔ تاریخ و 'm' بازهٔ مبلغ است، بقیه گزینه‌ای و چندانتخابی.
     X وضعیت خود بخش است: {کلید: [گزینه‌ها] یا {a، b}}. rows ردیف‌هایی که از جست‌وجو و زبانه گذشته‌اند، تا شمار هر گزینه همان باشد که با زدنش دیده می‌شود.
     opt: u واحد شمارش · sort [[کلید، نام، مقدار، جهت اول، نوع]] که اولی ترتیب خود بخش است · grp:false بی‌دسته‌بندی · nogrp کلیدهایی که دسته نمی‌شوند · t نام بخش.
     خروجی: html کنار جست‌وجو · rows فیلترشده و مرتب · wrap(ردیف‌ها، سازنده) فهرست با دسته‌بندی · any · hit */
  function fltMore(id, X, rows, defs, paint, opt){
    const old = FLT_X.get(id), o = {id, X, defs, paint, opt: opt || {}, u: (opt || {}).u || 'مورد', seen: old ? old.seen : new Set(), shut: old ? old.shut : new Set()}; FLT_X.set(id, o);
    const has = d => { const s = X[d[0]]; return !!s && (fltRng(d) ? !!(s.a || s.b) : fltArr(s).length > 0); }, on = defs.filter(has);
    const ok = (d, r) => { const s = X[d[0]], v = d[2](r); if(!fltRng(d)){ const w = fltArr(s); return fltArr(v).some(x => w.includes(x)); } if(v == null || v === '') return false; const y = d[4] === 't' ? normDate(v) || '' : +v || 0; return !!(y || d[4] === 'm') && (!s.a || y >= s.a) && (!s.b || y <= s.b); };
    const hit = (r, skip) => on.every(d => d[0] === skip || ok(d, r));
    /* فیلتری که یک بار دیده شد با تنگ شدن فهرست ناپدید نمی‌شود؛ فیلتر تک‌گزینه‌ای چیزی برای انتخاب ندارد */
    defs.forEach(d => { if(o.seen.has(d[0])) return; if(has(d)) return o.seen.add(d[0]); const V = new Set(); rows.some(r => { fltArr(d[2](r)).forEach(v => V.add(v)); return V.size > 1; }); if(V.size > 1) o.seen.add(d[0]); });
    o.opts = d => { const L = fltOpts(rows.filter(r => hit(r, d[0])), d[2], d[3]); fltArr(X[d[0]]).forEach(c => { if(!L.some(x => x[0] === c)) L.push([c, d[3] ? d[3](c) : c, 0]); }); if(fltKind(d[1]) === 'f') L.sort((a, b) => ulFlr(a[0]) - ulFlr(b[0])); return L; };
    const R = on.length ? rows.filter(r => hit(r)) : rows, st = ulSt(o); o.n = R.length;
    return {hit: r => hit(r), rows: ulSorted(o, R, st.s), any: on.length > 0, wrap: (L, fn) => ulWrap(o, L, fn), st, say: (([k, d]) => { const f = ulSorts(o).find(x => x[0] === k); return f ? f[1] + '، ' + ulDirTxt(f[4], d) : ''; })(st.s.split('-')), html: '<i class="uf-src" data-fltd="' + esc(id) + '" hidden></i>'}; }

  /* ---- ترتیب هر فهرست از هر جا که می‌آید، با یک شکل: L گزینه‌ها، k انتخاب فعلی، d جهت، dt نام دو جهت، set ---- */
  function ulSortOf(S){ if(!S) return null; const o = S.fd && FLT_X.get(S.fd);
    if(S.sec === 'docs') return dvmSort(); if(S.sec === 'tasks') return akvSort();
    if(o && ulSorts(o).length > 1){ const [k, d] = ulSt(o).s.split('-'), f = ulSorts(o).find(x => x[0] === k); return {L: ulSorts(o).map(x => [x[0], x[1]]), k, d, dt: ['asc', 'desc'].map(x => ulDirTxt(f[4], x)), set: (k1, d1) => ulPut(o, {s: k1 + '-' + (d1 || ulSorts(o).find(x => x[0] === k1)[3] || 'desc')})}; }
    const sel = S.sorts[0]; if(sel && !sel.options){ const g = fltGroups(sel).flat(); return {L: g.map((b, i) => [String(i), fltTxt(b)]), k: String(Math.max(0, g.findIndex(fltOn))), set: k => { if(!fltOn(g[+k])) g[+k].click(); }}; } return sel ? {L: Array.from(sel.options).filter(x => !x.disabled && !x.hidden).map(x => [x.value, x.textContent.trim()]), k: sel.value, set: k => { if(sel.value !== k){ sel.value = k; fltFire(sel); } }} : null; }
  const ulSortNm = m => (m.L.find(x => x[0] === m.k) || m.L[0])[1];
  /* بار دوم روی همان معیار جهتش را برمی‌گرداند */
  const ulSortGo = (m, k) => m.set(k, m.d && k === m.k ? (m.d === 'asc' ? 'desc' : 'asc') : '');
  const ulSortChips = (m, v) => '<section class="flt-s"><div class="flt-u"><u>ترتیب</u>' + (v && v.k && !v.base && ckT(isAdminUser, false) ? '<button type="button" class="flt-x" data-vdsave="' + esc(v.k) + '">ذخیره برای همه</button>' : '') + '</div><div class="flt-c">' + m.L.map(([k, t]) => '<button type="button" role="menuitemradio" class="' + (k === m.k ? 'on' : '') + '" aria-checked="' + (k === m.k) + '" data-uos="' + esc(k) + '">' + esc(t) + (k === m.k && m.d ? icon(m.d === 'asc' ? 'arrow-up' : 'arrow-down') : '') + '</button>').join('') + '</div></section>';

  /* ---- پنجره‌ای که با هر انتخاب درجا تازه می‌شود و باز می‌ماند ---- */
  function ulPop(btn, title, cls, html, act){ window.cbPop(btn, title, pop => { const box = document.createElement('div'); box.className = 'flt'; pop.appendChild(box); pop.__fb = btn; pop.__fc = btn.id ? '#' + btn.id : '.' + btn.classList[0]; pop.__fh = btn.closest('.modal-bg, [id$="Area"], [id^="panel"]');
      const paint = () => { const h = html(pop.__fb, pop); if(h) uiPaint(box, h); else window.cbShut(); }; pop.__fltR = () => { if(box.isConnected) paint(); };
      box.addEventListener('click', e => { const b = e.target.closest('button'); if(!b || b.matches('[data-vdsave]')) return; act(b, pop.__fb); if(box.isConnected){ paint(); setTimeout(ufSoon, 40); } }); paint(); }, 'flt-pop ' + cls); }
  function ulSortOpen(btn){ ulPop(btn, 'ترتیب', 'uo-pop', b => { const m = ulSortOf(b.__uf); if(!m) return ''; return '<div class="flt-hd"><b>ترتیب</b></div><div class="flt-m" role="group">' + m.L.map(([k, t]) => '<button type="button" role="menuitemradio" class="flt-o' + (k === m.k ? ' on' : '') + '" aria-checked="' + (k === m.k) + '" data-uos="' + esc(k) + '"><span>' + esc(t) + '</span>' + icon('check') + '</button>').join('') + '</div>'
      + (m.d ? '<div class="flt-sg">' + ['asc', 'desc'].map((d, i) => '<button type="button" class="' + (m.d === d ? 'on' : '') + '" aria-pressed="' + (m.d === d) + '" data-uod="' + d + '">' + icon(d === 'asc' ? 'arrow-up' : 'arrow-down') + m.dt[i] + '</button>').join('') + '</div>' : '') + ulFoot(ulModelS(b.__uf)); },
    (b, h) => { if(b.dataset.dvm === 'reset:1'){ const v = ulModelS(h.__uf); if(v) v.set('reset', '1'); return; } const m = ulSortOf(h.__uf); if(!m) return; if(b.dataset.uod) m.set(m.k, b.dataset.uod); else if(b.dataset.uos && b.dataset.uos !== m.k) m.set(b.dataset.uos, ''); }); }

  /* ---- «نمایش»: نوع نما، دسته‌بندی، دستهٔ دوم، اندازهٔ ردیف، ستون‌ها، خلاصهٔ آمار ----
     مدل هر بخش: {k کلید ذخیره، V نوع نماها، G و g، B و s، C ستون‌ها [[کلید، نام، روشن]]، rows اندازهٔ ردیف دارد، stats، base، saved، set(کلید، مقدار)} */
  const UL_D = [['s', 'فشرده'], ['m', 'معمولی'], ['l', 'باز']], ulDens = () => document.documentElement.dataset.dens || 'm';
  function ulDensSet(v){ if(v === 'm') delete document.documentElement.dataset.dens; else document.documentElement.dataset.dens = v; try{ localStorage.setItem('siteLogM.dens', v); }catch(e){} }
  try{ const v = localStorage.getItem('siteLogM.dens'); if(v === 's' || v === 'l') document.documentElement.dataset.dens = v; }catch(e){}
  /* ---- ستون‌های فهرست: هر کس ستونی را که نمی‌خواهد پنهان می‌کند و جایش به عنوان می‌رسد (فقط جایی که ردیف ستونی است) ----
     k: دستهٔ سند یا tasks. پهنای ستون‌ها همان --q در css/691-doc-list.css و css/706-task-list.css است */
  const UL_CK = 'siteLogM.cols.v1', UL_CA = [['o', 'مسئول و پیمانکار'], ['p', 'پیشرفت'], ['d', 'موعد']], UL_CW = {statement: [86, 106, 48, 90, 118, 126, 62, 96, 64], design: [104, 112, 92, 122, 134, 68, 104, 64], letter: [104, 132, 122, 134, 68, 104, 64]}, UL_CN = {'c-am': 108, 'c-vn': 88, 'c-st': 118, 'c-wh': 128, 'c-du': 100, 'c-fi': 64};
  UL_CW.contract = UL_CW.statement; UL_CW.minute = UL_CW.letter;
  const ulColAll = k => k === 'tasks' ? UL_CA : DQL_COLS[k].map(c => [c[1].split(' ')[0], c[0].replace(/ \(.*$/, '')]).filter(c => c[0] !== 'c-st' && c[0] !== 'c-fi'), ulColHid = k => { const L = vdLs(UL_CK)[k] || [], A = ulColAll(k); return A.filter(c => L.includes(c[0])).map(c => c[0]); };
  const ulColL = k => { const H = ulColHid(k); return ulColAll(k).map(c => [c[0], c[1], !H.includes(c[0])]); }, ulColNm = (k, v) => ulColAll(k).filter(c => v.split(',').includes(c[0])).map(c => c[1]).join('، ');
  function ulColPut(k, L){ const M = vdLs(UL_CK); if(L.length) M[k] = L; else delete M[k]; vdLs(UL_CK, M); ulColCss(); }
  const ulColFlip = (k, c) => ulColPut(k, fltFlip(ulColHid(k), c));
  function ulColCss(){ let h = ''; Object.keys(UL_CW).forEach(k => { const H = ulColHid(k); if(!H.length) return; const C = DQL_COLS[k].map((c, i) => [c[1].split(' ')[0], UL_CW[k][i + 1], / x1/.test(c[1])]).filter(c => !H.includes(c[0])), g = 'html body .dql-g:is(.k-' + k + ' *)', q = (n, L) => '{--q:' + n + 'px minmax(0,1fr) ' + L.map(w => w + 'px').join(' ') + ';}';
      h += '@container (min-width:900.1px){' + H.map(c => g + ' > .' + c).join(',') + '{display:none;}' + g + q(UL_CW[k][0], C.map(c => c[1])) + '}@container (min-width:900.1px) and (max-width:1190px){' + g + q(100, C.filter(c => !c[2]).map(c => UL_CN[c[0]])) + '}'; });
    const H = ulColHid('tasks'), g = 'html body :is(.ak-h,.ak-r)', q = (a, b, p, s, d, e) => '{grid-template-columns:44px minmax(0,' + a + 'fr) ' + (H.includes('o') ? '' : 'minmax(0,' + b + 'fr) ') + (H.includes('p') ? '' : p + 'px ') + s + 'px ' + (H.includes('d') ? '' : d + 'px ') + e + 'px;}';
    if(H.length) h += '@media (min-width:641px){' + H.map(c => 'html body .ak-h > .h-' + c + ',html body .ak-r > .ak-' + c).join(',') + '{display:none;}' + g + q(1.75, 1.1, 116, 112, 104, 26) + '}@media (max-width:1400px) and (min-width:1180px),(max-width:900px) and (min-width:641px){' + g + q(1.6, 1.05, 84, 108, 96, 24) + '}';
    let s = document.getElementById('ulColS'); if(!s){ if(!h) return; s = document.createElement('style'); s.id = 'ulColS'; document.head.appendChild(s); } if(s.textContent !== h) s.textContent = h; }
  setTimeout(ulColCss);
  /* پایین «نمایش» و «ترتیب»: مدیر همین حالت را برای همه پیش‌فرض می‌کند؛ اگر همین الان پیش‌فرض است همان‌جا نوشته می‌شود */
  const ulFoot = m => { if(!m || !m.k) return ''; const adm = ckT(isAdminUser, false); if(m.base && !adm && !m.saved) return '';
    return '<div class="flt-ft">' + (m.base ? '<span class="flt-ok">' + icon('check') + 'پیش‌فرض همه</span>' : '<button type="button" class="flt-t" data-dvm="reset:1">حالت اولیه</button>' + (adm ? '<button type="button" class="flt-t p" data-vdsave="' + esc(m.k) + '" title="برای همهٔ کاربران پیش‌فرض شود؛ هر کس می‌تواند برای خودش عوضش کند">' + VD_PIN + 'ذخیره برای همه</button>' : '')) + '</div>'; };
  const ulLast = L => L.filter(x => x[0] !== 'none').concat(L.filter(x => x[0] === 'none'));
  function ulViewHtml(m, phone){
    const sec = (t, h, c) => '<section class="flt-s' + (c ? ' ' + c : '') + '"><div class="flt-u"><u>' + t + '</u></div>' + h + '</section>', tile = (at, on, ic, t) => '<button type="button" role="menuitemradio" aria-checked="' + on + '" class="' + (on ? 'on' : '') + '" ' + at + '>' + ic + '<span>' + t + '</span></button>';
    const chips = (t, key, L, on) => sec(t, '<div class="flt-c" role="group" aria-label="' + t + '">' + L.map(x => '<button type="button" role="menuitemradio" aria-checked="' + (x[0] === on) + '" class="' + (x[0] === on ? 'on' : '') + '" data-dvm="' + key + ':' + esc(x[0]) + '">' + esc(x[1]) + '</button>').join('') + '</div>');
    const B = (m.B || []).filter(x => x[0] !== m.g), body = (m.V || []).map(r => sec(r.t, '<div class="flt-vw">' + r.L.map(x => tile(x.at, x.on, x.ic || '', x.t)).join('') + '</div>')).join('')
      + (m.G && m.G.length > 1 ? chips('دسته‌بندی', 'grp', ulLast(m.G), m.g) : '') + (B.length > 1 && m.g !== 'none' ? chips('داخل هر دسته', 'sub', ulLast(B).map(x => x[0] === 'none' ? ['none', 'هیچ‌کدام'] : x), m.s) : '')
      + (m.rows ? sec('اندازهٔ ردیف', '<div class="flt-vw dn">' + UL_D.map(([k, t]) => tile('data-dvm="dens:' + k + '"', ulDens() === k, '<i class="r-' + k + '" aria-hidden="true"><s></s><s></s><s></s><s></s></i>', t)).join('') + '</div>') : '')
      + (m.C && !phone ? sec('ستون‌ها', '<div class="flt-c ck">' + m.C.map(([k, t, on]) => '<button type="button" role="menuitemcheckbox" aria-checked="' + on + '" class="' + (on ? 'on' : '') + '" data-dvm="col:' + k + '">' + icon('check') + t + '</button>').join('') + '</div>') : '')
      + (m.stats == null ? '' : '<button type="button" role="menuitemcheckbox" aria-checked="' + m.stats + '" class="flt-sw' + (m.stats ? ' on' : '') + '" data-dvm="stats:1"><span>خلاصهٔ آمار بالای فهرست</span><i aria-hidden="true"></i></button>');
    return body ? '<div class="flt-hd"><b>نمایش</b></div><div class="flt-m">' + body + '</div>' + ulFoot(m) : ''; }
  /* نمای یک بخش میز کار: دکمه‌های نوع نمای خودش + دسته‌بندی و بقیه */
  function ulViewOf(S){ if(!S) return null; const o = S.fd && FLT_X.get(S.fd), st = o && ulSt(o), G = o ? ulGrps(o) : [], b = o && ulBase(o);
    const V = S.views.map((r, i) => ({t: {'wrk-caps': 'بازه'}[Array.from(r.classList).find(c => c === 'wrk-caps')] || 'نوع نما', L: fltGroups(r).flat().map((x, j) => { const sv = x.querySelector('svg'); return {at: 'data-dvm="v' + i + ':' + j + '"', on: fltOn(x), ic: sv ? sv.outerHTML : '', t: esc(fltTxt(x) || x.title)}; })}));
    return {k: o && (G.length || ulSorts(o).length > 1) ? 'lv-' + o.id : '', V, G: G.length ? G.concat([['none', 'بدون دسته']]) : null, g: st && st.g, rows: !!(o && !o.opt.nodens), stats: S.stats ? S.stGet(S.stats) : null, base: !o || st.g === b.g && st.s === b.s, saved: !!(o && vdAll['lv-' + o.id]),
      set(key, v){ if(key === 'grp') ulPut(o, {g: v}); else if(key === 'reset') ulPut(o, b); else if(key === 'stats') S.stSet(S.stats); else if(/^v\d/.test(key)){ const x = fltGroups(S.views[+key.slice(1)]).flat()[+v]; if(x && !fltOn(x)) x.click(); } }}; }
  const ulModelS = S => !S ? null : S.sec === 'docs' ? dvmModel() : S.sec === 'tasks' ? akvModel() : ulViewOf(S);
  const ulModel = btn => btn.id === 'admViewBtn' ? dvmModel() : btn.id === 'akViewBtn' ? akvModel() : ulViewOf(btn.__uf);
  function ulViewOpen(btn){ ulPop(btn, 'نمایش', 'uv-pop', (b, pop) => { const m = ulModel(b); return m ? ulViewHtml(m, pop.classList.contains('sh')) : ''; }, (b, h) => { const a = b.dataset.dvm, i = a ? a.indexOf(':') : 0, m = a && ulModel(h); if(!m) return; const k = a.slice(0, i), v = a.slice(i + 1); if(k === 'dens') ulDensSet(v); else m.set(k, v); }); }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#admViewBtn, #akViewBtn'); if(b){ e.preventDefault(); ulViewOpen(b); } });
