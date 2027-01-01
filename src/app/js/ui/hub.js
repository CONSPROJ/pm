  /* ====== صفحهٔ اصلی «میز کار»، «اسناد»، «گزارش‌ها» و «مرکز پرونده‌ها»: یک قالب برای همه ======
     این‌جا شکل رایانه و تبلت است؛ گوشی همین داده را با js/ui/hub-phone.js می‌کشد.
     سربرگ کوتاه هم‌رنگ بخش باز، فهرست بخش‌ها و کنارش پیش‌نمایش زندهٔ همان بخش با پیوندهایش. بردن ماوس روی هر بخش آن را نشان می‌دهد.
     هر صفحه فقط دادهٔ خودش را می‌دهد (o) و hubPaint می‌کشد: desk-page.js، landing-pages.js. پیش‌نمایش‌ها: js/ui/hub-previews.js
     o: {t نام صفحه، ph نوشتهٔ جست‌وجو، G بخش‌ها، tools دکمه‌های کوچک سربرگ، tips نکته‌های «؟»، news تازه‌ها، find(q) جست‌وجوی کامل}
     بخش: {k کلید، t نام، s وضعیت، hot شمار منتظر، h رنگ، ic نشان، at کار کلیک (خالی: فقط نشان بده)، star، first، L پیوندها، go دکمهٔ سربرگ {at، t، ic}، pv پیش‌نمایش}
     x: تکه‌ای زیر فهرست (نمای ساده و کامل) · pick(k): بخش دیگری انتخاب شد
     mid: میزبان خالی کد دیگر میان سربرگ و بدنه (نوار تیم‌های بیرونی در اسناد).
     پیوند: {at، ic، t، s، c: h|ok، n شمار، h رنگ، star [بخش، کلید]، add [صفت، عنوان]}؛ t و s متن خام‌اند و همین‌جا بی‌خطر می‌شوند. */
  const HUB = {sel: {}, q: {}, o: {}, box: {}, hv: 0, nw: 0};
  const hubTx = t => esc(toFa(String(t == null ? '' : t).replace(/<[^>]+>/g, '')));
  const hubHue = h => '--k:var(--hs-' + h + ');--km:var(--hm-' + h + ')';
  const hubCur = id => { const G = HUB.o[id].G; return G.find(g => g.k === HUB.sel[id]) || G.find(g => g.first) || G[0]; };
  function hubLink(x, i, g){
    return '<div class="hub-l' + (x.c === 'h' ? ' hot' : x.c === 'ok' ? ' ok' : '') + '" role="button" tabindex="0" ' + x.at + ' style="--j:' + i + (x.h && x.h !== g.h ? ';' + hubHue(x.h) : '') + '"><i>' + x.ic + '</i><b title="' + hubTx(x.t) + '">' + hubTx(x.t) + '</b>'
      + '<small title="' + hubTx(x.s) + '">' + hubTx(x.s) + '</small>' 
      + (x.add || x.star ? '<span class="hub-la">' + (x.add ? '<button type="button" ' + x.add[0] + ' title="' + hubTx(x.add[1]) + '" aria-label="' + hubTx(x.add[1]) + '">' + icon('plus') + '</button>' : '') + (x.star ? window.starBtn(x.star[0], x.star[1], 'hub-lst') : '') + '</span>' : '') + '</div>'; }
  /* تازه‌ترین رویدادها: یکی‌یکی عوض می‌شوند؛ بی‌رویداد، این خانه نیست */
  const hubNews = L => L && L.length ? '<div class="hub-nw"><small>تازه‌ترین</small><div>' + L.slice(0, 5).map((x, i) => '<button type="button" class="' + (i === HUB.nw % Math.min(5, L.length) ? 'on' : '') + '" ' + (x.at || 'disabled') + ' title="' + hubTx(x.t) + '"><time>' + hubTx(x.w) + '</time><span>' + hubTx(x.t) + '</span></button>').join('') + '</div></div>' : '';
  function hubHtml(id){
    const o = HUB.o[id], g = hubCur(id), c = o.G.indexOf(g), q = String(HUB.q[id] || ''), P = hmtSf(() => h3HeroPick(pjCur() || {}), null), on = PG_HELP.has('hub.' + id), ib = (at, t, ic) => '<button type="button" class="hub-ib" ' + at + ' title="' + t + '" aria-label="' + t + '">' + icon(ic) + '</button>';
    const head = '<header class="hub-h"><div class="hub-bg" aria-hidden="true"><i></i>' + (P ? '<div>' + P.h + '</div>' : '') + '</div>'
      + '<span class="hub-ic" data-hubk="' + g.k + '">' + g.ic + '</span><div class="hub-tt" data-hubk="' + g.k + '"><small>' + o.t + '</small><h2>' + hubTx(g.t) + '</h2></div>' + hubNews(o.news)
      + '<span class="hub-sp"></span><label class="hub-q">' + icon('magnifying-glass') + '<input type="search" data-hubq="' + id + '" value="' + esc(q) + '" placeholder="' + o.ph + '" aria-label="' + o.ph + '" autocomplete="off"><kbd aria-hidden="true">/</kbd></label>'
      + (o.tools || []).map(x => ib(x[0], x[1], x[2])).join('') + ib('data-hubhelp="' + id + '" aria-expanded="' + on + '"', 'راهنمای این صفحه', 'question')
      + (g.go ? '<button type="button" class="hub-go" ' + g.go.at + '>' + icon(g.go.ic || 'plus') + '<span>' + hubTx(g.go.t) + '</span></button>' : '') + '</header>';
    const ls = '<nav class="hub-ls' + (o.G.length > 9 ? ' lg' : '') + '" aria-label="بخش‌ها"><u aria-hidden="true" style="--i:' + c + '"></u>' + o.G.map(x => '<div class="hub-ro' + (x === g ? ' on' : '') + '" role="button" tabindex="0" data-hubro="' + esc(x.k) + '" ' + (x.at || '') + (x === g ? ' aria-current="true"' : '') + ' style="' + hubHue(x.h) + '"><i>' + x.ic + '</i><span><b>' + hubTx(x.t) + '</b><small title="' + hubTx(x.s) + '">' + hubTx(x.s) + '</small></span>'
      + (x.star ? window.starBtn(x.star[0], x.star[1], 'hub-lst') : '') + (x.hot ? '<em title="منتظر رسیدگی">' + toFa(x.hot) + '</em>' : '') + icon('caret-left', 'cr') + '</div>').join('') + (o.x ? '<div class="hub-x">' + o.x + '</div>' : '') + '</nav>';
    const qs = q.trim(); let st = '';
    if(qs){ const R = hubFound(o, qs);
      st = '<section class="hub-st fd" data-hubk="q"><h3>' + (R.length ? toFa(R.length) + ' نتیجه' : 'بخشی با این نام نیست') + (o.find ? '<button type="button" data-hubfind="' + id + '">' + icon('magnifying-glass') + 'جست‌وجو در ' + o.fi + '</button>' : '') + '</h3><div class="hub-sc">' + R.map((x, i) => hubLink(x, i, {})).join('') + '</div></section>'; }
    else { const v = g.__pv !== undefined ? g.__pv : (g.__pv = hmtSf(g.pv, null));
      st = '<section class="hub-st"><div class="hub-sc' + (g.L.length === 3 || g.L.length > 4 ? ' c3' : '') + '" data-hubk="' + esc(g.k) + '">' + g.L.map((x, i) => hubLink(x, i, g)).join('') + '</div>' + (v ? '<div class="hub-sh">' + '<div class="hub-p ' + (v.c || '') + '" data-hubk="' + esc(g.k) + '"' + (v.at ? ' role="button" tabindex="0" ' + v.at : '') + '>' + (v.t ? '<header><b>' + hubTx(v.t) + '</b>' + (v.m ? '<small>' + hubTx(v.m) + '</small>' : '') + '</header>' : '') + v.h + '</div>' + '</div>' : '') + '</section>'; }
    return '<section class="hub" data-hub="' + id + '" style="' + hubHue(g.h) + '">' + head + (o.mid || '') + (on ? '<ul class="hub-tp">' + o.tips.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' : '') + '<div class="hub-b">' + ls + st + '</div></section>'; }
  /* پیوندهایی که نام یا وضعیتشان با نوشتهٔ جست‌وجو می‌خواند؛ هر کدام یک بار */
  function hubFound(o, qs){ const nq = txNorm(qs), seen = new Set(), R = []; o.G.forEach(x => x.L.concat(x.at ? [{at: x.at, ic: x.ic, t: x.t, s: x.s, h: x.h}] : []).forEach(y => { if(seen.has(y.at) || !txNorm([y.t, y.s, y.q].filter(Boolean).join(' ')).includes(nq)) return; seen.add(y.at); R.push(Object.assign({}, y, {h: y.h || x.h})); })); return R; }
  function hubPaint(id, box, o){
    HUB.o[id] = o; HUB.box[id] = box; box.classList.add('hub-on'); const h = hmbMob() ? hubPhoneHtml(id) : hubHtml(id); if(box.__h === h && uiPainted(box, h)) return; uiPaint(box, h, {own: '.ds-hub-slot'}); box.__h = h; }
  const hubAgain = id => { const o = HUB.o[id]; if(o && HUB.box[id].querySelector('.hub')) hubPaint(id, HUB.box[id], o); };
  /* بخش دیگری را نشان بده: فهرست و سربرگ همان‌جا می‌مانند؛ برگهٔ تازه از همان سمتی می‌آید که ماوس رفته */
  function hubPick(id, k){
    if(hmbMob()){ if(HUB.o[id] && !HUB.q[id] && HUB.op[id] !== k && HUB.o[id].G.some(g => g.k === k)){ HUB.op[id] = HUB.sel[id] = k; hubAgain(id); } return; }
    const o = HUB.o[id], a = o && hubCur(id); if(!o || !a || a.k === k || HUB.q[id]) return; const b = o.G.find(g => g.k === k); if(!b) return;
    HUB.sel[id] = k; if(o.pick) o.pick(k); hubAgain(id); if(uiReduced()) return;
    const B = HUB.box[id], dn = o.G.indexOf(b) > o.G.indexOf(a) ? 1 : -1, go = (s, y, d, dl) => { const e = B.querySelector(s); if(e) e.animate([{opacity: 0, transform: 'translateY(' + y + 'px)'}, {opacity: 1, transform: 'none'}], {duration: d, delay: dl || 0, easing: MO.ez, fill: 'backwards'}); };
    go('.hub-p', dn * 46, 420); go('.hub-ic', dn * 14, 300); go('.hub-tt h2', dn * 10, 300, 30); B.querySelectorAll('.hub-sc > .hub-l').forEach((e, i) => e.animate([{opacity: 0, transform: 'translateY(8px)'}, {opacity: 1, transform: 'none'}], {duration: 300, delay: 50 + i * 24, easing: MO.ez, fill: 'backwards'})); }
  window.hubPick = hubPick;
  const hubOf = e => { const H = e.target.closest && e.target.closest('.hub'); return H ? H.dataset.hub : ''; };
  document.addEventListener('pointerover', e => { if(e.pointerType !== 'mouse') return; const r = e.target.closest && e.target.closest('.hub-ro'); clearTimeout(HUB.hv); if(r) HUB.hv = setTimeout(() => { if(r.isConnected && r.matches(':hover')) hubPick(hubOf(e), r.dataset.hubro); }, 90); });
  document.addEventListener('focusin', e => { const r = e.target.closest && e.target.closest('.hub-ro'); if(r && e.target === r && r.matches(':focus-visible')) hubPick(hubOf(e), r.dataset.hubro); });
  document.addEventListener('click', e => { const id = hubOf(e), q = s => e.target.closest(s); if(!id){ const w = q('.hub-in [data-hubgo]'); if(w) frGo(w.dataset.hubgo); return; }
    if(q('[data-hubhelp]')){ const k = 'hub.' + id; if(PG_HELP.has(k)) PG_HELP.delete(k); else PG_HELP.add(k); hubAgain(id); return; }
    if(q('[data-hubfind]')){ HUB.o[id].find(HUB.q[id].trim()); return; }
    const n = q('[data-hubdoc]'); if(n){ const [k, i] = n.dataset.hubdoc.split('|'); if(!hmtSf(() => ckdOpen(k, i), false)) gotoAdminItem(k, i); return; }
    const u = q('[data-hubtq]'); if(u){ const x = tqGet().find(y => y.rk === u.dataset.hubtq); if(x && x.go) x.go(); else if(x && x.attr){ const d = document.createElement('div'); d.innerHTML = '<i ' + x.attr + '></i>'; window.h3Dispatch(d.firstChild); } return; }
    const w = q('[data-hubgo]'); if(w){ frGo(w.dataset.hubgo); return; }
    const r = q('.hub-ro'); if(r && !q('button')) hubPick(id, r.dataset.hubro); });
  document.addEventListener('input', e => { const i = e.target.closest && e.target.closest('[data-hubq]'); if(!i) return; HUB.q[i.dataset.hubq] = i.value; hubAgain(i.dataset.hubq); });
  document.addEventListener('keydown', e => { const t = e.target; if(!t.closest) return;
    const i = t.closest('[data-hubq]'); if(i){ const id = i.dataset.hubq; if(e.key === 'Escape' && i.value){ e.preventDefault(); e.stopPropagation(); i.value = HUB.q[id] = ''; hubAgain(id); }
      if(e.key === 'Enter' && i.value.trim()){ e.preventDefault(); const L = HUB.box[id].querySelectorAll('.fd .hub-l'); if(L.length === 1) L[0].click(); else if(HUB.o[id].find) HUB.o[id].find(i.value.trim()); } return; }
    if(t.matches('.hub :is(.hub-ro, .hub-l, .hub-l0, .hub-p)')){ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); e.stopPropagation(); t.click(); }
      if(t.matches('.hub-ro') && /^Arrow(Up|Down)$/.test(e.key)){ const n = e.key === 'ArrowDown' ? t.nextElementSibling : t.previousElementSibling; if(n && n.matches('.hub-ro')){ e.preventDefault(); n.focus(); } } return; }
    /* «/» در این صفحه‌ها به جست‌وجوی خودشان می‌رود؛ جست‌وجوی کل سامانه با Ctrl+K */
    if(e.key === '/' && !t.closest('input, textarea, select, [contenteditable]')){ const f = Array.from(document.querySelectorAll('[data-hubq]')).find(x => x.offsetParent); if(f && !document.querySelector('.modal-bg:not([hidden])')){ e.preventDefault(); e.stopImmediatePropagation(); f.focus(); } } }, true);
  setInterval(() => { if(document.hidden || uiReduced()) return; const N = Array.from(document.querySelectorAll('.hub-nw')).find(x => x.offsetParent); if(!N || N.matches(':hover')) return; const B = N.querySelectorAll('button'); if(B.length < 2) return; HUB.nw++; B.forEach((b, i) => b.classList.toggle('on', i === HUB.nw % B.length)); }, 4200);
  /* گوشی قالب دیگری دارد؛ با رد شدن پهنا از آن مرز همان لحظه عوض می‌شود */
  window.matchMedia('(max-width:640px)').addEventListener('change', () => { wsPaint(); if(ws.cur === 'ctr') ctcRepaint(); window.lndAgain(); document.querySelectorAll('.modal-bg:is(.fx-page, .pg-band)').forEach(m => { pgBandOff(m); pgBandOn(m, m.dataset.wsk); }); });
  /* عکس سربرگ رسید یا عوض شد */
  window.hubFresh = () => Object.keys(HUB.o).forEach(id => { const b = HUB.box[id]; if(b.offsetParent) hubAgain(id); });
