  /* ====== فرم یکتای سامانه (frm) ======
     یک پوسته برای همهٔ فرم‌های ثبت و ویرایش: دسکتاپ مرحله‌ای (کنارش نام مرحله‌ها با خلاصهٔ آنچه پر شده)، گوشی ردیفی و پشت سر هم
     با پیش‌نمایش پیش از ثبت. خانه‌ها و کلاس‌هایشان مال همان بخش است و پوسته فقط می‌چیند؛ پس خواندن و ذخیره همان کد قبلی است.
     خانهٔ لازم: .field[data-afrq="کلاس ورودی"].   مرحله: {t نام, h محتوا}.   دکمه‌های ثبت در foot.
     فرم داخل صفحه (میز کار): cls:'pg' و key (نام فرم) و of (شیء پیش‌نویس)؛ hd:0 یعنی نام فرم در سربرگ پنجره هست؛ این فرم‌ها با هر تغییر از نو کشیده می‌شوند و
     مرحلهٔ باز و وضع مرحله‌ها با پیش‌نویس می‌ماند. خانه‌ها با frmF، انتخاب‌ها با frmSeg، ردیف اقلام با frmLines ساخته می‌شوند. */
  const frmMem = new Map();
  const frmMob = () => matchMedia('(max-width:759px)').matches;
  function frmHtml(o){
    const S = o.steps, old = o.key && frmMem.get(o.key), M = o.key ? old && old.of === o.of ? old : {of: o.of, step: 0, def: [], seen: new Set()} : null; if(M) frmMem.set(o.key, M);
    const at = M ? Math.min(M.step, S.length - 1) : 0, hd = o.title && M && o.hd !== 0 ? '<div class="frm-hd"><b>' + esc(o.title) + '</b>' + (o.no ? '<span dir="ltr">' + esc(o.no) + '</span>' : '') + '</div>' : '';
    return '<div class="' + (o.cls || '') + ' frm' + (S.length > 1 ? at === S.length - 1 ? ' last' : '' : ' last one') + '" data-step="' + at + '"' + (M ? ' data-frmk="' + o.key + '"' + (M === old ? ' data-still="1"' : '') : '') + (o.title ? ' data-frmt="' + esc(o.title) + '"' : '') + '>'
      + '<nav class="frm-n" aria-label="مرحله‌های فرم">' + hd + S.map((s, i) => '<button type="button" data-frms="' + i + '"' + (i !== at ? '' : ' class="on" aria-current="step"') + '><i>' + toFa(i + 1) + '</i><span><b>' + s.t + '</b><small></small></span></button>').join('') + '</nav>'
      + '<div class="frm-b">' + hd + (o.top || '') + S.map((s, i) => '<div class="frm-p' + (i !== at ? '' : ' on') + '" data-frmp="' + i + '"><h3>' + s.t + '</h3>' + s.h + '</div>').join('') + '</div>'
      + '<div class="frm-f"><button type="button" class="frm-nx" data-frmgo="1"' + (S[at + 1] ? '>بعدی: ' + S[at + 1].t + icon('caret-left') : ' hidden>') + '</button><button type="button" class="frm-pv" data-frmgo="-1"' + (at ? '' : ' hidden') + '>قبلی</button><span class="af-st" data-afst="1" aria-live="polite"></span>'
      + '<button type="button" class="frm-ey" data-frmv="1" title="پیش‌نمایش" aria-label="پیش‌نمایش">' + icon('eye') + '</button>' + (o.foot || '') + '</div></div>';
  }
  /* یک خانه: نام، ورودی (کلاس rq برای خانهٔ لازم)، {rq لازم، s راهنمای کوتاه، w تمام‌عرض، c کلاس بخش} */
  const frmF = (t, h, o) => '<div class="field' + (o && o.w ? ' frm-wd' : '') + (o && o.c ? ' ' + o.c : '') + '"' + (o && o.rq ? ' data-afrq="' + (o.rq === 1 ? 'rq' : o.rq) + '"' : '') + '><label>' + t + (o && o.rq ? '<i class="af-req" title="لازم">*</i>' : '') + (o && o.s ? '<small>' + o.s + '</small>' : '') + '</label>' + h + '</div>';
  /* انتخاب یکی از چند: L = [[کلید، نام، لحن]]، a = نام ویژگی دکمه، pre = پیشوند مقدار آن */
  const frmSeg = (L, cur, a, pre) => '<div class="frs">' + L.map(x => '<button type="button" ' + a + '="' + esc((pre || '') + x[0]) + '"' + (x[2] ? ' data-tn="' + x[2] + '"' : '') + (String(x[0]) === String(cur) ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>' + x[1] + '</button>').join('') + '</div>';
  const frmCk = (a, on, t, nm) => '<label class="frm-ck" data-frmr="' + (nm || t) + '"><input type="checkbox" ' + a + (on ? ' checked' : '') + '><span>' + t + '</span></label>';
  /* ردیف اقلام: دسکتاپ جدول، گوشی کارت. o = {cls ستون‌ها, H نام ستون‌ها, R ردیف‌ها [خانه‌ها], rw ویژگی ردیف, rm ویژگی حذف, add ویژگی «قلم دیگر», rq کلاس خانهٔ لازم ردیف اول، nm نام هر ردیف، al نوشتهٔ افزودن} */
  const frmLine = (o, c, i) => '<div class="frl-r" ' + o.rw + '="' + i + '" data-frmr="' + (o.nm || 'قلم') + ' ' + toFa(i + 1) + '"' + (!i && o.rq ? ' data-afrq="' + o.rq + '"' : '') + '><i class="frl-n">' + toFa(i + 1) + '</i>' + c.map((h, k) => '<label class="frl-c"><u>' + o.H[k] + '</u>' + h + '</label>').join('') + '<button type="button" class="frl-x" ' + o.rm + '="' + i + '" title="حذف" aria-label="حذف ' + (o.nm || 'قلم') + ' ' + toFa(i + 1) + '">' + icon('x') + '</button></div>';
  const frmLines = o => '<div class="frl ' + o.cls + '"><div class="frl-h" aria-hidden="true"><span></span>' + o.H.map(h => '<span>' + h + '</span>').join('') + '<span></span></div>'
    + o.R.map((c, i) => frmLine(o, c, i)).join('') + '</div>'
    + '<button type="button" class="frm-add" ' + o.add + '="1">' + icon('plus') + (o.al || 'قلم دیگر') + '</button>';
  const frmPs = F => Array.from(F.querySelectorAll(':scope > .frm-b > .frm-p'));
  const frmOff = el => { for(let n = el; n && !n.matches('.frm-p'); n = n.parentElement) if(n.hidden || getComputedStyle(n).display === 'none') return true; return false; };
  const frmTx = el => { if(!el) return ''; const c = el.cloneNode(true); c.querySelectorAll('i, svg, button, .en, .ph').forEach(x => x.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); };
  /* مقدار یک خانه همان‌طور که کاربر می‌بیند */
  function frmVal(f){
    if(f.matches('.frl-r')){ const s = f.querySelector('select'); if(s && !s.value) return ''; }
    if(f.matches('.frl-r')) return Array.from(f.querySelectorAll('.frl-c')).map(c => { const i = c.querySelector('input, select'); return i ? i.tagName === 'SELECT' ? i.value ? frmTx(i.selectedOptions[0]) : '' : i.value.trim() : frmTx(c.querySelector('.wh-lu')); }).reduce((a, x, i) => x ? a + (a ? i === 1 ? '، ' : i === 2 ? ' ' : '، ' : '') + x : a, '');
    if(f.matches('.rg-chk')){ const n = f.querySelectorAll('.rg-cl label').length, k = f.querySelectorAll('.rg-cl .on').length; return k ? toFa(k) + ' از ' + toFa(n) : ''; }
    if(f.matches('.rg-ph, .rg-sg')){ const c = f.querySelector('canvas'); return c ? c.__ink ? 'امضا شد' : '' : f.querySelector('img') ? f.matches('.rg-sg') ? 'امضا شد' : 'پیوست شد' : ''; }
    if(f.matches('.rg-docs')) return Array.from(f.querySelectorAll('.trn-t tbody tr')).map(r => r.children[2].textContent).join('، ');
    if(f.matches('[data-frmr]')){ const c = f.querySelector('input[type="checkbox"]'); if(c && !c.checked) return ''; const q = f.querySelector('input[type="text"]'); return q ? [q.value.trim(), frmTx(f.querySelector('.wh-lu'))].filter(Boolean).join(' ') : c ? 'بله' : ''; }
    if(f.matches('.ctp')) return f.classList.contains('picked') ? frmTx(f.querySelector('.ctp-t b')) : '';
    if(f.matches('.up-field')){ const L = attachList((f.querySelector('.a-link') || {}).value || ''); return L.map(a => a.name).join('، '); }
    if(f.matches('.dc-f')){ const c = frmTx(f.querySelector('.dc-code')); return /X{2}|—/.test(c) ? '' : c; }
    if(f.matches('.afr')) return (f.querySelector('select') || {}).value || '';
    if(f.matches('.af-autonf')) return frmTx(f.querySelector('.af-nf'));
    const on = Array.from(f.querySelectorAll('.frs .on, .rv-5 .on, .af-c.on, .dsp-c.on, .dsp-m.on, .ltr-dsg .on, .ctg-t, .mna-chips > *, .rvw2-sel > :not(.rvw2-empty), .flp-btn > span')).map(frmTx).filter(Boolean); if(on.length) return on.join('، ');
    return Array.from(f.querySelectorAll('input[type="text"], textarea, select:not([hidden])')).filter(x => !x.matches('.ctg-in, .um-q, .mna-in, .rvw2-find, .ctp-q')).map(x => x.tagName === 'SELECT' ? (x.value ? (x.selectedOptions[0] || {}).textContent : '') : x.value.trim()).filter(Boolean).join('، ');
  }
  /* خانه‌های دیدنی یک مرحله: نام، مقدار، لازم بودن. هر .field، هر بند صورتجلسه و هر برچسبی که خانه‌اش داخل خودش است (محاسبهٔ مبلغ، الحاقیه، جریمه) */
  const frmFields = P => P.closest('.frm').__rows ? P.closest('.frm').__rows(P) : Array.from(P.querySelectorAll('[data-frmr], .field, .mnb, label')).filter(f => (f.matches('[data-frmr]') || !f.closest('[data-frmr]')) && (f.matches('[data-frmr]') || f.matches('.field') ? !f.querySelector('.field') : f.matches('.mnb') || f.querySelector(':scope > input[type="text"]') && !f.closest('.field, .mnb')) && !frmOff(f))
    .map(f => ({f, l: f.dataset.frmr || (f.matches('.mnb') ? 'بند ' + toFa(Array.from(f.parentElement.children).indexOf(f) + 1) : f.matches('label') ? frmTx(f.querySelector('u, span') || f).replace(frmTx(f.querySelector('em, small')) || '\0', '').trim()
      : f.matches('.afr') ? 'مرحلهٔ رسیدگی' : afLbl(f) || frmTx(f.querySelector('label')) || (f.matches('.up-field') ? 'پیوست' : '')), v: frmVal(f), rq: f.hasAttribute('data-afrq')})).filter(x => x.l || x.v);
  const frmMiss = P => Array.from(P.querySelectorAll('[data-afrq]')).filter(f => { const i = f.querySelector('.' + f.dataset.afrq); return i && !afVal(i); });
  function frmSync(F){
    if(!F || !F.isConnected) return; const P = frmPs(F), cur = +F.dataset.step || 0, N = F.querySelectorAll(':scope > .frm-n [data-frms]'); F.__def = F.__def || []; F.__seen = F.__seen || new Set();
    /* فرم ردیفی (گزارش روزانه…) خودش وضع هر مرحله را می‌گوید: {ok پر شده، miss کم دارد، t خلاصه} */
    if(F.__info){ F.__info().forEach((x, i) => { const b = N[i], s = b.querySelector('small'); b.classList.toggle('ok', !!x.ok); b.classList.toggle('bad', !!x.miss && !!F.__tried); if(s.textContent !== x.t) s.textContent = x.t; }); return; }
    P.forEach((p, i) => { const L = frmFields(p), V = L.filter(x => x.v), miss = frmMiss(p).length, key = V.map(x => x.v).join('|'); if(F.__def[i] == null) F.__def[i] = key;
      const touched = key !== F.__def[i], b = N[i]; if(!b) return; b.classList.toggle('ok', !miss && (touched || F.__seen.has(i))); b.classList.toggle('bad', !!miss && !!F.__tried);
      const s = b.querySelector('small'), t = touched || F.__seen.has(i) || F.classList.contains('ed') ? [...new Set(V.filter(x => !x.f.matches('.af-autonf, .afr, .ctp')).map(x => x.v))].slice(0, 2).join('، ') : '';
      const tx = miss && F.__tried ? toFa(miss) + ' خانهٔ لازم' : t || (i === cur ? '' : miss ? toFa(miss) + ' خانهٔ لازم' : 'اختیاری'); if(s.textContent !== tx) s.textContent = tx; });
    if(!F.dataset.frmk) return; const n = P.reduce((a, p) => a + frmMiss(p).length, 0), st = F.querySelector('[data-afst]'), h = !n ? icon('check') + '<span>آمادهٔ ثبت</span>' : F.__tried ? icon('warning-circle') + '<span>' + toFa(n) + ' خانهٔ لازم مانده</span>' : '<span>خانه‌های ستاره‌دار (*) لازم‌اند</span>'; st.className = 'af-st ' + (!n ? 'ok' : F.__tried ? 'need' : 'hint'); if(st.innerHTML !== h) st.innerHTML = h;
  }
  const frmTried = F => { if(!F) return; F.__tried = true; const M = frmMem.get(F.dataset.frmk); if(M) M.tried = true; frmSync(F); };
  function frmGo(F, i, quiet){
    const P = frmPs(F), n = P.length, c = +F.dataset.step || 0; i = Math.max(0, Math.min(n - 1, i)); if(i !== c) (F.__seen = F.__seen || new Set()).add(c);
    const M = frmMem.get(F.dataset.frmk); if(M) M.step = i; F.removeAttribute('data-still'); F.dataset.step = i; F.dataset.dir = i < c ? 'b' : 'f'; F.classList.toggle('last', i === n - 1);
    P.forEach((p, k) => p.classList.toggle('on', k === i)); F.querySelectorAll(':scope > .frm-n [data-frms]').forEach((b, k) => { b.classList.toggle('on', k === i); if(k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    const nx = F.querySelector('.frm-nx'), pv = F.querySelector('.frm-pv'); if(nx){ nx.hidden = i === n - 1; if(P[i + 1]) nx.innerHTML = 'بعدی: ' + P[i + 1].querySelector('h3').textContent + icon('caret-left'); } if(pv) pv.hidden = !i;
    if(quiet) return; frmSync(F); if(F.matches('.pg') && F.closest('.modal')){ F.scrollIntoView({block: 'nearest'}); return; } if(F.matches('.pg')){ const t = frmMob() ? P[i] : F; if(frmMob() || F.getBoundingClientRect().top < 0) scrollToSection(t); return; } if(frmMob()){ const b = F.querySelector('.frm-b'); b.scrollTo({top: P[i].offsetTop - b.offsetTop - 8, behavior: uiReduced() ? 'auto' : 'smooth'}); return; }
    const b = F.querySelector('.frm-b'); b.scrollTop = 0; const el = Array.from(P[i].querySelectorAll('.field input[type="text"], .field textarea')).find(x => !x.value && !x.matches('.date-in, .ctp-q, .sl-1, .ctg-in') && x.getClientRects().length); if(el){ el.__noPop = true; el.focus({preventScroll: true}); }
  }
  /* رفتن به یک خانه، در هر مرحله‌ای که هست */
  function frmTo(f){
    const F = f && f.closest('.frm'); if(!F) return; if(f.matches('.rpf-r')) rpfOpen(f); const p = f.closest('.frm-p'); if(p && !frmMob() && !p.classList.contains('on')) frmGo(F, +p.dataset.frmp);
    f.scrollIntoView({block: 'center', behavior: uiReduced() ? 'auto' : 'smooth'}); const i = Array.from(f.querySelectorAll('input[type="text"], textarea')).find(x => x.getClientRects().length); if(i) setTimeout(() => { i.__noPop = true; i.focus({preventScroll: true}); }, 300);
  }
  /* رقم‌ها فارسی، جز رقمِ چسبیده به حرف لاتین (A3، PR-0012) */
  const frmFa = v => String(v).replace(/[A-Za-z][\w.\-\/]*|\d+/g, m => /^\d/.test(m) ? toFa(m) : m);
  /* پیش‌نمایش: همهٔ آنچه ثبت می‌شود در یک برگه؛ زدن هر ردیف به همان خانه برمی‌گردد */
  function frmView(F){
    const all = [], S = frmPs(F).map(p => ({t: p.querySelector('h3').textContent, L: frmFields(p).filter(x => (x.v || x.rq) && !x.f.matches('.ctp'))})).filter(s => s.L.length), nm = F.dataset.frmt || '', pj = ckT(() => document.getElementById('projectName').value, '');
    const v = document.createElement('div'); v.className = 'frm-w'; v.innerHTML = '<div class="frm-pp"><header><b>' + esc(nm) + '</b><span>' + esc(pj) + '</span></header>' + S.map(s => '<h4>' + s.t + '</h4><dl>' + s.L.map(x => { all.push(x.f); return '<div role="button" tabindex="0" data-frmf="' + (all.length - 1) + '"' + (x.v ? '' : ' class="no"') + '><dt>' + esc(x.l) + '</dt><dd>' + (x.v ? esc(frmFa(x.v)) : 'هنوز خالی است') + '</dd></div>'; }).join('') + '</dl>').join('') + '</div>';
    F.classList.add('vw'); F.querySelector('.frm-b').after(v); const x = F.querySelector('.frm-ey'); x.innerHTML = icon('pencil-simple'); x.title = 'برگشت به فرم'; v.__f = all;
  }
  function frmBack(F){ const v = F.querySelector('.frm-w'); if(v) v.remove(); F.classList.remove('vw'); const x = F.querySelector('.frm-ey'); if(x){ x.innerHTML = icon('eye'); x.title = 'پیش‌نمایش'; } }
  document.addEventListener('click', e => {
    const q = s => e.target.closest && e.target.closest(s), F = q('.frm'); let b; if(!F) return;
    if((b = q('[data-frms]'))){ frmBack(F); frmGo(F, +b.dataset.frms); } else if((b = q('[data-frmgo]'))){ frmBack(F); frmGo(F, (+F.dataset.step || 0) + +b.dataset.frmgo); }
    else if(q('[data-frmv]')) F.classList.contains('vw') ? frmBack(F) : frmView(F);
    else if((b = q('[data-frmf]'))){ const f = b.closest('.frm-w').__f[+b.dataset.frmf]; frmBack(F); frmTo(f); }
  });
  document.addEventListener('keydown', e => { if(e.key === 'Enter' && e.target.matches && e.target.matches('[data-frmf]')) e.target.click(); });
  /* فرمی که با مقدار باز می‌شود، از همان اول خلاصهٔ مرحله‌ها را دارد */
  onAdded('.frm', F => { const M = frmMem.get(F.dataset.frmk); if(!M){ setTimeout(() => { if(!F.__def) frmSync(F); }, 300); return; }
    F.__def = M.def; F.__seen = M.seen; F.__tried = M.tried; frmSync(F);
    if(M.foc){ M.foc = 0; const L = F.querySelectorAll('.frl-r'), x = L.length && L[L.length - 1].querySelector('.frl-c:first-of-type input'); if(x){ x.__noPop = true; x.focus({preventScroll: !frmMob()}); } } }, {now: 1});
  let frmT = 0; ['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const F = e.target.closest && e.target.closest('.frm[data-frmk]'); if(F){ clearTimeout(frmT); frmT = setTimeout(() => frmSync(F), 120); } }));
  /* «قلم دیگر»: پس از کشیدن دوباره، نشانگر در ردیف تازه است */
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.frm[data-frmk] .frm-add'), M = b && frmMem.get(b.closest('.frm').dataset.frmk); if(M) M.foc = 1; }, true);
