  /* ====== میز تکمیل پرونده ======
     یک صفحه با سه ستون: صف پرونده‌ها · بخش‌های پروندهٔ باز با حالت هر بخش · فرم همان بخش.
     در گوشی صف نیست (خود فهرست مرکز پرونده‌هاست) و بخش‌ها و فرم دو صفحهٔ پشت سر هم‌اند.
     اگر از روی پنجرهٔ دیگری باز شود (کارت، اشتراک‌گذاری، قرارداد)، همان میز بدون صف و به شکل پنجره می‌آید و پس از ذخیره بسته می‌شود.
     همهٔ بخش‌ها در یک فرم‌اند و با هم ذخیره می‌شوند؛ خواندن فرم: ctcRead (تماس) و tfRead (مشخصات کار). */
  const FDK = {q: '', f: 'part', t: '', L: [], win: false, back: ''};
  /* بخش‌های هر نوع پرونده، به ترتیب کار */
  const FDK_T = {names: ['هویت و نام', 'identification-card'], contact: ['تماس و نمایندگان', 'phone'], skill: ['تخصص و مشخصات کار', 'wrench'], cr: ['صلاحیت، بیمه و ایمنی', 'shield-check'],
    docs: ['قرارداد و صورت وضعیت', 'file-text'], pf: ['راندمان اکیپ', 'chart-bar'], fin: ['مالی و رسمی', 'wallet'], gdocs: ['اسناد عمومی', 'folder'], share: ['سهام و مالکیت', 'chart-pie-slice'],
    wid: ['مشخصات', 'identification-card'], wper: ['حضور در پروژه', 'calendar-check'], wpay: ['دستمزد', 'money'], wacc: ['پرداخت', 'wallet']};
  const FDK_ST = {sup: 'کالا و شرایط تأمین', cons: 'تخصص و خدمات', emp: 'تأیید و پرداخت'};
  const FDK_H = {docs: 'مبالغ به تومان'};
  function fdkSecs(ty, ow){ if(ty === 'wrk') return FDW_S;
    const L = ty === 'own' ? ['names', 'share', 'contact', 'docs', 'fin', 'gdocs'] : ty === 'emp' ? ['names', 'contact', 'skill', 'docs', 'fin', 'gdocs'] : ty === 'sup' ? ['names', 'contact', 'skill', 'docs', 'fin', 'gdocs']
      : ty === 'cons' ? ['names', 'contact', 'skill', 'cr', 'docs', 'fin', 'gdocs'] : ['names', 'contact', 'skill', 'cr', 'docs', 'pf', 'fin', 'gdocs'];
    return ow && ty !== 'own' ? L.concat(['share']) : L;
  }
  const fdkTitle = (k, ty) => (k === 'skill' && FDK_ST[ty]) || FDK_T[k][0];
  /* حالت هر بخش از روی همان چیزی که الان در فرم است: miss لازم و خالی · bad اعتبار تمام یا نزدیک · ok کامل · خالی یعنی اختیاری */
  function fdkState(k, name, c, spec, D){
    const n = v => toFa(v), ty = c.t || 'ctr';
    const part = P => { let a = 0, b = 0; P.forEach(p => { a += tfCount(spec, p); b += tfPack(p).f.length; }); return !a ? ['', 'ثبت نشده'] : [a === b ? 'ok' : '', n(a) + ' از ' + n(b)]; };
    const exp = P => { const x = tfExpiries(spec, P)[0]; return x ? ['bad', x.t + ': ' + tfLeftTxt(x.n)] : null; };
    if(k === 'names'){ if((ty === 'cons' || ty === 'emp') && !c.ro) return ['miss', 'سمت ندارد']; if((ty === 'ctr' || ty === 'sup') && !c.cn && !D.tot.nc && !D.tot.ns) return ['miss', 'نام قراردادی ندارد']; return ['ok', '']; }
    if(k === 'contact'){ const r = (c.r || []).length; if(!(c.p || []).length && !(c.r || []).some(x => x.p)) return ['miss', 'تلفن ندارد']; return r ? ['ok', n(r) + ' نماینده'] : ['', 'نماینده ندارد']; }
    if(k === 'skill'){
      if(ty !== 'emp' && !c.d) return ['miss', 'دیسیپلین ندارد'];
      if((ty === 'ctr' || ty === 'sup') && !c.s && !ctrSkillsSeen(name).length) return ['miss', 'تخصص ندارد'];
      const P = tfFor(name, c, spec).L; return exp(P) || (P.length ? part(P) : ['', 'رشته انتخاب نشده']); }
    if(k === 'cr') return exp(['cr']) || part(['cr']);
    if(k === 'docs') return D.tot.nc ? ['ok', n(D.tot.nc) + ' قرارداد'] : [ty === 'ctr' || ty === 'sup' ? 'miss' : '', 'قرارداد ندارد'];
    if(k === 'pf') return (c.pf || []).length ? ['ok', n(c.pf.length) + ' کار'] : ['', 'ثبت نشده'];
    if(k === 'fin') return exp(['of']) || (!c.iban ? ['', 'شبا ندارد'] : !c.nid ? ['', 'شناسهٔ ملی ندارد'] : ['ok', '']);
    if(k === 'gdocs'){ let g = 0; try{ const kx = normName(ctrCanon(name)); g = ((window.arcData && window.arcData().gen) || []).filter(f => f.p && normName(ctrCanon(f.p)) === kx).length; }catch(e){} return g ? ['ok', n(g) + ' سند'] : ['', 'سندی نیست']; }
    if(k === 'share') return c.sh || c.sa ? ['ok', c.sh ? n(c.sh) + '٪' : ''] : ['', 'ثبت نشده'];
    return ['', ''];
  }
  /* ---- ستون پرونده: شناسنامه و بخش‌ها ---- */
  function fdkLive(box){
    const c = Object.assign({}, ctcRead(box)); if(c.sh) c.sh = toEn(c.sh); c.t = c.t || 'ctr';
    return {c, spec: tfRead(box, box.__spec)};
  }
  const fdkNav = (L, cur) => '<nav class="ctx-nav fdk-n" aria-label="بخش‌های پرونده">' + L.map(([k, t, st]) => '<button type="button" data-ctxjump="' + k + '" class="' + (cur === k ? 'on' : '') + '"><i>' + icon(FDK_T[k][1]) + '</i><span><b>' + t + '</b>' + (st[1] ? '<small class="' + st[0] + '">' + esc(st[1]) + '</small>' : '') + '</span>' + (st[0] === 'ok' ? icon('check', 'fdk-ok') : '') + '</button>').join('') + '</nav>';
  function fdkSide(box){ if(box.dataset.wk) return fdwSide(box);
    const host = box.querySelector('.fdk-sl'); if(!host) return;
    const name = box.dataset.ctced, canon = ctrCanon(name), {c, spec} = fdkLive(box), ty = c.t, S = fdkSecs(ty, !!c.ow), D = ctrDocsCalc(name, ctrTagsOf(c.ct));
    if(S.indexOf(box.dataset.tab) === -1) fdkGo(box, S[0]);
    const st = S.map(k => fdkState(k, name, c, spec, D)), miss = st.filter(x => x[0] === 'miss').length, tel = !!(ctrContactOf(canon) || {}).p;
    uiPaint(host, '<div class="fdk-id"><span class="ctc-av">' + ctrAvaIn(canon) + '</span><div><b>' + esc(ctrPxJoin(c.px, canon)) + '</b><small>' + esc(ty === 'ctr' ? 'پیمانکار' + (c.d ? ' ' + c.d : '') : ctrTypeLabel(ty) + (c.ro ? ' · ' + c.ro : '')) + '</small></div></div>'
      + '<div class="fdk-ia"><button type="button" class="mini" data-ctcprof="1">' + CDX_I.prof + '<span>کارت</span></button>' + (tel ? '<button type="button" class="mini" data-ctcall="' + esc(canon) + '">' + CTC_I.tel + '<span>تماس</span></button>' : '') + '</div>'
      + fdkNav(S.map((k, i) => [k, fdkTitle(k, ty), st[i]]), box.dataset.tab)
      + '<p class="fdk-m">' + (miss ? toFa(miss) + ' مورد لازم مانده' : 'همهٔ اقلام لازم کامل است') + '</p>'
      + (can('ctr.contact') ? '<button type="button" class="fdk-del" data-ctrdel="1">حذف پرونده</button>' : ''));
  }
  /* یک بخش را نشان می‌دهد؛ بقیه پنهان می‌مانند ولی هنوز در همان فرم‌اند */
  function fdkGo(box, k, show){
    const ty = (box.querySelector('[data-ctk="t"]') || {}).value || 'ctr', S = fdkSecs(ty, !!(box.querySelector('[data-ctk="ow"]') || {}).checked), i0 = S.indexOf(box.dataset.tab), i = S.indexOf(k);
    if(i === -1) return;
    box.dataset.tab = k; if(show) box.dataset.view = 'form';
    box.querySelectorAll('[data-ctxsec]').forEach(s => { s.hidden = s.dataset.ctxsec !== k; });
    box.querySelectorAll('.ctx-nav [data-ctxjump]').forEach(b => b.classList.toggle('on', b.dataset.ctxjump === k));
    box.querySelector('.fdk-fh b').textContent = fdkTitle(k, ty); box.querySelector('.fdk-fh small').textContent = FDK_H[k] || '';
    const nx = box.querySelector('.fdk-nx'); nx.hidden = i === S.length - 1; if(!nx.hidden){ nx.dataset.ctxjump = S[i + 1]; nx.querySelector('span').textContent = fdkTitle(S[i + 1], ty); }
    const sc = box.querySelector('.fdk-sc'); sc.scrollTop = 0; if(show) moIn(sc, i0 === -1 || i >= i0 ? 'up' : 'down');
  }
  /* ---- فیلدهای رشته: با عوض شدن نوع، دیسیپلین یا تخصص همان لحظه عوض می‌شود و نوشته‌ها می‌ماند ---- */
  function fdkPacks(box){
    const host = box.querySelector('.fdk-pk'); if(!host) return;
    const {c, spec} = fdkLive(box); box.__spec = spec;
    const ty = c.t, F = tfFor(box.dataset.ctced, c, spec), sig = ty + ':' + F.L.join(',') + (F.guess ? '?' : ''); if(host.dataset.l === sig) return; host.dataset.l = sig;
    const free = ty === 'ctr' || ty === 'sup', own = k => !tfPack(k).ty, rest = TF_PACKS.filter(p => p.re && F.L.indexOf(p.k) === -1);
    host.innerHTML = (free ? '<div class="fdk-pw">' + F.L.filter(own).map(k => '<span class="fdk-pl">' + icon(tfPack(k).ic) + tfPack(k).t + '<button type="button" data-fdkoff="' + k + '" aria-label="برداشتن ' + tfPack(k).t + '">' + icon('x') + '</button></span>').join('')
        + (F.L.some(own) ? '<select data-fdkadd="1" data-nons="1" aria-label="افزودن رشتهٔ کار"><option value="">+ رشتهٔ دیگر</option>' + rest.map(p => '<option value="' + p.k + '">' + p.t + '</option>').join('') + '</select>' : '') + '</div>'
        + (F.guess && F.L.length ? '<p class="fdk-hint">این رشته از گزارش‌ها یا نام پرونده حدس زده شده؛ اگر درست نیست عوضش کنید.</p>'
          : !F.L.some(own) && ty === 'ctr' ? '<h4 class="fdk-gt">این طرف چه کاری انجام می‌دهد؟<small>با انتخاب رشته، فیلدهای مخصوص همان کار می‌آید</small></h4><div class="fdk-pg">' + rest.map(p => '<button type="button" data-fdkpk="' + p.k + '">' + icon(p.ic) + p.t + '</button>').join('') + '</div>' : '') : '')
      + F.L.map(k => '<section class="fdk-p"><h4>' + tfPack(k).t + '</h4>' + tfPackHtml(k, spec) + '</section>').join('');
  }
  function fdkPackSet(box, fn){
    const {c, spec} = fdkLive(box), own = tfFor(box.dataset.ctced, c, spec).L.filter(k => !tfPack(k).ty); spec.pk = fn(own).join(','); box.__spec = spec; fdkPacks(box); fdkTick(box);
  }
  /* ---- تغییر ذخیره‌نشده ---- */
  const fdkSnap = box => { if(box.dataset.wk) return fdwSnap(box); const x = fdkLive(box); return JSON.stringify([x.c, x.spec]); };
  const fdkDirty = box => !!box && box.classList.contains('dirty');
  function fdkClean(box){ box.__snap = fdkSnap(box); box.classList.remove('dirty'); fdkBar(box); }
  function fdkBar(box){
    const d = fdkDirty(box), nx = box.querySelector('[data-fdknext]'), s = box.querySelector('.fdk-dt'); if(s) s.textContent = d ? 'تغییر ذخیره‌نشده دارید' : '';
    if(nx){ nx.hidden = !fdkNext(box); nx.querySelector('span').textContent = d ? 'ذخیره و پروندهٔ بعدی' : 'پروندهٔ بعدی'; }
  }
  function fdkTick(box){
    clearTimeout(box.__tk); box.__tk = setTimeout(() => { if(!box.isConnected || !box.querySelector('.fdk-sl')) return; fdkPacks(box); box.classList.toggle('dirty', fdkSnap(box) !== box.__snap); fdkSide(box); fdkBar(box); }, 140);
  }
  /* رفتن از پروندهٔ نیمه‌کاره: ذخیره و رفتن، رفتن بدون ذخیره، یا ماندن. نتیجهٔ ذخیره از خود دکمهٔ «ذخیره» (box.__done) می‌آید */
  const fdkLeaveOk = async box => { if(!fdkDirty(box)) return true;
    const a = await askChoice('تغییرها ذخیره نشده', 'نوشته‌های تازهٔ پروندهٔ «' + (box.dataset.nm || ctrCanon(box.dataset.ctced)) + '» را ذخیره کنم؟', [{t: 'ذخیره کن و برو', k: 'save', main: 1}, {t: 'بدون ذخیره برو', k: 'go'}, {t: 'همین‌جا می‌مانم'}], 'question');
    return a === 'save' ? new Promise(r => { box.__done = r; box.querySelector('[data-ctcsave], [data-fdwsave]').click(); }) : a === 'go'; };
  /* شروع از مرکز پرونده‌ها: اولین پروندهٔ ناقص، پرکارترین اول */
  function fdkStart(){ fdkLoad(); FDK.f = 'part'; FDK.q = ''; const P = FDK.L.filter(y => !y.wk), x = P.find(y => y.inf.miss.length) || P[0]; if(x) ctcOpen(x.n); }
  /* ---- ستون صف ---- */
  const fdkCur = () => { const m = document.getElementById('ctcModal'); return m && !m.hidden ? m.querySelector('.fdk-e') : null; }, fdkKey = box => box.dataset.wk ? 'w¦' + box.dataset.wk : normName(ctrCanon(box.dataset.ctced));
  /* نوع هر ردیف صف؛ مالکی که نوع اصلی‌اش چیز دیگری است زیر «مالک» هم می‌آید */
  const fdkIs = (x, t) => !t || (x.wk ? t === 'wrk' : (ctrTypeOf(x.n) || 'ctr') === t || (t === 'own' && !!x.inf.c.ow));
  function fdkLoad(){
    const di = ctdDocIndex(); FDK.L = ctdEntities().filter(e => !ctrIsHidden(e.canon)).map(e => ({n: e.canon, k: normName(e.canon), w: e.n + e.docs, e, inf: ctdInfoOf(e, di)})).sort((a, b) => b.w - a.w || faAz(a.n, b.n)).concat(fdwRows());
  }
  /* پس از ذخیره فقط همین ردیف تازه می‌شود و جایش در صف می‌ماند */
  function fdkSaved(box, k0, next){
    const name = ctrCanon(box.dataset.ctced), x = FDK.L.find(y => y.k === k0), nx = next && fdkNext(box); if(x){ x.n = name; x.k = normName(name); Object.assign(x.e, {canon: name, k: x.k}); x.inf = ctdInfoOf(x.e, ctdDocIndex()); }
    box.__spec = tfOf(name); if(nx){ fdkSwap(nx); return; } fdkClean(box); fdkSide(box); fdkQueue();
  }
  function fdkVis(cur){
    const q = normName(FDK.q); return FDK.L.filter(x => x.k === cur || (fdkIs(x, FDK.t) && (FDK.f === 'all' || x.inf.miss.length) && (!q || x.k.indexOf(q) !== -1 || normName([x.inf.c.d, x.inf.c.s, x.inf.c.ro].join(' ')).indexOf(q) !== -1)));
  }
  const fdkNext = box => { if(FDK.win) return null; const k = fdkKey(box), V = fdkVis(k), i = V.findIndex(x => x.k === k); return V[i + 1] || (i > 0 ? V[0] : null); };
  function fdkQueue(){
    const box = fdkCur(), host = document.querySelector('#ctcModal .fdk-ql'); if(!box || !host || FDK.win) return;
    const cur = fdkKey(box), V = fdkVis(cur), T = FDK.L.filter(x => fdkIs(x, FDK.t)), np = T.filter(x => x.inf.miss.length).length;
    { const s = document.querySelector('#ctcModal [data-fdkty]'), h = [['', 'نوع']].concat(Object.keys(IDN_T).filter(k => FDK.L.some(x => fdkIs(x, k))).map(k => [k, IDN_T[k][0]])).map(([k, t]) => '<option value="' + k + '"' + (k === FDK.t ? ' selected' : '') + '>' + t + '</option>').join(''); if(s.__h !== h){ s.__h = h; s.innerHTML = h; } }
    uiPaint(document.querySelector('#ctcModal .fdk-qf'), [['part', 'ناقص', np], ['all', 'همه', 0]].map(([k, t, n]) => '<button type="button" data-fdkf="' + k + '" class="' + (FDK.f === k ? 'on' : '') + '" aria-pressed="' + (FDK.f === k) + '">' + t + (n ? '<em>' + toFa(n) + '</em>' : '') + '</button>').join(''));
    uiPaint(host, V.slice(0, 200).map(x => { const m = x.inf.miss, ty = x.inf.c.t || 'ctr';
      return '<button type="button" class="fdk-r' + (x.k === cur ? ' on' : '') + '" data-fdko="' + esc(x.k) + '"><span class="ctc-av">' + ctrAvaIn(x.n) + '</span><span><b>' + esc(x.n) + '</b><small>' + (m.length ? 'کم دارد: ' + esc(m.join('، ')) : esc([ty === 'wrk' ? 'کارگر' : ctrTypeLabel(ty), x.inf.c.d || x.inf.c.ro].filter(Boolean).join(' · '))) + '</small></span>' + (m.length ? '' : icon('check', 'fdk-ok')) + '</button>'; }).join('') || '<p class="fdk-hint">پرونده‌ای با این جست‌وجو نیست.</p>');
  }
  /* ---- فرم ---- */
  function fdkF(k, t, v, o){ o = o || {};
    return '<label class="fdk-f' + (o.w ? ' w' : '') + '"><span>' + t + (o.h ? '<small>' + o.h + '</small>' : '') + '</span>' + (o.area ? '<textarea data-ctk="' + k + '" rows="3">' + esc(v || '') + '</textarea>'
      : '<input type="' + (o.ty || 'text') + '" data-ctk="' + k + '" value="' + esc(v || '') + '"' + (o.ph ? ' placeholder="' + o.ph + '"' : '') + (o.ltr ? ' dir="ltr"' : '') + (o.im ? ' inputmode="' + o.im + '"' : '') + (o.list ? ' data-list="' + o.list + '" autocomplete="off"' : '') + '>') + '</label>'; }
  function ctcEditorHtml(name, loading){
    { let dl = document.getElementById('ctcRoleList'); if(!dl){ dl = document.createElement('datalist'); dl.id = 'ctcRoleList'; document.body.appendChild(dl); }
      /* سمت‌های «دسترسی‌ها» (کارفرما، مشاور، مالک) هم پیشنهاد می‌شوند تا سمت هر نیرو همان سمت دسترسی‌اش باشد */
      let pos = []; try{ pos = ogPositions().filter(x => ['emp', 'cons', 'own'].indexOf(x.side) !== -1).map(x => x.n); }catch(e){}
      dl.innerHTML = Array.from(new Set(pos.concat(CTC_ROLES))).map(v => '<option value="' + esc(v) + '">').join(''); }
    const c = ctrContactOf(name) || {}, spec = tfOf(name), pty = c.t || 'ctr', man = ctrTagsOf(c.ct), D = ctrDocsCalc(name, man), cur = ctrTagsOf(c.s), seen = ctrSkillsSeen(name).filter(x => cur.indexOf(x) === -1);
    const ph = (c.p || []).concat(['']).slice(0, Math.max(2, (c.p || []).length + 1)), sec = (k, h) => '<section data-ctxsec="' + k + '" hidden>' + h + '</section>', g = h => '<div class="fdk-g">' + h + '</div>', gt = (t, s) => '<h4 class="fdk-gt">' + t + (s ? '<small>' + s + '</small>' : '') + '</h4>';
    let adm = false; try{ adm = isAdminUser(); }catch(e){}
    return '<div class="ctc-ed fdk-e" data-tab="names" data-view="secs" data-ctced="' + esc(name) + '" data-pty="' + esc(pty) + '" data-pow="' + (c.ow ? '1' : '') + '" data-pem="' + (c.em ? '1' : '') + '">'
      + '<aside class="fdk-s"><div class="fdk-t"><button type="button" class="fdk-bk" data-ctcx="1">' + icon('caret-right') + '<span>بازگشت</span></button><b>تکمیل پرونده</b></div><div class="fdk-sl"></div></aside>'
      + '<div class="fdk-fm"><div class="fdk-fh"><button type="button" class="fdk-bk" data-fdksecs="1">' + icon('caret-right') + '<span>بخش‌ها</span></button><div><b></b><small></small></div>' + (FDK.win ? '<button type="button" class="fdk-x" data-ctcx="1" aria-label="بستن">' + icon('x', 'xi') + '</button>' : '') + '</div><div class="fdk-sc">'
      + sec('names', cnmHtml(name, c, D) + ctcnHtml(name, c, D) + ctmHtml(name))
      + sec('contact', gt(pty === 'emp' ? 'نیروهای کارفرما' : pty === 'ctr' || pty === 'sup' ? 'نمایندگان و سرپرست کارگاه' : 'افراد و نمایندگان', 'سمت و شمارهٔ هر نفر')
          + '<div class="ctc-reps">' + ctrRepsOf(c).map(ctcRepRowHtml).join('') + '</div><button type="button" class="ctc-add" data-ctcrep="1">' + icon('plus') + 'افزودن نفر</button>'
          + (adm ? '<p class="fdk-hint">هر نماینده می‌تواند حساب کاربری بگیرد و فقط سهم همین طرف را ببیند. <button type="button" class="ctx-lk" data-axpgo="' + esc(({emp: 'emp', cons: 'cons', own: 'own'})[pty] || 'ctr') + '">دسترسی این نوع طرف</button></p>' : '')
          + gt('مدیرعامل یا شخص اصلی', 'شماره را فقط کسانی می‌بینند که اجازهٔ «تماس با مدیریت» دارند')
          + g(fdkF('c', 'نام', c.c, {ph: 'مثلاً مهندس احمدی', w: 1}) + ph.map((v, i) => fdkF('p', i ? 'تلفن دیگر' : 'تلفن', v, {ty: 'tel', ltr: 1, im: 'tel', ph: '09xxxxxxxxx'})).join('') + '<button type="button" class="ctc-add" data-ctcph="1">' + icon('plus') + 'تلفن دیگر</button>')
          + gt('راه‌های دیگر') + g(fdkF('w', 'واتساپ', c.w, {ty: 'tel', ltr: 1, im: 'tel', ph: 'اگر با تلفن فرق دارد'}) + fdkF('e', 'ایمیل', c.e, {ty: 'email', ltr: 1, im: 'email', ph: 'name@company.com'}) + fdkF('a', 'نشانی', c.a, {w: 1}) + fdkF('n', 'یادداشت', c.n, {w: 1, area: 1})))
      + sec('skill', '<div class="fdk-g fdk-dc">' + fdkF('d', 'دیسیپلین', c.d, {w: 1, list: 'ctdDiscList', ph: 'ابنیه، مکانیکال، الکتریکال…'})
          /* تخصص‌ها به شکل تگ؛ تخصص‌هایی که در گزارش‌ها آمده ولی ثبت نشده، پیشنهاد می‌شوند */
          + '<div class="fdk-f w ctg-box fdk-sk"><span>تخصص‌ها</span><input type="hidden" data-ctk="s" value="' + esc(cur.join('، ')) + '"><div class="ctg" data-ctgfor="s">' + cur.map(x => '<span class="ctg-t on">' + esc(x) + '<i data-ctgdel="1">' + icon('x') + '</i></span>').join('')
          + seen.map(x => '<button type="button" class="ctg-t sug" data-ctgadd="' + esc(x) + '" title="در گزارش‌ها آمده؛ برای افزودن بزنید">+ ' + esc(x) + '</button>').join('') + '<input type="text" class="ctg-in" data-ctgnew="s" data-list="ctdSkillList" autocomplete="off" placeholder="افزودن تخصص…"></div></div></div><div class="fdk-pk"></div>')
      + sec('cr', tfPackHtml('cr', spec))
      + ctdkHtml(name, man, D, loading) + ctPfEdHtml(name, c)
      + sec('fin', gt('شناسه‌ها') + g(fdkF('nid', 'کد ملی یا شناسهٔ ملی شرکت', c.nid, {ltr: 1, im: 'numeric', ph: '10101234567'}) + fdkF('eco', 'کد اقتصادی', c.eco, {ltr: 1, im: 'numeric'})) + tfPackHtml('of', spec)
          + gt('حساب بانکی', 'برای پرداخت صورت وضعیت') + g(fdkF('iban', 'شمارهٔ شبا', c.iban, {w: 1, ltr: 1, ph: 'IR000000000000000000000000'}) + fdkF('bank', 'بانک', c.bank) + fdkF('hol', 'صاحب حساب', c.hol)))
      + sec('gdocs', ((window.arcGenFor && window.arcGenFor(name)) || '<p class="fdk-hint">هنوز سندی برای این طرف ثبت نشده.</p>') + (canAny('write.adm') ? '<button type="button" class="ctc-add" data-ctgnew="' + esc(ctrCanon(name)) + '">' + icon('plus') + 'ثبت سند عمومی</button>' : ''))
      + ctShareEdHtml(name, c)
      + '<button type="button" class="fdk-nx" data-ctxjump="">بخش بعدی: <span></span>' + icon('caret-left') + '</button></div>'
      + '<div class="fdk-b"><button type="button" class="mx-btn pri" data-ctcsave="1">ذخیره</button>' + (FDK.win ? '<button type="button" class="mx-btn" data-ctcx="1">انصراف</button>' : '<button type="button" class="mx-btn" data-fdknext="1"><span>پروندهٔ بعدی</span></button>') + '<small class="fdk-dt" role="status"></small></div></div></div>';
  }
  function fdkMount(box){
    if(box.dataset.wk){ fdkGo(box, 'wid'); fdkClean(box); fdwSide(box); return; }
    box.__spec = tfOf(box.dataset.ctced); box.querySelectorAll('[data-ctxsec]').forEach(s => { s.hidden = true; });
    fdkPacks(box); fdkGo(box, 'names'); fdkClean(box); fdkSide(box);
  }
  /* ---- باز و بسته شدن ---- */
  function fdkShell(cls){
    let m = document.getElementById('ctcModal');
    if(!m){ m = document.createElement('div'); m.id = 'ctcModal'; m.hidden = true;
      m.innerHTML = '<div class="modal fdk" role="dialog" aria-modal="true" aria-label="تکمیل پرونده"><aside class="fdk-q"><div class="fdk-t"><button type="button" class="fdk-bk" data-ctcx="1">' + icon('caret-right') + '<span>بازگشت</span></button><b>تکمیل پرونده‌ها</b></div><label class="fdk-sq">' + icon('magnifying-glass') + '<input type="search" data-fdkq="1" placeholder="نام، تخصص یا سمت" autocomplete="off"></label><div class="fdk-qt"><div class="fdk-qf" role="group" aria-label="نمایش"></div><select data-fdkty="1" aria-label="نوع پرونده"></select></div><div class="fdk-ql"></div></aside><div class="modal-body"></div></div>';
      document.body.appendChild(m);
      m.addEventListener('click', fdkClick);
      m.addEventListener('input', e => { const q = e.target.closest('[data-fdkq]'); if(q){ FDK.q = q.value; fdkQueue(); const b = fdkCur(); if(b) fdkBar(b); return; } const b = e.target.closest('.fdk-e'); if(b && !e.target.closest('.ctdk-form, .ctdk-q, .ctm-in, .ctcn-q')) fdkTick(b); });
      m.addEventListener('change', e => { if(e.target.matches('[data-fdkty]')){ FDK.t = e.target.value; fdkQueue(); const b = fdkCur(); if(b) fdkBar(b); return; } const b = e.target.closest('.fdk-e'); if(!b) return; const a = e.target.closest('[data-fdkadd]'); if(a){ const v = a.value; if(v) fdkPackSet(b, L => L.concat([v])); return; } fdkTick(b); }); }
    /* میزی که همین حالا به‌صورت صفحه باز است، صفحه می‌ماند */
    m.className = 'modal-bg ' + cls + (!m.hidden && m.classList.contains('fx-page') && !/fdk-w/.test(cls) ? ' fx-page' : ''); return m;
  }
  async function fdkClick(e){
    const m = e.currentTarget, t = e.target, box = m.querySelector('.fdk-e');
    if(t === m || t.closest('[data-ctcx]')){ if(box && !(await fdkLeaveOk(box))) return; if(box) box.classList.remove('dirty'); m.hidden = true; ctcUnlock(); return; }
    const f = t.closest('[data-fdkf]'); if(f){ FDK.f = f.dataset.fdkf; fdkQueue(); if(box) fdkBar(box); return; }
    if(!box) return;
    const o = t.closest('[data-fdko]'); if(o){ const x = FDK.L.find(y => y.k === o.dataset.fdko); if(x && x.k !== fdkKey(box) && await fdkLeaveOk(box)) fdkSwap(x); return; }
    if(t.closest('[data-fdksecs]')){ box.dataset.view = 'secs'; moIn(box.querySelector('.fdk-s'), 'back'); return; }
    if(t.closest('[data-ctcprof]')){ if(!(await fdkLeaveOk(box))) return; const n = ctrCanon(box.dataset.ctced); box.classList.remove('dirty'); m.hidden = true; ctcUnlock(); openContractorProfile(n); return; }
    const x = t.closest('[data-fdkoff]'); if(x){ fdkPackSet(box, L => L.filter(k => k !== x.dataset.fdkoff)); return; }
    const y = t.closest('[data-fdkpk]'); if(y){ fdkPackSet(box, L => L.concat([y.dataset.fdkpk])); return; }
    if(t.closest('[data-fdknext]')){ if(fdkDirty(box)) box.querySelector('[data-ctcsave], [data-fdwsave]').dispatchEvent(new CustomEvent('click', {bubbles: true, detail: 'next'})); else{ const n = fdkNext(box); if(n) fdkSwap(n); } return; }
    fdkTick(box);
  }
  /* پروندهٔ دیگر در همان میز: بخشی که باز بود باز می‌ماند تا یک نوع اطلاعات برای چند نفر پشت سر هم پر شود */
  const fdkEd = x => x.wk ? fdwHtml(fdwOf(x.wk)) : ctcEditorHtml(x.n, false);
  function fdkSwap(x){
    const m = document.getElementById('ctcModal'), old = m.querySelector('.fdk-e'), k = old ? old.dataset.tab : 'names', v = old ? old.dataset.view : 'secs', B = m.querySelector('.modal-body');
    B.innerHTML = fdkEd(x); const box = B.firstElementChild; fdkMount(box); fdkGo(box, k); box.dataset.view = v; fdkQueue(); fdkBar(box); moIn(box.querySelector('.fdk-sc'), 'next');
    const on = m.querySelector('.fdk-r.on'); if(on) on.scrollIntoView({block: 'nearest'});
  }
  function ctcOpen(name, wr){
    const m0 = document.getElementById('ctcModal'), keep = !wr && m0 && m0.querySelector('.ctc-ed.fdk-e.dirty');
    if(m0 && !m0.hidden && keep && normName(ctrCanon(keep.dataset.ctced)) === normName(ctrCanon(name))) return;
    const over = Array.from(document.querySelectorAll('.modal-bg, #shareSheet')).some(x => x.id !== 'ctcModal' && !x.hidden && x.isConnected && !x.classList.contains('fx-page') && getComputedStyle(x).display !== 'none');
    const m = fdkShell('fdk-bg'), need = !wr && !ctrDocRows().length, same = keep && normName(ctrCanon(keep.dataset.ctced)) === normName(ctrCanon(name));
    FDK.win = over; m.classList.toggle('fdk-w', over); document.body.classList.add('ctc-open');
    try{ ctdSkillListFill(); }catch(e){}
    if(!same){ m.querySelector('.modal-body').innerHTML = wr ? fdkEd(wr) : ctcEditorHtml(name, need); fdkMount(m.querySelector('.fdk-e')); }
    if(!over){ fdkLoad(); const x = FDK.L.find(y => wr ? y.wk === wr.wk : y.k === normName(ctrCanon(name))); FDK.t = '';
      if(wrkCanManage() && !(workersAll || []).length) wrkLoadWorkers().then(() => { if(m.hidden || !(workersAll || []).length) return; FDK.L = FDK.L.filter(y => !y.wk).concat(fdwRows()); fdkQueue(); }).catch(() => 0);
      FDK.f = x && !x.inf.miss.length ? 'all' : 'part'; FDK.q = ''; m.querySelector('[data-fdkq]').value = ''; if(m.hidden) window.fxPageWatch('ctr'); }
    m.hidden = false; fdkQueue();
    const box = m.querySelector('.fdk-e'); fdkBar(box); if(same) shrToast('نوشته‌های ذخیره‌نشدهٔ قبلی‌تان همین‌جاست');
    const on = m.querySelector('.fdk-r.on'); if(on) on.scrollIntoView({block: 'center'});
    if(need) ctrEnsureDocs().then(() => { if(box.isConnected && !m.hidden) ctxRefresh(box); });
  }
