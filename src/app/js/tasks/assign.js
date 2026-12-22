  /* ====== ابلاغ v2 ======
     اول نوع: فعالیت عمومی، فعالیت اجرایی، صورت وضعیت یا قرارداد. بعد
     فرم همان نوع، و پس از ثبت، مورد در جای خودش می‌نشیند: عمومی و
     اجرایی در لیست فعالیت، صورت وضعیت و قرارداد در دفتر فنی. */
  const EXEC_SIDE = 'اجرایی';
  const AB_I = {
    gen:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M3.5 19c.9-3 3-4.5 5.5-4.5s4.6 1.5 5.5 4.5"/><path d="M15 15.2c.6-.2 1.3-.3 2-.3 2 0 3.5 1.2 4 3.6"/></svg>',
    exec:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 18.5h19"/><path d="M5 18.5V14a7 7 0 0114 0v4.5"/><path d="M10 7.5V5.5h4v2M12 7v4"/></svg>',
    statement:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l5 5v13a1 1 0 01-1 1H6a1 1 0 01-1-1V4a1 1 0 011-1z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
    contract:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V7z"/><path d="M15 3v4h4M9 17c1.5-2 2.5-2 3.2-.6.5 1 1.3 1.1 2.8-.4M9 9h4"/></svg>',
    ok:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>',
    search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>',
    send:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 13.5l17-7-4 13-4.5-4.5-3 3v-4.5z"/><path d="M12 15l8.5-8.5"/></svg>'
  };
  const AB_TYPES = [
    {k:'general', t:'فعالیت عمومی', d:'یک کار برای چند نفر؛ هر کس فعالیت خودش را می‌گیرد', where:'لیست فعالیت هر گیرنده', ic: AB_I.gen, c:'ok', ok: () => canSendGeneral()},
    {k:'exec', t:'فعالیت اجرایی', d:'کار کارگاهی با یک یا دو مسئول و موقعیت', where:'لیست فعالیت، بخش فعالیت‌های اجرایی', ic: AB_I.exec, c:'warn', ok: () => canSendGeneral()},
    {k:'statement', t:'صورت وضعیت', d:'ثبت صورت وضعیت تازه با مسئول و بررسی‌کننده‌ها', where:'دفتر فنی، بخش صورت وضعیت', ic: AB_I.statement, c:'sky', ok: () => can('write.adm') && (!window.docNewOk || window.docNewOk('statement'))},
    {k:'contract', t:'قرارداد', d:'ثبت قرارداد تازه با طرف قرارداد و مبلغ', where:'دفتر فنی، بخش قراردادها', ic: AB_I.contract, c:'vio', ok: () => can('write.adm') && (!window.docNewOk || window.docNewOk('contract'))}
  ];
  const abState = {type:'general', picked:[], q:'', busy:false, done:null};
  const abTypes = () => AB_TYPES.filter(x => x.ok());
  function abHtml(){
    const T0 = abTypes();
    if(!T0.some(x => x.k === abState.type)) abState.type = (T0[0] || {}).k || 'general';
    return '<div class="ab-types" role="tablist">' + T0.map(x =>
        '<button type="button" class="ab-t c-' + x.c + (abState.type === x.k ? ' on' : '') + '" data-abtype="' + x.k + '">'
        + '<span class="ab-ti">' + x.ic + '</span><span class="ab-tt"><b>' + x.t + '</b><small>' + x.d + '</small></span>'
        + '<i class="ab-tk">' + AB_I.ok + '</i></button>').join('') + '</div>'
      + '<div class="ab-form" id="abForm">' + abFormHtml() + '</div>';
  }
  function abPeopleHtml(){
    const q = String(abState.q || '').trim(), on = new Set(abState.picked.map(nameKey));
    const names = allPeopleNames().filter(n => !q || (n + ' ' + (roleOf(n) || '')).indexOf(q) !== -1);
    return names.length ? names.map(n => '<button type="button" class="ab-p' + (on.has(nameKey(n)) ? ' on' : '') + '" data-abp="' + esc(n) + '">'
        + '<span class="ab-pa">' + avatarHtml(n, '', true) + '</span><span class="ab-pt"><b>' + esc(n) + '</b>' + (roleOf(n) ? '<small>' + esc(roleOf(n)) + '</small>' : '') + '</span>'
        + '<i class="ab-pk">' + AB_I.ok + '</i></button>').join('')
      : '<div class="ab-empty">کسی با این نام پیدا نشد.</div>';
  }
  function abSelHtml(){
    const ex = abState.type === 'exec';
    if(!abState.picked.length) return '<span class="ab-none">' + (ex ? 'مسئول اول و (اختیاری) مسئول دوم را انتخاب کنید' : 'هنوز کسی انتخاب نشده') + '</span>';
    return abState.picked.map((n, i) => '<span class="ab-s">' + avatarHtml(n, 'xs', true) + '<span>' + (ex ? '<u>' + (i ? 'مسئول دوم' : 'مسئول اول') + '</u>' : '') + esc(n) + '</span>'
      + '<button type="button" data-abrm="' + esc(n) + '" aria-label="برداشتن">' + AB_I.x + '</button></span>').join('');
  }
  function abFormHtml(){
    const t = abState.type, T1 = AB_TYPES.find(x => x.k === t) || AB_TYPES[0];
    if(abState.done) return abDoneHtml();
    if(t === 'statement' || t === 'contract'){
      return '<div class="ab-card ab-adm">'
        + '<div class="ab-step"><i>' + T1.ic + '</i><b>مشخصات ' + T1.t + '</b><span class="ab-where">می‌نشیند در: ' + T1.where + '</span></div>'
        + '<div class="rv adm-k adm-' + t + ' nf open ab-admf" data-new-kind="' + t + '" data-persist="1"><div class="nf-body">' + admEditHtml(t, {}, 'new') + '</div></div>'
        + '</div>';
    }
    const ex = t === 'exec', today = todayShamsi();
    const qd = [['0','امروز'],['1','فردا'],['3','۳ روز'],['7','یک هفته'],['14','دو هفته'],['30','یک ماه']];
    return '<div class="ab-card">'
      + '<div class="ab-step"><i>۱</i><b>چه کاری؟</b><span class="ab-where">می‌نشیند در: ' + T1.where + '</span></div>'
      + '<input type="text" class="ab-title" id="abTitle" placeholder="' + (ex ? 'مثلاً: اجرای بتن‌ریزی سقف طبقهٔ ۴' : 'مثلاً: تحویل چک‌لیست ایمنی هفتگی') + '" autocomplete="off">'
      + '<textarea class="ab-note" id="abNote" rows="2" placeholder="' + (ex ? 'شرح (اختیاری؛ به‌عنوان اولین نظر ثبت می‌شود)' : 'شرح یا توضیح (اختیاری)') + '"></textarea>'
      + '</div>'
      + '<div class="ab-card">'
      + '<div class="ab-step"><i>۲</i><b>' + (ex ? 'مسئول' : 'به چه کسانی؟') + '</b><span class="ab-cnt" id="abCnt">' + (abState.picked.length ? toFa(abState.picked.length) + ' نفر' : '') + '</span>'
      +   (ex ? '' : '<span class="ab-qa"><button type="button" data-aball="1">همه</button><button type="button" data-abnone="1">هیچ‌کس</button></span>') + '</div>'
      + '<div class="ab-sel" id="abSel">' + abSelHtml() + '</div>'
      + '<label class="ab-q">' + AB_I.search + '<input type="search" id="abQ" placeholder="جست‌وجوی نام یا سمت…" value="' + esc(abState.q) + '" autocomplete="off"></label>'
      + '<div class="ab-pp" id="abPP">' + abPeopleHtml() + '</div>'
      + '</div>'
      + '<div class="ab-card">'
      + '<div class="ab-step"><i>۳</i><b>کِی و کجا؟</b></div>'
      + '<div class="ab-qd">' + qd.map(([d, l]) => '<button type="button" data-abdue="' + d + '">' + l + '</button>').join('') + '</div>'
      + '<div class="ab-grid">'
      +   '<div class="field"><label for="abStart">تاریخ ابلاغ</label><input type="text" id="abStart" class="date-in" value="' + esc(today) + '"></div>'
      +   '<div class="field"><label for="abDue">موعد اتمام</label><input type="text" id="abDue" class="date-in" placeholder="بدون موعد"></div>'
      +   (ex ? '<div class="field ab-flr"><label for="abFloor">طبقه</label><select id="abFloor" data-flp="1"><option value="">از روی محل کارکرد</option>'
              + flOptions('')
              + '<option value="ALL">کل ساختمان / چند طبقه</option></select></div>' : '')
      +   (ex ? '<div class="field ab-cat"><label for="abCat">رشته</label><select id="abCat"><option value="">—</option>' + tkCatsAll().map(c => '<option>' + esc(c) + '</option>').join('') + '</select></div>' : '')
      +   '<div class="field ab-pos"><label for="abPos">' + (ex ? 'محل کارکرد' : 'موقعیت') + '</label><input type="text" id="abPos" placeholder="' + (ex ? 'مثل گزارش روزانه: B4، 501، North Façade' : 'اختیاری') + '" data-list="zoneList" autocomplete="off"></div>'
      + '</div></div>'
      + '<div class="ab-bar"><span class="ab-sum" id="abSum">' + abSumText() + '</span>'
      +   '<button type="button" class="ab-send" id="abSend"' + (abState.busy ? ' disabled' : '') + '>' + AB_I.send + '<span>' + (abState.busy ? 'در حال ابلاغ…' : 'ابلاغ') + '</span></button></div>';
  }
  function abSumText(){
    const n = abState.picked.length, ex = abState.type === 'exec';
    const due = normDate((document.getElementById('abDue') || {}).value || '');
    if(!n) return ex ? 'مسئول را انتخاب کنید' : 'گیرنده‌ها را انتخاب کنید';
    return (ex ? 'فعالیت اجرایی برای ' + abState.picked.map(x => esc(String(x).replace(/^(آقای|خانم|مهندس|دکتر)\s+/, ''))).join(' و ') : 'ابلاغ به <b>' + toFa(n) + '</b> نفر')
      + (due ? ' · موعد <b>' + esc(taskDate(due) || toFa(due)) + '</b>' : ' · بدون موعد');
  }
  function abDoneHtml(){
    const d = abState.done;
    return '<div class="ab-done"><span class="ab-dk">' + AB_I.ok + '</span><b>' + esc(d.title) + '</b><p>' + d.msg + '</p>'
      + '<div class="ab-da"><button type="button" class="ab-send" data-abagain="1">' + AB_I.send + '<span>ابلاغ بعدی</span></button>'
      + '<button type="button" class="ab-ghost" data-abview="' + d.view + '">' + d.viewLabel + '</button></div></div>';
  }
  function abPaint(part){
    const host = document.getElementById('abHost');
    if(!host) return;
    if(part === 'people'){
      const pp = document.getElementById('abPP'); if(pp) pp.innerHTML = abPeopleHtml();
      const sl = document.getElementById('abSel'); if(sl) sl.innerHTML = abSelHtml();
      const c = document.getElementById('abCnt'); if(c) c.textContent = abState.picked.length ? toFa(abState.picked.length) + ' نفر' : '';
      const s = document.getElementById('abSum'); if(s) s.innerHTML = abSumText();
      return;
    }
    host.innerHTML = abHtml();
  }
  async function abSendTask(){
    const v = id => String((document.getElementById(id) || {}).value || '').trim();
    const title = v('abTitle'), ex = abState.type === 'exec', who = abState.picked.slice();
    if(!title){ needField(document.getElementById('abTitle'), 'بنویسید چه کاری باید انجام شود'); return; }
    if(!who.length){ showDialog('warn', ex ? 'مسئول انتخاب نشده' : 'گیرنده‌ای انتخاب نشده', ex ? 'مسئول این فعالیت را انتخاب کنید.' : 'دست‌کم یک نفر را انتخاب کنید.'); return; }
    const start = normDate(v('abStart')) || todayShamsi(), due = normDate(v('abDue')) || null, note = v('abNote') || null, pos = v('abPos') || null;
    if(due && faToDate(due) < faToDate(start)){ showDialog('warn','موعد نادرست','موعد اتمام پیش از تاریخ ابلاغ است.'); return; }
    abState.busy = true; const b = document.getElementById('abSend'); if(b){ b.disabled = true; b.lastChild.textContent = 'در حال ابلاغ…'; }
    try{
      if(ex) await createExec(who, title, start, due, note, pos, v('abFloor'), v('abCat'));
      else await createGeneral(who, title, start, due, note, pos);
      clearNetCache();
      if(typeof tasksLoaded !== 'undefined') tasksLoaded = false;
      abState.done = {title, view:'tasks', viewLabel:'مشاهده در لیست فعالیت',
        msg: ex ? 'در «فعالیت‌های اجرایی» لیست فعالیت نشست و به ' + who.map(esc).join(' و ') + ' اعلان رفت.'
                : 'برای ' + toFa(who.length) + ' نفر جداگانه ثبت شد، در لیست فعالیت هرکدام نشست و اعلانش رفت.'};
      abState.picked = []; abState.q = '';
      try{ loadGeneralList('genListBodyPf'); }catch(e){}
      try{ if(profileState.genCal) profileState.genCal.ym = null; }catch(e){}
    }catch(err){ showDialog('err','ابلاغ انجام نشد', friendlyErr(err)); }
    abState.busy = false;
    abPaint();
  }
  /* فعالیت اجرایی: یک ردیف با یک یا دو مسئول؛ شرح، اولین نظرش می‌شود */
  async function createExec(owners, title, startFa, dueFa, note, pos, floor, cat, ctr){
    const me = activeUserName();
    const row = {title, owner1: owners[0], owner2: owners[1] || null, side: String(ctr || '').trim() || EXEC_SIDE, position: pos || null,
      start_date: startFa || todayShamsi(), due_date: dueFa || null};
    if(floor && await probeTaskFloorCol()) row.floor = floor;
    if(cat && await probeTaskPlanCol()) row.category = cat;
    let made = null;
    try{ made = await supaFetch('tasks', {method:'POST', body:[Object.assign({created_by: me}, row)], prefer:'return=representation'}); }
    catch(e1){ made = await supaFetch('tasks', {method:'POST', body:[row], prefer:'return=representation'}); }
    const id = made && made[0] && made[0].id;
    const msg = 'فعالیت اجرایی از سوی ' + (me || '—') + ' به شما ابلاغ شد.' + (dueFa ? '\nموعد اتمام: ' + taskDate(dueFa) : '') + (floor ? '\nطبقه: ' + (floor === 'ALL' ? 'کل ساختمان' : floorLabel(floor)) : '') + (pos ? '\nمحل کارکرد: ' + pos : '');
    try{ await supaFetch('nudges', {method:'POST', body: owners.filter(n => nameKey(n) !== nameKey(me)).map(n => ({date_fa: startFa || todayShamsi(), from_name: me, to_name: n,
      kind:'task', item_id: id || null, title, message: msg, seen:false}))}); }catch(e){}
    if(id && note){ try{ await nudgeTo(owners[0] === me ? '' : owners[0], COMMENT_KIND, 'task' + CM_SEP + '' + CM_SEP + title, note, id, {from: me}); }catch(e){} }
    return made;
  }
  /* صورت وضعیت و قرارداد: همان فرم دفتر فنی، ولی بی‌واسطه ثبت می‌شود */
  async function abSaveAdm(host, btn){
    const ao = document.getElementById('admOwner');
    if(ao && !ao.value.trim()) ao.value = activeUserName();
    const kind = host.dataset.newKind;
    const v = admValues(kind, host);
    const ttl = (kind === 'contract' ? v['عنوان قرارداد'] : v['نام قرارداد']) || '';
    host.dataset.persist = '1';
    btn.disabled = true;
    /* همان مسیر دفتر فنی: اعتبارسنجی، یادگیری فهرست‌ها و ثبت بی‌درنگ */
    await saveNewAdmin(host, btn);
    if(!host.querySelector('.queued-note')){ btn.disabled = false; return; }   // فرم کامل نبود
    clearNetCache();
    const T1 = AB_TYPES.find(x => x.k === kind);
    abState.done = {title: ttl || T1.t, view:'admin', viewLabel:'مشاهده در دفتر فنی', msg: T1.t + ' ثبت شد و در ' + T1.where + ' نشست.'};
    abPaint();
  }
  document.addEventListener('click', e => {
    const t = e.target;
    if(!t.closest || !t.closest('#abHost')) return;
    const ty = t.closest('[data-abtype]');
    if(ty){ if(abState.type !== ty.dataset.abtype){ abState.type = ty.dataset.abtype; abState.picked = abState.type === 'exec' ? abState.picked.slice(0, 2) : abState.picked; abState.done = null; abPaint(); } return; }
    const p = t.closest('[data-abp]');
    if(p){
      const n = p.dataset.abp, i = abState.picked.findIndex(x => nameKey(x) === nameKey(n));
      if(i !== -1) abState.picked.splice(i, 1);
      else{ if(abState.type === 'exec' && abState.picked.length >= 2) abState.picked.splice(1, 1); abState.picked.push(n); }
      abPaint('people'); return;
    }
    const rm = t.closest('[data-abrm]'); if(rm){ abState.picked = abState.picked.filter(x => nameKey(x) !== nameKey(rm.dataset.abrm)); abPaint('people'); return; }
    if(t.closest('[data-aball]')){ abState.picked = allPeopleNames().slice(); abPaint('people'); return; }
    if(t.closest('[data-abnone]')){ abState.picked = []; abPaint('people'); return; }
    const dd = t.closest('[data-abdue]');
    if(dd){
      const st = normDate((document.getElementById('abStart') || {}).value || '') || todayShamsi();
      const due = document.getElementById('abDue'); if(due) due.value = faAddDays(toFa(st), parseInt(dd.dataset.abdue, 10));
      document.querySelectorAll('#abHost [data-abdue]').forEach(x => x.classList.toggle('on', x === dd));
      const s = document.getElementById('abSum'); if(s) s.innerHTML = abSumText();
      return;
    }
    if(t.closest('#abSend')){ if(!abState.busy) abSendTask(); return; }
    if(t.closest('[data-abagain]')){ abState.done = null; abPaint(); return; }
    const vw = t.closest('[data-abview]');
    if(vw){ const pm = document.getElementById('profileModal'); if(pm) pm.hidden = true; try{ switchTab(vw.dataset.abview); }catch(e2){} return; }
    const sv = t.closest('.ab-admf button[data-save]');
    if(sv){ e.preventDefault(); e.stopPropagation(); abSaveAdm(sv.closest('[data-new-kind]'), sv); return; }
    const cx = t.closest('.ab-admf button[data-cancel]');
    if(cx){ e.preventDefault(); e.stopPropagation(); abPaint(); return; }
  }, true);
  document.addEventListener('input', e => {
    if(!e.target) return;
    if(e.target.id === 'abQ'){ abState.q = e.target.value; clearTimeout(abPaint.__t); abPaint.__t = setTimeout(() => { const pp = document.getElementById('abPP'); if(pp) pp.innerHTML = abPeopleHtml(); }, 120); }
    if(e.target.id === 'abDue' || e.target.id === 'abStart'){ const s = document.getElementById('abSum'); if(s) s.innerHTML = abSumText(); }
  });
  document.addEventListener('change', e => { if(e.target && (e.target.id === 'abDue' || e.target.id === 'abStart')){ const s = document.getElementById('abSum'); if(s) s.innerHTML = abSumText(); } });

