  /* ====== دسترسی‌ها در یک صفحه ======
     واحد تنظیم «سمت» است: هر سمت در هر بخش یکی از چهار درجه را دارد و در هر بخش می‌تواند بالادست جدا داشته باشد (پیش‌فرض: همان چارت).
     بالادست هر اجازهٔ پایین‌دست‌هایش در همان بخش را هم دارد. ذخیره در همان ردیف‌های قبلی است: فهرست سمت‌های هر اجازه («دسترسی نقش»،
     که سرور هم می‌خواند) و خود سمت («سمت سازمانی»: ms بخش‌های تنظیم‌شده، mu بالادست هر بخش). محاسبه‌ها در lib/access.mjs. */
  const axs = {tab: 'pos', side: '', sel: '', sec: 'tasks', who: '', q: '', all: false, open: '', busy: false};
  const AXS_CAPS = m => secCaps(ACC_CAP, m).filter(([k]) => PERM_CAPS.some(c => c.k === k));
  const axsHolders = () => { const M = new Map(); accPeople().forEach(n => { const r = ogRoleOf(n); if(r) M.set(r, (M.get(r) || []).concat(n)); }); return M; };
  /* وضعیت یک سمت در یک بخش: dir آنچه خودش دارد، eff با اجازهٔ پایین‌دست‌ها، from نام پایین‌دست‌ها */
  function axsState(n, m){
    const ix = ogIx(), set = posIsSet(ix, n, m), tier = posTierOf(n) || 3, caps = AXS_CAPS(m), dir = new Set(), eff = new Set(), from = new Set();
    caps.forEach(([k]) => {
      if(roleHit(ix, n, permRolesOf(k), m) || (!set && (!permPosMode() || permIsBase(k)) && permLevelsOf(k).indexOf(tier) !== -1)){ dir.add(k); eff.add(k); return; }
      const ih = permInhFrom(n, k); if(ih){ eff.add(k); from.add(ih); }
    });
    return {caps, dir, eff, from: Array.from(from), D: secDegree(caps, k => dir.has(k)), E: secDegree(caps, k => eff.has(k))};
  }
  /* ---- ذخیره ---- */
  async function permRolesSet(L){ for(let i = 0; i < L.length; i += 6) await Promise.all(L.slice(i, i + 6).map(([k, R]) => permRoleSave(k, R))); }
  async function axsPosSave(n, patch){ const x = ogPos(n) || {};
    /* سمتی که هنوز ردیف خودش را ندارد (کتابخانه یا فقط استفاده‌شده) با همان مشخصات فعلی ثبت می‌شود */
    const base = og.pos.has(n) || OG_DEF.some(d => d.n === n) ? {} : {side: x.side || 'pm', dept: x.dept || '', up: x.up || '', tpl: x.tpl || []};
    await tmSave(n, Object.assign(base, patch)); ogDescC = null; }
  async function axsSet(n, m, want){
    const ix = ogIx(), p = ix.get(n) || {};
    await permRolesSet(planLists(ix, n, m, AXS_CAPS(m), want, permRolesOf));
    if(!posIsSet(ix, n, m)) await axsPosSave(n, {ms: (p.ms || []).concat(m)});
    accTouch();
  }
  /* برگرداندن یک بخش به پیش‌فرض سامانه: نام سمت از فهرست‌ها برداشته و بخش از «تنظیم‌شده»ها بیرون می‌آید */
  async function axsReset(n, m){
    const ix = ogIx(), p = ix.get(n) || {}, tpl = permPosMode() ? p.tpl || [] : [];
    await permRolesSet(planLists(ix, n, m, AXS_CAPS(m), tpl.concat(AXS_CAPS(m).map(([k]) => k).filter(k => (PERM_ROLE_DEF[k] || []).indexOf(n) !== -1)), permRolesOf));
    await axsPosSave(n, {ms: (p.ms || []).filter(x => x !== m)}); accTouch();
  }
  async function axsSetUp(n, m, v){ const p = ogIx().get(n) || {};
    if(!m) await axsPosSave(n, {up: v});
    else{ const mu = Object.assign({}, p.mu || {}); if(v === '*') delete mu[m]; else mu[m] = v; await axsPosSave(n, {mu}); }
    accTouch();
  }
  /* تغییر نام سمت: فهرست اجازه‌ها و بالادستِ بخش‌ها هم با نام تازه ادامه می‌دهند */
  async function permPosRenamed(old, n){
    await permRolesSet(PERM_CAPS.map(c => c.k).filter(k => permRolesOf(k).indexOf(old) !== -1).map(k => [k, Array.from(new Set(permRolesOf(k).map(r => r === old ? n : r)))]));
    for(const y of ogPositions()){ if(y.mu && Object.values(y.mu).indexOf(old) !== -1){ const mu = Object.assign({}, y.mu); Object.keys(mu).forEach(m => { if(mu[m] === old) mu[m] = n; }); await axsPosSave(y.n, {mu}); } }
  }
  /* ---- نمایش ---- */
  const axsModT = m => (ACC_MODULES.find(x => x[0] === m) || [])[1] || m;
  const axsCapT = k => (PERM_CAPS.find(c => c.k === k) || {}).t || k;
  const axsBtn = (attr, t, cls) => '<button type="button" class="axs-b' + (cls ? ' ' + cls : '') + '" ' + attr + '>' + t + '</button>';
  function axsSeg(n, m, S, attr, max){
    return '<span class="axs-seg" role="group" aria-label="' + esc('دسترسی ' + n + ' در ' + axsModT(m)) + '">' + ACC_LV_T.map((t, d) => { const no = d && (d > (max || 3) || !S.caps.some(c => c[1] === d)), on = S.D.d === d;
      return '<button type="button" ' + (attr || 'data-axsd') + '="' + d + '" data-n="' + esc(n) + '" data-m="' + m + '" class="l' + d + (on ? (!S.D.x ? ' on' : d ? ' part' : '') : '') + '" aria-pressed="' + (on && !S.D.x) + '"' + (no ? ' disabled title="این بخش چنین درجه‌ای ندارد"' : '') + '>' + t + '</button>'; }).join('') + '</span>';
  }
  /* انتخاب بالادست؛ سمت‌هایی که حلقه می‌سازند در فهرست نمی‌آیند. m خالی = بالادست کلی چارت */
  function axsUpSel(n, m){
    const ix = ogIx(), cur = m ? upSet(ix, n, m) : secUp(ix, n, ''), ch = secUp(ix, n, '');
    const names = Array.from(ix.values()).filter(x => !x.off || x.n === cur).sort((a, b) => ogOrd(a) - ogOrd(b)).map(x => x.n).filter(x => !upLoops(ix, n, x, m));
    const o = (v, t, on) => '<option value="' + esc(v) + '"' + (on ? ' selected' : '') + '>' + esc(t) + '</option>';
    return '<label class="axs-up' + (m && cur != null ? ' own' : '') + '"><span>بالادست</span><select data-axsup="' + esc(m) + '" data-n="' + esc(n) + '" data-nons="1">'
      + (m ? o('*', 'مثل چارت: ' + (ch || 'رأس'), cur == null) + o('', 'رأس این بخش', cur === '') : o('', 'رأس چارت', !cur)) + names.map(x => o(x, x, cur === x)).join('') + '</select></label>';
  }
  function axsNote(S, set){
    const A = []; if(S.D.x) A.push('سفارشی: ' + toFa(S.D.on) + ' از ' + toFa(S.D.of) + ' اجازه');
    if(S.eff.size > S.dir.size) A.push('با پایین‌دست‌ها: ' + (S.E.x ? toFa(S.E.on) + ' از ' + toFa(S.E.of) + ' اجازه' : ACC_LV_T[S.E.d]) + ' (از ' + S.from.slice(0, 2).join('، ') + (S.from.length > 2 ? ' و ' + toFa(S.from.length - 2) + ' سمت دیگر' : '') + ')');
    if(!A.length && !set && S.D.on) A.push('پیش‌فرض سامانه');
    return A.join(' · ');
  }
  function axsCapsHtml(n, m, S, set, attr){
    return '<div class="axs-caps">' + S.caps.map(([k, d]) => { const on = S.dir.has(k), ih = !on && S.eff.has(k);
        return '<label class="axs-cap"><input type="checkbox" ' + (attr || 'data-axscap') + '="' + k + '" data-n="' + esc(n) + '" data-m="' + m + '"' + (on ? ' checked' : '') + '><span>' + esc(axsCapT(k)) + '<small>' + (ACC_LV_T[d] || 'جدا از درجه') + (ih ? ' · از پایین‌دست دارد' : '') + '</small></span></label>'; }).join('')
      + (set ? '<div class="axs-capf">' + axsBtn('data-axsreset="' + m + '" data-n="' + esc(n) + '"', 'برگشت به پیش‌فرض سامانه') + '</div>' : '') + '</div>';
  }
  function axsListHtml(items, cur, attr, empty){
    return '<aside class="axs-l"><label class="axs-q">' + AX_I.srch + '<input type="search" data-axsq placeholder="جست‌وجو…" value="' + esc(axs.q) + '" autocomplete="off"></label><div class="axs-ls">'
      + (items.length ? items.map(x => '<button type="button" class="axs-it' + (x.n === cur ? ' on' : '') + '" ' + attr + '="' + esc(x.n) + '"' + (x.n === cur ? ' aria-current="true"' : '') + '>' + (x.av || '') + '<span><b>' + esc(x.n) + '</b><small>' + esc(x.s) + '</small></span></button>').join('') : '<p class="axs-e">' + empty + '</p>') + '</div>'
      + (attr === 'data-axspos' ? '<label class="axs-ck"><input type="checkbox" data-axsall' + (axs.all ? ' checked' : '') + '>سمت‌های بدون عضو هم دیده شوند</label>' : '') + '</aside>';
  }
  function axsPosHtml(H){
    const L0 = Array.from(ogIx().values()).filter(x => !x.off).sort((a, b) => ogOrd(a) - ogOrd(b)), sides = OG_SIDES.filter(([k]) => L0.some(x => (x.side || 'pm') === k && (axs.all || H.has(x.n))));
    if(axs.sel && !axs.side) axs.side = (ogIx().get(axs.sel) || {}).side || '';
    if(!sides.some(s => s[0] === axs.side)) axs.side = (sides[0] || ['pm'])[0];
    const L = L0.filter(x => (axs.q || (x.side || 'pm') === axs.side) && (axs.all || axs.q || H.has(x.n) || x.n === axs.sel || (x.ms || []).length) && pcHit(x.n + ' ' + (x.dept || '') + ' ' + (H.get(x.n) || []).join(' '), axs.q));
    const cur = L.find(x => x.n === axs.sel) || L[0]; axs.sel = cur ? cur.n : '';
    let d = '<div class="axs-e">سمتی برای نمایش نیست.</div>';
    if(cur){ const n = cur.n, P = H.get(n) || [], ix = ogIx();
      d = '<div class="axs-dh"><span><b>' + esc(n) + '</b><small>' + esc([OG_SIDE_T(cur.side || 'pm'), cur.dept, P.length ? P.join('، ') : 'هنوز کسی این سمت را ندارد'].filter(Boolean).join(' · ')) + '</small></span>' + axsUpSel(n, '') + '</div>'
        + '<label class="axs-ck"><input type="checkbox" data-axsinh="' + esc(n) + '"' + (ogInhOn(cur) ? ' checked' : '') + '>اجازه‌های پایین‌دست‌هایش را هم داشته باشد</label>'
        + '<div class="axs-rows">' + ACC_MODULES.map(([m, t, ds]) => { const S = axsState(n, m), set = posIsSet(ix, n, m), op = axs.open === n + '|' + m, nt = axsNote(S, set);
            return '<div class="axs-r"><span class="axs-rt"><b>' + esc(t) + '</b><small>' + esc(ds) + '</small>' + (nt ? '<small class="axs-nt">' + esc(nt) + '</small>' : '') + '</span>' + axsSeg(n, m, S) + axsUpSel(n, m)
              + '<button type="button" class="axs-x" data-axsopen="' + m + '" aria-expanded="' + op + '" title="ریز اجازه‌ها" aria-label="ریز اجازه‌های ' + esc(t) + '">' + svgIcA2('<path d="M6 9l6 6 6-6"/>') + '</button>' + (op ? axsCapsHtml(n, m, S, set) : '') + '</div>'; }).join('') + '</div>'; }
    return '<div class="axs-chips">' + sides.map(([k, t]) => '<button type="button" class="' + (k === axs.side ? 'on' : '') + '" data-axsside="' + k + '">' + esc(t) + '</button>').join('') + '</div>'
      + '<div class="axs-g">' + axsListHtml(L.map(x => ({n: x.n, s: (x.dept ? x.dept + ' · ' : '') + ((H.get(x.n) || []).length ? toFa(H.get(x.n).length) + ' نفر' : 'بدون عضو')})), axs.sel, 'data-axspos', 'سمتی پیدا نشد') + '<section class="axs-d">' + d + '</section></div>';
  }
  function axsSecHtml(H){
    const m = axs.sec, ix = ogIx(), SM = ACC_MODULES.find(x => x[0] === m), St = new Map(); ix.forEach((x, n) => { if(!x.off) St.set(n, axsState(n, m)); });
    const show = new Set(Array.from(St.keys()).filter(n => upSet(ix, n, m) != null || (St.get(n).eff.size && (axs.all || H.has(n) || posIsSet(ix, n, m)))));
    const near = n => upChain(ix, n, m).find(u => show.has(u)) || '', kids = new Map();
    Array.from(show).sort((a, b) => ogOrd(ix.get(a)) - ogOrd(ix.get(b))).forEach(n => { const u = near(n); if(!kids.has(u)) kids.set(u, []); kids.get(u).push(n); });
    const row = (n, dp) => { const S = St.get(n), P = H.get(n) || [], nt = axsNote(S, posIsSet(ix, n, m));
      return '<div class="axs-r t" style="--dp:' + Math.min(dp, 5) + '"><span class="axs-rt"><b>' + esc(n) + '</b><small>' + (P.length ? esc(P.join('، ')) : 'بدون عضو') + '</small>' + (nt ? '<small class="axs-nt">' + esc(nt) + '</small>' : '') + '</span>' + axsSeg(n, m, S) + axsUpSel(n, m) + '</div>' + (kids.get(n) || []).map(c => row(c, dp + 1)).join(''); };
    const rest = Array.from(St.keys()).filter(n => !show.has(n)).sort((a, b) => ogOrd(ix.get(a)) - ogOrd(ix.get(b)));
    return '<div class="axs-chips">' + ACC_MODULES.map(([k, t]) => '<button type="button" class="' + (k === m ? 'on' : '') + '" data-axssec="' + k + '">' + esc(t) + '</button>').join('') + '</div>'
      + '<section class="axs-d"><div class="axs-dh"><span><b>' + esc(SM[1]) + '</b><small>' + esc(SM[2]) + '</small></span>'
      +   '<label class="axs-up"><span>افزودن سمت</span><select data-axsadd="' + m + '" data-nons="1"><option value="">انتخاب کنید</option>' + rest.map(n => '<option value="' + esc(n) + '">' + esc(n) + '</option>').join('') + '</select></label></div>'
      + '<label class="axs-ck"><input type="checkbox" data-axsall' + (axs.all ? ' checked' : '') + '>سمت‌های بدون عضو هم دیده شوند</label>'
      + '<div class="axs-rows">' + ((kids.get('') || []).map(n => row(n, 0)).join('') || '<p class="axs-e">هنوز سمتی به این بخش دسترسی ندارد.</p>') + '</div></section>';
  }
  function axsPplHtml(){
    const A = accPeople(), L = A.filter(n => pcHit(n + ' ' + ogRoleOf(n), axs.q)), n = L.indexOf(axs.who) !== -1 ? axs.who : (L[0] || ''); axs.who = n;
    let d = '<div class="axs-e">کسی پیدا نشد.</div>';
    if(n){ const rl = ogRoleOf(n), G = accOf(n), co = window.extPartyOf ? window.extPartyOf(n) : '', nm = Array.from(ogIx().values()).filter(x => !x.off || x.n === rl).sort((a, b) => ogOrd(a) - ogOrd(b)).map(x => x.n);
      d = '<div class="axs-dh"><span><b>' + esc(n) + '</b><small>' + esc(co ? 'عضو تیم «' + co + '»؛ دسترسی‌اش از الگوی همان تیم می‌آید' : G.t) + '</small></span>'
        +   '<label class="axs-up"><span>سمت</span><select data-axsrole="' + esc(n) + '" data-nons="1"><option value="">بدون سمت</option>' + nm.map(x => '<option' + (x === rl ? ' selected' : '') + '>' + esc(x) + '</option>').join('') + '</select></label></div>'
        + '<div class="axs-acts">' + (rl && !co ? axsBtn('data-axsgo="' + esc(rl) + '"', 'دسترسی‌های این سمت') : '') + axsBtn('data-axsva="' + esc(n) + '"', 'دیدن سایت با چشم او') + '</div>'
        + '<div class="axs-sum">' + ACC_MODULES.map(([m, t]) => { const C = AXS_CAPS(m), E = secDegree(C, k => canUser(n, k)); return '<span class="l' + (E.on ? Math.max(1, E.d) : 0) + '"><b>' + esc(t) + '</b><i>' + (E.x ? toFa(E.on) + ' از ' + toFa(E.of) : ACC_LV_T[E.d]) + '</i></span>'; }).join('') + '</div>'
        + axFeatHtml(n); }
    return '<div class="axs-g">' + axsListHtml(L.map(x => ({n: x, s: ogRoleOf(x) || 'بدون سمت', av: avatarHtml(x, 'xs', true)})), n, 'data-axswho', 'کسی پیدا نشد') + '<section class="axs-d">' + d + '</section></div>';
  }
  function axsLogHtml(){ const L = acc.log.slice().sort((a, b) => String(b.at || '').localeCompare(String(a.at || ''))).slice(0, 60);
    return '<section class="axs-d"><div class="axs-rows">' + (L.map(x => '<div class="axs-lg"><b>' + esc(x.w || '') + '</b><small>' + esc((x.by || '') + ' · ' + (x.at ? stampFa(x.at) : '')) + '</small></div>').join('') || '<p class="axs-e">هنوز تغییری ثبت نشده است.</p>') + '</div></section>'; }
  const AXS_TABS = [['pos', 'سمت‌ها', 'یک سمت را انتخاب کنید و درجه‌اش را در هر بخش تعیین کنید.'], ['sec', 'بخش‌ها', 'در هر بخش چه سمت‌هایی هستند و چه کسی بالادست چه کسی است. بالادست، اجازهٔ پایین‌دست‌هایش در همان بخش را هم دارد.'],
    ['ppl', 'افراد', 'سمت هر نفر و دسترسی نهایی‌اش؛ استثنا فقط وقتی لازم است.'], ['ext', 'طرف‌های پروژه', 'نقش کارفرما، مشاور، پیمانکار و مالک در همین پروژه: چه ببینند و چه بفرستند.'], ['log', 'سابقه', 'چه کسی چه دسترسی‌ای را عوض کرده است.']];
  window.accHubHtml = function(){
    /* پروژه‌ای که مدل «نقش × بخش» را روشن کرده با صفحهٔ همان مدل کار می‌کند */
    if(accOn() || accUi.old) return '<div data-umpane="perm">' + accPanelHtml() + '</div>' + (accOn() ? '' : '<p class="axs-old">' + axsBtn('data-axsold="0"', 'برگشت به صفحهٔ دسترسی‌ها') + '</p>');
    const H = axsHolders(), T = AXS_TABS.find(x => x[0] === axs.tab) || AXS_TABS[0]; let nT = 0; acc.sec.forEach((_, sk) => { nT += accTeam(sk).reduce((a, o) => a + o.p.length, 0); });
    return '<div class="axs" data-axs><div class="ac-h"><h2>دسترسی‌ها</h2><small>' + esc((pjCur() || {}).name || '') + '، فقط همین پروژه</small></div>'
      + '<nav class="axs-tabs" role="tablist">' + AXS_TABS.map(([k, t]) => '<button type="button" role="tab" aria-selected="' + (k === T[0]) + '" class="' + (k === T[0] ? 'on' : '') + '" data-axstab="' + k + '">' + t + '</button>').join('') + '</nav><p class="axs-td">' + T[2] + '</p>'
      + (nT ? '<p class="axs-warn">' + toFa(nT) + ' نفر از تیم‌بندی قبلی بخش‌ها دسترسی اضافه دارند. ' + axsBtn('data-axsold="1"', 'دیدن و برداشتن') + '</p>' : '')
      + ({pos: axsPosHtml, sec: axsSecHtml, ppl: axsPplHtml, ext: window.accTeamsHtml, log: axsLogHtml})[T[0]](H)
      + '<p class="axs-old">' + axsBtn('data-acrun="org"', 'ساختن یا حذف سمت') + (nT ? '' : axsBtn('data-axsold="1"', 'صفحهٔ قبلی دسترسی')) + '</p></div>';
  };
  function axsPaint(){ const r = document.querySelector('#acM .ac-body'); if(!r || !r.querySelector('[data-axs], [data-umpane="perm"]')) return;
    const ls = r.querySelector('.axs-ls'), a = r.scrollTop, b = ls ? ls.scrollTop : 0; r.innerHTML = window.accHubHtml(); r.scrollTop = a; const l2 = r.querySelector('.axs-ls'); if(l2) l2.scrollTop = b; }
  async function axsRun(fn, log, msg){ if(axs.busy || !isAdminUser()) return; axs.busy = true; const r = document.querySelector('#acM [data-axs]'); if(r) r.classList.add('busy');
    try{ await fn(); if(log) accLog(log); shrToast(msg || 'ذخیره شد'); }catch(er){ showDialog('err', 'ذخیره نشد', friendlyErr(er)); }finally{ axs.busy = false; axsPaint(); } }
  /* ورود از جاهای دیگر سایت: یک سمت یا یک نفر */
  window.accOpenAt = function(o){ o = o || {}; axs.q = ''; accUi.old = false; if(o.pos){ axs.tab = 'pos'; axs.sel = o.pos; axs.side = (ogPos(o.pos) || {}).side || ''; } else if(o.ext){ axs.tab = 'ext'; axs.pty = o.ext; } else if(o.who || o.ppl){ axs.tab = 'ppl'; axs.who = o.who || axs.who; } window.acOpen('acc'); };
  document.addEventListener('click', e => { const t = e.target; if(!t.closest || !t.closest('#acM .ac-body')) return; let x; const g = s => (x = t.closest(s));
    if(g('[data-axsold]')){ accUi.old = x.dataset.axsold === '1'; axsPaint(); return; }
    if(!t.closest('[data-axs]')) return;
    if(g('[data-axstab]')){ axs.tab = x.dataset.axstab; axs.q = ''; axsPaint(); return; }
    if(g('[data-axsside]')){ axs.side = x.dataset.axsside; axs.sel = ''; axs.q = ''; axsPaint(); return; }
    if(g('[data-axssec]')){ axs.sec = x.dataset.axssec; axsPaint(); return; }
    if(g('[data-axspos]')){ axs.sel = x.dataset.axspos; axs.side = (ogIx().get(axs.sel) || {}).side || 'pm'; axs.open = ''; axsPaint(); return; }
    if(g('[data-axsgo]')){ axs.tab = 'pos'; axs.q = ''; axs.sel = x.dataset.axsgo; axs.side = (ogIx().get(axs.sel) || {}).side || 'pm'; axsPaint(); return; }
    if(g('[data-axswho]')){ axs.who = x.dataset.axswho; axsPaint(); return; }
    if(g('[data-axsopen]')){ const k = axs.sel + '|' + x.dataset.axsopen; axs.open = axs.open === k ? '' : k; axsPaint(); return; }
    if(g('[data-axsva]')){ window.viewAsStart(x.dataset.axsva); return; }
    if(g('[data-axfdel], [data-axfset]')){ axFeatClick(x, axs.who, axsRun); return; }
    if(g('[data-axsreset]')){ const {n, axsreset: m} = x.dataset; axsRun(() => axsReset(n, m), 'سمت «' + n + '» در «' + axsModT(m) + '» به پیش‌فرض برگشت'); return; }
    if(g('[data-axsd]')){ const {n, m} = x.dataset, d = +x.dataset.axsd, S = axsState(n, m); if(!S.D.x && S.D.d === d) return;
      axsRun(() => axsSet(n, m, capsAt(S.caps, d, k => S.dir.has(k))), 'سمت «' + n + '» در «' + axsModT(m) + '»: ' + ACC_LV_T[d]); }
  });
  document.addEventListener('change', e => { const t = e.target; if(!t.closest || !t.closest('#acM [data-axs]')) return; const D = t.dataset;
    if('axsall' in D){ axs.all = t.checked; axsPaint(); return; }
    if('axsinh' in D){ axsRun(async () => { await axsPosSave(D.axsinh, {inh: t.checked}); accTouch(); }, 'سمت «' + D.axsinh + '»: اجازهٔ پایین‌دست‌ها ' + (t.checked ? 'روشن' : 'خاموش')); return; }
    if('axsup' in D){ const m = D.axsup, v = t.value; axsRun(() => axsSetUp(D.n, m, v), 'بالادست «' + D.n + '»' + (m ? ' در «' + axsModT(m) + '»' : ' در چارت') + ': ' + (v === '*' ? 'مثل چارت' : v || 'رأس')); return; }
    if('axscap' in D){ const S = axsState(D.n, D.m), W = new Set(S.dir); if(t.checked) W.add(D.axscap); else W.delete(D.axscap);
      axsRun(() => axsSet(D.n, D.m, Array.from(W)), 'سمت «' + D.n + '»: «' + axsCapT(D.axscap) + '» ' + (t.checked ? 'داده شد' : 'گرفته شد')); return; }
    if('axsadd' in D){ const n = t.value, m = D.axsadd; if(!n) return; const C = AXS_CAPS(m), d = [1, 2, 3].find(i => C.some(c => c[1] === i)); axsRun(() => axsSet(n, m, capsUpTo(C, d)), 'سمت «' + n + '» به «' + axsModT(m) + '» اضافه شد: ' + ACC_LV_T[d]); return; }
    if('axsrole' in D){ const n = D.axsrole, v = t.value; axsRun(async () => { await savePerson(n, {role: v || null}); try{ await loadPeople(true); }catch(er){} ogUsedC.t = 0; ogDescC = null; accTouch(); try{ document.dispatchEvent(new CustomEvent('pm:people')); }catch(er){} }, 'سمت «' + n + '»: ' + (v || 'بدون سمت')); }
  });
  let axsQT = null;
  document.addEventListener('input', e => { const t = e.target; if(!t.matches || !t.matches('#acM [data-axsq]')) return; clearTimeout(axsQT);
    axsQT = setTimeout(() => { axs.q = t.value; const p = t.selectionStart; axsPaint(); const q = document.querySelector('#acM [data-axsq]'); if(q){ q.focus(); try{ q.setSelectionRange(p, p); }catch(er){} } }, 180); });
