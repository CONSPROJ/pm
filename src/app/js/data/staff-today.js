  /* پرسنل پروژه — نمای امروز: حضور و گزارش هر نفر، بار کاری، موارد نیازمند اقدام */
  function phsOk(){ try{ return can('team.all') || can('att.view'); }catch(e){ return false; } }
  async function phsFill(el){
    if(!el || el.__busy) return; el.__busy = 1;
    const today = todayShamsi(); let b = null;
    try{ [b] = await Promise.all([fetchBundle(today), leaveLoad().catch(() => null)]); }catch(e){}
    el.__busy = 0; if(!el.isConnected) return;
    let names = []; try{ names = listNames(); }catch(e){}
    names = names.filter(n => { try{ return !isContractorPerson(n); }catch(e){ return true; } });
    const rows = (b && b.day && b.day.rows) || [], tasks = (b && b.tasks) || [], adm = (b && b.admin) || null;
    const repN = new Map(); rows.forEach(r => { const k = nameKey(pick(r, F.engineer)); if(k) repN.set(k, (repN.get(k) || 0) + 1); });
    let fri = false, late = false; try{ fri = isOffFa(today); late = pastDeadline(today); }catch(e){}
    let wl = false; try{ wl = can('team.all'); }catch(e){}
    const now0 = new Date(); now0.setHours(0, 0, 0, 0);
    const P = names.map(n => { const k = nameKey(n); let lv = false, rq = false; try{ lv = leaveOnDay(today, n); }catch(e){} try{ rq = ktIsReporter(n); }catch(e){}
      const st = repN.get(k) ? 'rep' : lv ? 'lv' : rq && !fri ? 'miss' : 'na';
      let open = 0, od = 0; if(wl){ try{ kartWorkOf(n, tasks, adm).forEach(r => { if(taskStatus(r).cls === 'done') return; open++; const du = taskDue(r); if(du && du < now0) od++; }); }catch(e){} }
      return {n, st, rows: repN.get(k) || 0, open, od}; });
    const cnt = s => P.filter(x => x.st === s).length;
    const ST = {rep: ['گزارش داده', 'var(--hs-green)'], lv: ['مرخصی', 'var(--hs-violet)'], miss: [late ? 'گزارش نداده' : 'هنوز گزارش نداده', late ? 'var(--hs-red)' : 'var(--hs-gold)'], na: ['بی‌گزارش روزانه', 'var(--hs-slate)']};
    const ava = x => '<button type="button" class="phs-p s-' + x.st + '" data-hrprof="' + esc(x.n) + '" title="' + esc(x.n + ' — ' + ST[x.st][0] + (x.rows ? ' · ' + toFa(x.rows) + ' ردیف' : '')) + '">' + (function(){ try{ return avatarHtml(x.n, 'sm', true); }catch(e){ return esc(x.n.charAt(0)); } })() + '<span>' + esc(String(x.n).replace(/^(آقای|خانم|مهندس|دکتر)\s+/, '').split(' ')[0]) + '</span></button>';
    const ord = {miss: 0, rep: 1, lv: 2, na: 3};
    let h = '<section class="phs-c phs-rc"><h4>حضور و گزارش امروز<small>' + esc(toFa(today)) + (fri ? ' · ' + esc(toFa(holidayAt(today) || 'جمعه')) : '') + '</small></h4>'
      + '<div class="phs-lg">' + ['rep', 'miss', 'lv', 'na'].filter(s => cnt(s)).map(s => '<span style="--c:' + ST[s][1] + '"><i></i>' + ST[s][0] + '<b>' + toFa(cnt(s)) + '</b></span>').join('') + '</div>'
      + (P.length ? '<div class="phs-ps">' + P.slice().sort((a, c) => ord[a.st] - ord[c.st] || a.n.localeCompare(c.n, 'fa')).map(ava).join('') + '</div>' : '<div class="phb-empty">نفری ثبت نشده است.</div>') + '</section>';
    if(wl){ const W = P.filter(x => x.open).sort((a, c) => c.open - a.open).slice(0, 8), mx = Math.max(1, ...W.map(x => x.open));
      const avg = W.length ? P.filter(x => x.open).reduce((t, x) => t + x.open, 0) / P.filter(x => x.open).length : 0;
      h += '<section class="phs-c phs-wl"><h4>بار کاری<small>' + (avg ? 'کار باز · میانگین ' + toFa(Math.round(avg * 10) / 10) : '') + '</small></h4>'
        + (W.length ? '<div class="phs-bars">' + W.map(x => '<button type="button" data-hrprof="' + esc(x.n) + '"><span>' + esc(x.n) + '</span><i><em style="width:' + Math.round((x.open - x.od) / mx * 100) + '%"></em>' + (x.od ? '<em class="od" style="width:' + Math.round(x.od / mx * 100) + '%"></em>' : '') + '</i><b>' + toFa(x.open) + '</b></button>').join('') + '</div><div class="phs-nt"><i class="od"></i>گذشته از موعد</div>' : '<div class="phb-empty">کار بازی برای پرسنل ثبت نشده.</div>') + '</section>'; }
    const A = [];
    P.filter(x => x.st === 'miss').forEach(x => { if(late) A.push(['r', x.n, 'گزارش امروز را ثبت نکرده', 'گذشت مهلت']); });
    if(wl) P.filter(x => x.od).sort((a, c) => c.od - a.od).slice(0, 6).forEach(x => A.push(['w', x.n, toFa(x.od) + ' کار گذشته از موعد', 'پیگیری']));
    let lvApp = false; try{ lvApp = leaveApprover(); }catch(e){}
    if(lvApp){ try{ leaveRows.filter(o => o.st === 'pending').slice(0, 5).forEach(o => A.push(['v', o.who, 'درخواست مرخصی منتظر تأیید', 'بررسی'])); }catch(e){} }
    h += '<section class="phs-c phs-ac"><h4>نیازمند اقدام' + (A.length ? '<u>' + toFa(A.length) + '</u>' : '') + '</h4>'
      + (A.length ? '<div class="phs-al">' + A.slice(0, 8).map(([c, n, t, a]) => '<button type="button" class="' + c + '" data-hrprof="' + esc(n) + '"><span class="phs-av">' + (function(){ try{ return avatarHtml(n, 'sm', true); }catch(e){ return ''; } })() + '</span><span class="phs-t"><b>' + esc(n) + '</b><small>' + esc(t) + '</small></span><em>' + esc(a) + '</em></button>').join('') + '</div>'
        : '<div class="phs-ok">همه چیز روبه‌راه است.</div>') + '</section>';
    el.innerHTML = h; el.classList.add('on');
  }
  function ctdStaffHtml(names, q){
    let adm = false; try{ adm = isAdminUser(); }catch(e){}
    const qq = String(q || '').trim();
    const L = names.map(n => ({n, r: (function(){ try{ return roleOf(n) || ''; }catch(e){ return ''; } })()}))
      .filter(x => !qq || (x.n + ' ' + x.r).indexOf(qq) !== -1 || toEn(x.n + ' ' + x.r).indexOf(toEn(qq)) !== -1)
      .sort((a, b) => a.n.localeCompare(b.n, 'fa'));
    return '<div class="cdx-tb"><label class="mx-q">' + DC_I.search + '<input type="search" id="ctdQ" placeholder="نام یا سمت…" value="' + esc(qq) + '" autocomplete="off"></label></div>'
      + '<div class="cdx-list ctd-list">' + (L.length ? L.map(x => '<div class="cdx-r cdx-st" data-cdxst="' + esc(x.n) + '">'
          + '<span class="cdx-sa">' + avatarHtml(x.n, 'sm', true) + '</span>'
          + '<span class="cdx-m"><b>' + esc(x.n) + '</b><small>' + esc(x.r || 'سمت مشخص نشده') + (function(){ const ph = sphShown(x.n), o = sphOf(x.n);
              return ph ? ' · <span dir="ltr">' + toFa(ph) + '</span>' : o && o.pend && adm ? ' · <em class="sph-pd">شماره منتظر تأیید خودش</em>' : ''; })() + '</small></span>'
          + (adm ? '<span class="cdx-sr">' + (function(){ let h = ''; try{ let sd = 'pm'; try{ const co = window.extPartyOf ? window.extPartyOf(x.n) : ''; if(co) sd = window.coTypeOf(co); }catch(e2){} h = window.roleSelHtml(x.r, null, sd); }catch(e){} return (h || '<select class="u-role"><option value="">— بدون سمت</option></select>').replace('<select class="u-role"', '<select class="u-role cdx-rsel" data-cdxrsel="' + esc(x.n) + '" aria-label="سمت ' + esc(x.n) + '"').replace('</select>', '<option value="__new">+ سمت دیگر…</option></select>'); })()
              + (function(){ const a = window.accOf ? window.accOf(x.n) : null; return a && (a.k === 'adm' || a.k === 'view') ? '<i class="cdx-lv" title="نوع دسترسی">' + esc(a.t) + '</i>' : ''; })() + ctdTeamSelHtml(x.n) + '</span>' : '')
          + (sphShown(x.n) ? '<a class="cdx-b" href="tel:' + esc(telOf(sphShown(x.n))) + '" title="تماس">' + CTC_I.tel + '</a>' : '')
          + (adm ? '<button type="button" class="cdx-b" data-sphedit="' + esc(x.n) + '" title="ثبت یا پیشنهاد شمارهٔ تماس">' + CTC_I.tel + '</button>' : '')
          + '</div>').join('') : '<div class="mx-empty">کسی پیدا نشد.</div>') + '</div>'
      + (adm ? '<div class="cdx-note">سمت با انتخاب از فهرست همان لحظه ثبت می‌شود و همه‌جا (گزارش‌ها، امضاها، کارتابل، چارت) همین است. دسترسی هر نفر از همین سمت (و جایگاهش در چارت) می‌آید؛ مدیر سامانه یا «فقط مشاهده» بودن در «مدیریت سامانه ← کاربران» تعیین می‌شود. شمارهٔ هر نفر را خودش در «تنظیمات ← شمارهٔ تماس من» ثبت و تأیید می‌کند؛ شماره‌ای که شما پیشنهاد می‌کنید تا تأیید خودش نشان داده نمی‌شود.</div>' : '');
  }
  document.addEventListener('change', async e => {
    const sel = e.target.closest && e.target.closest('[data-cdxrsel]'); if(!sel) return;
    const n = sel.dataset.cdxrsel; let r = sel.value;
    if(r === '__new'){ r = await askText('سمت تازه', {label: 'نام سمت', need: 1}); if(!r){ ctcRepaint(); return; } }
    const row = sel.closest('.cdx-st'); sel.disabled = true; if(row) row.classList.add('cdx-saving');
    try{ await savePerson(n, {role: r || null}); try{ await loadPeople(true); }catch(e2){} try{ shrToast('سمت «' + n + '» ثبت شد'); }catch(e3){} ctcRepaint(); }
    catch(err){ sel.disabled = false; if(row) row.classList.remove('cdx-saving'); showDialog('err', 'ثبت نشد', friendlyErr(err)); }
  });
  document.addEventListener('click', async e => {
    const st = e.target.closest && e.target.closest('.cdx-st'); if(st && !e.target.closest('.cdx-sr')){ try{ openProfile(st.dataset.cdxst); }catch(err){} }
  });
