  /* ====== نمای مدیریتی خانه: چند نمودار کوچک ======
     رنگ‌ها از پالت سنجیده (نسخهٔ روشن و تیره جدا)؛ هر نوع سند همان رنگ کاشی‌اش در «اسناد» را دارد.
     هر نشانه با برچسب و عدد کنارش است تا معنا فقط به رنگ نباشد؛ با نگه داشتن موس عدد دقیق دیده می‌شود. */
  const HD_KIND_SLOT = {statement: 1, contract: 2, letter: 3, minute: 4, design: 5};
  /* نیروی هفت روز اخیر برای داشبورد: یک بار در هر ۱۰ دقیقه، فقط ستون‌های لازم */
  const HM_WK = {at: 0, busy: false, d: null};
  function hmWeek(){
    if(HM_WK.busy || (HM_WK.d && Date.now() - HM_WK.at < 600000)) return HM_WK.d;
    HM_WK.busy = true;
    const days = []; let d0 = todayShamsi(); for(let i = 0; i < 7; i++){ days.unshift(d0); d0 = faMinusDay(d0) || d0; }
    const rg = '&date_fa=gte.' + encodeURIComponent(days[0]) + '&date_fa=lte.' + encodeURIComponent(days[6]);
    /* کارگران حاضر (حضور روزانهٔ نیروی کارگری) هم در شمار نفرات هر روز می‌آیند */
    Promise.all([window.supaAllPages('activities?select=id,date_fa,contractor,ostad,shagerd' + rg),
                 window.supaAllPages('worker_daily?select=id,date_fa,worker_code,state' + rg).catch(() => [])])
      .then(([rows, wr]) => { const M = new Map(days.map(d => [d, {d, t: 0, w: 0, c: new Map()}]));
        (rows || []).forEach(r => { const o = M.get(normDate(r.date_fa) || r.date_fa); if(!o) return; const n = (num(r.ostad) || 0) + (num(r.shagerd) || 0); o.t += n;
          const c = String(r.contractor || '').trim(); if(c && !isAmani(c)) o.c.set(c, (o.c.get(c) || 0) + n); });
        const seenW = new Set();
        (wr || []).forEach(r => { if(r.state === 'off') return; const d = normDate(r.date_fa) || r.date_fa, o = M.get(d); if(!o) return;
          const k = d + '|' + String(r.worker_code || ''); if(r.worker_code && seenW.has(k)) return; seenW.add(k); o.w++; o.t++; });
        HM_WK.d = days.map(d => M.get(d)); HM_WK.at = Date.now(); HM_WK.busy = false; try{ homeSoon(); }catch(e){} })
      .catch(() => { HM_WK.busy = false; HM_WK.at = Date.now(); HM_WK.d = HM_WK.d || []; });
    return HM_WK.d;
  }
  /* نمودارهای مدیریتی فقط برای سطوح بالا (دسترسی «نمودارهای مدیریتی خانه») */
  const hmDashOk = () => { try{ return canAny('home.dash'); }catch(e){ return false; } };
  /* هر نوع آمار خانه دسترسی جدا دارد (ماتریس دسترسی‌ها ← گزارش‌ها). تیم بیرونی (فضای شرکت) آمار کل پروژه را هرگز نمی‌بیند؛ فقط کارهای خودش */
  const hmWide = () => { try{ return isAdminUser() || !coScopeMe(); }catch(e){ return true; } };
  const hmCapX = k => { try{ return canAny(k); }catch(e){ return false; } };
  const hmG = {
    tasks: () => hmWide() && tabOk('tasks') && hmCapX('home.tasks'),
    docs: () => hmWide() && tabOk('admin') && hmCapX('home.docs'),
    fin: () => hmWide() && tabOk('admin') && hmCapX('home.fin'),
    site: () => hmWide() && tabOk('view') && hmSite() && hmCapX('home.site')};
  window.hmG = hmG;
  /* نقطهٔ فعال = کارتی که وسطش به وسط ردیف نزدیک‌تر است (مستقل از پهنای کارت و فاصله؛ در RTL هم درست)؛ تعداد نقطه‌ها = تعداد کارت‌های دیده‌شده */
  window.hd4DotsSync = function(g, rebuild){ const dw = g && g.parentElement && g.parentElement.querySelector(':scope > .hd4-dots'); if(!dw) return;
    const C = Array.from(g.children).filter(c => c.offsetWidth > 0);
    if(dw.children.length !== C.length) dw.innerHTML = C.map(() => '<i></i>').join('');
    const gr = g.getBoundingClientRect(), mid = gr.left + gr.width / 2; let bi = 0, bd = 1e9;
    /* لبه‌ها: ابتدای ردیف = اولی، انتهای ردیف = آخری */
    const max = g.scrollWidth - g.clientWidth, sl = Math.abs(g.scrollLeft);
    if(max > 0 && sl >= max - 4) bi = C.length - 1; else if(sl > 4) C.forEach((c, i) => { const r = c.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - mid); if(d < bd){ bd = d; bi = i; } });
    Array.from(dw.children).forEach((d, j) => d.classList.toggle('on', j === bi)); };
  document.addEventListener('click', e => { const d = e.target.closest && e.target.closest('.hd4-dots > i'); if(!d) return; const dw = d.parentElement, g = dw.parentElement && dw.parentElement.querySelector(':scope > .hd4-g, :scope > .hdb-g'); if(!g) return;
    const C = Array.from(g.children).filter(c => c.offsetWidth > 0), c = C[Array.from(dw.children).indexOf(d)]; if(c) c.scrollIntoView({behavior: 'smooth', inline: 'start', block: 'nearest'}); });
  document.addEventListener('scroll', e => { const g = e.target; if(!g || !g.classList || !g.classList.contains('hdb-g')) return;
    if(g.__dq) return; g.__dq = requestAnimationFrame(() => { g.__dq = 0; window.hd4DotsSync(g); }); }, true);

  /* ====== نوار شاخص‌های پروژه (خانهٔ دسکتاپ) ======
     چهار کاشی هم‌قد: عدد اصلی + یک نمودار کوچک کنار آن (حلقه، نوار تفکیکی، ستون ماهانه، خط هفت روز).
     جزئیات بیشتر در «داشبورد پروژه» زیر کارت است؛ اینجا فقط یک نگاه سریع. هر نشانه راهنمای شناور دارد. */

  /* ====== انتخاب نمودارهای داشبورد ======
     هر مدیر خودش انتخاب می‌کند چه ببیند (روی همین دستگاه/کاربر)؛ ادمین پیش‌فرض پروژه را برای همه تعیین می‌کند
     (lists «ماژول‌های پروژه» شناسهٔ dash). انتخاب شخصی بر پیش‌فرض ادمین مقدم است و «بازگشت به پیش‌فرض» دارد. */
  const DASH_W = [['pg', 'پیشرفت فیزیکی', 'کاشی'], ['tk', 'فعالیت‌ها', 'کاشی'], ['dc', 'اسناد در جریان', 'کاشی'], ['pr', 'خرید باز', 'کاشی'],
                  ['hr', 'نیروی کارگاه · روند ۳۰ روز', 'نمودار'], ['fn', 'مطالبات پیمانکاران', 'نمودار'], ['fl', 'گردش صورت وضعیت‌ها', 'نمودار'], ['pp', 'تیم پروژه و ذی‌نفعان', 'نمودار']];
  const dashPk = () => { let id = ''; try{ id = pjHdrId(); }catch(e){} return id || 'x'; };
  const dashUk = () => 'siteLogM.dashOff.' + dashPk() + '.' + (activeUserName() || '');
  const DASH = {def: null, at: 0, busy: false};
  try{ DASH.def = JSON.parse(localStorage.getItem('siteLogM.dashDef.' + dashPk()) || 'null'); }catch(e){}
  function dashDefLoad(force){
    if(DASH.busy || (!force && DASH.at && Date.now() - DASH.at < 600000)) return;
    DASH.busy = true;
    fxList('ماژول‌های پروژه', !!force).then(L => { const x = (L || []).find(r => r.id === 'dash'); const a = x && x.o && Array.isArray(x.o.off) ? x.o.off : [];
      const ch = JSON.stringify(a) !== JSON.stringify(DASH.def || []); DASH.def = a; try{ localStorage.setItem('siteLogM.dashDef.' + dashPk(), JSON.stringify(a)); }catch(e){} if(ch){ try{ homeSoon(); }catch(e){} } })
      .catch(() => {}).finally(() => { DASH.busy = false; DASH.at = Date.now(); });
  }
  function dashOffSet(){
    dashDefLoad();
    let u = null; try{ u = JSON.parse(localStorage.getItem(dashUk()) || 'null'); }catch(e){}
    return new Set(Array.isArray(u) ? u : (DASH.def || []));
  }
  window.dashPick = function(){
    let isA = false; try{ isA = isAdminUser(); }catch(e){}
    const off = dashOffSet(); let mine = null; try{ mine = JSON.parse(localStorage.getItem(dashUk()) || 'null'); }catch(e){}
    const m = fxModal('dashM', 'نمودارهای داشبورد', 'انتخاب کنید در «نمای پروژه» چه ببینید.' + (isA ? ' به‌عنوان ادمین می‌توانید همین را پیش‌فرض همهٔ کاربران پروژه کنید.' : ''), '', false);
    const B = m.querySelector('.fx-bd');
    const paint = () => { B.innerHTML = ['کاشی', 'نمودار'].map(g => '<section class="dsh-g"><h4>' + (g === 'کاشی' ? 'کاشی‌های بالا' : 'نمودارها') + '</h4>'
        + DASH_W.filter(w => w[2] === g).map(([k, t]) => '<label class="dsh-r' + (off.has(k) ? '' : ' on') + '"><span>' + t + '</span><input type="checkbox" data-dshk="' + k + '"' + (off.has(k) ? '' : ' checked') + '><i class="dsh-sw" aria-hidden="true"></i></label>').join('') + '</section>').join('')
      + '<div class="dsh-f">' + (mine ? '<button type="button" class="mini" data-dshreset="1">بازگشت به پیش‌فرض پروژه</button>' : '<small>' + (DASH.def && DASH.def.length ? 'اکنون پیش‌فرض ادمین را می‌بینید' : '') + '</small>') + '<span>'
      + (isA ? '<button type="button" class="mini" data-dshall="1">ذخیره برای همهٔ کاربران</button>' : '') + '<button type="button" class="mini go" data-dshsave="1">ذخیره</button></span></div>'; };
    paint();
    B.onchange = e => { const c = e.target.closest('[data-dshk]'); if(!c) return; c.checked ? off.delete(c.dataset.dshk) : off.add(c.dataset.dshk); paint(); };
    B.onclick = async e => {
      if(e.target.closest('[data-dshreset]')){ try{ localStorage.removeItem(dashUk()); }catch(er){} m.remove(); try{ homeSoon(); }catch(er){} return; }
      if(e.target.closest('[data-dshsave]')){ try{ localStorage.setItem(dashUk(), JSON.stringify(Array.from(off))); }catch(er){} m.remove(); try{ homeSoon(); }catch(er){} try{ shrToast('داشبورد ذخیره شد'); }catch(er){} return; }
      const al = e.target.closest('[data-dshall]'); if(al){ al.disabled = true;
        try{ await fxPut('ماژول‌های پروژه', 'dash', {off: Array.from(off), by: activeUserName(), at: Date.now()}); }catch(er){ al.disabled = false; showDialog('warn', 'ثبت نشد', lastServerError || 'دوباره تلاش کنید.'); return; }
        DASH.def = Array.from(off); try{ localStorage.setItem('siteLogM.dashDef.' + dashPk(), JSON.stringify(DASH.def)); localStorage.removeItem(dashUk()); }catch(er){}
        m.remove(); try{ homeSoon(); }catch(er){} try{ shrToast('پیش‌فرض داشبورد برای همه ذخیره شد'); }catch(er){} }
    };
  };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-dshpick]'); if(!b) return; e.preventDefault(); e.stopPropagation(); window.dashPick(); }, true);
  function hzKpis(day, dDate, adm, tk, prc){
    const TL = [], pct = (a, b) => b ? Math.round(a / b * 100) : 0;
    const OFF = dashOffSet();
    const tile = (cls, ic, l, big, unit, sub, viz, attr, side) => OFF.has(cls.split(' ')[0].slice(2)) ? 0 : TL.push('<div class="hzk-t ' + cls + (side ? ' sd' : '') + '" ' + attr + ' role="button" tabindex="0"><div class="hzk-x"><span class="hzk-l"><i>' + (HM_I[ic] || '') + '</i>' + l + '</span>'
      + '<b class="hzk-v">' + big + (unit ? '<small>' + unit + '</small>' : '') + '</b><span class="hzk-s">' + (sub || '&nbsp;') + '</span>' + (side ? '' : '<div class="hzk-z">' + viz + '</div>') + '</div>' + (side ? '<div class="hzk-z">' + viz + '</div>' : '') + '</div>');
    /* پیشرفت فیزیکی: میانگین تخصص‌ها + سه تخصص اصلی */
    try{ const S0 = window.hmG && (window.hmG.site() || window.hmG.tasks()) ? pgSkills() : []; if(S0.length){ const A = S0.map(x => [x, Math.round(pgSkillPct(x))]), avg = Math.round(A.reduce((t, x) => t + x[1], 0) / A.length);
      tile('k-pg', 'chart', 'پیشرفت فیزیکی', toFa(avg) + '٪', '', toFa(A.length) + ' تخصص · ' + toFa(A.filter(x => x[1] >= 100).length) + ' تمام‌شده',
        '<div class="hzk-pgs">' + A.sort((x, y) => y[1] - x[1]).slice(0, 3).map(x => '<span data-tip="' + hdbTip(x[0], [['پیشرفت', toFa(x[1]) + '٪', 'g']]) + '"><u>' + esc(x[0]) + '</u><i><b style="width:' + Math.min(100, x[1]) + '%"></b></i><em>' + toFa(x[1]) + '٪</em></span>').join('') + '</div>', 'data-hzgo="view:pc"'); } }catch(e){}
    /* فعالیت‌ها */
    if(window.hmG.tasks() && (tasksAll || []).length){
      const S = {done: 0, doing: 0, todo: 0, late: 0};
      (tasksAll || []).forEach(r => { if(!r || r.__adm || !pick(r,T.id)) return; const sd = String(pick(r,T.side) || '').trim(); if(sd === 'فعالیت عمومی' || sd === 'کار اداری') return;
        let st = 'none'; try{ st = taskStatus(r).cls; }catch(e){} if(st === 'done'){ S.done++; return; } const d = daysSince(pick(r,T.due)); if(d != null && d > 0) S.late++; else if(st === 'doing') S.doing++; else S.todo++; });
      const tot = S.done + S.doing + S.todo + S.late;
      if(tot){
        const seg = [['done', 'انجام‌شده', S.done], ['doing', 'در حال انجام', S.doing], ['todo', 'شروع‌نشده', S.todo], ['late', 'عقب از موعد', S.late]];
        let off = 25; const gap = seg.filter(x => x[2]).length > 1 ? 2 : 0;
        const arcs = seg.filter(x => x[2]).map(([k, l, n]) => { const L = n / tot * 100, a = '<circle class="k-' + k + '" r="15.9155" cx="18" cy="18" stroke-dasharray="' + Math.max(0.01, L - gap).toFixed(2) + ' ' + (100 - Math.max(0.01, L - gap)).toFixed(2) + '" stroke-dashoffset="' + off.toFixed(2) + '"></circle>'; off -= L; return a; }).join('');
        tile('k-tk', 'task', 'فعالیت‌ها', '<span data-cnt="' + (tot - S.done) + '">' + toFa(tot - S.done) + '</span>', 'باز', S.late ? '<em class="bad">' + toFa(S.late) + ' عقب از موعد</em>' : '<em class="ok">همه در موعد</em>',
          '<div class="hzk-ring" data-tip="' + hdbTip('فعالیت‌ها · ' + toFa(tot), seg.map(([k, l, n]) => [l, toFa(n), 'k-' + k])) + '"><svg viewBox="0 0 36 36" aria-hidden="true"><circle class="bg" r="15.9155" cx="18" cy="18"></circle>' + arcs + '</svg><span>' + toFa(pct(S.done, tot)) + '٪</span></div>', 'data-hm="tasks"', true);
      }
    }
    /* اسناد در جریان */
    if(window.hmG.docs() && adm && (adminAll || []).length){
      const L = HM_KINDS.map(x => ({k: x.k, t: x.t, n: (adm[x.k] || {}).n || 0, hot: (adm[x.k] || {}).hot || 0}));
      const all = L.reduce((t, x) => t + x.n, 0), hot = hmAllAlerts() ? L.reduce((t, x) => t + x.hot, 0) : 0;
      tile('k-dc', 'doc', 'اسناد در جریان', '<span data-cnt="' + all + '">' + toFa(all) + '</span>', 'سند', hot ? '<em class="bad">' + toFa(hot) + ' بحرانی</em>' : '<em class="ok">بدون مورد بحرانی</em>',
        '<div class="hzk-seg">' + L.filter(x => x.n).map(x => '<i class="s' + HD_KIND_SLOT[x.k] + '" style="flex:' + x.n + '" data-hmcat="' + x.k + '" data-tip="' + hdbTip(x.t, [['در جریان', toFa(x.n), 's' + HD_KIND_SLOT[x.k]]].concat(x.hot && hot ? [['بحرانی', toFa(x.hot), '']] : [])) + '"></i>').join('') + '</div>'
        + '<div class="hzk-sl">' + L.filter(x => x.n).map(x => '<span><i class="s' + HD_KIND_SLOT[x.k] + '"></i>' + x.t + ' ' + toFa(x.n) + '</span>').join('') + '</div>', 'data-hm="admin"');
    }
    /* خرید باز */
    /* خالی (بی درخواست باز) نمایش داده نمی‌شود */
    if(prc && hmCan('write.prc') && (prc.open || 0)){
      const ph = hmAllAlerts() ? (prc.hot || 0) : 0, op = prc.open || 0;
      tile('k-pr' + (op ? '' : ' is-zero'), 'prc', 'خرید باز', '<span data-cnt="' + op + '">' + toFa(op) + '</span>', 'درخواست', ph ? '<em class="bad">' + toFa(ph) + ' بحرانی</em>' : (op ? '<em class="ok">بدون مورد بحرانی</em>' : '<em>خرید بازی نیست</em>'),
        (op ? '' : '<!--') + '<div class="hzk-two" data-tip="' + hdbTip('خرید', [['جاری', toFa(op - ph), 'a'], ['بحرانی', toFa(ph), 'r']]) + '"><i class="a" style="flex:' + Math.max(1, op - ph) + '"></i>' + (ph ? '<i class="bd" style="flex:' + ph + '"></i>' : '') + '</div>' + (op ? '' : '-->'), 'data-hm="prcList"');
    }
    if(!TL.length) return '';
    return '<div class="hzk n' + TL.length + '">' + TL.join('') + '<div class="hdb-tt" hidden></div></div>';
  }
  const PJ_HUES = [205, 168, 248, 282, 24, 336, 142, 190];
  const PJ_HUE_SET = [[212, 'آبی'], [196, 'فیروزه‌ای'], [168, 'سبزآبی'], [142, 'سبز'], [96, 'زیتونی'], [42, 'کهربایی'], [24, 'نارنجی'], [4, 'شرابی'], [336, 'گلبهی'], [282, 'بنفش'], [248, 'نیلی'], [220, 'سرمه‌ای']];
  /* رنگ غالب عکس: پیکسل‌های پررنگ و نه خیلی تیره/روشن وزن بیشتری دارند */
  function pjHueFromImg(src){ return new Promise(res => { if(!src) return res(null); const im = new Image(); im.crossOrigin = 'anonymous';
    im.onload = () => { try{ const c = document.createElement('canvas'); c.width = c.height = 40; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 40, 40); const d = x.getImageData(0, 0, 40, 40).data, B = new Array(36).fill(0);
      for(let i = 0; i < d.length; i += 4){ const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, dl = mx - mn; if(dl < .08) continue;
        const sat = dl / (1 - Math.abs(2 * l - 1)); let hh = mx === r ? ((g - b) / dl) % 6 : mx === g ? (b - r) / dl + 2 : (r - g) / dl + 4; hh = (hh * 60 + 360) % 360; B[Math.floor(hh / 10)] += sat * (1 - Math.abs(l - .5) * 1.6); }
      let bi = -1, bv = 0; B.forEach((v, i) => { if(v > bv){ bv = v; bi = i; } }); res(bi < 0 ? null : bi * 10 + 5); }catch(e){ res(null); } };
    im.onerror = () => res(null); im.src = src; }); }
  function pjHue(id){ try{ const p = PJ.all && PJ.all.get(id); if(p && p.hue !== undefined && p.hue !== null && p.hue !== '' && isFinite(+p.hue)) return +p.hue; }catch(e){} let h = 0; String(id || '').split('').forEach(c => { h = (h * 7 + c.charCodeAt(0)) % 997; }); return PJ_HUES[h % PJ_HUES.length]; }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-pjhs]'); if(!b) return;
    e.preventDefault(); if(b.dataset.pjhs !== PJ.cur) pjSwitch(b.dataset.pjhs); else b.closest('.pj4')?.querySelector('[data-pjopen]')?.click(); });
  /* شمارش اعداد هنگام ورود (فقط بار اول) */
  function h3Count(box){
    if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    /* فقط یک بار در هر باز شدن صفحه؛ زیر پردهٔ آغاز یا در ساخت دوبارهٔ خانه (رسیدن داده‌های تازه) اعداد از صفر نمی‌شمارند */
    if(window.__h3CntDone || document.getElementById('pmBoot')){ window.__h3CntDone = 1; return; }
    window.__h3CntDone = 1;
    box.querySelectorAll('[data-cnt]').forEach(el => {
      const to = +el.dataset.cnt || 0; if(to < 2) return;
      const t0 = performance.now(), dur = 700 + Math.min(500, to * 8);
      const step = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = toFa(Math.round(to * e)); if(k < 1) requestAnimationFrame(step); };
      el.textContent = toFa(0); requestAnimationFrame(step);
    });
  }
  /* خانهٔ دسکتاپ: سرآیند تمیز (خوش‌آمد، تاریخ و پروژه در یک خط، دکمه‌ها کنارش)، نوار فوری‌ترین کار،
     و دو تابلوی هم‌شکل «کارهای من» و «پروژه» با شاخص‌های یکسان؛ همان ویژگی‌های کلیک خانه */

  /* ====== داشبورد پروژه (خانهٔ دسکتاپ) ======
     چهار پنل: روند نیروی ۳۰ روز (امانی/پیمانی، ناحیهٔ انباشته با خط‌کش و راهنما)، پیمانکاران پرکار (نفر-روز)،
     مطالبات هر پیمانکار (پرداخت‌شده/مانده) و قیف گردش صورت وضعیت‌ها. هر نشانه راهنمای شناور دارد. */
  /* خواندن همهٔ ردیف‌ها صفحه‌به‌صفحه (سرور حداکثر ۱۰۰۰ ردیف در هر درخواست می‌دهد)، تازه‌ترین اول */
  async function supaAllPages(q){ const out = []; for(let off = 0, pg = 0; pg < 60; pg++, off += 1000){ const L = await supaFetch(q + '&order=date_fa.desc,id.desc&limit=1000&offset=' + off, {prefer: 'return=representation'}) || []; out.push(...L); if(L.length < 1000) break; } return out; }
  window.supaAllPages = supaAllPages;
  const HDB = {at: 0, busy: false, d: null}, HDBL = {at: 0, busy: false, d: null};
  /* بار روزها (امانی/پیمانی و کارکرد هر پیمانکار در هر روز) — برای ۳۰ روز و برای بازهٔ بلند (۶ ماه شمسی) */
  function hdbLoad(days, S){
    S.busy = true;
    const rg = '&date_fa=gte.' + encodeURIComponent(days[0]) + '&date_fa=lte.' + encodeURIComponent(days[days.length - 1]);
    /* امانی = کارگران حاضر (حضور روزانهٔ نیروی کارگری) + ردیف‌های امانی گزارش؛ پیمانی = بقیهٔ پیمانکاران */
    /* سرور در هر درخواست حداکثر ۱۰۰۰ ردیف می‌دهد؛ صفحه‌به‌صفحه، تازه‌ترین اول */
    const all = supaAllPages;
    Promise.all([all('activities?select=id,date_fa,contractor,ostad,shagerd' + rg),
                 all('worker_daily?select=id,date_fa,worker_code,state' + rg).catch(() => [])]).then(([rows, wr]) => {
      const M = new Map(days.map(d => [d, {d, am: 0, pe: 0, c: {}}]));
      { const seen = new Set(); (wr || []).forEach(r => { if(r.state === 'off') return; const d = normDate(r.date_fa) || r.date_fa, o = M.get(d); if(!o) return; const k = d + '|' + (r.worker_code || ''); if(seen.has(k)) return; seen.add(k); o.am++; }); }
      (rows || []).forEach(r => { const o = M.get(normDate(r.date_fa) || r.date_fa); if(!o) return; const n = (num(r.ostad) || 0) + (num(r.shagerd) || 0); const c = String(r.contractor || '').trim();
        if(c && isAmani(c)) o.am += n; else o.pe += n; if(c) o.c[c] = (o.c[c] || 0) + n; });
      const dd = Array.from(M.values());
      S.d = {days: dd, ctr: hdbCtrOf(dd)}; S.at = Date.now();
    }).catch(() => { S.d = S.d || {days: [], ctr: []}; S.at = Date.now(); }).finally(() => { S.busy = false; try{ homeSoon(); }catch(e){} });
  }
  function hdbCtrOf(days){ const C = new Map(); days.forEach(x => { Object.keys(x.c || {}).forEach(k => C.set(k, (C.get(k) || 0) + x.c[k])); }); return Array.from(C.entries()).sort((a, b) => b[1] - a[1]); }
  function hdbMonth(){
    if(HDB.busy || (HDB.d && Date.now() - HDB.at < 600000)) return HDB.d;
    const days = []; let d0 = todayShamsi(); for(let i = 0; i < 30; i++){ days.unshift(d0); d0 = faMinusDay(d0) || d0; }
    hdbLoad(days, HDB);
    return HDB.d;
  }
  /* بازهٔ بلند: از اول ماه شمسیِ پنج ماه پیش تا امروز (شش ماه کامل برای مقایسهٔ ماه‌به‌ماه، و ۹۰ روز برای «۳ ماه») */
  function hdbLong(){
    if(HDBL.busy || (HDBL.d && Date.now() - HDBL.at < 600000)) return HDBL.d;
    const t = faParts(todayShamsi()); if(!t) return HDBL.d;
    let y = t[0], m = t[1] - 5; while(m < 1){ m += 12; y--; }
    const stop = toFa(y + '/' + String(m).padStart(2, '0') + '/01');
    const days = []; let d0 = todayShamsi(); for(let i = 0; i < 200; i++){ days.unshift(d0); if(faCmp(d0, stop) <= 0) break; d0 = faMinusDay(d0) || d0; }
    hdbLoad(days, HDBL);
    return HDBL.d;
  }
  const HDB_SK = 'siteLogM.hdbSpan';
  function hdbSpan(){ let v = ''; try{ v = localStorage.getItem(HDB_SK) || ''; }catch(e){} return v === '90' ? '90' : '30'; }
  /* داده‌ای که کارت با نما و بازهٔ فعلی می‌خواهد؛ تا بازهٔ بلند برسد همان ۳۰ روز با نشان «در حال خواندن» */
  function hdbData(){
    const base = hdbMonth(), view = hdbView(), sp = hdbSpan();
    if(view !== 'month' && sp !== '90') return base ? Object.assign({}, base, {span: '30'}) : base;
    const Lg = hdbLong();
    if(!Lg || !Lg.days || !Lg.days.length) return base ? Object.assign({}, base, {span: '30', ld: 1}) : base;
    if(view === 'month') return Object.assign({}, Lg, {span: 'm'});
    const dd = Lg.days.slice(-90); return {days: dd, ctr: hdbCtrOf(dd), span: '90'};
  }
  const hdbTip = (t, rows) => esc(JSON.stringify({t, r: rows}));
  function hdbBuckets(days, kind){
    const MON = ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
    const out = [], today = todayShamsi(); let cur = null;
    days.forEach(x => { const pp = faParts(x.d); if(!pp) return; let key, lb = '';
      if(kind === 'month'){ key = pp[0] * 100 + pp[1]; lb = MON[pp[1] - 1] + (pp[1] === 1 ? ' ' + toFa(String(pp[0]).slice(2)) : ''); }
      else { const g = faToDate(x.d); const dow = g ? (g.getDay() + 1) % 7 : 0; key = g ? Math.round((g.getTime() - dow * 864e5) / 864e5) : 0; }
      if(!cur || cur.key !== key){ cur = {key, lb, a: x.d, b: x.d, L: []}; out.push(cur); }
      cur.b = x.d; cur.L.push(x); });
    /* هفتهٔ اول بازه اگر ناقص باشد (از وسط هفته شروع شده) کنار می‌رود تا مقایسه منصفانه باشد */
    if(kind !== 'month' && out.length > 1 && out[0].L.length < 7){ const g = faToDate(out[0].a); if(g && g.getDay() !== 6) out.shift(); }
    return out.map(w => { const wd = w.L.filter(x => x.am + x.pe > 0), n = wd.length, sa = wd.reduce((t, x) => t + x.am, 0), sp = wd.reduce((t, x) => t + x.pe, 0);
      return {a: w.a, b: w.b, lb: w.lb, n, am: n ? Math.round(sa / n) : 0, pe: n ? Math.round(sp / n) : 0, tot: sa + sp, cur: w.L.some(x => x.d === today)}; });
  }
  function hdbArea(D){
    /* روز ناقص آخر (امروزی که گزارش امانی‌اش هنوز نیامده، یا روزهای آخر بی‌هیچ گزارش) از نمودار و مقایسه بیرون می‌ماند؛
       گزارش امانی معمولاً عصر ثبت می‌شود و پیش‌تر امروز «۰» و نسبت به هفتهٔ قبل «−۱۰۰٪» نشان داده می‌شد */
    const L = (D.days || []).slice(), today = todayShamsi(), hadAm = L.some(x => x.am > 0); let cut = 0;
    while(L.length > 2){ const z = L[L.length - 1]; if(z.am + z.pe === 0 || (z.d === today && hadAm && z.am === 0)){ L.pop(); cut++; } else break; }
    /* روز بی‌گزارش (جمعه، تعطیل) نقطهٔ صفر نیست؛ از نمودار کنار گذاشته می‌شود و دو روز کناری به هم وصل می‌شوند */
    for(let i = L.length - 1; i >= 0; i--) if(L[i].am + L[i].pe === 0) L.splice(i, 1);
    const W = 600, H = 110, P = 4, n = L.length; if(n < 2) return '';
    const lastD = L[n - 1].d, partial = lastD !== today;
    const tot = L.map(x => x.am + x.pe), max = Math.max(1, ...tot) * 1.1;
    const X = i => P + i * (W - 2 * P) / (n - 1);
    /* منحنی نرم (Catmull-Rom → Bézier با کشش کم) به‌جای خط شکسته */
    /* منحنی یکنوا (Fritsch–Carlson): از نقطه‌ها بیرون نمی‌زند؛ دو روز برابر یعنی خط صاف، نه فرورفتگی */
    const curve = (pts, mv) => { const m = pts.length; let d = (mv ? 'M' : 'L') + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1); if(m < 2) return d;
      const dx = [], sl = [], t = []; for(let i = 0; i < m - 1; i++){ dx[i] = pts[i + 1][0] - pts[i][0]; sl[i] = (pts[i + 1][1] - pts[i][1]) / (dx[i] || 1); }
      t[0] = sl[0]; t[m - 1] = sl[m - 2]; for(let i = 1; i < m - 1; i++) t[i] = sl[i - 1] * sl[i] <= 0 ? 0 : 3 * (dx[i - 1] + dx[i]) / ((2 * dx[i] + dx[i - 1]) / sl[i - 1] + (dx[i] + 2 * dx[i - 1]) / sl[i]);
      for(let i = 0; i < m - 1; i++){ const h = dx[i] / 3, p1 = pts[i], p2 = pts[i + 1];
        d += ' C' + (p1[0] + h).toFixed(1) + ' ' + (p1[1] + t[i] * h).toFixed(1) + ' ' + (p2[0] - h).toFixed(1) + ' ' + (p2[1] - t[i + 1] * h).toFixed(1) + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1); } return d; };
    
    
    const am = L.map(x => x.am), all = tot, zero = L.map(() => 0);
    /* میانگین‌ها فقط روی روزهایی که گزارش دارند (جمعه و تعطیل صفر حساب نمی‌شوند) */
    const nz = tot.filter(v => v > 0), avg = nz.length ? Math.round(nz.reduce((a, b) => a + b, 0) / nz.length) : 0, last = tot[n - 1];
    const pw = tot.slice(-8, -1).filter(v => v > 0), prev = pw.length ? pw.reduce((a, b) => a + b, 0) / pw.length : 0;
    const dv = prev ? Math.round((last - prev) / prev * 100) : 0;
    /* کارت نیروی کارگاه از نو — چهار نما (روند، روزانه، پیمانکاران، هفتگی)، محور عمودی، خط میانگین، نقطهٔ آخرین روز و عکس‌های تمیز */
    const view = hdbView();
    const nice = v => { v = Math.max(1, v); const r = v / 4, p = Math.pow(10, Math.floor(Math.log10(r))), f = r / p, st = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; return Math.ceil(v * 1.04 / st) * st; };
    const pk = tot.reduce((b, v, i) => v > tot[b] ? i : b, 0);
    const kv = (t, v, cls, sub) => '<span class="' + (cls || '') + '"><u>' + t + '</u><b>' + v + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span>';
    const spK = D.span || '30', spT = spK === 'm' ? 'شش ماه اخیر' : spK === '90' ? '۳ ماه اخیر' : '۳۰ روز اخیر', spN = spK === 'm' ? 'شش ماه' : spK === '90' ? '۹۰ روز' : '۳۰ روز';
    /* بازه و نما در یک نوار پیوسته، با جداکنندهٔ باریک */
    const spSeg = view === 'month' ? '' : [['30', '۳۰ روز'], ['90', '۳ ماه']].map(([k, t]) => '<button type="button" aria-pressed="' + (hdbSpan() === k) + '" class="sp' + (hdbSpan() === k ? ' on' : '') + '" data-hdbsp="' + k + '">' + t + '</button>').join('') + '<i class="hdb2-sep" aria-hidden="true"></i>';
    const seg = '<div class="hdb2-ctl"><div class="hdb2-vs" role="tablist" aria-label="بازه و نمای نمودار">' + spSeg + [['trend', 'روند'], ['day', 'روزانه'], ['ctr', 'پیمانکاران'], ['week', 'هفتگی'], ['month', 'ماهانه']].map(([k, t]) => '<button type="button" role="tab" aria-selected="' + (view === k) + '" class="' + (view === k ? 'on' : '') + '" data-hdbv="' + k + '">' + t + '</button>').join('') + '</div></div>';
    const yAx = (mx) => '<div class="hdb2-y">' + [mx, mx / 2, 0].map(v => '<span>' + toFa(Math.round(v)) + '</span>').join('') + '</div>';
    const grid = '<line class="gl" x1="0" x2="' + W + '" y1="' + (H / 2).toFixed(0) + '" y2="' + (H / 2).toFixed(0) + '"/><line class="gl b" x1="0" x2="' + W + '" y1="' + H + '" y2="' + H + '"/>';
    const ava = nm => '<i class="hdb2-av">' + avatarHtml(nm, 'xs', true) + '</i>';
    let body = '';
    if(view === 'ctr'){
      const C = (D.ctr || []).slice(0, 8), sum = (D.ctr || []).reduce((t, c) => t + c[1], 0) || 1, mx = Math.max(1, ...C.map(c => c[1]));
      body = C.length ? '<div class="hdb2-cl">' + C.map((c, k) => '<div class="hdb2-cr" data-tip="' + hdbTip(c[0], [['نفر-روز در ' + spN, toFa(c[1]), isAmani(c[0]) ? 'a' : 'p'], ['سهم از کل', toFa(Math.round(c[1] / sum * 100)) + '٪', '']]) + '">'
          + '<i class="hdb2-rk">' + toFa(k + 1) + '</i>' + ava(c[0]) + '<b>' + esc(c[0]) + (isAmani(c[0]) ? '<small>امانی</small>' : '') + '</b>'
          + '<span class="hdb2-bt"><i class="' + (isAmani(c[0]) ? 'a' : 'p') + '" style="width:' + Math.max(3, c[1] / mx * 100).toFixed(1) + '%"></i></span><em>' + toFa(c[1]) + '<small>' + toFa(Math.round(c[1] / sum * 100)) + '٪</small></em></div>').join('') + '</div>'
        : '<div class="hdb2-none">در این ' + spN + ' کارکرد پیمانکاری ثبت نشده</div>';
    }else if(view === 'week' || view === 'month'){
      /* هفتهٔ تقویمی (شنبه تا جمعه) و ماه شمسی؛ هر ستون میانگین نفر در روزهای کاری و درصد تغییر نسبت به ستون قبلی */
      const Bk = hdbBuckets(D.days || [], view); while(Bk.length > 1 && !Bk[0].n) Bk.shift(); const lim = view === 'month' ? 6 : (spK === '90' ? 13 : 5), Wk = Bk.slice(-lim);
      const mx = nice(Math.max(1, ...Wk.map(w => w.am + w.pe)));
      body = '<div class="hdb2-pw">' + yAx(mx) + '<div class="hdb2-wb' + (Wk.length > 7 ? ' many' : '') + '">' + Wk.map((w, k) => { const t = w.am + w.pe, pw = k ? Wk[k - 1] : (Bk[Bk.length - Wk.length - 1] || null), pv = pw ? pw.am + pw.pe : 0, dd = pv && w.n ? Math.round((t - pv) / pv * 100) : null;
          const ttl = view === 'month' ? w.lb : toFa(String(w.a).slice(5)) + ' تا ' + toFa(String(w.b).slice(5));
          return '<div class="hdb2-wc' + (w.cur ? ' cur' : '') + '" data-tip="' + hdbTip(ttl + (w.cur ? ' (جاری)' : ''), [['امانی (میانگین روزانه)', toFa(w.am), 'a'], ['پیمانی (میانگین روزانه)', toFa(w.pe), 'p'], ['نفر-روز', toFa(w.tot), ''], ['روزهای کاری', toFa(w.n), '']].concat(dd != null ? [['نسبت به ' + (view === 'month' ? 'ماه' : 'هفتهٔ') + ' قبل', (dd >= 0 ? '+' : '−') + toFa(Math.abs(dd)) + '٪', dd >= 0 ? 'g' : 'r']] : [])) + '">'
            + '<b>' + toFa(t) + (dd != null ? '<small class="' + (dd >= 0 ? 'up' : 'dn') + '">' + (dd >= 0 ? '▲' : '▼') + toFa(Math.abs(dd)) + '٪</small>' : '') + '</b>'
            + '<span class="hdb2-st" style="height:' + (t / mx * 100).toFixed(1) + '%"><i class="p" style="flex:' + w.pe + '"></i><i class="a" style="flex:' + w.am + '"></i></span>'
            + '<u>' + (view === 'month' ? esc(w.lb) : toFa(String(w.a).slice(5))) + (w.cur ? '<small>جاری</small>' : '') + '</u></div>'; }).join('') + '</div></div>';
    }else{
      const mx = nice(max / 1.1), Yv = v => H - (v / mx) * (H - 2);
      let svg = '';
      if(view === 'day'){ const bw = (W - 2 * P) / n * .62;
        svg = L.map((x, k) => { const cx = X(k), ya = Yv(x.am), yt = Yv(x.am + x.pe); return '<rect class="ba" x="' + (cx - bw / 2).toFixed(1) + '" y="' + ya.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + (H - ya).toFixed(1) + '"/>'
          + '<rect class="bp" x="' + (cx - bw / 2).toFixed(1) + '" y="' + yt.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(0, ya - yt).toFixed(1) + '"/>'; }).join('');
      }else{
        const ln = arr => curve(arr.map((v, k) => [X(k), Yv(v)]), true), ar = (top, bot) => ln(top) + ' ' + curve(bot.map((v, k) => [X(n - 1 - k), Yv(v)]), false) + ' Z';
        svg = '<defs><linearGradient id="hdbGp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--vz2)" stop-opacity=".34"/><stop offset="1" stop-color="var(--vz2)" stop-opacity=".06"/></linearGradient>'
          + '<linearGradient id="hdbGa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--vz1)" stop-opacity=".42"/><stop offset="1" stop-color="var(--vz1)" stop-opacity=".1"/></linearGradient></defs>'
          + '<path class="ap" fill="url(#hdbGp)" d="' + ar(all, am.slice().reverse()) + '"/><path class="aa" fill="url(#hdbGa)" d="' + ar(am, zero) + '"/>'
          + '<path class="lp" d="' + ln(all) + '"/><path class="la" d="' + ln(am) + '"/>';
      }
      const ya = Yv(avg);
      const zn = L.map((x, k) => '<i class="hdb-hz" style="left:' + ((X(k) - (W - 2 * P) / (n - 1) / 2) / W * 100).toFixed(2) + '%;width:' + (100 / (n - 1)).toFixed(2) + '%" data-x="' + (X(k) / W * 100).toFixed(2) + '" data-tip="'
        + hdbTip(toFa(x.d), [['امانی', toFa(x.am), 'a'], ['پیمانی', toFa(x.pe), 'p'], ['جمع', toFa(x.am + x.pe) + ' نفر', '']]) + '"></i>').join('');
      body = '<div class="hdb2-pw">' + yAx(mx) + '<div class="hdb-plot hdb2-pl"><svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">' + grid + svg
        + '<line class="avg" x1="0" x2="' + W + '" y1="' + ya.toFixed(1) + '" y2="' + ya.toFixed(1) + '"/></svg>'
        + '<em class="hdb2-avl" style="top:' + (ya / H * 100).toFixed(1) + '%">میانگین ' + toFa(avg) + '</em>'
        + (view === 'trend' ? '<i class="hdb2-dot" style="left:' + (X(n - 1) / W * 100).toFixed(2) + '%;top:' + (Yv(last) / H * 100).toFixed(1) + '%"></i>' : '')
        + '<i class="hdb-cross"></i>' + zn + '</div></div>'
        + '<div class="hdb-x hdb2-x">' + [0, Math.floor((n - 1) / 2), n - 1].map(k => '<span style="left:' + (X(k) / W * 100).toFixed(2) + '%">' + esc(toFa(String(L[k].d).slice(5))) + '</span>').join('') + '</div>';
    }
    const top = view === 'ctr' ? '' : (function(){ const C = (D.ctr || []).filter(c => !isAmani(c[0])).slice(0, 4); return C.length ? '<div class="hdb-top hdb2-top"><u>پرکارترین‌ها</u>' + C.map(c => '<span data-tip="' + hdbTip(c[0], [['نفر-روز در ' + spN, toFa(c[1]), 'p']]) + '">' + ava(c[0]) + '<b>' + esc(c[0]) + '</b><em>' + toFa(c[1]) + '</em></span>').join('') + '</div>' : ''; })();
    return '<div class="hdb-p hdb-wide hdb2" data-hmv="daily|week" role="button">'
      + '<div class="hdb2-h"><div class="hdb2-t"><u>نیروی کارگاه<span class="hdb2-spn">' + spT + '</span>' + (D.ld ? ' <i class="hdb2-ld">در حال خواندن…</i>' : '') + '</u><b>' + toFa(last) + '<small>' + (partial ? 'نفر · ' + esc(toFa(String(lastD).slice(5))) + (cut && D.days[D.days.length - 1].d === today ? ' (امروز هنوز کامل نشده)' : '') : 'نفر امروز') + '</small></b></div>' + seg + '</div>'
      + '<div class="hdb2-k">' + kv('امانی', toFa(L[n - 1].am), 'a') + kv('پیمانی', toFa(L[n - 1].pe), 'p') + kv('میانگین روزانه', toFa(avg)) + kv('اوج', toFa(tot[pk]), '', esc(toFa(String(L[pk].d).slice(5))))
      +   (function(){ if(view !== 'month' && view !== 'week') return kv('در برابر هفتهٔ قبل', (dv >= 0 ? '▲ ' : '▼ ') + toFa(Math.abs(dv)) + '٪', dv >= 0 ? 'up' : 'dn');
            const B = hdbBuckets(D.days || [], view).filter(w => w.n); if(B.length < 2) return kv('در برابر ' + (view === 'month' ? 'ماه' : 'هفتهٔ') + ' قبل', '—');
            const a = B[B.length - 1], b = B[B.length - 2], x = a.am + a.pe, y = b.am + b.pe, v = y ? Math.round((x - y) / y * 100) : 0;
            return kv('در برابر ' + (view === 'month' ? 'ماه' : 'هفتهٔ') + ' قبل', (v >= 0 ? '▲ ' : '▼ ') + toFa(Math.abs(v)) + '٪', v >= 0 ? 'up' : 'dn', toFa(y) + ' ← ' + toFa(x) + ' نفر'); })() + '</div>'
      + body + top + '</div>';
  }
  const HDB_VK = 'siteLogM.hdbView';
  function hdbView(){ let v = ''; try{ v = localStorage.getItem(HDB_VK) || ''; }catch(e){} return ['trend', 'day', 'ctr', 'week', 'month'].indexOf(v) !== -1 ? v : 'trend'; }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.hdb2 [data-hdbv], .hdb2 [data-hdbsp]'); if(!b) return; e.preventDefault(); e.stopPropagation();
    try{ if(b.dataset.hdbv) localStorage.setItem(HDB_VK, b.dataset.hdbv); else localStorage.setItem(HDB_SK, b.dataset.hdbsp); }catch(er){}
    const card = b.closest('.hdb2'); try{ const h = hdbArea(hdbData() || {days: [], ctr: []}); if(h){ const t = document.createElement('div'); t.innerHTML = h; card.innerHTML = t.firstElementChild.innerHTML; } }catch(er){} }, true);
  function hdbDebt(){
    let A = []; try{ A = (adminAll || []).filter(a => a.kind === 'statement' && a.row && !admCancelled(a.row)); }catch(e){ return ''; }
    if(!A.length) return '';
    const M = new Map(); A.forEach(a => { const r = a.row, p = String(pick(r,AD.sParty) || '').trim() || 'بی‌طرف'; const amt = amtNum(pick(r,AD.sAmount)) || 0, pd = Math.min(amt, paidOf(r) || 0); const o = M.get(p) || {p, a: 0, d: 0}; o.a += amt; o.d += pd; M.set(p, o); });
    const L = Array.from(M.values()).filter(o => o.a > 0 && !isAmani(o.p)).sort((x, y) => (y.a - y.d) - (x.a - x.d)).slice(0, 5); if(!L.length) return '';
    const max = Math.max(...L.map(o => o.a)), totA = L.reduce((t, o) => t + o.a, 0), totD = L.reduce((t, o) => t + o.d, 0);
    return '<div class="hdb-p" data-rcopen="1"><div class="hdb-h"><div><u>مطالبات پیمانکاران</u><b>' + esc(arToman(totA - totD)) + ' <small>تومان مانده</small></b></div>'
      + '<div class="hdb-lg"><span><i class="g"></i>پرداخت‌شده ' + toFa(Math.round(totD / Math.max(1, totA) * 100)) + '٪</span><span><i class="r"></i>مانده</span></div></div><div class="hdb-bl">'
      + L.map(o => '<div class="hdb-br" data-tip="' + hdbTip(o.p, [['صورت وضعیت‌شده', arToman(o.a) + ' تومان', ''], ['پرداخت‌شده', arToman(o.d) + ' تومان', 'g'], ['مانده', arToman(o.a - o.d) + ' تومان', 'r']]) + '"><span class="hdb-bn">' + avatarHtml(o.p, 'xs', true) + '<b title="' + esc(o.p) + '">' + esc(o.p) + '</b></span>'
        + '<span class="hdb-bt st" style="--w:' + (o.a / max * 100).toFixed(1) + '%"><i class="g" style="width:' + (o.d / o.a * 100).toFixed(1) + '%"></i><i class="r" style="width:' + ((o.a - o.d) / o.a * 100).toFixed(1) + '%"></i></span><em>' + esc(arToman(o.a - o.d)) + '</em></div>').join('')
      + '</div></div>';
  }
  function hdbFunnel(){
    let A = []; try{ A = (adminAll || []).filter(a => a.kind === 'statement' && a.row && !admCancelled(a.row)); }catch(e){ return ''; }
    if(!A.length) return '';
    const G = [['در حال تنظیم', [RV_DRAFT]], ['بررسی داخلی', ['بررسی داخلی', 'رد داخلی']], ['تأیید داخلی', ['تأیید داخلی']], ['نزد پیمانکار/کارفرما', ['بررسی پیمانکار', 'تأیید پیمانکار', 'رد پیمانکار', 'بررسی کارفرما', 'رد کارفرما']], ['تأیید کارفرما', ['تایید شده']], ['پرداخت شده', [RV_PAID]]];
    const cnt = G.map(([t, ks]) => [t, A.filter(a => ks.indexOf(String(pick(a.row,AD.review) || RV_DRAFT)) !== -1).length]);
    const max = Math.max(1, ...cnt.map(c => c[1]));
    return '<div class="hdb-p" data-hzgo="adm:statement"><div class="hdb-h"><div><u>گردش صورت وضعیت‌ها</u><b>' + toFa(A.length) + '<small>صورت وضعیت</small></b></div></div><div class="hdb-fn">'
      + cnt.map(([t, n], i) => '<div class="hdb-fr" style="--i:' + i + '" data-tip="' + hdbTip(t, [['تعداد', toFa(n), 'a'], ['سهم', toFa(Math.round(n / A.length * 100)) + '٪', '']]) + '"><span>' + t + '</span><span class="hdb-ft2"><i style="width:' + Math.max(n ? 3 : 0, n / max * 100).toFixed(1) + '%"></i></span><b>' + toFa(n) + '</b></div>').join('')
      + '</div></div>';
  }
  /* ====== تیم پروژه: شاخص‌ها + نمودار ترکیب تیم + جدول افراد با نوار پیشرفت ======
     گروه‌ها به ترتیب چارت (مدیریت اول)؛ افراد بی‌سمت جدا و آخر. گزارش روزانه فقط وقتی بخش کارگاه روشن است. */
  function hdbTeam(){
    let P = []; try{ P = (peopleRows || []).filter(p => p && p.name && p.active !== false && !p.pending); }catch(e){ return ''; }
    if(!P.length) return '';
    let site = true; try{ site = hmSite(); }catch(e){}
    const side = {}; (window.OG_SIDES_T || []).forEach(([k, t]) => { side[k] = t; });
    const info = n => { try{ return window.ogPersonInfo ? window.ogPersonInfo(n) : null; }catch(e){ return null; } };
    const ordOf = I => { try{ return I && I.pos ? (window.ogOrdOf ? window.ogOrdOf(I.pos) : 0) : 99999; }catch(e){ return 99999; } };
    const rlOf = n => { try{ return String(roleOf(n) || '').trim(); }catch(e){ return ''; } };
    const gm = new Map();
    P.forEach(p => { const I = info(p.name), rl = rlOf(p.name); let g, o;
      if(!rl || rl === '—'){ g = 'بدون سمت در این پروژه'; o = 1e9; }
      else if(I && I.pos){ const ext = I.side && I.side !== 'pm'; g = ext ? (side[I.side] || 'طرف بیرونی') : (I.pos.dept || I.pos.n); o = ordOf(I) + (ext ? 5000 : 0); }
      else { const L0 = (function(){ try{ return levelOf(p.name); }catch(e){ return 3; } })(); g = L0 === 1 || L0 === 2 ? 'مدیریت' : 'تیم پروژه'; o = L0 <= 2 ? -1 : 4000; }
      if(!gm.has(g)) gm.set(g, {o, L: []}); const e = gm.get(g); e.o = Math.min(e.o, o); e.L.push({p, o}); });
    const groups = Array.from(gm.entries()).sort((a, b2) => a[1].o - b2[1].o).map(([t, e]) => [t, e.L.sort((x, y) => x.o - y.o).map(x => x.p)]);
    let S = new Map(); try{ teamStatsOf(P.map(p => p.name)).forEach(x => S.set(nameKey(x.n), x)); }catch(e){}
    const V = Array.from(S.values());
    const sent = V.filter(x => x.rep === 'ok').length, need = V.filter(x => x.rep === 'ok' || x.rep === 'no').length;
    const lateT = V.reduce((a, x) => a + (x.late || 0), 0), openT = V.reduce((a, x) => a + (x.open || 0), 0), allT = V.reduce((a, x) => a + (x.all || 0), 0), doneT = V.reduce((a, x) => a + (x.done || 0), 0);
    const pct = allT ? Math.round(doneT / allT * 100) : 0;
    const COL = ['#2f6f9f', '#3f8f7a', '#b07a2a', '#7a5bc4', '#c0574a', '#4d7fb8', '#8a8f3a', '#9a6a8f'];
    const ring = (v, c) => '<svg viewBox="0 0 36 36" class="tm-ring" aria-hidden="true"><circle cx="18" cy="18" r="15" class="bg"/><circle cx="18" cy="18" r="15" class="fg" style="stroke:' + c + ';stroke-dasharray:' + (v * 0.9425).toFixed(1) + ' 94.25"/></svg>';
    const kp = (lb, v, sub, cls, extra) => '<div class="tm-k' + (cls ? ' ' + cls : '') + '">' + (extra || '') + '<span><u>' + lb + '</u><b>' + v + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span></div>';
    const comp = groups.map(([t, L], i) => '<i style="flex:' + L.length + ' 1 0;background:' + (t === 'بدون سمت در این پروژه' ? 'var(--line)' : COL[i % COL.length]) + '" data-tip="' + hdbTip(t, [['نفر', toFa(L.length), 'a']]) + '"></i>').join('');
    const REP = {ok: ['ok', 'گزارش ✓'], no: ['bad', 'بی‌گزارش'], lv: ['vio', 'مرخصی'], ex: ['mut', 'معاف'], na: ['', '']};
    /* هر نفر یک خط فشرده — عکس، نام و سمت، نوار پیشرفت، باز/دیرکرد؛ وضعیت گزارش امروز نقطهٔ کوچک روی عکس */
    const row3 = (p, c) => { const x = S.get(nameKey(p.name)) || {}, rl = rlOf(p.name), r = site ? (REP[x.rep] || REP.na) : REP.na, d = x.all ? Math.round(x.done / x.all * 100) : 0;
      return '<div class="tm-r3" data-tmp="' + esc(p.name) + '" role="button" tabindex="0"><span class="tm-a3">' + avatarHtml(p.name, 'xs', true) + (r[1] ? '<i class="tm-d3 ' + r[0] + '" title="' + r[1] + '"></i>' : '') + '</span>'
        + '<span class="tm-n3"><b>' + esc(String(p.name).replace(/^(آقای|خانم|مهندس|دکتر)\s+/, '')) + '</b><small>' + esc(rl && rl !== '—' ? rl : 'بی‌سمت') + '</small></span>'
        + (allT ? '<span class="tm-p3" title="' + toFa(d) + '٪ انجام‌شده"><i style="width:' + d + '%;background:' + c + '"></i></span><em class="tm-o3">' + toFa(x.open || 0) + '</em><em class="tm-l3' + (x.late ? ' bad' : '') + '">' + (x.late ? toFa(x.late) : '—') + '</em>' : '') + '</div>'; };
    
    return '<div class="hdb-p hdb-team tm2"><div class="hdb-h"><div><u>تیم پروژه</u><b>' + toFa(P.length) + '<small>نفر</small></b></div>'
      + '<div class="tm-kp">'
      +   (site && need ? kp('گزارش امروز', toFa(sent) + '<small> از ' + toFa(need) + '</small>', need - sent ? toFa(need - sent) + ' نفر ثبت نکرده‌اند' : 'همه ثبت کرده‌اند', need - sent ? 'bad' : 'ok', ring(need ? sent / need * 100 : 0, need - sent ? '#c0574a' : '#2e8b57')) : '')
      +   (allT ? kp('پیشرفت کارها', toFa(pct) + '٪', toFa(doneT) + ' از ' + toFa(allT), '', ring(pct, '#2f6f9f'))
      +   kp('کارهای باز', toFa(openT), 'نزد ' + toFa(V.filter(x => x.open).length) + ' نفر', '')
      +   kp('دیرکرد', toFa(lateT), '', lateT ? 'bad' : 'ok') : '')
      + '</div><button type="button" class="mini" data-tmopen="">گزارش کامل تیم</button></div>'
      + (groups.length > 1 ? '<div class="tm-comp"><div class="tm-bar">' + comp + '</div><div class="tm-lg">' + groups.map(([t, L], i) => '<span><i style="background:' + (t === 'بدون سمت در این پروژه' ? 'var(--line)' : COL[i % COL.length]) + '"></i>' + esc(t) + ' <b>' + toFa(L.length) + '</b></span>').join('') + '</div></div>' : '')
      + '<div class="tm-gs3">' + groups.map(([t, L], i) => { const c = t === 'بدون سمت در این پروژه' ? '#9aa3ad' : COL[i % COL.length];
          return '<section class="tm-g3" style="--gc:' + c + '"><h5><i></i>' + esc(t) + '<em>' + toFa(L.length) + '</em>' + (allT ? '<span class="tm-hh3"><u>باز</u><u>دیرکرد</u></span>' : '') + '</h5>' + L.slice(0, 5).map(p => row3(p, c)).join('') + (L.length > 5 ? '<button type="button" class="tm-more" data-tmopen="">+ ' + toFa(L.length - 5) + ' نفر دیگر</button>' : '') + '</section>'; }).join('') + '</div></div>';
  }
  /* ترتیب پنل‌ها: هر کاربر با کشیدن جابه‌جا می‌کند (روی همین دستگاه) */
  const dashOrdK = () => 'siteLogM.dashOrd.' + dashPk() + '.' + (activeUserName() || '');
  const dashOrd = () => { try{ return JSON.parse(localStorage.getItem(dashOrdK()) || '[]') || []; }catch(e){ return []; } };
  const dashTag = (k, h) => h ? h.replace('<div class="hdb-p', '<div draggable="true" data-dk="' + k + '" class="hdb-p') : '';
  function hdbHtml(X){
    let ok = false; try{ ok = hmDashOk(); }catch(e){} if(!ok) return '';
    const OFF = dashOffSet();
    const D = hdbData(), P = [];
    try{ if(hmG.site() && !OFF.has('hr')) P.push(['hr', D && D.days.length ? hdbArea(D) : '<div class="hdb-p hdb-wide hdb-sk"><div class="hdb-h"><div><u>روند نیروی کارگاه · ۳۰ روز</u><b>…</b></div></div><div class="hdb-plot"></div></div>']); }catch(e){}
    try{ if(hmG.fin() && !OFF.has('fn')) P.push(['fn', hdbDebt()]); if(hmG.docs() && !OFF.has('fl')) P.push(['fl', hdbFunnel()]); }catch(e){}
    try{ if(hmWide() && !OFF.has('pp')) P.push(['pp', hdbTeam()]); }catch(e){}
    (X || []).forEach(x => P.push(x));
    const ord = dashOrd(); const pos = k => { const i = ord.indexOf(k); return i === -1 ? 99 : i; };
    const L = P.filter(x => x[1]).map((x, i) => [x[0], x[1], i]).sort((a, b) => (pos(a[0]) - pos(b[0])) || (a[2] - b[2]));
    if(!L.length) return '';
    return '<div class="hdb hdb-in"><div class="hdb-g n' + L.length + '" data-dkbox="1">' + L.map(x => dashTag(x[0], x[1])).join('') + '</div>' + (L.length > 1 ? '<div class="hd4-dots" aria-hidden="true">' + L.map((x, i) => '<i' + (i ? '' : ' class="on"') + '></i>').join('') + '</div>' : '') + '<div class="hdb-tt" hidden></div></div>';
  }
  /* کشیدن و رها کردن پنل‌ها برای جابه‌جایی */
  (function(){
    let drag = null;
    document.addEventListener('dragstart', e => { const c = e.target.closest && e.target.closest('[data-dk]'); if(!c) return; drag = c; c.classList.add('dk-drag'); try{ e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', c.dataset.dk); }catch(er){} });
    document.addEventListener('dragover', e => { if(!drag) return; const c = e.target.closest && e.target.closest('[data-dk]'); if(!c || c === drag || c.parentElement !== drag.parentElement) return; e.preventDefault();
      const r = c.getBoundingClientRect(), after = (e.clientY - r.top) > r.height / 2 || ((e.clientY - r.top) > r.height * .25 && (getComputedStyle(c).direction === 'rtl' ? e.clientX < r.left + r.width / 2 : e.clientX > r.left + r.width / 2));
      c.parentElement.insertBefore(drag, after ? c.nextSibling : c); });
    document.addEventListener('dragend', () => { if(!drag) return; const box = drag.parentElement; drag.classList.remove('dk-drag'); drag = null; window.__dkDragAt = Date.now();
      try{ localStorage.setItem(dashOrdK() + (box.classList.contains('hzk') ? '.hz' : ''), JSON.stringify(Array.from(box.querySelectorAll(':scope > [data-dk]')).map(x => x.dataset.dk))); }catch(e){} });
  })();
  /* همهٔ کاشی‌ها و نمودارهای «نمای پروژه» جابه‌جاشدنی و بزرگ/کوچک‌شدنی (دسکتاپ)
     شبکهٔ ۱۲ ستونی؛ هر کارت یک دستگیرهٔ گوشه دارد — کشیدن = تغییر پهنا (چسبیده به ستون‌ها)، دوبار زدن = اندازهٔ بعدی؛ برای هر کاربر روی همین دستگاه */
  /* بعد از کشیدن، کلیکِ رهاشدن روی نمودار صفحهٔ دیگری باز نکند */
  document.addEventListener('click', e => { if(window.__dkDragAt && Date.now() - window.__dkDragAt < 400 && e.target.closest && e.target.closest('#homeView [data-dk]')){ e.preventDefault(); e.stopPropagation(); } }, true);
  document.addEventListener('dragstart', e => { const c = e.target.closest && e.target.closest('#homeView [data-dk]'); if(c){ document.querySelectorAll('#homeView .dk-drag').forEach(x => { if(x !== c) x.classList.remove('dk-drag'); }); } }, true);
  const dashSzK = () => 'siteLogM.dashSz.' + dashPk() + '.' + (activeUserName() || '');
  const dashSz = () => { try{ return JSON.parse(localStorage.getItem(dashSzK()) || '{}') || {}; }catch(e){ return {}; } };
  const DSZ_STEPS = [3, 4, 6, 8, 12];
  /* پیش‌فرض و کمینهٔ هر پنل */
  /* چیدمان پیش‌فرض: ردیف ۱ کاشی‌ها + گردش صورت وضعیت؛ ردیف ۲ نیروی کارگاه + مطالبات؛ ردیف ۳ تیم (تمام‌عرض؛ میان‌برها به زبانهٔ کارتابل رفت) */
  const DSZ_DEF = {hr: 8, fn: 4, fl: 4, pp: 12, qk: 4}, DSZ_MIN = {hr: 4, pp: 6, fn: 3, fl: 3, qk: 3};
  const hzkN = el => el.parentElement ? el.parentElement.querySelectorAll(':scope > .hzk-t').length : 0;
  const dszMin = el => DSZ_MIN[el.dataset.dk] || (el.classList.contains('hzk-t') ? 3 : 3);
  const dszDef = el => (el.dataset.dk === 'fl' && hzkN(el) >= 3) ? 3 : DSZ_DEF[el.dataset.dk] || (el.classList.contains('hdb-wide') ? 8 : el.classList.contains('hzk-t') ? (hzkN(el) >= 3 ? 3 : 4) : 4);
  const dszOn = () => window.matchMedia && matchMedia('(min-width:1100px)').matches;
  window.hmDashEnh = () => dashEnhance();
  function dashEnhance(){
    const H = document.getElementById('homeView'); if(!H) return;
    const SZ = dashSz();
    /* کاشی‌های بالای «نمای پروژه» به همان شبکهٔ نمودارها می‌روند تا همه نسبت به هم جابه‌جا شوند؛
       روی گوشی کاشی‌ها شبکهٔ دوستونهٔ خودشان بالای اسلایدر نمودارها می‌مانند (هر کاشی یک اسلاید تمام‌عرض نشود) */
    if(dszOn()) H.querySelectorAll('.hzk').forEach(hz => { const sec = hz.closest('.hz') || hz.parentElement; const g = sec && sec.querySelector('.hdb-g'); if(!g) return;
      const tiles = Array.from(hz.querySelectorAll(':scope > .hzk-t')); if(!tiles.length) return;
      tiles.reverse().forEach(t => { const k = Array.from(t.classList).find(c => /^k-/.test(c)); if(k){ t.dataset.dk = 'hz:' + k; t.setAttribute('draggable', 'true'); } g.insertBefore(t, g.firstChild); });
      hz.classList.add('dsz-merged'); g.dataset.dszOrd = ''; });
    H.querySelectorAll('.hdb-g, .hzk').forEach(box => {
      const hz = box.classList.contains('hzk');
      box.classList.add('dsz-g');
      Array.from(box.children).forEach(el => {
        if(hz && el.classList.contains('hzk-t') && !el.dataset.dk){ const k = Array.from(el.classList).find(c => /^k-/.test(c)); if(k){ el.dataset.dk = 'hz:' + k; el.setAttribute('draggable', 'true'); } }
        const k = el.dataset.dk; if(!k) return;
        el.style.setProperty('--dsz', Math.max(dszMin(el), Math.min(12, +SZ[k] || dszDef(el))));
        if(!el.querySelector(':scope > .dsz-h')) el.insertAdjacentHTML('beforeend', '<button type="button" class="dsz-h" data-dsz aria-label="تغییر اندازه — بکشید یا دو بار بزنید" title="تغییر اندازه: بکشید، یا دو بار بزنید"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 20 4 15M15 20 4 9"/></svg></button>');
      });
      if(!box.dataset.dszOrd){ box.dataset.dszOrd = '1';
        let ord = []; try{ ord = JSON.parse(localStorage.getItem(dashOrdK() + (hz ? '.hz' : '')) || '[]') || []; }catch(e){}
        if(ord.length){ const pos = k => { const i = ord.indexOf(k); return i === -1 ? 99 : i; };
          Array.from(box.querySelectorAll(':scope > [data-dk]')).sort((a, b) => pos(a.dataset.dk) - pos(b.dataset.dk)).forEach(x => box.appendChild(x)); } }
    });
  }
  (function(){
    let t = 0; const run = () => { clearTimeout(t); t = setTimeout(() => { try{ dashEnhance(); }catch(e){} }, 60); };
    const watch = () => { const H = document.getElementById('homeView'); if(!H){ setTimeout(watch, 800); return; } new MutationObserver(run).observe(H, {childList: true, subtree: true}); run(); };
    watch();
    const save = el => { const SZ = dashSz(); SZ[el.dataset.dk] = +getComputedStyle(el).getPropertyValue('--dsz') || dszDef(el); try{ localStorage.setItem(dashSzK(), JSON.stringify(SZ)); }catch(e){} };
    /* دو بار زدن: اندازهٔ بعدی */
    document.addEventListener('dblclick', e => { const h = e.target.closest && e.target.closest('[data-dsz]'); if(!h || !dszOn()) return; e.preventDefault(); e.stopPropagation();
      const el = h.parentElement, cur = +getComputedStyle(el).getPropertyValue('--dsz') || dszDef(el); const i = DSZ_STEPS.findIndex(v => v > cur);
      dszKeep(el, () => el.style.setProperty('--dsz', Math.max(dszMin(el), i === -1 ? DSZ_STEPS[0] : DSZ_STEPS[i]))); save(el); }, true);
    document.addEventListener('click', e => { const h = e.target.closest && e.target.closest('[data-dsz]'); if(h){ e.preventDefault(); e.stopPropagation(); } }, true);
    /* با تغییر اندازه، کارت‌ها در شبکه جابه‌جا می‌شوند و صفحه «جای دیگری» می‌رفت؛ حالا همان کارت زیر دست ثابت می‌ماند */
    const dszKeep = (el, fn) => { const t0 = el.getBoundingClientRect().top; const sa = document.documentElement.style.overflowAnchor; document.documentElement.style.overflowAnchor = 'none';
      fn(); const t1 = el.getBoundingClientRect().top; if(Math.abs(t1 - t0) > 1) window.scrollBy(0, t1 - t0); document.documentElement.style.overflowAnchor = sa; };
    /* کشیدن دستگیره: پهنا به نزدیک‌ترین ستون */
    let R = null;
    document.addEventListener('pointerdown', e => { const h = e.target.closest && e.target.closest('[data-dsz]'); if(!h || !dszOn()) return; e.preventDefault(); e.stopPropagation();
      const el = h.parentElement, box = el.parentElement, br = box.getBoundingClientRect(), gap = parseFloat(getComputedStyle(box).columnGap) || 12;
      R = {el, x: e.clientX, w: el.getBoundingClientRect().width, col: (br.width - gap * 11) / 12, gap, rtl: getComputedStyle(box).direction === 'rtl', id: e.pointerId};
      el.classList.add('dsz-on'); try{ h.setPointerCapture(e.pointerId); }catch(er){} }, true);
    document.addEventListener('pointermove', e => { if(!R || e.pointerId !== R.id) return; e.preventDefault();
      const dx = R.rtl ? R.x - e.clientX : e.clientX - R.x, w = R.w + dx;
      const n = Math.max(dszMin(R.el), Math.min(12, Math.round((w + R.gap) / (R.col + R.gap)))); if(String(n) !== R.el.style.getPropertyValue('--dsz').trim()) dszKeep(R.el, () => R.el.style.setProperty('--dsz', n)); }, {passive: false});
    const up = e => { if(!R || e.pointerId !== R.id) return; R.el.classList.remove('dsz-on'); save(R.el); R = null; };
    document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
  })();
  /* راهنمای شناور نمودارها */
  document.addEventListener('mousemove', e => {
    const box = e.target.closest && e.target.closest('.hdb, .hzk'); if(!box) return;
    const tt = box.querySelector('.hdb-tt'); const z = e.target.closest('[data-tip]');
    box.querySelectorAll('.hdb-cross.on').forEach(c => { if(!z || !z.parentElement.contains(c)) c.classList.remove('on'); });
    if(!z){ tt.hidden = true; return; }
    let o = null; try{ o = JSON.parse(z.dataset.tip); }catch(er){ return; }
    tt.innerHTML = '<b>' + esc(o.t) + '</b>' + o.r.map(r => '<span><i class="' + (r[2] || '') + '"></i>' + esc(r[0]) + '<em>' + esc(r[1]) + '</em></span>').join('');
    tt.hidden = false; const br = box.getBoundingClientRect(); let x = e.clientX - br.left + 14, y = e.clientY - br.top + 14;
    if(x + tt.offsetWidth > br.width) x = e.clientX - br.left - tt.offsetWidth - 14; tt.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    if(z.dataset.x){ const c = z.parentElement.querySelector('.hdb-cross'); if(c){ c.style.left = z.dataset.x + '%'; c.classList.add('on'); } }
  });
  document.addEventListener('mouseleave', e => { const t = e.target; if(t && t.classList && (t.classList.contains('hdb') || t.classList.contains('hzk'))){ const tt = t.querySelector('.hdb-tt'); if(tt) tt.hidden = true; } }, true);
  /* سربرگ ساده و نفتی تیرهٔ خانه: وضعیت و تاریخ، نام پروژه، روز چندم از مدت قرارداد؛ «ثبت تازه» و کارتابل */
  /* یک عکس برای سربرگ همهٔ صفحه‌ها (خانه، میز کار، اسناد، گزارش‌ها). ۸۸۸: تازه‌ترین عکس کارگاه (گزارش روزانه یا گالری پیشرفت)
     با شرح خودش (پیمانکار و فعالیت، محل، تاریخ)؛ اگر عکسی ثبت نشده، عکس جلد پروژه. انتخاب روی دستگاه می‌ماند تا بار بعد بی‌درنگ همان بیاید. */
  const HERO_K = () => pjLs('siteLogM.heroPick.v1');
  const heroKey = a => a && (a.key || a.url || a.full) || '';
  const heroCap = x => x ? [x.t && x.t !== 'تصویر پروژه' ? x.t : '', x.fl, x.d ? (faDateLong(x.d) || toFa(x.d)) : ''].filter(Boolean).join(' · ') : '';
  function h3HeroPick(pj){
    pj = pj || {}; let G = null; try{ G = window.glHeroPics ? window.glHeroPics() : null; }catch(e){}
    if(!G) heroLoad();
    const x = (G || []).find(y => y && y.a && y.src !== 'pj' && wsImgFull(y.a));
    if(x){ const cap = heroCap(x); try{ const v = JSON.stringify({a: x.a, cap}); if(localStorage.getItem(HERO_K()) !== v) localStorage.setItem(HERO_K(), v); }catch(e){} return {a: x.a, h: wsImgFull(x.a), cap}; }
    /* خواندن فهرست ناتمام (اینترنت قطع) عکس قبلی را پاک نمی‌کند */
    if(G && !glHero.err){ try{ localStorage.removeItem(HERO_K()); }catch(e){} }
    else{ try{ const o = JSON.parse(localStorage.getItem(HERO_K()) || 'null'), h = o && o.a ? wsImgFull(o.a) : ''; if(h) return {a: o.a, h, cap: o.cap || ''}; }catch(e){} }
    let a = null; try{ const ims = pj.images || [], cv = +pj.cover || 0, ord = ims.map((u, i) => i).sort((x, y) => (x === cv ? -1 : y === cv ? 1 : x - y));
      ord.some(i => { const tg = (pj.imgTags || [])[i] || {}; if(tg.ty === 'نقشه') return false; let b = null; try{ b = attachList(ims[i])[0]; }catch(e){} if(b && wsImgFull(b)){ a = b; return true; } return false; }); }catch(e){}
    return a ? {a, h: wsImgFull(a), cap: ''} : null;
  }
  /* فهرست عکس‌ها از هر صفحه‌ای یک بار و بی‌صدا خوانده می‌شود؛ بعد فقط اگر عکس عوض شده، سربرگ همان صفحهٔ باز تازه می‌شود */
  let heroT = 0;
  function heroLoad(){
    if(heroT || !window.glHeroLoad) return; heroT = 1; let pre = ''; try{ pre = localStorage.getItem(HERO_K()) || ''; }catch(e){}
    setTimeout(() => { Promise.resolve().then(() => window.glHeroLoad()).then(() => { const P = h3HeroPick((function(){ try{ return pjCur() || {}; }catch(e){ return {}; } })()); if(!P) return;
        let now = ''; try{ now = localStorage.getItem(HERO_K()) || ''; }catch(e){} if(now === pre) return;
        const vis = el => el && el.getClientRects().length, hv = document.getElementById('homeView');
        if(vis(hv)){ hv.__h = ''; homeRender(); }
        else{ const w = document.querySelector('#wsList .wh2'); if(vis(w)) wsPaint(); }
        document.querySelectorAll('.pg-ph').forEach(el => { el.classList.remove('art'); el.innerHTML = P.h; const H = el.parentElement, old = H && H.querySelector('.pg-cap'); if(old) old.remove();
          const t = H && H.querySelector('.rv-tt'); if(t) t.insertAdjacentHTML('beforeend', h3HeroCap(P, 'pg-cap')); }); }).catch(() => {}); }, 1200);
  }
  function h3HeroPic(pj){ const P = h3HeroPick(pj); return P ? P.h : ''; }
  window.h3HeroPic = h3HeroPic; window.h3HeroPick = h3HeroPick;
  /* شرح عکس سربرگ: نقطهٔ سبز و یک خط */
  const h3HeroCap = (P, cls) => P && P.cap ? '<div class="' + cls + '" title="' + esc(P.cap) + '"><i></i><span>' + esc(P.cap) + '</span></div>' : '';
  window.h3HeroCap = h3HeroCap;
  /* «نمای پروژه» (نمودارها) فقط نمایش یا پنهان؛ انتخاب نمودارها در «الگوی خانه» */
  const hzBandOff = () => { try{ return localStorage.getItem('siteLogM.hzBand.v1') === '0'; }catch(e){ return false; } };
  const HZ_EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  const hzBandBtn = () => { const off = hzBandOff(); return '<button type="button" class="hz-dsh hz-btg" data-hzbtg="1" aria-pressed="' + !off + '" title="' + (off ? 'نمایش نمودارهای پروژه' : 'پنهان کردن نمودارهای پروژه') + '">' + HZ_EYE + '<span>' + (off ? 'نمایش' : 'پنهان کردن') + '</span></button>'; };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-hzbtg]'); if(!b) return; e.preventDefault(); e.stopPropagation();
    const off = !hzBandOff(); try{ localStorage.setItem('siteLogM.hzBand.v1', off ? '0' : '1'); }catch(er){}
    document.querySelectorAll('#homeView :is(.hz-band, .hz-mb)').forEach(x => x.classList.toggle('off', off));
    document.querySelectorAll('#homeView [data-hzbtg]').forEach(x => { x.outerHTML = hzBandBtn(); });
    const bx = document.getElementById('homeView'); if(bx) bx.__h = ''; }, true);
  /* قاب بالای خانهٔ دسکتاپ: سلام و خلاصهٔ امروز، پروژه و پیشرفت زمانی، دکمه‌های اصلی، و کاشی‌های «کارهای امروز من»؛
     بدنهٔ سفید صف کارها (tqBody) زیر همین قاب می‌چسبد. این تابع فقط سر قاب را باز می‌کند؛ h3DeskTop می‌بندد. */
  function tqHead(pj, pjN, dl, sum){
    let el = null, tot = null; try{ const a = pj.start && faToDate(normDate(pj.start)), b = pj.end && faToDate(normDate(pj.end));
      if(a) el = Math.max(0, Math.round((Date.now() - a) / 864e5)); if(a && b && b > a) tot = Math.round((b - a) / 864e5); }catch(e){}
    /* زمان پروژه به واحد ملموس (۸ سال و ۹ ماه، نه ۳۱۸۳ روز) */
    let pr = '';
    if(tot && el != null){ const pc = Math.max(0, Math.min(100, Math.round(el / tot * 100))), left = tot - el;
      pr = '<span class="tq-pr"><span><b>' + faDur(Math.min(el, tot)) + '</b> از ' + faDur(tot) + '</span><span class="tq-bar"><i style="width:' + pc + '%"></i></span><span>' + (left >= 0 ? '<b>' + faDur(left) + '</b> مانده' : '<b>' + faDur(-left) + '</b> پس از موعد') + '</span></span>'; }
    else if(el != null) pr = '<span class="tq-pr"><span><b>' + faDur(el) + '</b> از شروع پروژه</span></span>';
    const SW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4 3 8l4 4"/><path d="M3 8h13"/><path d="m17 20 4-4-4-4"/><path d="M21 16H8"/></svg>';
    /* عکس اصلی پروژه کمرنگ پشت قاب؛ بی‌عکس، طرح خطی ساختمان */
    /* ۸۸۷: همان یک عکس صفحه‌های دیگر، با شرحش */
    let HP = null; try{ HP = h3HeroPick(pj); }catch(e){}
    const phH = HP ? '<div class="tq-ph tqx-1" aria-hidden="true">' + HP.h + '</div>' : '';
    return '<section class="tq h3-a' + (tqCtx.on ? ' tq-join' : '') + (phH ? ' has-ph' : '') + '" style="--i:0"><div class="tq-top">' + phH
      + '<div class="tq-hd"><div class="tq-tx">'
      +   '<div class="tq-mt">' + (pj.status ? '<b>' + esc(pj.status) + '</b>' : '') + '<span>' + esc(dl) + '</span></div>'
      +   '<h1><button type="button" data-pjopen="1" title="معرفی پروژه">' + esc(pj.name || 'پروژه') + '</button></h1>'
      +   (sum ? '<p class="tq-sum">' + sum + '</p>' : '') + h3HeroCap(HP, 'tq-cap') + '<div class="tq-row">' + pr + (window.wxHeroHtml ? window.wxHeroHtml() : '') + '</div></div></div>'
      + (pjN > 1 ? '<div class="tq-ac"><button type="button" class="tq-hb ic" data-pjsw="1" aria-haspopup="true" title="تعویض پروژه · ' + toFa(pjN) + ' پروژه" aria-label="تعویض پروژه">' + SW + '</button></div>' : '')
      + '</div>';
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-tqgal]'); if(!b) return; e.preventDefault(); e.stopPropagation(); try{ window.arcOpenTab('gallery'); }catch(er){} }, true);
  function h3DeskTop(work, tk, day, dDate, adm, prc){
    const me = activeUserName();
    let nm = ''; try{ nm = welcomeName() || me; }catch(e){ nm = me; }
    
    let pj = {}, pjN = 0; try{ pj = pjCur() || {}; pjN = pjMine().length; }catch(e){}
    let pgA = null; try{ const S0 = pgSkills(); if(S0.length) pgA = Math.round(S0.reduce((t, x) => t + pgSkillPct(x), 0) / S0.length); }catch(e){}
    const t0 = todayShamsi();
    let dl = ''; try{ dl = faDateLong(t0) || toFa(t0); }catch(e){ dl = toFa(t0); }
    const dots = '<i class="hm-dots"></i>';
    const num = v => typeof v === 'number' ? '<b class="hdx-mv" data-cnt="' + v + '">' + toFa(v) + '</b>' : '<b class="hdx-mv">' + v + '</b>';
    
    /* کارتابل تأیید: همهٔ انواع (اسناد، جریمه، مرخصی، مجوز کار، ورود مصالح، چارت، انبار) */
    const AP = (function(){ try{ return window.apvHome ? window.apvHome(4) : {n: 0, sub: '', html: ''}; }catch(e){ return {n: 0, sub: '', html: ''}; } })();
    /* فوری‌ترین کار */
    
    const st = (v, l, sub, attr, hot) => '<button type="button" class="hz-s' + (hot ? ' hot' : '') + '" ' + attr + '><span class="hz-sb"><span class="hz-sl">' + l + '</span>' + num(v)
      + '<span class="hz-ss">' + (sub || '&nbsp;') + '</span></span></button>';
    /* هیروی دسکتاپ کاشی ندارد؛ خلاصهٔ یک‌خطی از همان صف «کارهای امروز من» */
    const I = tqCtx.on ? tqGet() : [];
    const nAct = I.filter(x => x.lane === 'act').length, nLate = I.filter(x => x.tab === 'late').length;
    const sum = !tqCtx.on ? (tk ? (tk.mine ? toFa(tk.mine) + ' کار باز به نام شماست' + (tk.mineLate ? '، ' + toFa(tk.mineLate) + ' مورد عقب از موعد' : '') : 'کار بازی به نام شما نیست') : '')
      : !tk && !I.length ? '' : (nAct ? 'امروز ' + toFa(nAct) + ' مورد منتظر اقدام شماست' : 'امروز چیزی منتظر اقدام شما نیست') + (nLate ? '؛ ' + toFa(nLate) + ' کار عقب از موعد' : '');
    let band = '';
    if(hmDashOk()){
      const P = [];
      if(hmG.site()) P.push(day && day.has ? st(day.tot, 'نفرات ' + (dDate === t0 ? 'امروز' : 'دیروز'), day.ctrN ? toFa(day.ctrN) + ' پیمانکار' : '', 'data-hmday="' + esc(dDate) + '"')
        : st(day ? '—' : dots, 'نفرات کارگاه', day ? 'گزارشی نیست' : '', 'data-hmday="' + esc(dDate || '') + '"'));
      if(hmG.tasks()) P.push(st(tk ? tk.open : dots, 'فعالیت باز', tk ? (tk.late ? '<i class="dn">' + toFa(tk.late) + ' عقب از موعد</i>' : 'همه در موعد') : '', 'data-hm="tasks"', tk && tk.late));
      if(hmG.docs() && adm){ let n = 0, hot = 0; Object.keys(adm).forEach(k => { n += adm[k].n; hot += adm[k].hot; }); const ld = (adminAll || []).length;
        P.push(st(ld ? n : dots, 'سند در جریان', ld ? (hot ? '<i class="dn">' + toFa(hot) + ' بحرانی</i>' : 'بدون مورد بحرانی') : '', 'data-hm="admin"', hot)); }
      if(hmCan('write.prc') && hmMod('prc')){ const ph = prc && prc.hot; P.push(st(prc ? prc.open : dots, 'خرید باز', ph ? '<i class="dn">' + toFa(prc.hot) + ' بحرانی</i>' : (prc && !prc.open ? 'خرید بازی نیست' : 'درخواست‌های جاری'), 'data-hm="prcList"', ph)); }
      let ch = ''; try{ ch = hzKpis(day, dDate, adm, tk, prc); }catch(e){ console.warn(e); }
      band = '<div class="hz-band' + (hzBandOff() ? ' off' : '') + '"><div class="hz-bh"><b>نمای پروژه</b><small>' + esc(pj.name || '') + '</small>' + hzBandBtn() + '</div>'
        /* شاخص‌هایی که نمودار خودشان را دارند تکرار نمی‌شوند */
        /* ردیف اول نمودارها برداشته شود، ردیف عددهای قدیمی جایش نمی‌نشیند */
        + (ch || '') + (function(){ /* «میان‌برها» همان زبانهٔ کارت کارتابل است؛ پایین خانه تکرار نمی‌شود */ let h = ''; try{ h = hdbHtml([]); }catch(e){} return h || ''; })() + '</div>';
    }
    function hzQk(){ /* میان‌برهای مدیریت — یک کارت در شبکهٔ «نمای پروژه» */
            const Q = [];
            const q = (go, ic, t, c, attr) => Q.push('<button type="button" class="hz-q" ' + (attr || 'data-hzgo="' + go + '"') + ' style="--c:' + c + '"><i>' + (HM_I[ic] || ic || '') + '</i>' + t + '</button>');
            /* اقدام‌های مدیریتی اول: ابلاغ فعالیت، یادآور، جریمه */
            try{ if(canSendGeneral()) q('', PF_I.mega, 'ابلاغ فعالیت', '#2f8a5f', 'data-h3k="gen"'); }catch(e){}
            try{ if(canRemind()) q('', PF_I.log, 'یادآور', '#c48a1a', 'data-h3k="rem"'); }catch(e){}
            try{ if(wrkFineApprover()){ const nf = (wrkPending || []).filter(isFineAny).length; q('', TD_I.warn, 'جریمه' + (nf ? ' <em class="hz-qn">' + toFa(nf) + '</em>' : ''), '#c0392b', 'data-h3k="fine"'); } }catch(e){}
            try{ if(hmSite() && window.rcCanAny && rcCanAny()) q('', 'money', 'بدهکاری‌ها و خروجی‌ها', '#c0392b', 'data-rcopen="1"'); }catch(e){}
            if(tabOk('tasks') && hmMod('la')) q('', 'task', 'برنامهٔ سه‌هفته‌ای', '#1f7a6a', 'data-laopen="1"');
            if(tabOk('view') && hmSite()) q('', 'week', 'گزارش هفتگی کارفرما', '#1f7a4a', 'data-wkrep="1"');
            if(tabOk('admin') || tabOk('tasks')) q('', 'task', 'جلسهٔ هماهنگی', '#6d5bb5', 'data-mtg="1"');
            q('', 'chart', 'پیش‌بینی پروژه', '#2f6f9f', 'data-fxgo="fc"');
            if(tabOk('view') && hmSite()) q('', 'people', 'KPI پیمانکاران', '#b0631c', 'data-fxgo="sc"');
            if(hmMod('con')) q('', 'task', 'بتن و آزمایش', '#5a6577', 'data-fxgo="con"');
            if(tabOk('view')){ if(hmSite()) q('view:daily', 'week', 'گزارش روزانه', '#2f6f9f'); q('view:pc', 'chart', 'کنترل پروژه', '#6d5bb5'); q('view:cf', 'money', 'گزارش مالی', '#2a8a6a'); if(hmSite()) q('view:hr', 'people', 'نیروی انسانی', '#b07512'); q('view:org', 'compass', 'چارت سازمانی', '#5b6b7d'); }
            if(tabOk('admin')){ q('adm:statement', 'st', 'صورت وضعیت‌ها', '#2f6f8f'); q('adm:contract', 'ct', 'قراردادها', '#b0631c'); }
            if(tabOk('tasks')) q('ws:tasks', 'task', 'فعالیت‌ها', '#3d7fb0');
            /* فقط چند میان‌بر اول؛ بقیه با «بیشتر» */
            const MX = 6; let all = false; try{ all = sessionStorage.getItem('siteLogM.hzqAll') === '1'; }catch(e){}
            const more = Q.length > MX + 1;
            return Q.length ? '<div class="hdb-p hdb-qk"><div class="hdb-h"><div><u>میان‌برها</u></div></div><div class="hz-qk hz-qk-b' + (all ? ' all' : '') + '">' + Q.map((h, i) => more && i >= MX ? h.replace('class="hz-q"', 'class="hz-q x"') : h).join('')
              + (more ? '<button type="button" class="hz-q hz-qm" data-hzqmore="1"><span class="a">+ ' + toFa(Q.length - MX) + ' میان‌بر دیگر</span><span class="b">کمتر</span></button>' : '') + '</div></div>' : '';
    }
    
    return tqHead(pj, pjN, dl, sum) + (window.__hlBandSep ? (h3DeskTop.__band = band, '') : band) + '\uE000tqb\uE000</section>';
  }
  /* «نمای پروژه» بلوک جدای چیدمان خانه: خوش‌آمد آن را نگه می‌دارد و بلوک band نشانش می‌دهد */
  h3DeskTop.__band = '';
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-hzgo]'); if(!b) return; e.preventDefault(); e.stopPropagation();
    const [t, k] = b.dataset.hzgo.split(':');
    try{
      if(t === 'ws'){ switchTab('tasks'); window.wsSet && window.wsSet(k); }
      else if(t === 'adm'){ switchTab('admin'); setTimeout(() => { try{ admSetCat(k); }catch(er){} }, 60); }
      else if(t === 'view'){ switchTab('view'); setTimeout(() => { const v = document.querySelector('#viewKindCaps [data-kind="' + k + '"]'); if(v) v.click(); }, 60); }
    }catch(er){}
    try{ window.scrollTo({top: 0}); }catch(er){} }, true);
  function HM_DESK(){ try{ return window.matchMedia('(min-width:1180px)').matches; }catch(e){ return false; } }
