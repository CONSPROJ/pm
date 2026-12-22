  /* ====== چیدمان خانه ======
     بلوک‌های خانه، چند الگوی آماده (مدیریت، طراحی، اجرا، تیم بیرونی، مینیمال) که با سمت، نوع دسترسی و مرحلهٔ پروژه پیشنهاد می‌شوند،
     و ویرایشگر: ترتیب (کشیدن یا بالا/پایین)، نمایش/پنهان. برای هر نفر در هر پروژه جدا (siteLogM.homeLay.<پروژه>). */
  const HL_DEF = ['hero', 'kart', 'band', 'rep', 'co', 'org', 'dsk', 'dq', 'quick', 'prj'];
  const HL_B = {hero: ['خوش‌آمد و پروژه', 'سلام، پروژه، کارهای باز و موعدها', 1], band: ['نمای پروژه', 'نمودارها، پیشرفت و شاخص‌های کلیدی پروژه'], kart: ['کارتابل من', 'کار امروز و پیگیری‌ها'], prj: ['وضعیت پروژه', 'نمودارها و شاخص‌های پروژه'],
    quick: ['میان‌برها', 'دسترسی سریع به بخش‌ها'], dsk: ['میز طراحی', 'ارسال نقشه، وضعیت و پیشرفت رشته‌ها'], dq: ['صف بررسی نقشه‌ها', 'ارسالی تیم‌های بیرونی منتظر تصمیم'],
    org: ['سازمان من', 'فضای شرکت در همهٔ پروژه‌ها'], co: ['پرتال تیم', 'آخرین نقشه‌ها و اسناد تیم'], rep: ['پنل پیمانکار', 'صورت وضعیت، نامه و کارکرد']};
  const HL_P0 = [
    {k: 'mgr', t: 'مدیریت پروژه', d: 'نمای کلان: وضعیت پروژه، کارتابل و صف بررسی', c: '#2a6fa0', o: ['hero', 'kart', 'band', 'prj', 'dq', 'quick', 'org', 'dsk', 'co', 'rep'], h: ['dsk']},
    {k: 'des', t: 'طراحی', d: 'میز طراحی جلوی چشم: ارسال نقشه، وضعیت نقشه‌ها و پیشرفت رشته‌ها', c: '#7a4fc0', o: ['hero', 'kart', 'band', 'dsk', 'dq', 'org', 'quick', 'prj', 'co', 'rep'], h: ['prj']},
    {k: 'site', t: 'اجرا و کارگاه', d: 'کار امروز و پیگیری‌ها و میان‌برهای کارگاه', c: '#2f8a5b', o: ['hero', 'kart', 'band', 'dq', 'quick', 'prj', 'org', 'dsk', 'co', 'rep'], h: ['dsk']},
    {k: 'ext', t: 'تیم بیرونی', d: 'سازمان و پرتال تیم شما، اسناد و کارهای سپرده‌شده', c: '#b0631c', o: ['hero', 'dq', 'org', 'co', 'rep', 'dsk', 'kart', 'quick', 'band', 'prj'], h: ['prj', 'band']},
    {k: 'min', t: 'مینیمال', d: 'فقط خوش‌آمد و کارتابل من؛ ساده و آرام', c: '#5b6575', o: ['hero', 'dq', 'kart', 'org', 'dsk', 'co', 'rep', 'quick', 'band', 'prj'], h: ['quick', 'prj', 'band']}];
  /* الگوها را ادمین پروژه اصلاح می‌کند: قانون homePresets = {کلید: {o, h}}؛ پیش‌فرض همهٔ پروژه‌ها از لایهٔ سامانه */
  const hlOv = () => { try{ const v = window.pmRule ? window.pmRule('homePresets', '') : ''; const o = v ? (typeof v === 'string' ? JSON.parse(v) : v) : {}; return o && typeof o === 'object' ? o : {}; }catch(e){ return {}; } };
  const hlPs = () => { const O = hlOv(); return HL_P0.map(P => { const x = O[P.k]; return x && Array.isArray(x.o) ? Object.assign({}, P, {o: x.o.filter(k => HL_B[k]), h: (x.h || []).filter(k => HL_B[k]), ed: 1}) : P; }); };
  window.hlPresetList = () => hlPs().map(P => [P.k, P.t]);
  const hlCanEdP = () => { try{ return !window.__realUser && isAdminUser(); }catch(e){ return false; } };
  async function hlSavePreset(k, val){ const O = hlOv(); if(val) O[k] = val; else delete O[k]; await window.coRuleSet({homePresets: Object.keys(O).length ? JSON.stringify(O) : null}); }
  const hlKey = () => { let pj = 'p1'; try{ pj = localStorage.getItem('siteLogM.project.v1') || 'p1'; }catch(e){} return 'siteLogM.homeLay.' + pj + '.' + nameKey(activeUserName() || ''); };
  /* «نمای پروژه» همیشه بلافاصله زیر خوش‌آمد؛ چیدمان‌های ذخیره‌شدهٔ قبلی یک‌بار به‌روز می‌شوند */
  const hlMig = v => { if(v.v === 2){ v.h = (v.h || []).filter(k => k !== 'dq'); v.v = 3; try{ localStorage.setItem(hlKey(), JSON.stringify(v)); }catch(e){} return v; } if(v.v >= 3) return v; const o = v.o.filter(k => k !== 'band'), i = o.indexOf('hero'); o.splice(i + 1, 0, 'band'); v.o = o; if(v.p !== 'min' && v.p !== 'ext') v.h = (v.h || []).filter(k => k !== 'band'); v.h = v.h.filter(k => k !== 'dq'); v.v = 3; try{ localStorage.setItem(hlKey(), JSON.stringify(v)); }catch(e){} return v; };
  const hlGet = () => { try{ const v = JSON.parse(localStorage.getItem(hlKey()) || 'null'); if(v && Array.isArray(v.o)) return hlMig(v); }catch(e){} return null; };
  const hlSet = v => { try{ localStorage.setItem(hlKey(), JSON.stringify(Object.assign({v: 3}, v))); }catch(e){} };
  /* پیشنهاد بر اساس جایگاه: تیم بیرونی، مدیر، طراح (یا پروژهٔ در مرحلهٔ طراحی)، بقیه اجرا */
  function hlSuggest(){ let me = ''; try{ me = activeUserName(); }catch(e){}
    /* خانهٔ پیش‌فرض نقش (تجربهٔ نقش‌ها) مقدم است */
    try{ const hp = window.rxHome ? window.rxHome() : ''; if(hp && hlPs().some(x => x.k === hp)) return hp; }catch(e){}
    try{ if(coScopeMe() || (window.orgMine && window.orgMine().length && !isAdminUser())) return 'ext'; }catch(e){}
    let rl = ''; try{ rl = String(roleOf(me) || ''); }catch(e){} let mg = false; try{ mg = window.canUser ? window.canUser(me, 'home.mgr') : false; }catch(e){}
    let dz = false; try{ dz = !!window.pjIsDesign(); }catch(e){}
    if(/طراح|BIM|نقشه/.test(rl)) return 'des'; if(mg) return dz ? 'des' : 'mgr'; return dz ? 'des' : 'site'; }
  const hlFull = o => o.filter(k => HL_B[k]).concat(HL_DEF.filter(k => o.indexOf(k) === -1));
  /* تا چیدمانی ذخیره نشده، همان الگوی پیشنهادی نقش نشان داده می‌شود (نه چیدمان پیش‌فرض) */
  window.homeLayOrder = () => { const v = hlGet();
    if(!v){ try{ const P = hlPs().find(x => x.k === hlSuggest()); if(P && Array.isArray(P.o)){ const H = new Set(P.h || []); return hlFull(P.o).filter(k => !H.has(k)); } }catch(e){} return HL_DEF.slice(); }
    const H = new Set(v.h || []); return hlFull(v.o).filter(k => !H.has(k)); };
  const hlApplyPreset = k => { const P = hlPs().find(x => x.k === k) || hlPs()[0]; hlSet({p: P.k, o: P.o.slice(), h: P.h.slice()}); };
  const hlRerender = () => { try{ const b = document.getElementById('homeView'); if(b) b.__h = ''; homeRender(); }catch(e){} };
  /* پیش‌نمایش کوچک هر الگو: بلوک‌ها به‌شکل نوارهای رنگی با اندازهٔ تقریبی */
  /* اسکلت داخلی هر بلوک در پیش‌نمایش: شبیه خود بخش (دایره و خط، نمودار، فهرست، کاشی) */
  const HL_W = {hero: '<s class="w-av"></s><s class="w-ln"></s><s class="w-pl"></s>', kart: '<s class="w-li"></s><s class="w-li"></s>',
    band: '<s class="w-bars"><s></s><s></s><s></s><s></s><s></s></s>', prj: '<s class="w-bars"><s></s><s></s><s></s><s></s><s></s></s>', dsk: '<s class="w-tiles"><s></s><s></s><s></s></s>', dq: '<s class="w-dot q"></s><s class="w-ln"></s>', org: '<s class="w-avs"></s>', quick: '<s class="w-sq"><s></s><s></s><s></s><s></s></s>', co: '<s class="w-tiles"><s></s><s></s></s>', rep: '<s class="w-tiles"><s></s><s></s></s>'};
  const HL_SZ = {band: 4, hero: 3, kart: 4, prj: 4, dash: 3, quick: 2, dsk: 4, dq: 1, org: 2, co: 2, rep: 2};
  /* بلوک‌هایی که برای این شخص محتوا دارند (پیش‌نمایش فقط همان‌ها را نشان می‌دهد) */
  const hlRel = () => { const r = new Set(['hero', 'band', 'kart', 'prj', 'quick']); try{ if(window.orgMine && window.orgMine().length) r.add('org'); }catch(e){} try{ if(window.dsDeskHtml && window.dsDeskHtml()) r.add('dsk'); }catch(e){} try{ if(window.dqStripHtml && window.dqStripHtml()) r.add('dq'); }catch(e){} try{ if(window.coPanelHtml && window.coPanelHtml()) r.add('co'); }catch(e){} try{ if(window.repPanelHtml && window.repPanelHtml()) r.add('rep'); }catch(e){} return r; };
  const hlMini = (P, R) => '<span class="hl-mini" style="--c:' + P.c + '">' + P.o.filter(k => P.h.indexOf(k) === -1 && k !== 'dash' && (!R || R.has(k))).slice(0, 6).map(k => '<i class="b-' + k + '" style="--h:' + (HL_SZ[k] || 2) + '">' + (HL_W[k] || '') + '<u>' + esc(HL_B[k][0]) + '</u></i>').join('') + '</span>';
  /* انتخاب الگو: بار اول ورود به هر پروژه، و از «چیدمان خانه» */
  window.homeLayPick = function(first){ const sug = hlSuggest(), cur = (hlGet() || {}).p || '';
    const m = fxModal('hlPickM', first ? 'خانه‌ات را انتخاب کن' : 'الگوی خانه', first ? 'پیشنهاد بر اساس ' + (function(){ let r = '', dz = false; try{ r = roleOf(activeUserName()) || ''; }catch(e){} try{ dz = !!window.pjIsDesign(); }catch(e){} return (r ? 'سمت «' + r + '»' : 'جایگاه شما') + ' و مرحلهٔ ' + (dz ? 'طراحی' : 'اجرای') + ' پروژه'; })() + '. میز کار هم با همین الگو چیده می‌شود؛ بعداً هر بخش را می‌شود جابه‌جا، اضافه یا پنهان کرد.' : 'یک الگو انتخاب کنید؛ بعد می‌توانید بخش‌ها را جابه‌جا یا پنهان کنید.', '<div class="hl-pg">' + (function(){ const R = hlRel(); return hlPs().map(P => '<button type="button" class="hl-pc' + (P.k === (cur || sug) ? ' on' : '') + '" data-hlp="' + P.k + '" style="--c:' + P.c + '">' + hlMini(P, R) + '<span class="hl-ck">✓</span>' + (hlCanEdP() ? '<span class="hl-pe" role="button" tabindex="0" data-hlpe="' + P.k + '" title="ویرایش این الگو برای همهٔ اعضای پروژه">' + (P.ed ? 'اصلاح‌شده · ' : '') + 'ویرایش الگو</span>' : '') + '<span class="hl-pt"><b>' + esc(P.t) + (P.k === sug ? '<i class="hl-sug">پیشنهاد برای شما</i>' : '') + '</b><small>' + esc(P.d) + '</small><em>' + toFa(P.o.filter(k => P.h.indexOf(k) === -1 && R.has(k)).length) + ' بخش</em></span></button>').join(''); })() + '</div>'
      + '<div class="mod-f hl-mf"><button type="button" class="mini" data-hledit="1">سفارشی‌سازی دقیق خانه</button><button type="button" class="mini" data-wslay="1">چیدمان میز کار</button><button type="button" class="mini" data-dshpick="1">نمودارهای نمای پروژه</button><button type="button" class="hl-go" data-hlok="1">انتخاب این خانه</button></div>', true);
    m.classList.add('hl-pick'); let sel = cur || sug; const B = m.querySelector('.fx-bd');
    B.onclick = e => { const pe = e.target.closest('[data-hlpe]'); if(pe){ e.stopPropagation(); m.remove(); window.homeLayEdit(pe.dataset.hlpe); return; }
      const c = e.target.closest('[data-hlp]'); if(c){ sel = c.dataset.hlp; B.querySelectorAll('[data-hlp]').forEach(x => x.classList.toggle('on', x === c)); return; }
      if(e.target.closest('[data-hlok]')){ hlApplyPreset(sel); try{ window.wsLayPreset && window.wsLayPreset(sel); }catch(er){} m.remove(); hlRerender(); try{ shrToast('خانهٔ «' + (hlPs().find(x => x.k === sel) || {}).t + '» آماده است'); }catch(er){} return; }
      if(e.target.closest('[data-hledit]')){ if(!hlGet()) hlApplyPreset(sel); m.remove(); window.homeLayEdit(); } }; };
  /* ویرایشگر: ترتیب با کشیدن یا دکمهٔ بالا/پایین، نمایش با کلید؛ پیش‌نمایش زنده روی خود خانه */
  window.homeLayEdit = function(pk){ const PM = pk ? hlPs().find(x => x.k === pk) : null;
    const v = PM ? {p: PM.k, o: PM.o.slice(), h: PM.h.slice()} : hlGet() || (function(){ const P = hlPs().find(x => x.k === hlSuggest()); return {p: P.k, o: P.o.slice(), h: P.h.slice()}; })(); let o = hlFull(v.o), hid = new Set(v.h || []);
    const paint = () => '<div class="hl-ed">' + (PM ? '<p class="hl-nt hl-pm">ترتیب و بخش‌های پیش‌فرض الگوی «' + esc(PM.t) + '» برای همهٔ اعضای این پروژه. چیدمان شخصی هر نفر دست نمی‌خورد؛ از این به بعد هر کس این الگو را انتخاب کند همین را می‌گیرد.</p>' : '') + '<div class="hl-tp"' + (PM ? ' hidden' : '') + '>' + hlPs().map(P => '<button type="button" class="' + (P.k === v.p ? 'on' : '') + '" data-hlpre="' + P.k + '" style="--c:' + P.c + '">' + esc(P.t) + '</button>').join('') + '</div>'
      + '<ol class="hl-ls">' + o.map((k, i) => { const b = HL_B[k]; if(!b) return ''; return '<li class="hl-it' + (hid.has(k) ? ' off' : '') + '" draggable="' + (b[2] ? 'false' : 'true') + '" data-hlk="' + k + '"><span class="hl-gr">⋮⋮</span><span class="hl-tx"><b>' + esc(b[0]) + '</b><small>' + esc(b[1]) + '</small></span>'
        + (b[2] ? '<i class="hl-lk">همیشه</i>' : '<span class="hl-ac"><button type="button" data-hlup="' + k + '"' + (i <= 1 ? ' disabled' : '') + '>▲</button><button type="button" data-hldn="' + k + '"' + (i === o.length - 1 ? ' disabled' : '') + '>▼</button><label class="org-sw"><input type="checkbox" data-hlon="' + k + '"' + (hid.has(k) ? '' : ' checked') + '><span></span></label></span>') + '</li>'; }).join('') + '</ol>'
      + '<p class="hl-nt">بخشی که برای شما دادهٔ مرتبط ندارد (مثلاً پنل پیمانکار برای تیم اصلی) حتی روشن هم دیده نمی‌شود.</p></div>';
    const m = fxModal('hlEdM', PM ? 'ویرایش الگوی «' + PM.t + '»' : 'چیدمان خانه', 'بخش‌ها را بکشید یا با فلش جابه‌جا کنید؛ کلید = نمایش', paint() + '<div class="mod-f"><button type="button" class="mini" data-hlreset="1">' + (PM ? 'الگوی پیش‌فرض سامانه' : 'بازگشت به الگو') + '</button><button type="button" class="mini go" data-hlsave="1">' + (PM ? 'ذخیرهٔ الگو برای پروژه' : 'ذخیره') + '</button></div>', false), B = m.querySelector('.fx-bd');
    const re = () => { const L = B.querySelector('.hl-ed'); if(L) L.outerHTML = paint(); if(PM) return; hlSet({p: v.p, o, h: Array.from(hid)}); hlRerender(); };
    B.addEventListener('click', e => { const t = e.target;
      const pr = t.closest('[data-hlpre]'); if(pr){ const P = hlPs().find(x => x.k === pr.dataset.hlpre); v.p = P.k; o = hlFull(P.o.slice()); hid = new Set(P.h); re(); return; }
      const up = t.closest('[data-hlup]'), dn = t.closest('[data-hldn]'); if(up || dn){ const k = (up || dn).dataset[up ? 'hlup' : 'hldn'], i = o.indexOf(k), j = up ? i - 1 : i + 1; if(j < 1 || j >= o.length) return; o.splice(i, 1); o.splice(j, 0, k); re(); return; }
      if(t.closest('[data-hlreset]')){ const P = (PM ? HL_P0 : hlPs()).find(x => x.k === v.p) || hlPs()[0]; o = hlFull(P.o.slice()); hid = new Set(P.h); re(); return; }
      if(PM && t.closest('[data-hlsave]')){ const P0 = HL_P0.find(x => x.k === PM.k), same = JSON.stringify(hlFull(P0.o.slice())) === JSON.stringify(o) && JSON.stringify(P0.h.slice().sort()) === JSON.stringify(Array.from(hid).sort());
        const bt = t.closest('[data-hlsave]'); bt.disabled = true; hlSavePreset(PM.k, same ? null : {o, h: Array.from(hid)}).then(() => { m.remove(); try{ shrToast('الگوی «' + PM.t + '» برای همهٔ اعضای پروژه ذخیره شد'); }catch(er){} window.homeLayPick(false); }).catch(er => { bt.disabled = false; showDialog('err', 'ذخیره نشد', friendlyErr(er)); }); return; }
      if(t.closest('[data-hlsave]')){ hlSet({p: v.p, o, h: Array.from(hid)}); m.remove(); hlRerender(); try{ shrToast('چیدمان خانه ذخیره شد'); }catch(er){} } });
    B.addEventListener('change', e => { const c = e.target.closest('[data-hlon]'); if(!c) return; c.checked ? hid.delete(c.dataset.hlon) : hid.add(c.dataset.hlon); re(); });
    let dragK = ''; B.addEventListener('dragstart', e => { const li = e.target.closest('.hl-it'); if(!li) return; dragK = li.dataset.hlk; li.classList.add('drag'); });
    B.addEventListener('dragover', e => { if(dragK) e.preventDefault(); });
    B.addEventListener('drop', e => { const li = e.target.closest('.hl-it'); if(!li || !dragK || li.dataset.hlk === dragK) return; e.preventDefault(); const to = o.indexOf(li.dataset.hlk); if(to < 1) return; o.splice(o.indexOf(dragK), 1); o.splice(to, 0, dragK); dragK = ''; re(); });
    B.addEventListener('dragend', () => { dragK = ''; }); };
  document.addEventListener('click', e => { if(e.target.closest && e.target.closest('[data-hlcust]')){ e.preventDefault(); window.homeLayPick(false); } });
  /* بار اول ورود به هر پروژه: انتخاب خانه (نه در حالت مشاهده، نه وقتی پنجرهٔ دیگری باز است) */
  setTimeout(function hlFirst(n){ try{ if(window.__realUser || !activeUserName()) return; if(hlGet()) return;
      if(document.querySelector('.modal-bg:not([hidden]), .fx-bg, #pjGate')){ if((n || 0) < 10) setTimeout(() => hlFirst((n || 0) + 1), 4000); return; }
      /* نقش هر نفر معلوم است؛ پرسش اضافه نه: خانه و میز کار همان لحظه از روی نقش چیده می‌شود و از «چیدمان خانه» قابل تغییر است */
      const sg = hlSuggest(); hlApplyPreset(sg); try{ window.wsLayPreset && window.wsLayPreset(sg); }catch(er){} hlRerender();
      try{ const P = hlPs().find(x => x.k === sg) || {}, rr = (window.RX_ROLES || []).find(x => x[0] === (window.rxRole ? window.rxRole() : '')); void P; void rr; /* بی‌پیام: چیدمان پیش‌فرض نقش بی‌صدا اعمال می‌شود؛ «چیدمان خانه» همیشه در دسترس است */ }catch(er){} }catch(e){} }, 9000);
  /* نسخهٔ نسخهٔ کش خانه — کش ساخته‌شده با نسخهٔ قدیمی (نمودارهای قبلی، ترتیب پیش‌فرض) دیگر نشان داده نمی‌شود.
     کش حالا صفحهٔ «پس از چیدمان کاربر» را نگه می‌دارد، نه HTML خام پیش‌فرض. با هر تغییر ظاهر خانه این عدد بالا می‌رود. */
  const HOME_CV = 742;
  function homeRender(){
    const box = document.getElementById('homeView');
    if(!box) return;
    const me = activeUserName();
    if(!me){ box.innerHTML = ''; homeWho = ''; return; }
    /* موج بعدی داده وسط حرکت ورود نرسد: صبر تا حرکت تمام شود (وگرنه کاشی‌ها نیمه‌راه می‌پرند و صفحه چشمک می‌زند) */
    if(homeWho === me && box.classList.contains('hm-in') && !box.classList.contains('hm-still') && Date.now() - (box.__inAt || 0) < 1400 && !document.documentElement.classList.contains('pmb-on')){
      clearTimeout(box.__waitT); box.__waitT = setTimeout(() => { try{ homeRender(); }catch(e){} }, 1450 - (Date.now() - box.__inAt)); return;
    }
    const work = homeWork();
    const dF = normDate(dateInput.value) || yesterdayShamsi(), dT = todayShamsi();
    const sT = homeDayStats(homeDays[dT]), sF = homeDayStats(homeDays[dF]);
    const useT = sT && sT.has;
    const day = useT ? sT : sF, dDate = useT ? dT : (homeDays[dF] ? dF : '');
    const adm = homeAdmStats();
    const tk = ((tasksAll || []).length || homeAt) ? homeTaskStats() : null;
    const prc = hmCan('write.prc') ? homePrcStats() : null;
    h3Today.ctx = {tk, day, dDate};
    /* جریمه‌های منتظر تأیید بی‌آنکه بخش کارگری باز شده باشد، همین اول خوانده می‌شوند (و هر دو دقیقه) */
    try{ if(wrkFineApprover() && Date.now() - (homeRender.__wf || 0) > 120000){ homeRender.__wf = Date.now(); wrkLoadPending().then(() => homeSoon()).catch(() => {}); } }catch(e){}
    const G = h3Groups(work, tk); G.work = work;
    tqCtx.G = G; tqCtx.tk = tk; tqCtx.I = null; tqCtx.body = '';
    /* شمار انبار و کیفیت فقط برای کسانی که این کاشی‌ها را دارند، یک بار در پس‌زمینه */
    try{ if(!homeRender.__whq){ homeRender.__whq = 1; const P = [];
      if(window.whVisible && window.whVisible() && !wh.t) P.push(whLoad());
      if(window.qcVisible && window.qcVisible() && !qc.t) P.push(qcLoad());
      try{ if(window.coVisible && window.coVisible() && coCanA() && !co.t) P.push(coLoad()); }catch(e){}
      if(P.length) Promise.all(P).then(() => homeSoon()).catch(() => {}); } }catch(e){}
    /* ترتیب: خوش‌آمد (با پروژه) ← کارتابل من ← کارهای سریع ← وضعیت پروژه ← بقیه */
    let deskHome = false; try{ deskHome = window.matchMedia('(min-width:1180px)').matches; }catch(e){}
    /* چیدمان خانه: هر بخش یک بلوک است؛ ترتیب و نمایش از الگوی انتخابی هر نفر در همین پروژه (homeLayOrder) */
    const sf = f => { try{ return f() || ''; }catch(e){ return ''; } }, LO = window.homeLayOrder ? window.homeLayOrder() : ['hero', 'band', 'rep', 'co', 'org', 'dsk', 'dq', 'dash', 'kart', 'quick', 'prj'];
    window.__hlBandSep = true; h3DeskTop.__band = '';
    tqCtx.on = LO.indexOf('kart') !== -1;
    const BL = {hero: () => deskHome ? h3DeskTop(work, tk, day, dDate, adm, prc) : h5Hero(work, tk, day, dDate, adm), band: () => { if(deskHome) return h3DeskTop.__band ? '<section class="hz hz-solo h3-a">' + h3DeskTop.__band + '</section>' : '';
        /* گوشی: همان کاشی‌ها و نمودارهای دسکتاپ (همان انتخاب «سفارشی‌سازی»)، در یک اسلایدر */
        let pjn = ''; try{ pjn = (pjCur() || {}).name || ''; }catch(e){} let cu = ''; try{ cu = hdbHtml([]) || ''; }catch(e){}
        return '<section class="hz-mb h3-a' + (hzBandOff() ? ' off' : '') + '"><div class="hz-bh"><b>نمای پروژه</b><small>' + esc(pjn) + '</small>' + hzBandBtn() + '</div>' + (function(){ try{ return hzKpis(day, dDate, adm, tk, prc); }catch(e){ console.warn(e); return ''; } })() + cu + '</section>'; }, rep: () => window.repPanelHtml ? window.repPanelHtml() : '', co: () => window.coPanelHtml ? window.coPanelHtml() : '',
      org: () => window.orgHomeHtml ? window.orgHomeHtml() : '', dsk: () => window.dsDeskHtml ? window.dsDeskHtml() : '', dq: () => window.dqStripHtml ? window.dqStripHtml() : '', dash: () => '',
      kart: () => h3KartBox(G), quick: () => deskHome ? h3Quick() : '', prj: () => G.prj};
    /* «چیدمان خانه» فقط آیکون، گوشهٔ کارت بالای خانه (جای «?» نوار بالای بخش‌های دیگر) تا کارت بالا در همهٔ بخش‌ها هم‌تراز باشد؛
       اگر کسی کارت بالا را در چیدمان پنهان کرده، همان دکمهٔ متنی بالای صفحه می‌ماند */
    const HL_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M17.5 14v7M14 17.5h7"/></svg>';
    let body0 = LO.map(k => BL[k] ? sf(BL[k]) : '').join('');
    /* دسکتاپ: «کارهای من» و کارتابل یک کارت «صندوق کار» — وقتی هر دو در چیدمان هستند؛ ستون راست زبانه‌ها، بالای ستون چپ عددها */
    /* «کارهای امروز من» زیر همان قاب هیرو (اگر هر دو در چیدمان هستند)؛ وگرنه کارت تنها می‌ماند */
    if(body0.indexOf('\uE000tqb\uE000') !== -1){ const T0 = /\uE000tqs\uE000[\s\S]*?\uE000tqe\uE000/;
      if(T0.test(body0) && tqCtx.body){ const bdy = tqCtx.body; body0 = body0.replace(T0, '').replace('\uE000tqb\uE000', () => bdy); } else body0 = body0.replace('\uE000tqb\uE000', ''); }
    body0 = body0.replace(/\uE000tq[sbe]\uE000/g, '');
    const HL_RX = /(<div class="hz-hd hz2 h3-a[^"]*">|<section class="(?:hz|h5|tq) h3-a[^"]*"[^>]*>)/;
    const inHero = HL_RX.test(body0);
    if(inHero) body0 = body0.replace(HL_RX, '$1<button type="button" class="hl-cust hl-ic" data-hlcust="1" title="چیدمان خانه" aria-label="چیدمان خانه">' + HL_IC + '</button>');
    const h = '<div class="h3' + (deskHome ? ' hdx' : ' h5m') + '">' + (inHero ? '' : '<div class="hl-top"><button type="button" class="hl-cust" data-hlcust="1">' + HL_IC + 'چیدمان خانه</button></div>') + body0 + '</div>';
    const first = homeWho !== me;
    homeWho = me;
    if(box.__h === h) return;
    box.__h = h;
    const y = window.scrollY;
    box.innerHTML = h;
    /* چیدمان خود کاربر (ترتیب، اندازه، کاشی‌های ادغام‌شده) همان لحظه، نه ۶۰ms بعد — پیش‌تر اول ترتیب پیش‌فرض دیده می‌شد */
    try{ window.hmDashEnh && window.hmDashEnh(); }catch(e){}
    requestAnimationFrame(() => { try{ h3SegInk(); }catch(e){} });
    /* حرکت ورود فقط بار اول؛ رسیدن داده‌های بعدی (چند موج پشت هم)
       صفحه را بی‌حرکت به‌روز می‌کند — پیش‌تر هر بار همهٔ کاشی‌ها از نو
       بالا می‌آمدند و صفحهٔ اول چند بار پشت هم چشمک می‌زد. */
    /* اسکلتِ پیش از رسیدن داده بی‌حرکت؛ حرکت ورود فقط با اولین محتوای واقعی */
    const hasData = !!(homeAt || (tasksAll || []).length || (adminAll || []).length);
    /* تا دادهٔ تازه برسد، آخرین صفحهٔ خانهٔ همین کاربر بی‌درنگ نشان داده می‌شود */
    if(first && !hasData){ homeWho = ''; box.__skel = true; box.classList.add('hm-still');
      try{ const c = JSON.parse(localStorage.getItem('siteLogM.homeCache.v1') || 'null'); if(c && c.v === HOME_CV && c.u === nameKey(me) && c.h && (c.pj || 'p1') === (localStorage.getItem('siteLogM.project.v1') || 'p1')){ box.innerHTML = c.h; box.__h = ''; try{ window.hmDashEnh && window.hmDashEnh(); }catch(e){} } }catch(e){} return; }
    if(hasData){ clearTimeout(homeRender.__cs); homeRender.__cs = setTimeout(() => { try{ const hh = box.innerHTML; if(hh.length < 400000) localStorage.setItem('siteLogM.homeCache.v1', JSON.stringify({v: HOME_CV, u: nameKey(me), pj: localStorage.getItem('siteLogM.project.v1') || 'p1', h: hh, at: Date.now()})); }catch(e){} }, 1500); }
    /* خانهٔ نگه‌داشته از قبل دیده شده: نه محو و ظاهر شدن دوباره، نه شمارش اعداد از صفر (عددها همان‌جا عوض می‌شوند) */
    if(first && box.__skel){ box.__skel = false; box.classList.add('hm-still'); window.__h3CntDone = 1; return; }
    if(first){ box.classList.remove('hm-in', 'hm-still'); void box.offsetWidth; box.classList.add('hm-in'); box.__inAt = Date.now(); h3Count(box);
      clearTimeout(box.__stillT); box.__stillT = setTimeout(() => box.classList.add('hm-still'), 1400); }
    else box.classList.add('hm-still');
    if(!first && Math.abs(window.scrollY - y) > 2) window.scrollTo({top: y});
  }
  window.homeRender = homeRender;

  /* چیدمان آجری برای همهٔ .ws-bento روی دسکتاپ/تبلت (نه گوشی) */
  (function(){
    const MQ = matchMedia('(min-width:641px)'), GAP = 16, ROW = 6;
        const ro = 'ResizeObserver' in window ? new ResizeObserver(es => { const S = new Set(); es.forEach(e => { const b = e.target.classList.contains('ws-bento') ? e.target : e.target.parentElement; if(b) S.add(b); }); S.forEach(b => sched(b)); }) : null;
    const pend = new Set(); let raf = 0;
    const sched = b => { pend.add(b); if(!raf) raf = requestAnimationFrame(() => { raf = 0; const L = Array.from(pend); pend.clear(); L.forEach(lay); }); };
    function lay(b){
      if(!b.isConnected) return;
      /* پنهان (صفحهٔ دیگر): پهنا صفر است و چیدمان یک‌ستونی غلط می‌ساخت؛ چیدمان قبلی می‌ماند تا با پیدا شدن، ResizeObserver درستش کند */
      if(!b.getClientRects().length || !b.clientWidth) return;
      const K = Array.from(b.children).filter(k => k.offsetParent !== null || getComputedStyle(k).display !== 'none');
      if(!MQ.matches || K.length < 2){ b.classList.remove('msn'); K.forEach(k => { k.style.gridRow = ''; k.style.gridColumn = ''; }); return; }
      const w = b.clientWidth || b.getBoundingClientRect().width;
      const cMax = Math.max(1, Math.min(K.length, w >= 980 ? 3 : w >= 560 ? 2 : 1));
      /* ارتفاع هر کارت (در ستون پهن‌تر کمی کوتاه‌تر می‌شود، ولی نسبت‌ها کافی است) */
      const SP = K.map(k => { if(ro && !k.__msn){ k.__msn = 1; ro.observe(k); } return Math.max(1, Math.ceil((k.getBoundingClientRect().height + GAP) / ROW)); });
      /* هر کارت در کوتاه‌ترین ستون؛ شمار ستونی که کمترین جای خالی می‌گذارد (با ترجیح ستون بیشتر وقتی تفاوت کم است) */
      const place = (c, lpt) => {
        /* lpt: ستون هر کارت با چینش بزرگ‌ترها اول تعیین می‌شود (تعادل بهتر)، ولی داخل هر ستون ترتیب اصلی می‌ماند */
        const col = new Array(SP.length); { const H = new Array(c).fill(0); const ord = SP.map((sp, i) => i); if(lpt) ord.sort((a, b2) => SP[b2] - SP[a]);
          ord.forEach(i => { let j = 0; for(let q = 1; q < c; q++) if(H[q] < H[j]) j = q; col[i] = j; H[j] += SP[i]; }); }
        const H = new Array(c).fill(0), P = SP.map((sp, i) => { const j = col[i], at = H[j]; H[j] += sp; return [j, at]; }); return {P, max: Math.max(...H)}; };
      const tot = SP.reduce((a, x) => a + x, 0); let best = null;
      /* ترتیب همیشه حفظ می‌شود (ستاره‌دار اول و بالای ستون اول؛ ردیف اول به ترتیب)؛ تعادل فقط با انتخاب شمار ستون */
      for(let c = cMax; c >= Math.min(2, cMax); c--){ const r = place(c, false); r.c = c; r.waste = (c * r.max - tot) / tot; if(!best || r.waste < best.waste - .18) best = r; }
      b.style.setProperty('--mc', best.c); b.classList.add('msn');
      K.forEach((k, i) => { const [j, at] = best.P[i]; const gc = String(j + 1), gr = (at + 1) + ' / span ' + SP[i];
        if(k.style.gridColumn !== gc) k.style.gridColumn = gc; if(k.style.gridRow !== gr) k.style.gridRow = gr; });
    }
    /* switchTab همان لحظهٔ پیدا شدن صفحه (پیش از نقاشی) چیدمان را درست می‌کند تا یک فریم با چیدمان غلط دیده نشود (پرش دسکتاپ) */
    window.bentoNow = root => { try{ (root || document).querySelectorAll('.ws-bento').forEach(b => { pend.delete(b); lay(b); }); }catch(e){} };
    function scan(){ document.querySelectorAll('.ws-bento').forEach(b => { if(!b.__msn){ b.__msn = 1; if(ro) ro.observe(b); } sched(b); }); }
    /* ساخت دوبارهٔ یک بنتو (مثلاً به‌روز شدن شمارها) همان لحظه، پیش از نقاشی، چیده می‌شود */
    let mt = 0; new MutationObserver(ms => { const B = new Set();
      ms.forEach(m => { const t = m.target; if(t.nodeType !== 1) return; const b = t.closest ? t.closest('.ws-bento') : null; if(b) B.add(b); m.addedNodes.forEach(n => { if(n.nodeType === 1){ if(n.classList.contains('ws-bento')) B.add(n); else if(n.firstElementChild) n.querySelectorAll('.ws-bento').forEach(x => B.add(x)); } }); });
      B.forEach(b => { if(!b.__msn){ b.__msn = 1; if(ro) ro.observe(b); } pend.delete(b); lay(b); });
      if(mt) return; mt = requestAnimationFrame(() => { mt = 0; scan(); }); }).observe(document.body, {childList: true, subtree: true});
    (MQ.addEventListener ? MQ.addEventListener('change', scan) : MQ.addListener(scan));
    window.addEventListener('resize', () => document.querySelectorAll('.ws-bento').forEach(sched));
    scan();
  })();

  /* انتخاب زبانه‌های دیدنی کنار «کارهای امروز من» */
  document.getElementById('homeView').addEventListener('change', e => { const c = e.target.closest && e.target.closest('[data-tqtab]'); if(!c) return;
    const H = tqTabOff(), k = c.dataset.tqtab; if(c.checked) H.delete(k); else H.add(k);
    try{ localStorage.setItem(TQ_TB_K(), JSON.stringify(Array.from(H))); }catch(er){}
    if(H.has(tqSt.tab)) tqSt.tab = 'kb';
    tqRepaint(); });
  /* ---- کلیک‌ها ---- */
  document.getElementById('homeView').addEventListener('click', e => {
    const back = () => { try{ pushNavBack('خانه', () => switchTab('home')); }catch(err){} };
    if(e.target.closest('.ava.person, [data-person]') && !e.target.closest('.hm-row, .hd-p')) return;
    const tg = e.target.closest('[data-tqgo]');
    if(tg){ e.preventDefault(); e.stopPropagation(); const f = tqGo[+tg.dataset.tqgo]; try{ if(f) f(); }catch(err){ console.warn(err); } return; }
    const tq = e.target.closest('[data-tqt],[data-tqmore],[data-tqcat],[data-tqcfg],[data-tqall]');
    if(tq){ e.preventDefault(); e.stopPropagation(); tqClick(tq); return; }
    if(e.target.closest('.tq-lp')) return;
    if(tqSt.cfg){ tqSt.cfg = false; tqRepaint(); }
    const w = e.target.closest('[data-hmw],[data-hmm]');
    if(w){
      e.preventDefault(); e.stopPropagation();
      const x = w.dataset.hmm != null ? homeMineList[+w.dataset.hmm] : homeWorkList[+w.dataset.hmw];
      if(!x) return;
      if(x.goto && x.goto.id){ back(); gotoAdminItem(x.goto.kind, x.goto.id, x.goto.who); return; }
      if(x.cat === 'missing' && x.forMe && tabOk('write')){ homeWrite('crew'); return; }
      openDeck(); return;
    }
    const dd = e.target.closest('[data-hmday]');
    if(dd){ e.stopPropagation(); homeOpenDay(dd.dataset.hmday || ''); return; }
    const cat = e.target.closest('[data-hmcat]');
    if(cat){ homeToCat(cat.dataset.hmcat); return; }
    const pr = e.target.closest('[data-hmprc]');
    if(pr){ try{ prcState.q = pr.dataset.hmprc; prcState.f = 'all'; }catch(err){} homeWrite('prc', 'list'); return; }
    const hp = e.target.closest('.hd-p');
    if(hp){ e.stopPropagation(); return; }
    const v = e.target.closest('[data-hmv]');
    if(v){ const [k, r] = v.dataset.hmv.split('|'); homeOpenView(k, r); return; }
    const wc = e.target.closest('[data-h3wc]');
    if(wc){ e.stopPropagation(); homeWkCat = wc.dataset.h3wc; homeWkPick = true; try{ homeRender(); }catch(err){} return; }
    const kt = e.target.closest('[data-h3k],[data-h3rep],[data-h3msg],[data-h3ab],[data-h3leave],[data-h3act]');
    if(kt){ e.stopPropagation(); h3Dispatch(kt); return; }
    const qt = e.target.closest('[data-h3qt]');
    if(qt){ e.stopPropagation(); const sec0 = qt.closest('.h3-q'); const on = !sec0.classList.contains('open'); sec0.classList.toggle('open', on); qt.setAttribute('aria-expanded', on);
      try{ localStorage.setItem('siteLogM.hq.open', on ? '1' : '0'); }catch(err){} const box = document.getElementById('homeView'); if(box) box.__h = ''; return; }
    const hmo = e.target.closest('[data-h3more]'); if(hmo){ const L = hmo.parentElement; const on = L.classList.toggle('all'); try{ const S = window.__h3more || (window.__h3more = new Set()); on ? S.add(L.dataset.h3mk) : S.delete(L.dataset.h3mk); }catch(err){} const n = L.querySelectorAll(':scope > .h3-c.x').length; hmo.querySelector('span').textContent = on ? 'بستن' : toFa(n) + ' مورد دیگر'; return; }
    const hpk = e.target.closest('[data-h3help]'); if(hpk){ e.stopPropagation(); helpOpen(hpk.dataset.h3help); return; }
    const hm2 = e.target.closest('[data-h3qmore]'); if(hm2){ e.stopPropagation(); const sec1 = hm2.closest('.h3-q'); const all = !sec1.classList.contains('all'); sec1.classList.toggle('all', all); hm2.firstChild.textContent = all ? 'کارهای اصلی ' : 'همهٔ کارها '; return; }
    if(e.target.closest('.h3-qsrch')){ e.stopPropagation(); return; }
    const hq = e.target.closest('[data-h3q]');
    if(hq){ e.stopPropagation(); const x = homeQuickList[+hq.dataset.h3q]; if(x && x.run){ back(); x.run(); } return; }
    const hg = e.target.closest('[data-h3go]');
    if(hg){ e.stopPropagation(); const [m, sub] = hg.dataset.h3go.split('|'); back();
      if(m === 'prc'){ try{ prcState.q = ''; prcState.f = 'open'; }catch(err){} }
      homeWrite(m, sub); return; }
    const ks = e.target.closest('[data-h3s]');
    if(ks){ e.stopPropagation(); h3Dispatch(ks); return; }
    const a = e.target.closest('[data-hm]');
    if(!a) return;
    h3Dispatch(a);
  });
  /* اجرای یک مورد خانه از روی ویژگی‌هایش؛ میز کار هم همین را برای ابزارها صدا می‌زند */
  function h3Dispatch(a){
    if(a.dataset.h3k){ h3Kart(a.dataset.h3k); return; }
    if(a.dataset.h3rep){ homeOpenView(a.dataset.h3rep); return; }
    if(a.dataset.h3ab){ try{ abState.type = a.dataset.h3ab; abState.done = null; }catch(err){} h3Kart('gen'); return; }
    if(a.dataset.h3act){ let L = []; try{ L = homeAddList(); }catch(err){} const x = L.find(y => y.k === a.dataset.h3act); if(x && x.run){ x.run(); } return; }
    if(a.dataset.h3leave){ try{ lvState.view = 'mine'; }catch(err){} h3Open('kart', 'leave', 'مرخصی'); return; }
    if(a.dataset.h3msg != null){ try{ openMessages(a.dataset.h3msg || ''); }catch(err){} return; }
    if(a.dataset.h3s){ const [k0, t0] = a.dataset.h3s.split('|'); h3Open('settings', k0, t0); return; }
    const k = a.dataset.hm; if(!k) return;
    if(k === 'wsTools'){ switchTab('tasks'); try{ window.wsCat('fol'); window.wsSet(''); }catch(err){} return; }
    if(k === 'deck') openDeck();
    else if(k === 'kart'){ switchTab('home'); try{ window.scrollTo({top:0, behavior:'smooth'}); }catch(err){} }
    else if(k === 'tasks') switchTab('tasks');
    else if(k === 'cal'){ switchTab('tasks'); setTimeout(() => { const b = document.querySelector('#tkTiles [data-tkw="cal"]'); if(b) b.click(); }, 260); }
    else if(k === 'admin') switchTab('admin');
    else if(k === 'msg'){ const b = document.getElementById('msgBtn'); if(b) b.click(); }
    else if(k === 'show'){ try{ openReportShow(); }catch(err){} }
    else if(k === 'crew' || k === 'wrk') homeWrite(k);
    else if(k === 'prcList'){ try{ prcState.q = ''; prcState.f = 'open'; }catch(err){} homeWrite('prc', 'list'); }
  }
  window.h3Dispatch = h3Dispatch;
  /* «مرکز پرونده‌ها و اطلاعات» بخش جدای ستون کناری دسکتاپ (روی گوشی از میز کار) */
  (function(){
    const f = document.getElementById('tabFiles'); if(!f) return;
    f.setAttribute('aria-selected', 'false');
    f.addEventListener('click', () => { try{ switchTab('tasks'); window.wsSet('ctr'); }catch(e){} });
    window.filesSync = () => {
      const bar = document.getElementById('tabBar'), tt = document.getElementById('tabTasks'); if(!bar || !tt) return;
      let w = ''; try{ w = window.wsCur ? window.wsCur() : ''; }catch(e){}
      const on = bar.dataset.cur === 'tasks' && w === 'ctr';
      if(f.getAttribute('aria-selected') !== String(on)) f.setAttribute('aria-selected', String(on));
      if(bar.dataset.cur === 'tasks') tt.setAttribute('aria-selected', String(!on));
      let ok = false; try{ ok = wsOk(wsMod('ctr')); }catch(e){} f.hidden = !ok;
    };
    setTimeout(window.filesSync, 1200); setTimeout(window.filesSync, 4000);
  })();
