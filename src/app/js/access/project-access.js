  /* ====== دسترسی‌های پروژه: همهٔ لایه‌ها در یک صفحه ======
     ترتیب واقعی موتور: سمت → نوع دسترسی → تیم بیرونی (بیرون تیم) → فضای تیم (داخل تیم). هر لایه همان ویرایشگر قبلی‌اش را باز می‌کند؛
     این صفحه فقط وضعیت زنده و مسیر را یک‌جا نشان می‌دهد تا چیزی تکراری یا جدا نماند. */
  const AXH_TI = {
    pm: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z"/></svg>',
    cons: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
    emp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>',
    ctr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 18h20M4 18V11a8 8 0 0116 0v7"/><path d="M12 3v4"/></svg>',
    own: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21V9l9-6 9 6v12"/><path d="M9 21v-7h6v7"/></svg>'};
  window.accHubHtml = function(){
    const A = (function(){ try{ return listNames(); }catch(e){ return []; } })().filter(n => { try{ return !isRootName(n); }catch(e){ return true; } });
    const cnt = {}; A.forEach(n => { const k = (window.accOf ? window.accOf(n) : {k: 'none'}).k; cnt[k] = (cnt[k] || 0) + 1; });
    const T = {}; CO_TYPES.forEach(([t]) => { T[t] = {n: 0, m: 0}; }); extParty.forEach((p, u) => { const t = coTypeOf(p); if(!T[t]) return; T[t].n++; if(coMgr.has(u)) T[t].m++; });
    /* «سفارشی» یعنی همین پروژه تنظیم خودش را دارد (نه پیش‌فرض سامانه) */
    const rule = k => { try{ const v = (window.__pmRules || {})[k]; return v != null && v !== ''; }catch(e){ return false; } };
    let pos = 0; try{ pos = ogPositions().filter(x => !x.off).length; }catch(e){}
    const nExt = Object.keys(T).reduce((a, t) => a + T[t].n, 0);
    
    
    const btn = (attr, t, go) => '<button type="button" class="axh-b' + (go ? ' go' : '') + '" ' + attr + '>' + t + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 6l-6 6 6 6"/></svg></button>';
    
    const NM = window.listNamesAll ? window.listNamesAll() : A, nmOf = u => NM.find(a => nameKey(a) === u) || u;
    const TM = {}; CO_TYPES.forEach(([t]) => { TM[t] = new Map(); }); extParty.forEach((co, u) => { const t = coTypeOf(co); if(!TM[t]) return; if(!TM[t].has(co)) TM[t].set(co, []); TM[t].get(co).push(nmOf(u)); });
    const mainL = A.filter(n => !extParty.has(nameKey(n))), mc = {}; mainL.forEach(n => { const k = (window.accOf ? window.accOf(n) : {k: 'pm'}).k; mc[k] = (mc[k] || 0) + 1; });
    const ava = L => '<span class="axh-av">' + L.slice(0, 5).map(n => avatarHtml(n, 'xs', true)).join('') + (L.length > 5 ? '<em>+' + toFa(L.length - 5) + '</em>' : '') + '</span>';
    const XD = {}; (window.ACC_X || []).forEach(x => { XD[x[0]] = x; });
    const teams = '<div class="axh-tm">'
      + '<div class="axh-r axh-main"><span class="axh-gi" aria-hidden="true">' + AXH_TI.pm + '</span><span class="axh-rn"><b>تیم مدیریت پروژه</b><small>' + toFa(mainL.length) + ' نفر، دسترسی از روی سمت، ' + (ACC_GRPS.filter(g => mc[g[0]]).map(g => esc(g[1]) + ' ' + toFa(mc[g[0]])).join('، ') || '—') + '</small></span>' + ava(mainL)
      + '<span class="axh-ra">' + btn('data-axgo="users"', 'سمت و دسترسی', 0) + '</span></div>'
      + CO_TYPES.map(([t, lb]) => { const M = TM[t], np = Array.from(M.values()).reduce((a, L) => a + L.length, 0), cO = rule('coCaps.' + t) || rule('coDraft.' + t), cI = rule('coSpMgr.' + t) || rule('coSpMem.' + t);
          return '<div class="axh-g t-' + t + '"><div class="axh-gh"><span class="axh-gi" aria-hidden="true">' + (AXH_TI[t] || AXH_TI.pm) + '</span><span class="axh-rn"><b>' + esc(lb) + '</b><small>' + (M.size ? toFa(M.size) + ' تیم، ' + toFa(np) + ' نفر' : 'هنوز تیمی وصل نشده') + ' — ' + esc((XD[t] || [])[2] || '') + '</small></span>'
            + '<span class="axh-gr"><button type="button" class="axh-e' + (cO ? ' cu' : '') + '" data-axco="' + t + '" data-axsec="out" title="در فضای پروژه چه ببینند و چه کنند">بیرون تیم، ' + (cO ? 'سفارشی' : 'پیش‌فرض') + '</button>'
            + '<button type="button" class="axh-e' + (cI ? ' cu' : '') + '" data-axco="' + t + '" data-axsec="in" title="سرپرست و اعضا در فضای تیم خودشان">داخل تیم، ' + (cI ? 'سفارشی' : 'پیش‌فرض') + '</button>'
            + '<label class="axh-sw" title="نقشه‌های در حال بررسی تیم‌های دیگر را ببیند"><input type="checkbox" data-codraft="' + t + '"' + (coDraftOk2(t) ? ' checked' : '') + '><span></span></label><u class="axh-swl">نقشهٔ در حال بررسی</u></span></div>'
            + Array.from(M.entries()).sort((x, y) => y[1].length - x[1].length).map(([co, L]) => { const mg = L.filter(n => coMgr.has(nameKey(n)));
                return '<div class="axh-r"><span class="axh-rn"><b>' + esc(co) + '</b><small>' + toFa(L.length) + ' نفر، ' + (mg.length ? 'سرپرست: ' + esc(mg.join('، ')) : '<i>سرپرست تعیین نشده</i>') + '</small></span>' + ava(L)
                  + '<span class="axh-ra"><button type="button" class="axh-e" data-axco="' + t + '" data-axsec="out">اعضا و سرپرست</button>' + (org.list.has(co) ? '<button type="button" class="axh-e cu" data-orgopen="' + esc(co) + '">فضای سازمان</button>' : '<button type="button" class="axh-e" data-orgmake="' + esc(co) + '">ساخت سازمان</button>') + '</span></div>'; }).join('') + '</div>'; }).join('')
      + '</div>';
    /* داشبورد دسترسی — آمار، چهار ابزار، تیم‌ها با رنگ نوعشان */
    let nPerm = 0, nOv = 0; try{ nPerm = PERM_CAPS.length; }catch(e){} try{ Object.values(permUserMap || {}).forEach(u => { nOv += Object.keys(u || {}).length; }); }catch(e){}
    const nTeams = Object.keys(TM).reduce((a, t) => a + TM[t].size, 0);
    const kp = (v, t, ic) => '<div class="axk"><span class="axk-i" aria-hidden="true">' + ic + '</span><span><b>' + toFa(v) + '</b><small>' + t + '</small></span></div>';
    const SV = d => svgIc(d, '1.9');
    const tool = (attr, c, ic, t, d, st) => '<button type="button" class="axt" style="--tc:' + c + '" ' + attr + '><span class="axt-i" aria-hidden="true">' + SV(ic) + '</span>'
      + '<span class="axt-x"><b>' + t + '</b><small>' + d + '</small>' + (st ? '<em>' + st + '</em>' : '') + '</span><i class="axt-go" aria-hidden="true">' + SV('<path d="M14.5 6l-6 6 6 6"/>') + '</i></button>';
    return '<div class="ac-h"><h2>دسترسی‌های پروژه</h2><small>' + esc((pjCur() || {}).name || '') + ' — فقط همین پروژه؛ روی پروژه‌های دیگر اثری ندارد</small></div>'
      + '<div class="axh2">'
      + '<div class="axks">'
      +   kp(pos, 'سمت تعریف‌شده', SV('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M8 9h8M8 13h5"/>'))
      +   kp(mainL.length, 'نفر در تیم اصلی', SV('<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0111 0M16 11a2.6 2.6 0 100-5.2M20.5 19a4.5 4.5 0 00-3.5-4.4"/>'))
      +   kp(nTeams, 'تیم بیرونی · ' + toFa(nExt) + ' نفر', SV('<path d="M3 21V8l9-5 9 5v13"/><path d="M9 21v-6h6v6"/>'))
      +   kp(nPerm, 'اجازهٔ قابل تنظیم', SV('<path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>'))
      +   kp(nOv, 'استثنای فردی', SV('<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0114 0"/><path d="M18 4l2 2M20 4l-2 2"/>'))
      + '</div>'
      + '<div class="axts">'
      +   tool('data-axgo="perm"', '#2f6f8f', '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 17.5l2 2 4-4"/>', 'ماتریس اجازه‌ها', 'هر سمت چه بخش‌ها و کارهایی دارد؛ فهرست سمت‌ها در چارت، فرم‌ها و این‌جا یکی است', toFa(pos) + ' سمت')
      +   tool('data-axgo="users"', '#6d5bb5', '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0111 0"/><path d="M16 8h5M18.5 5.5v5"/>', 'سمت و دسترسی افراد', 'سمت، تیم و نوع دسترسی هر نفر؛ دعوت و افزودن عضو', toFa(A.length) + ' نفر')
      +   tool('data-acrun="feat"', '#2f8a5a', '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>', 'قابلیت‌های هر نفر', 'جدا از سمت، یک بخش (مثل انبار یا HSE) یا یک کار را به یک نفر بدهید یا از او بگیرید', nOv ? toFa(nOv) + ' استثنا' : '')
      +   tool('data-acrun="va"', '#b0631c', '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', 'آزمون دسترسی', 'سایت را دقیقاً با چشم یک نفر ببینید؛ چیزی ثبت نمی‌شود', '')
      + '</div>'
      + '<div class="axh-sh"><b>تیم‌ها و الگوی دسترسی</b><small>تیم اصلی از روی سمت؛ هر نوع تیم بیرونی الگوی «بیرون تیم» (در فضای پروژه) و «داخل تیم» (فضای خود تیم) دارد</small>'
      +   '<button type="button" class="axh-b" data-axgo="users">افزودن عضو<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 6l-6 6 6 6"/></svg></button></div>'
      + '<div class="axh-tw">' + teams + '</div>'
      + '</div>';
  };
  /* بعد از بستن ویرایشگرها، صفحهٔ دسترسی‌ها تازه شود */
  document.addEventListener('click', e => { if(!document.querySelector('#acM .axh2')) return; const x = e.target.closest && e.target.closest('.fx-bg [data-fxclose], .fx-bg .fx-x, .fx-bg [data-close], .modal-bg .ico-btn, [data-corsave], [data-cordef], [data-dqdo]'); if(!x) return;
    setTimeout(() => { const b = document.querySelector('#acM .ac-body'); if(b && b.querySelector('.axh2')) try{ b.innerHTML = window.accHubHtml(); }catch(er){} }, 900); }, true);
  document.addEventListener('change', e => { if(e.target.closest && e.target.closest('[data-cormgr]')) setTimeout(() => { const b = document.querySelector('#acM .ac-body'); if(b && b.querySelector('.axh2')) try{ b.innerHTML = window.accHubHtml(); }catch(er){} }, 900); });
  /* تیم‌های بیرونی پروژه (طراح، مشاور، پیمانکار، کارفرما، مالک) برای انتخاب در فرم‌ها */
  window.coParties = () => { const S = new Map(); try{ (window.pjPartyPeople ? pjPartyPeople() : []).forEach(o => { if(o && o.n) S.set(coNk(o.n), o.n); }); }catch(e){}
    try{ ctrContacts.forEach(c => { if(c && c.name && ['cons', 'emp', 'own', 'ctr'].indexOf(c.t) !== -1) S.set(coNk(c.name), c.name); }); }catch(e){}
    return Array.from(S.values()).sort((a, b) => a.localeCompare(b, 'fa')); };
  /* بستهٔ دادهٔ سرور برای کاربر تیمی: فقط سهم خودش (اسناد، کارها)؛ گزارش‌های روزانهٔ کارگاه به او نمی‌رسد */
  window.coScopeBundle = b => {
    const co = coScopeMe(); if(!co || !b || b.__co === co) return b;
    try{ const A = b.admin || {}; [['statements', 'statement'], ['contracts', 'contract'], ['minutes', 'minute'], ['letters', 'letter'], ['designs', 'design']].forEach(([k, kind]) => { if(Array.isArray(A[k])) A[k] = A[k].filter(r => coRowOk(kind, r, co)); }); }catch(e){}
    try{ let me = activeUserName(); if(Array.isArray(b.tasks)) b.tasks = b.tasks.filter(t => coRowOk('task', t, co)); void me; }catch(e){}
    try{ if(b.day){ b.day = Object.assign({}, b.day, {rows: [], issues: [], machines: []}); } }catch(e){}
    /* فضای تیم: اسناد پروژه این‌جا نیست (در فضای پروژه است) */
    try{ if(window.coSpaceCur && window.coSpaceCur() && b.admin){ const A = b.admin; Object.keys(A).forEach(k => { if(Array.isArray(A[k])) A[k] = []; }); } }catch(e){}
    try{ Object.defineProperty(b, '__co', {value: co, configurable: true, writable: true}); }catch(e){}
    return b; };
