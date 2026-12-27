  /* ====== فرم یکتای سامانه (frm) ======
     یک پوسته برای همهٔ فرم‌های ثبت و ویرایش: دسکتاپ مرحله‌ای (کنارش نام مرحله‌ها با خلاصهٔ آنچه پر شده)، گوشی ردیفی و پشت سر هم
     با پیش‌نمایش پیش از ثبت. خانه‌ها و کلاس‌هایشان مال همان بخش است و پوسته فقط می‌چیند؛ پس خواندن و ذخیره همان کد قبلی است.
     خانهٔ لازم: .field[data-afrq="کلاس ورودی"].   مرحله: {t نام, h محتوا}.   دکمه‌های ثبت در foot. */
  const frmMob = () => matchMedia('(max-width:759px)').matches;
  function frmHtml(o){
    const S = o.steps;
    return '<div class="' + (o.cls || '') + ' frm' + (S.length > 1 ? '' : ' last one') + '" data-step="0"' + (o.title ? ' data-frmt="' + esc(o.title) + '"' : '') + '>'
      + '<nav class="frm-n" aria-label="مرحله‌های فرم">' + S.map((s, i) => '<button type="button" data-frms="' + i + '"' + (i ? '' : ' class="on" aria-current="step"') + '><i>' + toFa(i + 1) + '</i><span><b>' + s.t + '</b><small></small></span></button>').join('') + '</nav>'
      + '<div class="frm-b">' + (o.top || '') + S.map((s, i) => '<div class="frm-p' + (i ? '' : ' on') + '" data-frmp="' + i + '"><h3>' + s.t + '</h3>' + s.h + '</div>').join('') + '</div>'
      + '<div class="frm-f"><button type="button" class="frm-nx" data-frmgo="1"' + (S[1] ? '>بعدی: ' + S[1].t + icon('caret-left') : ' hidden>') + '</button><button type="button" class="frm-pv" data-frmgo="-1" hidden>قبلی</button><span class="af-st" data-afst="1" aria-live="polite"></span>'
      + '<button type="button" class="frm-ey" data-frmv="1" title="پیش‌نمایش" aria-label="پیش‌نمایش">' + icon('eye') + '</button>' + (o.foot || '') + '</div></div>';
  }
  const frmPs = F => Array.from(F.querySelectorAll(':scope > .frm-b > .frm-p'));
  const frmOff = el => { for(let n = el; n && !n.matches('.frm-p'); n = n.parentElement) if(n.hidden || getComputedStyle(n).display === 'none') return true; return false; };
  const frmTx = el => { if(!el) return ''; const c = el.cloneNode(true); c.querySelectorAll('i, svg, button, .en, .ph').forEach(x => x.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); };
  /* مقدار یک خانه همان‌طور که کاربر می‌بیند */
  function frmVal(f){
    if(f.matches('.ctp')) return f.classList.contains('picked') ? frmTx(f.querySelector('.ctp-t b')) : '';
    if(f.matches('.up-field')){ const L = attachList((f.querySelector('.a-link') || {}).value || ''); return L.map(a => a.name).join('، '); }
    if(f.matches('.dc-f')){ const c = frmTx(f.querySelector('.dc-code')); return /X{2}|—/.test(c) ? '' : c; }
    if(f.matches('.afr')) return (f.querySelector('select') || {}).value || '';
    if(f.matches('.af-autonf')) return frmTx(f.querySelector('.af-nf'));
    const on = Array.from(f.querySelectorAll('.af-c.on, .dsp-c.on, .dsp-m.on, .ltr-dsg .on, .ctg-t, .mna-chips > *, .rvw2-sel > :not(.rvw2-empty), .flp-btn > span')).map(frmTx).filter(Boolean); if(on.length) return on.join('، ');
    return Array.from(f.querySelectorAll('input[type="text"], textarea, select:not([hidden])')).filter(x => !x.matches('.ctg-in, .um-q, .mna-in, .rvw2-find, .ctp-q')).map(x => x.tagName === 'SELECT' ? (x.value ? (x.selectedOptions[0] || {}).textContent : '') : x.value.trim()).filter(Boolean).join('، ');
  }
  /* خانه‌های دیدنی یک مرحله: نام، مقدار، لازم بودن. هر .field، هر بند صورتجلسه و هر برچسبی که خانه‌اش داخل خودش است (محاسبهٔ مبلغ، الحاقیه، جریمه) */
  const frmFields = P => P.closest('.frm').__rows ? P.closest('.frm').__rows(P) : Array.from(P.querySelectorAll('.field, .mnb, label')).filter(f => (f.matches('.field') ? !f.querySelector('.field') : f.matches('.mnb') || f.querySelector(':scope > input[type="text"]') && !f.closest('.field, .mnb')) && !frmOff(f))
    .map(f => ({f, l: f.matches('.mnb') ? 'بند ' + toFa(Array.from(f.parentElement.children).indexOf(f) + 1) : f.matches('label') ? frmTx(f.querySelector('u, span') || f).replace(frmTx(f.querySelector('em, small')) || '\0', '').trim()
      : f.matches('.afr') ? 'مرحلهٔ رسیدگی' : afLbl(f) || frmTx(f.querySelector('label')), v: frmVal(f), rq: f.hasAttribute('data-afrq')})).filter(x => x.l || x.v);
  const frmMiss = P => Array.from(P.querySelectorAll('[data-afrq]')).filter(f => { const i = f.querySelector('.' + f.dataset.afrq); return i && !afVal(i); });
  function frmSync(F){
    if(!F || !F.isConnected) return; const P = frmPs(F), cur = +F.dataset.step || 0, N = F.querySelectorAll(':scope > .frm-n [data-frms]'); F.__def = F.__def || []; F.__seen = F.__seen || new Set();
    /* فرم ردیفی (گزارش روزانه…) خودش وضع هر مرحله را می‌گوید: {ok پر شده، miss کم دارد، t خلاصه} */
    if(F.__info){ F.__info().forEach((x, i) => { const b = N[i], s = b.querySelector('small'); b.classList.toggle('ok', !!x.ok); b.classList.toggle('bad', !!x.miss && !!F.__tried); if(s.textContent !== x.t) s.textContent = x.t; }); return; }
    P.forEach((p, i) => { const L = frmFields(p), V = L.filter(x => x.v), miss = frmMiss(p).length, key = V.map(x => x.v).join('|'); if(F.__def[i] == null) F.__def[i] = key;
      const touched = key !== F.__def[i], b = N[i]; if(!b) return; b.classList.toggle('ok', !miss && (touched || F.__seen.has(i))); b.classList.toggle('bad', !!miss && !!F.__tried);
      const s = b.querySelector('small'), t = touched || F.__seen.has(i) || F.classList.contains('ed') ? [...new Set(V.filter(x => !x.f.matches('.af-autonf, .afr, .ctp')).map(x => x.v))].slice(0, 2).join('، ') : '';
      const tx = miss && F.__tried ? toFa(miss) + ' خانهٔ لازم' : t || (i === cur ? '' : miss ? toFa(miss) + ' خانهٔ لازم' : 'اختیاری'); if(s.textContent !== tx) s.textContent = tx; });
  }
  function frmGo(F, i, quiet){
    const P = frmPs(F), n = P.length, c = +F.dataset.step || 0; i = Math.max(0, Math.min(n - 1, i)); if(i !== c) (F.__seen = F.__seen || new Set()).add(c);
    F.dataset.step = i; F.dataset.dir = i < c ? 'b' : 'f'; F.classList.toggle('last', i === n - 1);
    P.forEach((p, k) => p.classList.toggle('on', k === i)); F.querySelectorAll(':scope > .frm-n [data-frms]').forEach((b, k) => { b.classList.toggle('on', k === i); if(k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    const nx = F.querySelector('.frm-nx'), pv = F.querySelector('.frm-pv'); if(nx){ nx.hidden = i === n - 1; if(P[i + 1]) nx.innerHTML = 'بعدی: ' + P[i + 1].querySelector('h3').textContent + icon('caret-left'); } if(pv) pv.hidden = !i;
    if(quiet) return; frmSync(F); if(F.matches('.pg')){ const t = frmMob() ? P[i] : F; if(frmMob() || F.getBoundingClientRect().top < 0) scrollToSection(t); return; } if(frmMob()){ const b = F.querySelector('.frm-b'); b.scrollTo({top: P[i].offsetTop - b.offsetTop - 8, behavior: uiReduced() ? 'auto' : 'smooth'}); return; }
    const b = F.querySelector('.frm-b'); b.scrollTop = 0; const el = Array.from(P[i].querySelectorAll('.field input[type="text"], .field textarea')).find(x => !x.value && !x.matches('.date-in, .ctp-q, .sl-1, .ctg-in') && x.getClientRects().length); if(el){ el.__noPop = true; el.focus({preventScroll: true}); }
  }
  /* رفتن به یک خانه، در هر مرحله‌ای که هست */
  function frmTo(f){
    const F = f && f.closest('.frm'); if(!F) return; if(f.matches('.rpf-r')) rpfOpen(f); const p = f.closest('.frm-p'); if(p && !frmMob() && !p.classList.contains('on')) frmGo(F, +p.dataset.frmp);
    f.scrollIntoView({block: 'center', behavior: uiReduced() ? 'auto' : 'smooth'}); const i = Array.from(f.querySelectorAll('input[type="text"], textarea')).find(x => x.getClientRects().length); if(i) setTimeout(() => { i.__noPop = true; i.focus({preventScroll: true}); }, 300);
  }
  /* پیش‌نمایش: همهٔ آنچه ثبت می‌شود در یک برگه؛ زدن هر ردیف به همان خانه برمی‌گردد */
  function frmView(F){
    const all = [], S = frmPs(F).map(p => ({t: p.querySelector('h3').textContent, L: frmFields(p).filter(x => (x.v || x.rq) && !x.f.matches('.ctp'))})).filter(s => s.L.length), nm = F.dataset.frmt || '', pj = ckT(() => document.getElementById('projectName').value, '');
    const v = document.createElement('div'); v.className = 'frm-w'; v.innerHTML = '<div class="frm-pp"><header><b>' + esc(nm) + '</b><span>' + esc(pj) + '</span></header>' + S.map(s => '<h4>' + s.t + '</h4><dl>' + s.L.map(x => { all.push(x.f); return '<div role="button" tabindex="0" data-frmf="' + (all.length - 1) + '"' + (x.v ? '' : ' class="no"') + '><dt>' + esc(x.l) + '</dt><dd>' + (x.v ? esc(toFa(x.v)) : 'هنوز خالی است') + '</dd></div>'; }).join('') + '</dl>').join('') + '</div>';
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
  onAdded('.frm', F => setTimeout(() => { if(!F.__def) frmSync(F); }, 300), {now: 1});
