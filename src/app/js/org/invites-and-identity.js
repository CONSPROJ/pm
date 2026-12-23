  /* ====== دعوت‌ها و درخواست‌ها — یک‌جا برای هر چیزی که منتظر تأیید یا دعوت است ======
     درخواست حساب (از صفحهٔ ورود)، دعوت‌های فرستاده‌شدهٔ همین پروژه، دعوت عضو تازه، درخواست جایگاه چارت، درخواست دسترسی، افراد پیشنهادی و جایگاه‌های منتظر حساب.
     پذیرش هر عضو تازه، از هر راهی، با همان یک فرم است و تأییدکننده طرف، تیم و سمت را همان‌جا تعیین می‌کند (هیچ دسترسی‌ای خودکار داده نمی‌شود). */
  function invPid(){ try{ return localStorage.getItem('siteLogM.project.v1') || 'p1'; }catch(e){ return 'p1'; } }
  window.invHubCount = () => { let n = 0; try{ n += (window.__peopleAll || []).filter(p => p.pending).length; }catch(e){} try{ n += og.req ? og.req.size : 0; n += og.prop ? og.prop.size : 0; n += ogSlotMatches().length; }catch(e){} try{ n += window.askCount(); }catch(e){} return n; };
  /* pid: پروژه‌ای که عضو به آن اضافه می‌شود (خالی = پروژهٔ فعلی). کسی که فقط «ویرایش پروژه» دارد، حساب موجود را دعوت می‌کند */
  /* rq: پذیرش یک درخواست در همان فرم: {src: 'pend' (درخواست حساب) یا 'prop' (پیشنهاد عضو), n: نام} */
  window.invHubOpen = async function(tab, pid0, rq){
    const full = ogCanEdit(), P = () => pid0 || invPid(), pjN = () => (PJ.all.get(P()) || {}).name || '';
    if(!full && !(pid0 && canAny('pj.edit'))) return;
    try{ await Promise.all([ogReqLoad(true), onbLoad(true), loadPeople(true)]); }catch(e){}
    const st = {tab: tab || 'req', addMode: full ? 'new' : 'old', rq: null}, hasAcc = n => (window.__peopleAll || []).find(p => !p.pending && nameKey(p.name) === nameKey(n));
    /* src: pend درخواست حساب · prop پیشنهاد سرپرست تیم · mem کسی که دعوت شده ولی هنوز حساب ندارد (سمت و دسترسی‌اش همان است که در دعوت آمده) */
    const rqSet = (src, n) => { if(src === 'mem'){ const x = (window.pjMembersOf ? window.pjMembersOf(P()) : []).find(v => nameKey(v.name) === nameKey(n)); if(!x || hasAcc(n)) return; st.tab = 'new'; st.rq = {src, m: x, n: x.name, rl: x.role || '', d: 'دعوت‌شده به این پروژه' + (x.role ? ' با سمت ' + x.role : '') + ' · هنوز حساب ندارد'}; return; }
      const p = (window.__peopleAll || []).find(x => x.pending && nameKey(x.name) === nameKey(n)), q = og.prop && og.prop.get(nameKey(n)); if(src === 'pend' ? !p : !q) return;
      const a = src === 'prop' ? hasAcc(n) : null; st.tab = 'new';
      st.rq = src === 'pend' ? {src, n: p.name, rl: p.role || '', d: 'درخواست حساب از صفحهٔ ورود' + (p.role ? ' · سمتی که خودش نوشته: ' + p.role : '')}
        : {src, n: a ? a.name : q.n, q, acc: !!a, rl: q.rl || (a && ogRoleOf(a.name)) || '', mob: q.mob || '', org: q.org || '', ot: q.ot || '', d: ['پیشنهاد ' + (q.by || ''), q.org ? 'عضو تیم «' + q.org + '»' : ONB_REL[q.rel] || '', a ? 'حساب دارد' : 'حساب ندارد', q.mob ? toFa(q.mob) : ''].filter(Boolean).join(' · ')}; };
    if(rq) rqSet(rq.src, rq.n);
    const m = st.rq && st.rq.m ? fxModal('invHubM', 'ساخت حساب', 'سمت و دسترسی همان است که هنگام دعوت تعیین کردید.', '', true) : fxModal('invHubM', 'دعوت‌ها و درخواست‌ها', 'هر چیزی که منتظر تأیید شماست یا دعوتش رفته؛ حساب برای همهٔ پروژه‌ها یکی است و پروژه فقط عضویت می‌دهد.', '', true);
    const B = m.querySelector('.fx-bd');
    const paint = () => {
      try{ if(pjSt.v === 'mem' && document.querySelector('#pjModal:not([hidden]) #pjBody')) pjPaint(); }catch(e){}   // فهرست اعضای پشت همین پنجره هم تازه می‌شود
      const pid = P(), pend = (window.__peopleAll || []).filter(p => p.pending), mem = window.pjMembersOf ? window.pjMembersOf(pid) : [], invs = mem.filter(x => x.state === 'دعوت');
      const nReq = window.invHubCount();
      const tabs = [['req', 'منتظر تأیید', nReq], ['inv', 'دعوت‌های فرستاده‌شده', invs.length], ['new', 'افزودن عضو', 0]].slice(full ? 0 : 1);
      let h = st.rq && st.rq.m ? '' : '<div class="ivh-tabs">' + tabs.map(([k, t, n]) => '<button type="button" class="' + (st.tab === k ? 'on' : '') + '" data-ivtab="' + k + '">' + t + (n ? '<u>' + toFa(n) + '</u>' : '') + '</button>').join('') + '</div>';
      if(st.tab === 'req'){
        h += pend.length ? '<div class="ogq"><div class="ogq-h"><b>درخواست حساب</b><span>' + toFa(pend.length) + '</span><small>از صفحهٔ ورود؛ هنگام تأیید، تیم، سمت و دسترسی را تعیین می‌کنید.' + (pid !== 'p1' ? ' و به همین پروژه دعوت می‌شود' : '') + '. دسترسی از روی سمت تعیین می‌شود.</small></div>'
          + pend.map(p => '<div class="ogq-r">' + avatarHtml(p.name, 'sm', true) + '<span><b>' + esc(p.name) + '</b><small>' + esc(p.role || 'بدون سمت') + '</small>' + (window.idPendHtml ? window.idPendHtml(p.name) : '') + '</span>'
            + '<button type="button" class="dz-b pri" data-ivacc="' + esc(p.name) + '">بررسی و تأیید</button><button type="button" class="dz-b" data-ivrej="' + esc(p.name) + '">رد</button></div>').join('') + '</div>' : '';
        h += ogReqListHtml() + window.askListHtml() + onbPropHtml();
        if(!nReq) h += '<div class="ivh-empty"><b>چیزی منتظر تأیید نیست</b><small>درخواست‌های حساب، دسترسی، جایگاه چارت و افراد پیشنهادی این‌جا می‌آیند.</small></div>';
      }else if(st.tab === 'inv'){
        let isA = false; try{ isA = isAdminUser(); }catch(e){}
        /* مدیر می‌تواند دعوت‌ها را خودش تأیید کند (عضو فعال بی‌انتظار پذیرش) */
        if(invs.length && isA) h += '<div class="ivh-bulk"><small>' + toFa(invs.length) + ' دعوت منتظر پذیرش</small><button type="button" class="mini go" data-ivactall="1">تأیید همه و عضویت مستقیم</button></div>';
        h += invs.length ? '<div class="ivh-l">' + invs.map(x => '<div class="ivh-r">' + avatarHtml(x.name, 'sm', true) + '<span><b>' + esc(x.name) + '</b><small>' + esc([x.role || 'بدون سمت', LEVEL_SHORT[x.level] || '', x.by ? 'دعوت از ' + x.by : ''].filter(Boolean).join(' · ')) + '</small></span><em>منتظر پذیرش</em>'
            + (isA ? '<button type="button" class="mini go" data-ivact="' + esc(x.name) + '">تأیید عضویت</button>' : '')
            + '<button type="button" class="mini" data-ivresend="' + esc(x.name) + '">یادآوری</button><button type="button" class="mini bad" data-ivcancel="' + esc(x.name) + '">لغو دعوت</button></div>').join('') + '</div>'
          : '<div class="ivh-empty"><b>دعوت بی‌پاسخی نیست</b><small>هر کس دعوت را بپذیرد عضو فعال پروژه می‌شود و در اولین ورود فرم تکمیل اطلاعاتش باز می‌شود.</small></div>';
      }else{
        const A = (window.listNamesAll ? window.listNamesAll() : []).filter(n => !mem.some(x => nameKey(x.name) === nameKey(n) && x.state === 'فعال'));
        const pos = ogPositions().filter(x => !x.off).map(x => x.n);
        /* افزودن عضو در یک قدم (مثل سامانه‌های بزرگ): نام → نوع دسترسی و تیم → سمت. حساب نداشت؟ همین‌جا ساخته می‌شود و رمز موقت یک بار نشان داده می‌شود.
           پروژهٔ اصلی: عضو مستقیم؛ پروژهٔ دیگر: حساب تازه عضو مستقیم، حساب موجود دعوت می‌گیرد */
        /* افزودن عضو: دو حالت «شخص تازه» (مشخصات کامل و الزامی) و «حساب موجود»؛ بعد «دسترسی در این پروژه» */
        const isAdm = (function(){ try{ return isAdminUser(); }catch(e){ return false; } })(), mode = st.addMode || 'new', R = st.rq;
        const F = (k, t, req, inner, wide) => '<label class="ivf' + (wide === 1 ? ' w' : wide === 2 ? ' s2' : '') + '"><u>' + t + (req ? ' <i>*</i>' : '') + '</u>' + inner + '</label>';
        const inp = (k, ph, type) => '<input data-ivf="' + k + '" type="' + (type || 'text') + '" placeholder="' + ph + '" autocomplete="off"' + (type === 'tel' ? ' dir="ltr" inputmode="tel"' : type === 'email' ? ' dir="ltr"' : '') + '>';
        h += '<div class="ivh-new ivx">'
          + (R ? '<div class="ivx-rq">' + avatarHtml(R.n, 'md', true) + '<span><b>' + esc(R.n) + '</b><small>' + esc(R.d) + '</small></span>' + (R.m ? '' : '<button type="button" class="mini" data-ivback="1">برگشت به فهرست</button>') + '</div>' : '<div class="ivx-seg"' + (full ? '' : ' hidden') + '><button type="button" data-ivmode="new" class="' + (mode === 'new' ? 'on' : '') + '">شخص تازه</button><button type="button" data-ivmode="old" class="' + (mode === 'old' ? 'on' : '') + '">حساب موجود</button></div>'
          +   '<section class="ivx-s"><h5>مشخصات</h5><div class="ivx-g">'
          + (mode === 'new'
              ? F('ttl', 'عنوان', 0, '<select data-ivf="ttl">' + UM_TITLES.map(t => '<option value="' + esc(t) + '">' + esc(t || 'بدون عنوان') + '</option>').join('') + '</select>', 2)
                + F('fn', 'نام', 1, inp('fn', 'مثلاً رضا'), 2) + F('ln', 'نام خانوادگی', 1, inp('ln', 'مثلاً مرادی'), 2)
                + F('mob', 'تلفن همراه', 1, inp('mob', '۰۹۱۲ …', 'tel')) + F('mail', 'ایمیل', 0, inp('mail', 'name@example.com', 'email'))
                + F('org', 'شرکت یا سازمان', 0, inp('org', 'برای تیم بیرونی خودکار از نام تیم')) + F('disc', 'رشته / تخصص', 0, '<select data-ivf="disc"><option value="">—</option>' + ONB_DISC.map(d => '<option>' + esc(d) + '</option>').join('') + '</select>')
              : F('n', 'حساب', 1, '<input data-ivn="1" list="ivhAcc" placeholder="جست‌وجوی نام حساب…" autocomplete="off"><datalist id="ivhAcc">' + A.map(a => '<option value="' + esc(a) + '">').join('') + '</datalist>', 1))
          + '</div></section>')
          + (R && R.m ? '<section class="ivx-s"><h5>تماس</h5><div class="ivx-g">' + F('mob', 'تلفن همراه', 0, inp('mob', '۰۹۱۲ …', 'tel')) + F('mail', 'ایمیل', 0, inp('mail', 'name@example.com', 'email')) + '</div></section>' : '<section class="ivx-s"><h5>دسترسی در این پروژه</h5><div class="ivx-g">'
          + F('acc', 'نوع دسترسی', 1, '<span class="lv-selw"><select data-ivl="1">' + (R && !R.acc ? '<option value="">— انتخاب کنید —</option>' : '') + (pid === invPid() ? window.lvOptGroups(R && R.acc ? levelOf(R.n) : 3, R && R.acc ? R.n : true) : window.lvOptGroups(3)) + '</select><button type="button" class="lv-help" data-lvguide="1">؟</button></span>', 1)
          + F('rl', 'سمت', 0, '<input data-ivr="1" list="ivhPos" value="' + esc(R ? R.rl : '') + '" placeholder="انتخاب از سمت‌های پروژه…" autocomplete="off"><datalist id="ivhPos">' + pos.map(x => '<option value="' + esc(x) + '">').join('') + '</datalist>', 1)
          + '</div>' + (pid !== invPid() ? '<small class="ivx-n">برای عضو تیم بیرونی (مشاور، پیمانکار، کارفرما)، اول وارد همان پروژه شوید تا تیمش را انتخاب کنید.</small>' : '') + (pid !== 'p1' && isAdm && (!R || R.acc) ? '<label class="ivh-auto"><input type="checkbox" data-ivauto="1" checked><span>عضویت مستقیم، بی‌نیاز به پذیرش دعوت</span></label>' : '') + '</section>')
          + '<div class="ivh-na"><small>' + (R && R.src === 'pend' ? 'شخص با رمزی که خودش گذاشته وارد می‌شود و فقط همین دسترسی را می‌گیرد.' : mode === 'new' && !(R && R.acc) ? 'حساب ساخته می‌شود و رمز موقت یک بار به شما نشان داده می‌شود؛ شخص بار اول رمزش را عوض می‌کند.' : pid === 'p1' ? 'سمت و دسترسی همین حساب به‌روز می‌شود.' : 'حساب موجود به این پروژه اضافه می‌شود.') + '</small><button type="button" class="mini go" data-ivsend="1">' + (R ? R.m ? 'ساخت حساب' : 'تأیید عضویت' : mode === 'new' ? 'ساخت حساب و افزودن' : 'افزودن') + '</button></div></div>';
      }
      B.innerHTML = h;
      /* پذیرش درخواست: نوع دسترسی را مدیر انتخاب می‌کند؛ اگر نمایندهٔ یک تیم معرفی کرده، همان تیم آماده است */
      if(st.tab === 'new' && st.rq && !st.rq.acc && !st.rq.m){ const R = st.rq, s = B.querySelector('[data-ivl]'); s.value = R.org && s.querySelector('option[value="x:' + R.ot + '"]') ? 'x:' + R.ot : '';
        if(s.value){ s.dispatchEvent(new Event('change', {bubbles: true})); const c = B.querySelector('.acx-co'); if(c){ if(!Array.from(c.options).some(o => o.value === R.org)) c.lastElementChild.insertAdjacentHTML('beforebegin', '<option>' + esc(R.org) + '</option>'); c.value = R.org; } } }
    };
    paint();
    /* نام موجود است یا حساب تازه؟ */
    B.addEventListener('input', e => { if(!e.target.matches('[data-ivn]')) return; const h = B.querySelector('[data-ivhint]'); if(!h) return; const v = e.target.value.trim(); const A = window.listNamesAll ? window.listNamesAll() : [];
      const hit = v && A.find(a => nameKey(a) === nameKey(v)); h.textContent = !v ? '' : hit ? 'حساب موجود' + (P() === 'p1' ? '؛ سمت و دسترسی‌اش به‌روز می‌شود' : '؛ به این پروژه دعوت می‌شود') : 'حساب تازه ساخته می‌شود و رمز موقت یک بار به شما نشان داده می‌شود'; h.classList.toggle('new', !!v && !hit); });
    B.addEventListener('click', async e => {
      const t = e.target;
      const tb = t.closest('[data-ivtab]'); if(tb || t.closest('[data-ivback]')){ st.tab = tb ? tb.dataset.ivtab : 'req'; st.rq = null; paint(); return; }
      const ac = t.closest('[data-ivacc]'); if(ac){ rqSet('pend', ac.dataset.ivacc); paint(); return; }
      const ak = t.closest('[data-askok], [data-askno]'); if(ak){ ak.disabled = true; try{ await window.askAnswer(ak.dataset.n, ak.dataset.m, 'askok' in ak.dataset); shrToast('askok' in ak.dataset ? 'دسترسی داده شد' : 'درخواست رد شد'); paint(); }catch(er){ ak.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(er)); } return; }
      const rj = t.closest('[data-ivrej]'); if(rj){ const n = rj.dataset.ivrej; if(!(await askConfirm('رد درخواست', 'درخواست حساب «' + n + '» رد و حذف شود؟', 'رد'))) return;
        try{ await supaFetch('people?name=eq.' + encodeURIComponent(n) + '&pending=eq.true', {method: 'DELETE'}); await loadPeople(true); paint(); }catch(er){ showDialog('err', 'انجام نشد', friendlyErr(er)); } return; }
      const ac2 = t.closest('[data-ivact], [data-ivactall]'); if(ac2){ ac2.disabled = true; const pid = P(), L = ac2.dataset.ivact ? [ac2.dataset.ivact] : (window.pjMembersOf ? window.pjMembersOf(pid) : []).filter(x => x.state === 'دعوت').map(x => x.name);
        try{ for(const n of L){ await window.pjMemSet(pid, n, {state: 'فعال'}); await nudgeTo(n, 'دعوت پروژه', 'عضویت شما در پروژهٔ «' + pjN() + '» فعال شد', 'از «پروژه‌ها» وارد شوید.', pid).catch(() => {}); }
          shrToast(toFa(L.length) + ' نفر عضو پروژه شد'); paint(); }catch(er){ ac2.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(er)); } return; }
      const rs = t.closest('[data-ivresend]'); if(rs){ const n = rs.dataset.ivresend; try{ await nudgeTo(n, 'دعوت پروژه', 'یادآوری دعوت به پروژهٔ «' + pjN() + '»', 'برای پذیرش، از «پروژه‌ها» دعوت را بپذیرید.', P()); shrToast('یادآوری رفت'); }catch(er){} return; }
      const cn = t.closest('[data-ivcancel]'); if(cn){ const n = cn.dataset.ivcancel; if(!(await askConfirm('لغو دعوت', 'دعوت «' + n + '» لغو شود؟', 'لغو دعوت'))) return; try{ await window.pjMemDel(P(), n); paint(); }catch(er){ showDialog('err', 'انجام نشد', friendlyErr(er)); } return; }
      const md = t.closest('[data-ivmode]'); if(md){ st.addMode = md.dataset.ivmode; paint(); return; }
      const sd = t.closest('[data-ivsend]'); if(sd){ const A = window.listNamesAll ? window.listNamesAll() : [], fv = k => String((B.querySelector('[data-ivf="' + k + '"]') || {}).value || '').trim().replace(/\s+/g, ' ');
        const R = st.rq, pend = !!R && R.src === 'pend', newMode = !R && (st.addMode || 'new') === 'new';
        let n0 = R ? R.n : newMode ? [fv('ttl'), fv('fn'), fv('ln')].filter(Boolean).join(' ') : String((B.querySelector('[data-ivn]') || {}).value || '').trim().replace(/\s+/g, ' ');
        let n = A.find(a => nameKey(a) === nameKey(n0)); const isNew = newMode || (!!R && !pend && !n), fresh = isNew || pend;
        if(newMode){
          if(!fv('fn')){ try{ needField(B.querySelector('[data-ivf="fn"]'), 'نام را بنویسید'); }catch(er){} return; }
          if(!fv('ln')){ try{ needField(B.querySelector('[data-ivf="ln"]'), 'نام خانوادگی را بنویسید'); }catch(er){} return; }
          const mob = toEn(fv('mob')).replace(/[\s-]/g, ''); if(!/^(\+98|0098|0)?9\d{9}$/.test(mob)){ try{ needField(B.querySelector('[data-ivf="mob"]'), 'شمارهٔ همراه درست نیست (مثلاً ۰۹۱۲۳۴۵۶۷۸۹)'); }catch(er){} return; }
          if(fv('mail') && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(fv('mail'))){ try{ needField(B.querySelector('[data-ivf="mail"]'), 'ایمیل درست نیست'); }catch(er){} return; }
          if(n){ showDialog('warn', 'این نام هست', '«' + n + '» از قبل حساب دارد؛ از «حساب موجود» انتخابش کنید.'); return; }
        } else if(!R && !n){ try{ needField(B.querySelector('[data-ivn]'), 'حساب را از فهرست انتخاب کنید'); }catch(er){} return; }
        const lvS = B.querySelector('[data-ivl]'), rl = R && R.m ? R.m.role : String((B.querySelector('[data-ivr]') || {}).value || '').trim(), L = R && R.m ? R.m.level || 3 : lvS && lvS.value ? window.accLvOf(lvS) : 3, pid = P(), here = pid === ((window.pjCur && window.pjCur().id) || 'p1');
        if(lvS && !lvS.value){ needField(lvS, 'نوع دسترسی این شخص را انتخاب کنید'); return; }
        if(lvS && /^x:/.test(lvS.value)){ const pk = lvS.closest('.lv-selw').parentElement.querySelector(':scope > .acx .acx-co'); if(!pk || !pk.value || pk.value === '__new'){ showDialog('warn', 'تیم بیرونی', 'تیم بیرونی این شخص را انتخاب کنید.'); return; } }
        sd.disabled = true;
        try{
          if(fresh){ n = n0; await savePerson(n, {pending: false, active: true, must_change: !pend}); if(pid !== 'p1') try{ await window.p1xSet(n, true); }catch(er){}
            /* پروندهٔ عضو (همان که فرم خوش‌آمد پر می‌کند): از همین‌جا پیش‌پر می‌شود */
            try{ let org = fv('org'); if(!org && lvS && /^x:/.test(lvS.value)){ const pk = lvS.closest('.lv-selw').parentElement.querySelector(':scope > .acx .acx-co'); if(pk && pk.value && pk.value !== '__new') org = pk.value; }
              if(R && !org && og.prf && og.prf.has(nameKey(n))) throw 0; const prf = {mob: toEn(fv('mob') || (R && R.mob) || '').replace(/[\s-]/g, ''), mail: fv('mail'), org, disc: fv('disc'), by: activeUserName(), at: todayShamsi()}; Object.keys(prf).forEach(k => { if(!prf[k]) delete prf[k]; });
              await ogSaveRowNow(ONB_PRF, n, prf); (og.prf = og.prf || new Map()).set(nameKey(n), Object.assign({n}, prf)); }catch(er){} }
          if(pid === 'p1' && full){ if(!fresh) try{ await window.p1xSet(n, false); }catch(er){} await savePerson(n, {role: rl || null}); try{ await savePerson(n, {level: L}); }catch(e2){} }
          else if(fresh) await window.pjMemSet(pid, n, {role: rl, level: L, state: 'فعال'});
          else if((B.querySelector('[data-ivauto]') || {}).checked){ await window.pjMemDel(pid, n).catch(() => {}); await window.pjMemSet(pid, n, {role: rl, level: L, state: 'فعال'});
            await nudgeTo(n, 'دعوت پروژه', 'به پروژهٔ «' + pjN() + '» اضافه شدید', (rl ? 'با سمت ' + rl + '. ' : '') + 'از «پروژه‌ها» وارد شوید.', pid).catch(() => {}); }
          else { await window.pjMemDel(pid, n).catch(() => {}); await window.pjMemSet(pid, n, {role: rl, level: L, state: 'دعوت'});
            await nudgeTo(n, 'دعوت پروژه', 'دعوت به پروژهٔ «' + pjN() + '»', (rl ? 'با سمت ' + rl + '. ' : '') + 'برای پذیرش، از «پروژه‌ها» دعوت را بپذیرید.', pid).catch(() => {}); }
          if(lvS && here) await window.accApply(n, lvS);
          if(R && R.q) await onbDone(R.q, n, true);
          try{ clearNetCache(); await loadPeople(true); }catch(e2){}
          if(isNew) await pmShowTempPass(n, 'عضو تازه ساخته شد'); else shrToast(pend ? n + ' تأیید شد و می‌تواند وارد شود' : pid === 'p1' ? n + ' به‌روز شد' : (B.querySelector('[data-ivauto]') || {}).checked ? n + ' عضو پروژه شد' : 'دعوت برای ' + n + ' رفت');
          if(R && R.m){ m.remove(); try{ pjPaint(); }catch(er){} return; }
          st.tab = R ? 'req' : (pid !== 'p1' && !isNew) ? 'inv' : 'new'; st.rq = null; paint(); }
        catch(er){ sd.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(er)); } return; }
      /* تأیید/رد جایگاه و پیشنهادها با همان کنترل‌های سراسری؛ بعدش فهرست تازه شود */
      if(t.closest('[data-ogqok], [data-ogqno], [data-onbok], [data-onbno], [data-ogslot]')) setTimeout(paint, 900);
    });
  };
  /* عدد روی ورودی «مدیریت سامانه» در ستون کناری */
  uiSync(() => { try{ const b = document.getElementById('tabAc'); if(!b || !ogCanEdit()) return; const n = window.invHubCount(); let i = b.querySelector('.tab-n'); if(!n){ if(i) i.remove(); return; } if(!i){ i = document.createElement('i'); i.className = 'tab-n'; b.appendChild(i); } const t = toFa(n); if(i.textContent !== t) i.textContent = t; }catch(e){} }, 4000);

  /* ====== هویت یکتا، ورود به پروژه و تکمیل اطلاعات ======
     اصل: هر آدم یک حساب در کل سامانه دارد؛ پروژه فقط «عضویت» نگه می‌دارد (سمت، سطح، جایگاه چارت).
     - تطبیق نام (idMatch): حساب‌ها، افراد بیرونی پرونده‌ها، گره‌های چارت و نام‌های گزارش‌ها با هم مقایسه می‌شوند تا حساب تکراری ساخته نشود
       و نامی که از قبل در پروژه ثبت شده، به حساب تازه وصل شود (نام مستعار؛ هیچ رکوردی بازنویسی نمی‌شود).
     - اولین ورود به هر پروژه: فرم تکمیل اطلاعات (اطلاعات من ← جایگاه ← تیم من ← ارسال). جایگاه و افراد پیشنهادی با تأیید مدیر پروژه.
     - پیشنهاد عضو (زیردست یا هم‌تراز): مدیر تأیید می‌کند → دعوت‌نامه برای همان حساب (یا حساب تازه) + جایگاه آمادهٔ چارت. */
  const ONB_PRF = 'پروندهٔ عضو', ONB_PROP = 'پیشنهاد عضو';
  const ID_TT = /^(آقای|خانم|مهندس|جناب|سرکار|دکتر|استاد)\s*/;
  const idToks = n => { let x = faFold(String(n || '')).replace(/[‌‎‏]/g, ' ').replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim(), b;
    do{ b = x; x = x.replace(ID_TT, '').trim(); }while(x !== b); return x.split(' ').filter(Boolean); };
  function idScore(a, b){
    const A = idToks(a), B = idToks(b); if(!A.length || !B.length) return 0;
    const ja = A.join(''), jb = B.join(''); if(ja === jb) return 100;
    /* نام خانوادگی = همهٔ بخش‌های بعد از نام کوچک (پسوندهایی مثل «زاده»، «پور»، «نیا» به‌تنهایی ملاک نیستند) */
    const lnA = A.slice(1).join(''), lnB = B.slice(1).join(''), fA = A[0], fB = B[0];
    const r = 1 - editDist(ja, jb) / Math.max(ja.length, jb.length);
    if(A.length > 1 && B.length > 1){
      if(lnA === lnB){ if(fA === fB) return 96; if(fA[0] === fB[0]) return 74; return 35; }
      const rl = 1 - editDist(lnA, lnB) / Math.max(lnA.length, lnB.length);
      if(fA === fB && rl >= .85) return Math.round(70 + rl * 20);
      return r >= .9 ? Math.round(r * 80) : 0;
    }
    /* یکی فقط نام خانوادگی دارد («آقای فلانی»): با نام خانوادگیِ دیگری مقایسه */
    const one = A.length === 1 ? A[0] : B[0], ln = A.length === 1 ? lnB : lnA;
    if(one === ln) return 62;
    return r >= .9 ? Math.round(r * 80) : 0;
  }
  const ID_SRC = {acc: 'حساب فعال', pend: 'درخواست حساب', off: 'حساب غیرفعال', ext: 'فرد ثبت‌شده در پرونده', chart: 'جایگاه چارت', rep: 'نام در گزارش‌ها'};
  function idPool(){
    const out = new Map();
    const add = (n, src, sub) => { if(!n) return; const k = idToks(n).join(''); if(!k) return; const o = out.get(k); if(o){ o.src.add(src); if(!o.sub && sub) o.sub = sub; if(src === 'acc') o.n = n; return; } out.set(k, {n, src: new Set([src]), sub: sub || ''}); };
    try{ ((window.__peopleAll && window.__peopleAll.length) ? window.__peopleAll : (typeof peopleRows !== 'undefined' ? peopleRows : [])).forEach(p => { if(p && p.name) add(p.name, p.pending ? 'pend' : (p.active === false ? 'off' : 'acc'), p.role || ''); }); }catch(e){}
    try{ ctrContacts.forEach(c => { (c.r || []).forEach(x => { if(x && x.n) add(x.n, 'ext', c.name); }); }); }catch(e){}
    try{ og.nodes.forEach((x, id) => { if(x && x.n && !/^(cfg|gp|o):/.test(id)) add(x.n, 'chart', x.r || ''); }); }catch(e){}
    try{ const dl = document.getElementById('engineerList'); if(dl) Array.from(dl.options).forEach(o => add(o.value, 'rep')); }catch(e){}
    return Array.from(out.values());
  }
  /* نام‌های شبیه؛ self: خود همین ردیف (همان نوشتار) کنار گذاشته می‌شود */
  function idMatch(name, min, self){
    const kn = idToks(name).join('');
    return idPool().map(x => Object.assign({}, x, {sc: idScore(name, x.n)}))
      .filter(x => x.sc >= (min || 60) && !(self && idToks(x.n).join('') === kn && x.src.size === 1 && x.src.has(self)))
      .filter(x => { try{ return canonicalName(x.n) === x.n || nameKey(canonicalName(x.n)) !== nameKey(canonicalName(name)); }catch(e){ return true; } })
      .sort((a, b) => b.sc - a.sc).slice(0, 6);
  }
  window.idMatch = idMatch; window.idScore = idScore;
  const idIsAcc = x => x.src.has('acc') || x.src.has('off') || x.src.has('pend');
  const idChip = x => '<span class="idm-s">' + Array.from(x.src).map(s => ID_SRC[s] || s).join(' · ') + (x.sub ? ' · ' + esc(x.sub) : '') + '</span>';

  /* ---- صفحهٔ ورود: درخواست حساب تکراری ساخته نشود ---- */
  (function(){
    const nm = document.getElementById('reqName'); if(!nm) return;
    let box = document.getElementById('reqMatch');
    if(!box){ box = document.createElement('div'); box.id = 'reqMatch'; box.className = 'idm-req'; nm.closest('.field').after(box); }
    const paint = () => { const v = nm.value.trim(); if(v.length < 3){ box.innerHTML = ''; return; }
      const M = idMatch(v, 62).filter(idIsAcc); if(!M.length){ box.innerHTML = ''; return; }
      const ex = M.some(x => x.sc === 100);
      box.innerHTML = '<b>' + (ex ? 'این نام از قبل حساب دارد' : 'شاید از قبل حساب دارید') + '</b><small>حساب برای همهٔ پروژه‌ها یکی است؛ اگر یکی از این‌ها شمایید، با همان وارد شوید و حساب تازه نسازید.</small>'
        + M.map(x => '<button type="button" class="idm-me" data-idme="' + esc(x.n) + '">' + avatarHtml(x.n, 'sm', true) + '<span><b>' + esc(x.n) + '</b>' + idChip(x) + '</span><em>من هستم · ورود</em></button>').join(''); };
    nm.addEventListener('input', () => { clearTimeout(paint.t); paint.t = setTimeout(paint, 200); });
    box.addEventListener('click', e => { const b = e.target.closest('[data-idme]'); if(!b) return; try{ document.getElementById('reqBack').click(); }catch(er){} try{ showLoginStep(b.dataset.idme); }catch(er){} });
    /* ارسال درخواست با نامی که حساب دارد، پیش از رسیدن به سرور متوقف می‌شود */
    const go = document.getElementById('reqGo');
    if(go) go.addEventListener('click', e => { const v = nm.value.trim(); if(v.length < 3) return; const M = idMatch(v, 100).filter(idIsAcc);
      if(M.length){ e.stopImmediatePropagation(); e.preventDefault(); const nt = document.getElementById('reqNote'); if(nt) nt.textContent = '«' + M[0].n + '» از قبل حساب دارد. از فهرست با همان وارد شوید؛ اگر رمز را ندارید از مدیر بخواهید رمز را بازنشانی کند.'; paint(); } }, true);
  })();

  /* ---- مدیر: درخواست حساب ← تطبیق با افراد ثبت‌شده ---- */
  window.idPendHtml = name => { let M = []; try{ M = idMatch(name, 62, 'pend'); }catch(e){} if(!M.length) return '';
    return '<div class="idm-box"><b>شاید همین شخص از قبل ثبت شده</b><small>برای جلوگیری از حساب تکراری: اگر حساب دارد «یکی است» را بزنید؛ اگر فقط نامش در پروژه ثبت شده، «تأیید و اتصال» تا سوابقش به همین حساب وصل شود.</small>'
      + M.map(x => '<div class="idm-r">' + avatarHtml(x.n, 'sm', true) + '<span><b>' + esc(x.n) + '</b>' + idChip(x) + '</span><u>' + toFa(x.sc) + '٪</u>'
        + (idIsAcc(x) ? '<button type="button" class="mini" data-idsame="' + esc(name) + '" data-idto="' + esc(x.n) + '">یکی است · حذف درخواست</button>'
                      : '<button type="button" class="mini go" data-idlink="' + esc(name) + '" data-idto="' + esc(x.n) + '">تأیید و اتصال</button>') + '</div>').join('') + '</div>'; };
  document.addEventListener('click', async e => {
    const s0 = e.target.closest && e.target.closest('[data-idsame]'), l0 = e.target.closest && e.target.closest('[data-idlink]'); if(!s0 && !l0) return;
    e.preventDefault(); e.stopPropagation(); const b = s0 || l0, from = s0 ? s0.dataset.idsame : l0.dataset.idlink, to = b.dataset.idto;
    try{
      if(s0){ if(!(await askConfirm('یکی کردن', 'درخواست «' + from + '» حذف شود و این نام، نام دیگرِ حساب «' + to + '» شود؟\nشخص با حساب «' + to + '» وارد می‌شود.', 'یکی کن'))) return;
        b.disabled = true; await window.idAlias(from, to); await supaFetch('people?name=eq.' + encodeURIComponent(from) + '&pending=eq.true', {method: 'DELETE'}); try{ shrToast('یکی شد؛ «' + from + '» → «' + to + '»'); }catch(er){} }
      else{ b.disabled = true; await window.idAlias(to, from); window.invHubOpen('new', '', {src: 'pend', n: from}); try{ shrToast('«' + to + '» به حساب «' + from + '» وصل شد'); }catch(er){} }
      try{ await loadPeople(true); }catch(er){} try{ window.renderAdminPanel && window.renderAdminPanel(); }catch(er){}
    }catch(err){ b.disabled = false; showDialog('err', 'انجام نشد', friendlyErr(err)); }
  }, true);

  /* ---- مدیر: «تطبیق افراد» — حساب‌های تکراری و نام‌های ثبت‌شده‌ای که حساب دارند، هر وقت قابل اصلاح ---- */
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-idrev]'); if(!b) return; e.preventDefault(); window.idReviewOpen(); });
  window.idReviewOpen = function(){
    let isA = false; try{ isA = isAdminUser(); }catch(e){} if(!isA) return;
    const m = fxModal('idRevM', 'تطبیق افراد و حساب‌ها', 'هر آدم یک حساب دارد. این‌جا نام‌هایی که احتمالاً یک نفرند کنار هم آمده‌اند: «یکی کن» نام دوم را نام دیگرِ اولی می‌کند (سوابق هر دو یکی می‌شود و حساب اضافه غیرفعال می‌شود). هر وقت لازم شد «جدا کن» برمی‌گرداند.', '', true);
    const B = m.querySelector('.fx-bd');
    let ign = new Set(); try{ ign = new Set(JSON.parse(localStorage.getItem('siteLogM.idIgn') || '[]')); }catch(e){}
    const paint = () => {
      const P = idPool(), A = P.filter(x => x.src.has('acc')), pairs = [], seen = new Set();
      A.forEach(a => P.forEach(b => { if(a === b) return; const k = [a.n, b.n].sort().join('|'); if(seen.has(k) || ign.has(k)) return; const sc = idScore(a.n, b.n); if(sc < 70) return; seen.add(k); pairs.push({a, b, sc, k}); }));
      pairs.sort((x, y) => y.sc - x.sc);
      let AL = []; try{ AL = (window.idAliasList ? window.idAliasList() : []); }catch(e){}
      B.innerHTML = '<div class="idr-sec"><b>موارد مشکوک</b><u>' + toFa(pairs.length) + '</u></div>'
        + (pairs.length ? pairs.map(p => '<div class="idr-r"><span class="idr-p">' + avatarHtml(p.a.n, 'sm', true) + '<span><b>' + esc(p.a.n) + '</b>' + idChip(p.a) + '</span></span><i>' + toFa(p.sc) + '٪</i>'
            + '<span class="idr-p">' + avatarHtml(p.b.n, 'sm', true) + '<span><b>' + esc(p.b.n) + '</b>' + idChip(p.b) + '</span></span>'
            + '<span class="idr-a"><button type="button" class="mini go" data-idrm="' + esc(p.b.n) + '" data-idrto="' + esc(p.a.n) + '">یکی کن (اصلی: ' + esc(p.a.n) + ')</button>'
            + (idIsAcc(p.b) && p.b.src.has('acc') ? '<button type="button" class="mini" data-idrm="' + esc(p.a.n) + '" data-idrto="' + esc(p.b.n) + '">اصلی: ' + esc(p.b.n) + '</button>' : '')
            + (p.b.src.has('chart') ? '<button type="button" class="mini go" data-idrseat="' + esc(p.b.n) + '" data-idrto="' + esc(p.a.n) + '">نشاندن در جایگاه چارت</button>' : '')
            + '<button type="button" class="mini" data-idrno="' + esc(p.k) + '">متفاوت‌اند</button></span></div>').join('') : '<div class="fx-wait">موردی نیست؛ حساب تکراری پیدا نشد.</div>')
        + '<div class="idr-sec"><b>نام‌های یکی‌شده</b><u>' + toFa(AL.length) + '</u></div>'
        + (AL.length ? AL.map(x => '<div class="idr-r al"><span><b>' + esc(x.a) + '</b> ← همان «' + esc(x.b) + '»</span><button type="button" class="mini" data-idrun="' + esc(x.a) + '">جدا کن</button></div>').join('') : '<div class="fx-wait">هنوز نامی یکی نشده.</div>');
    };
    paint();
    B.onclick = async e => {
      const no = e.target.closest('[data-idrno]'); if(no){ ign.add(no.dataset.idrno); try{ localStorage.setItem('siteLogM.idIgn', JSON.stringify(Array.from(ign))); }catch(er){} paint(); return; }
      const un = e.target.closest('[data-idrun]'); if(un){ un.disabled = true; try{ await window.idUnalias(un.dataset.idrun); }catch(er){ showDialog('err', 'انجام نشد', friendlyErr(er)); } paint(); return; }
      const se = e.target.closest('[data-idrseat]'); if(se){ const nn = se.dataset.idrseat, to = se.dataset.idrto; let id = ''; og.nodes.forEach((x, k) => { if(!id && x && x.n && nameKey(x.n) === nameKey(nn) && !/^(cfg|gp|o):/.test(k)) id = k; });
        if(!id){ showDialog('warn', 'جایگاه پیدا نشد', 'این نام دیگر در چارت نیست.'); return; }
        if(!(await askConfirm('نشاندن در چارت', 'جایگاه «' + nn + '» در چارت به حساب «' + to + '» داده شود؟', 'انجام'))) return;
        se.disabled = true; try{ await ogSlotFill(to, id); try{ shrToast('انجام شد'); }catch(er){} paint(); }catch(er){ se.disabled = false; showDialog('err', 'انجام نشد', friendlyErr(er)); } return; }
      const mg = e.target.closest('[data-idrm]'); if(!mg) return;
      const from = mg.dataset.idrm, to = mg.dataset.idrto;
      if(!(await askConfirm('یکی کردن', '«' + from + '» و «' + to + '» یک نفرند؟\nاز این پس «' + from + '» همان «' + to + '» حساب می‌شود؛ سوابقش جابه‌جا نمی‌شود و هر وقت بخواهید جدا می‌شود.' + (((window.__peopleAll || []).some(p => nameKey(p.name) === nameKey(from) && !p.pending)) ? '\nحساب «' + from + '» غیرفعال می‌شود و عضویت‌های پروژه‌اش به «' + to + '» منتقل می‌شود.' : ''), 'یکی کن'))) return;
      mg.disabled = true;
      try{ await window.idAlias(from, to);
        if((window.__peopleAll || []).some(p => nameKey(p.name) === nameKey(from) && !p.pending)){ try{ await savePerson(from, {active: false}); }catch(er){} try{ window.pjMoveMember && await window.pjMoveMember(from, to); }catch(er){} }
        try{ await loadPeople(true); }catch(er){} try{ shrToast('یکی شد'); }catch(er){} paint(); }
      catch(er){ mg.disabled = false; showDialog('err', 'انجام نشد', friendlyErr(er)); }
    };
  };

  /* ---- پیشنهاد عضو: هر عضو می‌تواند زیردست یا هم‌تراز پیشنهاد دهد؛ مدیر پروژه تأیید می‌کند ---- */
  og.prop = null; og.prf = null;
  async function onbLoad(force){
    if(og.prop && og.prf && !force) return;
    const rd = async k => { const M = new Map(); try{ const r = await supaFetch('lists?select=value&kind=eq.' + encodeURIComponent(k), {prefer: 'return=representation'}) || [];
      r.forEach(x => { const v = String(x.value || ''), i = v.indexOf('¦'); if(i < 1) return; try{ M.set(nameKey(v.slice(0, i)), Object.assign({n: v.slice(0, i)}, JSON.parse(v.slice(i + 1)) || {})); }catch(e){} }); }catch(e){} return M; };
    og.prop = await rd(ONB_PROP); og.prf = await rd(ONB_PRF);
  }
  window.onbLoad = onbLoad;
  /* «اطلاعات تکمیلی» هر نفر (فرم ورود اول: تلفن، ایمیل، شرکت، رشته، مدرک، سابقه، نظام مهندسی، پروانه) — یک نمایش برای مدیریت کاربران و کارت شخص.
     تلفن همراه فقط برای مدیر سامانه یا خود فرد، یا اگر خودش اجازهٔ دیدن همکاران را داده (sphOf). */
  window.prfInfoHtml = (n, cls) => { let f = null; try{ f = window.onbPrfOf ? window.onbPrfOf(n) : null; }catch(e){}
    if(!f) return og.prf ? '' : '<div class="prfi-ph" data-prfi="' + esc(n) + '" data-prfc="' + esc(cls || '') + '"></div>';
    let adm = false, me = false; try{ adm = isAdminUser(); me = nameKey(activeUserName() || '') === nameKey(n); }catch(e){}
    let mob = ''; try{ const o = window.sphOf ? window.sphOf(n) : null; if(o && o.ok && (o.sh || adm || me)) mob = o.p; }catch(e){} if(!mob && (adm || me) && f.mob) mob = f.mob;
    const R = [['رشته / تخصص', f.disc], ['مدرک تحصیلی', f.deg], ['سابقهٔ کار', f.exp ? toFa(f.exp) + ' سال' : ''], ['شرکت یا سازمان', f.org], ['پایهٔ نظام مهندسی', f.nez && f.nez !== 'ندارد' ? f.nez : ''], ['شمارهٔ پروانه', f.lic ? toFa(f.lic) : ''], ['تلفن همراه', mob ? toFa(mob) : ''], ['ایمیل', f.mail]].filter(x => x[1]);
    if(!R.length) return '';
    return '<div class="prfi ' + (cls || '') + '"><div class="prfi-h"><b>اطلاعات تکمیلی</b><small>ثبت‌شده توسط خود فرد</small></div><dl>' + R.map(([k, v]) => '<div><dt>' + k + '</dt><dd' + (k === 'ایمیل' || k === 'تلفن همراه' ? ' dir="ltr"' : '') + '>' + esc(v) + '</dd></div>').join('') + '</dl></div>'; };
  window.onbPrfOf = n => { try{ if(!og.prf) onbLoad().then(() => { try{ if(document.getElementById('pfPrf')) renderProfile(); }catch(e){}
      try{ document.querySelectorAll('[data-prfi]').forEach(el => { const h = window.prfInfoHtml(el.dataset.prfi, el.dataset.prfc); if(h && h.indexOf('data-prfi') < 0) el.outerHTML = h; else el.remove(); }); }catch(e){} }); return og.prf ? og.prf.get(nameKey(n)) || null : null; }catch(e){ return null; } };
  const ONB_REL = {sub: 'زیردست', peer: 'هم‌تراز', org: 'عضو تیم'};
  function onbSlotHtml(){
    if(!ogCanEdit()) return ''; let L = []; try{ L = window.ogSlotMatches ? window.ogSlotMatches() : []; }catch(e){} if(!L.length) return '';
    return '<div class="ogq"><div class="ogq-h"><b>جایگاه‌های چارت منتظر حساب</b><span>' + toFa(L.length) + '</span><small>این افراد پیش از ساختن حساب در چارت آمده‌اند و حسابی با نام مشابه پیدا شد؛ با «اتصال»، جایگاه و سمت به همان حساب داده می‌شود.</small></div>'
      + L.map(r => '<div class="ogq-r">' + avatarHtml(r.x.n, 'sm', true) + '<span><b>' + esc(r.x.n) + '</b><small>' + esc([r.x.r, 'در چارت'].filter(Boolean).join(' · ')) + '</small></span>'
        + r.M.map(m => '<button type="button" class="dz-b' + (m.sc === 100 ? ' pri' : '') + '" data-ogslot="' + esc(r.id) + '" data-ogslotacc="' + esc(m.a) + '">اتصال به ' + esc(m.a) + ' · ' + toFa(m.sc) + '٪</button>').join('') + '</div>').join('') + '</div>';
  }
  document.addEventListener('click', async e => { const b = e.target.closest && e.target.closest('[data-ogslot]'); if(!b) return; e.preventDefault(); e.stopPropagation();
    const id = b.dataset.ogslot, n = b.dataset.ogslotacc, x = og.nodes.get(id) || {};
    if(!(await askConfirm('اتصال به حساب', 'جایگاه «' + (x.r || x.n || '') + '» به حساب «' + n + '» داده شود؟', 'اتصال'))) return;
    b.disabled = true; try{ await ogSlotFill(n, id); ogRepaintChart(); try{ shrToast('جایگاه به ' + n + ' داده شد'); }catch(er){} }catch(er){ b.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(er)); } }, true);
  function onbPropHtml(){
    const SL = onbSlotHtml();
    if(!og.prop || !og.prop.size || !ogCanEdit()) return SL;
    return SL + '<div class="ogq"><div class="ogq-h"><b>افراد پیشنهادی</b><span>' + toFa(og.prop.size) + '</span><small>اعضا و نمایندهٔ تیم‌ها این نفرات را معرفی کرده‌اند؛ هنگام تأیید، تیم، سمت و دسترسی هر نفر را تعیین می‌کنید.</small></div>'
      + Array.from(og.prop.values()).map(q => { let M = []; try{ M = idMatch(q.n, 70).filter(x => x.src.has('acc') && x.sc < 100); }catch(e){}
        const has = (window.__peopleAll || []).some(p => nameKey(p.name) === nameKey(q.n) && !p.pending);
        return '<div class="ogq-r">' + avatarHtml(q.n, 'sm', true) + '<span><b>' + esc(q.n) + '</b><small>' + esc([q.org ? 'عضو تیم «' + q.org + '»' : ONB_REL[q.rel] || '', q.by ? 'پیشنهاد ' + q.by : '', q.rl || '', q.mob || '', has ? 'حساب دارد' : 'حساب ندارد'].filter(Boolean).join(' · ')) + '</small>'
          + (M.length ? '<small class="idm-w">شاید همان: ' + M.map(x => '<button type="button" class="lnk" data-onbas="' + esc(q.n) + '" data-onbto="' + esc(x.n) + '">' + esc(x.n) + '</button>').join('، ') + '</small>' : '') + '</span>'
          + '<button type="button" class="dz-b pri" data-onbok="' + esc(q.n) + '">بررسی و تأیید</button><button type="button" class="dz-b" data-onbno="' + esc(q.n) + '">رد</button></div>'; }).join('') + '</div>';
  }
  window.onbPropHtml = onbPropHtml;
  document.addEventListener('click', async e => {
    const as = e.target.closest && e.target.closest('[data-onbas]');
    if(as){ e.preventDefault(); e.stopPropagation(); const q = og.prop && og.prop.get(nameKey(as.dataset.onbas)); if(!q) return; const to = as.dataset.onbto;
      try{ await ogSaveRow(ONB_PROP, q.n, null); og.prop.delete(nameKey(q.n)); const q2 = Object.assign({}, q, {n: to}); delete q2.n; await ogSaveRow(ONB_PROP, to, q2); og.prop.set(nameKey(to), Object.assign({n: to}, q2)); ogRepaintChart(); }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); } return; }
    const ok = e.target.closest && e.target.closest('[data-onbok]'), no = e.target.closest && e.target.closest('[data-onbno]'); if(!ok && !no) return;
    e.preventDefault(); e.stopPropagation(); const n = (ok || no).dataset.onbok || (ok || no).dataset.onbno, q = og.prop && og.prop.get(nameKey(n)); if(!q) return;
    if(ok){ window.invHubOpen('new', '', {src: 'prop', n}); return; }
    no.disabled = true; try{ await onbDone(q, n, false); shrToast('پیشنهاد رد شد'); }catch(err){ no.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(err)); }
  }, true);
  /* بستن یک پیشنهاد: پس از پذیرش، جایگاه چارت آماده می‌شود (زیردستِ پیشنهاددهنده یا کنارش؛ عضو تیم بیرونی جایگاهش از تیمش می‌آید) */
  async function onbDone(q, n, ok){
    if(ok && q.rel !== 'org'){ let up = '';
      if(q.rel === 'sub') up = q.by || '';
      else{ try{ const bo = ogBoss(q.by); up = bo ? (bo.t === 'p' ? bo.n : (bo.t === 'e' ? 'e:' + normName(bo.n) : (bo.t === 'g' ? 'g:' + bo.k : ''))) : ''; }catch(er){} }
      const o = {side: q.side || (og.per.get(nameKey(q.by)) || {}).side || '', up, fl: []}; await ogSaveRow(OG_PER_KIND, n, o); og.per.set(nameKey(n), Object.assign({n}, o)); }
    await ogSaveRow(ONB_PROP, q.n, null); og.prop.delete(nameKey(q.n));
    if(q.by) try{ await nudgeTo(q.by, 'تلنگر', ok ? 'پیشنهاد شما تأیید شد' : 'پیشنهاد شما رد شد', n + (ok ? ' عضو پروژه شد.' : ' به پروژه اضافه نشد.')); }catch(er){}
    ogRepaintChart(); try{ homeRender(); }catch(er){}
  }
  /* معرفی عضو تازه از فضای تیم: مدیر پروژه تأیید می‌کند و حساب می‌سازد */
  window.onbPropose = async (n, q) => { const o = Object.assign({by: activeUserName(), at: todayShamsi()}, q); await onbLoad(); await ogSaveRowNow(ONB_PROP, n, o); og.prop.set(nameKey(n), Object.assign({n}, o));
    for(const a of (window.pjAdminsCur ? window.pjAdminsCur() : [])) if(nameKey(a) !== nameKey(o.by)) await nudgeTo(a, 'تلنگر', 'عضو تازه منتظر تأیید است', o.by + '، «' + n + '» را معرفی کرد.', '', {from: o.by}).catch(() => {}); };

  /* ---- فرم تکمیل اطلاعات (اولین ورود به پروژه) ---- */
  const ONB_DEG = ['دیپلم', 'کاردانی', 'کارشناسی', 'کارشناسی ارشد', 'دکتری'];
  const ONB_NEZ = ['ندارد', 'پایهٔ ۳', 'پایهٔ ۲', 'پایهٔ ۱', 'ارشد'];
  const ONB_DISC = ['معماری', 'عمران', 'سازه', 'تأسیسات مکانیکی', 'تأسیسات الکتریکال', 'شهرسازی', 'معماری داخلی', 'ژئوتکنیک', 'نقشه‌برداری', 'ترافیک', 'مدیریت پروژه', 'حسابداری و مالی', 'حقوقی', 'ایمنی و بهداشت', 'سایر'];
  const onbSnooze = () => { try{ return sessionStorage.getItem('siteLogM.onbLater.' + (localStorage.getItem('siteLogM.project.v1') || 'p1')) === '1'; }catch(e){ return false; } };
  function onbNeeded(){
    const me = ogMe(); if(!me) return false;
    try{ if(isRootUser()) return false; }catch(e){}
    let pid = 'p1'; try{ pid = localStorage.getItem('siteLogM.project.v1') || 'p1'; }catch(e){}
    if(pid === 'p1' && !ogSetupOn()) return false;
    if(pid !== 'p1' && window.pjMemState && window.pjMemState(me) !== 'فعال') return false;
    const f = og.prf && og.prf.get(nameKey(me)); return !(f && f.done);
  }
  async function onbCheck(){ try{ if(window.__realUser || document.getElementById('onbModal') || onbSnooze()) return; await ogReqLoad(); await onbLoad(); if(!onbNeeded()) return;
      /* وسط کار کسی نمی‌پریم: تا پنجره یا فرمی باز است، صبر می‌کند */
      if(Array.from(document.querySelectorAll('.modal-bg')).some(x => x.getClientRects().length)) return void setTimeout(onbCheck, 45000); onbOpen(); }catch(e){} }
  window.onbCheck = onbCheck;
  function onbOpen(){
    const me = ogMe(); if(!me) return;
    const prf = Object.assign({}, (og.prf && og.prf.get(nameKey(me))) || {});
    const rq = (og.req && og.req.get(nameKey(me))) || {}, I = ogPersonInfo(me), placed = !ogUnplaced(me) && !!I.rl;
    const st = {step: 1, prf, pl: {side: rq.side || I.side || 'pm', rl: rq.rl || I.rl || '', up: rq.up || (og.per.get(nameKey(me)) || {}).up || ''}, chg: !placed, team: []};
    try{ (og.prop ? Array.from(og.prop.values()) : []).filter(q => nameKey(q.by || '') === nameKey(me)).forEach(q => st.team.push({n: q.n, rl: q.rl || '', mob: q.mob || '', rel: q.rel || 'sub', old: 1})); }catch(e){}
    let pj = {}; try{ pj = window.pjCur ? window.pjCur() : {}; }catch(e){}
    const bg = moGone(document.createElement('div')); bg.id = 'onbModal'; bg.className = 'modal-bg onb-bg';
    bg.innerHTML = '<div class="onb" role="dialog" aria-modal="true"><div class="onb-hd"><span class="onb-av">' + avatarHtml(me, 'md', true) + '</span><span><small>خوش آمدید به ' + esc(pj.name || 'پروژه') + '</small><b>' + esc(me) + '</b></span><button type="button" class="ico-btn" data-onbx="1" aria-label="بعداً"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div>'
      + '<ol class="onb-st"></ol><div class="onb-bd"></div><div class="onb-ft"></div></div>';
    document.body.appendChild(bg);
    const STEPS = [['اطلاعات من', 'تماس و سوابق حرفه‌ای'], ['جایگاه من', 'طرف، سمت و سرپرست'], ['تیم من', 'زیردست‌ها و هم‌ترازها'], ['ارسال', 'بازبینی و تأیید']];
    /* عضو تیم بیرونی: جایگاه و تیمش از همان تیم می‌آید؛ فقط «اطلاعات من» و «ارسال» */
    const ext = (function(){ try{ return !!(window.extPartyOf && window.extPartyOf(me)); }catch(e){ return false; } })(), SK = ext ? [1, 4] : [1, 2, 3, 4];
    const pos = ogPositions().filter(x => !x.off), P = ogPeople().filter(x => nameKey(x) !== nameKey(me));
    const fld = (k, t, v, ph, type, list) => '<label class="onb-f"><u>' + t + '</u>' + (list ? '<select data-onbf="' + k + '"><option value="">—</option>' + list.map(o => '<option' + (v === o ? ' selected' : '') + '>' + esc(o) + '</option>').join('') + '</select>' : '<input type="' + (type || 'text') + '" data-onbf="' + k + '" value="' + esc(v || '') + '" placeholder="' + esc(ph || '') + '"' + (type === 'tel' ? ' inputmode="tel" dir="ltr"' : type === 'email' ? ' dir="ltr"' : '') + '>') + '</label>';
    const read = () => { bg.querySelectorAll('[data-onbf]').forEach(i => { st.prf[i.dataset.onbf] = i.value.trim(); });
      bg.querySelectorAll('[data-onbp]').forEach(i => { st.pl[i.dataset.onbp] = i.value; });
      bg.querySelectorAll('[data-onbt]').forEach(r => { const i = +r.dataset.onbt, T = st.team[i]; if(!T || T.old) return; r.querySelectorAll('[data-onbtf]').forEach(x => { T[x.dataset.onbtf] = x.value.trim(); }); }); };
    const body = () => {
      if(st.step === 1) return '<p class="onb-i">این اطلاعات یک بار برای همین پروژه ثبت می‌شود و در کارت شما، فهرست تیم و اسناد دیده می‌شود.</p><div class="onb-g">'
        + fld('mob', 'تلفن همراه', st.prf.mob, '۰۹۱۲…', 'tel') + fld('mail', 'ایمیل', st.prf.mail, 'name@example.com', 'email')
        + fld('org', 'شرکت یا سازمان', st.prf.org, 'مثلاً شرکت مشاور …') + fld('disc', 'رشته / تخصص', st.prf.disc, '', '', ONB_DISC)
        + fld('deg', 'مدرک تحصیلی', st.prf.deg, '', '', ONB_DEG) + fld('exp', 'سابقهٔ کار (سال)', st.prf.exp, '', 'number')
        + fld('nez', 'پایهٔ نظام مهندسی', st.prf.nez, '', '', ONB_NEZ) + fld('lic', 'شمارهٔ پروانهٔ اشتغال', st.prf.lic, '') + '</div>';
      if(st.step === 2){
        if(!st.chg) return '<div class="onb-ok"><b>جایگاه شما در چارت ثبت شده است</b><span>' + esc(I.rl || '') + (ogBoss(me) ? ' · زیر نظر ' + esc(ogBoss(me).n) : '') + ' · ' + esc(OG_SIDE_T(I.side || st.pl.side)) + '</span><button type="button" class="mini" data-onbchg="1">پیشنهاد تغییر</button></div>';
        return '<p class="onb-i">جایگاه خود را انتخاب کنید. سمت شما دسترسی‌هایتان را تعیین می‌کند و پس از تأیید مدیر پروژه اعمال می‌شود.</p><div class="onb-g">'
          + '<label class="onb-f"><u>طرف</u><select data-onbp="side">' + OG_SIDES.map(([k, t]) => '<option value="' + k + '"' + (st.pl.side === k ? ' selected' : '') + '>' + esc(t) + '</option>').join('') + '</select></label>'
          + '<label class="onb-f"><u>سمت</u><select data-onbp="rl"><option value="">— انتخاب کنید —</option>' + pos.filter(x => !x.side || x.side === st.pl.side).map(x => '<option' + (st.pl.rl === x.n ? ' selected' : '') + '>' + esc(x.n) + '</option>').join('') + '</select></label>'
          + '<label class="onb-f wide"><u>زیر نظر</u><select data-onbp="up"><option value="">— خودکار از سمت —</option>' + P.map(x => '<option value="' + esc(x) + '"' + (st.pl.up === x ? ' selected' : '') + '>' + esc(x) + (ogRoleOf(x) ? ' — ' + esc(ogRoleOf(x)) : '') + '</option>').join('') + '</select></label></div>';
      }
      if(st.step === 3){
        const dl = '<datalist id="onbPpl">' + (window.listNamesAll ? window.listNamesAll() : []).filter(x => nameKey(x) !== nameKey(me)).map(x => '<option value="' + esc(x) + '">').join('') + '</datalist>';
        return '<p class="onb-i">اگر تیم شما هنوز در چارت نیست، نفرات ذی‌صلاحتان را اضافه کنید: <b>زیردست</b> زیر شما می‌نشیند و <b>هم‌تراز</b> کنار شما زیر همان سرپرست. پس از تأیید مدیر پروژه برای هر نفر دعوت‌نامه می‌رود. اگر حساب دارند، همان حساب دعوت می‌شود؛ حساب تازه لازم نیست.</p>' + dl
          + '<div class="onb-tm">' + st.team.map((T, i) => T.old ? '<div class="onb-tr old">' + avatarHtml(T.n, 'sm', true) + '<span><b>' + esc(T.n) + '</b><small>' + esc([ONB_REL[T.rel], T.rl, 'منتظر تأیید مدیر'].filter(Boolean).join(' · ')) + '</small></span></div>'
            : '<div class="onb-tr" data-onbt="' + i + '"><input data-onbtf="n" list="onbPpl" placeholder="نام و نام خانوادگی" value="' + esc(T.n) + '"><select data-onbtf="rel"><option value="sub"' + (T.rel === 'sub' ? ' selected' : '') + '>زیردست من</option><option value="peer"' + (T.rel === 'peer' ? ' selected' : '') + '>هم‌تراز من</option></select>'
              + '<select data-onbtf="rl"><option value="">سمت…</option>' + pos.map(x => '<option' + (T.rl === x.n ? ' selected' : '') + '>' + esc(x.n) + '</option>').join('') + '</select><input data-onbtf="mob" inputmode="tel" dir="ltr" placeholder="موبایل" value="' + esc(T.mob || '') + '"><button type="button" class="ico-btn" data-onbdel="' + i + '" aria-label="حذف">×</button>'
              + '<div class="onb-hint" data-onbh="' + i + '"></div></div>').join('') + '</div><button type="button" class="mini" data-onbadd="1">+ افزودن نفر</button>';
      }
      const nT = st.team.filter(T => !T.old && T.n).length;
      return '<div class="onb-rv"><div><u>اطلاعات من</u><b>' + esc([st.prf.mob, st.prf.disc, st.prf.deg, st.prf.org].filter(Boolean).join(' · ') || '—') + '</b></div>'
        + '<div><u>جایگاه</u><b>' + (st.chg ? esc([st.pl.rl, OG_SIDE_T(st.pl.side), st.pl.up ? 'زیر نظر ' + st.pl.up : ''].filter(Boolean).join(' · ') || '—') + ' <em>منتظر تأیید</em>' : 'ثبت‌شده') + '</b></div>'
        + '<div><u>تیم</u><b>' + (nT ? toFa(nT) + ' نفر پیشنهادی <em>منتظر تأیید</em>' : 'بدون نفر تازه') + '</b></div></div><p class="onb-i">با ارسال، جایگاه و افراد پیشنهادی برای مدیر پروژه فرستاده می‌شود. اطلاعات خودتان همین حالا ذخیره می‌شود.</p>';
    };
    const paint = () => {
      bg.querySelector('.onb-st').innerHTML = SK.map((k, i) => { const [t, s] = STEPS[k - 1]; return '<li class="' + (k === st.step ? 'on' : k < st.step ? 'dn' : '') + '"><i>' + toFa(i + 1) + '</i><span><b>' + t + '</b><small>' + s + '</small></span></li>'; }).join('');
      bg.querySelector('.onb-bd').innerHTML = body();
      bg.querySelector('.onb-ft').innerHTML = '<button type="button" class="mini" data-onblater="1">بعداً</button><span></span>' + (st.step > 1 ? '<button type="button" class="mini" data-onbprev="1">قبلی</button>' : '')
        + '<button type="button" class="mini go" data-onbnext="1">' + (st.step === 4 ? 'ارسال' : 'بعدی') + '</button>';
      const sd = bg.querySelector('[data-onbp="side"]'); if(sd) sd.onchange = () => { read(); st.pl.rl = ''; paint(); };
    };
    const hint = i => { const h = bg.querySelector('[data-onbh="' + i + '"]'), T = st.team[i]; if(!h || !T) return; const v = (T.n || '').trim(); if(v.length < 3){ h.innerHTML = ''; return; }
      const M = idMatch(v, 62).filter(x => x.src.has('acc')); const ex = M.find(x => x.sc === 100);
      h.innerHTML = ex ? '<small class="ok">حساب دارد؛ همان حساب دعوت می‌شود.</small>' : (M.length ? '<small>شاید منظورتان: ' + M.map(x => '<button type="button" class="lnk" data-onbpick="' + i + '" data-onbv="' + esc(x.n) + '">' + esc(x.n) + '</button>').join('، ') + '</small>' : '<small>حساب ندارد؛ پس از تأیید مدیر، حساب تازه می‌گیرد.</small>'); };
    paint();
    bg.addEventListener('input', e => { const r = e.target.closest('[data-onbt]'); if(r && e.target.dataset.onbtf === 'n'){ read(); clearTimeout(hint.t); hint.t = setTimeout(() => hint(+r.dataset.onbt), 200); } });
    bg.addEventListener('click', async e => {
      const t = e.target;
      if(t.closest('[data-onbx]') || t.closest('[data-onblater]')){ try{ sessionStorage.setItem('siteLogM.onbLater.' + (localStorage.getItem('siteLogM.project.v1') || 'p1'), '1'); }catch(er){} bg.remove(); try{ shrToast('هر وقت خواستید از «جایگاه من در چارت» یا کارت خانه ادامه دهید'); }catch(er){} return; }
      if(t.closest('[data-onbchg]')){ st.chg = true; paint(); return; }
      if(t.closest('[data-onbadd]')){ read(); st.team.push({n: '', rl: '', mob: '', rel: 'sub'}); paint(); return; }
      const dl = t.closest('[data-onbdel]'); if(dl){ read(); st.team.splice(+dl.dataset.onbdel, 1); paint(); return; }
      const pk = t.closest('[data-onbpick]'); if(pk){ read(); st.team[+pk.dataset.onbpick].n = pk.dataset.onbv; paint(); hint(+pk.dataset.onbpick); return; }
      if(t.closest('[data-onbprev]')){ read(); st.step = ext ? 1 : st.step - 1; paint(); return; }
      const nx = t.closest('[data-onbnext]'); if(!nx) return; read();
      if(st.step === 1 && st.prf.mob && !/^[0-9۰-۹+\s-]{8,}$/.test(st.prf.mob)){ try{ needField(bg.querySelector('[data-onbf="mob"]'), 'شمارهٔ موبایل درست نیست'); }catch(er){ showDialog('warn', 'شمارهٔ موبایل درست نیست'); } return; }
      if(st.step === 2 && st.chg && !st.pl.rl && !st.pl.up){ try{ needField(bg.querySelector('[data-onbp="rl"]'), 'سمت یا سرپرست را انتخاب کنید'); }catch(er){ showDialog('warn', 'سمت یا سرپرست را انتخاب کنید'); } return; }
      if(st.step < 4){ st.step = ext ? 4 : st.step + 1; paint(); return; }
      nx.disabled = true; nx.textContent = 'در حال ارسال…';
      try{
        const prf = Object.assign({}, st.prf, {done: 1, at: todayShamsi()}); Object.keys(prf).forEach(k => { if(prf[k] === '') delete prf[k]; });
        await ogSaveRow(ONB_PRF, me, prf); (og.prf = og.prf || new Map()).set(nameKey(me), Object.assign({n: me}, prf));
        if(st.chg && (st.pl.rl || st.pl.up)){ const o = {side: st.pl.side, rl: st.pl.rl, up: st.pl.up, at: todayShamsi()}; await ogSaveRow(OG_REQ_KIND, me, o); (og.req = og.req || new Map()).set(nameKey(me), Object.assign({n: me}, o)); }
        for(const T of st.team){ if(T.old || !T.n || T.n.length < 3) continue; let n = T.n; try{ const M = idMatch(n, 100).filter(x => x.src.has('acc')); if(M.length) n = M[0].n; }catch(er){}
          const q = {by: me, rel: T.rel || 'sub', rl: T.rl || '', mob: T.mob || '', side: st.pl.side || '', at: todayShamsi()}; await ogSaveRow(ONB_PROP, n, q); (og.prop = og.prop || new Map()).set(nameKey(n), Object.assign({n}, q)); }
        /* مدیران پروژه باخبر شوند (یک تلنگر، بی‌متن خصوصی) */
        try{ const A = window.pjAdminsCur ? window.pjAdminsCur() : []; for(const a of A){ if(nameKey(a) === nameKey(me)) continue; await nudgeTo(a, 'تلنگر', 'درخواست تازه در چارت سازمانی', me + ' اطلاعاتش را تکمیل کرد و منتظر تأیید است.', '', {from: me}); } }catch(er){}
        bg.remove(); try{ shrToast('ثبت شد؛ جایگاه و افراد پیشنهادی پس از تأیید مدیر پروژه اعمال می‌شوند'); }catch(er){} try{ homeRender(); }catch(er){}
      }catch(err){ nx.disabled = false; nx.textContent = 'ارسال'; showDialog('err', 'ثبت نشد', friendlyErr(err)); }
    });
  }
  window.onbOpen = onbOpen;
  /* اولین ورود به هر پروژه: کمی بعد از بارگذاری (پس از عضویت و چارت) */
  setTimeout(() => { onbCheck(); }, 6500);

