  /* ====== هویت پرونده: نوع، نام، نام قراردادی و نام‌های دیگر ======
     اول نوع طرف؛ بعد فقط فیلدهای همان نوع (هر فیلد با data-idt نوع‌هایش را می‌گوید). شخص و شرکت جدا پرسیده می‌شوند.
     خواندن فرم با همان ctcRead است؛ چیزی که در حالت «شرکت» پنهان شده (data-idoff) خوانده نمی‌شود.
     میز تکمیل پرونده: file-desk.js · پروندهٔ تازه: new-and-rename.js · ظاهر: css/714-identity.css */
  const IDN_T = {ctr: ['پیمانکار', 'hard-hat'], sup: ['تأمین‌کننده', 'truck'], cons: ['مشاور', 'compass'], emp: ['کارفرما', 'briefcase'], own: ['مالک', 'house'], wrk: ['کارگر', 'user']};
  const IDN_PX = ['آقای', 'خانم', 'مهندس', 'دکتر', 'استاد', 'حاج آقا'];
  /* پیشوند شخص جلوی نام، فقط برای نمایش؛ نامی که خودش با همان پیشوند آغاز می‌شود دوباره نمی‌گیرد */
  const ctrPxJoin = (px, n) => { px = String(px || '').trim(); n = String(n || ''); return px && n.indexOf(px + ' ') !== 0 ? px + ' ' + n : n; };
  function ctrPxN(n){ try{ return ctrPxJoin((ctrContactOf(n) || {}).px, n); }catch(e){ return n; } }
  window.ctrPxN = ctrPxN;

  /* ---- نوع ---- */
  const idnTypes = (cur, L) => '<div class="idn-ty" role="radiogroup" aria-label="نوع">' + L.map(k => '<button type="button" role="radio" data-ctyp="' + k + '" aria-checked="' + (k === cur) + '" style="--ty:var(--ty-' + (k === 'wrk' ? 'pm' : k) + ')"' + (k === 'ctr' || k === 'sup' || k === 'wrk' ? '' : ' title="' + esc(ctrTypeLabel(k)) + '"') + '><i>' + icon(IDN_T[k][1]) + '</i><b>' + IDN_T[k][0] + '</b></button>').join('') + '</div>';
  const IDN_RO = {emp: ['سمت', 'نمایندهٔ کارفرما، مالی، تدارکات'], own: ['نسبت با پروژه', 'مالک واحد، پیش‌خریدار'], sup: ['کالا یا خدمات', 'بتن آماده، میلگرد، آسانسور'], cons: ['تخصص', 'مشاور سازه، مشاور تأسیسات']};
  const idnSeg = (k, t, L, cur) => '<div class="idn-sg" role="radiogroup" aria-label="' + t + '"><input type="hidden" data-ctk="' + k + '" value="' + esc(cur) + '">' + L.map(([v, n]) => '<button type="button" role="radio" data-idv="' + v + '" aria-checked="' + (v === cur) + '">' + n + '</button>').join('') + '</div>';
  const idnOff = (ty, cur) => ' data-idt="' + ty + '"' + (ty.split(' ').indexOf(cur) === -1 ? ' hidden' : '');
  const idnF = (cur, ty, t, h, w) => '<div class="fdk-f' + (w ? ' w' : '') + '"' + idnOff(ty, cur) + '><span>' + t + '</span>' + h + '</div>';
  /* فیلدهای ویژهٔ هر نوع */
  function idnFields(c, cur){
    const inp = (k, v, list, ph) => '<input type="text" data-ctk="' + k + '" data-list="' + list + '" autocomplete="off" value="' + esc(v || '') + '" placeholder="' + (ph || '') + '">', ro = IDN_RO[cur] || IDN_RO.cons;
    return '<div class="fdk-g idn-x">'
      + idnF(cur, 'emp', 'جایگاه', idnSeg('em', 'جایگاه', [['1', 'صاحب‌کار'], ['', 'تیم کارفرما']], c.em ? '1' : ''), 1)
      + idnF(cur, 'ctr cons', 'رشتهٔ کار', inp('d2', c.d, 'ctdDiscList', 'ابنیه، سازه، مکانیکال، الکتریکال'), cur === 'ctr')
      + idnF(cur, 'sup cons emp own', '<u class="idn-rl">' + ro[0] + '</u>', inp('ro', c.ro, 'ctrRoleList', ro[1]), cur !== 'cons')
      + idnF(cur, 'cons', 'زیر نظر', idnSeg('un', 'زیر نظر', [['', 'مستقل'], ['emp', 'کارفرما'], ['pm', 'مدیریت پیمان']], c.un || ''), 1)
      + '<label class="idn-ow w"' + idnOff('ctr sup cons emp', cur) + '><span><b>مالک واحد هم هست</b></span><input type="checkbox" role="switch" data-ctk="ow"' + (c.ow ? ' checked' : '') + '></label></div>';
  }
  function idnSync(box, t){
    const on = el => String(el.dataset.idt).split(' ').indexOf(t) !== -1;
    box.querySelectorAll('[data-idt]').forEach(el => { el.hidden = !on(el); });
    box.querySelectorAll('.idn-ty [data-ctyp]').forEach(b => b.setAttribute('aria-checked', b.dataset.ctyp === t));
    const X = box.querySelector('.idn-x'), h = X && X.querySelector('[data-ctk="t"]'); if(h) h.value = t;
    const q = k => X && X.querySelector('[data-ctk="' + k + '"]'), L = IDN_RO[t], ri = q('ro'), di = q('d2');
    if(L && ri){ X.querySelector('.idn-rl').textContent = L[0]; ri.placeholder = L[1]; ri.closest('.fdk-f').classList.toggle('w', t !== 'cons'); }
    if(di) di.closest('.fdk-f').classList.toggle('w', t === 'ctr');
    ctrRoleListFor(t); ppsRoles(t);
  }

  /* ---- نام: شخص یا شرکت ---- */
  function idnNameHtml(P, c, cls){
    const k = P.fn || P.ln || !P.co ? 'p' : 'c', a = cls ? f => 'class="' + cls + '-' + f + ' ' + cls + '-k"' : f => 'data-ctk="' + f + '" class="cnm-in"', dis = can('ctr.contact') ? '' : ' disabled';
    const f = (x, t, v, ph, o) => '<label class="fdk-f' + (o || '') + '"><span>' + t + '</span><input type="text" ' + a(x) + ' value="' + esc(v || '') + '" placeholder="' + ph + '" autocomplete="off"' + (x === 'px' ? ' data-list="idnPxList"' : '') + dis + '></label>';
    if(!document.getElementById('idnPxList')){ const dl = document.createElement('datalist'); dl.id = 'idnPxList'; dl.innerHTML = IDN_PX.map(v => '<option value="' + v + '">').join(''); document.body.appendChild(dl); }
    return '<div class="idn-nm" data-k="' + k + '"><div class="idn-sg" role="radiogroup" aria-label="شخص یا شرکت">' + [['p', 'شخص', 'user'], ['c', 'شرکت', 'building']].map(([v, t, ic]) => '<button type="button" role="radio" data-idk="' + v + '" aria-checked="' + (v === k) + '">' + icon(ic) + t + '</button>').join('') + '</div>'
      + '<div class="idn-p"' + (k === 'c' ? ' hidden data-idoff="1"' : '') + '>' + f('px', 'پیشوند', c.px, 'ندارد') + f('fn', 'نام', P.fn, 'حسین') + f('ln', 'نام خانوادگی', P.ln, 'ناظری') + '</div>'
      + f('co', 'نام شرکت', P.co, 'آسمان بالابر توان', ' w') + '</div>';
  }
  /* نامی که با نوشته‌های فعلی روی کارت می‌آید */
  const idnName = nm => { const off = nm.dataset.k === 'c', v = k => String((nm.querySelector('[data-ctk="' + k + '"], .cnw-' + k) || {}).value || '').replace(/\s+/g, ' ').trim(), g = k => off ? '' : v(k); return {px: g('px'), fn: g('fn'), ln: g('ln'), co: v('co')}; };
  /* ---- شناسنامهٔ بالای فرم: عکس، نام روی کارت و آنچه از این طرف در سامانه هست ---- */
  function idnFacts(name, c, D){
    const e = (FDK.L.find(x => x.k === normName(name)) || {}).e, n = (v, t) => v ? toFa(v) + ' ' + t : ''; let u = 0; try{ u = window.unitsOfOwner(name).length; }catch(er){}
    return [n(D.tot.nc, 'قرارداد'), n(D.tot.ns, 'صورت وضعیت'), e && n(e.n, 'ردیف گزارش'), n(u, 'واحد'), c.sh ? toFa(c.sh) + '٪ سهم' : '', ctrIsUser(name) ? 'کاربر سامانه' : ''].filter(Boolean).join(' · ') || 'هنوز در گزارش و سندی نیامده';
  }
  const idnHead = (name, sh, sub) => { const img = ckT(() => avatarOf(name), ''); return '<div class="idn-h" data-idh="' + esc(name) + '"><button type="button" class="idn-av" data-ctava="' + esc(name) + '" aria-label="' + (img ? 'تغییر عکس' : 'گذاشتن عکس') + '">' + avatarHtml(name, '', true) + '<i>' + icon('camera') + '</i></button><div><b class="idn-n">' + esc(sh) + '</b><small>' + esc(sub) + '</small><em class="idn-was" hidden></em></div>'
    + (img ? '<button type="button" class="idn-dx" data-idpx="1">برداشتن عکس</button>' : '') + '</div>'; };
  function cnmHtml(name, c, D){
    const canon = ctrCanon(name), P = ctrNameParts(canon, c), t = (c && c.t) || 'ctr'; c = Object.assign({}, c, {ro: ctrLinkedRole(canon, c)});
    return '<div class="cnm" data-cnm="' + esc(canon) + '">' + idnHead(canon, ctrPxJoin(c.px, canon), idnFacts(canon, c, D || ctrDocsCalc(name, ctrTagsOf(c.ct))))
      + idnTypes(t, ['ctr', 'sup', 'cons', 'emp', 'own']) + idnNameHtml(P, c)
      + idnFields(c, t).replace('<div class="fdk-g idn-x">', '$&<input type="hidden" data-ctk="t" value="' + esc(t) + '">')
      + '<div class="fdk-f pps-me"' + idnOff('cons emp own', t) + '><span>تأیید می‌کند</span>' + ppsApr('data-ctk', c.ap) + '</div></div>';
  }
  function cnmPaint(box){
    const nb = box && box.querySelector('.cnm'); if(!nb) return;
    const o = idnName(nb.querySelector('.idn-nm')), nn = ctrNameJoin(o), canon = ctrCanon(box.dataset.ctced), ch = !!nn && ctrExK(nn) !== ctrExK(canon), w = nb.querySelector('.idn-was');
    nb.dataset.cnm = canon; nb.querySelector('.idn-n').textContent = ctrPxJoin(o.px, nn) || '—';
    w.hidden = !ch; w.textContent = ch ? 'با ذخیره، جای «' + canon + '» می‌نشیند' : '';
  }

  /* ---- نام در قرارداد: همان نام روی کارت، یا نام دیگری که در سندها آمده ---- */
  function ctcnHtml(name, c, D, cur){
    c = c || {}; D = D || ctrDocsCalc(name, ctrTagsOf(c.ct)); if(cur == null) cur = c.cn || '';
    const canon = ctrCanon(name), ed = can('ctr.contact'), A = Array.from(D.parties.values()).sort((a, b) => (b.nc * 3 + b.ns) - (a.nc * 3 + a.ns)), eq = (a, b) => ctrExK(a) === ctrExK(b), me = A.find(o => eq(o.p, canon)), L = A.filter(o => o !== me);
    if(cur && !eq(cur, canon) && !L.some(o => eq(o.p, cur))) L.unshift({p: cur, nc: 0, ns: 0});
    const cnt = o => o ? [o.nc ? toFa(o.nc) + ' قرارداد' : '', o.ns ? toFa(o.ns) + ' صورت وضعیت' : ''].filter(Boolean).join(' · ') : '', non = !cur || eq(cur, canon);
    const row = (v, t, s, on, x) => '<div class="idn-r" data-on="' + on + '"><button type="button" role="radio" aria-checked="' + on + '" data-ctcn="' + esc(v) + '"' + (ed ? '' : ' disabled') + '><i></i><b>' + esc(t) + '</b><small>' + s + '</small></button>' + (x || '') + '</div>';
    return '<div class="ctcn" data-ctcnbox="1" data-idt="ctr sup cons emp"' + ((c.t || 'ctr') === 'own' ? ' hidden' : '') + '><h4 class="fdk-gt">نام در قرارداد</h4><input type="hidden" data-ctk="cn" value="' + esc(cur) + '"><div class="idn-l" role="radiogroup" aria-label="نام در قرارداد">'
      + row('', 'همان نام روی کارت', cnt(me), non) + L.map(o => { const on = eq(o.p, cur); return row(o.p, o.p, cnt(o), on, on && ed ? '<button type="button" class="idn-a" data-ctcncard="' + esc(o.p) + '">روی کارت هم همین باشد</button>' : ''); }).join('') + '</div>'
      + (ed ? '<button type="button" class="ctc-add" data-ctcnmore="1">' + icon('magnifying-glass') + 'نام دیگری از سندها</button><div class="ctcn-pick" hidden><label class="idn-q">' + icon('magnifying-glass') + '<input type="search" class="ctcn-q" placeholder="نام در قرارداد یا صورت وضعیت" autocomplete="off"></label><div class="ctcn-res"></div></div>' : '') + '</div>';
  }

  /* ---- نام‌های دیگر همین طرف: نام شبیه تازه، نام‌های یکی‌شده و افزودن ---- */
  const ctmSrcHtml = o => esc([o && o.rep ? toFa(o.rep) + ' گزارش' : '', o && o.doc ? toFa(o.doc) + ' سند' : ''].filter(Boolean).join(' · '));
  function ctmHtml(name){
    const canon = ctrCanon(name), names = ctrNamesOf(name), all = ctmAllNames(), ed = can('ctr.contact'), ck = normName(canon), memK = new Set(names.map(normName)), sug = [], staff = new Set(); try{ listNames().forEach(n => staff.add(normName(n))); }catch(e){}
    /* نام‌های شبیه که هنوز تصمیمی برایشان گرفته نشده؛ نامی که فقط در سندها آمده در «نام در قرارداد» است */
    if(ed) all.forEach(o => {
      if(memK.has(o.k) || staff.has(o.k) || (o.doc && !o.rep)) return;
      try{ if(normName(ctrCanon(o.name)) === ck) return; }catch(e){}
      try{ if(names.some(n => linkState(n, o.name) === false)) return; }catch(e){}
      let sim = 0; names.forEach(n => { try{ sim = Math.max(sim, nameSim(n, o.name)); }catch(e){} });
      if(sim >= 0.72) sug.push({o, sim});
    });
    sug.sort((x, y) => y.sim - x.sim);
    const oth = names.filter(n => normName(n) !== ck);
    return '<div class="ctm idn-o" data-ctm="' + esc(canon) + '">'
      + (sug.length ? '<h4 class="fdk-gt">همین طرف است؟</h4><div class="idn-l idn-s">' + sug.slice(0, 6).map(x => '<div class="idn-r"><span><b>' + esc(x.o.name) + '</b><small>' + ctmSrcHtml(x.o) + '</small></span><button type="button" class="idn-y" data-ctmlink="' + esc(x.o.name) + '">بله، یکی کن</button><button type="button" class="idn-a" data-ctmno="' + esc(x.o.name) + '">نه</button></div>').join('') + '</div>' : '')
      + '<h4 class="fdk-gt">نام‌های دیگر</h4>' + (oth.length ? '<div class="idn-l">' + oth.map(n => '<div class="idn-r"><span><b>' + esc(n) + '</b><small>' + ctmSrcHtml(all.get(normName(n))) + '</small></span>' + (ed ? '<button type="button" class="idn-m" data-idm="' + esc(n) + '" aria-label="کارهای «' + esc(n) + '»">' + icon('dots-three') + '</button>' + ['ctgprim', 'ctmunlink', 'ctmdel'].map(k => '<button type="button" hidden data-' + k + '="' + esc(n) + '"></button>').join('') : '') + '</div>').join('') + '</div>' : '')
      + (ed ? '<label class="idn-q">' + icon('plus') + '<input type="search" class="ctm-in" placeholder="افزودن نام یا املای دیگر" autocomplete="off"></label><div class="ctm-res"></div>' : !oth.length ? '<p class="fdk-hint">نام دیگری ندارد.</p>' : '') + '</div>';
  }

  document.addEventListener('input', e => { const i = e.target; if(!i || !i.matches) return; if(i.matches('.cnm-in')) cnmPaint(i.closest('.ctc-ed'));
    /* رشتهٔ کار در بخش «تخصص» هم همین خانه است */
    else if(i.matches('.fdk-e :is([data-ctk="d"], [data-ctk="d2"])')) i.closest('.fdk-e').querySelectorAll('[data-ctk="d"], [data-ctk="d2"]').forEach(x => { if(x !== i) x.value = i.value; }); });
  document.addEventListener('click', e => {
    const t = e.target, b = t.closest && t.closest('[data-ctyp], [data-idv], [data-idk], [data-idm], [data-idpx]'); if(!b) return;
    const box = b.closest('.ctc-ed, .fdk-e, .cnw'), d = b.dataset; if(!box) return;
    if(d.ctyp){ const old = (box.querySelector('[data-ctk="t"]') || {}).value; if(d.ctyp === 'wrk') return fdwNew(); if(box.matches('.fdk-wn')) return ctcNewOpen((box.querySelector('.wm-name') || {}).value || '', d.ctyp); idnSync(box, d.ctyp); box.dataset.pty = d.ctyp; if(old !== d.ctyp) moIn(box.querySelector('.idn-x'), 'up'); }
    else if(d.idv != null){ const g = b.closest('.idn-sg'); g.querySelector('input').value = d.idv; g.querySelectorAll('[data-idv]').forEach(x => x.setAttribute('aria-checked', x === b)); if(g.querySelector('[data-ctk="em"]')) box.dataset.pem = d.idv; }
    else if(d.idk){ const nm = b.closest('.idn-nm'), p = nm.querySelector('.idn-p'); nm.dataset.k = d.idk; p.hidden = d.idk === 'c'; if(p.hidden) p.dataset.idoff = '1'; else delete p.dataset.idoff; nm.querySelectorAll('[data-idk]').forEach(x => x.setAttribute('aria-checked', x === b)); (d.idk === 'c' ? nm.querySelector('.w input') : p.querySelectorAll('input')[1]).focus();
      if(box.classList.contains('cnw')) nm.querySelector('.w input').dispatchEvent(new Event('input', {bubbles: true})); else cnmPaint(box); }
    else if(d.idm) cbPop(b, d.idm, p => { p.insertAdjacentHTML('beforeend', [['ctgprim', 'identification-card', 'روی کارت همین باشد'], ['ctmunlink', 'arrows-left-right', 'جدا شود'], ['ctmdel', 'trash', 'املای اشتباه، حذف شود']].map(x => '<button type="button" class="cb-it" data-idgo="' + x[0] + '">' + icon(x[1]) + '<span>' + x[2] + '</span></button>').join(''));
      p.addEventListener('click', ev => { const g = ev.target.closest('[data-idgo]'); if(!g) return; cbShut(); b.parentElement.querySelector('[data-' + g.dataset.idgo + ']').click(); }); });
    else if(d.idpx){ const n = b.closest('.idn-h').dataset.idh; askConfirm('برداشتن عکس', 'عکس «' + n + '» برداشته شود؟', 'بردار').then(async y => { if(!y) return; try{ await ptyAvaSave(n, ''); shrToast('عکس برداشته شد'); document.dispatchEvent(new CustomEvent('pm:ava', {detail: n})); }catch(er){ showDialog('err', 'انجام نشد', friendlyErr(er)); } }); }
  });
  /* عکس عوض یا برداشته شد: شناسنامهٔ فرم، ستون کناری و همان ردیف صف */
  document.addEventListener('pm:ava', e => {
    const box = fdkCur(), h = box && box.querySelector('.idn-h'); if(!h || nameKey(h.dataset.idh) !== nameKey(e.detail)) return;
    const T = document.createElement('div'); T.innerHTML = idnHead(h.dataset.idh, h.querySelector('.idn-n').textContent, h.querySelector('small').textContent); uiPaint(h, T.firstChild.innerHTML); fdkSide(box); fdkQueue();
  });
