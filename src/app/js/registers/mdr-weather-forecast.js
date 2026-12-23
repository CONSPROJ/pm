  /* ====== MDR — فهرست اصلی مدارک طراحی (Master Document Register) ======
     هر ردیف یک مدرک برنامه‌ریزی‌شده (کد، عنوان، رشته، طراح، تاریخ برنامهٔ ارسال و تأیید، وزن)؛
     وضعیت واقعی خودکار از «اسناد طراحی» با همان شماره مدرک می‌آید: اولین دریافت، ویرایش جاری، کد پاسخ و تاریخ تأیید.
     پیشرفت هر مدرک: ارسال‌نشده ۰، ارسال‌شده ۴۰، پاسخ C/D ۵۵، B ۸۰، A/IFC ۱۰۰. منحنی S برنامه در برابر واقعی. */
  const MDR_K = 'MDR';
  const MDR = {q: '', disc: '', st: ''};
  const mdrNorm = v => toEn(String(v || '')).toUpperCase().replace(/[\s_]+/g, '-').replace(/-+/g, '-').trim();
  function mdrActual(){
    const M = new Map();
    (adminAll || []).filter(a => a.kind === 'design' && a.row).forEach(a => { const r = a.row, no = mdrNorm(pick(r, AD.dNo)); if(!no) return;
      let revs = []; try{ revs = dsRevsOf(r) || []; }catch(e){}
      const logs = revs.flatMap(v => (v.log || []).filter(x => x && x.d)); const first = logs.length ? logs[0].d : (faDateOf(pick(r, AD.date)) || '');
      const cur = revs[revs.length - 1] || {}; const fin = (cur.log || []).slice().reverse().find(x => x && dsIsFinal(x.st));
      const code = fin ? (DS_CODE[fin.st] || '') : ''; const apv = (revs.flatMap(v => (v.log || []).filter(x => x && x.d && (DS_CODE[x.st] === 'A' || DS_CODE[x.st] === 'IFC' || DS_CODE[x.st] === 'B'))))[0];
      M.set(no, {row: r, id: pick(r, AD.id), first, rev: cur.rev, code, apv: apv ? apv.d : '', title: pick(r, AD.dTitle), disc: pick(r, AD.dDisc), party: pick(r, AD.dParty)}); });
    return M;
  }
  const mdrPct = a => !a ? 0 : (a.code === 'A' || a.code === 'IFC') ? 100 : a.code === 'B' ? 80 : (a.code === 'C' || a.code === 'D') ? 55 : a.first ? 40 : 0;
  function mdrRows(){
    const A = mdrActual(), L = (fxC.get(MDR_K) || []).map(x => Object.assign({id: x.id}, x.o));
    const seen = new Set(L.map(x => mdrNorm(x.code)));
    return {L: L.map(x => { const a = A.get(mdrNorm(x.code)); return Object.assign({}, x, {a, pct: mdrPct(a), title: x.title || (a && a.title) || '', disc: x.disc || (a && a.disc) || '', party: x.party || (a && a.party) || ''}); }),
            extra: Array.from(A.entries()).filter(([k]) => !seen.has(k)).map(([k, a]) => a)};
  }
  const mdrDl = (plan, act) => { if(!plan) return null; const e = act || todayShamsi(); const d = faDiff(plan, e); return d == null ? null : (act ? d : (d > 0 ? d : null)); };
  function mdrScurve(L){
    const ym = d => toEn(normDate(d) || '').slice(0, 7);
    const M = new Set(); L.forEach(x => { [x.pIssue, x.a && x.a.first].forEach(d => { const k = ym(d); if(k) M.add(k); }); });
    const months = Array.from(M).sort(); if(months.length < 2) return '';
    const W = L.reduce((t, x) => t + (+x.w || 1), 0) || 1, now = ym(todayShamsi());
    const plan = months.map(m => L.filter(x => ym(x.pIssue) && ym(x.pIssue) <= m).reduce((t, x) => t + (+x.w || 1), 0) / W * 100);
    const act = months.map(m => m > now ? null : L.filter(x => x.a && ym(x.a.first) && ym(x.a.first) <= m).reduce((t, x) => t + (+x.w || 1), 0) / W * 100);
    const Wd = 600, H = 150, n = months.length, X = i => 6 + i * (Wd - 12) / (n - 1), Y = v => H - 6 - v / 100 * (H - 14);
    const path = arr => arr.map((v, i) => v == null ? '' : ((i && arr[i - 1] != null ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1))).join(' ');
    return '<div class="mdr-sc"><div class="mdr-sch"><b>منحنی S ارسال مدارک</b><span><i class="p"></i>برنامه</span><span><i class="a"></i>واقعی</span></div><svg viewBox="0 0 ' + Wd + ' ' + H + '" preserveAspectRatio="none">'
      + [25, 50, 75].map(v => '<line x1="0" x2="' + Wd + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '" class="gl"/>').join('')
      + '<path class="p" d="' + path(plan) + '"/><path class="a" d="' + path(act) + '"/></svg>'
      + '<div class="mdr-scx">' + [0, Math.floor((n - 1) / 2), n - 1].map(i => '<span>' + esc(faMonName(months[i].replace('-', '/'))) + '</span>').join('') + '</div></div>';
  }
  function mdrPaint(){
    const m = document.getElementById('mdrM'); if(!m) return; const B = m.querySelector('.fx-bd');
    const {L, extra} = mdrRows(), canW = (function(){ try{ return canAny('write.adm'); }catch(e){ return false; } })();
    const discs = Array.from(new Set(L.map(x => x.disc).filter(Boolean)));
    const q = normName(MDR.q || '');
    const F = L.filter(x => (!MDR.disc || x.disc === MDR.disc) && (!MDR.st || (MDR.st === 'late' ? (mdrDl(x.pIssue, x.a && x.a.first) > 0 || mdrDl(x.pAppr, x.a && x.a.apv) > 0) : MDR.st === 'no' ? !x.a : MDR.st === 'ok' ? x.pct === 100 : x.a && x.pct < 100)) && (!q || normName([x.code, x.title, x.party, x.disc].join(' ')).indexOf(q) !== -1))
      .sort((a, b) => String(a.disc).localeCompare(String(b.disc), 'fa') || String(a.code).localeCompare(String(b.code)));
    const W = L.reduce((t, x) => t + (+x.w || 1), 0) || 1, prog = Math.round(L.reduce((t, x) => t + (+x.w || 1) * x.pct, 0) / W);
    const nIss = L.filter(x => x.a).length, nOk = L.filter(x => x.pct === 100).length, nLate = L.filter(x => mdrDl(x.pIssue, x.a && x.a.first) > 0 || mdrDl(x.pAppr, x.a && x.a.apv) > 0).length;
    const kp = (l, v, c) => '<span class="' + (c || '') + '"><u>' + l + '</u><b>' + v + '</b></span>';
    const di = (id, f, v) => canW ? '<input type="text" class="date-in mdr-in" data-mdr="' + esc(id) + '§' + f + '" value="' + esc(v ? toFa(v) : '') + '" placeholder="—">' : esc(v ? toFa(v) : '—');
    uiView(B, '<div class="mdr-kpi">' + kp('مدرک در MDR', toFa(L.length)) + kp('پیشرفت وزنی', toFa(prog) + '٪', 'pr') + kp('ارسال‌شده', toFa(nIss) + ' از ' + toFa(L.length)) + kp('تأییدشده', toFa(nOk)) + kp('عقب از برنامه', toFa(nLate), nLate ? 'bad' : '') + '</div>'
      + (L.length ? mdrScurve(L) : '')
      + '<div class="mdr-bar"><label class="arc-q">' + CTX_I.search + '<input type="search" data-mdrq placeholder="کد، عنوان، طراح…" value="' + esc(MDR.q) + '"></label>'
      + '<span class="mdr-ch mdr-f">' + [['', 'همه'], ['late', 'عقب از برنامه'], ['no', 'ارسال‌نشده'], ['run', 'در گردش'], ['ok', 'تأییدشده']].map(([k, t]) => '<button type="button" class="' + (MDR.st === k ? 'on' : '') + '" data-mdrst="' + k + '">' + t + '</button>').join('') + '</span>'
      + (discs.length > 1 ? '<span class="mdr-ch mdr-f">' + [''].concat(discs).map(d => '<button type="button" class="' + (MDR.disc === d ? 'on' : '') + '" data-mdrdisc="' + esc(d) + '">' + esc(d || 'همهٔ رشته‌ها') + '</button>').join('') + '</span>' : '')
      + (canW ? '<span class="mdr-ch mdr-act"><button type="button" class="mini" data-mdrimp="1">ورود از اکسل (چسباندن)</button>' + (extra.length ? '<button type="button" class="mini" data-mdrseed="1">+ ' + toFa(extra.length) + ' سند طراحی موجود</button>' : '') + '</span>' : '') + '</div>'
      + (MDR.imp ? '<div class="mdr-imp"><small>ستون‌ها به ترتیب (از اکسل کپی و این‌جا بچسبانید): کد مدرک · عنوان · رشته · طراح · برنامهٔ ارسال · برنامهٔ تأیید · وزن</small><textarea data-mdrtxt rows="6"></textarea><div><button type="button" class="mini go" data-mdrparse="1">افزودن به MDR</button><button type="button" class="mini" data-mdrimp="0">انصراف</button></div></div>' : '')
      + (F.length ? '<div class="mdr-tw"><table class="mdr-t"><thead><tr><th>کد مدرک</th><th>عنوان</th><th>رشته</th><th>طراح</th><th>برنامهٔ ارسال</th><th>ارسال واقعی</th><th>Rev</th><th>کد پاسخ</th><th>برنامهٔ تأیید</th><th>تأیید واقعی</th><th>تأخیر</th><th>پیشرفت</th>' + (canW ? '<th></th>' : '') + '</tr></thead><tbody>'
          + F.map(x => { const d1 = mdrDl(x.pIssue, x.a && x.a.first), d2 = mdrDl(x.pAppr, x.a && x.a.apv), dl = Math.max(d1 || 0, d2 || 0);
              return '<tr' + (x.a ? ' data-mdrgo="' + esc(x.a.id) + '"' : '') + '><td class="cd">' + esc(x.code) + '</td><td class="tt">' + esc(x.title || '—') + '</td><td>' + esc(x.disc || '—') + '</td><td>' + esc(x.party || '—') + '</td>'
                + '<td>' + di(x.id, 'pIssue', x.pIssue) + '</td><td>' + esc(x.a && x.a.first ? toFa(x.a.first) : '—') + '</td><td>' + (x.a && x.a.rev != null ? esc(toFa(x.a.rev)) : '—') + '</td>'
                + '<td>' + (x.a && x.a.code ? '<em class="mdr-c c-' + x.a.code + '">' + x.a.code + '</em>' : (x.a ? '<em class="mdr-c run">در گردش</em>' : '—')) + '</td>'
                + '<td>' + di(x.id, 'pAppr', x.pAppr) + '</td><td>' + esc(x.a && x.a.apv ? toFa(x.a.apv) : '—') + '</td>'
                + '<td class="' + (dl > 14 ? 'bad' : dl > 0 ? 'warn' : '') + '">' + (dl > 0 ? toFa(dl) + ' روز' : '—') + '</td>'
                + '<td><span class="mdr-pb"><i style="width:' + x.pct + '%"></i></span>' + toFa(x.pct) + '٪</td>'
                + (canW ? '<td><button type="button" class="mdr-x" data-mdrdel="' + esc(x.id) + '" title="حذف از MDR">×</button></td>' : '') + '</tr>'; }).join('') + '</tbody></table></div>'
        : '<div class="arc-none"><b>' + (L.length ? 'مدرکی با این فیلتر نیست' : 'MDR هنوز خالی است') + '</b><small>' + (canW ? 'فهرست مدارک برنامه‌ریزی‌شده را از اکسل بچسبانید، یا اسناد طراحی موجود را اضافه کنید و تاریخ‌های برنامه را بگذارید.' : '') + '</small></div>'));
  }
  async function mdrOpen(){
    const m = fxModal('mdrM', 'MDR — فهرست اصلی مدارک طراحی', 'برنامه در برابر واقعی برای هر مدرک؛ وضعیت واقعی خودکار از اسناد طراحی', '<div class="fx-wait">در حال دریافت…</div>', true);
    await fxList(MDR_K, true); mdrPaint();
    m.addEventListener('input', e => { if(e.target.matches('[data-mdrq]')){ MDR.q = e.target.value; const p = e.target.selectionStart; mdrPaint(); const i = m.querySelector('[data-mdrq]'); if(i){ i.focus(); try{ i.setSelectionRange(p, p); }catch(er){} } } });
    m.addEventListener('change', async e => { const i = e.target.closest('[data-mdr]'); if(!i) return; const [id, f] = i.dataset.mdr.split('§'); const cur = ((fxC.get(MDR_K) || []).find(x => x.id === id) || {}).o || {};
      try{ await fxPut(MDR_K, id, Object.assign({}, cur, {[f]: normDate(i.value) || ''})); mdrPaint(); }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); } });
    m.addEventListener('click', async e => { const t = e.target;
      const st = t.closest('[data-mdrst]'); if(st){ MDR.st = st.dataset.mdrst; mdrPaint(); return; }
      const dc = t.closest('[data-mdrdisc]'); if(dc){ MDR.disc = dc.dataset.mdrdisc; mdrPaint(); return; }
      const im = t.closest('[data-mdrimp]'); if(im){ MDR.imp = im.dataset.mdrimp === '1'; mdrPaint(); return; }
      if(t.closest('[data-mdrparse]')){ const tx = (m.querySelector('[data-mdrtxt]') || {}).value || ''; let n = 0;
        for(const l of tx.split(/\r?\n/).map(x => x.trim()).filter(Boolean).slice(0, 2000)){ const c = l.split('\t').map(x => x.trim()); if(!c[0] || /کد|code/i.test(c[0]) && n === 0 && !/\d/.test(c[0])) continue;
          const id = mdrNorm(c[0]).slice(0, 80); try{ await fxPut(MDR_K, id, {code: c[0], title: c[1] || '', disc: c[2] || '', party: c[3] || '', pIssue: normDate(c[4] || '') || '', pAppr: normDate(c[5] || '') || '', w: +toEn(c[6] || '') || 1}); n++; }catch(er){} }
        MDR.imp = false; mdrPaint(); try{ shrToast(toFa(n) + ' مدرک به MDR اضافه شد'); }catch(er){} return; }
      if(t.closest('[data-mdrseed]')){ const {extra} = mdrRows(); for(const a of extra){ const code = pick(a.row, AD.dNo); try{ await fxPut(MDR_K, mdrNorm(code).slice(0, 80), {code, title: a.title || '', disc: a.disc || '', party: a.party || '', pIssue: '', pAppr: '', w: 1}); }catch(er){} } mdrPaint(); return; }
      const dl = t.closest('[data-mdrdel]'); if(dl){ e.stopPropagation(); try{ await fxPut(MDR_K, dl.dataset.mdrdel, null); }catch(er){} mdrPaint(); return; }
      const go = t.closest('tr[data-mdrgo]'); if(go && !t.closest('input,button')){ m.remove(); try{ gotoAdminItem('design', go.dataset.mdrgo); }catch(er){} } });
  }
  window.mdrOpen = mdrOpen;

  /* ====== تطبیق مصرف مصالح ======
     رسیده (بارهای پذیرفته و رسیدهای مستقیم انبار) − موجودی انبار = مصرف واقعی؛ در برابر مقدار لازم طبق متره → درصد پرت. حساب در lib/materials.
     مقدار متره، موجودی و پرت مجاز هر قلم در lists با نوع «تطبیق مصرف» (شناسه = نام قلم|واحد). */
  const RCN_K = 'تطبیق مصرف';
  const rcnKey = (it, u) => (String(it || '').trim().replace(/\s+/g, ' ') + '|' + String(u || '').trim()).slice(0, 120);
  const rcnLoad = () => Promise.all([fxList(REGS.mrc.kind, true).catch(() => []), fxList(RCN_K, true).catch(() => []), whLoad().catch(() => null)]);
  const rcnRows = () => { const out = new Map(); whLoansOpen().forEach(x => x.left.forEach(l => out.set(l.c, (out.get(l.c) || 0) + l.q)));
    return matUse({mrc: fxC.get(REGS.mrc.kind) || [], moves: wh.moves, items: wh.items, saved: fxC.get(RCN_K) || [], stock: c => whStock(c) + (out.get(c) || 0), key: rcnKey}); };
  async function rcnOpen(){
    const m = fxModal('rcnM', 'تطبیق مصرف مصالح', 'رسیده − موجودی = مصرف واقعی؛ در برابر متره و پرت مجاز', '<div class="fx-wait">در حال دریافت…</div>', true);
    await rcnLoad();
    if(!m.__on){ m.__on = 1;
      m.addEventListener('change', async e => { const i = e.target; if(!i.matches('[data-rcn]')) return; const [key, f] = i.dataset.rcn.split('§');
        const cur = ((fxC.get(RCN_K) || []).find(x => x.id === key) || {}).o || {}; const v = toEn(i.value).replace(/[^\d.]/g, '');
        try{ await fxPut(RCN_K, key, Object.assign({}, cur, {[f]: v, d: todayShamsi(), by: fxMe()})); rcnPaint(); }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); } });
      m.addEventListener('input', e => { if(e.target.matches('[data-rcnq]')){ m.__q = e.target.value.trim(); rcnPaint(true); } }); }
    rcnPaint();
  }
  window.rcnOpen = rcnOpen;
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-hzqmore]'); if(!b) return; e.preventDefault(); const w = b.closest('.hz-qk-b'); if(!w) return;
    const on = w.classList.toggle('all'); try{ sessionStorage.setItem('siteLogM.hzqAll', on ? '1' : '0'); }catch(er){} });
  /* ====== داشبورد پورتفولیو (همهٔ پروژه‌ها) — یک فراخوانی سرور (pm_portfolio در scale.sql) ====== */
  async function pfOpen(host){
    const m = host || fxModal('pfM', 'پورتفولیو پروژه‌ها', 'وضعیت همهٔ پروژه‌ها در یک نگاه: پیشرفت برنامه، ریسک، تأخیر، کارهای منتظر و بودجه', '<div class="fx-wait">در حال دریافت…</div>', true);
    let r = null; try{ r = await supaFetch('rpc/pm_portfolio', {method: 'POST', prefer: 'return=representation', body: {}}); }catch(e){ r = {err: e}; }
    const B = host || m.querySelector('.fx-bd');
    if(!r || r.err || !r.ok){
      if(r && r.reason === 'denied'){ B.innerHTML = '<div class="fx-e">فقط مدیر سامانه پورتفولیو را می‌بیند.</div>'; return; }
      /* سرور هنوز جمع‌بندی همهٔ پروژه‌ها را ندارد: دست‌کم فهرست پروژه‌ها با پیشرفت و وضعیت ثبت‌شده */
      let L = []; try{ L = window.pjAllList ? window.pjAllList() : []; }catch(e){} const curId = (function(){ try{ return localStorage.getItem('siteLogM.project.v1') || 'p1'; }catch(e){ return 'p1'; } })();
      B.innerHTML = '<div class="pf-k"><div><u>پروژه‌ها</u><b>' + toFa(L.length) + '</b></div><div><u>در حال اجرا</u><b>' + toFa(L.filter(x => /اجرا/.test(x.status || '')).length) + '</b></div></div>'
        + '<div class="rcn-w"><table class="rcn pf"><thead><tr><th>پروژه</th><th>وضعیت</th><th>کاربری</th><th>شهر</th><th>پیشرفت ثبت‌شده</th></tr></thead><tbody>'
        + L.map(x => { const pr = Math.max(0, Math.min(100, parseFloat(toEn(String(x.progress || ''))) || 0)); return '<tr' + (x.id === curId ? ' class="on"' : '') + '><td><b>' + esc(x.name || x.id) + '</b>' + (x.id === curId ? '<small>پروژهٔ فعلی</small>' : '') + '</td><td>' + esc(x.status || '—') + '</td><td>' + esc(x.type || '—') + '</td><td>' + esc(x.city || '—') + '</td><td><span class="pf-bar"><i style="width:' + pr + '%"></i></span> ' + toFa(pr) + '٪</td></tr>'; }).join('')
        + '</tbody></table></div><small class="rg-h">ریسک، تأخیر، کارهای منتظر و بودجهٔ هر پروژه بعد از فعال شدن جمع‌بندی سرور (scale.sql) این‌جا می‌آید؛ وضعیت آن در «مدیریت سامانه ← امنیت و نگهداری».</small>';
      return; }
    const P = r.projects || [], n = v => toFa(Math.round(+v || 0).toLocaleString('en-US'));
    const cur = (function(){ try{ return localStorage.getItem('siteLogM.project.v1') || 'p1'; }catch(e){ return 'p1'; } })();
    const T = k => P.reduce((t, x) => t + (+x[k] || 0), 0);
    B.innerHTML = '<div class="pf-k"><div><u>پروژه‌ها</u><b>' + toFa(P.length) + '</b></div><div><u>ریسک بالا</u><b class="' + (T('risk_hi') ? 'bad' : '') + '">' + n(T('risk_hi')) + '</b></div><div><u>روز تأخیر ثبت‌شده</u><b>' + n(T('delay_days')) + '</b></div>'
      + '<div><u>منتظر (RFI، مدارک، ITP، مجوز)</u><b>' + n(T('rfi_open') + T('sub_wait') + T('itp_wait') + T('ptw_wait')) + '</b></div><div><u>بودجه / واقعی</u><b>' + (T('budget') ? toFa(Math.round(T('actual') / T('budget') * 100)) + '٪' : '—') + '</b></div></div>'
      + '<div class="rcn-w"><table class="rcn pf"><thead><tr><th>پروژه</th><th>پیشرفت برنامه</th><th>ریسک بالا</th><th>روز تأخیر</th><th>RFI باز</th><th>مدارک منتظر</th><th>ITP منتظر</th><th>مجوز منتظر</th><th>مصرف بودجه</th><th>فعالیت‌ها</th><th>گزارش روزانه</th></tr></thead><tbody>'
      + P.map(x => { const pc = x.sch_pct == null ? null : +x.sch_pct, bu = +x.budget ? Math.round(+x.actual / +x.budget * 100) : null;
          return '<tr' + (x.id === cur ? ' class="on"' : '') + '><td><b>' + esc(x.name || x.id) + '</b>' + (x.id === cur ? '<small>پروژهٔ فعلی</small>' : '') + '</td>'
            + '<td>' + (pc == null ? '<small>برنامه ندارد</small>' : '<span class="pf-bar"><i style="width:' + Math.min(100, pc) + '%"></i></span> ' + toFa(pc.toFixed(1)) + '٪') + '</td>'
            + '<td class="' + (+x.risk_hi ? 'bad' : '') + '">' + n(x.risk_hi) + '</td><td>' + n(x.delay_days) + '</td><td>' + n(x.rfi_open) + '</td><td>' + n(x.sub_wait) + '</td><td>' + n(x.itp_wait) + '</td><td>' + n(x.ptw_wait) + '</td>'
            + '<td class="' + (bu != null && bu > 100 ? 'bad' : '') + '">' + (bu == null ? '—' : toFa(bu) + '٪') + '</td><td>' + n(x.tasks) + '</td><td>' + n(x.activities) + '</td></tr>'; }).join('')
      + '</tbody></table></div><small class="rg-h">پیشرفت از «برنامهٔ زمان‌بندی» (وزنی بر مدت)، مصرف بودجه از «کدهای هزینه و بودجه». همه روی سرور جمع زده می‌شود.</small>';
  }
  window.pfOpen = pfOpen;
  /* ====== وضع هوای محل پروژه (Open-Meteo، بی‌کلید) ======
     موقعیت: عرض و طول جغرافیایی پروژه، وگرنه شهر (و استان) پروژه با جست‌وجوی جغرافیایی؛ نتیجه ۳۰ دقیقه نگه داشته می‌شود. */
  const WX_K = 'siteLogM.wx.v3';
  const WX_CODE = c => c === 0 ? ['صاف', 'sun'] : c <= 2 ? ['کمی ابری', 'pc'] : c === 3 ? ['ابری', 'cl'] : (c === 45 || c === 48) ? ['مه', 'fog']
    : (c >= 51 && c <= 57) ? ['نم‌نم باران', 'rain'] : (c >= 61 && c <= 67) || (c >= 80 && c <= 82) ? ['باران', 'rain'] : (c >= 71 && c <= 77) || c === 85 || c === 86 ? ['برف', 'snow'] : c >= 95 ? ['رعد و برق', 'storm'] : ['—', 'cl'];
  const WX_I = {
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/></svg>',
    pc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6.5A3.5 3.5 0 0114.5 6"/><path d="M7 19a4 4 0 01-.5-8 5 5 0 019.6 1.2A3.5 3.5 0 0117 19z"/></svg>',
    cl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18a4 4 0 01-.5-8 5.5 5.5 0 0110.6 1.3A3.5 3.5 0 0117 18z"/></svg>',
    fog: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 9h16M3 13h18M5 17h14"/></svg>',
    rain: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 14a4 4 0 01-.5-8 5.5 5.5 0 0110.6 1.3A3.5 3.5 0 0117 14z"/><path d="M9 17l-1 3M13 17l-1 3M17 17l-1 3"/></svg>',
    snow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M7 13a4 4 0 01-.5-8 5.5 5.5 0 0110.6 1.3A3.5 3.5 0 0117 13z"/><path d="M9 17h.01M12 19h.01M15 17h.01M12 15.5h.01"/></svg>',
    storm: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 14a4 4 0 01-.5-8 5.5 5.5 0 0110.6 1.3A3.5 3.5 0 0117 14z"/><path d="M12.5 14l-2 3.5h3l-2 3.5"/></svg>'};
  function wxLoc(){ let p = {}; try{ p = (window.pjCur && window.pjCur()) || {}; }catch(e){}
    const lat = parseFloat(toEn(p.lat || '')), lng = parseFloat(toEn(p.lng || ''));
    return {lat: isFinite(lat) ? lat : null, lng: isFinite(lng) ? lng : null, city: String(p.city || '').trim(), prov: String(p.province || '').trim(), pid: p.id || 'p1'}; }
  function wxCache(){ try{ const c = JSON.parse(localStorage.getItem(WX_K) || 'null'); const L = wxLoc(); if(c && c.key === JSON.stringify([L.pid, L.lat, L.lng, L.city])) return c; }catch(e){} return null; }
  let wxBusy = null;
  async function wxGet(force){
    const c = wxCache(); if(c && !force && Date.now() - c.at < 30 * 60000) return c;
    if(wxBusy) return wxBusy;
    wxBusy = (async () => { const L = wxLoc(); let lat = L.lat, lng = L.lng, place = L.city;
      try{
        if(lat == null || lng == null){ const q = L.city || L.prov || 'تهران';
          /* اول فقط شهرهای ایران */
          let g = await (await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&language=fa&countryCode=IR&name=' + encodeURIComponent(q))).json();
          if(!(g && g.results && g.results[0])) g = await (await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&language=fa&name=' + encodeURIComponent(q))).json();
          const r = g && g.results && g.results[0]; if(!r) throw new Error('شهر پیدا نشد'); lat = r.latitude; lng = r.longitude; place = place || r.name; }
        const u = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lng + '&timezone=auto&forecast_days=16'
          + '&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,precipitation'
          + '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max';
        /* میانگین سه مدل معتبر جهانی (ECMWF اروپا، ICON آلمان، GFS آمریکا) برای دما، رطوبت و باد؛ یک مدل تنها روی ایران گاهی چند درجه خطا دارد.
           اگر پاسخ چندمدلی نیامد همان «بهترین مدل» Open-Meteo می‌ماند. */
        const MD = ['ecmwf_ifs025', 'icon_seamless', 'gfs_seamless'];
        const um = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lng + '&timezone=auto&forecast_days=16&models=' + MD.join(',')
          + '&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,wind_speed_10m_max,precipitation_sum';
        const [j, jm] = await Promise.all([fetch(u).then(r => r.json()), fetch(um).then(r => r.ok ? r.json() : null).catch(() => null)]);
        if(!j || !j.current) throw new Error('پاسخ نامعتبر');
        let nM = 0;
        try{ if(jm && jm.current){ const avg = arr => { const v = arr.filter(x => x != null && isFinite(x)); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
            ['temperature_2m', 'apparent_temperature', 'relative_humidity_2m', 'wind_speed_10m'].forEach(f => { const a = avg(MD.map(m => jm.current[f + '_' + m])); if(a != null) j.current[f] = a; });
            nM = MD.filter(m => jm.current['temperature_2m_' + m] != null).length;
            if(jm.daily && j.daily) ['temperature_2m_max', 'temperature_2m_min', 'wind_speed_10m_max', 'precipitation_sum'].forEach(f => { if(!j.daily[f]) return;
              j.daily[f] = j.daily[f].map((v0, i) => { const a = avg(MD.map(m => (jm.daily[f + '_' + m] || [])[i])); return a != null ? a : v0; }); }); } }catch(e){ nM = 0; }
        const o = {key: JSON.stringify([L.pid, L.lat, L.lng, L.city]), at: Date.now(), place: place || '', lat, lng, cur: j.current, daily: j.daily, nM, exact: L.lat != null && L.lng != null, elev: j.elevation};
        try{ localStorage.setItem(WX_K, JSON.stringify(o)); }catch(e){}
        return o;
      }catch(e){ return c || null; } finally { setTimeout(() => { wxBusy = null; }, 0); } })();
    return wxBusy; }
  /* هشدار کارگاهی از روی پیش‌بینی */
  function wxWarn(d, i){ const w = [], mx = d.temperature_2m_max[i], mn = d.temperature_2m_min[i], pr = d.precipitation_sum[i] || 0, pp = (d.precipitation_probability_max || [])[i] || 0, wd = d.wind_speed_10m_max[i] || 0;
    if(mn <= 0) w.push('یخبندان؛ بتن‌ریزی فقط با تمهیدات هوای سرد');
    else if(mn <= 5) w.push('هوای سرد؛ بتن تازه را بپوشانید');
    if(mx >= 38) w.push('گرمای شدید؛ بتن‌ریزی در ساعات خنک صبح');
    if(pr >= 2 || pp >= 60) w.push('احتمال بارندگی؛ بتن‌ریزی را جابه‌جا کنید');
    if(wd >= 40) w.push('باد شدید؛ کار با جرثقیل و در ارتفاع متوقف شود');
    return w; }
  function wxChipHtml(){ const c = wxCache(); setTimeout(wxFill, 0);
    if(!c || !c.cur) return '<button type="button" class="wx-chip" data-wxopen="1" hidden></button>';
    return '<button type="button" class="wx-chip" data-wxopen="1">' + wxChipIn(c) + '</button>'; }
  const wxT = n => '<span class="wxn" dir="ltr">' + toFa(n) + '°</span>';
  function wxChipIn(c){ const k = WX_CODE(c.cur.weather_code), d = c.daily, w = d ? wxWarn(d, 0) : [];
    const mm = d && d.temperature_2m_max ? '<s class="wx-mm">بیشینه ' + wxT(Math.round(d.temperature_2m_max[0])) + ' · کمینه ' + wxT(Math.round(d.temperature_2m_min[0])) + ' · باد ' + toFa(Math.round(c.cur.wind_speed_10m)) + '</s>'
      + '<s class="wx-hl"><span dir="ltr">' + toFa(Math.round(d.temperature_2m_max[0])) + '°</span><i>/</i><span dir="ltr">' + toFa(Math.round(d.temperature_2m_min[0])) + '°</span></s>' : '';
    return '<i>' + (WX_I[k[1]] || '') + '</i><b>' + toFa(Math.round(c.cur.temperature_2m)) + '°</b><span>' + esc(k[0]) + (c.place ? ' · ' + esc(c.place) : '') + '</span>' + mm + (w.length ? '<em title="' + esc(w.join('، ')) + '">!</em><u class="wx-w">' + esc(String(w[0]).split('؛')[0]) + '</u>' : ''); }
  /* ۸۸۲: کارت هوای هیروی خانه — نماد هوا، دمای درشت، وضعیت و شهر، بیشینه/کمینه و هشدار روز (با متن، نه علامت تنها) */
  const wxNum = n => toFa(Math.round(n)).replace(/^-/, '\u2212') + '°';
  function wxHeroIn(c){ const k = WX_CODE(c.cur.weather_code), d = c.daily, w = d ? wxWarn(d, 0) : [];
    const hl = d && d.temperature_2m_max ? '<span class="wxh-hl"><span>بیشینه <b dir="ltr">' + wxNum(d.temperature_2m_max[0]) + '</b></span><span>کمینه <b dir="ltr">' + wxNum(d.temperature_2m_min[0]) + '</b></span></span>' : '';
    return '<i class="wxh-i wxk-' + k[1] + '">' + (WX_I[k[1]] || '') + '</i>'
      + '<b class="wxh-t" dir="ltr">' + wxNum(c.cur.temperature_2m) + '</b>'
      + '<span class="wxh-x"><span class="wxh-c">' + esc(k[0]) + (c.place ? '<small>' + esc(c.place) + '</small>' : '') + '</span>' + hl + '</span>'
      + (w.length ? '<span class="wxh-w" title="' + esc(w.join('، ')) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4 3 20h18z"/><path d="M12 10v4M12 17h.01"/></svg>' + esc(String(w[0]).split('؛')[0]) + '</span>' : ''); }
  function wxHeroHtml(){ const c = wxCache(); setTimeout(wxFill, 0);
    return '<button type="button" class="wx-hero" data-wxopen="1" title="وضع هوای کارگاه"' + (c && c.cur ? '>' + wxHeroIn(c) : ' hidden>') + '</button>'; }
  /* نشان کوتاه هشدار فقط در سربرگ خانه دیده می‌شود */
  async function wxFill(){ const els = document.querySelectorAll('.wx-chip, .wx-hero'); if(!els.length) return; const c = await wxGet(); if(!c || !c.cur) return;
    const h = wxChipIn(c), hh = wxHeroIn(c); document.querySelectorAll('.wx-chip, .wx-hero').forEach(el => { const v = el.classList.contains('wx-hero') ? hh : h; if(el.__h !== v){ el.innerHTML = v; el.__h = v; } el.hidden = false; }); }
  window.wxGet = wxGet; window.wxChipHtml = wxChipHtml; window.wxHeroHtml = wxHeroHtml;
  /* ====== تاریخچهٔ وضع هوا در پایگاه داده ======
     هر روز یک ردیف در lists نوع «وضع هوای روزانه» (شناسه = تاریخ شمسی): کد هوا، بیشینه و کمینهٔ دما، بارش، باد.
     با اولین باز شدن سامانه در هر روز: امروز (موقت) و روزهای گذشتهٔ ثبت‌نشده تا ۹۲ روز پیش (از داده‌های واقعی Open-Meteo) نوشته می‌شوند؛
     روز گذشته که «موقت» ثبت شده بود با مقدار کامل جایگزین می‌شود. پس تاریخچه همیشه از پایگاه داده خوانده می‌شود. */
  const WXD_K = 'وضع هوای روزانه';
  const isoFa = iso => { const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/); if(!m) return ''; const j = g2j(+m[1], +m[2], +m[3]); return j[0] + '/' + String(j[1]).padStart(2, '0') + '/' + String(j[2]).padStart(2, '0'); };
  const wxDayKey = fa => toEn(String(fa || '')).replace(/[^\d/]/g, '');
  let wxRecBusy = null;
  async function wxRecord(){
    if(wxRecBusy) return wxRecBusy;
    wxRecBusy = (async () => {
      const L = wxLoc(), today = wxDayKey(todayShamsi()), flag = 'siteLogM.wxRec.' + L.pid;
      try{ if(localStorage.getItem(flag) === today + '|' + new Date().getHours()) return; }catch(e){}
      let lat = L.lat, lng = L.lng;
      if(lat == null || lng == null){ const c = await wxGet(); if(!c || c.lat == null) return; lat = c.lat; lng = c.lng; }
      const ex = await fxList(WXD_K, true).catch(() => null); if(!ex) return;
      const have = new Map(ex.map(x => [x.id, x.o]));
      const firstRun = !ex.length;
      const u = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lng + '&timezone=auto&forecast_days=1&past_days=' + (firstRun ? 92 : 14)
        + '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,relative_humidity_2m_mean';
      let j = null; try{ j = await (await fetch(u)).json(); }catch(e){ return; } if(!j || !j.daily || !j.daily.time) return;
      const d = j.daily, rows = [], upd = [];
      d.time.forEach((t, i) => { const k = isoFa(t); if(!k || d.temperature_2m_max[i] == null) return;
        const o = {c: d.weather_code[i], tx: Math.round(d.temperature_2m_max[i] * 10) / 10, tn: Math.round(d.temperature_2m_min[i] * 10) / 10, pr: Math.round((d.precipitation_sum[i] || 0) * 10) / 10, w: Math.round(d.wind_speed_10m_max[i] || 0)};
        const h = (d.relative_humidity_2m_mean || [])[i]; if(h != null) o.h = Math.round(h);
        if(k === today) o.tmp = 1;
        const old = have.get(k);
        if(!old) rows.push({kind: WXD_K, value: k + '¦' + JSON.stringify(o)});
        else if(old.tmp && (k !== today || JSON.stringify(old) !== JSON.stringify(o))) upd.push([k, o]); });
      try{
        for(let i = 0; i < rows.length; i += 100) await listsPut(rows.slice(i, i + 100), 'merge');
        for(const [k, o] of upd) await fxPutNet(WXD_K, k, o);
        rows.forEach(r => { const i = r.value.indexOf('¦'); have.set(r.value.slice(0, i), JSON.parse(r.value.slice(i + 1))); });
        upd.forEach(([k, o]) => have.set(k, o));
        fxC.set(WXD_K, Array.from(have, ([id, o]) => ({id, o})));
        try{ localStorage.setItem(flag, today + '|' + new Date().getHours()); }catch(e){}
      }catch(e){ /* بدون اجازهٔ ثبت: فقط می‌خواند */ }
    })().finally(() => { setTimeout(() => { wxRecBusy = null; }, 0); });
    return wxRecBusy; }
  window.wxRecord = wxRecord;
  setTimeout(() => { try{ if(typeof activeUserName === 'function' && activeUserName()) wxRecord(); }catch(e){} }, 9000);
  async function wxHist(){ const L = fxC.get(WXD_K) || await fxList(WXD_K, true).catch(() => []) || []; return L.slice().sort((a, b) => String(b.id).localeCompare(String(a.id))); }
  /* هوای یک روز برای گزارش روزانه (از پایگاه داده) */
  function wxDayHtml(fa){ const k = wxDayKey(fa); if(!k) return '';
    setTimeout(async () => { const L = await wxHist(); const x = L.find(r => r.id === k); document.querySelectorAll('[data-wxday="' + k + '"]').forEach(el => { if(!x){ el.hidden = true; return; } el.hidden = false; el.innerHTML = wxDayInner(x.o); }); }, 0);
    return '<div class="wxd" data-wxday="' + esc(k) + '" data-wxopen="1" hidden></div>'; }
  function wxDayInner(o){ const kk = WX_CODE(o.c);
    return '<i>' + (WX_I[kk[1]] || '') + '</i><b>وضع هوا: ' + esc(kk[0]) + '</b><span>بیشینه ' + toFa(Math.round(o.tx)) + '° · کمینه ' + toFa(Math.round(o.tn)) + '°' + (o.pr ? ' · بارش ' + toFa(o.pr) + ' mm' : '') + (o.w ? ' · باد ' + toFa(o.w) + ' km/h' : '') + (o.h != null ? ' · رطوبت ' + toFa(o.h) + '٪' : '') + (o.tmp ? ' · موقت' : '') + '</span>'; }
  window.wxDayHtml = wxDayHtml;
  /* چشم‌انداز ماه آینده (پیش‌بینی فصلی، میانگین اعضای گروه) */
  async function wxSeason(lat, lng){ try{
    const j = await (await fetch('https://seasonal-api.open-meteo.com/v1/seasonal?latitude=' + lat + '&longitude=' + lng + '&timezone=auto&forecast_days=46&daily=temperature_2m_max,temperature_2m_min,precipitation_sum')).json();
    const d = j && j.daily; if(!d || !d.time) return null;
    const avg = (base, i) => { const ks = Object.keys(d).filter(k => k === base || k.indexOf(base + '_member') === 0); const v = ks.map(k => d[k][i]).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
    return d.time.map((t, i) => ({t, tx: avg('temperature_2m_max', i), tn: avg('temperature_2m_min', i), pr: avg('precipitation_sum', i)})).filter(x => x.tx != null); }catch(e){ return null; } }
  async function wxOpen(tab, host){
    const m = host || fxModal('wxM', 'وضع هوای کارگاه', 'امروز، پیش‌بینی هفته و ماه، و تاریخچهٔ ثبت‌شدهٔ هوای پروژه', '<div class="fx-wait">در حال دریافت…</div>', true);
    const c = await wxGet(true), B = host || m.querySelector('.fx-bd'), L = wxLoc(); wxRecord();
    if(!c || !c.cur){ B.innerHTML = '<div class="fx-e">وضع هوا دریافت نشد. شهر یا مختصات پروژه را در «معرفی پروژه ← موقعیت» وارد کنید و دوباره امتحان کنید.</div>'; return; }
    const d = c.daily, k = WX_CODE(c.cur.weather_code), WD = ['یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه','شنبه'];
    const dn = i => { if(i === 0) return 'امروز'; if(i === 1) return 'فردا'; return WD[new Date(d.time[i] + 'T12:00:00').getDay()]; };
    const dayCard = i => { const kk = WX_CODE(d.weather_code[i]), w = wxWarn(d, i);
      return '<div class="wx-d' + (w.length ? ' warn' : '') + '"><u>' + dn(i) + '<s>' + toFa(isoFa(d.time[i]).slice(5)) + '</s></u><i>' + (WX_I[kk[1]] || '') + '</i><b>' + wxT(Math.round(d.temperature_2m_max[i])) + ' <s>' + wxT(Math.round(d.temperature_2m_min[i])) + '</s></b><small>' + esc(kk[0])
        + ((d.precipitation_probability_max || [])[i] ? ' · بارش ' + toFa(d.precipitation_probability_max[i]) + '٪' : '') + '</small>' + (w.length ? '<em>' + esc(w.join('، ')) + '</em>' : '') + '</div>'; };
    let cur = tab || 'wk';
    const paint = async () => {
      let body = '';
      if(cur === 'wk') body = '<div class="wx-days">' + d.time.slice(0, 7).map((t, i) => dayCard(i)).join('') + '</div>';
      else if(cur === 'pw'){ const H = (await wxHist()).filter(x => !x.o.tmp).slice(0, 7);
        body = H.length ? '<div class="wx-days">' + H.map(x => { const kk = WX_CODE(x.o.c);
            return '<div class="wx-d' + (x.o.tn <= 0 || x.o.pr >= 1 ? ' warn' : '') + '"><u>' + toFa(x.id.slice(5)) + '</u><i>' + (WX_I[kk[1]] || '') + '</i><b>' + wxT(Math.round(x.o.tx)) + ' <s>' + wxT(Math.round(x.o.tn)) + '</s></b><small>' + esc(kk[0]) + (x.o.pr ? ' · ' + toFa(x.o.pr) + ' mm' : '') + (x.o.w ? ' · باد ' + toFa(x.o.w) : '') + '</small></div>'; }).join('') + '</div><small class="wx-nt">هوای ثبت‌شدهٔ ۷ روز گذشته، از پایگاه دادهٔ پروژه.</small>'
          : '<div class="fx-e">هنوز روز گذشته‌ای ثبت نشده.</div>'; }
      else if(cur === 'd16') body = '<div class="wx-days sm">' + d.time.map((t, i) => dayCard(i)).join('') + '</div><small class="wx-nt">پیش‌بینی روزانه تا ۱۶ روز (بیشترین بازهٔ معتبر پیش‌بینی روزبه‌روز)؛ روزهای دورتر دقت کمتری دارند.</small>';
      else if(cur === 'mo'){ body = '<div class="fx-wait">در حال دریافت چشم‌انداز ماهانه…</div>'; }
      else if(cur === 'hist'){ body = '<div class="fx-wait">در حال خواندن تاریخچه…</div>'; }
      B.querySelector('.wx-tb').innerHTML = body;
      B.querySelectorAll('[data-wxt]').forEach(b => b.classList.toggle('on', b.dataset.wxt === cur));
      if(cur === 'mo'){ const S0 = await wxSeason(c.lat, c.lng); if(cur !== 'mo') return;
        if(!S0 || !S0.length){ B.querySelector('.wx-tb').innerHTML = '<div class="fx-e">چشم‌انداز ماهانه در دسترس نیست؛ پیش‌بینی ۱۶ روزه را ببینید.</div>'; return; }
        const W = []; for(let i = 0; i < S0.length; i += 7){ const A = S0.slice(i, i + 7); W.push({a: A[0].t, b: A[A.length - 1].t, tx: Math.max(...A.map(x => x.tx)), tn: Math.min(...A.map(x => x.tn)), pr: A.reduce((s, x) => s + (x.pr || 0), 0), fr: A.filter(x => x.tn <= 0).length}); }
        B.querySelector('.wx-tb').innerHTML = '<table class="wx-tbl"><thead><tr><th>هفته</th><th>بیشینه</th><th>کمینه</th><th>بارش تجمعی</th><th>روزهای یخبندان</th><th>اثر بر کار</th></tr></thead><tbody>'
          + W.map(w => '<tr><td>' + toFa(isoFa(w.a).slice(5)) + ' تا ' + toFa(isoFa(w.b).slice(5)) + '</td><td>' + wxT(Math.round(w.tx)) + '</td><td>' + wxT(Math.round(w.tn)) + '</td><td>' + toFa(Math.round(w.pr)) + ' mm</td><td>' + (w.fr ? '<b class="bad">' + toFa(w.fr) + '</b>' : '—') + '</td><td>'
            + esc([w.fr ? 'بتن‌ریزی با تمهیدات هوای سرد' : '', w.pr >= 15 ? 'احتمال توقف کار در فضای باز' : '', w.tx >= 38 ? 'گرمای شدید' : ''].filter(Boolean).join('، ') || 'مناسب برای کار') + '</td></tr>').join('') + '</tbody></table>'
          + '<small class="wx-nt">چشم‌انداز فصلی (میانگین مدل‌های گروهی Open-Meteo)، هفته‌به‌هفته برای برنامه‌ریزی؛ برای تصمیم روزانه از پیش‌بینی ۷ یا ۱۶ روزه استفاده کنید.</small>'; }
      if(cur === 'hist'){ const H = await wxHist(); if(cur !== 'hist') return;
        if(!H.length){ B.querySelector('.wx-tb').innerHTML = '<div class="fx-e">هنوز تاریخچه‌ای ثبت نشده؛ از امروز هر روز خودکار ثبت می‌شود.</div>'; return; }
        const months = Array.from(new Set(H.map(x => x.id.slice(0, 7))));
        const mSel = B.__wxm && months.indexOf(B.__wxm) !== -1 ? B.__wxm : months[0];
        const R = H.filter(x => x.id.slice(0, 7) === mSel), st = (f, fn) => R.length ? fn(...R.map(x => x.o[f])) : 0;
        const MN = ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'], ml = k0 => MN[+k0.slice(5, 7) - 1] + ' ' + toFa(k0.slice(0, 4));
        B.querySelector('.wx-tb').innerHTML = '<div class="wx-hh"><select data-wxm>' + months.map(x => '<option value="' + x + '"' + (x === mSel ? ' selected' : '') + '>' + ml(x) + '</option>').join('') + '</select>'
            + '<span>' + toFa(R.length) + ' روز ثبت‌شده · بیشینه ' + wxT(Math.round(st('tx', Math.max))) + ' · کمینه ' + wxT(Math.round(st('tn', Math.min))) + ' · ' + toFa(R.filter(x => x.o.pr >= 1).length) + ' روز بارانی · ' + toFa(R.filter(x => x.o.tn <= 0).length) + ' روز یخبندان</span></div>'
          + '<table class="wx-tbl"><thead><tr><th>تاریخ</th><th>وضع هوا</th><th>بیشینه</th><th>کمینه</th><th>بارش</th><th>باد</th></tr></thead><tbody>'
          + R.map(x => { const kk = WX_CODE(x.o.c); return '<tr><td>' + toFa(x.id) + (x.o.tmp ? ' <small>(امروز، موقت)</small>' : '') + '</td><td><i class="wx-ic">' + (WX_I[kk[1]] || '') + '</i>' + esc(kk[0]) + '</td><td>' + wxT(Math.round(x.o.tx)) + '</td><td' + (x.o.tn <= 0 ? ' class="bad"' : '') + '>' + wxT(Math.round(x.o.tn)) + '</td><td>' + (x.o.pr ? toFa(x.o.pr) + ' mm' : '—') + '</td><td>' + (x.o.w ? toFa(x.o.w) : '—') + '</td></tr>'; }).join('') + '</tbody></table>'
          + '<small class="wx-nt">تاریخچه از پایگاه دادهٔ پروژه خوانده می‌شود و هر روز خودکار کامل می‌شود.</small>';
        const sel = B.querySelector('[data-wxm]'); if(sel) sel.onchange = () => { B.__wxm = sel.value; paint(); }; } };
    B.innerHTML = '<div class="wx-now"><i>' + (WX_I[k[1]] || '') + '</i><div><b>' + wxT(Math.round(c.cur.temperature_2m)) + '</b><span>' + esc(k[0]) + ' · ' + esc(c.place || '') + '</span>'
        + '<small>بیشینه ' + wxT(Math.round(d.temperature_2m_max[0])) + ' · کمینه ' + wxT(Math.round(d.temperature_2m_min[0])) + ' · احساس ' + wxT(Math.round(c.cur.apparent_temperature)) + ' · رطوبت ' + toFa(Math.round(c.cur.relative_humidity_2m)) + '٪ · باد ' + toFa(Math.round(c.cur.wind_speed_10m)) + ' km/h</small></div></div>'
      + '<div class="wx-tabs"><button type="button" data-wxt="pw">۷ روز گذشته</button><button type="button" data-wxt="hist">ماه‌های گذشته</button><button type="button" data-wxt="wk">۷ روز آینده</button><button type="button" data-wxt="d16">۱۶ روز آینده</button><button type="button" data-wxt="mo">ماه آینده</button></div>'
      + '<div class="wx-tb"></div>'
      + '<div class="wx-src' + (L.lat != null ? '' : ' warn') + '">'
      +   '<span><b>' + (L.lat != null ? 'موقعیت دقیق کارگاه' : 'مرکز شهر «' + esc(L.city || 'تهران') + '»، نه خود کارگاه') + '</b>'
      +   '<small dir="ltr">' + esc(toFa((+c.lat).toFixed(4) + ', ' + (+c.lng).toFixed(4))) + (c.elev != null ? ' · ' + toFa(Math.round(c.elev)) + ' m' : '') + '</small>'
      +   '<small>' + (c.nM > 1 ? 'میانگین ' + toFa(c.nM) + ' مدل (ECMWF، ICON، GFS)' : 'مدل Open-Meteo') + ' · به‌روز ' + esc(toFa(new Date(c.at).toLocaleTimeString('fa-IR-u-nu-latn', {hour: '2-digit', minute: '2-digit'}))) + '</small></span>'
      +   '<span class="wx-sa">' + ((function(){ try{ return window.pjCanEditLoc && window.pjCanEditLoc(); }catch(e){ return false; } })() && navigator.geolocation ? '<button type="button" class="mini' + (L.lat != null ? '' : ' go') + '" data-wxgeo="1">' + (L.lat != null ? 'به‌روزرسانی با موقعیت من' : 'موقعیت فعلی من = محل کارگاه') + '</button>' : '')
      +   '<a class="mini" href="https://www.windy.com/' + (+c.lat).toFixed(4) + '/' + (+c.lng).toFixed(4) + '?' + (+c.lat).toFixed(4) + ',' + (+c.lng).toFixed(4) + ',13" target="_blank" rel="noopener">Windy</a>'
      +   '<a class="mini" href="https://www.accuweather.com/en/search-locations?query=' + (+c.lat).toFixed(4) + ',' + (+c.lng).toFixed(4) + '" target="_blank" rel="noopener">AccuWeather</a></span></div>'
      + '<div class="wx-f"><small>' + (L.lat != null ? '' : 'برای دقت بیشتر، در کارگاه دکمهٔ «موقعیت فعلی من» را بزنید یا مختصات را در «معرفی پروژه ← موقعیت» وارد کنید.') + '</small>'
      + '<button type="button" class="mini go" data-wxlog="1">ثبت تأخیر امروز</button></div>';
    B.querySelectorAll('[data-wxt]').forEach(b => b.onclick = () => { cur = b.dataset.wxt; paint(); });
    { const gb = B.querySelector('[data-wxgeo]'); if(gb) gb.onclick = () => { gb.disabled = true; gb.textContent = 'در حال یافتن موقعیت…';
        navigator.geolocation.getCurrentPosition(async pos => { const a = pos.coords;
            if(a.accuracy > 2000 && !(await askConfirm('دقت موقعیت کم است', 'دقت موقعیت گوشی حدود ' + toFa(Math.round(a.accuracy)) + ' متر است (احتمالاً GPS خاموش است). همین را ثبت کنم؟', 'ثبت'))){ gb.disabled = false; gb.textContent = 'موقعیت فعلی من = محل کارگاه'; return; }
            try{ await window.pjSetLoc(a.latitude, a.longitude); try{ localStorage.removeItem(WX_K); }catch(e){} try{ shrToast('مختصات کارگاه ثبت شد'); }catch(e){} wxOpen(tab, host); setTimeout(wxFill, 300); }
            catch(er){ gb.disabled = false; gb.textContent = 'موقعیت فعلی من = محل کارگاه'; showDialog('err', 'ثبت نشد', String(er && er.message || er)); } },
          er => { gb.disabled = false; gb.textContent = 'موقعیت فعلی من = محل کارگاه'; showDialog('warn', 'موقعیت در دسترس نیست', er && er.code === 1 ? 'اجازهٔ دسترسی به موقعیت داده نشد؛ از تنظیمات مرورگر اجازه دهید.' : 'موقعیت گوشی پیدا نشد؛ GPS را روشن کنید و دوباره امتحان کنید.'); },
          {enableHighAccuracy: true, timeout: 15000, maximumAge: 0}); }; }
    m.querySelector('[data-wxlog]').onclick = () => { if(host && host.classList.contains('rg-wx')){ RG.draft = Object.assign({date: todayShamsi(), from: todayShamsi()}, wxDraft(c)); regPaint(); const f = document.querySelector('#regM .rg-form'); if(f) f.scrollIntoView({block: 'start', behavior: 'smooth'}); return; } if(!host) m.hidden = true; regOpen('dly').then(() => { RG.draft = Object.assign({date: todayShamsi()}, wxDraft(c)); regPaint(); }); };
    paint();
  }
  window.wxOpen = wxOpen;
  /* پیش‌پرکردن فرم تأخیرات از هوای امروز */
  function wxDraft(c){ if(!c || !c.daily) return {}; const d = c.daily, code = d.weather_code[0], mx = d.temperature_2m_max[0], mn = d.temperature_2m_min[0], wd = d.wind_speed_10m_max[0];
    const wx = mn <= 0 ? 'یخبندان' : mx >= 38 ? 'گرمای شدید' : wd >= 40 ? 'باد شدید' : (code >= 71 && code <= 86 && !(code >= 80 && code <= 82)) ? 'برف' : (code >= 51 && code <= 82) || code >= 95 ? 'باران' : code <= 1 ? 'صاف' : 'ابری';
    return {wx, tmin: String(Math.round(mn)), tmax: String(Math.round(mx))}; }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-wxopen]'); if(!b) return; e.preventDefault(); e.stopPropagation(); if(window.regOpen && REGS.dly) regOpen('dly'); else wxOpen(); }, true);
  function rcnPaint(keepFocus){
    const m = document.getElementById('rcnM'); if(!m) return; const B = m.querySelector('.fx-bd'), q = (m.__q || '').toLowerCase();
    const ed = regCan('reg.rcn'), num = v => { const n = +v; return isFinite(n) && n ? toFa((Math.round(n * 100) / 100).toLocaleString('en-US')) : '—'; };
    const rows = rcnRows()
      .filter(r => !q || r.g.it.toLowerCase().indexOf(q) !== -1).sort((a, b) => (b.bad - a.bad) || ((b.w || -1e9) - (a.w || -1e9)) || a.g.it.localeCompare(b.g.it, 'fa'));
    const inp = (r, f, v, ph) => '<input class="rcn-in" inputmode="decimal" placeholder="' + esc(ph || '') + '" data-rcn="' + esc(r.k) + '§' + f + '" value="' + (v === '' || v == null ? '' : esc(toFa(v))) + '"' + (ed ? '' : ' disabled') + '>';
    const bad = rows.filter(r => r.bad).length;
    B.innerHTML = '<div class="rg-tools"><label class="la-q"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/></svg><input type="search" data-rcnq placeholder="جست‌وجوی قلم…" value="' + esc(m.__q || '') + '"></label></div>'
      + (rows.length ? '<div class="rg-sum' + (bad ? ' bad' : '') + '">' + toFa(rows.length) + ' قلم' + (bad ? ' · ' + toFa(bad) + ' قلم بیش از پرت مجاز' : ' · همه در محدودهٔ مجاز') + '</div>'
        + '<div class="rcn-w"><table class="rcn"><thead><tr><th>قلم</th><th>واحد</th><th>رسیده</th><th>موجودی</th><th>مصرف واقعی</th><th>لازم طبق متره</th><th>پرت مجاز٪</th><th>پرت</th></tr></thead><tbody>'
        + rows.map(r => '<tr class="' + (r.bad ? 'bad' : '') + '"><td><b>' + esc(r.g.it) + '</b>' + (r.g.n ? '<small>' + toFa(r.g.n) + ' محموله' + (r.g.last ? ' · آخرین ' + esc(toFa(r.g.last)) : '') + '</small>' : '') + '</td><td>' + esc(r.g.u) + '</td><td>' + num(r.g.rec) + '</td>'
          + '<td>' + inp(r, 'stk', r.c.stk, r.auto == null ? '' : toFa(r.auto)) + '</td><td>' + num(r.use) + '</td><td>' + inp(r, 'th', r.c.th) + '</td><td>' + inp(r, 'al', r.c.al == null ? '' : r.c.al) + '</td>'
          + '<td class="rcn-w0">' + (r.w == null ? '<small>متره را وارد کنید</small>' : '<b>' + (r.w > 0 ? '+' : '') + toFa(r.w.toFixed(1)) + '٪</b>') + '</td></tr>').join('') + '</tbody></table></div>'
        + '<small class="rg-h">«رسیده» جمع بارهای پذیرفته و رسیدهای مستقیم انبار است؛ «موجودی» از خود انبار می‌آید و اگر عددی بنویسید همان حساب می‌شود. پرت منفی یعنی مصرف کمتر از متره (احتمال کم‌کاری یا خطای متره).</small>'
      : '<div class="fx-e">هنوز بار پذیرفته یا رسید انباری ثبت نشده.</div>');
    if(keepFocus){ const i = B.querySelector('[data-rcnq]'); if(i){ i.focus(); const n = i.value.length; try{ i.setSelectionRange(n, n); }catch(e){} } }
  }
  /* مجوزهای فعال یک طبقه (برای نمایش در کارت طبقه و برنامهٔ سه‌هفته‌ای) */
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-regopen]'); if(!b) return; e.preventDefault(); e.stopPropagation(); regOpen(b.dataset.regopen); }, true);

  /* ---------- ۳) پیش‌بینی زمان و هزینهٔ پروژه ----------
     پیشرفت از «پیشرفت تخصص‌ها» (یا نسبت فعالیت‌های انجام‌شده)؛ روند از تاریخچهٔ پیشرفت (روزی یک ثبت) یا از تاریخ شروع؛
     هزینه: مبلغ قراردادها (یا بودجهٔ ثبت‌شده) در برابر صورت وضعیت‌ها — برآورد هزینهٔ نهایی = هزینهٔ تاکنون ÷ پیشرفت. */
  function fxProgress(){ try{ const S0 = pgSkills(); if(S0.length) return {p: S0.reduce((t, x) => t + pgSkillPct(x), 0) / S0.length, src: 'پیشرفت تخصص‌ها'}; }catch(e){}
    try{ const T0 = (tasksAll || []).filter(r => r && !r.__adm && !r.__admKind); if(T0.length) return {p: T0.filter(r => taskStatus(r).cls === 'done').length / T0.length * 100, src: 'نسبت فعالیت‌های انجام‌شده'}; }catch(e){} return {p: 0, src: ''}; }
  async function fxForecastOpen(){
    const m = fxModal('fxFcM', 'پیش‌بینی پروژه', 'زمان و هزینهٔ تکمیل از روی روند واقعی پیشرفت و صورت وضعیت‌ها', '<div class="fx-wait">در حال محاسبه…</div>', true);
    const L = await fxList(FX_FC, true); const t0 = todayShamsi(), P = fxProgress();
    /* ثبت روزانهٔ پیشرفت برای ساختن روند */
    if(P.p > 0 && !L.some(x => x.id === 'h:' + t0)) try{ await fxPut(FX_FC, 'h:' + t0, {p: Math.round(P.p * 10) / 10}); }catch(e){}
    m.addEventListener('click', fxFcClick); m.addEventListener('change', fxFcChange); fxFcPaint();
  }
  window.fxForecastOpen = fxForecastOpen;
  function fxFcCalc(){
    const L = fxC.get(FX_FC) || [], cfg = (L.find(x => x.id === 'cfg') || {}).o || {}, t0 = todayShamsi(), P = fxProgress();
    const H = L.filter(x => x.id.indexOf('h:') === 0).map(x => ({d: x.id.slice(2), p: +x.o.p || 0})).sort((a, b) => String(a.d).localeCompare(String(b.d)));
    let rate = null, rsrc = '';
    const old = H.filter(h => faDiff(h.d, t0) >= 14); const base = old.length ? old[old.length - 1] : null;
    if(base && P.p > base.p){ rate = (P.p - base.p) / faDiff(base.d, t0); rsrc = 'روند ' + toFa(faDiff(base.d, t0)) + ' روز اخیر'; }
    else if(cfg.s && P.p > 0){ const el = faDiff(cfg.s, t0); if(el > 0){ rate = P.p / el; rsrc = 'میانگین از شروع پروژه'; } }
    const left = rate ? Math.ceil((100 - P.p) / rate) : null, fin = left != null ? normDate(faAddDays(toFa(t0), left)) : '';
    const late = fin && cfg.e ? faDiff(cfg.e, fin) : null;
    let ct = 0, st = 0, paid = 0; try{ (adminAll || []).forEach(a => { if(!a || !a.row) return; if(a.kind === 'contract' && !admCancelled(a.row)) ct += moneyNum(pick(a.row,AD.cAmount)); });
      stLive((adminAll || []).filter(a => a && a.kind === 'statement' && a.row).map(a => a.row)).forEach(r => { st += moneyNum(pick(r,AD.sAmount)); paid += paidOf(r); }); }catch(e){}
    const bac = +cfg.b || ct, eac = P.p > 1 ? st / (P.p / 100) : null;
    return {cfg, P, H, rate, rsrc, left, fin, late, ct, st, paid, bac, eac, var: eac != null && bac ? eac - bac : null};
  }
  function fxFcPaint(){
    const m = document.getElementById('fxFcM'); if(!m) return; const C = fxFcCalc(), B = m.querySelector('.fx-bd'); const ed = (function(){ try{ return can('fc.edit'); }catch(e){ return false; } })();
    const K = (v, l, cls, sub) => '<div class="fxf-k ' + (cls || '') + '"><b>' + v + '</b><span>' + l + '</span>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>';
    const pts = C.H.slice(-40), W = 560, Hh = 120, mx = 100;
    const spark = pts.length > 1 ? '<svg viewBox="0 0 ' + W + ' ' + Hh + '" class="fxf-sp" preserveAspectRatio="none"><polyline fill="none" stroke="var(--sky)" stroke-width="2.5" points="' + pts.map((h, i) => (i / (pts.length - 1) * W).toFixed(1) + ',' + (Hh - h.p / mx * Hh).toFixed(1)).join(' ') + '"/></svg>' : '<div class="fx-empty sm"><small>روند پیشرفت از امروز ثبت می‌شود؛ هر بار باز کردن این صفحه (روزی یک بار) یک نقطه اضافه می‌کند. با ثبت «تاریخ شروع» همین الان هم برآورد داریم.</small></div>';
    B.innerHTML = '<div class="fxf-ks">'
      + K(toFa(Math.round(C.P.p)) + '٪', 'پیشرفت فعلی', '', esc(C.P.src))
      + K(C.fin ? esc(toFa(C.fin)) : '—', 'تاریخ تکمیل پیش‌بینی‌شده', C.late != null ? (C.late > 0 ? 'bad' : 'ok') : '', C.left != null ? toFa(C.left) + ' روز دیگر · ' + esc(C.rsrc) : 'تاریخ شروع را ثبت کنید')
      + (C.late != null ? K((C.late > 0 ? toFa(C.late) + ' روز تأخیر' : toFa(-C.late) + ' روز جلوتر'), 'نسبت به پایان برنامه', C.late > 0 ? 'bad' : 'ok', 'پایان برنامه ' + esc(toFa(C.cfg.e))) : '')
      + K(C.bac ? esc(arToman(C.bac)) : '—', C.cfg.b ? 'بودجهٔ مصوب' : 'جمع مبلغ قراردادها', '', 'تومان')
      + K(C.eac != null ? esc(arToman(C.eac)) : '—', 'برآورد هزینهٔ نهایی', C.var != null ? (C.var > 0 ? 'bad' : 'ok') : '', C.var != null ? (C.var > 0 ? 'بیش از بودجه ' : 'کمتر از بودجه ') + esc(arToman(Math.abs(C.var))) : 'صورت وضعیت‌ها ÷ پیشرفت')
      + K(esc(arToman(C.st)), 'جمع صورت وضعیت‌ها', '', 'پرداخت‌شده ' + esc(arToman(C.paid))) + '</div>'
      + '<h3 class="fxf-h">روند پیشرفت</h3>' + spark
      + (ed ? '<h3 class="fxf-h">تنظیم پایه</h3><div class="fxf-cfg"><label><span>تاریخ شروع پروژه</span><input type="text" class="date-in" data-fxfc="s" value="' + esc(C.cfg.s ? toFa(C.cfg.s) : '') + '" placeholder="۱۴۰۴/۰۱/۱۵"></label><label><span>پایان برنامه‌ریزی‌شده</span><input type="text" class="date-in" data-fxfc="e" value="' + esc(C.cfg.e ? toFa(C.cfg.e) : '') + '"></label><label><span>بودجهٔ مصوب (تومان، اختیاری)</span><input type="text" inputmode="decimal" data-fxfc="b" value="' + esc(C.cfg.b ? toFa(C.cfg.b) : '') + '" placeholder="خالی = جمع قراردادها"></label></div>' : '')
      + '<small class="fxf-note">روش: سرعت پیشرفت (درصد در روز) از تاریخچهٔ ثبت‌شدهٔ همین صفحه یا از تاریخ شروع؛ هزینهٔ نهایی = جمع صورت وضعیت‌ها تقسیم بر درصد پیشرفت (روش ارزش کسب‌شده، ساده).</small>';
  }
  function fxFcClick(){}
  async function fxFcChange(e){ const i = e.target; if(!i.matches('[data-fxfc]')) return; const L = fxC.get(FX_FC) || [], cfg = Object.assign({}, (L.find(x => x.id === 'cfg') || {}).o || {});
    const k = i.dataset.fxfc; if(k === 'b'){ const n = moneyNum(toEn(i.value).replace(/[,٬\s]/g, '')); if(n) cfg.b = n; else delete cfg.b; } else { const d = normDate(i.value); if(d) cfg[k] = d; else delete cfg[k]; }
    try{ await fxPut(FX_FC, 'cfg', cfg); fxFcPaint(); }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); } }

  /* ---------- ۴) امتیاز عملکرد پیمانکاران (۳۰ روز اخیر) ----------
     حضور ۴۰ امتیاز (روزهای حضور از روزهای کاری کارگاه) · به‌موقع بودن ۳۰ (فعالیت‌های عقب از موعد) ·
     موانع ۱۵ (موانع باز به نام او) · حجم کار ۱۵ (نفر-روز نسبت به بیشترین). */
  let kpiC = {n: 1, L: []};
  async function kpiLoad(){
    let R = {dates: [], rows: []}; try{ R = await fetchRange(todayShamsi(), 'month'); }catch(e){}
    const days = new Set(), M = new Map(), g = c => { if(!M.has(c)) M.set(c, {c, d: new Set(), md: 0, late: 0, open: 0, blk: 0}); return M.get(c); };
    (R.rows || []).forEach(r => { const c = String(pick(r,F.contractor) || '').trim(); if(!c || isAmani(c)) return; const d = normDate(pick(r,F.date) || ''); if(!d) return; days.add(d); const o = g(c); o.d.add(d); o.md += (num(pick(r,F.ostad)) || 0) + (num(pick(r,F.shagerd)) || 0); });
    const now = new Date(); now.setHours(0,0,0,0);
    try{ (tasksAll || []).filter(r => r && !r.__adm && !r.__admKind).forEach(r => { const c = String(pick(r,T.side) || '').trim(); if(!c || !M.has(c)) return; if(taskStatus(r).cls === 'done') return; const o = M.get(c); o.open++; const d = taskDue(r); if(d && d < now) o.late++; }); }catch(e){}
    try{ if(typeof tbCache !== 'undefined' && tbCache && tbCache.items) tbCache.items.forEach(list => list.forEach(it => { if(!it.open || !it.ctr) return; const c = Array.from(M.keys()).find(k => sameEntity(k, it.ctr)); if(c) M.get(c).blk++; })); }catch(e){}
    const N = Math.max(1, days.size), mxMd = Math.max(1, ...Array.from(M.values()).map(o => o.md));
    await Promise.all([qcLoad(), hseLoad(), fxList(REGS.vnd.kind).catch(() => [])].map(p => Promise.resolve(p).catch(() => null)));
    kpiC = {n: N, L: Array.from(M.values()).map(o => { const att = o.d.size / N, ont = o.open ? 1 - o.late / o.open : 1, blk = Math.max(0, 1 - o.blk / 4), vol = o.md / mxMd;
      const sc = Math.round(att * 40 + ont * 30 + blk * 15 + vol * 15); return Object.assign(o, {att, ont, sc}); }).sort((a, b) => b.sc - a.sc)}; return kpiC;
  }
  /* نمرهٔ پیشنهادی فرم «ارزیابی پیمانکاران» از بازرسی‌ها، NCR، موعد فعالیت‌ها، حضور و HSE ۳۰ روز اخیر */
  function kpiHint(name){
    const k = kpiC.L.find(o => qcSame(o.c, name)), rec = d => { const n = d ? daysSince(d) : null; return n != null && n <= 30; }, I = qc.irs.filter(r => r.insp && r.st !== QC_ST.cancel && qcSame(r.ctr, name) && rec(r.insp.d)), H = hseState.list.filter(r => qcSame(r.ctr, name) && rec(r.date));
    return scoreHint({insp: I.length, pass: I.filter(r => r.st === QC_ST.ok).length + I.filter(r => r.st === QC_ST.cond).length * .5, ncr: qc.ncrs.filter(n => n.st !== 'بسته' && qcSame(n.ctr, name)).length, att: k ? k.att : null, ont: k && k.open ? k.ont : null, hse: hseState.t && (k || H.length) ? H.length : null, sev: H.filter(r => r.sev === 'high').length});
  }
  async function fxScoresOpen(){
    const m = fxModal('fxScM', 'KPI پیمانکاران', '۳۰ روز اخیر · حضور، به‌موقع بودن، موانع و حجم کار', '<div class="fx-wait">در حال محاسبه…</div>', true);
    const {n: N, L} = await kpiLoad(), ev = c => { const A = rgL('vnd').filter(o => qcSame(o.item, c)); return A.length ? toFa((A.reduce((t, o) => t + regAvg(o), 0) / A.length).toFixed(1)) + ' از ۵' : '—'; };
    const B = m.querySelector('.fx-bd'); if(!B) return;
    const tone = v => v >= 75 ? 'ok' : v >= 55 ? 'warn' : 'bad';
    B.innerHTML = L.length ? '<table class="fxc-t"><thead><tr><th>#</th><th>پیمانکار</th><th>KPI</th><th>حضور</th><th>به‌موقع</th><th>موانع باز</th><th>نفر-روز</th><th>ارزیابی</th></tr></thead><tbody>'
        + L.map((o, i) => '<tr><td>' + toFa(i + 1) + '</td><td><button type="button" class="fxc-n" data-ktctr="' + esc(o.c) + '">' + esc(o.c) + '</button></td><td><span class="fxc-s ' + tone(o.sc) + '"><i style="width:' + o.sc + '%"></i><b>' + toFa(o.sc) + '</b></span></td><td>' + toFa(o.d.size) + '/' + toFa(N) + ' روز</td><td>' + (o.open ? toFa(o.open - o.late) + '/' + toFa(o.open) : '—') + '</td><td>' + (o.blk ? '<em class="bad">' + toFa(o.blk) + '</em>' : '۰') + '</td><td>' + toFa(o.md) + '</td><td>' + ev(o.c) + '</td></tr>').join('')
        + '</tbody></table><small class="fxf-note">KPI از ۱۰۰: حضور ۴۰ (روزهای حضور از ' + toFa(N) + ' روز کاری کارگاه) · به‌موقع ۳۰ (فعالیت‌های باز سر موعد) · موانع ۱۵ (هر مانع باز به نام او کم می‌کند) · حجم کار ۱۵ (نفر-روز نسبت به پرکارترین). روی نام بزنید تا پروندهٔ پیمانکار باز شود.</small>'
      : '<div class="fx-empty"><b>در ۳۰ روز اخیر گزارشی از پیمانکاران نیست</b></div>';
    B.addEventListener('click', e => { const n = e.target.closest('[data-ktctr]'); if(n){ m.remove(); openContractorProfile(n.dataset.ktctr); } });
  }
  window.fxScoresOpen = fxScoresOpen;
  /* ---------- ۵) بتن‌ریزی و آزمایش نمونه (۷ و ۲۸ روزه) ----------
     هر بتن‌ریزی: تاریخ، طبقه/محل، عضو، رده (C25…)، حجم، تعداد نمونه؛ نتیجهٔ ۷ و ۲۸ روزه (مگاپاسکال)؛
     پذیرش: ۲۸ روزه ≥ fck (رده)، ۷ روزه ≥ ۶۵٪ fck (هشدار). */
  const FX_CON = 'بتن‌ریزی', FX_GR = ['C20','C25','C30','C35','C40','C45','C50'];
  const fckOf = g => +(String(g || '').match(/\d+/) || [0])[0] || 0;
  function fxConState(o){ const t0 = todayShamsi(), age = o.d ? faDiff(o.d, t0) : null, f = fckOf(o.g); const r7 = +o.r7 || 0, r28 = +o.r28 || 0;
    const due = []; if(!r7 && !r28 && age != null && age >= 5 && age < 25) due.push({k: 7, late: age - 7}); if(!r28 && age != null && age >= 25) due.push({k: 28, late: age - 28});
    const fail = r28 && f && r28 < f, warn = !r28 && r7 && f && r7 < 0.65 * f;
    return {age, due, fail, warn, ok: r28 && f && r28 >= f}; }
  async function fxConOpen(){
    const m = fxModal('fxConM', 'بتن‌ریزی و آزمایش نمونه', 'هر بتن‌ریزی را ثبت کنید؛ موعد آزمایش ۷ و ۲۸ روزه خودکار یادآوری می‌شود و نتیجه با ردهٔ بتن سنجیده می‌شود', '<div class="fx-wait">در حال خواندن…</div>', true);
    await fxList(FX_CON); fxConPaint(); m.addEventListener('click', fxConClick); m.addEventListener('change', fxConChange);
  }
  window.fxConOpen = fxConOpen;
  function fxConPaint(){
    const m = document.getElementById('fxConM'); if(!m) return; const B = m.querySelector('.fx-bd');
    const L = (fxC.get(FX_CON) || []).slice().sort((a, b) => String(b.o.d).localeCompare(String(a.o.d)));
    const F = spFloors(); const vol = L.reduce((t, x) => t + (+x.o.v || 0), 0), nf = L.filter(x => fxConState(x.o).fail).length, nd = L.reduce((t, x) => t + fxConState(x.o).due.length, 0);
    B.innerHTML = '<div class="fxf-ks">' + [[toFa(L.length), 'بتن‌ریزی ثبت‌شده', ''], [toFa(Math.round(vol)) + ' m³', 'حجم کل', ''], [toFa(nd), 'آزمایش در موعد/عقب', nd ? 'warn' : ''], [toFa(nf), 'زیر رده', nf ? 'bad' : 'ok']].map(([v, l, c]) => '<div class="fxf-k ' + c + '"><b>' + v + '</b><span>' + l + '</span></div>').join('') + '</div>'
      + '<div class="fxk-new"><input type="text" class="date-in" data-fxk="d" value="' + esc(todayShamsi()) + '"><select data-fxk="f" data-nons="1"><option value="">طبقه</option>' + F.map(f => '<option value="' + esc(f.key) + '">' + esc(f.label) + '</option>').join('') + '</select>'
      + '<input type="text" data-fxk="el" placeholder="عضو (سقف، ستون، دیوار برشی…)"><input type="text" data-fxk="loc" placeholder="محل / محور"><select data-fxk="g" data-nons="1">' + FX_GR.map(g => '<option' + (g === 'C30' ? ' selected' : '') + '>' + g + '</option>').join('') + '</select>'
      + '<input type="text" inputmode="decimal" data-fxk="v" placeholder="حجم m³"><input type="text" inputmode="numeric" data-fxk="n" placeholder="تعداد نمونه"><input type="text" data-fxk="sup" list="contractorList" placeholder="تأمین‌کننده"><button type="button" class="xlh-b pri" data-fxkadd="1">ثبت بتن‌ریزی</button></div>'
      + (L.length ? '<div class="fxk-tw"><table class="fxc-t fxk-t"><thead><tr><th>تاریخ</th><th>طبقه / عضو</th><th>رده</th><th>حجم</th><th>۷ روزه</th><th>۲۸ روزه</th><th>وضعیت</th><th></th></tr></thead><tbody>'
        + L.map(x => { const o = x.o, S = fxConState(o), fl = (F.find(f => f.key === o.f) || {}).label || o.f || '';
            const st = S.fail ? '<em class="fxk-b bad">زیر رده</em>' : S.ok ? '<em class="fxk-b ok">قبول</em>' : S.warn ? '<em class="fxk-b warn">۷ روزه ضعیف</em>' : S.due.length ? '<em class="fxk-b warn">موعد ' + S.due.map(d => toFa(d.k)).join(' و ') + ' روزه</em>' : '<em class="fxk-b">' + (S.age != null ? toFa(S.age) + ' روز' : '') + '</em>';
            return '<tr><td>' + esc(toFa(o.d || '')) + '</td><td><b>' + esc(o.el || '—') + '</b><small>' + esc([fl, o.loc, o.sup].filter(Boolean).join(' · ')) + '</small></td><td>' + esc(o.g || '') + '</td><td>' + (o.v ? toFa(o.v) : '—') + '</td>'
              + '<td><input type="text" inputmode="decimal" class="spa-in" data-fxkr="' + esc(x.id) + '|r7" value="' + esc(o.r7 ? toFa(o.r7) : '') + '" placeholder="MPa"></td><td><input type="text" inputmode="decimal" class="spa-in" data-fxkr="' + esc(x.id) + '|r28" value="' + esc(o.r28 ? toFa(o.r28) : '') + '" placeholder="MPa"></td>'
              + '<td>' + st + '</td><td><button type="button" class="arb-x" data-fxkdel="' + esc(x.id) + '" aria-label="حذف"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></td></tr>'; }).join('') + '</tbody></table></div>'
        : '<div class="fx-empty"><b>هنوز بتن‌ریزی ثبت نشده</b><small>بعد از ثبت، موعد آزمایش ۷ و ۲۸ روزه خودکار در خانه یادآوری می‌شود.</small></div>')
      + '<small class="fxf-note">پذیرش: مقاومت ۲۸ روزه دست‌کم برابر ردهٔ بتن (مثلاً C30 ← ۳۰ مگاپاسکال)؛ ۷ روزه کمتر از ۶۵٪ رده یعنی هشدار.</small>';
  }
  async function fxConClick(e){ const t = e.target, m = document.getElementById('fxConM'); if(!m) return;
    if(t.closest('[data-fxkadd]')){ const v = k => String((m.querySelector('[data-fxk="' + k + '"]') || {}).value || '').trim(); const d = normDate(v('d'));
      if(!d || !v('el')){ showDialog('warn', 'بتن‌ریزی', 'تاریخ و عضو را بنویسید.'); return; }
      const o = {d, f: v('f'), el: v('el').slice(0, 60), loc: v('loc').slice(0, 60), g: v('g'), v: parseFloat(toEn(v('v')).replace(/[^\d.]/g, '')) || 0, n: parseInt(toEn(v('n')), 10) || 0, sup: v('sup').slice(0, 60), by: fxMe()};
      try{ await fxPut(FX_CON, fxId(), o); fxConPaint(); try{ homeSoon(); }catch(er){} }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); } return; }
    const dl = t.closest('[data-fxkdel]'); if(dl){ if(!(await askConfirm('حذف بتن‌ریزی', 'این ردیف حذف شود؟', 'حذف'))) return; try{ await fxPut(FX_CON, dl.dataset.fxkdel, null); fxConPaint(); }catch(er){ showDialog('err', 'حذف نشد', friendlyErr(er)); } } }
  async function fxConChange(e){ const i = e.target; if(!i.matches('[data-fxkr]')) return; const [id, k] = i.dataset.fxkr.split('|'); const x = (fxC.get(FX_CON) || []).find(y => y.id === id); if(!x) return;
    const n = parseFloat(toEn(i.value).replace(/[^\d.]/g, '')) || 0; const o = Object.assign({}, x.o); if(n) o[k] = n; else delete o[k];
    try{ await fxPut(FX_CON, id, o); fxConPaint(); try{ homeSoon(); }catch(er){} }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); } }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-fxgo]'); if(!b) return; e.preventDefault(); e.stopPropagation();
    const k = b.dataset.fxgo; if(k === 'fc') fxForecastOpen(); else if(k === 'sc') fxScoresOpen(); else if(k === 'con') fxConOpen(); else if(k.indexOf('pin:') === 0) fxPinsOpen(k.slice(4)); else if(k.indexOf('snag:') === 0) fxSnagOpen(k.slice(5)); }, true);
  function spwRepaint(){
    const b = document.querySelector('#flrModal .flr-body'); if(!b || !b.querySelector('.spf')) return;
    const st = b.scrollTop; b.innerHTML = spwHtml(flrS.k, flrS.loc || ''); b.scrollTop = st;
  }
  window.spwRepaint = spwRepaint;
  document.addEventListener('click', e => {
    const t = e.target; if(!t.closest || !t.closest('#flrModal .spf')) return;
    if(t.closest('[data-umgo]')){ const m = document.getElementById('flrModal'); if(m) m.hidden = true; return; }
    const lc = t.closest('[data-spfloc]');
    if(lc && !t.closest('[data-spfar]')){ e.preventDefault(); e.stopPropagation(); flrS.loc = lc.dataset.spfloc; spw.ed = ''; spw.ar = ''; spwRepaint(); const b = document.querySelector('#flrModal .flr-body'); if(b) b.scrollTop = 0; return; }
    const ar = t.closest('[data-spfar]');
    if(ar && ar.dataset.spfar){ e.preventDefault(); e.stopPropagation(); spw.ar = spw.ar === ar.dataset.spfar ? '' : ar.dataset.spfar; spwRepaint(); const i = document.querySelector('#flrModal .spf-af [data-ppa]'); if(i) i.focus(); return; }
    if(t.closest('[data-spfax]')){ e.preventDefault(); spw.ar = ''; spwRepaint(); return; }
    const as = t.closest('[data-spfasave]');
    if(as){
      e.preventDefault(); e.stopPropagation();
      const f = as.closest('.spf-af'), k = f.dataset.spfak, a0 = spwN(f.querySelector('[data-ppa]').value);
      const o = {a: a0 ? Math.round(a0 * 100) / 100 : 0, u: f.querySelector('[data-ppu]').value.trim(), n: f.querySelector('[data-ppn]').value.trim()};
      as.disabled = true; as.textContent = '…';
      (async () => { try{ await spPPSave(k, o); spw.ar = ''; spwRepaint(); }catch(err){ as.disabled = false; as.textContent = 'ثبت'; showDialog('err', 'ثبت نشد', friendlyErr(err)); } })();
      return;
    }
    const pk = t.closest('[data-spfpk]');
    if(pk){ e.preventDefault(); e.stopPropagation(); spw.ed = spw.ed === pk.dataset.spfpk ? '' : pk.dataset.spfpk; spwRepaint(); return; }
    if(t.closest('[data-spfnew]')){ e.preventDefault(); e.stopPropagation(); spw.ed = spw.ed === '+' ? '' : '+'; spwRepaint(); const i = document.querySelector('#flrModal .spf-f [data-spff="s"]'); if(i) i.focus(); return; }
    if(t.closest('[data-spfcan]')){ e.preventDefault(); spw.ed = ''; spwRepaint(); return; }
    const del = t.closest('[data-spfdel]');
    if(del){
      e.preventDefault(); e.stopPropagation();
      const s = del.closest('.spf-f').dataset.spfs;
      (async () => { if(!(await askConfirm('پاک کردن جزئیات', 'پیمانکار، مقدار، برنامه و پیوندهای «' + s + '» در این فضا پاک می‌شود؛ درصد پیشرفت می‌ماند.', 'پاک کن'))) return;
        try{ await spwSave(s, flrS.k, flrS.loc || '', {}); spw.ed = ''; spwRepaint(); }catch(err){ showDialog('err', 'انجام نشد', friendlyErr(err)); } })();
      return;
    }
    const sv = t.closest('[data-spfsave]');
    if(sv){
      e.preventDefault(); e.stopPropagation();
      const f = sv.closest('.spf-f'), g = k => { const i = f.querySelector('[data-spff="' + k + '"]'); return i ? i.value.trim() : ''; };
      const fk = flrS.k, loc = flrS.loc || '';
      let s = f.dataset.spfs || skCanon(g('s'));
      if(!s){ showDialog('err', 'نام کار لازم است', 'تخصص یا نام کار را بنویسید، مثلاً «گچ‌کاری».'); return; }
      const pt = g('p'), p = pt === '' ? null : Math.max(0, Math.min(100, Math.round(spwN(pt))));
      const b = g('b') ? normDate(g('b')) : '', en = g('e') ? normDate(g('e')) : '';
      if((g('b') && !b) || (g('e') && !en)){ showDialog('err', 'تاریخ درست نیست', 'تاریخ را به شکل ۱۴۰۵/۰۸/۰۱ بنویسید.'); return; }
      if(b && en && faToDate(en) <= faToDate(b)){ showDialog('err', 'برنامه درست نیست', 'پایان برنامه باید بعد از شروع باشد.'); return; }
      const q = spwN(g('q'));
      const o = {c: g('c'), q: q ? Math.round(q * 100) / 100 : 0, u: g('u'), b: b || '', e: en || '', n: g('n'), r: umBoxRead(f.querySelector('.um-box')).map(r => ({k: r.k, id: r.id, t: r.t}))};
      sv.disabled = true; sv.textContent = '…';
      (async () => {
        try{
          const cur = loc ? pgVal(s, fk, loc) : pgVal(s, fk, '');
          if(p != null && p !== cur) await pgSave(s, fk, loc, p);
          await spwSave(s, fk, loc, o);
          spw.ed = s + '¦' + loc; spwRepaint();
          try{ pgRe(); }catch(err){}
        }catch(err){ sv.disabled = false; sv.textContent = 'ثبت'; showDialog('err', 'ثبت نشد', friendlyErr(err)); }
      })();
      return;
    }
  }, true);

  /* نمای ساختمان در «اطلاعات پروژه»: هر واحد یک خانه به رنگ وضعیت فروش، قابل زدن */
  function spBuildingHtml(){
    const F = spFloors(); if(!F.length) return '';
    const c = {free: 0, res: 0, pre: 0, sold: 0}; let aS = 0, aT = 0;
    const T = new Map();
    F.forEach(f => (f.units || []).forEach(u => { const o = sp.units.get(u) || {}; const s = o.st || 'free'; c[s]++; const a = +o.area || 0; aT += a; if(s === 'sold' || s === 'pre') aS += a;
      const ty = o.tp || o.ty || 'بدون تیپ'; const t = T.get(ty) || {n:0, s:0, a:0}; t.n++; if(s === 'sold' || s === 'pre') t.s++; t.a += a; T.set(ty, t); }));
    const n = c.free + c.res + c.pre + c.sold, soldP = n ? Math.round((c.sold + c.pre) / n * 100) : 0;
    /* دونات فروش */
    let off = 0; const R = 15.9155;
    const ring = n ? SP_ST.slice().reverse().filter(([k]) => c[k]).map(([k]) => { const v = c[k] / n * 100; const h = '<circle class="ubd-' + k + '" r="' + R + '" cx="18" cy="18" stroke-dasharray="' + v.toFixed(2) + ' ' + (100 - v).toFixed(2) + '" stroke-dashoffset="' + (25 - off).toFixed(2) + '"></circle>'; off += v; return h; }).join('') : '';
    const zoneChips = k => { const Z = spZonesOf(k); if(!Z.length) return '<span class="ub-z0">—</span>'; const sh = Z.slice(0, 4); return sh.map(z => '<i>' + esc(z) + '</i>').join('') + (Z.length > sh.length ? '<i class="more" title="' + esc(Z.slice(4).join('، ')) + '">+' + toFa(Z.length - sh.length) + '</i>' : ''); };
    const floorRow = f => {
      const us = f.units || [];
      const sd = us.filter(u => { const s = (sp.units.get(u) || {}).st; return s === 'sold' || s === 'pre'; }).length;
      return '<div class="ub-f k-' + (f.kind || 'fl') + (us.length ? ' has-u' : '') + '"><span class="ub-lb" title="' + esc(f.label) + '">' + esc(f.label) + '</span><span class="ub-us">'
        + (us.length ? us.map(u => { const o = sp.units.get(u) || {}; const ty = o.tp || o.ty || '';
            return '<button type="button" class="ub-u st-' + (o.st || 'free') + '" data-ucdu="' + esc(u) + '" title="' + esc(spUnitLb(u) + ' · ' + spStOf(o.st)[1] + (ty ? ' · ' + ty : '') + (o.own ? ' · ' + o.own : '')) + '"><b>' + toFa(u) + '</b>' + (ty ? '<small>' + esc(ty) + '</small>' : '') + (o.own ? '<em aria-hidden="true"></em>' : '') + '</button>'; }).join('')
          : '<span class="ub-w" title="' + esc(spZonesOf(f.key).join('، ')) + '">' + zoneChips(f.key) + '</span>')
        + '</span><span class="ub-fs">' + (us.length ? '<b>' + toFa(sd) + '</b>/' + toFa(us.length) : '') + '</span></div>';
    };
    const aside = n ? '<aside class="ub-side">'
        + '<div class="ubd"><svg viewBox="0 0 36 36" aria-hidden="true"><circle class="ubd-bg" r="' + R + '" cx="18" cy="18"></circle>' + ring + '</svg><span><b>' + toFa(soldP) + '٪</b><small>فروش و پیش‌فروش</small></span></div>'
        + '<div class="ub-leg">' + SP_ST.slice().reverse().map(([k, t]) => '<span class="st-' + k + '"><i></i>' + t + '<b>' + toFa(c[k]) + '</b></span>').join('') + '</div>'
        + (aT ? '<div class="ub-ar"><span>متراژ فروخته</span><b>' + toFa(Math.round(aS).toLocaleString('en-US')) + '<small> از ' + toFa(Math.round(aT).toLocaleString('en-US')) + ' m²</small></b></div>' : '')
        + (T.size > 1 || !T.has('بدون تیپ') ? '<div class="ub-ty"><u>تیپ‌ها</u>' + Array.from(T.entries()).sort((a, b) => b[1].n - a[1].n).map(([t, o]) => '<span><b>' + esc(t) + '</b><em><i style="width:' + Math.round(o.s / o.n * 100) + '%"></i></em><small>' + toFa(o.s) + '/' + toFa(o.n) + '</small></span>').join('') + '</div>' : '')
      + '</aside>' : '';
    return '<section class="pi-sec pi-bld"><h3>نمای ساختمان<em>' + toFa(F.length) + ' طبقه · ' + toFa(n) + ' واحد</em></h3>'
      + '<div class="ub-wrap">' + aside + '<div class="ub"><div class="ub-roof"></div>' + F.map(floorRow).join('') + '<div class="ub-gnd"></div></div></div>'
      + '<p class="sp-hint">روی هر واحد بزنید تا کارتش با وضعیت فروش، مالک، پیشرفت کارها و متره باز شود.</p></section>';
  }
  window.spBuildingHtml = spBuildingHtml;
