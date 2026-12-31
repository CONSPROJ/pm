  /* ====== تنظیمات شخصی ======
     یک صفحه: ستون بخش‌ها (نام، وضعیت فعلی) و محتوای بخش انتخاب‌شده؛ روی گوشی فهرست بخش‌ها و بعد صفحهٔ همان بخش.
     ترجیح‌ها (upref) روی همین دستگاه می‌مانند. هر بخش یک ردیف در STG است: [کلید، نشان، رنگ نشان، نام، خلاصهٔ وضعیت فعلی، محتوا]. */
  const stgSeg = (key, cur, L) => '<span class="stg-sg" role="radiogroup">' + L.map(([v, t]) => { const on = String(cur) === String(v); return '<button type="button" role="radio" aria-checked="' + on + '" class="' + (on ? 'on' : '') + '" data-stp="' + key + '|' + v + '">' + t + '</button>'; }).join('') + '</span>';
  const stgTog = (key, on, dis) => '<button type="button" class="stg-tg' + (on ? ' on' : '') + '" role="switch" aria-checked="' + !!on + '" data-stt="' + key + '"' + (dis ? ' disabled' : '') + '><i></i></button>';
  const stgRow = (t, d, ctl, cls) => '<div class="stg-r' + (cls ? ' ' + cls : '') + '"><span><b>' + t + '</b>' + (d ? '<small>' + d + '</small>' : '') + '</span>' + (ctl || '') + '</div>';
  const stgGo = (k, t, d, v, cls) => '<button type="button" class="stg-r' + (cls ? ' ' + cls : '') + '" data-stg="' + k + '"><span><b>' + t + '</b>' + (d ? '<small>' + d + '</small>' : '') + '</span><em>' + (v ? '<u>' + v + '</u>' : '') + icon('caret-left') + '</em></button>';
  const stgCard = (h, t) => h ? '<div class="stg-c">' + (t ? '<h4>' + t + '</h4>' : '') + h + '</div>' : '';
  const stgPick = (t, d, h, v) => '<div class="stg-p"><header><b>' + t + '</b><small>' + (v || d || '') + '</small></header>' + h + '</div>';
  const STG_TH = [['auto', 'خودکار'], ['light', 'روز'], ['dark', 'شب']], STG_Z = [['s', 'ریز'], ['m', 'معمولی'], ['l', 'درشت'], ['xl', 'خیلی درشت']], STG_H = [['home', 'خانه'], ['tasks', 'میز کار'], ['admin', 'اسناد'], ['view', 'گزارش‌ها']];
  const stgTheme = () => { try{ return localStorage.getItem('siteLogM.theme.v1') || 'auto'; }catch(e){ return 'auto'; } }, stgT = (L, v) => (L.find(x => x[0] === v) || L[0])[1], stgPal = () => '<bdi dir="ltr" data-palnm="1">' + esc((window.PAL_NAMES || {})[window.palEff()] || 'Classic') + '</bdi>';
  const stgBld = () => { const b = String((document.querySelector('meta[name="pm-build"]') || {}).content || ''); if(b.length < 12) return ''; const d = new Date(Date.UTC(+b.slice(0, 4), +b.slice(4, 6) - 1, +b.slice(6, 8), +b.slice(8, 10), +b.slice(10, 12))); return faDate(d) + '، ساعت ' + toFa(String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')); };
  const stgNoti = () => 'Notification' in window ? Notification.permission : 'none', stgAdm = () => { try{ return isAdminUser(); }catch(e){ return false; } };
  const stgThumb = k => '<i class="stg-th ' + k + '"><i></i><i></i><i></i><i></i></i>';
  const STG = [
    ['me', 'user', 'blue', 'پروفایل', () => 'نام، عکس و شمارهٔ تماس', () => { const n = activeUserName(), o = sphOf(n), cv = pfCoverOf(n); let f = null, b = null, side = '', team = 0, org = []; try{ f = window.onbPrfOf(n); }catch(e){} try{ b = ogBoss(n); team = ogTeam(n).length; }catch(e){} try{ const i = ogPersonInfo(n); side = i && i.side ? OG_SIDE_T(i.side) : ''; }catch(e){}
        try{ org = Array.from(new Set((window.orgAll ? window.orgAll() : []).filter(x => x.m.some(y => nameKey(y.u) === nameKey(n))).map(x => x.n).concat(window.extPartyOf && window.extPartyOf(n) || []))); }catch(e){}
        const sum = f ? [f.disc, f.deg, f.nez && f.nez !== 'ندارد' ? 'نظام مهندسی ' + f.nez : '', f.org, f.exp ? f.exp + ' سال سابقه' : ''].filter(Boolean).join('، ') : '';
        return '<div class="stg-c stg-me"><div class="pf2-cover stg-cv' + (cv ? ' has-img' : '') + '" data-cover-for="' + esc(n) + '"' + pfCoverStyle(cv) + '><span class="pf2-cv-acts">' + (cv ? '<button type="button" class="pf2-cv-b" data-pf-cover-move="' + esc(n) + '">' + icon('arrows-vertical') + '<span>جابه‌جایی</span></button>' : '') + '<button type="button" class="pf2-cv-b" data-pf-cover="' + esc(n) + '">' + icon('camera') + '<span>' + (cv ? 'عوض کردن کاور' : 'افزودن کاور') + '</span></button></span></div>'
          + '<div class="stg-id"><button type="button" class="stg-av" data-stg="ava" aria-label="عوض کردن عکس پروفایل">' + avatarHtml(n, 'lg', true) + '<i>' + icon('camera') + '</i></button><span><b>' + esc(n) + '</b><small>' + esc(roleOf(n) || 'سمت تعیین نشده') + '</small></span></div></div>'
          + stgCard(stgGo('name', 'نام نمایشی', '', esc(n)) + stgGo('tel', 'شمارهٔ تماس من', o && o.ok ? (o.sh ? 'همکاران می‌بینند' : 'فقط مدیر سامانه می‌بیند') : o && o.pend ? '<strong>شمارهٔ پیشنهادی منتظر تأیید شماست</strong>' : 'با اجازهٔ شما در پروندهٔ نیروی انسانی می‌آید', o && o.ok ? '<bdi dir="ltr">' + esc(toFa(o.p)) + '</bdi>' : 'ثبت نشده')
            + stgGo('prf', 'اطلاعات من در این پروژه', sum ? esc(toFa(sum)) : 'رشته، مدرک، پروانه، جایگاه و تیم', sum ? '' : 'تکمیل نشده'))
          + stgCard([['سمت', esc(roleOf(n) || 'تعیین نشده')], ['طرف پروژه', esc(side)], ['زیر نظر', b ? '<bdi' + (b.t === 'p' ? ' data-pfgo="' : ' data-hrprof="') + esc(b.n) + '">' + esc(b.n) + '</bdi>' : ''], ['زیرمجموعه', team ? toFa(team) + ' نفر' : ''], ['سازمان یا تیم', org.map(x => '<bdi' + (window.orgHas && window.orgHas(x) ? ' data-orgopen="' + esc(x) + '"' : '') + '>' + esc(x) + '</bdi>').join('، ')]].filter(x => x[1]).map(x => stgRow(x[0], '', '<em><u>' + x[1] + '</u></em>')).join(''), 'جایگاه در پروژه'); }],
    ['look', 'palette', 'violet', 'ظاهر', () => stgT(STG_TH, stgTheme()) + '، ' + stgPal() + '، ' + stgT(STG_Z, upref('zoom')), () => { const t = stgTheme(), z = upref('zoom'), en = (window.pmLang || 'fa') === 'en';
        return '<div class="stg-c">' + stgPick('پوسته', '', '<div class="stg-ths" role="radiogroup">' + STG_TH.map(([v, x]) => '<button type="button" role="radio" aria-checked="' + (v === t) + '" class="' + (v === t ? 'on' : '') + '" data-stp="theme|' + v + '">' + stgThumb(v) + '<b>' + x + '</b></button>').join('') + '</div>')
          + stgPick('رنگ سایت', '', window.palSwHtml() + '<button type="button" class="stg-lk" data-palopen="1">دیدن همهٔ پالت‌ها با نمونه</button>', stgPal())
          + stgPick('اندازهٔ نوشته‌ها', '', '<div class="stg-z"><small>الف</small><div role="radiogroup">' + STG_Z.map(([v, x]) => '<button type="button" role="radio" aria-checked="' + (v === z) + '" class="' + (v === z ? 'on' : '') + '" data-stp="zoom|' + v + '" aria-label="' + x + '" title="' + x + '"><i></i></button>').join('') + '</div><b>الف</b></div>', '<span data-stgz>' + stgT(STG_Z, z) + '</span>') + '</div>'
          + stgCard(stgRow('زبان / Language', 'با انتخاب، صفحه تازه می‌شود', '<span class="stg-sg" role="radiogroup">' + [['fa', 'فارسی'], ['en', 'English']].map(([v, x]) => '<button type="button" role="radio" aria-checked="' + ((v === 'en') === en) + '" class="' + ((v === 'en') === en ? 'on' : '') + '" data-pmlang="' + v + '">' + x + '</button>').join('') + '</span>')
            + stgRow('نمای میز کار و اسناد', '«پیش‌فرض» همان است که مدیر برای همه گذاشته', stgSeg('layout', upref('layout') || '', [['', 'پیش‌فرض'], ['auto', 'خودکار'], ['list', 'فهرست'], ['tiles', 'کاشی']]), 'w') + stgRow('حرکت و انیمیشن', 'خاموش: صفحه‌ها بی‌حرکت و سریع‌تر عوض می‌شوند', stgTog('motion', upref('motion') !== false)))
          + (stgAdm() ? stgCard(stgRow('پیش‌فرض نما', 'برای کسانی که خودشان انتخاب نکرده‌اند', stgSeg('layoutAll', layDef(), [['auto', 'خودکار'], ['list', 'فهرست'], ['tiles', 'کاشی']]), 'w'), 'برای همهٔ کاربران') : ''); }],
    ['noti', 'bell', 'amber', 'اعلان‌ها', () => upref('sysn') && stgNoti() === 'granted' ? 'روی این دستگاه روشن' : 'روی این دستگاه خاموش', () => { const p = stgNoti(), no = p === 'none' || p === 'denied';
        return stgCard(stgRow('صدای پیام و اعلان تازه', 'یک صدای کوتاه و آرام', stgTog('sound', upref('sound'))) + stgRow('اعلان روی گوشی یا رایانه', p === 'none' ? 'این مرورگر پشتیبانی نمی‌کند' : p === 'denied' ? 'مرورگر اجازه نداده؛ از تنظیمات مرورگر باز کنید' : 'وقتی سامانه باز است ولی در صفحهٔ دیگری هستید', stgTog('sysn', upref('sysn') && p === 'granted', no))
          + stgRow('اعلان وقتی سامانه بسته است', pushHint(), '<span data-push-slot>' + stgTog('push', false, !pushOk()) + '</span>') + ('setAppBadge' in navigator ? stgRow('عدد روی آیکون برنامه', 'شمار خوانده‌نشده‌ها روی آیکون صفحهٔ اصلی', stgTog('badge', upref('badge'))) : '')); }],
    ['go', 'house', 'green', 'شروع کار', () => stgT(STG_H, upref('start')), () => stgCard(stgRow('صفحهٔ آغاز', 'بعد از باز کردن سامانه', stgSeg('start', upref('start'), STG_H), 'w') + stgRow('کارت‌های فعالیت در اولین ورود روز', 'هر روز یک بار، اگر کاری باز باشد', stgTog('deck', upref('deck'))))],
    ['acc', 'shield-check', 'slate', 'حساب و ورود', () => 'دسترسی، راهنما و خروج', () => { let M = []; try{ M = accSecMgrOf(activeUserName()); }catch(e){}
        return stgCard(stgGo('acc', 'دسترسی من', 'در هر بخش چه کاری می‌توانید بکنید؛ درخواست دسترسی') + (M.length ? stgGo('sec', 'تیم بخش‌های من', 'مدیر ' + toFa(M.length) + ' بخش هستید؛ افراد هر سمت را تعیین کنید') : '') + stgGo('tour', 'راهنمای برنامه', 'معرفی بخش‌ها و راهنمای گام‌به‌گام') + (!appInstalled() ? stgGo('inst', 'افزودن به صفحهٔ اصلی', 'سامانه مثل یک برنامه روی گوشی باز می‌شود') : ''))
          + stgCard(stgGo('sw', 'تغییر کاربر', 'ورود با نام دیگری روی همین دستگاه') + stgGo('outall', 'خروج از همهٔ دستگاه‌ها', 'همهٔ نشست‌های دیگر شما بسته می‌شود') + '<button type="button" class="stg-r out" data-stg="out">' + icon('sign-out') + '<b>خروج از حساب</b></button>'); }],
    ['inf', 'info', 'indigo', 'دربارهٔ سامانه', () => { const b = stgBld(); return b ? 'نسخهٔ ' + b.split('،')[0] : 'نسخه و وضعیت سامانه'; }, () => stgCard('<div data-stgh>' + stgRow('در حال بررسی…', '') + '</div>', 'وضعیت سامانه روی این دستگاه')
        + stgCard(stgRow('نسخهٔ فعلی', '', '<em><u>' + (stgBld() || 'نامشخص') + '</u></em>') + stgGo('rel', 'بارگذاری نسخهٔ تازه', 'اگر چیزی درست نمایش داده نمی‌شود') + (stgAdm() ? stgGo('ver', 'نسخه‌های قبلی', window.__pmArch ? 'اکنون نسخهٔ قبلی باز است' : 'برگشت به نسخهٔ قبل، برای خودتان یا همه') : ''))]
  ];
  let stgK = '', stgQ = '';
  const stgM = () => { const m = document.getElementById('stgModal'); return m && !m.hidden ? m : null; }, stgWide = () => window.innerWidth > 900;
  function stgPaint(){
    const m = stgM(); if(!m) return; const k = stgK || (stgWide() ? 'me' : ''), n = activeUserName();
    m.classList.toggle('stg-in', !!stgK && !stgQ); m.querySelector('.fx-hd b').textContent = stgK && !stgWide() && !stgQ ? STG.find(x => x[0] === stgK)[3] : 'تنظیمات';
    uiPaint(m.querySelector('.stg-u'), '<span class="stg-av">' + avatarHtml(n, 'lg', true) + '</span><span><b>' + esc(n) + '</b><small>' + esc(roleOf(n) || 'سمت تعیین نشده') + '</small></span>' + icon('caret-left'));
    uiPaint(m.querySelector('.stg-n'), STG.map((s, i) => '<button type="button" data-stgk="' + s[0] + '" class="' + (s[0] === k ? 'on' : '') + (i === 4 ? ' gp' : '') + '"' + (s[0] === k ? ' aria-current="true"' : '') + '><i class="hc h-' + s[2] + '">' + icon(s[1], '', s[2]) + '</i><span><b>' + s[3] + '</b><small>' + s[4]() + '</small></span>' + icon('caret-left') + '</button>').join(''));
    uiPaint(m.querySelector('.stg-b'), STG.map(s => '<section data-stgs="' + s[0] + '" class="' + (s[0] === k ? 'on' : '') + '"><h3>' + s[3] + '</h3>' + s[5]() + '</section>').join(''));
    stgFind(); try{ pushPaint(); }catch(e){} if(k === 'inf') stgHealth();
  }
  window.stgPaint = stgPaint;
  /* جست‌وجو: از همهٔ بخش‌ها فقط ردیف‌هایی می‌مانند که به نوشته می‌خورند */
  function stgFind(){
    const m = stgM(), q = txNorm(stgQ).trim(); if(!m) return; let any = 0; m.classList.toggle('stg-srch', !!q);
    m.querySelectorAll('[data-stgs]').forEach(s => { const all = q && txNorm(s.querySelector('h3').textContent).includes(q); let n = 0;
      s.querySelectorAll('.stg-r, .stg-p, .stg-me').forEach(r => { const hit = !q || all || txNorm(r.textContent).includes(q); r.classList.toggle('no', !hit); if(hit) n++; });
      s.querySelectorAll('.stg-c').forEach(c => c.classList.toggle('no', !!q && !c.matches('.stg-me') && !c.querySelector('.stg-r:not(.no), .stg-p:not(.no)'))); s.classList.toggle('no', !!q && !n); if(q && n) any++; });
    m.querySelector('.stg-e').hidden = !q || !!any;
  }
  window.stgOpen = k => {
    if(!activeUserName()){ openUserModal(); return; } const o = stgM(); if(o){ stgK = k || ''; stgQ = ''; stgPaint(); return; }
    stgK = k || ''; stgQ = ''; window.fxPageWatch('set');
    const m = fxModal('stgModal', 'تنظیمات', '', '<div class="stg"><aside><button type="button" class="stg-u" data-stgk="me"></button><label class="stg-q">' + icon('magnifying-glass') + '<input type="search" autocomplete="off" placeholder="جست‌وجو در تنظیمات" aria-label="جست‌وجو در تنظیمات"></label><nav class="stg-n" aria-label="بخش‌های تنظیمات"></nav></aside><div class="stg-b"></div><p class="stg-e" hidden>تنظیمی با این نام پیدا نشد. مثلاً «پوسته»، «صدا» یا «خروج» را بنویسید.</p></div>', true);
    pfCoverLoad(activeUserName()); stgPaint();
    m.querySelector('.stg-q input').addEventListener('input', e => { stgQ = e.target.value; const w = m.classList.contains('stg-in'); if(w) m.classList.remove('stg-in'); stgFind(); });
    /* گوشی: «بازگشت» اول از بخش به فهرست برمی‌گردد */
    m.addEventListener('click', e => { if(e.target.closest('[data-fxx]') && stgK && !stgWide() && !stgQ){ e.preventDefault(); e.stopImmediatePropagation(); stgK = ''; stgPaint(); m.querySelector('.modal').scrollTop = 0; return; } }, true);
    m.addEventListener('click', e => { const g = e.target.closest('[data-stgk]'), a = e.target.closest('[data-stg]');
      if(g){ stgK = g.dataset.stgk; stgQ = m.querySelector('.stg-q input').value = ''; stgPaint(); m.querySelector('.modal').scrollTop = 0; moIn(m.querySelector('.stg-b'), 'to'); return; }
      if(a){ e.stopPropagation(); stgDo(a.dataset.stg); return; }
      if(e.target.closest('[data-stp], [data-stt], [data-palq]')) setTimeout(() => { const z = m.querySelector('[data-stgz]'); if(z) z.textContent = stgT(STG_Z, upref('zoom')); m.querySelectorAll('.stg-n [data-stgk]').forEach(b => { b.querySelector('small').innerHTML = STG.find(x => x[0] === b.dataset.stgk)[4](); }); }, 60); });
  };
  async function stgDo(k){
    const me = activeUserName(), shut = f => { const m = stgM(); if(m) m.remove(); setTimeout(() => { try{ f(); }catch(e){} }, 120); };
    if(k === 'ava') pickAvatarFor(me); else if(k === 'tel') sphSheet(me); else if(k === 'prf') window.onbLoad(true).then(() => window.onbOpen()).catch(() => 0);
    else if(k === 'name'){
      if(isAdminName(me)) showDialog('warn', 'نام ادمین سامانه', 'نام حساب ادمین سامانه ثابت است و از اینجا تغییر نمی‌کند.');
      else if(canAny('users.manage')) shut(() => { window.acOpen('ppl'); acUser(me); });
      else showDialog('warn', 'تغییر نام نمایشی', 'نام شما در همهٔ گزارش‌ها و اسناد ثبت است؛ برای تغییر یا اصلاح آن به ادمین سامانه بگویید تا از «حساب کاربران» یک‌جا اصلاحش کند.');
    }
    else if(k === 'acc') window.myAccOpen(''); else if(k === 'sec') shut(() => window.accTeamModal()); else if(k === 'tour') shut(() => tourWelcome()); else if(k === 'inst') showInstallGuide(); else if(k === 'sw') shut(() => openUserModal()); else if(k === 'ver') pmVerOpen();
    else if(k === 'rel'){ try{ const L = await caches.keys(); await Promise.all(L.filter(x => x !== 'pm-font-v1').map(x => caches.delete(x))); }catch(e){} location.reload(); }
    else if(k === 'out'){ if(!await askConfirm('خروج از حساب', 'برای ورود دوباره رمز لازم است.', 'خروج')) return; try{ localStorage.removeItem('siteLogM.homeCache.v1'); }catch(e){} applyUser(''); shut(() => openUserModal()); }
    else if(k === 'outall'){
      const pass = await askText('خروج از همهٔ دستگاه‌ها', {text: 'برای اطمینان، رمز ورود خود را بنویسید.', label: 'رمز', kind: 'pass', need: 1, ok: 'خروج از همه', bad: 1}); if(!pass) return;
      const r = await authRpc('logout_all', {p_name: me, p_hash: await sha256(toEn(pass))});
      if(r && r.ok === true){ setSessionEpoch(r.epoch); if(r.token) window.pmTok(r.token); showDialog('ok', 'انجام شد', 'از همهٔ دستگاه‌های دیگر خارج شدید. این دستگاه وارد می‌ماند.'); }
      else showDialog('err', 'انجام نشد', (r && r.reason === 'bad') ? 'رمز درست نیست.' : 'سرور پاسخ نداد؛ دوباره تلاش کنید.');
    }
  }
  /* وضعیت سامانه: اتصال، پاسخ سرور، صف ارسال، تازگی داده و فضای دستگاه */
  async function stgHealth(){
    const I = [], it = (c, t, v) => I.push('<div class="stg-r"><span><b>' + t + '</b></span><em class="' + c + '"><u>' + v + '</u></em></div>');
    const on = navigator.onLine; it(on ? 'ok' : 'bad', 'اینترنت', on ? 'وصل' : 'قطع');
    let ms = null; if(on){ const t0 = performance.now(); try{ await supaFetch('lists?select=kind&limit=1'); ms = Math.max(1, Math.round(performance.now() - t0)); }catch(e){ ms = -1; } }
    it(ms == null ? '' : ms < 0 ? 'bad' : ms > 1500 ? 'wr' : 'ok', 'پاسخ سرور', ms == null ? 'نامشخص' : ms < 0 ? 'پاسخ نداد' : ms > 1500 ? 'کند' : 'خوب');
    let q = 0; try{ q = oqGet().length; }catch(e){} it(q ? 'wr' : 'ok', 'ثبت‌های منتظر ارسال', q ? toFa(q) + ' ثبت' : 'ندارد');
    let bt = 0; try{ bt = bundleCache.t; }catch(e){} if(bt){ const m = Math.round((Date.now() - bt) / 60000); it(m > 30 ? 'wr' : 'ok', 'آخرین دریافت داده', m < 1 ? 'همین حالا' : toFa(m) + ' دقیقه پیش'); }
    let sw = false; try{ sw = !!(navigator.serviceWorker && navigator.serviceWorker.controller); }catch(e){} it(sw ? 'ok' : '', 'کار بدون اینترنت', sw ? 'آماده' : 'فعال نیست');
    try{ if(navigator.storage && navigator.storage.estimate){ const s = await navigator.storage.estimate(); if(s && s.usage != null) it('', 'فضای گرفته‌شده روی این دستگاه', toFa(Math.round(s.usage / 1048576 * 10) / 10) + ' مگابایت'); } }catch(e){}
    const el = document.querySelector('#stgModal [data-stgh]'); if(el) uiPaint(el, I.join(''));
  }
  let stgW = 0; window.addEventListener('resize', () => { const w = stgWide(); if(stgM() && w !== stgW) stgPaint(); stgW = w; }); stgW = stgWide();
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-pmlang]'); if(!b) return; e.preventDefault(); e.stopPropagation(); if(b.dataset.pmlang !== (window.pmLang || 'fa') && window.pmSetLang) window.pmSetLang(b.dataset.pmlang); }, true);
