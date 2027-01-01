  /* ====== صفحهٔ اصلی «میز کار»، «اسناد»، «گزارش‌ها» و «مرکز پرونده‌ها» در گوشی: دستهٔ کارت ======
     همان دادهٔ رایانه (o در js/ui/hub.js)؛ فقط شکل دیگری دارد: کارت بالای صفحه، یک کارت «نوبت شما» و بخش‌ها کارت‌هایی روی هم.
     زدن هر کارت همان‌جا بازش می‌کند: پیش‌نمایش زنده و پیوندهای بخش. یک کارت در هر لحظه باز است و با برگشتن به صفحه باز می‌ماند. استایل: css/709-phone-head.css */
  HUB.op = {}; HUB.sf = {};
  const HPH_I = {desk: 'squares-four', docs: 'file-text', rep: 'chart-bar', files: 'buildings'};
  /* نخستین کار منتظر؛ در گزارش‌ها نخستین گزارشی که توجه می‌خواهد */
  function hphTop(id, o){
    if(id === 'rep'){ const S = new Set(), L = [].concat(...o.G.map(g => g.L)).filter(x => x.c === 'h' && !S.has(x.at) && S.add(x.at)); return L.length ? {t: 'نیاز به توجه', n: L.length, at: L[0].at, ic: '<i class="hph-ti" style="' + hubHue(L[0].h) + '">' + L[0].ic + '</i>', b: L[0].t, s: L[0].s} : null; }
    const L = hmtSf(() => hmbLanes(true).my, []).filter(x => id !== 'docs' || x.sk === 'apv' || /adm|doc|ckd/.test(x.rk || '')), x = L[0]; if(!x) return null;
    const R = hupTask([x])[0]; return {t: 'نوبت شما', n: L.length, at: R.at || 'data-hubtq="' + esc(x.rk) + '"', ic: dqlPic(R.who), b: R.t, s: R.s}; }
  /* کارت بالا همان کارت همهٔ صفحه‌های گوشی است (phHead در page-head.js)؛ با زدن ذره‌بین، جای نام، خانهٔ جست‌وجو می‌نشیند */
  function hphHead(id, o, q, sf, hue){
    const ib = (t, ic) => pgIb('data-hphs="' + id + '"', t, ic);
    return phHead(sf ? {h: hue, c: ' sf', in: '<label class="phh-q">' + icon('magnifying-glass') + '<input type="search" data-hubq="' + id + '" value="' + esc(q) + '" placeholder="' + o.ph + '" aria-label="' + o.ph + '" autocomplete="off" enterkeyhint="search"></label>' + phhActs(ib('بستن جست‌وجو', 'x'))}
      : {h: hue, ic: icon(HPH_I[id]), g: pgDay(), t: o.t, acts: (o.tools || []).map(x => pgIb(x[0], x[1], x[2])).join('') + ib('جست‌وجو', 'magnifying-glass')}); }
  function hubPhoneHtml(id){
    const o = HUB.o[id], op = HUB.op[id] || '', q = String(HUB.q[id] || ''), qs = q.trim(), T = qs ? null : hphTop(id, o), sf = HUB.sf[id] || qs;
    const head = hphHead(id, o, q, sf, (o.G.find(g => g.k === op) || {h: 'blue'}).h), on = PG_HELP.has('hub.' + id);
    if(qs){ const R = hubFound(o, qs);
      return hphWrap(id, head + '<section class="hph-r fd"><h3>' + (R.length ? toFa(R.length) + ' نتیجه' : 'بخشی با این نام نیست') + '</h3>' + R.map((x, i) => hubLink(x, i, {})).join('') + (o.find ? '<button type="button" class="hph-all" data-hubfind="' + id + '">' + icon('magnifying-glass') + 'جست‌وجو در ' + o.fi + '</button>' : '') + '</section>'); }
    const top = T ? '<section class="hph-t' + (T.n > 1 ? ' mr' : '') + '"><div class="hph-th"><b>' + T.t + '</b><small>' + toFa(T.n) + ' مورد</small></div><div class="hph-tc" role="button" tabindex="0" ' + T.at + '>' + T.ic + '<span><b>' + hubTx(T.b) + '</b><small>' + hubTx(T.s) + '</small></span>' + icon('caret-left', 'cr') + '</div></section>' : '';
    return hphWrap(id, head + (o.mid || '') + top + '<div class="hph-s">' + o.G.map((g, i) => hphCard(id, g, i, g.k === op)).join('') + '</div>' + (o.x ? '<div class="hub-x">' + o.x + '</div>' : '') + (o.tips ? '<button type="button" class="hph-hp" data-hubhelp="' + id + '" aria-expanded="' + on + '">' + icon('question') + 'راهنمای این صفحه</button>' + (on ? '<ul class="hub-tp">' + o.tips.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' : '') : '')); }
  const hphWrap = (id, h) => '<section class="hub hph" data-hub="' + id + '">' + h + '</section>';
  function hphCard(id, g, i, on){
    let b = ''; if(on){ const v = g.__pv !== undefined ? g.__pv : (g.__pv = hmtSf(g.pv, null));
      b = (v ? '<div class="hub-p ' + (v.c || '') + '"' + (v.at ? ' role="button" tabindex="0" ' + v.at : '') + '>' + (v.t ? '<header><b>' + hubTx(v.t) + '</b>' + (v.m ? '<small>' + hubTx(v.m) + '</small>' : '') + '</header>' : '') + v.h + '</div>' : '') + '<div class="hub-sc">' + g.L.map((x, j) => hubLink(x, j, g)).join('') + '</div>' + (g.go ? '<button type="button" class="hph-go" ' + g.go.at + '>' + icon(g.go.ic || 'plus') + hubTx(g.go.t) + '</button>' : ''); }
    return '<article class="hph-c' + (on ? ' on' : '') + '" data-hphc="' + esc(g.k) + '" style="' + hubHue(g.h) + ';--i:' + i + '"><button type="button" class="hph-b" data-hph="' + esc(g.k) + '" aria-expanded="' + on + '"><i>' + g.ic + '</i><b>' + hubTx(g.t) + '</b><small title="' + hubTx(g.s) + '">' + hubTx(g.s) + '</small>' + (g.hot ? '<em>' + toFa(g.hot) + '</em>' : '') + icon('caret-down', 'cr') + '</button><div class="hph-o">' + b + '</div></article>'; }
  document.addEventListener('click', e => { const H = e.target.closest && e.target.closest('.hph'); if(!H) return; const id = H.dataset.hub, s = e.target.closest('[data-hphs]'), c = e.target.closest('[data-hph]');
    if(s){ HUB.sf[id] = !(HUB.sf[id] || HUB.q[id]); if(!HUB.sf[id]){ const i = H.querySelector('[data-hubq]'); if(i) i.value = ''; HUB.q[id] = ''; } hubAgain(id); const i = H.querySelector('[data-hubq]'); if(i) i.focus(); return; }
    if(!c) return; const k = c.dataset.hph, was = HUB.op[id] === k, y0 = c.getBoundingClientRect().top; HUB.op[id] = was ? '' : k; HUB.sel[id] = k; hubAgain(id);
    /* کارت باز قبلی جمع می‌شود؛ کارتی که زده شد از زیر انگشت نمی‌پرد */
    const n = H.querySelector('[data-hph="' + CSS.escape(k) + '"]'); if(!n) return; const d = n.getBoundingClientRect().top - y0; if(Math.abs(d) > 1) scrollBy(0, d);
    if(was || uiReduced()) return; const B = n.nextElementSibling; B.animate([{height: '0px', opacity: .4}, {height: B.offsetHeight + 'px', opacity: 1}], {duration: MO.d + 60, easing: MO.ez});
    const t = n.getBoundingClientRect().top; if(t > innerHeight * .42) scrollBy({top: t - 96, behavior: 'smooth'}); });
