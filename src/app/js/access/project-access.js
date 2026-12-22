  /* ====== تیم‌های بیرونی در صفحهٔ «دسترسی‌ها» ======
     هر نوع تیم الگوی «بیرون تیم» (در فضای پروژه) و «داخل تیم» (فضای خود تیم) دارد. */
  const AXH_TI = {
    pm: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z"/></svg>',
    cons: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
    emp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>',
    ctr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 18h20M4 18V11a8 8 0 0116 0v7"/><path d="M12 3v4"/></svg>',
    own: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21V9l9-6 9 6v12"/><path d="M9 21v-7h6v7"/></svg>'};
  window.accTeamsHtml = function(){
    const A = (function(){ try{ return listNames(); }catch(e){ return []; } })().filter(n => { try{ return !isRootName(n); }catch(e){ return true; } });
    /* «سفارشی» یعنی همین پروژه تنظیم خودش را دارد (نه پیش‌فرض سامانه) */
    const rule = k => { try{ const v = (window.__pmRules || {})[k]; return v != null && v !== ''; }catch(e){ return false; } };
    const NM = window.listNamesAll ? window.listNamesAll() : A, nmOf = u => NM.find(a => nameKey(a) === u) || u;
    const TM = {}; CO_TYPES.forEach(([t]) => { TM[t] = new Map(); }); extParty.forEach((co, u) => { const t = coTypeOf(co); if(!TM[t]) return; if(!TM[t].has(co)) TM[t].set(co, []); TM[t].get(co).push(nmOf(u)); });
    const ava = L => '<span class="axh-av">' + L.slice(0, 5).map(n => avatarHtml(n, 'xs', true)).join('') + (L.length > 5 ? '<em>+' + toFa(L.length - 5) + '</em>' : '') + '</span>';
    const XD = {}; (window.ACC_X || []).forEach(x => { XD[x[0]] = x; });
    const teams = '<div class="axh-tm">'
      + CO_TYPES.map(([t, lb]) => { const M = TM[t], np = Array.from(M.values()).reduce((a, L) => a + L.length, 0), cO = rule('coCaps.' + t) || rule('coDraft.' + t), cI = rule('coSpMgr.' + t) || rule('coSpMem.' + t);
          return '<div class="axh-g t-' + t + '"><div class="axh-gh"><span class="axh-gi" aria-hidden="true">' + (AXH_TI[t] || AXH_TI.pm) + '</span><span class="axh-rn"><b>' + esc(lb) + '</b><small>' + (M.size ? toFa(M.size) + ' تیم، ' + toFa(np) + ' نفر' : 'هنوز تیمی وصل نشده') + ' — ' + esc((XD[t] || [])[2] || '') + '</small></span>'
            + '<span class="axh-gr"><button type="button" class="axh-e' + (cO ? ' cu' : '') + '" data-axco="' + t + '" data-axsec="out" title="در فضای پروژه چه ببینند و چه کنند">بیرون تیم، ' + (cO ? 'سفارشی' : 'پیش‌فرض') + '</button>'
            + '<button type="button" class="axh-e' + (cI ? ' cu' : '') + '" data-axco="' + t + '" data-axsec="in" title="سرپرست و اعضا در فضای تیم خودشان">داخل تیم، ' + (cI ? 'سفارشی' : 'پیش‌فرض') + '</button>'
            + '<label class="axh-sw" title="نقشه‌های در حال بررسی تیم‌های دیگر را ببیند"><input type="checkbox" data-codraft="' + t + '"' + (coDraftOk2(t) ? ' checked' : '') + '><span></span></label><u class="axh-swl">نقشهٔ در حال بررسی</u></span></div>'
            + Array.from(M.entries()).sort((x, y) => y[1].length - x[1].length).map(([co, L]) => { const mg = L.filter(n => coMgr.has(nameKey(n)));
                return '<div class="axh-r"><span class="axh-rn"><b>' + esc(co) + '</b><small>' + toFa(L.length) + ' نفر، ' + (mg.length ? 'سرپرست: ' + esc(mg.join('، ')) : '<i>سرپرست تعیین نشده</i>') + '</small></span>' + ava(L)
                  + '<span class="axh-ra"><button type="button" class="axh-e" data-axco="' + t + '" data-axsec="out">اعضا و سرپرست</button>' + (org.list.has(co) ? '<button type="button" class="axh-e cu" data-orgopen="' + esc(co) + '">فضای سازمان</button>' : '<button type="button" class="axh-e" data-orgmake="' + esc(co) + '">ساخت سازمان</button>') + '</span></div>'; }).join('') + '</div>'; }).join('')
      + '</div>';
    return '<div class="axh2">' + teams + '</div>';
  };
  /* بعد از بستن ویرایشگرها، صفحهٔ دسترسی‌ها تازه شود */
  document.addEventListener('click', e => { if(!document.querySelector('#acM .axh2')) return; const x = e.target.closest && e.target.closest('.fx-bg [data-fxclose], .fx-bg .fx-x, .fx-bg [data-close], .modal-bg .ico-btn, [data-corsave], [data-cordef], [data-dqdo]'); if(!x) return;
    setTimeout(() => { const b = document.querySelector('#acM .ac-body'); if(b && b.querySelector('.axh2')) try{ axsPaint(); }catch(er){} }, 900); }, true);
  document.addEventListener('change', e => { if(e.target.closest && e.target.closest('[data-cormgr]')) setTimeout(() => { const b = document.querySelector('#acM .ac-body'); if(b && b.querySelector('.axh2')) try{ axsPaint(); }catch(er){} }, 900); });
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
