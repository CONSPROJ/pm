  /* ====== به‌روزرسانی درجا ======
     uiPaint(جعبه، html) همان نتیجهٔ «جعبه.innerHTML = html» را می‌دهد، ولی فقط تکه‌ای که واقعاً عوض شده دست می‌خورد:
     جای صفحه، کارتِ باز، نشانگرِ نوشتن و بقیهٔ سطرها سر جایشان می‌مانند. هر بخشی که پس از یک تغییر کوچک دوباره کشیده
     می‌شود باید از همین استفاده کند، نه از innerHTML.

     روش: html پیشین نگه داشته می‌شود و html تازه با آن سنجیده می‌شود (نه با صفحهٔ زنده که کدهای دیگر آن را آراسته‌اند).
     هر گره‌ای که کد دیگری دستکاری‌اش کرده باشد از نو ساخته می‌شود تا نتیجه همیشه با ساختِ کامل یکی باشد.

     opt.keep: سلکتور؛ داخل این عنصرها چیزی که کاربر نوشته و هنوز ثبت نکرده پاک نمی‌شود.
     opt.open: سلکتور؛ باز یا بسته بودنِ این عنصرها (کلاس open) کارِ کاربر است و با کشیدن دوباره برنمی‌گردد.
     opt.lazy: سلکتور جاهایی که فقط هنگام باز شدن پر می‌شوند؛ محتوایشان می‌ماند و opt.refresh(جا) درجا تازه‌اش می‌کند.
     opt.own: سلکتور جاهایی که کد دیگری اداره می‌کند (مثل جعبهٔ نظرها)؛ تا html خودشان عوض نشده دست نمی‌خورند.
     پس از uiPaint روی گره‌های داخلی addEventListener نزنید (گره می‌ماند و شنونده دوباره می‌نشیند)؛ شنونده روی جعبه یا سند باشد. */
  const pntLive = new WeakMap(), pntSrc = new WeakMap(), pntHtml = new WeakMap();   // منبع ← زنده · زنده ← منبعِ فرزندانش
  const PNT_WHOLE = /^(SELECT|TEXTAREA|svg|VIDEO|AUDIO|CANVAS|IFRAME)$/;             // تغییرشان یعنی ساختِ دوبارهٔ خودشان
  const PNT_STATE = /^(class|style|hidden|disabled|readonly|open|aria-.*)$/;
  function pntLink(s, l){ pntLive.set(s, l); pntSrc.set(l, s);
    for(let a = s.firstChild, b = l.firstChild; a && b; a = a.nextSibling, b = b.nextSibling) pntLink(a, b); }
  function pntMake(s){ const l = document.importNode(s, true); pntLink(s, l); return l; }
  /* منبع تازه جای منبع کهنهٔ برابرش می‌نشیند؛ گرهٔ زنده دست نمی‌خورد */
  function pntAdopt(o, n){ const l = pntLive.get(o); if(l){ pntLive.set(n, l); if(pntSrc.get(l) === o) pntSrc.set(l, n); }
    for(let a = o.firstChild, b = n.firstChild; a && b; a = a.nextSibling, b = b.nextSibling) pntAdopt(a, b); }
  /* مهمان: عنصری که کد دیگری افزوده و باید بماند — data-uikeep (مثل کارت «کارگر تازه»ی نیمه‌نوشته) و دکمه‌هایی که موتور نوار ابزار (ui/share.js) می‌گذارد */
  const PNT_GUEST = '[data-uikeep], .ft-ic, .ut, .us-own, .uf-btn, .uv-btn, .uf-tk, .uf-bar, .uv-al, .cb-more, .afr-hdr, .afr-hdw';
  const pntGuest = l => l && l.nodeType === 1 && !pntSrc.has(l) && l.matches(PNT_GUEST);
  const pntSkip = l => { while(pntGuest(l)) l = l.nextSibling; return l; };
  const pntKidsOk = (S, l) => { let a = S.firstChild, b = pntSkip(l.firstChild);
    for(; a && b; a = a.nextSibling, b = pntSkip(b.nextSibling)) if(pntLive.get(a) !== b) return false; return !a && !b; };
  const pntUserOpen = (l, name) => (name === 'open' && l.nodeName === 'DETAILS') || (name === 'hidden' && l.dataset.ui === 'stats');   // نوار آمار را کاربر از «نما» پنهان می‌کند
  /* مقدار فیلد همان است که html گفته؟ (فیلدی که کاربر در آن است همیشه به حال خودش می‌ماند) */
  function pntFieldOk(s, l){ if(l === document.activeElement) return true;
    if(l.nodeName === 'INPUT'){ if(l.type === 'file') return !l.value;
      return (l.type === 'checkbox' || l.type === 'radio') ? l.checked === s.hasAttribute('checked') : l.value === s.value; }
    return (l.nodeName === 'SELECT' || l.nodeName === 'TEXTAREA') ? l.value === s.value : true; }
  const PNT_DECO = /^(anim-off|is-zero|mo-strip)$/, PNT_OWN = '.ava';   // کلاس‌های آرایشی که موتورهای دیگر می‌گذارند · عکس چهره را media/avatar می‌چیند
  const pntToks = c => String(c || '').split(/\s+/).filter(x => x && x !== 'open' && !PNT_DECO.test(x)).sort().join(' ');
  const PNT_ARROW = /^\s*[▴▾]\s*$/;
  /* باز و بسته بودن که کار کاربر است (opt.open) «دستکاری» به حساب نمی‌آید */
  function pntAttrOk(name, a, b, l, opt){ if(a === b || pntUserOpen(l, name)) return true;
    if(name === 'class' && !/(^|\s)open(\s|$)/.test(a + ' ' + b) && pntToks(a) === pntToks(b)) return true; if(!opt.open) return false;
    return name === 'aria-expanded' || (name === 'class' && l.matches(opt.open) && pntToks(a) === pntToks(b)); }
  /* گرهٔ زنده دقیقاً همان است که از html ساخته شده؟ */
  function pntPure(s, l, opt){
    if(s.nodeType !== 1) return l.nodeValue === s.nodeValue || l.nodeValue === s.nodeValue.split(' · ').join('، ') /* core/start.js */ || !!(opt.open && PNT_ARROW.test(l.nodeValue) && PNT_ARROW.test(s.nodeValue));
    if(l.matches(PNT_OWN) || (opt.own && l.matches(opt.own))) return true;
    const lazy = !!opt.lazy && l.matches(opt.lazy);
    if((!lazy && pntSrc.get(l) !== s) || !pntFieldOk(s, l)) return false;
    if(l.nodeName !== 'IMG'){
      for(const t of s.attributes) if(PNT_STATE.test(t.name) && !pntAttrOk(t.name, l.getAttribute(t.name), t.value, l, opt)) return false;
      for(const t of l.attributes) if(PNT_STATE.test(t.name) && !s.hasAttribute(t.name) && !pntAttrOk(t.name, t.value, null, l, opt)) return false; }
    if(lazy) return true;
    if(opt.open && PNT_ARROW.test(l.textContent) && PNT_ARROW.test(s.textContent)) return true;
    if(!pntKidsOk(s, l)) return false;
    for(let a = s.firstChild; a; a = a.nextSibling) if(!pntPure(a, pntLive.get(a), opt)) return false;
    return true; }
  /* یک گره از منبع کهنه (o) به تازه (n) می‌رود؛ false یعنی باید از نو ساخته شود */
  function pntNode(o, n, opt, kept){
    const l = pntLive.get(o);
    if(o.nodeType !== 1){ if(l.nodeValue !== n.nodeValue) l.nodeValue = n.nodeValue; pntLive.set(n, l); pntSrc.set(l, n); return true; }
    kept = kept || !!(opt.keep && n.matches(opt.keep));
    const same = o.isEqualNode(n);
    if(same && (kept || pntPure(o, l, opt))){ pntAdopt(o, n); return true; }
    if(PNT_WHOLE.test(l.nodeName)) return false;
    /* میزبانِ خالیِ کد دیگر (جعبهٔ نظرها): فقط ویژگیِ عوض‌شده می‌نشیند؛ محتوا و نوشتهٔ کاربر می‌ماند */
    if(opt.own && !o.firstChild && !n.firstChild && l.matches(opt.own)){
      new Set([...o.getAttributeNames(), ...n.getAttributeNames()]).forEach(k => { const v = n.getAttribute(k); if(v === o.getAttribute(k)) return; if(v === null) l.removeAttribute(k); else l.setAttribute(k, v); });
      pntAdopt(o, n); return true; }
    const mine = !!opt.open && l.matches(opt.open) && l.classList.contains('open') !== o.classList.contains('open') ? l.classList.contains('open') : null;
    const typed = kept && l.nodeName === 'INPUT' && !pntFieldOk(o, l);
    /* نشانِ «آراسته شد» مانده ولی کلاسش باید برود ← از نو ساخته و دوباره آراسته می‌شود */
    const extra = Array.from(l.attributes).filter(t => !n.hasAttribute(t.name) && !o.hasAttribute(t.name));
    if(!kept && extra.some(t => /^data-/.test(t.name)) && l.className !== o.className && l.className !== n.className) return false;
    if(l.nodeName === 'INPUT' && (typed || l === document.activeElement) && !/^(file|checkbox|radio)$/.test(l.type)) l.value = l.value;   // مرورگر دیگر آن را با ویژگی value عوض نمی‌کند
    Array.from(l.attributes).forEach(t => { if(!n.hasAttribute(t.name) && (o.hasAttribute(t.name) || PNT_STATE.test(t.name)) && !(pntUserOpen(l, t.name) && !o.hasAttribute(t.name))) l.removeAttribute(t.name); });
    Array.from(n.attributes).forEach(t => { if(l.getAttribute(t.name) !== t.value && !(pntUserOpen(l, t.name) && o.hasAttribute(t.name))) l.setAttribute(t.name, t.value); });
    if(mine !== null) l.classList.toggle('open', mine);
    if(opt.lazy && l.matches(opt.lazy)){ pntLive.set(n, l); return true; }
    if(l.nodeName === 'INPUT' && !typed && !pntFieldOk(n, l)){
      if(l.type === 'checkbox' || l.type === 'radio') l.checked = n.hasAttribute('checked'); else l.value = n.value; }
    pntKids(l, pntSrc.get(l) || o, n, opt, kept);
    pntLive.set(n, l); pntSrc.set(l, n);
    return true; }
  const PNT_SEQ = /^data-(lz|lzk|tfr)$/;   // شماره‌هایی که هر بار از نو داده می‌شوند، نشانی سطر نیستند
  const pntKey = x => { if(x.nodeType !== 1) return '#' + x.nodeType; if(x.id) return x.nodeName + '#' + x.id;
    for(const t of x.attributes) if(/^data-/.test(t.name) && !PNT_SEQ.test(t.name) && t.value && t.value !== '1') return x.nodeName + t.name + '=' + t.value;
    return x.nodeName + '.' + (x.classList[0] || ''); };
  function pntKids(l, S, N, opt, kept){
    const B = Array.from(N.childNodes);
    if(!pntKidsOk(S, l)){ l.replaceChildren(...B.map(pntMake)); return; }
    const Q = new Map(); S.childNodes.forEach(a => { const k = pntKey(a), q = Q.get(k); if(q) q.push(a); else Q.set(k, [a]); });
    const M = B.map(b => { const q = Q.get(pntKey(b)); return q && q.length ? q.shift() : null; });
    Q.forEach(q => q.forEach(a => pntLive.get(a).remove()));
    let cur = pntSkip(l.firstChild);
    B.forEach((b, i) => { const a = M[i];
      if(!a){ l.insertBefore(pntMake(b), cur); return; }
      let m = pntLive.get(a);
      if(m !== cur){ if(cur && pntSkip(cur.nextSibling) === m) l.appendChild(cur); else l.insertBefore(m, cur); }
      if(!pntNode(a, b, opt, kept)){ const nl = pntMake(b); m.replaceWith(nl); m = nl; }
      cur = pntSkip(m.nextSibling); }); }
  function uiPaint(box, html, opt){
    if(!box) return;
    const f = document.activeElement, had = f && f !== box && box.contains(f) ? f : null;
    let s0 = null, s1 = null; try{ if(had){ s0 = had.selectionStart; s1 = had.selectionEnd; } }catch(e){}
    const t = document.createElement('template'); t.innerHTML = html;
    const N = t.content, S = pntSrc.get(box), key = had ? pntKey(had) : ''; opt = opt || {};
    if(S) pntKids(box, S, N, opt, false); else box.replaceChildren(...Array.from(N.childNodes).map(pntMake));
    pntSrc.set(box, N); pntHtml.set(box, html);
    uiFresh(box, opt);
    /* نشانگر نوشتن، اگر گره‌اش جابه‌جا یا از نو ساخته شد */
    if(had && document.activeElement !== had){
      const to = had.isConnected ? had : Array.from(box.querySelectorAll(had.nodeName)).find(x => pntKey(x) === key && x.className === had.className);
      if(to){ to.__noPop = true; try{ to.focus({preventScroll: true}); if(s0 != null) to.setSelectionRange(s0, s1); }catch(e){} } } }
  function uiFresh(box, opt){ if(opt && opt.lazy && opt.refresh) box.querySelectorAll(opt.lazy).forEach(l => { if(l.isConnected && l.firstChild) opt.refresh(l); }); }
  /* یک عنصر از فهرستی که uiPaint ساخته: با html تازهٔ خودش درجا عوض می‌شود. false یعنی این عنصر کار uiPaint نیست */
  function uiSwap(l, html, opt){
    const o = pntSrc.get(l); if(!o || pntLive.get(o) !== l || !o.parentNode) return false;
    const t = document.createElement('template'); t.innerHTML = html; const n = t.content.firstElementChild; if(!n || n.nodeName !== o.nodeName) return false;
    if(!pntNode(o, n, opt || {}, false)) l.replaceWith(pntMake(n));
    o.replaceWith(n); return true; }
  /* افزودن و برداشتن در فهرستی که uiPaint ساخته (مثل «نمایش ۶۰ مورد بعد»)، بی‌آنکه دور بعد کل فهرست از نو ساخته شود */
  function uiBefore(l, html){ const s = pntSrc.get(l); if(!s || pntLive.get(s) !== l || !s.parentNode){ l.insertAdjacentHTML('beforebegin', html); return; }
    const t = document.createElement('template'); t.innerHTML = html; Array.from(t.content.childNodes).forEach(n => { s.before(n); l.before(pntMake(n)); }); }
  function uiDrop(l){ const s = pntSrc.get(l); if(s && pntLive.get(s) === l) s.remove(); l.remove(); }
  /* همین html از پیش روی جعبه است و کس دیگری محتوایش را عوض نکرده؟ */
  function uiPainted(box, html){ const S = pntSrc.get(box); return !!S && !!S.firstChild && pntHtml.get(box) === html && pntKidsOk(S, box); }
  /* نمای یک بخش (فهرست، کارت، آمار): درجا. فرم‌ها از نو ساخته می‌شوند تا فایل و امضای فرمِ ثبت‌شده در فرم بعدی نماند */
  function uiView(box, html){ if(/<textarea|type="file"|<canvas|contenteditable|class="upc/.test(html)) box.innerHTML = html; else uiPaint(box, html); }
