  /* ====== اسناد مثل میز کار ======
     صفحهٔ اول فهرست باریک دسته‌هاست (تعداد، باز، هشدار، آخرین شماره و «+»)؛
     با انتخاب یک دسته فقط همان دسته می‌آید، با نوار «‹ اسناد» بالایش.
     زدن دوبارهٔ زبانهٔ اسناد به فهرست برمی‌گردد؛ رفتن به یک سند از هر جا
     مستقیم همان دسته را باز می‌کند. */
  var admHome = {on: true, tap: false};
  function admHomeSet(on){
    if(!admHome) return;
    if(document.documentElement.classList.contains('lay-tiles')) on = false;
    admHome.on = !!on;
    const box = document.getElementById('adminView'), pn = document.getElementById('panelAdmin');
    if(box) box.classList.toggle('adm-home', admHome.on);
    if(pn) pn.classList.toggle('adm-home', admHome.on);
    admBarPaint();
    if(admHome.on){ const c = document.getElementById('admCats'); if(c){ c.classList.remove('wp-in'); void c.offsetWidth; c.classList.add('wp-in'); } admHeroPaint(); }
  }
  /* همان نوار بالای میز کار، بالای فهرست دسته‌های اسناد (گوشی و حالت فهرست) */
  function admHeroPaint(){
    const box = document.getElementById('adminView'), cats = document.getElementById('admCats'); if(!box || !cats || !window.pageHeroHtml) return;
    const CH = {}; cats.querySelectorAll(':scope > .acat[data-admcat]').forEach(c => { const k = c.dataset.admcat; if(k === 'all') return; const b = c.querySelector('.acat-tx b'), ic = c.querySelector('.acat-ic'); CH[k] = {ic: ic ? ic.innerHTML : '', t: b ? b.textContent.trim() : k}; });
    const top = window.pageHeroTop('a:', new Set(Object.keys(CH)), ['statement', 'contract', 'letter', 'minute', 'design'], 5);
    const h = window.pageHeroHtml({key: 'docs', section: 'اسناد و دفتر فنی', tips: (window.PG_TIPS || {}).docs, chips: top.map(k => ({attr: 'data-admherocat="' + k + '"', ic: CH[k].ic, t: CH[k].t}))});
    let el = box.querySelector(':scope > .adm-hero'); if(!el){ el = document.createElement('div'); el.className = 'adm-hero'; box.insertBefore(el, cats); }
    if(el.__h !== h){ el.innerHTML = h; el.__h = h; }
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-admherocat]'); if(!b) return; e.preventDefault(); e.stopPropagation();
    try{ window.sbUse && window.sbUse('a:' + b.dataset.admherocat); }catch(er){} const c = document.querySelector('#admCats > .acat[data-admcat="' + CSS.escape(b.dataset.admherocat) + '"]'); if(c) c.click(); }, true);
  window.admHomeSet = admHomeSet;
  try{ new MutationObserver(() => { const c = document.getElementById('admCats'); if(c && !c.__pinDone){ c.__pinDone = 1; admPinApply(); } }).observe(document.getElementById('adminView') || document.body, {childList:true}); }catch(e){}
  function admBarPaint(){
    const box = document.getElementById('adminView'); if(!box) return;
    let bar = document.getElementById('admBar');
    const cats = document.getElementById('admCats');
    if(!bar && cats){ bar = document.createElement('div'); bar.id = 'admBar'; bar.className = 'ws-bar adm-bar'; cats.parentNode.insertBefore(bar, cats.nextSibling); }
    /* جای جست‌وجو و فیلتر: زیر ردیف بخش‌ها (و نوار «‹ اسناد»)، درست بالای محتوا */
    if(bar && bar.parentNode){ const sb = document.getElementById('admSearch'), blk = sb && sb.closest('#panelAdmin > .block, #adminView > .adm-srch');
      if(blk && blk.previousElementSibling !== bar){ blk.classList.add('adm-srch'); bar.parentNode.insertBefore(blk, bar.nextSibling); } }
    if(!bar || !admHome) return;
    bar.hidden = admHome.on;
    if(admHome.on) return;
    const k = admCat;
    const c = cats && cats.querySelector('[data-admcat="' + k + '"]');
    const ic = c ? (c.querySelector('.acat-ic') || {}).innerHTML || '' : '';
    const t = c ? ((c.querySelector('.acat-tx b') || {}).textContent || '') : '';
    const AC = window.__admCol || (window.__admCol = {});
    if(c && AC[k] == null){ try{ AC[k] = getComputedStyle(c).getPropertyValue('--c').trim(); }catch(e){ AC[k] = ''; } }
    const col = AC[k] || '';
    const add = ADM_ORDER.indexOf(k) !== -1 && c && c.querySelector('[data-admquick]');
    bar.innerHTML = '<button type="button" class="ws-back" data-adm-back="1" aria-label="بازگشت به اسناد" title="اسناد"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg><span>اسناد</span></button>'
      + '<span class="ws-bt" style="--c:' + (col || 'var(--sky)') + '"><i>' + ic + '</i><b>' + esc(t) + '</b></span>'
      + (add ? '<button type="button" class="ws-badd" data-admquick="' + k + '" style="--c:' + (col || 'var(--sky)') + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 6v12M6 12h12"/></svg><span>' + esc(t) + ' تازه</span></button>' : '');
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('#admBar [data-adm-back]'); if(!b) return;
    admHomeSet(true); try{ window.scrollTo({top:0, behavior:'smooth'}); }catch(err){}
  });
  /* زدن زبانهٔ اسناد: از زبانهٔ دیگر همان حالت قبلی؛ زدن دوباره روی همین زبانه: فهرست */
  window.admTap = () => { admHome.tap = true; };
  /* دسکتاپ: بخش اول مسیر سربرگ («میز کار ›»، «اسناد ›») همان دکمهٔ بازگشت است */
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('#pageTitle.has-crumb .pt-tx, #pageTitle.has-crumb .pt-ic'); if(!t) return;
    const cur = (document.getElementById('tabBar') || {dataset:{}}).dataset.cur;
    if(cur === 'tasks'){ try{ window.wsSet(''); }catch(err){} }
    else if(cur === 'admin'){ try{ admHomeSet(true); }catch(err){} }
    else return;
    try{ window.scrollTo({top:0, behavior:'smooth'}); }catch(err){}
  });
  window.admOnTab = changed => { const t = admHome.tap; admHome.tap = false; if(t && !changed) admHomeSet(true); };
  setTimeout(() => { try{ admHomeSet(admHome.on); }catch(e){} }, 0);
  /* آخرین شمارهٔ هر دسته: جدیدترین سند بر اساس تاریخ و بعد شماره */
  function admLastOf(kind, L){
    const F2 = {statement:[AD.sDate, AD.sNo, 'شمارهٔ '], contract:[AD.cDate, AD.cNo, 'شمارهٔ '], letter:[AD.lDate, AD.lNo, 'شمارهٔ '], design:[AD.dDate, AD.dNo, 'شمارهٔ '], minute:[AD.mMeet, null, '']}[kind];
    if(!F2 || !L.length) return '';
    const dk = r => { const n = normDate(pick(r, F2[0]) || pick(r, AD.date) || ''); return n ? toEn(n) : ''; };
    const nk = r => { const v = F2[1] ? toEn(String(pick(r, F2[1]) || '')) : ''; const m = v.match(/\d+/g); return m ? +m.join('') : -1; };
    /* شمارهٔ بزرگ‌تر یعنی سند تازه‌تر (مثل ۱۴۰۵-۰۹ بعد از ۱۴۰۴-۱۱)؛ تاریخ فقط برای تساوی */
    if(kind !== 'minute' && F2[1]){
      const own = new Set(admOwnNoRows(kind, L.map(x => x.row), F2[1]));
      L = L.filter(x => own.has(x.row));
    }
    const best = kind === 'minute'
      ? L.slice().sort((a, b) => (dk(b.row) || '').localeCompare(dk(a.row) || ''))[0]
      : L.slice().sort((a, b) => nk(b.row) - nk(a.row) || (dk(b.row) || '').localeCompare(dk(a.row) || ''))[0];
    if(!best) return '';
    if(kind === 'minute'){
      const d = pick(best.row, AD.mMeet) || pick(best.row, AD.date);
      const pp = faParts(d);
      return d ? '<u>آخرین</u><b>' + (pp ? toFa(pp[2]) + ' ' + FA_MONTHS[pp[1] - 1] : esc(toFa(d))) + '</b>' : '';
    }
    const no = String(pick(best.row, F2[1]) || '').trim();
    if(!no) return '';
    const add = (kind === 'contract' && AD.cAdd) ? String(pick(best.row, AD.cAdd) || '').trim() : '';
    void F2[2];
    return '<u>آخرین شماره</u><b><bdi>' + esc(toFa(no)) + '</bdi>' + (add ? '<i>الحاقیه ' + esc(toFa(add)) + '</i>' : '') + '</b>';
  }
  function admCatsPaint(items, found){
    const fin = x => {
      const st = String(pick(x.row, AD.review) || '');
      if(st === 'تایید شده' || st === RV_PAID) return true;
      if(x.kind === 'statement') return isPaid(x.row);
      if(x.kind === 'minute') return mnDone(x.row);
      /* قرارداد در گردش رسیدگی باز است، حتی اگر نوع ابلاغش ثبت شده باشد */
      if(x.kind === 'contract'){
        const rv = String((typeof effectiveReview === 'function' ? effectiveReview(x.row) : st) || '');
        if(rv) return rv === 'تایید شده' || rv === RV_PAID;
      }
      const n = admNotify(x.kind, x.row);
      return n === 'برون‌سازمانی' || n === 'درون‌سازمانی';
    };
    setTimeout(() => { try{ arcCount(); if(admCat === 'archive') arcRender(); if(admCat === 'all') allRender(); const n = document.querySelector('[data-acn="all"]'); if(n) n.textContent = toFa(admColl((adminAll || []).filter(x => x && KIND_LABEL[x.kind])).length); }catch(e){} }, 0);
    ADM_ORDER.forEach(k => {
      const L = admColl((items || []).filter(x => x.kind === k));
      let open = 0, hot = 0;
      L.forEach(x => { if(!fin(x)) open++; try{ if(admCardHot(k, x.row)) hot++; }catch(e){} });
      const n = document.querySelector('[data-acn="' + k + '"]'); if(n) n.textContent = toFa(L.length);
      const sb = document.querySelector('[data-acsub="' + k + '"]');
      /* «هشدار» جدا و به شکل برچسب، تا در کاشی باریک بریده نشود */
      if(sb) sb.innerHTML = '<span>' + (open ? toFa(open) + ' باز' : 'همه بسته') + '</span>'
        + (hot ? '<em class="acat-hot">' + toFa(hot) + ' هشدار</em>' : '');
      const c = document.querySelector('[data-admcat="' + k + '"]'); if(c) c.classList.toggle('hot', !!hot);
      const la = document.querySelector('[data-aclast="' + k + '"]');
      if(la) la.innerHTML = admLastOf(k, L);
      /* در حالت جست‌وجو، تعداد نتیجهٔ هر دسته روی کارتش */
      if(c){
        if(found){
          const fn = admColl(found.filter(x => x.kind === k)).length;
          if(sb) sb.innerHTML = '<em class="acat-res' + (fn ? '' : ' z') + '">' + (fn ? toFa(fn) + ' نتیجه' : 'بدون نتیجه') + '</em>';
          c.classList.toggle('nores', !fn);
          c.classList.add('res');
        }else{ c.classList.remove('res', 'nores'); }
      }
    });
    const cc = document.getElementById('choreCount'), cn = document.querySelector('[data-acn="chore"]');
    if(cc && cn) cn.textContent = cc.textContent;
    try{ clearTimeout(admCatsPaint.__t); admCatsPaint.__t = setTimeout(() => { try{ document.dispatchEvent(new CustomEvent('admcatspaint')); }catch(er){} }, 80); }catch(e){}
    const cs = document.querySelector('[data-acsub="chore"]'); if(cs && cs.textContent === '…') cs.textContent = 'ابلاغ به چند نفر';
    /* تیم بیرونی فقط دسته‌هایی را می‌بیند که سندی در آن دارد یا می‌تواند ثبت کند؛ جدول جامع، آرشیو و فعالیت عمومی برایش نیست */
    try{ let co = ''; try{ co = window.coScopeMe ? window.coScopeMe() : ''; }catch(e){}
      const H = co ? ['chore', 'archive', 'all'].concat(ADM_ORDER.filter(k => !(items || []).some(x => x.kind === k) && !(window.docSendOk && window.docSendOk(k)))) : [];
      const v = H.join(' '); if(document.documentElement.dataset.dshide !== v) document.documentElement.dataset.dshide = v;
      if(H.indexOf(admCat) !== -1){ const f = ADM_ORDER.find(k => H.indexOf(k) === -1); if(f){ admCat = f; try{ window.admSetCat && document.getElementById('panelAdmin').classList.contains('lnd-on') ? null : window.admSetCat(f); }catch(e){} } } }catch(e){}
    try{ window.dsHubPaint && window.dsHubPaint(); }catch(e){}
  }
  document.addEventListener('click', e => {
    const q = e.target.closest('[data-admquick]');
    if(q){
      e.stopPropagation();
      admSetCat(q.dataset.admquick);
      const sec = document.getElementById('secAdm' + q.dataset.admquick);
      const tg = sec && sec.querySelector('.nf-toggle');
      const nf = tg && tg.closest('.rv, .nf, [data-new-kind], .chore-box, .gen-box');
      if(tg && !(nf && nf.classList.contains('open'))) tg.click();
      if(!(nf && nf.dataset.persist === '1')) setTimeout(() => { if(tg) try{ scrollToSection(tg); }catch(err){ tg.scrollIntoView({behavior:'smooth', block:'start'}); } }, 60);
      return;
    }
    const c = e.target.closest('[data-admcat]');
    if(c){
      admSetCat(c.dataset.admcat);
      const av = document.getElementById('adminView');
      if(av && av.classList.contains('searching')){
        const sec = document.getElementById('secAdm' + c.dataset.admcat);
        if(sec && !sec.classList.contains('nores')) try{ scrollToSection(sec); }catch(err){}
      }
    }
  });
  document.addEventListener('keydown', e => {
    const c = e.target.closest && e.target.closest('[data-admcat]');
    if(c && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); admSetCat(c.dataset.admcat); }
  });

  /* ====== فهرست فعالیت‌های عمومی ابلاغ‌شده ====== */
  const GENERAL_SIDE = 'فعالیت عمومی';

  /* ساخت ابلاغ برای چند نفر + فرستادن اعلان به هرکدام.
     شناسهٔ فعالیت هر نفر داخل اعلانش می‌رود تا با کلیک به همان‌جا برود. */
  async function createGeneral(names, title, startFa, dueFa, note, pos){
    const me = activeUserName();
    const start = startFa || todayShamsi();
    const rows = (names || []).filter(Boolean).map(n => ({
      title: title, created_by: me, owner1: n, side: GENERAL_SIDE,
      position: pos || null, start_date: start, due_date: dueFa || null, blockers: note || null
    }));
    if(!rows.length) return [];

    let made = null;
    try{
      made = await supaFetch('tasks', {method:'POST', body: rows, prefer:'return=representation'});
    }catch(e1){
      // اگر ستون ابلاغ‌کننده هنوز ساخته نشده باشد
      made = await supaFetch('tasks', {method:'POST', prefer:'return=representation',
        body: rows.map(r => { const c = Object.assign({}, r); delete c.created_by; return c; })});
    }

    // نگاشت نام → شناسهٔ فعالیت تازه
    const idOf = {};
    (made || []).forEach(r => { if(r && r.owner1) idOf[nameKey(r.owner1)] = r.id; });

    const msg = 'فعالیت عمومی از سوی ' + (me || '—') + ' به شما ابلاغ شد.'
      + (dueFa ? '\nموعد اتمام: ' + taskDate(dueFa) : '')
      + (note ? '\n' + note : '');
    const body = rows.map(r => ({
      date_fa: start, from_name: me, to_name: r.owner1, kind: 'general',
      item_id: idOf[nameKey(r.owner1)] || null,
      title: title, message: msg, seen: false
    }));
    try{ await supaFetch('nudges', {method:'POST', body}); }
    catch(e){ /* اعلان اختیاری است؛ ابلاغ خودش ثبت شده */ }
    return made || [];
  }

  function generalTasksOf(tasks, who){
    return (tasks || [])
      .filter(r => String(pick(r,T.side) || '').trim() === GENERAL_SIDE)
      .filter(r => !who || nameKey(pick(r,T.m1)) === nameKey(who)
                        || nameKey(pick(r,T.m2)) === nameKey(who));
  }

  // یک فعالیت عمومی، گروه‌شده بر اساس عنوان، با فهرست گیرندگان
  function generalGroupsHtml(list, opts){
    const o = opts || {};
    if(!list.length)
      return '<div class="empty">' + (o.empty || 'فعالیت عمومی ابلاغ نشده است.') + '</div>';

    if(o.flat) return list.map(r => taskLineHtml(r)).join('');

    const byTitle = new Map();
    list.forEach(r => {
      const t = pick(r,T.title) || 'بدون عنوان';
      if(!byTitle.has(t)) byTitle.set(t, []);
      byTitle.get(t).push(r);
    });
    return Array.from(byTitle.entries()).map(([t, rows]) => {
      let done = 0;
      rows.forEach(r => { if(taskStatus(r).cls === 'done') done++; });
      const by  = pick(rows[0],T.by) || '';
      const may = canEditGeneral(rows[0]);
      const ids = rows.map(r => pick(r,T.id) || r.id || '').filter(Boolean).join(',');

      /* همان نمودار گردش تازهٔ کارت‌ها، به‌جای دایره‌های قدیمی */
      const gAllDone = rows.length && done === rows.length;
      const gDoneD = gAllDone ? rows.map(r => faDateOf(pick(r,['تاریخ تکمیل']) || '')).filter(Boolean).sort().pop() || '' : '';
      let gTl = '';
      try{ gTl = taskTimelineHtml({'عنوان فعالیت': t, 'مسئول 1': by, 'تاریخ ابلاغ': pick(rows[0],T.start), 'موعد اتمام': pick(rows[0],T.due),
        'انجام شده': gAllDone ? 1 : '', 'در حال اجرا': gAllDone ? '' : 1, 'تاریخ تکمیل': gDoneD}); }catch(e){ gTl = ''; }
      /* پیشرفت ابلاغ: سهم افرادی که انجام داده‌اند، با همان کادر پیشرفت کارت‌ها */
      try{
        const gp = rows.length ? Math.round(done / rows.length * 100) : 0;
        const pg = pgxHtml({p: gp, steps: [['شروع',0],['۲۵٪',25],['نیمه',50],['۷۵٪',75],['همه',100]], auto: false,
          stage: toFa(done) + ' از ' + toFa(rows.length) + ' نفر', cls: 'pgx-task pgx-gen', meta: '', hist: ''});
        if(gTl && pg) gTl = gTl.replace(/<\/div>$/, pg + '</div>');
      }catch(e){}
      const gRail = '';

      return '<div class="gen-group' + (gRail ? ' has-ring' : '') + '" data-gids="' + esc(ids) + '">'
        + gRail
        + '<div class="zone-head sm"><b>' + esc(t) + '</b>'
        +   '<span class="n">' + toFa(rows.length) + ' نفر · ' + toFa(done) + ' انجام‌شده'
        +     ' · ' + toFa(rows.length - done) + ' مانده</span>'
        +   '<span class="adm-acts">'
        +     (rows.some(r => taskStatus(r).cls !== 'done')
                ? '<button type="button" class="mini gen-nudge-all" data-gnudge-all="'
                  + esc(rows.filter(r => taskStatus(r).cls !== 'done')
                        .map(r => pick(r,T.m1) || '').filter(Boolean).join('|')) + '" '
                  + 'data-gnudge-title="' + esc(t) + '" '
                  + 'title="تلنگر به همهٔ کسانی که هنوز انجام نداده‌اند">' + UI_I.bell + 'تلنگر به همه</button>'
                : '')
        +     '<button type="button" class="ico-btn" data-ghide="'
        +       esc(String(t).trim() + '¦' + String(pick(rows[0],T.start) || '')) + '" '
        +       'title="این ابلاغ را دیگر نشان نده" aria-label="پنهان"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button>'
        +   '</span>'
        +   (may
              ? '<span class="adm-acts">'
                + '<button type="button" class="ico-btn add-p" data-gadd="1" title="افزودن گیرنده" '
                +   'aria-label="افزودن گیرنده">+</button>'
                + '<button type="button" class="ico-btn edit" data-gedit="1" title="ویرایش ابلاغ" '
                +   'aria-label="ویرایش ابلاغ">' + ADM_ICON.edit + '</button>'
                + '<button type="button" class="ico-btn del" data-gdel="1" title="حذف ابلاغ" '
                +   'aria-label="حذف ابلاغ">' + ADM_ICON.trash + '</button></span>'
              : '')
        + '</div>'
        + (gTl ? '<div class="gen-tl">' + gTl + '</div>' : '')
        + '<div class="gen-people-list">'
        + rows.map(r => {
            const st = taskStatus(r);
            const who = pick(r,T.m1) || '—';
            const rid = pick(r,T.id) || '';
            const ok = st.cls === 'done';
            const markCls = 'mark ' + (ok ? 'ok' : 'no');
            const markTxt = ok ? '✓' : '✕';
            return '<div class="check-row gen-row-item">'
              + avatarHtml(who)
              + '<span class="who">' + personName(who, 'span') + '</span>'
              + '<span class="t' + (ok ? '' : ' no') + '">'
              +   (ok ? 'انجام شده' : st.label) + '</span>'
              + ((!ok && who && who !== '—')
                  ? '<button type="button" class="ico-btn bell gen-bell" '
                    + 'title="تلنگر به ' + esc(who) + '" aria-label="تلنگر" '
                    + 'data-nudge-to="' + esc(who) + '" data-nudge-kind="task" '
                    + 'data-nudge-id="' + esc(rid) + '" '
                    + 'data-nudge-title="' + esc(t) + '">' + ADM_ICON.bell + '</button>'
                  : '')
              + '<span class="mark-slot">'
              +   ((may && rid)
                    ? '<button type="button" class="' + markCls + ' mark-btn" '
                      + 'data-gpick="' + esc(rid) + '" data-cur="' + st.cls + '" '
                      + 'title="برای تغییر وضعیت کلیک کنید">' + markTxt + '</button>'
                    : '<span class="' + markCls + '">' + markTxt + '</span>')
              + '</span>'
              + '</div>';
          }).join('')
        + '</div>'
        + '<div class="gen-meta">'
        +   (pick(rows[0],T.due) ? 'موعد اتمام: ' + esc(taskDate(pick(rows[0],T.due))) : 'بدون موعد')
        +   (by ? ' · ابلاغ‌کننده: ' + esc(by) : '')
        + '</div>'
        + '<div class="gen-add" hidden>'
        +   '<label>گیرندگان تازه</label>'
        +   '<div class="gen-people ga-people"></div>'
        +   '<div style="display:flex;gap:7px;margin-top:9px;">'
        +     '<button type="button" class="add" data-gaddsave="1">افزودن به این ابلاغ</button>'
        +     '<button type="button" class="mini" data-gaddcancel="1">انصراف</button>'
        +   '</div>'
        + '</div>'
        + '<div class="gen-edit" hidden>'
        +   '<div class="edit-grid">'
        +     '<div class="field"><label>عنوان فعالیت</label>'
        +       '<input type="text" class="ge-title" value="' + esc(t) + '"></div>'
        +     '<div class="field"><label>موعد اتمام</label>'
        +       '<input type="text" class="ge-due date-in" value="'
        +         esc(pick(rows[0],T.due) || '') + '"></div>'
        +   '</div>'
        +   '<div class="field"><label>شرح</label>'
        +     '<textarea class="ge-note">' + esc(pick(rows[0],T.blockers) || '') + '</textarea></div>'
        +   '<div style="display:flex;gap:7px;">'
        +     '<button type="button" class="add" data-gsave="1">ذخیرهٔ تغییرات</button>'
        +     '<button type="button" class="mini" data-gcancel="1">انصراف</button>'
        +   '</div>'
        + '</div>'
        + '</div>';
    }).join('');
  }

  // بعد از هر تغییر: فهرست ابلاغ‌ها و تقویم همان لحظه تازه می‌شوند
  async function refreshGeneralViews(){
    if(document.getElementById('genListBodyPf')){
      if(profileState.cal) profileState.cal.ym = null;
      if(profileState.genCal) profileState.genCal.ym = null;
      await renderProfile();
    }else{
      await loadGeneralList();
    }
  }

  // ادمین یا خودِ ابلاغ‌کننده اجازهٔ ویرایش و حذف دارند
  function canEditGeneral(row){
    if(isAdminUser()) return true;         // ادمین همه‌جا اجازه دارد
    if(!can('gen.edit')) return false;
    const by = String(pick(row,T.by) || '').trim();
    // اگر ستون «ابلاغ‌کننده» هنوز ساخته نشده باشد، مدیریت اجازه دارد
    if(!by) return true;
    return nameKey(by) === nameKey(activeUserName());
  }

  // ویرایش و حذف ابلاغ‌ها
  // پروفایل پیمانکار، از هر تبی
  document.addEventListener('click', e => {
    /* نام پیمانکار در همهٔ بخش‌ها (از جمله کارت‌های اداری که دکمهٔ
       .mi-p دارند و قبلاً شنونده‌ای نداشتند) پروندهٔ پیمانکار را باز می‌کند. */
    const el = e.target.closest('[data-hrprof]');
    if(!el || !el.dataset.hrprof) return;
    if(e.target.closest('#hrProfileModal, .modal-card [data-hrprof-self]')) return;
    e.preventDefault();
    e.stopPropagation();
    openContractorProfile(el.dataset.hrprof);
  }, true);

  // کنترل‌های ابلاغ، هرجای صفحه که باشند
  document.addEventListener('click', async e => {
    if(e.target.closest('#confirmModal')) return;
    if(!e.target.closest('.gen-group')) return;
    try{ await wireGeneralList(e); }
    catch(err){
      showDialog('err','انجام نشد', friendlyErr(err));
    }
  });

  async function wireGeneralList(e){
    const grp = e.target.closest('.gen-group');
    if(!grp) return false;

    if(e.target.closest('[data-gedit]')){
      const bx = grp.querySelector('.gen-edit');
      bx.hidden = !bx.hidden;
      return true;
    }
    if(e.target.closest('[data-gcancel]')){
      grp.querySelector('.gen-edit').hidden = true;
      return true;
    }
    if(e.target.closest('[data-gaddcancel]')){
      grp.querySelector('.gen-add').hidden = true;
      return true;
    }

    // باز کردن جعبهٔ افزودن گیرنده
    if(e.target.closest('[data-gadd]')){
      const bx = grp.querySelector('.gen-add');
      const have = new Set(Array.from(grp.querySelectorAll('.gen-who > span'))
        .map(x => x.textContent.trim()));
      const left = allPeopleNames().filter(n => !have.has(n));
      bx.querySelector('.ga-people').innerHTML = left.length
        ? left.map(n => '<button type="button" class="pchip" data-gp="'+esc(n)+'">'
            + avatarHtml(n) + '<span>'+esc(n)+'</span></button>').join('')
        : '<div class="empty">همهٔ افراد در این ابلاغ هستند.</div>';
      bx.hidden = false;
      return true;
    }
    // انتخاب چیپ گیرنده
    const gchip = e.target.closest('.ga-people .pchip');
    if(gchip){ gchip.classList.toggle('on'); return true; }

    // ثبت گیرندگان تازه
    if(e.target.closest('[data-gaddsave]')){
      const picked = Array.from(grp.querySelectorAll('.ga-people .pchip.on')).map(x => x.dataset.gp);
      if(!picked.length){
        showDialog('err','کسی انتخاب نشده','دست‌کم یک نفر را انتخاب کنید.');
        return true;
      }
      const src = grp.__src || {};
      const btn = e.target.closest('[data-gaddsave]');
      btn.disabled = true; btn.textContent = 'در حال افزودن…';
      try{
        await createGeneral(picked, src.title, src.start, src.due, src.note);
        clearNetCache(); tasksLoaded = false;
        showDialog('ok','اضافه شد',
          toFa(picked.length) + ' نفر به این ابلاغ اضافه شدند و اعلانش هم رفت.');
        await refreshGeneralViews();
      }catch(err){
        showDialog('err','افزودن نشد', friendlyErr(err));
        btn.disabled = false; btn.textContent = 'افزودن به این ابلاغ';
      }
      return true;
    }

    // باز کردن منوی وضعیت یک گیرنده
    const gp = e.target.closest('[data-gpick]');
    if(gp){
      const slot = gp.parentElement;
      const cur = gp.dataset.cur, rid = gp.dataset.gpick;
      const opt = (cls, txt, lbl) =>
        '<button type="button" class="gset ' + cls + (cur === cls ? ' on' : '') + '" '
        + 'data-gset="' + esc(rid) + '" data-st="' + cls + '" title="' + lbl + '">'
        + txt + '</button>';
      slot.innerHTML = '<span class="gset-menu">'
        + opt('done', '✓', 'انجام شده')
        + opt('doing', '↻', 'در حال اجرا')
        + opt('todo', '✕', 'انجام نشده')
        + '<button type="button" class="gset cancel" data-gsetcancel="1" title="انصراف">‹</button>'
        + '</span>';
      return true;
    }
    if(e.target.closest('[data-gsetcancel]')){
      await refreshGeneralViews();
      return true;
    }

    // ثبت وضعیت انتخاب‌شده
    const gs = e.target.closest('[data-gset]');
    if(gs){
      const want = gs.dataset.st;
      gs.closest('.mark-slot').innerHTML = '<span class="mark no">…</span>';
      try{
        await supaFetch('tasks?id=eq.' + encodeURIComponent(gs.dataset.gset), {
          method:'PATCH',
          body:{done: want === 'done', doing: want === 'doing', not_done: want === 'todo'}
        });
        clearNetCache(); tasksLoaded = false;
        await refreshGeneralViews();
      }catch(err){
        showDialog('err','ثبت نشد', friendlyErr(err));
        await refreshGeneralViews();
      }
      return true;
    }

    // حذف کل ابلاغ
    if(e.target.closest('[data-gdel]')){
      const ids = String((grp && grp.dataset.gids) || '').split(',').filter(Boolean);
      if(!ids.length){
        showDialog('err','حذف ممکن نشد',
          'شناسهٔ این ابلاغ خوانده نشد. یک‌بار صفحه را تازه کنید و دوباره امتحان کنید.');
        return true;
      }
      const yes = await askConfirm('حذف ابلاغ',
        'این ابلاغ برای هر ' + toFa(ids.length) + ' نفر حذف می‌شود. مطمئن هستید؟', 'حذف کن');
      if(!yes) return true;
      try{
        await supaFetch('tasks?id=in.(' + ids.map(encodeURIComponent).join(',') + ')', {method:'DELETE'});
        clearNetCache(); tasksLoaded = false;
        showDialog('ok','حذف شد','ابلاغ برای همهٔ گیرندگان حذف شد.');
        await refreshGeneralViews();
      }catch(err){
        showDialog('err','حذف نشد',
          'پیام سرور: ' + friendlyErr(err));
      }
      return true;
    }

    // ذخیرهٔ ویرایش
    if(e.target.closest('[data-gsave]')){
      const ids = String((grp && grp.dataset.gids) || '').split(',').filter(Boolean);
      if(!ids.length){
        showDialog('err','ثبت ممکن نشد','شناسهٔ این ابلاغ خوانده نشد.');
        return true;
      }
      const title = grp.querySelector('.ge-title').value.trim();
      const due = normDate(grp.querySelector('.ge-due').value) || null;
      const note = grp.querySelector('.ge-note').value.trim() || null;
      if(!title){ needField(grp.querySelector('.ge-title'), 'عنوان فعالیت را خالی نگذارید'); return true; }
      const btn = e.target.closest('[data-gsave]');
      btn.disabled = true; btn.textContent = 'در حال ثبت…';
      try{
        await supaFetch('tasks?id=in.(' + ids.map(encodeURIComponent).join(',') + ')',
          {method:'PATCH', body:{title:title, due_date:due, blockers:note}});
        clearNetCache(); tasksLoaded = false;
        showDialog('ok','ثبت شد','تغییرات روی فعالیت همهٔ گیرندگان اعمال شد.');
        await refreshGeneralViews();
      }catch(err){
        showDialog('err','ثبت نشد', friendlyErr(err));
        btn.disabled = false; btn.textContent = 'ذخیرهٔ تغییرات';
      }
      return true;
    }
    return false;
  }

  /* ابلاغ‌هایی که کاربر «دیگر نشان نده» زده است — روی همین دستگاه */
  const GEN_HIDE_KEY = 'siteLogM.genHidden.v1';
  function genHiddenSet(){
    try{ return new Set(JSON.parse(localStorage.getItem(GEN_HIDE_KEY) || '[]')); }
    catch(e){ return new Set(); }
  }
  function genHideSave(set){
    try{ localStorage.setItem(GEN_HIDE_KEY, JSON.stringify(Array.from(set))); }catch(e){}
  }
  const genGroupKey = rows => String(pick(rows[0],T.title) || 'بدون عنوان').trim()
    + '\u00a6' + String(pick(rows[0],T.start) || '');

  /* آیا این ابلاغ باید پنهان بماند؟ */
  function genIsHidden(rows, hid, hideDone){
    if(hid.has(genGroupKey(rows))) return true;
    if(hideDone && rows.every(r => taskStatus(r).cls === 'done')) return true;
    return false;
  }

  let genHideDone = false;
  try{ genHideDone = localStorage.getItem(pjLs('siteLogM.genHideDone.v1')) === '1'; }catch(e){}

  function genToolbarHtml(total, shown, hiddenN){
    return '<div class="gen-tools">'
      + '<button type="button" class="gen-tg' + (genHideDone ? ' on' : '') + '" data-gen-hidedone="1">'
      +   (genHideDone ? '✓ ' : '') + 'پنهان کردن ابلاغ‌های انجام‌شده</button>'
      + (hiddenN
          ? '<button type="button" class="gen-tg ghost" data-gen-showall="1">'
            + 'نمایش دوبارهٔ ' + toFa(hiddenN) + ' مورد پنهان</button>'
          : '')
      + '<span class="gen-tools-n">' + toFa(shown) + ' از ' + toFa(total) + '</span>'
      + '</div>';
  }

  async function loadGeneralList(bodyId){
    const body = document.getElementById(bodyId || 'genListBody');
    const cnt = bodyId ? null : document.getElementById('genListCount');
    if(!body) return;
    body.innerHTML = '<div class="empty">در حال دریافت…</div>';
    try{
      const b = await fetchBundle(normDate(dateInput.value) || todayShamsi());
      const listAll = generalTasksOf(b.tasks);

      // گروه‌بندی برای تشخیص ابلاغ‌های پنهان‌شده
      const hid = genHiddenSet();
      const byTitle = new Map();
      listAll.forEach(r => {
        const k2 = String(pick(r,T.title) || 'بدون عنوان').trim()
          + '¦' + String(pick(r,T.start) || '');
        if(!byTitle.has(k2)) byTitle.set(k2, []);
        byTitle.get(k2).push(r);
      });
      let hiddenN = 0;
      const keep = [];
      byTitle.forEach(rows => {
        if(genIsHidden(rows, hid, genHideDone)){ hiddenN += rows.length; return; }
        rows.forEach(r => keep.push(r));
      });
      const list = keep;

      if(cnt) cnt.textContent = list.length ? (toFa(list.length) + ' ابلاغ') : '';
      body.innerHTML = genToolbarHtml(listAll.length, list.length, hiddenN)
        + generalGroupsHtml(list);
      // اطلاعات هر گروه برای «افزودن گیرنده» کنار خود عنصر نگه داشته می‌شود
      body.querySelectorAll('.gen-group').forEach(g => {
        const ids = String(g.dataset.gids || '').split(',').filter(Boolean);
        const row = list.find(r => ids.indexOf(String(pick(r,T.id))) !== -1);
        if(row) g.__src = {
          title: pick(row,T.title), start: pick(row,T.start),
          due: pick(row,T.due), note: pick(row,T.blockers)
        };
      });

    }catch(e){
      body.innerHTML = '<div class="empty">دریافت اطلاعات انجام نشد.</div>';
    }
  }

  /* دکمه‌های پنهان‌سازی ابلاغ‌ها */
  document.addEventListener('click', e => {
    const gh = e.target.closest('[data-ghide]');
    if(gh){
      e.preventDefault(); e.stopPropagation();
      const set = genHiddenSet();
      set.add(gh.dataset.ghide);
      genHideSave(set);
      reloadGeneralLists();
      return;
    }
    const gd = e.target.closest('[data-gen-hidedone]');
    if(gd){
      e.preventDefault(); e.stopPropagation();
      genHideDone = !genHideDone;
      try{ localStorage.setItem(pjLs('siteLogM.genHideDone.v1'), genHideDone ? '1' : '0'); }catch(err){}
      reloadGeneralLists();
      return;
    }
    const gs = e.target.closest('[data-gen-showall]');
    if(gs){
      e.preventDefault(); e.stopPropagation();
      genHideSave(new Set());
      genHideDone = false;
      try{ localStorage.setItem(pjLs('siteLogM.genHideDone.v1'), '0'); }catch(err){}
      reloadGeneralLists();
      return;
    }
  });
  /* تلنگر یک‌جا به همهٔ گیرندگانی که هنوز کار را انجام نداده‌اند */
  document.addEventListener('click', e => {
    const ga = e.target.closest('[data-gnudge-all]');
    if(!ga) return;
    e.preventDefault(); e.stopPropagation();
    const names = String(ga.dataset.gnudgeAll || '').split('|').filter(Boolean);
    if(!names.length){
      showDialog('ok','چیزی نمانده','همهٔ گیرندگان این ابلاغ کارشان را انجام داده‌اند.');
      return;
    }
    // پنجرهٔ تلنگر با نفر اول باز می‌شود و بقیه از پیش انتخاب‌شده‌اند
    openNudge(names[0], 'task', '', ga.dataset.gnudgeTitle || '');
    nudgeExtra = new Set(names.slice(1));
    const pk = document.getElementById('nudgePicks');
    if(pk){
      pk.innerHTML = nudgePicksHtml(names[0]);
      pk.hidden = false;
    }
    const mb = document.getElementById('nudgeMoreBtn');
    if(mb) mb.classList.add('on');
  });

  function reloadGeneralLists(){
    if(document.getElementById('genListBody')) loadGeneralList('genListBody');
    if(document.getElementById('genListBodyPf')) loadGeneralList('genListBodyPf');
  }

  // فقط فهرست موارد هر دسته به‌روز می‌شود؛ فرم‌های خالی دست نمی‌خورند
  /* ====== خلاصهٔ روزانهٔ موارد بحرانی ======
     سطح ۱ و ۲ همهٔ موارد را می‌بینند، سطح ۳ فقط موارد خودش را.
     روزی یک بار و در همان روز دیگر تکرار نمی‌شود. */
  const DIGEST_KEY = () => 'siteLogM.digest.' + todayShamsi();

  /* دستهٔ هر فعالیت، همان تقسیم‌بندی لیست فعالیت‌ها */
  /* نوع کار — همهٔ فعالیت‌ها «اجرایی» نیستند (طراحی، تدارکات، اداری، مجوز و تحویل) */
  const WT_KEYS = {'اجرایی':'ex', 'طراحی و مهندسی':'ds', 'تدارکات و خرید':'pr', 'اداری و قراردادی':'ad', 'مجوز، بازرسی و تحویل':'pm', 'سایر':'ot'};
  const WT_GROUP = {ex:'اجرایی', ds:'مهندسی و طراحی', pr:'تدارکات و خرید', ad:'اداری', pm:'مجوز و تحویل', ot:'سایر'};
  function taskWt(r){ const v = String(pick(r,['نوع کار']) || '').trim(); return WT_KEYS[v] || (WT_GROUP[v] ? v : ''); }
  window.taskWt = taskWt; window.WT_KEYS = WT_KEYS;
  function taskGroupOf(r){
    const sd = String(pick(r,T.side) || '').trim();
    { const w = taskWt(r); if(w && sd !== GENERAL_SIDE && sd !== CHORE_SIDE) return WT_GROUP[w]; }
    if(sd === GENERAL_SIDE) return 'ابلاغی';
    if(sd === CHORE_SIDE)   return 'عمومی';
    if(r.__admKind === 'minute') return 'صورتجلسه';
    if(r.__adm) return 'اداری';
    if(!sd && window.tkPlanLinked && window.tkPlanLinked(pick(r,T.id))) return 'مهندسی و طراحی';
    return 'اجرایی';
  }
  const GROUP_ORDER = ['ابلاغی','عمومی','صورتجلسه','اداری'];

  /* opts.all: بحرانی‌های همه (نه فقط کار من) — برای اعلان مدیر (alert.all) حتی بی‌دسترسی task.watchAll.
     opts.includeExec: فعالیت‌های اجرایی هم بیایند.
     خلاصهٔ روزانه عمداً آنها را کنار می‌گذارد چون فهرستش را خیلی
     بلند می‌کرد، ولی گزارش موارد بحرانی باید کامل باشد. */
  function criticalList(tasks, opts){
    const o = opts || {};
    const me = activeUserName();
    let watchAll = false; try{ watchAll = canAny('task.watchAll'); }catch(e){}
    const out = [], seenAdm = new Set();
    (tasks || []).forEach(r => {
      const id = pick(r,T.id) || r.__admId;
      const st = taskStatus(r);
      if(st.cls === 'done') return;
      /* یک فعالیت می‌تواند دو مسئول داشته باشد و کار بینشان مشترک
         باشد. تا حالا فقط مسئول اول صاحب کار حساب می‌شد و نفر دوم
         این مورد را هیچ‌جا نمی‌دید. */
      const owners = [pick(r,T.m1), pick(r,T.m2)]
        .map(x => String(x || '').trim()).filter(Boolean);
      const owner = owners[0] || '';
      if(!watchAll && !o.all && !owners.some(o => nameKey(o) === nameKey(me))) return;
      /* سند دفتر فنی: موعد فقط تا رفتن به گردش (بررسی داخلی) معنا دارد؛ بعد از آن
         مدت از ابلاغ و ماندن در هر مرحله سنجیده می‌شود */
      const ar0 = r.__admRow, dueRaw0 = (ar0 && !dueTracked(ar0)) ? '' : pick(r,T.due);
      /* سند دفتر فنی با همان قاعدهٔ دقیق کارت (مرحله، کارفرما، پرداخت) بحرانی می‌شود، نه با «X از ابلاغ گذشته و هنوز باز است» */
      let why = '';
      if(ar0 && r.__admKind){
        const kk = r.__admKind + '|' + id; if(seenAdm.has(kk)) return; seenAdm.add(kk);
        try{ if(!o.ignoreMuted || !alertOffSet().has(String(id))){ if(admCardHot(r.__admKind, ar0)) why = admCardAlert(r.__admKind, ar0); } }catch(e){}
      }else why = criticalOf(id, dueRaw0, false,
        {kind: r.__admKind || 'task', startRaw: pick(r,T.start), review: inReview(r),
         ignoreMuted: !!o.ignoreMuted, noNudge: !!o.noNudge});
      const g = taskGroupOf(r);
      /* اجرایی‌ها شلوغی نظارتی‌اند؛ ولی بحرانیِ خودِ مسئول همیشه به خودش نشان داده می‌شود */
      if(g === 'اجرایی' && !o.includeExec && !owners.some(x => nameKey(x) === nameKey(me))) return;
      if(why) out.push({
        id: id, title: pick(r,T.title) || 'بدون عنوان',
        who: owner, owners: owners, row: r, why, group: g,
        /* اینها برای زنگوله لازم‌اند و تا حالا نبودند: بدون level هر
           موردِ بحرانی «هشدار عادی» حساب می‌شد و موارد بقیه که فقط
           در حالت بحرانی به مدیریت نشان داده می‌شوند، کنار می‌رفتند.
           note هم متن دلیل است که بدونش کارت بی‌توضیح می‌ماند. */
        level: /تا موعد.*مانده|موعدش امروز/.test(why) ? 'warm' : 'hot', note: why, kind: r.__admKind || 'task'
      });
    });
    return out;
  }

  /* خلاصهٔ روزانهٔ قدیمی با «کارت‌های فعالیت» جایگزین شد؛ دو پنجره
     پشت سر هم باز می‌شد. همان کلید روز نگه داشته شده تا اگر کسی
     نسخهٔ قبل را دیده بود، دوباره چیزی باز نشود. */
  async function showDailyDigest(){
    /* هیچ پنجره‌ای در شروع برنامه باز نمی‌شود؛ کارت‌ها فقط با دکمهٔ
       خودشان در سربرگ باز می‌شوند. */
    try{ localStorage.setItem(DIGEST_KEY(), '1'); }catch(e){}
    try{ deckBadge(); }catch(e){}
    if(true) return;
    try{
      if(localStorage.getItem(DIGEST_KEY())) return;
    }catch(e){}
    try{
      const b = await fetchBundle(normDate(dateInput.value) || todayShamsi());
      const all = (b.tasks || []).concat(adminAsTasks(b.admin) || []);
      const items = criticalList(all);
      if(!items.length) return;

      // تفکیک بر اساس دسته، با خلاصهٔ هر کدام
      const byG = new Map();
      items.forEach(x => {
        if(!byG.has(x.group)) byG.set(x.group, []);
        byG.get(x.group).push(x);
      });
      const body = GROUP_ORDER.filter(g => byG.has(g)).map(g => {
        const arr = byG.get(g);
        const top = arr.slice(0, 3);
        const rest = arr.length - top.length;
        return '<div class="dg-sec">'
          + '<div class="dg-head"><b>' + esc(g) + '</b>'
          +   '<span class="dg-n">' + toFa(arr.length) + '</span></div>'
          + top.map(x =>
              '<div class="dg-row"><b>' + esc(x.title) + '</b>'
              + (x.who ? '<span class="dg-who">' + esc(x.who) + '</span>' : '')
              + '<span class="dg-why">' + esc(x.why) + '</span></div>').join('')
          + (rest ? '<div class="dg-more">و ' + toFa(rest) + ' مورد دیگر در همین دسته</div>' : '')
          + '</div>';
      }).join('');

      showDigestModal(toFa(items.length) + ' مورد نیازمند پیگیری', body);
      try{ localStorage.setItem(DIGEST_KEY(), '1'); }catch(e){}
    }catch(e){}
  }

  function showDigestModal(title, innerHtml){
    const old = document.getElementById('digestModal');
    if(old) old.remove();
    const bg = document.createElement('div');
    bg.id = 'digestModal';
    bg.className = 'modal-bg';
    bg.innerHTML = '<div class="modal-card dg-card">'
      + '<div class="mc-head"><span class="mc-ic">' + UI_I.warn + '</span>'
      +   '<b class="mc-title">' + esc(title) + '</b></div>'
      + '<div class="dg-body">' + innerHtml + '</div>'
      + '<div class="mc-acts">'
      +   '<button type="button" class="add" data-dg-go>دیدن فعالیت‌ها</button>'
      +   '<button type="button" class="mini" data-dg-close>بعداً</button>'
      + '</div></div>';
    document.body.appendChild(bg);
    bg.addEventListener('click', ev => {
      if(ev.target === bg || ev.target.closest('[data-dg-close]')){ bg.remove(); return; }
      if(ev.target.closest('[data-dg-go]')){ bg.remove(); switchTab('tasks'); }
    });
  }

  /* هر کارتی که داخلش هشدار هست، خط قرمز ملایم دور خودش می‌گیرد */
  function markAlertCards(scope){
    const root = document.querySelector(scope || 'body') || document;
    // مجموعهٔ هدف را می‌سازیم و فقط تفاوت را اعمال می‌کنیم،
    // وگرنه با هر بازسازی، حاشیه‌ها یک لحظه می‌پرند و رنگ صفحه تکان می‌خورد.
    const want = new Set();
    root.querySelectorAll('.nudge-flag').forEach(f => {
      const card = f.closest('.rv');          // فقط کارت‌های اداری
      if(card) want.add(card);
    });
    root.querySelectorAll('.alerted').forEach(el => {
      if(!want.has(el)) el.classList.remove('alerted');
    });
    want.forEach(el => el.classList.add('alerted'));
  }

  /* نشان هشدار روی هر سرتیتر: دسته‌های اداری، نام هر نفر،
     زیربخش‌ها و خودِ سرتیتر لیست فعالیت‌ها */
  function setHeadAlert(host, headSel, n){
    const head = host.querySelector(headSel);
    if(!head) return;
    let wrap = head.querySelector('.sec-alert-wrap');
    if(!n){ if(wrap) wrap.remove(); return; }
    if(!wrap){
      wrap = document.createElement('span');
      wrap.className = 'sec-alert-wrap';
      head.appendChild(wrap);
    }
    const txt = toFa(n) + ' مورد نیازمند پیگیری';
    if(wrap.dataset.n !== String(n)){
      wrap.dataset.n = String(n);
      wrap.innerHTML =
        '<span class="sec-alert" data-secjump="1" title="' + txt + ' — برای رفتن کلیک کنید">'
        + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" '
        + 'stroke-width="2.2" stroke-linecap="round">'
        + '<path d="M12 7.5v6"/><path d="M12 17h.01"/></svg></span>'
        + '<span class="sec-count" title="' + txt + '">' + toFa(n) + '</span>';
    }
    // کلاس has-alert عمداً گذاشته نمی‌شود: نشانِ شمارنده کافی است و
    // قابِ صورتی دور کارت‌ها رنگ کل بخش را عوض می‌کرد.
  }

  function refreshSecAlerts(){
    document.querySelectorAll('#adminView .adm-sec').forEach(sec => {
      const n = sec.querySelectorAll('.adm-sec-body .nudge-flag, .adm-sec-body .alert-flag').length;
      setSecAlert(sec, n);
      sec.classList.toggle('has-hot', !!sec.querySelector('.adm-sec-body .nudge-flag.hot, .adm-sec-body .g-hot'));
    });
    // زیرپنجره‌های وضعیت ابلاغ: تا بسته‌اند هم معلوم باشد هشدار کجاست
    document.querySelectorAll('#adminView .adm-grp').forEach(g => {
      const n = g.querySelectorAll('.adm-grp-body .nudge-flag').length;
      const head = g.querySelector('.adm-grp-head');
      if(!head) return;
      /* بحرانیِ داخل پنجرهٔ بسته: سربرگ می‌تپد تا از بیرون دیده شود */
      g.classList.toggle('has-hot', !!(g.querySelector('.adm-grp-body .nudge-flag.hot') || head.querySelector('.g-hot')));
      let el = head.querySelector('.g-alert');
      if(!n){ if(el) el.remove(); g.classList.remove('has-alert'); return; }
      if(!el){
        el = document.createElement('span');
        el.className = 'g-alert';
        head.insertBefore(el, head.querySelector('.grp-ar'));
      }
      el.textContent = toFa(n);
      el.title = toFa(n) + ' مورد نیازمند پیگیری';
      g.classList.add('has-alert');
    });

    // ---- لیست فعالیت‌ها: زیربخش‌ها، سپس نام هر نفر، سپس سرتیتر کل ----
    const tv = document.getElementById('taskView');
    if(tv){
      tv.querySelectorAll('.subsec').forEach(sub => {
        const n = sub.querySelectorAll('.subsec-body .nudge-flag').length;
        setHeadAlert(sub, '.subsec-head', n);
      });
      tv.querySelectorAll('.eng.foldable').forEach(card => {
        const n = card.querySelectorAll('.nudge-flag').length;
        setHeadAlert(card, '.eng-head', n);
      });
      tv.querySelectorAll('.tcal.tpanel').forEach(pan => {
        const n = pan.querySelectorAll('.nudge-flag').length;
        setHeadAlert(pan, '.tcal-toggle', n);
      });
    }
    refreshMutedBar();
  }

  /* اگر امروز هشداری را بسته باشید، اینجا می‌شود دوباره نشانش داد */
  function refreshMutedBar(){
    const n = alertOffSet().size;
    document.querySelectorAll('.muted-bar').forEach(el => el.remove());
    if(!n) return;
    ['admJumpBar','taskJumpBar'].forEach(id => {
      const host = document.getElementById(id);
      if(!host || !host.parentElement) return;
      const b2 = document.createElement('button');
      b2.type = 'button';
      b2.className = 'muted-bar';
      b2.innerHTML = '<span>' + toFa(n) + ' هشدار امروز پنهان شده</span>'
        + '<b>نمایش دوباره</b>';
      b2.addEventListener('click', () => {
        try{ localStorage.removeItem(alertKey()); }catch(e){}
        if(id === 'admJumpBar') loadAdmin(); else { tasksLoaded = false; loadTasks(); }
      });
      host.parentElement.insertBefore(b2, host.nextSibling);
    });
  }

  let adminOpenSnap = null;

  /* ====== زیرپنجره‌های وضعیت ابلاغ داخل هر دستهٔ اداری ====== */
  const ADM_FLOW = ['در حال تنظیم','درون‌سازمانی','برون‌سازمانی','Hold',''];
  const ADM_FLOW_META = {
    'در حال تنظیم': {t:'در حال تنظیم',        c:'warn'},
    'درون‌سازمانی': {t:'ابلاغ درون‌سازمانی',   c:'info'},
    'برون‌سازمانی': {t:'ابلاغ برون‌سازمانی',   c:'ok'},
    'Hold':         {t:'بن‌بست',               c:'bad'},
    '':             {t:'بدون وضعیت ابلاغ',     c:'off'}
  };
  const admGrpOpen = new Map();   // «نوع|وضعیت» ← باز/بسته؛ بین دو بار کشیدن می‌ماند

  /* موردِ تمام‌شده (تسویه‌شده، ابلاغ‌شده، بند انجام‌شده) ته فهرست */
  function admIsDone(kind, row){
    if(kind === 'minute')
      return mnDone(row);
    try{ return admDoneState(kind, row).cls === 'ok'; }catch(e){ return false; }
  }
  function admSortDoneLast(kind, rows){
    /* اسناد طراحی: در آخرین لایه به ترتیب تاریخ آخرین گردش، تازه‌ترین بالا */
    /* ترتیب انتخابی کاربر حفظ می‌شود */
    /* فقط در ترتیب پیش‌فرض؛ با مرتب‌سازی دستی همان ترتیب انتخابی دست نمی‌خورد */
    if(admSortK(kind) !== 'new-desc') return rows.slice();
    return rows.slice().sort((a, b) =>
      (admIsDone(kind, admEff(kind, a)) ? 1 : 0) - (admIsDone(kind, admEff(kind, b)) ? 1 : 0));
  }
  /* صورت وضعیت، قرارداد و نامه: زیرپنجره‌ها بر اساس «وضعیت بررسی»،
     به ترتیب مسیر گردش (تنظیم ← داخلی ← پیمانکار ← کارفرما ← تأیید ←
     پرداخت، و ردها در انتها). بقیه همان وضعیت ابلاغ. */
  const ADM_BY_REVIEW = ['statement', 'contract', 'letter'];
  const RV_GRP_ORDER = ['در حال تنظیم','بررسی داخلی','تأیید داخلی','بررسی پیمانکار','تأیید پیمانکار',
    'بررسی کارفرما','تایید شده','پرداخت شده','رد داخلی','رد پیمانکار','رد کارفرما'];
  const rvGrpMeta = v => {
    if(!v) return {t:'بدون وضعیت بررسی', c:'off'};
    if(REVIEW_BAD.indexOf(v) !== -1) return {t:v, c:'bad'};
    if(REVIEW_OK.indexOf(v) !== -1) return {t:v === 'تایید شده' ? 'تأیید نهایی' : v, c:'ok'};
    if(v === RV_DRAFT) return {t:v, c:'warn'};
    return {t:v, c:'info'};
  };
