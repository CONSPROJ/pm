  /* «ورود و خروج» و «افراد» زنده: هر ۶۰ ثانیه آنلاین‌ها تازه می‌شوند */
  setInterval(async () => {
    if(document.hidden || ulx.view === 'ev' || ulx.busy || !ulx.rows || !document.getElementById('ulx')) return;
    const S = await ulxSesLoad(new Date(Date.now() - (+ulx.range || 7) * 86400000).toISOString());
    if(S){ ulx.ses = S; if(document.getElementById('ulx') && ulx.view !== 'ev') ulxPaint(); }
  }, 60000);
  async function renderUserLog(){
    if(!document.getElementById('ulx')) return;
    if(ulx.rows) ulxPaint(); else ulxLoad();
    try{ if(document.getElementById('trashBox') && window.trashPaint) window.trashPaint(); }catch(e){}
  }

  /* وضعیت پنل کاربران؛ بیرون از تابع تا بعد از هر ذخیره و رندر دوباره
     تب، جست‌وجو و ردیف‌های باز همان‌طور بمانند. */
  const umState = {tab:'users', q:'', f:'all', add:false, open:new Set()};
  /* نام و نام خانوادگی جدا: عنوان (آقای/خانم/مهندس…) + نام + نام خانوادگی؛
     همان رشتهٔ کامل ذخیره می‌شود تا با همهٔ رکوردهای قبلی سازگار بماند */
  const UM_TITLES = ['آقای', 'خانم', 'آقای مهندس', 'خانم مهندس', 'مهندس', 'دکتر', ''];
  function umSplitName(n){
    let x = String(n || '').replace(/\s+/g, ' ').trim(), t = '';
    for(const tt of UM_TITLES.filter(Boolean).sort((a, b) => b.length - a.length)){
      if(x === tt){ t = tt; x = ''; break; }
      if(x.indexOf(tt + ' ') === 0){ t = tt; x = x.slice(tt.length + 1).trim(); break; }
    }
    const parts = x.split(' ');
    return {t, f: parts.shift() || '', l: parts.join(' ')};
  }
  const umJoinName = (t, f, l) => [t, f, l].map(v => String(v || '').trim()).filter(Boolean).join(' ');
  document.addEventListener('input', e => {
    const r = e.target.closest && e.target.closest('.um-nameset');
    if(!r || e.target.classList.contains('u-name')) return;
    const hid = r.querySelector('.u-name');
    hid.value = umJoinName((r.querySelector('.u-ttl') || {}).value, (r.querySelector('.u-fn') || {}).value, (r.querySelector('.u-ln') || {}).value);
    hid.dispatchEvent(new Event('input', {bubbles:true}));
  }, true);
  document.addEventListener('change', e => {
    if(!e.target.classList || !e.target.classList.contains('u-ttl')) return;
    e.target.dispatchEvent(new Event('input', {bubbles:true}));
  }, true);
  /* ادمین برای هر کاربر رمز تعیین می‌کند */
  document.addEventListener('click', async e => {
    const b = e.target.closest && e.target.closest('[data-u-setpass]');
    if(!b) return;
    e.preventDefault(); e.stopPropagation();
    if(!(canAny('users.manage'))) return;
    const row = b.closest('.um-row');
    const pass = String((row.querySelector('.u-pass') || {}).value || '').trim();
    const must = !!(row.querySelector('.u-pass-must') || {}).checked;
    const wk = pwWeakMsg(pass);
    if(wk){ showDialog('warn','رمز مناسب نیست', wk); return; }
    b.disabled = true;
    try{
      const h = await sha256(toEn(pass));
      const r = await authRpc('admin_set_pass', {p_name: b.dataset.uSetpass, p_new: h, p_must: must});
      if(r && r.reason === 'denied') throw new Error('نشست ادمین شما روی سرور شناخته نشد. یک بار خارج و دوباره وارد شوید.');
      if(r && r.reason === 'weak') throw new Error('این رمز قابل قبول نیست.');
      if(!r || r.ok !== true) throw new Error('سرور رمز را ثبت نکرد. اگر به‌روزرسانی امنیتی پایگاه‌داده اجرا نشده، اول آن را اجرا کنید.');
      row.querySelector('.u-pass').value = '';
      showDialog('ok','رمز تعیین شد', b.dataset.uSetpass + ' از این پس با این رمز وارد می‌شود' + (must ? ' و بار اول باید آن را عوض کند.' : '.'));
      try{ await loadPeople(true); }catch(e2){}
    }catch(err){ showDialog('err','ثبت نشد', friendlyErr(err)); }
    finally{ b.disabled = false; }
  }, true);
  function umApplyFilter(box){
    box = box || document.getElementById('adminPanel');
    if(!box) return;
    const q = String(umState.q || '').trim().toLowerCase();
    const f = umState.f;
    let shown = 0;
    box.querySelectorAll('#umList > .um-row').forEach(r => {
      let ok = !q || (r.dataset.umq || '').indexOf(q) !== -1;
      if(ok && f === 'on')  ok = r.dataset.uma === '1';
      if(ok && f === 'off') ok = r.dataset.uma === '0';
      if(ok && f.charAt(0) === 'L') ok = r.dataset.uml === f.slice(1);
      if(ok && f === 'ct') ok = r.dataset.umc === '1';
      r.hidden = !ok;
      if(ok) shown++;
    });
    const none = box.querySelector('#umNone');
    if(none) none.hidden = shown > 0;
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-umtodo]'); if(!b) return;
    const row = document.querySelector('.um-row[data-user-row="' + CSS.escape(b.dataset.umtodo) + '"]'); if(!row) return;
    if(!row.classList.contains('is-open')){ const h = row.querySelector('.um-h'); if(h) h.click(); }
    try{ row.scrollIntoView({behavior: 'smooth', block: 'center'}); }catch(err){} });
  /* انتخاب سمت (گروه‌بندی بر اساس گروه‌های چارت) — یک منبع برای کاربران، پرسنل و هر جای دیگر */
  const roleSel = (cur, id, side) => { cur = cur || '';
    let L = []; try{ L = ogPositions().filter(x => !x.off).sort((a, b) => ogOrd(a) - ogOrd(b)); }catch(e){}
    const opt = (v, t) => '<option value="' + esc(v) + '"' + (cur === v ? ' selected' : '') + '>' + esc(t) + '</option>';
    const inCat = new Set(L.map(x => x.n)), rest = ROLE_LIST.filter(r => r && r !== '—' && !inCat.has(r));
    if(cur && !inCat.has(cur) && rest.indexOf(cur) === -1) rest.push(cur);
    return '<select class="u-role"' + (id ? ' id="' + id + '"' : '') + '>' + opt('', '— بدون سمت')
      /* سمت‌های تیم خود نفر اول؛ بقیهٔ تیم‌ها زیرش */
      + (side ? [side].concat(OG_SIDES.map(x => x[0]).filter(k => k !== side)) : OG_SIDES.map(x => x[0])).map((k, i) => { const t = OG_SIDE_T(k); const G = L.filter(x => (x.side || 'pm') === k); return G.length ? '<optgroup label="' + esc(side ? (i ? 'تیم‌های دیگر — ' + t : 'سمت‌های ' + t) : t) + '">' + G.map(x => opt(x.n, x.n)).join('') + '</optgroup>' : ''; }).join('')
      + (rest.length ? '<optgroup label="سایر">' + rest.map(r => opt(r, r)).join('') + '</optgroup>' : '') + '</select>'; };
  window.roleSelHtml = roleSel;
  async function renderAdminPanel(){
    const box = document.getElementById('adminPanel');
    if(!box) return;
    await loadPeople();
    const pend = peopleRows.filter(p => p.pending);
    const names = Array.from(new Set(listNames().concat(peopleRows.map(p => p.name))))
      .filter(Boolean).filter(n => !pend.some(p => nameKey(p.name) === nameKey(n)));

    /* یک گزینهٔ سطح دسترسی. جدا نوشته شد چون ساختنش وسط رشتهٔ طولانی
       یک‌بار به «+ +» و مقدار NaN ختم شده بود. */
    
    /* ادمین می‌تواند خودش کاربر بسازد، بی‌آنکه طرف درخواست حساب بدهد.
       برای کاربر تازه رمز موقت ساخته می‌شود. */
    /* ====== مدیریت کاربران v2 ======
       سه بخش جدا (کاربران، دسترسی‌ها، تطبیق نام‌ها) تا فهرست بلند نشود.
       هر کاربر یک ردیف جمع‌وجور است که با کلیک باز می‌شود. کلاس‌ها و
       data-u-* قبلی دست نخورده‌اند تا منطق ذخیره همان بماند. */
    const umAva = n => {
      const img = avatarOf(n);
      return '<span class="ava um-ava">' + (img ? '<img src="' + esc(img) + '" alt="">' : ctrAvaIn(n)) + '</span>';
    };
    /* سمت از همان کاتالوگ چارت سازمانی، دسته‌بندی‌شده بر اساس طرف (تیم پیمان، کارفرما، مشاور، …) */
    /* جایگاه سازمانی هر کاربر: طرف، مافوق، زیردستان و اینکه اجازه‌هایش از کجا می‌آید */
    const umOrgHtml = n => { try{
      const P = ogPeople(), I = ogPersonInfo(n), up = ogParentOf(n, P), subs = P.filter(x => nameKey(x) !== nameKey(n) && (function(){ try{ const q = ogParentOf(x, P); return q && nameKey(q) === nameKey(n); }catch(e){ return false; } })());
      let cPos = 0, cInh = 0, cLv = 0, cOv = 0, cAll = 0; const rl = String(I.rl || '');
      if(!isAdminName(n)) PERM_CAPS.forEach(c => { const w = permWhy(n, c.k); if(!w.on) return; cAll++; if(w.x) cOv++; else if(/^از سمت/.test(w.t)) cPos++; else if(/زیرمجموعه/.test(w.t)) cInh++; else cLv++; });
      const ppl = (L, emp) => L.length ? L.slice(0, 6).map(x => '<span class="um-op">' + avatarHtml(x, 'xs', true) + '<b>' + esc(x) + '</b><small>' + esc(ogRoleOf(x) || '') + '</small></span>').join('') + (L.length > 6 ? '<em>+' + toFa(L.length - 6) + '</em>' : '') : '<i class="um-oe">' + emp + '</i>';
      return '<div class="um-org"><div class="um-orgh"><b>جایگاه سازمانی و دسترسی</b><span class="um-side">' + esc(OG_SIDE_T(I.side)) + (rl ? ' · ' + esc(rl) : '') + '</span></div>'
        + '<div class="um-orgg"><div><u>مافوق مستقیم</u>' + ppl(up ? [up] : [], 'رأس چارت') + '</div><div><u>زیردستان (' + toFa(subs.length) + ')</u>' + ppl(subs, 'زیردستی ندارد') + '</div></div>'
        + (isAdminName(n) ? '<div class="um-orgk"><span><b>همه</b><u>ادمین سامانه</u></span></div>'
          : '<div class="um-orgk"><span><b>' + toFa(cAll) + '</b><u>اجازهٔ فعال</u></span><span><b>' + toFa(cPos) + '</b><u>از سمت</u></span><span><b>' + toFa(cInh) + '</b><u>از زیرمجموعه</u></span><span><b>' + toFa(cLv) + '</b><u>از الگوی پایه</u></span><span' + (cOv ? ' class="w"' : '') + '><b>' + toFa(cOv) + '</b><u>استثنای فردی</u></span></div>')
        + '<div class="um-orga"><button type="button" class="mini" data-umperm="' + esc(n) + '">دیدن و تنظیم دسترسی‌های این نفر</button>' + (rl ? '<button type="button" class="mini" data-umpos="' + esc(rl) + '">اجازه‌های سمت «' + esc(rl) + '»</button>' : '') + '</div></div>';
    }catch(e){ return ''; } };
    const lvlSel = (cur, id, lock, who) => '<span class="lv-selw"><select class="u-level"' + (id ? ' id="' + id + '"' : '') + (who && who !== true ? ' data-acc-who="' + esc(who) + '"' : '') + (lock ? ' disabled title="مدیر اصلی همیشه دسترسی کامل دارد"' : '') + '>'
      + window.lvOptGroups(cur, lock ? null : (who || null)) + '</select><button type="button" class="lv-help" data-lvguide="1" title="دسترسی‌ها چطور تعیین می‌شوند">؟</button></span>';
    const UM_I = {
      users:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.3-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c2 .7 3.2 2.5 3.5 5.2"/></svg>',
      perm:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6z"/><path d="M8.8 12.2l2.2 2.2 4.2-4.4"/></svg>',
      match:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h11l-3-3M17 17H6l3 3"/></svg>',
      plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
      search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>',
      chev:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
      key:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l2.5 2.5M15 8l2 2"/></svg>',
      power:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 3v8"/><path d="M6.4 6.6a8 8 0 1 0 11.2 0"/></svg>',
      trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/></svg>',
      save:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
      cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
      out:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h4a2 2 0 012 2v12a2 2 0 01-2 2h-4"/><path d="M10 16l-4-4 4-4M6 12h10"/></svg>'
    };
    const U = names.map(n => {
      const row = personRow(n) || {};
      /* هش دیگر به مرورگر نمی‌آید، پس وضعیت رمز از must_change
         استنباط می‌شود: null یعنی هنوز رمزی نساخته. */
      const pass = (row.must_change === false) ? 'own' : (row.must_change === true ? 'init' : 'none');
      return {n, row, role: row.role || roleOf(n) || '', L: levelOf(n), G: accOf(n), active: row.active !== false, pass, ct: isContractorPerson(n)};
    }).sort((x, y) => ((x.ct ? 1 : 0) - (y.ct ? 1 : 0))
                   || (ACC_GRPS.findIndex(g => g[0] === x.G.k) - ACC_GRPS.findIndex(g => g[0] === y.G.k))
                   || ((y.active ? 1 : 0) - (x.active ? 1 : 0))
                   || String(x.n).localeCompare(String(y.n), 'fa'));
    const cntL = {}; U.forEach(u => { if(!u.ct) cntL[u.G.k] = (cntL[u.G.k] || 0) + 1; });
    const nCt = U.filter(u => u.ct).length;
    const nAct = U.filter(u => u.active && !u.ct).length;
    const nInit = U.filter(u => u.pass !== 'own').length;
    
    const PASS_T = {own:'رمز شخصی', init:'رمز موقت (باید عوض شود)', none:'بدون رمز'};
    const isAdm = isAdminUser();
    if((umState.tab === 'db' || umState.tab === 'up' || umState.tab === 'sec') && !isAdm) umState.tab = 'users';
    if(isAdm && (umState.tab === 'match' || umState.tab === 'perm' || umState.tab === 'db')) umState.tab = 'users';
    /* امنیت، محل آپلود و زنجیرهٔ تأیید بخش‌های جدای «مدیریت سامانه» در میز کارند */
    if(umState.tab === 'up' || umState.tab === 'chain' || umState.tab === 'sec') umState.tab = 'users';

    const hero = '<div class="um-hero">'
      + '<div class="um-ht"><span class="um-hic">' + UM_I.users + '</span>'
      +   '<span class="um-htx"><b>کاربران و دسترسی</b>'
      +   '<small>' + toFa(U.length) + ' کاربر<i class="um-dot"></i>' + toFa(nAct) + ' فعال'
      +     (pend.length ? '<i class="um-dot"></i><em>' + toFa(pend.length) + ' درخواست تازه</em>' : '') + '</small></span>'
      +   '<button type="button" class="um-addbtn" id="umAddBtn" aria-expanded="' + (umState.add ? 'true' : 'false') + '">'
      +     UM_I.plus + '<span>کاربر تازه</span></button>'
      + '</div>'
      + '<div class="um-kpis">'
      +   '<div class="um-k"><u>کل کاربران</u><b>' + toFa(U.length) + '</b></div>'
      +   '<div class="um-k ok"><u>فعال</u><b>' + toFa(nAct) + '</b></div>'
      +   '<div class="um-k' + (U.length - nAct ? ' bad' : '') + '"><u>غیرفعال</u><b>' + toFa(U.length - nAct) + '</b></div>'
      +   '<div class="um-k' + (nInit ? ' warn' : '') + '"><u>بی‌رمز شخصی</u><b>' + toFa(nInit) + '</b></div>'
      + '</div>'
      + '<div class="um-lvbar" aria-hidden="true">'
      +   ACC_GRPS.filter(g => cntL[g[0]]).map(g =>
            '<i class="lv' + g[2] + '" style="flex:' + cntL[g[0]] + ' 1 0"></i>').join('')
      + '</div>'
      + '<div class="um-lvl">'
      +   ACC_GRPS.filter(g => cntL[g[0]]).map(g =>
            '<button type="button" class="um-lf lv' + g[2] + (umState.f === 'L' + g[0] ? ' on' : '') + '" data-umf="L' + g[0] + '">'
            + '<i></i>' + esc(g[1]) + '<u>' + toFa(cntL[g[0]] || 0) + '</u></button>').join('')
      +   (nCt ? '<button type="button" class="um-lf lvC' + (umState.f === 'ct' ? ' on' : '') + '" data-umf="ct"><i></i>پیمانکار<u>' + toFa(nCt) + '</u></button>' : '')
      + '</div>'
      + '</div>';

    const tabs = '<div class="hr-tabs um-tabs" role="tablist">'
      + '<button type="button" data-umtab="users"' + (umState.tab === 'users' ? ' class="on"' : '') + '>'
      +   UM_I.users + 'کاربران' + (pend.length ? '<i class="bad">' + toFa(pend.length) + '</i>' : '<i>' + toFa(U.length) + '</i>') + '</button>'
      /* تطبیق نام‌ها و پایگاه داده به زبانهٔ «داده و نام‌ها» رفتند */
      /* تطبیق فقط در «مرکز پرونده‌ها ← تطبیق و اصلاح داده‌ها» */
      + '</div>';

    /* ادمین می‌تواند خودش کاربر بسازد، بی‌آنکه طرف درخواست حساب بدهد.
       برای کاربر تازه یک رمز موقت تصادفی ساخته و فقط یک بار به ادمین نشان داده می‌شود. */
    const addForm = '<div class="um-new u-new"' + (umState.add ? '' : ' hidden') + '>'
      + '<div class="um-new-h"><b>افزودن کاربر تازه</b><small>یک رمز موقت ساخته می‌شود که فقط همان لحظه به شما نشان داده می‌شود؛ کاربر بار اول عوضش می‌کند.</small></div>'
      + '<div class="um-grid">'
      +   '<div class="um-nameset um-f-name">'
      +     '<div class="field um-f um-f-ttl"><label>عنوان</label><select class="u-ttl">' + UM_TITLES.map(t => '<option value="' + esc(t) + '">' + esc(t || 'بدون عنوان') + '</option>').join('') + '</select></div>'
      +     '<div class="field um-f"><label>نام</label><input type="text" class="u-fn" autocomplete="off" placeholder="مثلاً رضا"></div>'
      +     '<div class="field um-f"><label>نام خانوادگی</label><input type="text" class="u-ln" autocomplete="off" placeholder="مثلاً مرادی"></div>'
      +     '<input type="hidden" id="unName" class="u-name">'
      +   '</div>'
      +   '<div class="field um-f"><label for="unRole">سمت</label>' + roleSel('', 'unRole').replace(' class="u-role"', '') + '</div>'
      +   '<div class="field um-f"><label for="unLvl">نوع دسترسی</label>' + lvlSel(3, 'unLvl', false, true).replace(' class="u-level"', '') + '</div>'
      + '</div>'
      + '<div class="um-new-f">'
      +   '<span class="lvl-now" id="unNote"></span>'
      +   '<button type="button" class="mini" id="umAddCancel">انصراف</button>'
      +   '<button type="button" class="mini go" id="unAdd">' + UM_I.plus + 'افزودن کاربر</button>'
      + '</div></div>';

    const pendHtml = pend.length ? '<div class="um-sec warn"><b>در انتظار تأیید</b><u>' + toFa(pend.length) + '</u></div>'
      + pend.map(p =>
          '<div class="um-row um-pend is-open" data-user-row="' + esc(p.name) + '">'
          + '<div class="um-h">' + umAva(p.name)
          +   '<span class="um-nm"><b>' + esc(p.name) + '</b><small>' + esc(p.role || 'بدون سمت') + '</small></span>'
          +   '<span class="um-chip warn">درخواست تازه</span></div>'
          + (window.idPendHtml ? window.idPendHtml(p.name) : '')
          + '<div class="um-b"><div class="um-grid">'
          +   '<div class="field um-f"><label>سمت</label>' + roleSel(p.role || '') + '</div>'
          +   '<div class="field um-f"><label>نوع دسترسی</label>' + lvlSel(3, '', false, true) + '</div>'
          + '</div><div class="um-acts">'
          +   '<button type="button" class="mini go" data-u-approve="' + esc(p.name) + '">' + UM_I.save + 'تأیید و فعال‌سازی</button>'
          +   '<button type="button" class="mini danger um-push" data-u-reject="' + esc(p.name) + '">رد درخواست</button>'
          + '</div></div></div>').join('') : '';

    const rowHtml = u => {
      const n = u.n, open = umState.open.has(nameKey(n));
      return '<div class="um-row lv' + (u.ct ? 'C' : u.G.c) + (u.active ? '' : ' off') + (open ? ' is-open' : '') + '" data-user-row="' + esc(n) + '"'
        + ' data-umq="' + esc((n + ' ' + u.role + ' ' + (u.ct ? 'پیمانکار' : u.G.t)).toLowerCase()) + '"'
        + ' data-uml="' + (u.ct ? 'C' : u.G.k) + '" data-umc="' + (u.ct ? '1' : '0') + '" data-uma="' + (u.active ? '1' : '0') + '">'
        + '<button type="button" class="um-h" data-umrow="1" aria-expanded="' + (open ? 'true' : 'false') + '">'
        +   umAva(n)
        +   '<span class="um-nm"><b>' + esc(n) + '</b><small>' + (u.ct ? 'پروندهٔ پیمانکار · کاربر سامانه نیست' : esc(u.role || 'بدون سمت')) + '</small></span>'
        +   '<span class="um-tags">'
        +     (u.ct ? '<span class="um-lv lvC">پیمانکار</span>' : '<span class="um-lv lv' + u.G.c + '">' + esc(u.G.t) + '</span>')
        +     (u.active ? '' : '<span class="um-chip bad">غیرفعال</span>')
        +     (function(){ const sp = staffOf(n); return sp && sp.to && !staffGone(n) ? '<span class="um-chip warn">تا ' + esc(toFa(sp.to)) + '</span>' : sp && sp.to ? '<span class="um-chip mute">پایان همکاری</span>' : ''; })()
        +     (u.pass !== 'own' && !u.ct ? '<span class="um-chip' + (u.pass === 'none' ? ' mute' : ' warn') + '">' + PASS_T[u.pass] + '</span>' : '')
        +   '</span>'
        +   '<span class="um-chev">' + UM_I.chev + '</span>'
        + '</button>'
        + '<div class="um-b">'
        +   '<div class="um-grid">'
        +     (u.ct || isAdminName(n) ? ''
              : (function(){
                  const sp = umSplitName(n);
                  return '<div class="um-nameset">'
                    + '<div class="field um-f um-f-ttl"><label>عنوان</label><select class="u-ttl">'
                    +   UM_TITLES.map(t => '<option value="' + esc(t) + '"' + (t === sp.t ? ' selected' : '') + '>' + esc(t || 'بدون عنوان') + '</option>').join('')
                    + '</select></div>'
                    + '<div class="field um-f"><label>نام</label><input type="text" class="u-fn" value="' + esc(sp.f) + '" autocomplete="off" placeholder="مثلاً رضا"></div>'
                    + '<div class="field um-f"><label>نام خانوادگی</label><input type="text" class="u-ln" value="' + esc(sp.l) + '" autocomplete="off" placeholder="مثلاً مرادی"></div>'
                    + '<input type="hidden" class="u-name" value="' + esc(n) + '" data-orig="' + esc(n) + '">'
                    + '</div>';
                })())
        +     '<div class="field um-f"><label>سمت</label>' + roleSel(u.role) + '</div>'
        +     '<div class="field um-f"><label>نوع دسترسی</label>' + lvlSel(u.L, '', isAdminName(n), u.ct ? null : n) + '</div>'
        +   '</div>'
        +   (u.ct ? '<div class="um-ctnote">این نام پیمانکار است و فقط برای عکس/پرونده در فهرست آمده. اگر باید کاربر سامانه شود، سمت بدهید و ذخیره کنید.'
              + ' <button type="button" class="mini" data-hrprof="' + esc(n) + '">کارت پیمانکار</button></div>' : '')
        +   (u.ct ? '' : umOrgHtml(n)) + (u.ct ? '' : (window.prfInfoHtml ? window.prfInfoHtml(n, 'um-prfi') : ''))
        +   '<div class="um-lvnote lvl-now">' + esc(accNote(u.n, u.L)) + '</div>'
        +   '<div class="um-meta"><span>' + UM_I.key + PASS_T[u.pass] + '</span>'
        +     '<span class="' + (u.active ? 'ok' : 'bad') + '"><i></i>' + (u.active ? 'حساب فعال' : 'حساب غیرفعال') + '</span></div>'
        +   (u.ct ? '' : '<div class="um-pass"><b>' + UM_I.key + 'رمز ورود</b>'
              + '<div class="um-pass-row"><input type="password" class="u-pass" placeholder="رمز تازه (حداقل ۸ نویسه)" autocomplete="new-password">'
              + '<label class="um-chk"><input type="checkbox" class="u-pass-must" checked><span>بار اول خودش عوض کند</span></label>'
              + '<button type="button" class="mini go" data-u-setpass="' + esc(n) + '">تعیین رمز</button></div>'
              + '<small>وضعیت فعلی: ' + PASS_T[u.pass] + ' · «بازنشانی» یک رمز موقت تازه می‌سازد.</small></div>')
        +   (u.ct || isAdminName(n) ? '' : (function(){
              const sp = staffOf(n) || {}, gone = staffGone(n);
              return '<div class="um-span' + (gone ? ' gone' : sp.to ? ' ends' : '') + '"><b>' + UM_I.cal + 'دورهٔ همکاری</b>'
                + '<div class="um-span-r"><label class="field"><span>از</span><input type="text" class="date-in u-sp-from" inputmode="numeric" placeholder="تاریخ شروع" value="' + esc(sp.from ? toFa(sp.from) : '') + '"></label>'
                + '<label class="field"><span>تا</span><input type="text" class="date-in u-sp-to" inputmode="numeric" placeholder="ادامه دارد" value="' + esc(sp.to ? toFa(sp.to) : '') + '"></label>'
                + '<button type="button" class="mini" data-u-span="' + esc(n) + '">ثبت دوره</button></div>'
                + '<small>' + (gone ? 'همکاری در ' + esc(toFa(sp.to)) + ' تمام شده؛ در فهرست‌ها و انتخاب‌گرها نمی‌آید و سوابقش سر جایش است.'
                    : sp.to ? 'همکاری تا ' + esc(toFa(sp.to)) + '؛ بعد از آن خودکار از فهرست‌ها برداشته می‌شود.'
                    : 'بدون تاریخ پایان. برای کسی که می‌رود «پایان همکاری» را بزنید تا کارهای بازش به نفر دیگری سپرده شود.') + '</small>'
                + '</div>';
            })())
        +   '<div class="um-acts">'
        +     '<button type="button" class="mini go um-save" data-u-save="' + esc(n) + '" disabled>' + UM_I.save + 'ذخیرهٔ تغییرات</button>'
        +     '<button type="button" class="mini" data-u-reset="' + esc(n) + '">' + UM_I.key + 'بازنشانی رمز</button>'
        +     '<button type="button" class="mini' + (u.active ? ' warnb' : ' go') + '" data-u-toggle="' + esc(n) + '">' + UM_I.power
        +       (u.active ? 'غیرفعال کردن' : 'فعال کردن') + '</button>'
        +     (isAdminName(n) || u.ct ? '' : '<button type="button" class="mini warnb" data-u-leave="' + esc(n) + '">' + UM_I.out + 'پایان همکاری و سپردن کارها</button>')
        +     (isAdminName(n) ? '' :
              '<button type="button" class="mini danger um-push" data-u-del="' + esc(n) + '">' + UM_I.trash + 'حذف</button>')
        +   '</div>'
        + '</div></div>';
    };

    const tools = '<div class="um-tools"><button type="button" class="mini" data-idrev="1" title="حساب‌های تکراری و نام‌های ثبت‌شده‌ای که یک نفرند">تطبیق افراد</button>'
      + '<label class="um-q">' + UM_I.search
      +   '<input type="search" id="umQ" placeholder="جست‌وجوی نام یا سمت…" value="' + esc(umState.q) + '" autocomplete="off"></label>'
      + '<span class="um-seg">'
      +   [['all','همه'],['on','فعال'],['off','غیرفعال']].map(x =>
            '<button type="button" data-umf="' + x[0] + '"' + (umState.f === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>').join('')
      + '</span></div>';

    box.innerHTML = '<div class="um2">' + hero + tabs
      + '<div class="um-pane' + (umState.tab === 'users' ? ' on' : '') + '" data-umpane="users">'
      +   addForm + pendHtml + (function(){
            /* حساب تازه تا وقتی کارهای مانده‌اش (سمت، عکس، تغییر رمز موقت، عضویت پروژه) انجام نشده در این صف می‌ماند */
            const L = U.filter(u => !u.ct && u.active && !isAdminName(u.n)).map(u => { const miss = [];
              if(!String(u.role || '').trim()) miss.push('تعیین سمت');
              if(u.pass && u.pass !== 'own') miss.push('تغییر رمز موقت');
              try{ if(!avatarOf(u.n)) miss.push('عکس پروفایل'); }catch(e){}
              try{ if(PJ.cur !== 'p1' && (pjMemOf(PJ.cur, u.n) || {}).state !== PJ_ST_ON) miss.push('عضویت پروژه'); }catch(e){}
              return {u, miss}; }).filter(x => x.miss.length && (x.miss.indexOf('تعیین سمت') !== -1 || x.miss.indexOf('تغییر رمز موقت') !== -1));
            if(!L.length) return '';
            return '<div class="um-sec warn"><b>حساب‌های تازه · کارهای مانده</b><u>' + toFa(L.length) + '</u></div><div class="um-todo">'
              + L.map(x => '<button type="button" class="um-td" data-umtodo="' + esc(x.u.n) + '">' + umAva(x.u.n) + '<span><b>' + esc(x.u.n) + '</b><small>'
                + x.miss.map(m => '<i>' + m + '</i>').join('') + '</small></span><em>تکمیل</em></button>').join('') + '</div>';
          })() + tools
      +   '<div class="um-list" id="umList">' + U.map(rowHtml).join('') + '</div>'
      +   '<div class="um-none" id="umNone" hidden>کاربری با این جست‌وجو پیدا نشد.</div>'
      + '</div>'
      + (!isAdm ? '<div class="um-pane' + (umState.tab === 'match' ? ' on' : '') + '" data-umpane="match">' + ctrPanelHtml() + '</div>' : '')
      + '</div>';
    umApplyFilter(box);
    try{ if(document.getElementById('dataCenter')) renderDataCenter(); }catch(e){}

    try{ ensureMatchList(); }catch(e){}
    /* فهرست کامل نام‌ها در پس‌زمینه می‌آید و بعد کادرها تازه می‌شوند */
    try{
      if(!mtAllRows) mtLoadAllNames().then(() => { try{ ensureMatchList(); }catch(e){} });
    }catch(e){}
    function umMarkDirty(row){
      const sv = row && row.querySelector('.um-save');
      if(!sv) return;
      const nm = row.querySelector('.u-name');
      const dirty = Array.from(row.querySelectorAll('.u-role, .u-level'))
        .some(x => x.value !== (Array.from(x.options).find(o => o.defaultSelected) || x.options[0] || {}).value)
        || !!(nm && nm.value.trim() && nm.value.trim() !== nm.dataset.orig);
      sv.disabled = !dirty;
      row.classList.toggle('dirty', dirty);
    }
    if(box.dataset.wired !== '1'){
    box.dataset.wired = '1';
    box.addEventListener('input', e => {
      if(e.target.id === 'umQ'){ umState.q = e.target.value; umApplyFilter(box); return; }
      if(e.target.classList.contains('u-name')) umMarkDirty(e.target.closest('.um-row'));
    });
    /* دکمهٔ ذخیره فقط وقتی چیزی عوض شده روشن می‌شود */
    box.addEventListener('change', e => {
      const sel = e.target.closest('.um-row .u-role, .um-row .u-level');
      if(!sel) return;
      const row = sel.closest('.um-row');
      umMarkDirty(row);
      if(sel.classList.contains('u-level')){
        const nt = row.querySelector('.um-lvnote');
        if(nt) nt.textContent = window.accNoteSel(row.dataset.userRow, sel);
      }
      /* سمت تازه: توضیح دسترسی همان لحظه (دسترسی از سمت می‌آید، سطح جدایی نیست) */
      if(sel.classList.contains('u-role')){ const nt = row.querySelector('.lvl-now'), lv = row.querySelector('.u-level');
        if(nt && lv && window.accKindOf(lv.value) === 3){ const t = sel.value ? posTierOf(sel.value) : 0; nt.textContent = sel.value ? 'دسترسی از سمت «' + sel.value + '» و جایگاهش در چارت' + (LEVEL_DEF[t] ? ' (الگوی پایه: ' + LEVEL_DEF[t].n + ')' : '') + '.' : 'بدون سمت: فقط دسترسی پایهٔ اعضا.'; } }
      if(sel.classList.contains('u-level')) sel.dataset.man = '1';
    });
    const umClick = async e => {
      const ls = e.target.closest('[data-ulvsug]');
      if(ls){ const row = ls.closest('.um-row'), lv = row && row.querySelector('.u-level'); if(lv){ lv.value = ls.dataset.ulvsug; lv.dispatchEvent(new Event('change', {bubbles: true})); } ls.parentElement.innerHTML = ''; return; }
      /* از کارت کاربر به دسترسی‌های همان نفر یا همان سمت */
      const upm = e.target.closest('[data-umperm], [data-umpos]');
      if(upm){ window.accOpenAt(upm.dataset.umperm ? {who: upm.dataset.umperm} : {pos: upm.dataset.umpos}); return; }
      const ut = e.target.closest('[data-umtab]');
      if(ut){
        umState.tab = ut.dataset.umtab;
        box.querySelectorAll('[data-umtab]').forEach(b => b.classList.toggle('on', b === ut));
        box.querySelectorAll('[data-umpane]').forEach(p => p.classList.toggle('on', p.dataset.umpane === umState.tab));
        return;
      }
      const uf = e.target.closest('[data-umf]');
      if(uf){
        const f = uf.dataset.umf;
        umState.f = (umState.f === f && f !== 'all') ? 'all' : f;
        box.querySelectorAll('[data-umf]').forEach(b => b.classList.toggle('on', b.dataset.umf === umState.f));
        if(umState.tab !== 'users'){
          umState.tab = 'users';
          box.querySelectorAll('[data-umtab]').forEach(b => b.classList.toggle('on', b.dataset.umtab === 'users'));
          box.querySelectorAll('[data-umpane]').forEach(p => p.classList.toggle('on', p.dataset.umpane === 'users'));
        }
        umApplyFilter(box);
        return;
      }
      const uh = e.target.closest('[data-umrow]');
      if(uh){
        const row = uh.closest('.um-row');
        const k = nameKey(row.dataset.userRow || '');
        const on = !row.classList.contains('is-open');
        row.classList.toggle('is-open', on);
        uh.setAttribute('aria-expanded', on ? 'true' : 'false');
        if(on) umState.open.add(k); else umState.open.delete(k);
        return;
      }
      if(e.target.closest('#umAddBtn, #umAddCancel')){
        umState.add = e.target.closest('#umAddCancel') ? false : !umState.add;
        const fm = box.querySelector('.um-new');
        const ab = box.querySelector('#umAddBtn');
        if(fm) fm.hidden = !umState.add;
        if(ab) ab.setAttribute('aria-expanded', umState.add ? 'true' : 'false');
        if(umState.add){
          if(umState.tab !== 'users'){
            const tb = box.querySelector('[data-umtab="users"]'); if(tb) tb.click();
          }
          const nm = box.querySelector('#unName'); if(nm) nm.focus();
        }
        return;
      }
      // افزودن کاربر تازه توسط ادمین
      if(e.target.closest('#unAdd')){
        const bt = e.target.closest('#unAdd');
        const nm = String((document.getElementById('unName') || {}).value || '').trim();
        const rl = String((document.getElementById('unRole') || {}).value || '').trim();
        const lvSel = document.getElementById('unLvl'), lv = lvSel ? window.accLvOf(lvSel) : 3;
        if(lvSel && /^x:/.test(lvSel.value)){ const pk = lvSel.closest('.lv-selw') && lvSel.closest('.lv-selw').parentElement.querySelector(':scope > .acx .acx-co'); if(!pk || !pk.value || pk.value === '__new'){ showDialog('warn', 'تیم بیرونی', 'تیم بیرونی این شخص را انتخاب کنید.'); return; } }
        const note = document.getElementById('unNote');
        if(nm.length < 3){
          if(note){ note.style.color = 'var(--alert)'; note.textContent = 'نام کامل را بنویسید.'; }
          return;
        }
        if(peopleRows.some(p => nameKey(p.name) === nameKey(nm))){
          if(note){ note.style.color = 'var(--alert)'; note.textContent = 'این نام از قبل هست.'; }
          return;
        }
        bt.disabled = true;
        try{
          await savePerson(nm, {role: rl || null, pending:false, active:true, must_change:true});
          try{ await savePerson(nm, {level: lv}); }catch(e2){}
          try{ if(lvSel) await window.accApply(nm, lvSel); }catch(e2){ showDialog('warn', 'تیم بیرونی', friendlyErr(e2)); }
          const dl = document.getElementById('engineerList');
          if(dl && !Array.from(dl.options).some(o => o.value === nm)){
            const o = document.createElement('option'); o.value = nm; dl.appendChild(o);
          }
          clearNetCache();
          umState.add = false;
          umState.open.add(nameKey(nm));
          await loadPeople();
          await renderAdminPanel();
          await pmShowTempPass(nm, 'کاربر ساخته شد');
        }catch(err){
          showDialog('err','ساخته نشد', friendlyErr(err));
        }
        bt.disabled = false;
        return;
      }
      // تصمیم ادمین دربارهٔ تطبیق نام‌ها
      const mt = e.target.closest('[data-mt-yes],[data-mt-no]');
      if(mt){
        saveLink(mt.dataset.a, mt.dataset.b, mt.dataset.mtYes != null);
        await renderAdminPanel();
        return;
      }
      // برگرداندن تصمیم قبلی
      // تیک دسترسی
      const pt = e.target.closest('[data-pm-k]');
      if(pt){
        const k = pt.dataset.pmK, L = parseInt(pt.dataset.pmL, 10);
        const cur = permLevelsOf(k).slice();
        const i2 = cur.indexOf(L);
        if(i2 === -1) cur.push(L); else cur.splice(i2, 1);
        pt.classList.toggle('on', i2 === -1);
        try{
          await permSave(k, cur);
          try{ syncTabs(); syncKindCaps(); syncWriteCaps(); }catch(e4){}
        }
        catch(err){
          pt.classList.toggle('on', i2 !== -1);
          showDialog('err','ذخیره نشد', friendlyErr(err));
        }
        return;
      }
      if(e.target.closest('#pmReset')){
        if(!await askConfirm('بازگرداندن الگوهای پایه', 'تغییرهای الگوهای پایه پاک و پیش‌فرض سامانه برمی‌گردد. سمت‌ها و استثنای افراد دست نمی‌خورند.', 'بازگرداندن')) return;
        try{ await permReset(); await renderAdminPanel(); }
        catch(err){ showDialog('err','انجام نشد', friendlyErr(err)); }
        return;
      }
      // ادغام یک خوشهٔ نام
      const nm2 = e.target.closest('[data-na-merge]');
      if(nm2){
        const card = nm2.closest('.na-grp');
        const keep = card.querySelector('input[type=radio]:checked');
        if(!keep) return;
        const to = keep.value;
        const others = Array.from(card.querySelectorAll('input[type=radio]'))
          .map(x => x.value).filter(v => v !== to);
        if(!others.length) return;
        const okGo = await askConfirm('یکسان‌سازی نام',
          'این نام‌ها به «' + to + '» تغییر کنند؟\n\n' + others.join('\n')
          + '\n\nاین کار برگشت‌پذیر نیست.', 'تغییر بده');
        if(!okGo) return;
        const lbl0 = nm2.textContent;
        nm2.disabled = true; nm2.textContent = 'در حال یکسان‌سازی…';
        let tot = 0; const bad = [];
        for(const o of others){
          try{
            const r = await renameEverywhere(o, to);
            tot += r.n;
            (r.errs || []).forEach(x => bad.push(x));
          }catch(e2){ bad.push(o + ': ' + friendlyErr(e2)); }
        }
        nm2.disabled = false; nm2.textContent = lbl0;
        if(tot)
          showDialog('ok','یکسان شد',
            toFa(tot) + ' ردیف به نام «' + to + '» تغییر کرد.'
            + (bad.length ? '\n\n' + bad.join('\n') : ''));
        else
          showDialog('warn','چیزی تغییر نکرد',
            'ردیفی با این نام‌ها در پایگاه‌داده پیدا نشد.'
            + (bad.length ? '\n\n' + bad.join('\n')
                          : '\n\nشاید پیش‌تر یکسان شده‌اند.'));
        await renderAdminPanel();
        return;
      }
      const ns2 = e.target.closest('[data-na-skip]');
      if(ns2){
        const c = ns2.closest('.na-grp');
        if(c){
          /* تصمیم ثبت می‌شود تا دفعهٔ بعد دوباره پیشنهاد نشود */
          const nms = Array.from(c.querySelectorAll('input[type=radio]')).map(x => x.value);
          for(let i3 = 1; i3 < nms.length; i3++){
            try{ saveLink(nms[0], nms[i3], false); }catch(e3){}
          }
          try{ await commitDecisions(); }catch(e3){}
          c.remove();
        }
        return;
      }

      // تفکیک یک تخصص از نامی که چند نفرِ هم‌نام دارد
      const sp2 = e.target.closest('[data-na-split]');
      if(sp2){
        const card = sp2.closest('.na-multi');
        const from = card.dataset.name || '';
        const sk = sp2.dataset.sk || '';
        const inp = card.querySelector('.na-new[data-sk="' + CSS.escape(sk) + '"]');
        const to = inp ? String(inp.value || '').trim() : '';
        if(!from || !sk || !to) return;
        const okGo2 = await askConfirm('جدا کردن هم‌نام‌ها',
          'ردیف‌های «' + from + '» با تخصص «' + sk + '» به نام «' + to
          + '» تغییر کنند؟\n\nاین کار برگشت‌پذیر نیست.', 'جدا کن');
        if(!okGo2) return;
        const lbl2 = sp2.textContent;
        sp2.disabled = true; sp2.textContent = 'در حال جدا کردن…';
        try{
          const r = await renameBySkill(from, sk, to);
          sp2.disabled = false; sp2.textContent = lbl2;
          if(r.n){
            showDialog('ok','جدا شد', toFa(r.n) + ' ردیف به «' + to + '» تغییر کرد.');
            await renderAdminPanel();
          }else{
            showDialog('warn','چیزی تغییر نکرد',
              'ردیفی با نام «' + from + '» و تخصص «' + sk + '» پیدا نشد.'
              + ((r.errs || []).length ? '\n\n' + r.errs.join('\n') : ''));
          }
        }catch(err){
          sp2.disabled = false; sp2.textContent = lbl2;
          showDialog('err','جدا نشد', friendlyErr(err));
        }
        return;
      }

      // جایگزینی واقعی نام در کل پایگاه‌داده
      const mr = e.target.closest('[data-mt-rename]');
      if(mr){
        const A = mr.dataset.a || '', B = mr.dataset.b || '';
        if(!A || !B) return;
        const okGo3 = await askConfirm('جایگزینی نام',
          'نام «' + A + '» در همهٔ گزارش‌ها، اسناد اداری و فهرست‌ها به «' + B
          + '» عوض شود؟\n\nاین کار برگشت‌پذیر نیست.', 'جایگزین کن');
        if(!okGo3) return;
        const lbl3 = mr.textContent;
        mr.disabled = true; mr.textContent = 'در حال جایگزینی…';
        try{
          const res = await renameEverywhere(A, B);
          mr.disabled = false; mr.textContent = lbl3;
          /* تصمیم تطبیق دیگر لازم نیست: نام قدیمی وجود ندارد */
          try{ dropLink(A, B); }catch(e2){}
          showDialog('ok', 'جایگزین شد',
            res.n ? (toFa(res.n) + ' ردیف از «' + A + '» به «' + B + '» تغییر کرد.'
                     + (res.errs.length ? '\n\n' + res.errs.join('\n') : ''))
                  : ('ردیفی با نام «' + A + '» پیدا نشد؛ احتمالاً پیش‌تر عوض شده است.'));
          await renderAdminPanel();
        }catch(err){
          mr.disabled = false; mr.textContent = lbl3;
          showDialog('err','جایگزین نشد', friendlyErr(err));
        }
        return;
      }
      const mf = e.target.closest('[data-mt-flip]');
      if(mf){
        saveLink(mf.dataset.a, mf.dataset.b, mf.dataset.same !== '1');
        await renderAdminPanel();
        return;
      }
      // حذف کامل تصمیم
      const md = e.target.closest('[data-mt-drop]');
      if(md){
        dropLink(md.dataset.a, md.dataset.b);
        await renderAdminPanel();
        return;
      }
      /* انتخاب دستی روی همان ردیف در انتظار */
      const rw = e.target.closest('[data-mt-rowyes],[data-mt-rowno]');
      if(rw){
        const from = rw.dataset.mtRowyes || rw.dataset.mtRowno;
        const inp = document.getElementById('mtRow_' + encodeURIComponent(from));
        const to = inp ? inp.value.trim() : '';
        if(!to){
          showDialog('warn','نام انتخاب نشده','نام طرف قرارداد را در کادر بنویسید یا از فهرست انتخاب کنید.');
          return;
        }
        if(nameKey(to) === nameKey(from)){
          showDialog('warn','دو نام یکی است','این همان نام است؛ تطبیق لازم نیست.');
          return;
        }
        saveLink(from, to, rw.dataset.mtRowyes != null);
        await renderAdminPanel();
        return;
      }
      // تطبیق دستی
      const mm = e.target.closest('[data-mt-man]');
      if(mm){
        /* نام به‌همراه تخصصِ انتخاب‌شده، تا هم‌نام‌ها جدا تطبیق بخورند */
        const a = mtFullName('A');
        const b = mtFullName('B');
        if(!a || !b || nameKey(a) === nameKey(b)){
          showDialog('warn','دو نام لازم است','دو نام متفاوت را از فهرست انتخاب کنید.');
          return;
        }
        saveLink(a, b, mm.dataset.mtMan === '1');
        await renderAdminPanel();
        return;
      }
      // جدا یا یکی کردن «نام + تخصص»
      const sp = e.target.closest('[data-sp-set]');
      if(sp){
        setSplit(sp.dataset.n, sp.dataset.s, sp.dataset.spSet === '1');
        await renderAdminPanel();
        return;
      }
      // ثبت نهایی تغییرها
      const cmt = e.target.closest('[data-mt-commit]');
      if(cmt){
        cmt.disabled = true; cmt.textContent = 'در حال ثبت…';
        const n = await commitDecisions();
        await renderAdminPanel();
        showDialog('ok','ثبت شد',
          toFa(n) + ' تغییر ذخیره شد. از این پس روی همهٔ دستگاه‌ها اعمال می‌شود.');
        return;
      }
      // انصراف از تغییرهای ثبت‌نشده
      const rvt = e.target.closest('[data-mt-revert]');
      if(rvt){
        revertDecisions();
        await renderAdminPanel();
        return;
      }
      const save = e.target.closest('[data-u-save]');
      const lvlBtn = e.target.closest('[data-u-lvl]');
      const reset = e.target.closest('[data-u-reset]');
      const tog = e.target.closest('[data-u-toggle]');
      const app = e.target.closest('[data-u-approve]');
      const rej = e.target.closest('[data-u-reject]');
      const del = e.target.closest('[data-u-del]');
      if(!save && !lvlBtn && !reset && !tog && !app && !rej && !del) return;

      const btn = save || lvlBtn || reset || tog || app || rej || del;
      const name = btn.dataset.uSave || btn.dataset.uLvl || btn.dataset.uReset || btn.dataset.uToggle
                 || btn.dataset.uApprove || btn.dataset.uReject || btn.dataset.uDel;
      const host = btn.closest('[data-user-row]');
      btn.disabled = true;

      try{
        if(save){
          const nmIn = host.querySelector('.u-name');
          const newName = nmIn ? nmIn.value.replace(/\s+/g, ' ').trim() : name;
          let name2 = name;
          if(newName && newName !== name){
            if((peopleRows || []).some(p => nameKey(p.name) === nameKey(newName) && nameKey(p.name) !== nameKey(name))){
              showDialog('warn','این نام هست','کاربری با نام «' + newName + '» از قبل وجود دارد.');
              return;
            }
            const okR = await askConfirm('تغییر نام',
              'نام «' + name + '» به «' + newName + '» عوض شود؟\n\n'
              + 'نام در همهٔ گزارش‌ها، فعالیت‌ها، اسناد دفتر فنی، پیام‌ها و گزارش کارگری هم عوض می‌شود. رمز و عکس سر جایش می‌ماند.',
              'تغییر نام');
            if(!okR) return;
            const rr = await renamePerson(name, newName);
            name2 = newName;
            if(rr.errs.length) showDialog('warn','بخشی عوض نشد', rr.errs.join('\n'));
          }
          const sel = host.querySelector('.u-role');
          const lvl = host.querySelector('.u-level');
          const patch = {role: sel ? sel.value : null};
          if(lvl) patch.level = window.accLvOf(lvl);
          try{ if(lvl) await window.accApply(name2, lvl); }catch(ea){ showDialog('warn', 'تیم بیرونی', friendlyErr(ea)); return; }
          try{
            await savePerson(name2, patch);
          }catch(e1){
            // اگر ستون سطح دسترسی هنوز ساخته نشده باشد
            delete patch.level;
            await savePerson(name2, patch);
          }
          try{ if(patch.role && window.ctrRoleFromUser) await window.ctrRoleFromUser(name2, patch.role); }catch(e3){}
          if(lvl && patch.level == null){
            showDialog('warn','نوع دسترسی ذخیره نشد',
              'سمت ثبت شد ولی ستون «level» در جدول people وجود ندارد. فایل SQL را اجرا کنید.');
            await loadPeople(); renderAdminPanel();
            return;
          }
          showDialog('ok','ثبت شد', (name2 !== name ? 'نام به «' + name2 + '» عوض شد و ' : '')
            + 'سمت و نوع دسترسی ' + name2 + ' به‌روزرسانی شد.');
          await loadPeople();
          try{ if(name2 !== name) renderAdminPanel(); }catch(e3){}
        }
        if(lvlBtn){
          const lvl = host.querySelector('.u-level');
          const L = lvl ? window.accLvOf(lvl) : 3;
          try{ if(lvl) await window.accApply(name, lvl); }catch(ea){ showDialog('warn', 'تیم بیرونی', friendlyErr(ea)); return; }
          try{
            await savePerson(name, {level: L});
            showDialog('ok','نوع دسترسی ثبت شد',
              accNote(name, L));
          }catch(e2){
            showDialog('err','نوع دسترسی ذخیره نشد',
              'ستون «level» در جدول people وجود ندارد. فایل SQL را در Supabase اجرا کنید.');
          }
          await loadPeople();
        }
        if(reset){
          if(confirm('برای ' + name + ' یک رمز موقت تازه ساخته شود؟ رمز فعلی‌اش از کار می‌افتد.')){
            const r = await authRpc('admin_reset_pass', {p_name: name});
            if(r && r.ok === true) pmTempDialog(name, r.temp, 'رمز بازنشانی شد');
            else showDialog('err','بازنشانی نشد', (r && r.reason === 'denied') ? 'نشست ادمین شما روی سرور شناخته نشد. یک بار خارج و دوباره وارد شوید.' : 'سرور پاسخ نداد. اگر به‌روزرسانی امنیتی پایگاه‌داده اجرا نشده، اول آن را اجرا کنید.');
          }
        }
        if(tog){
          const row = personRow(name) || {};
          const next = !(row.active !== false);
          await savePerson(name, {active: next});
          showDialog('ok','انجام شد', name + (next ? ' فعال شد.' : ' غیرفعال شد.'));
        }
        if(app){
          const rowEl = app.closest('[data-user-row]');
          const rl2 = rowEl ? String((rowEl.querySelector('.u-role') || {}).value || '').trim() : '';
          const lvS = rowEl ? rowEl.querySelector('.u-level') : null, lv2 = lvS ? window.accLvOf(lvS) : NaN;
          try{ if(lvS) await window.accApply(name, lvS); }catch(ea){ showDialog('warn', 'تیم بیرونی', friendlyErr(ea)); return; }
          await savePerson(name, {pending:false, active:true, must_change:false,
            role: rl2 || null});
          if(lv2 >= 1 && lv2 <= 6){ try{ await savePerson(name, {level: lv2}); }catch(e3){} }
          // نام تازه به فهرست ورود هم اضافه شود
          const dl = document.getElementById('engineerList');
          if(dl && !Array.from(dl.options).some(o => o.value === name)){
            const o = document.createElement('option'); o.value = name; dl.appendChild(o);
          }
          showDialog('ok','تأیید شد', name + ' فعال شد و با رمزی که هنگام درخواست گذاشته وارد می‌شود. اگر رمزش را ندارد، «بازنشانی رمز» را بزنید تا رمز موقت بگیرد.');
        }
        if(rej){
          if(confirm('درخواست ' + name + ' رد شود؟')){
            await supaFetch('people?name=eq.' + encodeURIComponent(name), {method:'DELETE'});
            showDialog('ok','رد شد','درخواست ' + name + ' حذف شد.');
          }
        }
        if(del){
          if(confirm('کاربر ' + name + ' حذف شود؟ گزارش‌های ثبت‌شده‌اش باقی می‌مانند.')){
            await supaFetch('people?name=eq.' + encodeURIComponent(name), {method:'DELETE'});
            const dl2 = document.getElementById('engineerList');
            if(dl2) Array.from(dl2.options).forEach(o => { if(o.value === name) o.remove(); });
            showDialog('ok','حذف شد', name + ' از فهرست کاربران حذف شد.');
          }
        }
      }catch(err){
        showDialog('err','انجام نشد', friendlyErr(err));
      }
      await renderAdminPanel();
    };
    window.__umClick = umClick;
    box.addEventListener('click', umClick);
    { const dc0 = document.getElementById('dataCenter'); if(dc0 && dc0.dataset.umw !== '1'){ dc0.dataset.umw = '1'; dc0.addEventListener('click', umClick); } };
    }
  }

