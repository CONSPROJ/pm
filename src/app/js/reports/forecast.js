  /* ====== پیش‌بینی پایان کار ======
     پیشرفت از «پیشرفت تخصص‌ها» (یا نسبت فعالیت‌های انجام‌شده)؛ تاریخ شروع و پایان از «اطلاعات پروژه»، مگر این‌جا عدد دیگری گذاشته باشند.
     هر روز با اولین باز شدن سامانه یک نقطه از پیشرفت ثبت می‌شود (شناسهٔ «h:تاریخ») تا روند واقعی ساخته شود؛ حساب در lib/forecast. */
  function fxProgress(){ try{ const S0 = pgSkills(); if(S0.length) return {p: S0.reduce((t, x) => t + pgSkillPct(x), 0) / S0.length, k: 'sk', src: 'پیشرفت تخصص‌ها'}; }catch(e){}
    try{ const T0 = (tasksAll || []).filter(r => r && !r.__adm && !r.__admKind); if(T0.length) return {p: T0.filter(r => taskStatus(r).cls === 'done').length / T0.length * 100, k: 'tk', src: 'نسبت فعالیت‌های انجام‌شده'}; }catch(e){} return {p: 0, k: '', src: ''}; }
  const fcEd = () => { try{ return can('fc.edit'); }catch(e){ return false; } };
  /* نقطهٔ امروز؛ یک بار در روز، فقط وقتی همهٔ دادهٔ پیشرفت رسیده باشد. k: از کدام منبع حساب شده؛ نقطه‌های دو منبع با هم سنجیده نمی‌شوند */
  async function fcRecord(){ if(!window.__listsSrv || !fcEd()) return; const P = fxProgress(), id = 'h:' + todayShamsi(); if(!(P.p > 0) || (P.k === 'tk' && !tasksLoaded)) return; const L = await fxList(FX_FC); if(!fxC.has(FX_FC) || L.some(x => x.id === id)) return; await fxPut(FX_FC, id, {p: Math.round(P.p * 10) / 10, k: P.k}); }
  setTimeout(() => { try{ if(activeUserName()) fcRecord().catch(() => null); }catch(e){} }, 14000);
  function fcCalc(){
    const L = fxC.get(FX_FC) || [], cfg = (L.find(x => x.id === 'cfg') || {}).o || {}, pj = pjCur() || {}, t = todayShamsi(), P = fxProgress(), d = v => normDate(v || '') || '';
    const H = L.filter(x => x.id.indexOf('h:') === 0 && (!x.o.k || x.o.k === P.k)).map(x => ({d: x.id.slice(2), p: +x.o.p || 0})).sort((a, b) => String(a.d).localeCompare(String(b.d)));
    const s = d(cfg.s) || d(pj.start), e = d(cfg.e) || d(pj.end); let ct = 0, st = 0;
    try{ (adminAll || []).forEach(a => { if(a && a.row && a.kind === 'contract' && !admCancelled(a.row)) ct += moneyNum(pick(a.row, AD.cAmount)); });
      stLive((adminAll || []).filter(a => a && a.kind === 'statement' && a.row).map(a => a.row)).forEach(r => { st += moneyNum(pick(r, AD.sAmount)); }); }catch(er){}
    /* اسناد مالی ریالی‌اند و بودجهٔ این‌جا به تومان نوشته می‌شود.
       کسی که همهٔ اسناد مالی را نمی‌بیند جمع همان اسناد خودش را می‌بیند؛ برآورد هزینه از جمع ناقص غلط درمی‌آید و نشان داده نمی‌شود */
    let full = false; try{ full = can('rep.cf') || can('bud.manage'); }catch(er){}
    const bac = cfg.b ? cfg.b * 10 : ct;
    return Object.assign({cfg, pj, t, P, H, s, e, ct, st, bac, full}, forecastTime({t, s, e, p: P.p, H}), forecastCost(full ? st : 0, P.p, bac));
  }
  const fcRate = r => { const w = r * 7; return toFa(w >= 1 ? w.toFixed(1) : w.toFixed(2)) + '٪ در هفته'; };
  function fcChart(C){ const o = C.s || (C.H[0] || {}).d; if(!o) return ''; const D = d => faDiff(o, d), n = D(C.t), S = [];
    if(C.s && C.e && D(C.e) > 0) S.push({t: 'برنامه', c: 'plan', p: [[0, 0], [D(C.e), 100]]});
    const A = [[0, C.s ? 0 : C.H[0].p]].concat(C.H.filter(h => D(h.d) > 0 && D(h.d) < n).map(h => [D(h.d), h.p]), [[n, C.P.p]]); S.push({t: 'واقعی', c: 'act', p: A});
    const far = C.fin ? D(C.fin) : null, cap = Math.max(n, C.e ? D(C.e) : n) * 2.2 + 30; if(far > n) S.push({t: 'ادامه با سرعت فعلی', c: 'est', p: [[n, C.P.p], far > cap ? [cap, C.P.p + (100 - C.P.p) * (cap - n) / (far - n)] : [far, 100]]});
    const x = [[0, toFa(o)]]; if(C.e) x.push([D(C.e), 'موعد ' + toFa(C.e)]); if(far > n && far <= cap && Math.abs(far - (C.e ? D(C.e) : -1e9)) > Math.max(far, n) * .3) x.push([far, toFa(C.fin)]);
    return S.length > 1 || A.length > 1 ? pctLines({s: S, x, now: n, tip: d => toFa(normDate(faAddDays(o, d)))}) : ''; }
  function fcPaint(){
    const m = document.getElementById('fcM'); if(!m) return; const C = fcCalc(), ed = fcEd(), M = v => esc(arToman(v)) + ' تومان', done = C.P.p >= 100, fact = (v, t, c) => '<span class="' + (c || '') + '"><b>' + v + '</b><small>' + t + '</small></span>';
    const head = done ? ['کار تمام شده است', 'پیشرفت ثبت‌شده به ۱۰۰٪ رسیده.', 'ok'] : C.fin ? [esc(toFa(C.fin)), 'اگر کار با همین سرعت جلو برود، پروژه در این تاریخ تمام می‌شود.', C.late > 0 ? 'bad' : 'ok'] : C.P.p > 0 ? ['هنوز معلوم نیست', C.stuck ? 'پیشرفت در دو هفتهٔ گذشته جلو نرفته است.' : 'برای برآورد، تاریخ شروع پروژه لازم است.', 'warn'] : ['هنوز پیشرفتی ثبت نشده', 'درصد پیشرفت کارها را در «اطلاعات فضاها» یا خود فعالیت‌ها ثبت کنید تا برآورد ساخته شود.', 'warn'];
    const tag = C.late == null ? '' : C.late > 0 ? '<span class="rg-st bad">' + faDur(C.late) + ' دیرتر از برنامه</span>' : '<span class="rg-st ok">' + (C.late < 0 ? faDur(C.late) + ' زودتر از برنامه' : 'سر موعد') + '</span>';
    const need = !done && C.need != null && C.rate ? (C.need > C.rate * 1.03 ? '<p class="rv-al">' + RV_I.up + '<span>برای رسیدن به موعد باید هفته‌ای ' + esc(fcRate(C.need).replace(' در هفته', '')) + ' جلو برود؛ یعنی ' + toFa((C.need / C.rate).toFixed(1)) + ' برابر سرعت فعلی.</span></p>' : '') : !done && C.e && C.need == null ? '<p class="rv-al">' + RV_I.up + '<span>موعد برنامه گذشته است؛ پایان تازه را در اطلاعات پروژه بنویسید.</span></p>' : '';
    const slow = (() => { try{ return pgSkills().map(s => [s, pgSkillPct(s)]).filter(x => x[1] < 100).sort((a, b) => a[1] - b[1]).slice(0, 6); }catch(e){ return []; } })();
    const cost = C.bac || C.st ? '<section class="rv-c"><h5>هزینه</h5>' + (C.full && C.bac && (C.eac || C.st) ? '<div class="fc-b" title="' + esc('صورت وضعیت تاکنون ' + arToman(C.st) + ' از ' + arToman(C.bac)) + '">' + (() => { const mx = Math.max(C.bac, C.eac || 0, C.st), w = v => (v / mx * 100).toFixed(1) + '%'; return '<i style="width:' + w(C.st) + '"></i>' + (C.eac ? '<s class="' + (C.over > 0 ? 'bad' : '') + '" style="width:' + w(C.eac) + '"></s>' : '') + '<u style="inset-inline-start:' + w(C.bac) + '"></u>'; })() + '</div>' : '')
      + '<div class="rv-fs">' + fact(M(C.bac), C.cfg.b ? 'بودجهٔ مصوب' : C.full ? 'جمع قراردادها' : 'قراردادهایی که می‌بینید') + fact(M(C.st), C.full ? 'صورت وضعیت تاکنون' : 'صورت وضعیت‌هایی که می‌بینید') + (C.eac != null ? fact(M(C.eac), 'برآورد هزینهٔ نهایی', C.over > 0 ? 'bad' : '') : '') + (C.over != null ? fact(M(Math.abs(C.over)), C.over > 0 ? 'بیش از بودجه' : 'کمتر از بودجه', C.over > 0 ? 'bad' : 'ok') : '') + '</div>' + (C.full && C.eac == null ? '<p class="rv-hd">برآورد هزینهٔ نهایی بعد از ۵٪ پیشرفت و اولین صورت وضعیت نشان داده می‌شود.</p>' : '') + '</section>' : '';
    uiView(m.querySelector('.fx-bd'), '<div class="fc"><section class="rv-c fc-h ' + head[2] + '"><small>' + (done || !C.fin ? 'پایان کار' : 'پایان کار با سرعت فعلی') + '</small><h3>' + head[0] + '</h3>' + tag + '<p>' + head[1] + '</p>' + need
      + '<div class="rv-fs">' + fact(toFa(Math.round(C.P.p)) + '٪', 'پیشرفت' + (C.P.src ? ' (' + esc(C.P.src) + ')' : '')) + (C.plan != null && !done ? fact(toFa(Math.round(C.plan)) + '٪', 'برنامه برای امروز', C.plan > C.P.p + 5 ? 'bad' : '') : '') + (C.rate && !done ? fact(fcRate(C.rate), C.days ? 'سرعت ' + toFa(C.days) + ' روز اخیر' : 'میانگین از شروع پروژه') : '') + (C.left && !done ? fact(faDur(C.left), 'مانده') : '') + '</div>'
      + (ed ? '<div class="rg-acts"><button type="button" class="mini" data-fccfg="1">تاریخ‌ها و بودجه</button></div>' : '') + '</section>'
      + (() => { const h = fcChart(C); return h ? '<section class="rv-c"><h5>روند پیشرفت</h5>' + h + '</section>' : ''; })() + cost
      + (slow.length ? '<section class="rv-c"><h5>عقب‌ترین کارها</h5><div class="rv-bs">' + slow.map(([s, p]) => '<div class="rv-b"><span>' + esc(s) + '</span><i><u style="width:' + Math.max(1, p) + '%"></u></i><b>' + toFa(Math.round(p)) + '٪</b></div>').join('') + '</div></section>' : '') + '</div>');
  }
  async function fcOpen(){
    const m = fxModal('fcM', 'پیش‌بینی پایان کار', 'از روی سرعت واقعی پیشرفت و صورت وضعیت‌ها', '<div class="fx-wait">در حال محاسبه…</div>', true); m.classList.add('rv-m');
    m.addEventListener('click', e => { if(e.target.closest('[data-fccfg]')) fcSet(); }); await fxList(FX_FC, true); await fcRecord().catch(() => null); fcPaint();
    /* مبلغ‌ها از اسناد مالی می‌آید؛ اگر هنوز نرسیده بودند، صفحه منتظرشان نمی‌ماند */
    ctrEnsureDocs().then(ok => { if(ok) fcPaint(); }).catch(() => null);
  }
  /* خالی گذاشتن هر خانه یعنی همان «اطلاعات پروژه» یا جمع قراردادها */
  async function fcSet(){ const C = fcCalc(), a = await askForm('تاریخ‌ها و بودجهٔ مبنا', {kind: 'none', text: 'تاریخ شروع و پایان از «اطلاعات پروژه» و بودجه از جمع قراردادها می‌آید. فقط اگر برای این برآورد عدد دیگری می‌خواهید، این‌جا بنویسید.', ok: 'ذخیره',
      more: [{k: 's', t: 'شروع' + (C.pj.start ? ' (اطلاعات پروژه: ' + toFa(C.pj.start) + ')' : ''), kind: 'date', v: C.cfg.s || ''}, {k: 'e', t: 'پایان برنامه' + (C.pj.end ? ' (اطلاعات پروژه: ' + toFa(C.pj.end) + ')' : ''), kind: 'date', v: C.cfg.e || ''}, {k: 'b', t: 'بودجهٔ مصوب (تومان)' + (C.ct ? ' — جمع قراردادها ' + arToman(C.ct) : ''), kind: 'num', v: C.cfg.b || ''}]}); if(!a) return;
    const cfg = Object.assign({}, C.cfg); ['s', 'e'].forEach(k => { if(a.x[k]) cfg[k] = a.x[k]; else delete cfg[k]; }); const b = moneyNum(a.x.b); if(b) cfg.b = b; else delete cfg.b;
    try{ await fxPut(FX_FC, 'cfg', cfg); fcPaint(); shrToast('ذخیره شد'); }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); } }
  window.fcOpen = fcOpen;
