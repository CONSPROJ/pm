  // ---------- پروفایل کاربری با بخش‌های مجزا ----------
  let profileState = {name:'', tab:'settings', date:'', warnCount:0, warnIds:new Set()};

  /* تغییر وضعیت از داخل پروفایل. تا حالا دکمه‌ها رندر می‌شدند ولی
     هیچ شنونده‌ای نداشتند و کلیک بی‌اثر بود، چون این منطق فقط روی
     تب فعالیت‌ها بسته شده بود. اینجا نوار «ثبت تغییرات» وجود ندارد،
     پس بلافاصله ذخیره می‌شود و پروفایل دوباره کشیده می‌شود. */
  (function(){
    const host = document.getElementById('profileBody');
    if(!host) return;
    host.addEventListener('click', async e => {
      /* پنجرهٔ موارد بحرانی: شنونده اینجا واگذار شده، چون وصل کردنش
         داخل تابع رندر قبل از ساخته شدن HTML اجرا می‌شد و هیچ‌وقت
         المان را پیدا نمی‌کرد. */
      const gl = e.target.closest('#genListTogglePf');
      if(gl){
        e.stopPropagation();
        const box0 = document.getElementById('genListPanelPf');
        const open = box0.classList.toggle('open');
        const ar0 = gl.querySelector('.tt-arrow');
        if(ar0) ar0.textContent = open ? '▴' : '▾';
        return;
      }

      const mc = e.target.closest('#mgCritToggle');
      if(mc){
        e.stopPropagation();
        const box = document.getElementById('mgCrit');
        const open = box.classList.toggle('open');
        const ar = mc.querySelector('.tt-arrow');
        if(ar) ar.textContent = open ? '▴' : '▾';
        const body2 = document.getElementById('mgCritBody');
        if(!open || !body2 || body2.dataset.done === '1') return;
        body2.innerHTML = '<div class="empty">در حال آماده‌سازی…</div>';
        try{
          body2.innerHTML = (await mgReportHtml()).replace(mgLinksHtml(), '');
          body2.dataset.done = '1';
        }catch(err){ body2.innerHTML = '<div class="empty">آماده‌سازی ممکن نشد.</div>'; }
        return;
      }

      const ss = e.target.closest('.pfs > .subsec-head, .pfk > .subsec-head');
      if(ss){
        e.stopPropagation();
        const open = ss.parentElement.classList.toggle('open');
        const ar = ss.querySelector('.ss-ar');
        if(ar) ar.textContent = open ? '▴' : '▾';
        return;
      }

      const pk = e.target.closest('button[data-tpick]');
      if(pk){
        e.stopPropagation();
        pk.parentElement.classList.add('stp2-host'); pk.parentElement.innerHTML = statusOptionsHtml(pk.dataset.tpick);
        return;
      }
      /* به‌جای رندر دوبارهٔ کل پروفایل، فقط همان خانهٔ وضعیت عوض
         می‌شود. رندر کامل پنجره‌های باز و محل اسکرول را از بین می‌برد
         و مثل بسته شدن صفحه به نظر می‌رسید. */
      const stPill = (cls, host) => {
        const em = '<span class="st-dot"></span>';
        const lb = {done:'انجام شده', doing:'در حال اجرا', todo:'انجام نشده'}[cls] || cls;
        if(host && host.parentNode) host.outerHTML = '<span class="st ' + cls + '">' + em + lb + '</span>';
      };

      const sb = e.target.closest('button[data-tset]');
      if(sb){
        e.stopPropagation();
        const holder = sb.parentElement;
        stpBusy(sb);
        setTaskStatus(sb.dataset.tset, sb.dataset.st);
        try{ await commitTasks({quiet:true}); }catch(err){}
        stPill(sb.dataset.st, holder);
        return;
      }

      /* ردیف‌های اداری دکمه‌های دیگری دارند. همین باعث می‌شد تغییر
         وضعیت در پروفایل کار نکند، چون بیشتر ردیف‌های آنجا اداری‌اند. */
      const ap = e.target.closest('button[data-admpick]');
      if(ap){
        e.stopPropagation();
        const k = ap.dataset.admkind, id = ap.dataset.admpick, amt = ap.dataset.amount || '';
        const opt = (st, lbl) =>
          '<button type="button" class="st ' + st + ' st-btn" data-admset="'+esc(id)+'" '
          + 'data-admkind="'+esc(k)+'" data-amount="'+esc(amt)+'" data-st="'+st+'">'
          + '<span class="st-dot"></span>' + lbl + '</button>';
        ap.parentElement.innerHTML =
          opt('done','انجام شده') + opt('doing','در حال اجرا') + opt('todo','انجام نشده');
        return;
      }

      const as = e.target.closest('button[data-admset]');
      if(as){
        e.stopPropagation();
        const k = as.dataset.admkind, id = as.dataset.admset, want = as.dataset.st;
        as.textContent = '...';
        /* ردیف بررسی داخلی: فقط سهم همین شخص؛ آخرین تأیید پنجرهٔ سپردن را باز می‌کند */
        const rvName = as.dataset.rvperson || '';
        if(rvName){
          let row0 = rowMap.get(id, k);
          if(!row0){ try{ const tr = (profileState.calList || []).concat(Array.from(tfrCards.values())).find(x => x && String(x.__admId) === String(id) && x.__admRow); row0 = tr && tr.__admRow; }catch(e){} }
          if(!row0){ showDialog('warn','دوباره امتحان کنید','اطلاعات این سند هنوز بار نشده است.'); return; }
          const cur = String(pick(row0,AD.rvDone) || '').split('|').map(x => x.trim()).filter(Boolean);
          const keep = cur.filter(x => nameKey(x) !== nameKey(rvName));
          if(want === 'done') keep.push(rvName);
          const ok = (want === 'done') ? await rvSaveDone(k, id, row0, keep)
            : await sendAction({action:'update', target:k, id:id, values:{'rvDone': keep.join('|')}});
          clearNetCache();
          if(ok) stPill(want, as.parentElement);
          return;
        }
        const values = (k === 'statement')
          ? {'مبلغ پرداختی': want === 'done' ? (as.dataset.amount || '') : ''}
          : (k === 'contract')
            ? (want === 'done' ? {'وضعیت رسیدگی':'تایید شده', 'وضعیت ابلاغ':'برون‌سازمانی'}
               : (want === 'todo' ? {'وضعیت ابلاغ':'Hold'} : {'وضعیت رسیدگی': RV_DRAFT, 'وضعیت ابلاغ':'درون‌سازمانی'}))
            : {'وضعیت ابلاغ': want === 'done' ? 'برون‌سازمانی'
                            : (want === 'todo' ? 'Hold' : 'در حال تنظیم')};
        const holder2 = as.parentElement;
        const ok = await sendAction({action:'update', target:k, id:id, values:values});
        if(!ok){
          showDialog('err','ثبت نشد', lastServerError || 'دوباره تلاش کنید.');
          lastServerError = '';
        }
        clearNetCache();
        stPill(want, holder2);
        return;
      }

      const ad = e.target.closest('button[data-admdone]');
      if(ad){
        e.stopPropagation();
        const nowDone = ad.dataset.cur !== '1';
        ad.disabled = true; ad.textContent = '...';
        const ok = await sendAction({action:'update', target:'minute', id: ad.dataset.admdone,
          // نام درست ستون‌ها؛ قبلاً «انجام شد» و «تاریخ انجام» بود که در
          // نقشهٔ ستون‌ها وجود ندارند و toSupa بی‌صدا دورشان می‌ریخت
          values:{'انجام شده': nowDone, 'تاریخ تکمیل': nowDone ? todayShamsi() : ''}});
        if(!ok){
          showDialog('err','ثبت نشد', lastServerError || 'دوباره تلاش کنید.');
          lastServerError = '';
        }
        clearNetCache();
        ad.disabled = false;
        ad.dataset.cur = nowDone ? '1' : '0';
        ad.className = 'st ' + (nowDone ? 'done' : 'todo') + ' st-btn';
        ad.innerHTML = '<span class="st-dot"></span>' + (nowDone ? 'انجام شده' : 'انجام نشده');
        return;
      }

      // ---- گزارش مدیریتی ----
      const mgGo = e.target.closest('[data-mg-go]');
      if(mgGo){
        e.stopPropagation();
        const [kind, rng] = String(mgGo.dataset.mgGo || '').split('|');
        const bg1 = document.getElementById('profileModal');
        if(bg1) bg1.hidden = true;
        document.body.style.overflow = '';
        switchTab('view');
        const kc = document.querySelector('#viewKindCaps .kcap[data-kind="' + kind + '"]');
        if(kc) kc.click();
        if(rng && rng !== 'day') setTimeout(() => {
          const rc = document.querySelector('#rangeCaps .kcap[data-range="' + rng + '"]');
          if(rc) rc.click();
        }, 300);
        return;
      }

      const mgN = e.target.closest('[data-mg-nudge]');
      if(mgN){
        e.stopPropagation();
        const bg2 = document.getElementById('profileModal');
        if(bg2) bg2.hidden = true;
        document.body.style.overflow = '';
        openNudge(mgN.dataset.mgNudge);
        return;
      }

      const mgH = e.target.closest('.mg-person > .eng-head');
      if(mgH){
        e.stopPropagation();
        const open = mgH.parentElement.classList.toggle('open');
        const ar = mgH.querySelector('.eng-ar');
        if(ar) ar.textContent = open ? '▴' : '▾';
        return;
      }

      const mgS = e.target.closest('.mg-sub > .subsec-head');
      if(mgS){
        e.stopPropagation();
        const open = mgS.parentElement.classList.toggle('open');
        const ar = mgS.querySelector('.ss-ar');
        if(ar) ar.textContent = open ? '▴' : '▾';
        return;
      }

      /* کلیک روی خودِ ردیف، مستقیم به همان مورد در بخش مربوطه می‌برد.
         روی دکمه‌ها و لینک‌ها اثری ندارد تا کارشان مختل نشود. */
      if(e.target.closest('button, a, input, select, textarea')) return;
      const row = e.target.closest('[data-go-kind]');
      if(!row) return;
      const bg0 = document.getElementById('profileModal');
      if(bg0) bg0.hidden = true;
      document.body.style.overflow = '';
      await gotoAdminItem(row.dataset.goKind, row.dataset.goId, '');
    });
  })();

  /* پیمانکاری که ردیفی در جدول people دارد (مثلاً برای عکس) ولی کاربر
     سامانه نیست: نه سمت دارد، نه سطح، نه رمز. چنین نامی «پیمانکار» است
     و پروفایلش همان کارت پیمانکار است، نه پروفایل کاربری. */
  function isContractorPerson(n){
    const v = String(n || '').trim();
    if(!v) return false;
    try{ if(isAdminName(v)) return false; }catch(e){}
    const row = personRow(v);
    if(row && (row.role || row.level != null || row.must_change != null || row.pending)) return false;
    try{
      const p = namePools();
      if(p.contractors.concat(p.parties).some(c => nameKey(c) === nameKey(v))) return true;
    }catch(e){}
    if(row) return false;
    return peopleRows.length > 0 && !allPeopleNames().some(u => nameKey(u) === nameKey(v));
  }
  window.isContractorPerson = isContractorPerson;

  async function openProfile(name){
    if(!name) return;
    const mineProfile = (nameKey(name) === nameKey(activeUserName()));
    if(!mineProfile && isContractorPerson(name) && typeof openContractorProfile === 'function'){
      openContractorProfile(name);
      return;
    }
    try{ abState.done = null; }catch(e){}
    /* هر بار ورود به کارتابل، کاشی‌ها بسته‌اند؛ مگر از اعلانی که بخش خاصی را می‌خواهد */
    if(!window.__pf3Keep){ pf3Sub.kart = ''; pf3Sub.person = 'pass'; pf3Sub.settings = ''; }
    window.__pf3Keep = false;
    /* کارتابل و ابزارهای مدیریت حالا در خانه‌اند (به شکل صفحه)؛ پروفایل خودِ آدم فقط تنظیمات حساب */
    const pfTab0 = window.__pfTab || ''; window.__pfTab = '';
    const pfPage = window.__pfPage || null; window.__pfPage = null;
    { const pm = document.getElementById('profileModal'); if(pm){ pm.classList.toggle('pg-mode', !!pfPage); if(pfPage){ pm.classList.remove('ds-sheet'); const c0 = pm.firstElementChild; if(c0){ c0.classList.remove('ds-card'); c0.style.transform = ''; } } pm.dataset.pgt = pfPage ? pfPage.t : ''; pm.dataset.pgAt = String(Date.now()); } }
    profileState = {name,
      tab: pfTab0 || (mineProfile ? 'settings' : 'person'),
                    /* کارتابل خودِ شخص همیشه امروز را نشان می‌دهد، نه روزِ مانده در حافظه */
                    date: todayShamsi()};
    document.getElementById('profileTitle').textContent = pfPage ? pfPage.t : 'پروفایل ' + name;
    document.getElementById('profileModal').classList.add('pf2');
    document.getElementById('profileModal').hidden = false;
    renderProfile();
  }

  const adminBadge = n => isAdminName(n)
    ? '<span class="pill" style="background:var(--ink);color:var(--surface);">ادمین</span>' : roleTagHtml(n);

  const WARN_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" '
    + 'stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">'
    + '<path d="M12 3.5l8.5 15H3.5z"/><path d="M12 9.5v4M12 16h.01"/></svg>';

  const PF_TAB_ICON = {
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M3 12h2.5M18.5 12H21M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>',
    reports:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l5 5v13a1 1 0 01-1 1H6a1 1 0 01-1-1V4a1 1 0 011-1z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
    tasks:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7l2.5 2.5L11 5M4 17l2.5 2.5L11 15M14 7h6M14 17h6"/></svg>',
    mgreport: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5l8.5 15H3.5z"/><path d="M12 9.5v4M12 16h.01"/></svg>',
    general:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20V9M9 20V4M15 20v-8M21 20v-5"/></svg>',
    kart:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 7.5h17v12a1 1 0 01-1 1h-15a1 1 0 01-1-1z"/><path d="M8.5 7.5V5a1 1 0 011-1h5a1 1 0 011 1v2.5M3.5 12.5h17M10.5 12.5v2h3v-2"/></svg>',
    msgs:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 12a8 8 0 01-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1120.5 12z"/></svg>'
  };

  const PF_LV_NAME = LEVEL_SHORT;   /* نام سطح‌ها فقط از LEVEL_DEF */
  const PF_I = {
    cam:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
    msg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 12a8 8 0 01-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1120.5 12z"/></svg>',
    copy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 9h11v11H9z"/><path d="M15 9V4H4v11h5"/></svg>',
    prev:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
    next:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
    user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5c.8-4 3.8-6.2 7.5-6.2s6.7 2.2 7.5 6.2"/></svg>',
    edit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
    help:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 014.8.9c0 1.7-2.4 2.2-2.4 3.6M12 17.2h.01"/></svg>',
    swap:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h11l-3-3M17 17H6l3 3"/></svg>',
    out:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10"/></svg>',
    mega:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v4h3l6 4V6L7 10z"/><path d="M16.5 9a4 4 0 010 6M19 6.5a7.5 7.5 0 010 11"/></svg>',
    log:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7v5l3 2"/><path d="M3.5 12a8.5 8.5 0 101.8-5.2M3 4v4h4"/></svg>',
    shield:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6z"/></svg>',
    act:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l5 5v13H6z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>'
  };
  /* سربرگ پروفایل v2: نوار رنگی، آواتار بزرگ، نقش و سطح، و چهار عدد
     کلیدی همان روز. تب‌ها زیرش می‌چسبند. */
  /* ====== تنظیمات شخصی، بخش‌بندی‌شده ======
     پروفایل · ظاهر · اعلان‌ها · شروع کار · حساب · دربارهٔ سامانه.
     همهٔ ترجیحات روی همین دستگاه ذخیره می‌شوند (upref). */
  const ST2_I = {
    sun:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1 1M17.4 17.4l1 1M18.4 5.6l-1 1M6.6 17.4l-1 1"/></svg>',
    txt:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 18l5-12 5 12M5.8 14h6.4"/><path d="M15 18l3-7 3 7M15.9 16h4.2"/></svg>',
    mo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l2-5 4 10 2-5h6"/></svg>',
    snd:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11"/></svg>',
    bell:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M18 9a6 6 0 10-12 0c0 6.5-2.5 8-2.5 8h17S18 15.5 18 9"/><path d="M13.7 20.5a2 2 0 01-3.4 0"/></svg>',
    badge:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5.5" width="15" height="15" rx="4"/><circle cx="18" cy="6" r="3" fill="currentColor" stroke="none"/></svg>',
    home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11l8-6.5 8 6.5V20H4z"/><path d="M10 20v-5h4v5"/></svg>',
    deck:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="6" width="12" height="14" rx="2.5"/><path d="M18.5 8.5c1 .4 1.5 1.2 1.5 2.2V18"/></svg>',
    info:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.5"/></svg>',
    ref:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 11-2.4-5.7"/><path d="M20 4v5h-5"/></svg>'
  };
  /* ====== حالت نمایش دسکتاپ ====== */
  const VM_I = {
    studio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4" width="19" height="15" rx="2.5"/><path d="M16 4v15M5.5 8h7M5.5 11.5h7M5.5 15h4"/></svg>',
    classic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2.5" width="10" height="19" rx="2.6"/><path d="M10.5 18.5h3M9.5 7h5M9.5 10h5M9.5 13h3"/></svg>'
  };
  const VM_T = {studio: ['استودیو', 'میز کار گسترده با ستون کناری و چند ستون'], classic: ['کلاسیک', 'یک ستون فشرده، مثل گوشی']};
  function vmMode(){ return (window.__vm && window.__vm.mode) || 'studio'; }
  function vmWide(){ try{ return (window.__vmMM || window.matchMedia)('(min-width:1180px)').matches; }catch(e){ return window.innerWidth >= 1180; } }
  function vmSet(m){
    if(m !== 'classic') m = 'studio';
    if(m === vmMode()) return;
    try{ localStorage.setItem('siteLogM.vm.v1', m); }catch(e){}
    const de = document.documentElement; de.dataset.vmTo = m; de.classList.add('vm-going');
    setTimeout(() => { try{ location.reload(); }catch(e){} }, uiReduced() ? 0 : 340);
  }
  window.vmSet = vmSet;
  /* کارت انتخاب با پیش‌نمایش کوچک هر حالت */
  function vmCardsHtml(){
    const cur = vmMode();
    const card = m => '<button type="button" class="vm-card vm-' + m + (cur === m ? ' on' : '') + '" data-vmset="' + m + '" role="radio" aria-checked="' + (cur === m) + '">'
      + '<span class="vm-pv" aria-hidden="true">' + (m === 'studio'
          ? '<i class="vp-side"></i><i class="vp-main"><u></u><u></u><u></u><u class="w"></u></i>'
          : '<i class="vp-col"><u class="t"></u><u></u><u></u><u></u></i>') + '</span>'
      + '<span class="vm-tx"><b>' + VM_I[m] + VM_T[m][0] + '</b><small>' + VM_T[m][1] + '</small></span>'
      + '<span class="vm-ck" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span></button>';
    return '<span class="vm-cards" role="radiogroup" aria-label="حالت نمایش">' + card('studio') + card('classic') + '</span>';
  }
  function vmSettingsLine(){
    return '';
    return '<div class="st2-ln col vm-ln"><span class="ic">' + VM_I[vmMode()] + '</span><span class="stx"><b>حالت نمایش</b><small>فقط روی همین رایانه؛ با انتخاب، صفحه یک لحظه تازه می‌شود</small></span>' + vmCardsHtml() + '</div>';
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-vmset]'); if(!b) return; e.preventDefault(); e.stopPropagation();
    const m = b.dataset.vmset === 'toggle' ? (vmMode() === 'classic' ? 'studio' : 'classic') : b.dataset.vmset;
    const g = b.closest('.vm-cards, .sbf-vm'); if(g) g.querySelectorAll('[data-vmset]').forEach(x => { const on = x.dataset.vmset === m; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });
    if(g) g.dataset.cur = m;
    vmSet(m); }, true);
  /* کلاسیک روی رایانه: دکمهٔ کوچک برگشت به استودیو، گوشهٔ پایین */
  (function(){ if(vmMode() !== 'classic' || !vmWide()) return; const go = () => { if(document.getElementById('vmBack')) return; const b = document.createElement('button'); b.type = 'button'; b.id = 'vmBack'; b.dataset.vmset = 'studio'; b.title = 'برگشت به حالت استودیو';
      b.innerHTML = VM_I.studio + '<span>استودیو</span>'; document.body.appendChild(b); }; if(document.body) go(); else document.addEventListener('DOMContentLoaded', go); })();
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-pmlang]'); if(!b) return; e.preventDefault(); e.stopPropagation(); if(b.dataset.pmlang !== (window.pmLang || 'fa') && window.pmSetLang) window.pmSetLang(b.dataset.pmlang); }, true);
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button[data-ui2p]'); if(!b) return; e.preventDefault(); e.stopPropagation();
    const v = b.dataset.ui2p, H = document.documentElement; H.classList.toggle('ui2', v !== '0'); if(v !== '0') H.dataset.ui2p = v; else delete H.dataset.ui2p;
    try{ localStorage.setItem('siteLogM.themeUi2', v); }catch(er){}
    b.parentElement.querySelectorAll('button').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', String(on)); }); }, true);
  document.addEventListener('click', async e => { const b = e.target.closest && e.target.closest('[data-ui2def]'); if(!b) return; e.preventDefault(); e.stopPropagation(); if(!isAdminUser()) return;
    const H = document.documentElement, v = H.classList.contains('ui2') ? (H.dataset.ui2p || 'b') : '0'; b.disabled = true;
    try{ const L = await fxList(RULES_K, true); const x = (L || []).find(r => r.id === 'cfg'); const cur = Object.assign({}, (x && x.o && x.o.v) || {}); cur.ui2Def = v;
      await fxPut(RULES_K, 'cfg', {v: cur, by: activeUserName(), at: Date.now()}); Object.assign(window.__pmRules, cur);
      try{ localStorage.setItem('siteLogM.rules.' + pjHdrId(), JSON.stringify(cur)); }catch(er){}
      shrToast('ظاهر فعلی پیش‌فرض این پروژه شد'); try{ b.closest('.st2-line, .st-line, div').querySelectorAll('[data-ui2p]').forEach(x => x.classList.toggle('def', x.dataset.ui2p === v)); }catch(er){} }
    catch(err){ showDialog('err', 'ذخیره نشد', friendlyErr(err)); } b.disabled = false; }, true);
  function stSeg(key, cur, opts){
    return '<span class="st2-seg" role="radiogroup">' + opts.map(([v, t]) =>
      '<button type="button" role="radio" aria-checked="' + (String(cur) === String(v)) + '" class="' + (String(cur) === String(v) ? 'on' : '')
      + '" data-stp="' + key + '|' + v + '">' + t + '</button>').join('') + '</span>';
  }
  function stTog(key, on, dis){
    return '<button type="button" class="st2-tog' + (on ? ' on' : '') + '" role="switch" aria-checked="' + !!on + '" data-stt="' + key + '"' + (dis ? ' disabled' : '') + '><i></i></button>';
  }
  function stLine(ic, t, d, ctl, col){
    return '<div class="st2-ln' + (col ? ' col' : '') + '"><span class="ic">' + ic + '</span><span class="stx"><b>' + t + '</b>'
      + (d ? '<small>' + d + '</small>' : '') + '</span>' + ctl + '</div>';
  }
  /* ====== اعلان (Web Push) ======
     گوشی یا رایانه حتی وقتی سامانه بسته است اعلان می‌گیرد. اشتراک هر دستگاه
     از راه تابع امن پایگاه‌داده به نام همان کاربرِ واردشده ثبت می‌شود و جدولش
     برای کلید عمومی کاملاً بسته است. ارسال با تابع push روی Supabase است؛
     کلیدهای VAPID فقط همان‌جا (Secrets) هستند. متن پیام‌های خصوصی هرگز در
     اعلان نمی‌آید؛ فقط «پیام تازه از …». با خروج یا تغییر کاربر، اشتراک این
     دستگاه پاک می‌شود. */
  const PUSH_FN = () => SUPA_URL + '/functions/v1/push';
  const pushIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const pushStandalone = () => { try{ return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; }catch(e){ return false; } };
  const pushOk = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && window.isSecureContext === true;
  function pushHint(){
    if(pushIOS() && !pushStandalone()) return 'روی آیفون: اول «افزودن به صفحهٔ اصلی» و بعد از همان آیکون باز کنید';
    if(!pushOk()) return 'این مرورگر پشتیبانی نمی‌کند';
    if(Notification.permission === 'denied') return 'مرورگر اجازه نداده؛ از تنظیمات مرورگر باز کنید';
    return 'پیام‌ها، تلنگرها و موعدها روی صفحهٔ قفل این دستگاه';
  }
  async function pushReg(){
    const r = await navigator.serviceWorker.getRegistration('./');
    return r || navigator.serviceWorker.register('sw.js', {scope: './'});
  }
  /* سرویس‌ورکر برای همه (نه فقط اعلان): صفحه بار بعد بی‌انتظارِ شبکه باز می‌شود */
  try{ if('serviceWorker' in navigator && /^https:/.test(location.protocol)) window.addEventListener('load', () => setTimeout(() => { navigator.serviceWorker.register('sw.js', {scope: './'}).then(r => { try{ r.update(); }catch(e){} }).catch(() => {}); }, 3000)); }catch(e){}
  async function pushSubNow(){
    if(!pushOk()) return null;
    try{ const r = await navigator.serviceWorker.getRegistration('./'); return r ? await r.pushManager.getSubscription() : null; }catch(e){ return null; }
  }
  const pushB64 = b => { const p = '='.repeat((4 - b.length % 4) % 4); const r = atob((b + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(r, c => c.charCodeAt(0)); };
  async function pushSave(sub){
    try{ await supaFetchRaw('rpc/pm_push_sub', {method:'POST', prefer:'return=representation', body:{p_sub: sub.toJSON(), p_ua: navigator.userAgent.slice(0, 200)}}); }
    catch(e){ if(/pm_push_sub|404|PGRST202/.test(String(e.message || e.body || ''))) throw new Error('جدول اعلان‌ها هنوز در پایگاه‌داده ساخته نشده (فایل push.sql).'); throw e; }
  }
  async function pushEnable(){
    if(pushIOS() && !pushStandalone()) throw new Error('روی آیفون اعلان فقط وقتی کار می‌کند که سامانه را با «افزودن به صفحهٔ اصلی» نصب کنید و از همان آیکون باز کنید (iOS 16.4 به بعد).');
    if(!pushOk()) throw new Error('این مرورگر از اعلان پشتیبانی نمی‌کند.');
    const perm = await Notification.requestPermission();
    if(perm !== 'granted') throw new Error('اجازهٔ اعلان داده نشد. از تنظیمات مرورگر یا گوشی، اعلان این سایت را روشن کنید.');
    let key = '';
    try{
      const r = await fetch(PUSH_FN(), {headers:{'apikey': SUPA_KEY, 'Authorization': 'Bearer ' + SUPA_KEY}});
      const j = r.ok ? await r.json() : null; key = j && j.key || '';
    }catch(e){}
    if(!key) throw new Error('سرویس اعلان هنوز روی سرور راه‌اندازی نشده (تابع push و کلیدهای VAPID در Supabase).');
    const reg = await pushReg();
    await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if(sub && sub.options && sub.options.applicationServerKey){
      const a = new Uint8Array(sub.options.applicationServerKey), b = pushB64(key);
      if(a.length !== b.length || a.some((x, i) => x !== b[i])){ try{ await sub.unsubscribe(); }catch(e){} sub = null; }
    }
    if(!sub){
      try{ sub = await reg.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: pushB64(key)}); }
      catch(e){ throw new Error('مرورگر اشتراک اعلان را نپذیرفت. اعلان این سایت را در تنظیمات مرورگر یا گوشی روشن کنید و دوباره بزنید.'); }
    }
    await pushSave(sub);
    try{ localStorage.setItem('siteLogM.pushFor.v1', nameKey(activeUserName())); }catch(e){}
    try{ shrToast('اعلان روی این دستگاه فعال شد'); }catch(e){}
    pushTest().catch(() => {});
  }
  async function pushDisable(silent){
    const sub = await pushSubNow();
    if(sub){
      const ep = sub.endpoint;
      try{ await sub.unsubscribe(); }catch(e){}
      try{ if(window.pmTok && window.pmTok()) await supaFetchRaw('rpc/pm_push_unsub', {method:'POST', prefer:'return=representation', body:{p_endpoint: ep}}); }catch(e){}
    }
    try{ localStorage.removeItem('siteLogM.pushFor.v1'); }catch(e){}
    if(!silent){ try{ shrToast('اعلان این دستگاه خاموش شد'); }catch(e){} }
  }
  async function pushTest(){
    await fetch(PUSH_FN(), {method:'POST', headers:{'apikey': SUPA_KEY, 'Authorization': 'Bearer ' + SUPA_KEY, 'Content-Type': 'application/json', 'x-pm-token': window.pmTok ? window.pmTok() : ''}, body: JSON.stringify({action: 'test'})});
  }
  async function pushPaint(){
    const on = !!(await pushSubNow());
    document.querySelectorAll('[data-stt="push"]').forEach(b => { b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
  }
  window.pushPaint = pushPaint;
  /* هر بار باز شدن سامانه: اشتراک موجود با نام کاربر فعلی هماهنگ می‌شود؛
     اگر کاربر دیگری وارد شده، اشتراک قبلی پاک می‌شود */
  async function pushSync(){
    const sub = await pushSubNow(); if(!sub) return;
    const me = activeUserName();
    let was = ''; try{ was = localStorage.getItem('siteLogM.pushFor.v1') || ''; }catch(e){}
    if(!me || (was && was !== nameKey(me))){ await pushDisable(true); return; }
    try{ await pushSave(sub); localStorage.setItem('siteLogM.pushFor.v1', nameKey(me)); }catch(e){}
  }
  window.pushSync = pushSync;
  window.pushDrop = () => pushDisable(true);
  function pushOpen(o){
    try{
      o = String(o || '');
      if(o.indexOf('msg:') === 0){ openMessages(o.slice(4)); return; }
      const b = document.getElementById('bellBtn'); if(b) b.click();
    }catch(e){}
  }
  try{
    if('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', ev => {
      const d = ev.data || {};
      if(d.pmPush){ try{ refreshBadges(true); }catch(e){} }
      if(d.pmPushOpen) pushOpen(d.open);
    });
    const hm = location.hash.match(/pm-open=([^&]+)/);
    if(hm){ const v = decodeURIComponent(hm[1]); history.replaceState(null, '', location.pathname + location.search); setTimeout(() => pushOpen(v), 2500); }
  }catch(e){}

  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('#profileBody .st2-nav [data-st2go]'); if(!b) return;
    const bd = document.getElementById('profileBody'), i = b.dataset.st2go;
    { const q = bd.querySelector('#st2Q'); if(q && q.value){ q.value = ''; try{ stSearch(''); }catch(e){} } }
    bd.querySelectorAll('.st2-nav [data-st2go]').forEach(x => x.classList.toggle('on', x === b));
    bd.querySelectorAll('.st2 > [data-st2s]').forEach(d => { const on = d.dataset.st2s === i; d.classList.toggle('st2-cur', on); if(on) d.open = true; });
    const st = bd.querySelector('.st2'); if(st) st.scrollTop = 0;
  });
  /* تنظیمات: جست‌وجو در همهٔ گروه‌ها (نوشتن یک کلمه، فقط ردیف‌های مرتبط می‌مانند) */
  const stNorm = s => String(s || '').replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[‌\s]+/g, ' ').trim().toLowerCase();
  function stSearch(q){
    const st = document.querySelector('#profileBody .st2'); if(!st) return;
    const k = stNorm(q); st.classList.toggle('st2-srch', !!k); let any = 0;
    st.querySelectorAll(':scope > details[data-st2s]').forEach(d => {
      const tHit = !!k && stNorm((d.querySelector('summary') || {}).textContent).indexOf(k) !== -1; let n = 0;
      d.querySelectorAll(':scope > .st2-box > *').forEach(r => { const hit = !k || tHit || stNorm(r.textContent).indexOf(k) !== -1; r.classList.toggle('st2-nohit', !hit); if(hit) n++; });
      d.classList.toggle('st2-nohit', !!k && !n); if(k && n){ d.open = true; any++; } });
    const e = st.querySelector('.st2-qe'); if(e) e.hidden = !k || !!any;
  }
  document.addEventListener('input', e => { if(e.target && e.target.id === 'st2Q') stSearch(e.target.value); });
  /* وضعیت سامانه: اتصال، پاسخ سرور، صف ارسال، تازگی داده و فضای دستگاه */
  async function stHealthFill(){
    const el = document.querySelector('#profileBody [data-st2hl]'); if(!el) return;
    const I = []; const it = (c, t, v) => I.push('<div class="st2-hi ' + c + '"><i></i><span>' + t + '</span><b>' + v + '</b></div>');
    const on = navigator.onLine; it(on ? 'ok' : 'bad', 'اینترنت', on ? 'وصل' : 'قطع');
    let ms = null; if(on){ const t0 = performance.now(); try{ await supaFetch('lists?select=kind&limit=1'); ms = Math.max(1, Math.round(performance.now() - t0)); }catch(e){ ms = -1; } }
    it(ms == null ? 'mut' : ms < 0 ? 'bad' : ms > 1500 ? 'wr' : 'ok', 'پاسخ سرور', ms == null ? '—' : ms < 0 ? 'پاسخ نداد' : toFa(ms) + ' میلی‌ثانیه');
    let q = 0; try{ q = oqGet().length; }catch(e){} it(q ? 'wr' : 'ok', 'صف ارسال', q ? toFa(q) + ' ثبت منتظر' : 'خالی');
    let bt = 0; try{ bt = bundleCache.t; }catch(e){} if(bt){ const m = Math.round((Date.now() - bt) / 60000); it(m > 30 ? 'wr' : 'ok', 'آخرین دریافت داده', m < 1 ? 'همین حالا' : toFa(m) + ' دقیقه پیش'); }
    try{ if(navigator.storage && navigator.storage.estimate){ const s = await navigator.storage.estimate(); if(s && s.usage != null) it('mut', 'فضای این دستگاه', toFa(Math.round(s.usage / 1048576 * 10) / 10) + ' مگابایت'); } }catch(e){}
    let sw = false; try{ sw = !!(navigator.serviceWorker && navigator.serviceWorker.controller); }catch(e){} it(sw ? 'ok' : 'mut', 'کار بدون اینترنت', sw ? 'آماده' : 'فعال نیست');
    if(el.isConnected) el.innerHTML = '<h5>وضعیت سامانه روی این دستگاه</h5>' + I.join('');
  }
  function stPersonalHtml(name, me, row){
    /* هر گروه یک ردیف تاشو؛ با لمس باز می‌شود و تنظیمات همان گروه را نشان می‌دهد */
    const ST_G = {'پروفایل':['M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0','نام، عکس و شمارهٔ تماس'], 'ظاهر':['M12 3v2M12 19v2M5 12H3M21 12h-2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M6.3 17.7l1.4-1.4M16.3 7.7l1.4-1.4M12 8a4 4 0 100 8 4 4 0 000-8z','زبان، پوسته، اندازهٔ نوشته، حرکت و نما'],
      'اعلان‌ها':['M6 16V11a6 6 0 0112 0v5l1.5 2h-15zM10 20a2 2 0 004 0','صدا، اعلان گوشی و عدد روی آیکون'], 'شروع کار':['M5 12h14M13 6l6 6-6 6','صفحهٔ آغاز و کارت‌های روز'],
      'حساب':['M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z','راهنما، تغییر کاربر و خروج'], 'دربارهٔ سامانه':['M12 8h.01M11 12h1v5h1M12 3a9 9 0 100 18 9 9 0 000-18z','نسخه و بارگذاری دوباره']};
    const stNav = [];
    const sec = (t, body) => { const g = ST_G[t] || ['', ''], op = t === 'پروفایل'; stNav.push([t, g]);
      return '<details class="st2-sec st2-g' + (op ? ' st2-cur' : '') + '" data-st2s="' + (stNav.length - 1) + '"' + (op ? ' open' : '') + '><summary class="st2-gs"><span class="st2-gi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' + g[0] + '"/></svg></span>'
        + '<span class="st2-gt"><b>' + t + '</b>' + (g[1] ? '<small>' + g[1] + '</small>' : '') + '</span><i class="st2-gc">' + PF_I.next + '</i></summary><div class="pf2-list st2-box">' + body + '</div></details>'; };
    let theme = 'auto'; try{ theme = localStorage.getItem('siteLogM.theme.v1') || 'auto'; }catch(e){}
    const nOk = 'Notification' in window;
    const nPerm = nOk ? Notification.permission : 'denied';
    let h = '<div class="st2">';
    h += sec('پروفایل',
        row('pfAva', PF_I.cam, avatarOf(name) ? 'تغییر عکس پروفایل' : 'افزودن عکس پروفایل', 'عکس برای همه دیده می‌شود')
      + (me ? row('pfName', PF_I.edit, 'نام نمایشی', esc(name) + (roleOf(name) ? ' · ' + esc(roleOf(name)) : '')) : '')
      + (function(){ let f = null; try{ f = window.onbPrfOf ? window.onbPrfOf(name) : null; }catch(e){} const sum = f ? [f.disc, f.deg, f.nez && f.nez !== 'ندارد' ? 'نظام مهندسی ' + f.nez : '', f.org, f.exp ? toFa(f.exp) + ' سال سابقه' : ''].filter(Boolean).join(' · ') : '';
          if(me) return row('pfPrf', PF_I.user, 'اطلاعات من در این پروژه', sum ? esc(sum) : '<em>تکمیل نشده — رشته، مدرک، پروانه، جایگاه و تیم</em>');
          return ''; })()
      + (me ? (function(){ const o = sphOf(name); return row('pfPhone', CTC_I.tel, 'شمارهٔ تماس من', o && o.ok ? toFa(o.p) + ' · ' + (o.sh ? 'همکاران می‌بینند' : 'فقط مدیر سامانه می‌بیند') : o && o.pend ? '<em class="sph-pd">شمارهٔ پیشنهادی منتظر تأیید شما</em>' : 'ثبت نشده؛ با اجازهٔ شما در پروندهٔ نیروی انسانی می‌آید'); })() : ''));
    if(!me) return h + '</div>';
    h = h.replace('<div class="st2">', '<div class="st2"><label class="st2-q"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg><input type="search" id="st2Q" placeholder="جست‌وجو در تنظیمات… مثلاً پوسته، صدا، خروج" autocomplete="off" aria-label="جست‌وجو در تنظیمات"></label><div class="st2-qe" hidden>تنظیمی با این عبارت پیدا نشد.</div>');
    h += sec('ظاهر',
        /* پیش‌نمایش زنده: با هر تغییر پوسته، ظاهر یا اندازهٔ نوشته همین‌جا دیده می‌شود */
        '<div class="st2-pv" aria-hidden="true"><div class="st2-pvw"><div class="st2-pvh"><i></i><b>سامانهٔ پروژه</b><u></u></div><div class="st2-pvb"><div class="st2-pvc"><b>گزارش امروز</b><small>۱۲ ردیف · ۳ عکس</small><span><em style="width:68%"></em></span></div><div class="st2-pvc"><b>کارهای باز</b><small>۵ مورد · ۱ بحرانی</small><span><em style="width:40%"></em></span></div><button type="button" tabindex="-1">ثبت تازه</button></div></div><small>پیش‌نمایش زنده</small></div>'
      +         stLine(ST2_I.sun, 'پوسته', '', stSeg('theme', theme, [['auto','خودکار'],['light','روز'],['dark','شب']]), true)
      /* پالت رنگ بخش اصلی ظاهر: نمونهٔ همهٔ پالت‌ها همین‌جا؛ با یک لمس روی همین دستگاه عوض می‌شود. «همهٔ پالت‌ها» پیش‌نمایش کامل (و برای مدیر، پیش‌فرض پروژه) */
      + stLine(ST2_I.sun, 'پالت رنگ', 'فقط برای خودت، روی همین دستگاه · <b dir="ltr" data-palnm="1">' + esc(String((window.PAL_NAMES || {})[window.palEff ? window.palEff() : ''] || 'Classic')) + '</b>', (window.palSwHtml ? window.palSwHtml() : '')
          + '<button type="button" class="mini" data-palopen="1">همهٔ پالت‌ها</button>', true)
      + stLine(ST2_I.txt, 'اندازهٔ نوشته‌ها', 'روی همین دستگاه', stSeg('zoom', upref('zoom'), [['s','ریز'],['m','معمولی'],['l','درشت'],['xl','خیلی درشت']]), true)
      + stLine(ST2_I.txt, 'زبان / Language', 'فارسی یا انگلیسی؛ روی همین دستگاه، با انتخاب صفحه تازه می‌شود', '<span class="st2-seg" role="radiogroup">' + [['fa','فارسی'],['en','English']].map(([v, t]) => '<button type="button" role="radio" aria-checked="' + ((window.pmLang || 'fa') === v) + '" class="' + ((window.pmLang || 'fa') === v ? 'on' : '') + '" data-pmlang="' + v + '">' + t + '</button>').join('') + '</span>', true)
      + vmSettingsLine()
      + stLine(ST2_I.mo, 'حرکت و انیمیشن', 'خاموش: صفحه‌ها بی‌حرکت و سریع‌تر عوض می‌شوند', stTog('motion', upref('motion') !== false))
      + stLine(ST2_I.home, 'نمای میز کار و اسناد', 'فهرستی یا کاشی؛ «پیش‌فرض» همان است که ادمین برای همه گذاشته', stSeg('layout', upref('layout') || '', [['','پیش‌فرض'],['auto','خودکار'],['list','فهرستی'],['tiles','کاشی']]), true)
      + ((() => { try{ return isAdminUser(); }catch(e){ return false; } })() ? stLine(ST2_I.home, 'پیش‌فرض نما برای همه', 'فقط ادمین؛ برای کسانی که خودشان انتخاب نکرده‌اند', stSeg('layoutAll', layDef(), [['auto','خودکار'],['list','فهرستی'],['tiles','کاشی']]), true) : ''));
    h += sec('اعلان‌ها',
        stLine(ST2_I.snd, 'صدای پیام و اعلان تازه', 'یک صدای کوتاه و آرام', stTog('sound', upref('sound')))
      + stLine(ST2_I.bell, 'اعلان روی گوشی یا رایانه', nOk ? (nPerm === 'denied' ? 'مرورگر اجازه نداده؛ از تنظیمات مرورگر باز کنید' : 'وقتی سامانه باز است ولی در صفحهٔ دیگری هستید') : 'این مرورگر پشتیبانی نمی‌کند', stTog('sysn', upref('sysn') && nPerm === 'granted', !nOk || nPerm === 'denied'))
      + stLine(ST2_I.bell, 'اعلان حتی وقتی سامانه بسته است', pushHint(), '<span class="st2-push" data-push-slot>' + stTog('push', false, !pushOk()) + '</span>')
      + ('setAppBadge' in navigator ? stLine(ST2_I.badge, 'عدد روی آیکون برنامه', 'تعداد خوانده‌نشده‌ها روی آیکون صفحهٔ اصلی', stTog('badge', upref('badge'))) : ''));
    h += sec('شروع کار',
        stLine(ST2_I.home, 'صفحهٔ آغاز', 'بعد از باز کردن سامانه', stSeg('start', upref('start'), [['home','خانه'],['tasks','میز کار'],['admin','اسناد'],['view','گزارش‌ها']]), true)
      + stLine(ST2_I.deck, 'کارت‌های فعالیت در اولین ورود روز', 'هر روز یک بار، اگر کاری باز باشد', stTog('deck', upref('deck'))));
    h += sec('حساب',
        row('pfTour', PF_I.help, 'راهنمای برنامه', 'معرفی بخش‌ها و راهنمای گام‌به‌گام')
      + ((() => { let M = []; try{ M = window.accSecMgrOf ? window.accSecMgrOf(activeUserName()) : []; }catch(e){} return M.length ? row('pfSecTeam', PF_I.shield, 'تیم بخش‌های من', 'مدیر ' + toFa(M.length) + ' بخش هستید؛ افراد هر سمت را تعیین کنید') : ''; })())
      + (!appInstalled() ? row('pfInstall', A2HS_ICON, 'افزودن به صفحهٔ اصلی', 'سامانه مثل یک برنامه روی گوشی باز می‌شود') : '')
      + row('pfSwitch', PF_I.swap, 'تغییر کاربر', 'ورود با نام دیگری روی همین دستگاه')
      + row('pfLogoutAll', PF_I.out, 'خروج از همهٔ دستگاه‌ها', 'همهٔ نشست‌های دیگر شما بسته می‌شود')
      + row('pfLogout', PF_I.out, 'خروج از حساب', 'نام شما از این دستگاه پاک می‌شود', 'danger'));
    const bld = String((document.querySelector('meta[name="pm-build"]') || {}).content || '');
    const bTxt = bld.length >= 12 ? toFa(bld.slice(0,4) + '/' + bld.slice(4,6) + '/' + bld.slice(6,8) + ' — ' + bld.slice(8,10) + ':' + bld.slice(10,12)) : '';
    h += sec('دربارهٔ سامانه',
        '<div class="st2-hl" data-st2hl><div class="st2-hi mut"><i></i><span>وضعیت سامانه</span><b>در حال بررسی…</b></div></div>'
      +         stLine(ST2_I.info, 'نسخهٔ فعلی', bTxt ? 'ساخت ' + bTxt + ' (UTC)' : '', '')
      + row('stReload', ST2_I.ref, 'بارگذاری نسخهٔ تازه', 'اگر چیزی درست نمایش داده نمی‌شود')
      + ((() => { try{ return isAdminUser(); }catch(e){ return false; } })() ? row('stVer', ST2_I.ref, 'نسخه‌های قبلی سایت', window.__pmArch ? 'اکنون نسخهٔ قبلی باز است' : 'برگشت به نسخهٔ قبل، برای خودتان یا همه') : ''));
    /* رومیزی پهن — منوی بخش‌ها در ستون شناسنامه، محتوای همان بخش در ستون اصلی */
    h += '</div><nav class="st2-nav" aria-label="بخش‌های تنظیمات">' + stNav.map(([t, g], i) => '<button type="button" class="st2-nb' + (i ? '' : ' on') + '" data-st2go="' + i + '"><span class="st2-gi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' + g[0] + '"/></svg></span><span class="st2-gt"><b>' + t + '</b>' + (g[1] ? '<small>' + g[1] + '</small>' : '') + '</span></button>').join('') + '</nav>';
    return h;
  }


  /* ====== نسخه‌های قبلی سایت (فقط ادمین) ====== */
  const PMV_K = 'نسخهٔ سایت';
  const pmvTxt = b => { b = String(b || ''); if(b.length < 12) return b; try{ const d = new Date(Date.UTC(+b.slice(0,4), +b.slice(4,6) - 1, +b.slice(6,8), +b.slice(8,10), +b.slice(10,12))); return toFa(isoFa(d.toISOString().slice(0, 10))) + ' · ' + d.toLocaleTimeString('fa-IR', {hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Tehran'}); }catch(e){ return b; } };
  window.pmvTxt = pmvTxt;
  const pmvLS = (k, v) => { try{ if(v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); }catch(e){} };
  /* پین سراسری: بعد از ورود یک بار (و هر ۱۰ دقیقه) خوانده و رونوشتش نگه داشته می‌شود */
  async function pmvSync(){
    try{ const L = await fxList(PMV_K, true); const x = (L || []).find(r => r.id === 'all'); const b = x && x.o && x.o.b ? String(x.o.b) : '';
      const old = (function(){ try{ return localStorage.getItem('siteLogM.pinAll') || ''; }catch(e){ return ''; } })();
      if(b !== old){ pmvLS('siteLogM.pinAll', b || null);
        let me = ''; try{ me = localStorage.getItem('siteLogM.pin') || ''; }catch(e){}
        if(!me && window.__pmPinGo) window.__pmPinGo(b); } }catch(e){}
  }
  setTimeout(() => { pmvSync(); setInterval(pmvSync, 600000); }, 6000);
  async function pmVerOpen(){
    const m = fxModal('pmvM', 'نسخه‌های قبلی سایت', 'اگر نسخهٔ تازه مشکلی داشت، یک نسخهٔ قبلی را باز کنید؛ داده‌ها همان است و فقط ظاهر و رفتار برنامه برمی‌گردد', '<div class="fx-wait">در حال دریافت…</div>', true);
    const B = m.querySelector('.fx-bd'); let L = [];
    try{ const r = await fetch(new URL('v/list.json', document.baseURI).href + '?t=' + Date.now(), {cache: 'no-store'}); if(r.ok) L = await r.json(); }catch(e){}
    let all = ''; try{ const R = await fxList(PMV_K, true); const x = (R || []).find(q => q.id === 'all'); all = x && x.o ? String(x.o.b || '') : ''; }catch(e){}
    const me = (function(){ try{ return localStorage.getItem('siteLogM.pin') || ''; }catch(e){ return ''; } })();
    const cur = window.__pmArch || String((document.querySelector('meta[name="pm-build"]') || {}).content || '');
    
    const paint = () => {
      B.innerHTML = '<div class="pmv-now"><b>اکنون: ' + (window.__pmArch ? 'نسخهٔ ' + esc(pmvTxt(cur)) : 'آخرین نسخه') + '</b>'
        + '<small>' + (all ? 'برای همه روی نسخهٔ ' + esc(pmvTxt(all)) + ' گذاشته شده' : 'همه آخرین نسخه را می‌بینند') + (me && me !== 'latest' ? ' · خودتان: ' + esc(pmvTxt(me)) : '') + '</small>'
        + '<span>' + (me && me !== 'latest' || window.__pmArch ? '<button type="button" class="mini go" data-pmv="me|">برگشت به آخرین نسخه (من)</button>' : '') + (all ? '<button type="button" class="mini" data-pmv="all|">برداشتن برای همه</button>' : '') + '</span></div>'
        + (L.length ? '<div class="pmv-l">' + L.map((x, i) => { const b = String(x.b), on = b === cur;
            return '<div class="pmv-r' + (on ? ' on' : '') + '"><div><b>' + esc(pmvTxt(b)) + (i === 0 ? ' <em>آخرین</em>' : '') + (b === all ? ' <em class="a">برای همه</em>' : '') + '</b><small>' + esc(x.m || '') + '</small></div>'
              + (i === 0 ? '' : '<span><button type="button" class="mini" data-pmv="me|' + esc(b) + '">فقط برای من</button><button type="button" class="mini go" data-pmv="all|' + esc(b) + '">برای همه</button></span>') + '</div>'; }).join('') + '</div>'
          : '<div class="fx-e">هنوز نسخهٔ بایگانی‌شده‌ای نیست؛ از انتشار بعدی، هر نسخه این‌جا می‌آید.</div>')
        + '<small class="wx-nt">نسخهٔ قبلی فقط ظاهر و رفتار برنامه را برمی‌گرداند؛ داده‌ها، اسناد و گزارش‌ها همان است. «برای همه» تا وقتی برداشته نشود برای همهٔ کاربران باز می‌شود.</small>';
      B.querySelectorAll('[data-pmv]').forEach(bt => bt.onclick = async () => { const [who, b] = bt.dataset.pmv.split('|');
        if(who === 'me'){ pmvLS('siteLogM.pin', b || 'latest'); window.__pmPinGo(b) || location.reload(); return; }
        if(b && !(await askConfirm('همه به نسخهٔ قبلی بروند؟', 'همهٔ کاربران از باز کردن بعدی، نسخهٔ ' + pmvTxt(b) + ' را می‌بینند تا وقتی آن را بردارید.', 'برای همه'))) return;
        bt.disabled = true;
        try{ await fxPut(PMV_K, 'all', {b: b || '', by: activeUserName(), at: Date.now()}); }catch(e){ bt.disabled = false; showDialog('warn', 'ثبت نشد', lastServerError || 'دوباره تلاش کنید.'); return; }
        all = b || ''; pmvLS('siteLogM.pinAll', all || null); pmvLS('siteLogM.pin', null);
        if(!window.__pmPinGo(all)) paint(); }); };
    paint();
  }
  window.pmVerOpen = pmVerOpen;
  /* ====== شمارهٔ تماس نیروهای پروژه ======
     هر کس خودش شماره‌اش را ثبت و تأیید می‌کند و خودش تصمیم می‌گیرد همکاران ببینند یا نه.
     مدیر سامانه می‌تواند شماره‌ای پیشنهاد کند، ولی تا خود فرد تأیید نکند جایی نشان داده نمی‌شود.
     جای ذخیره: lists با نوع «پرسنل — تماس» و مقدار «نام¦{p, ok, sh, pend, by}» */
  const SPH_KIND = 'پرسنل — تماس';
  const sph = new Map();
  try{ (JSON.parse(localStorage.getItem('siteLogM.sph.v1') || '[]') || []).forEach(o => { if(o && o.n) sph.set(nameKey(o.n), o); }); }catch(e){}
  function sphLoad(lists){
    sph.clear();
    (lists[SPH_KIND] || []).forEach(v => { const i = String(v).indexOf('¦'); if(i < 1) return;
      try{ const o = JSON.parse(String(v).slice(i + 1)) || {}; o.n = String(v).slice(0, i); sph.set(nameKey(o.n), o); }catch(e){} });
    try{ localStorage.setItem('siteLogM.sph.v1', JSON.stringify(Array.from(sph.values()))); }catch(e){}
  }
  function sphOf(n){ return sph.get(nameKey(n || '')) || null; }
  window.sphOf = sphOf;
  /* شماره‌ای که دیگران می‌بینند: تأییدشده و با اجازهٔ نمایش (مدیر سامانه همهٔ شماره‌های تأییدشده را می‌بیند) */
  function sphShown(n){ const o = sphOf(n); if(!o || !o.ok || !o.p) return ''; let a = false; try{ a = isAdminUser(); }catch(e){}
    return o.sh || a || nameKey(n) === nameKey(activeUserName()) ? o.p : ''; }
  window.sphShown = sphShown;
  async function sphSave(n, o){
    await recDel(SPH_KIND, String(n)).catch(() => {});
    if(o){ const c = {}; ['p','ok','sh','pend','by'].forEach(k => { if(o[k]) c[k] = o[k]; });
      await recPut(SPH_KIND, n, c, 'ignore');
      c.n = n; sph.set(nameKey(n), c); }
    else sph.delete(nameKey(n));
    try{ localStorage.setItem('siteLogM.sph.v1', JSON.stringify(Array.from(sph.values()))); }catch(e){}
    try{ clearNetCache(); }catch(e){}
  }
  const sphValid = p => telOf(p).replace(/^\+/, '').length >= 7;
  /* برگهٔ کوچک ثبت شماره: برای خود فرد (ثبت و تأیید) یا مدیر سامانه (پیشنهاد) */
  function sphSheet(n){
    const o = sphOf(n) || {}, me = nameKey(n) === nameKey(activeUserName());
    let m = document.getElementById('sphModal'); if(m) m.remove();
    m = document.createElement('div'); m.id = 'sphModal'; m.className = 'sph-ov';
    const pv = o.p ? toFa(o.p) : '';
    m.innerHTML = '<div class="sph-box" role="dialog" aria-modal="true" aria-label="شمارهٔ تماس">'
      + '<div class="sph-h"><span class="sph-ic">' + CTC_I.tel + '</span><span><b>' + (me ? 'شمارهٔ تماس من' : 'شمارهٔ تماس ' + esc(n)) + '</b><small>'
      +   (me ? 'فقط با تأیید خودتان ثبت می‌شود' : 'پیشنهاد شما تا تأیید خود ' + esc(n) + ' جایی نشان داده نمی‌شود') + '</small></span>'
      +   '<button type="button" class="sph-x" data-sphx="1" aria-label="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div>'
      + (me && o.pend && !o.ok ? '<div class="sph-pnd"><b>' + esc(o.by || 'مدیر سامانه') + ' این شماره را برای شما ثبت کرده:</b><span dir="ltr">' + pv + '</span><small>اگر درست است تأیید کنید؛ بدون تأیید شما به کسی نشان داده نمی‌شود.</small></div>' : '')
      + (!me && o.ok ? '<div class="sph-pnd ok"><b>شمارهٔ تأییدشده</b><span dir="ltr">' + pv + '</span><small>' + (o.sh ? 'همکاران می‌بینند' : 'فقط مدیر سامانه می‌بیند') + '</small></div>' : '')
      + '<label class="ctc-f"><span>تلفن همراه</span><input type="tel" dir="ltr" inputmode="tel" class="sph-in" value="' + esc(pv) + '" placeholder="۰۹۱۲…" autocomplete="tel"></label>'
      + (me ? '<label class="sph-ck"><input type="checkbox" class="sph-sh"' + (o.ok ? (o.sh ? ' checked' : '') : ' checked') + '><span>همکاران پروژه این شماره را ببینند</span><small>خاموش: فقط مدیر سامانه می‌بیند</small></label>' : '')
      + '<div class="sph-act"><button type="button" class="mx-btn pri" data-sphok="' + esc(n) + '">' + (me ? (o.pend && !o.ok ? 'تأیید و ثبت' : 'ثبت') : 'ثبت پیشنهاد') + '</button>'
      +   (o.p ? '<button type="button" class="mx-btn" data-sphdel="' + esc(n) + '">' + (me ? 'حذف شماره' : 'برداشتن') + '</button>' : '') + '</div></div>';
    document.body.appendChild(m);
    const i = m.querySelector('.sph-in'); if(i) setTimeout(() => i.focus(), 40);
  }
  document.addEventListener('click', async e => {
    const t = e.target; if(!t.closest) return;
    if(t.closest('#pfPhone')){ e.stopPropagation(); sphSheet(activeUserName()); return; }
    if(t.closest('#pfPrf')){ e.stopPropagation(); try{ window.onbLoad(true).then(() => window.onbOpen()); }catch(er){} return; }
    const sp = t.closest('[data-sphedit]'); if(sp){ e.stopPropagation(); sphSheet(sp.dataset.sphedit); return; }
    const m = document.getElementById('sphModal'); if(!m) return;
    if(t === m || t.closest('[data-sphx]')){ m.remove(); return; }
    const ok = t.closest('[data-sphok]'), dl = t.closest('[data-sphdel]');
    if(!ok && !dl) return;
    const n = ok ? ok.dataset.sphok : dl.dataset.sphdel, me = nameKey(n) === nameKey(activeUserName());
    let adm = false; try{ adm = isAdminUser(); }catch(err){}
    if(!me && !adm) return;
    const b = ok || dl; b.disabled = true;
    try{
      if(dl){ await sphSave(n, null); }
      else{
        const p = toEn(String(m.querySelector('.sph-in').value || '')).replace(/[^\d+]/g, '');
        if(!sphValid(p)){ b.disabled = false; showDialog('warn', 'شماره درست نیست', 'یک شمارهٔ تلفن معتبر بنویسید.'); return; }
        const o0 = sphOf(n) || {};
        if(me) await sphSave(n, {p, ok: 1, sh: m.querySelector('.sph-sh').checked ? 1 : 0});
        /* پیشنهاد مدیر: اگر همان شمارهٔ تأییدشده است چیزی عوض نمی‌شود */
        else if(!(o0.ok && telOf(o0.p) === telOf(p))){ await sphSave(n, {p, pend: 1, by: activeUserName()});
          try{ await nudgeTo(n, MSG_KIND, '', 'برای شما یک شمارهٔ تماس پیشنهاد شده؛ از «تنظیمات ← شمارهٔ تماس من» تأیید یا اصلاحش کنید. تا تأیید شما به کسی نشان داده نمی‌شود.'); }catch(err){} }
      }
      m.remove();
      try{ shrToast(dl ? 'شماره برداشته شد' : me ? 'شمارهٔ شما ثبت شد' : 'پیشنهاد ثبت شد؛ منتظر تأیید ' + n); }catch(err){}
      try{ ctcRepaint(); }catch(err){}
      try{ if(document.getElementById('pfPhone')) renderProfile(); }catch(err){}
    }catch(err){ b.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(err)); }
  }, true);
  /* کنترل‌های تنظیمات */
  document.addEventListener('click', async e => {
    const sp = e.target.closest('[data-stp]');
    const st = e.target.closest('[data-stt]');
    const rl = e.target.closest('#stReload');
    if(e.target.closest('#stVer')){ e.preventDefault(); e.stopPropagation(); try{ pmVerOpen(); }catch(err){} return; }
    if(!sp && !st && !rl) return;
    if(rl){ try{ const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))); }catch(err){} location.reload(); return; }
    if(sp){
      const [k, v] = sp.dataset.stp.split('|');
      if(k === 'theme'){ try{ window.__setTheme(v); }catch(err){} }
      else if(k === 'layoutAll'){ layDefSave(v); }
      else uprefSet(k, v);
      sp.parentElement.querySelectorAll('button').forEach(b => { const on = b === sp; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
      return;
    }
    if(st.disabled) return;
    const k = st.dataset.stt;
    let on = !st.classList.contains('on');
    if(k === 'push'){
      if(st.dataset.busy) return;
      st.dataset.busy = '1'; st.classList.add('busy');
      try{ on ? await pushEnable() : await pushDisable(); }
      catch(err){ try{ showDialog('warn', 'اعلان فعال نشد', String(err && err.message || err)); }catch(e2){} }
      delete st.dataset.busy; st.classList.remove('busy');
      pushPaint();
      return;
    }
    if(k === 'sysn' && on){
      try{ const r = await Notification.requestPermission(); on = r === 'granted'; }catch(err){ on = false; }
      if(!on){ try{ shrToast('مرورگر اجازهٔ اعلان نداد'); }catch(err){} }
    }
    uprefSet(k, on);
    st.classList.toggle('on', on); st.setAttribute('aria-checked', on);
    if(k === 'sound' && on) upChime();
  });
  /* ====== کاور پروفایل ======
     هر کس روی پروفایل خودش (و ادمین برای همه) یک عکس کاور می‌گذارد. عکس در
     مرورگر به ۱۲۰۰×۴۰۰ بریده و فشرده می‌شود و در ستون cover_url جدول people
     می‌نشیند؛ فقط وقتی پروفایلی باز است خوانده می‌شود تا بار صفحه سبک بماند. */
  const PF_COVER_LS = 'siteLogM.covers.v1';
  let pfCovers = {}; try{ pfCovers = JSON.parse(localStorage.getItem(PF_COVER_LS) || '{}') || {}; }catch(e){ pfCovers = {}; }
  let pfCoverCol = true;
  const pfCoverOk = u => /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(String(u || '')) || /^https:\/\/[^\s"'()<>\\]+$/.test(String(u || ''));
  /* جای عمودی کاور (۰ بالا تا ۱۰۰ پایین) با «#y=.» در انتهای همان مقدار ذخیره می‌شود */
  const pfCoverSplit = u => { const m = String(u || '').match(/#y=(\d{1,3})$/); return {url: m ? String(u).slice(0, m.index) : String(u || ''), y: m ? Math.max(0, Math.min(100, +m[1])) : 50}; };
  const pfCoverOf = n => { const u = pfCovers[nameKey(n || '')]; return u && pfCoverOk(pfCoverSplit(u).url) ? u : ''; };
  const pfCoverStyle = u => { if(!u) return ''; const p = pfCoverSplit(u); return ' style="background-image:url(&quot;' + esc(p.url) + '&quot;);background-position:50% ' + p.y + '%"'; };
  const pfCanAdmin = () => { try{ return isAdminUser(); }catch(e){ return false; } };
  function pfCoverKeep(){
    /* فقط چند کاور آخر در حافظهٔ دستگاه */
    const ks = Object.keys(pfCovers); while(ks.length > 12){ delete pfCovers[ks.shift()]; }
    try{ localStorage.setItem(PF_COVER_LS, JSON.stringify(pfCovers)); }catch(e){ try{ localStorage.removeItem(PF_COVER_LS); }catch(e2){} }
  }
  function pfCoverPaint(name){
    const u = pfCoverOf(name);
    document.querySelectorAll('.pf2-cover[data-cover-for]').forEach(el => {
      if(nameKey(el.dataset.coverFor) !== nameKey(name)) return;
      el.classList.toggle('has-img', !!u);
      const p = pfCoverSplit(u);
      el.style.backgroundImage = u ? 'url("' + p.url + '")' : '';
      el.style.backgroundPosition = u ? '50% ' + p.y + '%' : '';
      const mv = el.querySelector('[data-pf-cover-move]');
      if(!u && mv) mv.remove();
      if(u && !mv){ const acts = el.querySelector('.pf2-cv-acts'); if(acts) acts.insertAdjacentHTML('afterbegin', '<button type="button" class="pf2-cv-b" data-pf-cover-move="' + esc(name) + '" title="جابه‌جایی کاور">' + PF_COVER_MV + '<span>جابه‌جایی</span></button>'); }
      const del = el.querySelector('[data-pf-cover-del]');
      if(!u && del) del.remove();
      
    });
  }
  /* اگر ستون cover_url هنوز ساخته نشده، کاور در nudges با نوع «کاور پروفایل»
     می‌نشیند تا بدون SQL هم کار کند */
  const PF_COVER_KIND = 'کاور پروفایل';
  const pfColErr = e => /cover_url|42703|column|schema cache/i.test(String(e && (e.message || e)));
  async function pfCoverNudgeGet(name){
    const r = await supaFetch('nudges?select=message&kind=eq.' + encodeURIComponent(PF_COVER_KIND) + '&item_id=eq.' + encodeURIComponent(nameKey(name)) + '&order=created_at.desc&limit=1');
    return (r && r[0] && r[0].message) || '';
  }
  async function pfCoverNudgeSet(name, u){
    await supaFetch('nudges?kind=eq.' + encodeURIComponent(PF_COVER_KIND) + '&item_id=eq.' + encodeURIComponent(nameKey(name)), {method:'DELETE'});
    if(u) await supaFetch('nudges', {method:'POST', body:[{date_fa: todayShamsi(), from_name: activeUserName(), to_name: 'پروفایل', kind: PF_COVER_KIND, item_id: nameKey(name), title: name, message: u, seen: true}]});
  }
  async function pfCoverLoad(name){
    if(!name) return;
    let u = '';
    try{
      if(pfCoverCol){
        const r = await supaFetch('people?select=cover_url&name=eq.' + encodeURIComponent(name), {prefer:'return=representation'});
        u = (r && r[0] && r[0].cover_url) || '';
      }
    }catch(e){ if(pfColErr(e)) pfCoverCol = false; }
    if(!u){ try{ u = await pfCoverNudgeGet(name); }catch(e){} }
    const k = nameKey(name);
    if((pfCovers[k] || '') === u) return;
    if(u) pfCovers[k] = u; else delete pfCovers[k];
    pfCoverKeep(); pfCoverPaint(name);
  }
  async function pfCoverSave(name, u){
    let viaCol = pfCoverCol;
    if(viaCol){
      try{
        const rows = await supaFetch('people?name=eq.' + encodeURIComponent(name), {method:'PATCH', body:{cover_url: u || null}, prefer:'return=representation'});
        if(!rows || !rows.length) await supaFetch('people?on_conflict=name', {method:'POST', headers:{'Prefer':'resolution=merge-duplicates'}, body:[{name, cover_url: u || null, role: roleOf(name) || null}]});
      }catch(e){ if(!pfColErr(e)) throw e; pfCoverCol = false; viaCol = false; }
    }
    if(!viaCol) await pfCoverNudgeSet(name, u);
    else { try{ await pfCoverNudgeSet(name, ''); }catch(e){} }
    const k = nameKey(name);
    if(u) pfCovers[k] = u; else delete pfCovers[k];
    pfCoverKeep(); pfCoverPaint(name);
  }
  document.addEventListener('click', async e => {
    const b = e.target.closest && e.target.closest('[data-pf-cover], [data-pf-cover-del]'); if(!b) return;
    e.preventDefault(); e.stopPropagation();
    const del = b.hasAttribute('data-pf-cover-del'), name = del ? b.dataset.pfCoverDel : b.dataset.pfCover;
    if(!(nameKey(name) === nameKey(activeUserName()) || pfCanAdmin())) return;
    if(del){
      if(!(await askConfirm('برداشتن کاور', 'کاور پروفایل برداشته شود؟', 'برداشتن'))) return;
      try{ await pfCoverSave(name, ''); }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); }
      return;
    }
    /* در iPhone فایل‌گزین باید داخل صفحه باشد وگرنه change نمی‌آید */
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
    inp.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0;';
    document.body.appendChild(inp);
    inp.onchange = async () => {
      const f = inp.files && inp.files[0]; setTimeout(() => { try{ inp.remove(); }catch(err){} }, 0); if(!f) return;
      const cv = document.querySelector('.pf2-cover[data-cover-for="' + CSS.escape(name) + '"]');
      if(cv) cv.classList.add('busy');
      try{
        let u = '';
        try{ u = await imgCrop(f, 2.6, 1500, 'برش عکس کاور', 520000); }catch(err){ if(cv) cv.classList.remove('busy'); showDialog('err', 'عکس خوانده نشد', imgErrText(err)); return; }
        if(cv) cv.classList.remove('busy');
        if(!u) return;
        pfCoverAdjust(name, u, 50);
      }catch(err){
        showDialog('err', 'کاور ثبت نشد', friendlyErr(err));
      }
      if(cv) cv.classList.remove('busy');
    };
    inp.click();
  }, true);
  const PF_COVER_MV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/></svg>';
  /* حالت جابه‌جایی: عکس را بالا و پایین بکشید، بعد «ذخیره» */
  function pfCoverAdjust(name, url, y0){
    const cv = document.querySelector('.pf2-cover[data-cover-for="' + CSS.escape(name) + '"]'); if(!cv) return;
    const prev = {bi: cv.style.backgroundImage, bp: cv.style.backgroundPosition, has: cv.classList.contains('has-img')};
    let y = y0 == null ? 50 : y0;
    cv.classList.add('has-img', 'adj'); cv.style.backgroundImage = 'url("' + url + '")'; cv.style.backgroundPosition = '50% ' + y + '%';
    const bar = document.createElement('div'); bar.className = 'pf2-adj';
    bar.innerHTML = '<span class="pf2-adj-h">' + PF_COVER_MV + 'عکس را بالا یا پایین بکشید</span><span class="pf2-adj-b"><button type="button" class="pf2-cv-b" data-pf-cover-del="' + esc(name) + '">برداشتن کاور</button><button type="button" class="pf2-cv-b" data-adj="0">انصراف</button><button type="button" class="pf2-cv-b ok" data-adj="1">ذخیرهٔ کاور</button></span>';
    cv.appendChild(bar);
    let sy = null, y1 = y;
    const down = e => { if(e.target.closest('.pf2-adj-b, .pf2-cv-acts')) return; sy = e.clientY; y1 = y; cv.setPointerCapture && cv.setPointerCapture(e.pointerId); e.preventDefault(); };
    const move = e => { if(sy == null) return; const h = cv.offsetHeight || 160; y = Math.max(0, Math.min(100, y1 - (e.clientY - sy) * 100 / (h * 1.6))); cv.style.backgroundPosition = '50% ' + y.toFixed(1) + '%'; };
    const up = () => { sy = null; };
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    const done = () => { cv.removeEventListener('pointerdown', down); cv.removeEventListener('pointermove', move); cv.removeEventListener('pointerup', up); cv.removeEventListener('pointercancel', up); bar.remove(); cv.classList.remove('adj'); };
    bar.addEventListener('click', async e => {
      const b = e.target.closest('[data-adj]'); if(!b) return; e.stopPropagation();
      if(b.dataset.adj === '0'){ done(); cv.style.backgroundImage = prev.bi; cv.style.backgroundPosition = prev.bp; cv.classList.toggle('has-img', prev.has); return; }
      b.disabled = true; b.textContent = 'در حال ذخیره…'; cv.classList.add('busy');
      try{ await pfCoverSave(name, url + '#y=' + Math.round(y)); done(); try{ shrToast('کاور ثبت شد'); }catch(err){} }
      catch(err){ b.disabled = false; b.textContent = 'ذخیرهٔ کاور'; showDialog('err', 'کاور ثبت نشد', friendlyErr(err)); }
      cv.classList.remove('busy');
    });
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-pf-cover-move]'); if(!b) return;
    e.preventDefault(); e.stopPropagation();
    const name = b.dataset.pfCoverMove; if(!(nameKey(name) === nameKey(activeUserName()) || pfCanAdmin())) return;
    const p = pfCoverSplit(pfCoverOf(name)); if(!p.url) return;
    pfCoverAdjust(name, p.url, p.y);
  }, true);
  function profileHeader(name, st){
    const me = (nameKey(name) === nameKey(activeUserName()));
    const L = (typeof levelOf === 'function') ? levelOf(name) : 3;
    /* برای خودِ شخص فقط دو زبانه: «کارتابل» (پنل من، پنل مدیریتی، گزارش‌ها
       و مرخصی یک‌جا) و «تنظیمات» */
    const tabs = (me
          ? []
          : []);
    const k = st ? [
        ['ردیف گزارش', st.rows, ''],
        ['نفرات', st.men, ''],
        ['فعالیت باز', st.open, ''],
        ['بحرانی', st.warn, st.warn ? 'bad' : '']
      ] : null;
    return '<div class="pf2-hero lv' + L + '" style="--h:' + (function(){ try{ return pjHue(PJ.cur); }catch(e){ return 205; } })() + '">'
      + '<div class="pf2-cover' + (pfCoverOf(name) ? ' has-img' : '') + '" data-cover-for="' + esc(name) + '"' + pfCoverStyle(pfCoverOf(name)) + '>'
      +   ((me || pfCanAdmin()) ? '<span class="pf2-cv-acts">' + (pfCoverOf(name) ? '<button type="button" class="pf2-cv-b" data-pf-cover-move="' + esc(name) + '" title="جابه‌جایی کاور">' + PF_COVER_MV + '<span>جابه‌جایی</span></button>' : '') + '<button type="button" class="pf2-cv-b" data-pf-cover="' + esc(name) + '" title="تغییر کاور">' + PF_I.cam + '<span>کاور</span></button>'
      +     '' + '</span>' : '')
      + '</div>'
      + '<div class="pf2-id">'
      +   '<span class="pf2-ava">' + avatarHtml(name, 'lg', true)
      +     ((me || pfCanAdmin()) ? '<button type="button" class="pf2-cam" data-pf-ava="1" title="تغییر عکس" aria-label="تغییر عکس">' + PF_I.cam + '</button>' : '')
      +   '</span>'
      +   '<span class="pf2-nm"><b>' + esc(name) + '</b>'
      /* فقط سمت (و طرفِ سمت) نشان داده می‌شود؛ سطح دسترسی جای پروفایل نیست */
      +     '<small class="pf2-pos">' + (function(){ let sd = ''; try{ const I = ogPersonInfo(name); sd = I && I.side && I.side !== 'pm' ? OG_SIDE_T(I.side) : ''; }catch(e){}
              /* جایگاه در چارت: زیر نظر چه کسی و چند نفر زیر نظر او */
              let bs = '', tm = ''; try{ const B = window.ogBoss && ogBoss(name); if(B) bs = '<i class="pf2-up"' + (B.t === 'p' ? ' data-pfgo="' + esc(B.n) + '"' : B.t === 'e' ? ' data-hrprof="' + esc(B.n) + '"' : '') + '>زیر نظر <b>' + esc(B.n) + '</b></i>';
                const T = window.ogTeam ? ogTeam(name) : []; if(T.length) tm = '<i class="pf2-sd" title="' + esc(T.map(x => x.n).join('، ')) + '">' + toFa(T.length) + ' نفر زیر نظر</i>'; }catch(e){}
              /* سازمان یا تیم بیرونی شخص: نشان کلیک‌خور به فضای سازمان */
              let og2 = ''; try{ const co = window.extPartyOf ? window.extPartyOf(name) : ''; const L = (window.orgAll ? window.orgAll() : []).filter(o => o.m.some(x => nameKey(x.u) === nameKey(name))).map(o => o.n);
                const N = Array.from(new Set(L.concat(co ? [co] : []))); og2 = N.map(o => '<i class="pf2-org"' + ((window.orgHas && window.orgHas(o)) ? ' data-orgopen="' + esc(o) + '"' : '') + ' title="سازمان / تیم">' + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18M5 21V7l7-4 7 4v14"/><path d="M9 21v-5h6v5"/></svg>' + esc(o) + '</i>').join(''); }catch(e){}
              return '<i class="pf2-pc">' + esc(roleOf(name) || 'سمت تعیین نشده') + '</i>' + og2 + (sd ? '<i class="pf2-sd">' + esc(sd) + '</i>' : '') + bs + tm; })()
      +       (me ? '<i class="pf2-me">شما</i>' : '') + '</small></span>'
      +   (!me ? '<button type="button" class="pf2-chat" id="pfChatBtn">' + PF_I.msg + '<span>ارسال پیام</span></button>' : '')
      + '</div>'
      + (me ? '' : k ? '<div class="pf2-kpis">' + k.map(x =>
            '<div class="pf2-k' + (x[2] ? ' ' + x[2] : '') + '"><b>' + toFa(x[1] || 0) + '</b><u>' + x[0] + '</u></div>').join('')
          + '</div>' : '<div class="pf2-kpis sk"><div class="pf2-k"></div><div class="pf2-k"></div><div class="pf2-k"></div><div class="pf2-k"></div></div>')
      + '</div>'
      + (tabs.length ? '<div class="pf-tabs pf2-tabs" role="tablist">' : '<div hidden>')
      + tabs.map(([t, l]) => '<button type="button" class="pf-tab'
            + (profileState.tab === t ? ' on' : '') + '" data-ptab="' + t + '">'
            + '<span class="pf-ico">' + (PF_TAB_ICON[t] || '') + '</span>'
            + '<span class="pf-lbl">' + l + '</span>'
            + ((t === 'tasks' || t === 'kart') && profileState.warnCount
                ? '<span class="pf-tab-warn">' + toFa(profileState.warnCount) + '</span>' : '')
            + '</button>').join('')
      + '</div>';
  }
  /* سرتیتر بخش داخل پروفایل، هم‌شکل بقیهٔ برنامه */
  const pfSh = (ic, t, n, cls) => '<div class="pf2-sh' + (cls ? ' ' + cls : '') + '"><span class="ic">' + ic + '</span><h3>' + t + '</h3>'
    + (n != null && n !== '' ? '<span class="n">' + n + '</span>' : '') + '</div>';

  /* ====== زیربخش‌های پروفایل ======
     نوار کپسولی بالای هر زبانه؛ هر بار یک بخش دیده می‌شود و انتخاب
     تا بسته شدن برنامه به خاطر می‌ماند. */
  /* ====== افزودن به صفحهٔ اصلی ======
     اندروید و کروم: پنجرهٔ نصب خودِ مرورگر (beforeinstallprompt).
     آیفون: اپل پنجرهٔ نصب ندارد، پس راهنمای سه‌مرحله‌ای «اشتراک ←
     افزودن به صفحهٔ اصلی» نشان داده می‌شود. لوگو از icons/apple-touch-icon.png
     و manifest.webmanifest خوانده می‌شود. */
  const A2HS_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="2.8"/><path d="M12 8v6M9 11h6"/><path d="M10.5 18.5h3"/></svg>';
  let a2hsEvt = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); a2hsEvt = e; });
  window.addEventListener('appinstalled', () => { a2hsEvt = null; });
  function appInstalled(){
    try{ return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true; }catch(e){ return false; }
  }
  const isHandheld = () => isIOS() || /android|mobile|iphone|ipod/i.test(navigator.userAgent);
  const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  /* پیشنهاد افزودن به صفحهٔ اصلی: برای هر کاربر یک بار، پس از ورود.
     اگر برنامه از قبل نصب شده باشد یا پنجرهٔ دیگری باز باشد، صبر می‌کند. */
  const A2HS_SEEN_KEY = 'siteLogM.a2hsSeen.v1';
  function a2hsSeenList(){ try{ return JSON.parse(localStorage.getItem(A2HS_SEEN_KEY) || '[]') || []; }catch(e){ return []; } }
  function maybeA2hs(tries){
    const me = activeUserName();
    // فقط گوشی و تبلت؛ نه مرورگر رایانه، نه وقتی از صفحهٔ اصلی باز شده
    if(!me || appInstalled() || !isHandheld()) return;
    const k = nameKey(me);
    if(a2hsSeenList().includes(k)) return;
    const um = document.getElementById('userModal');
    const busy = document.documentElement.classList.contains('locked') || (um && !um.hidden)
      || document.querySelector('.ix, .tour-welcome, .tour-card, #a2hsModal')
      || Array.from(document.querySelectorAll('.modal-bg')).some(m => !m.hidden && m.offsetParent !== null);
    if(busy){
      if((tries || 0) < 90) setTimeout(() => maybeA2hs((tries || 0) + 1), 2000);
      return;
    }
    try{ localStorage.setItem(A2HS_SEEN_KEY, JSON.stringify(a2hsSeenList().concat(k))); }catch(e){}
    showInstallGuide({auto:true});
  }
  async function showInstallGuide(opts){
    const auto = !!(opts && opts.auto);
    if(a2hsEvt && !auto){
      a2hsEvt.prompt();
      try{ await a2hsEvt.userChoice; }catch(e){}
      a2hsEvt = null;
      return;
    }
    const old = document.getElementById('a2hsModal'); if(old) old.remove();
    const ios = isIOS();
    const share = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5v10h14V11h-1"/></svg>';
    const plus = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
    const steps = ios
      ? [[share, 'دکمهٔ <b>اشتراک‌گذاری</b> را بزنید', 'پایین صفحه در سافاری (در آیپد بالای صفحه)'],
         [plus, 'گزینهٔ <b>Add to Home Screen</b> را بزنید', 'در فهرست کمی پایین بروید تا پیدا شود'],
         [A2HS_ICON, 'بالای صفحه <b>Add</b> را بزنید', 'لوگوی سامانه روی صفحهٔ اصلی می‌نشیند']]
      : [['<b>⋮</b>', 'منوی مرورگر (سه نقطه) را باز کنید', 'بالای صفحه در کروم'],
         [plus, 'گزینهٔ <b>نصب برنامه</b> یا <b>Add to Home screen</b>', ''],
         [A2HS_ICON, 'تأیید کنید', 'لوگوی سامانه روی صفحهٔ اصلی می‌نشیند']];
    const bg = document.createElement('div');
    bg.id = 'a2hsModal';
    bg.className = 'modal-bg a2hs';
    bg.innerHTML = '<div class="modal-card a2hs-card" role="dialog" aria-label="افزودن به صفحهٔ اصلی">'
      + '<div class="a2hs-top"><span class="a2hs-logo"><svg viewBox="0 0 32 32" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">'
      +   '<path d="M11 27V7.5A1.5 1.5 0 0 1 12.5 6h7A1.5 1.5 0 0 1 21 7.5V27"/><path d="M21 27V13h3.5A1.5 1.5 0 0 1 26 14.5V27"/><path d="M11 27V17H7.5A1.5 1.5 0 0 0 6 18.5V27"/></svg></span><b>سامانه پروژه روی صفحهٔ اصلی</b>'
      +   '<small>مثل یک برنامه، تمام‌صفحه و با لوگوی خودش باز می‌شود.</small></div>'
      + (ios && !/safari/i.test(navigator.userAgent.replace(/crios|fxios|edgios/i, 'x')) ? '<div class="a2hs-warn">در آیفون فقط از مرورگر <b>Safari</b> می‌شود این کار را کرد.</div>' : '')
      + '<ol class="a2hs-steps">' + steps.map(([ic, t, d], i) =>
          '<li style="--i:' + i + '"><span class="a2hs-ic">' + ic + '</span><span><b>' + t + '</b>' + (d ? '<small>' + d + '</small>' : '') + '</span></li>').join('') + '</ol>'
      + (auto
          ? '<div class="a2hs-btns">'
            + (a2hsEvt ? '<button type="button" class="mini go a2hs-inst">نصب برنامه</button>' : '<button type="button" class="mini go a2hs-ok">متوجه شدم</button>')
            + '<button type="button" class="mini a2hs-ok a2hs-later">بعداً</button></div>'
            + '<small class="a2hs-note">هر زمان از «پروفایل ← تنظیمات» هم در دسترس است.</small>'
          : '<button type="button" class="mini go a2hs-ok">متوجه شدم</button>')
      + '</div>';
    document.body.appendChild(bg);
    bg.hidden = false;
    bg.addEventListener('click', async e => {
      if(e.target.closest('.a2hs-inst')){
        bg.remove();
        if(a2hsEvt){ a2hsEvt.prompt(); try{ await a2hsEvt.userChoice; }catch(err){} a2hsEvt = null; }
        return;
      }
      if(e.target === bg || e.target.closest('.a2hs-ok')) bg.remove();
    });
  }

  const pf3Sub = {};
  function pf3NavHtml(tab, subs){
    /* سطری که کلیدش با # شروع شود، سرتیتر یک گروه از کاشی‌هاست */
    const real = subs.filter(x => x[0].charAt(0) !== '#' && !x[6]);
    /* کارتابل: کاشی‌ها بسته می‌آیند و با لمس باز و بسته می‌شوند */
    if(tab === 'kart' || tab === 'person' || tab === 'settings'){
      if(!real.some(x => x[0] === pf3Sub[tab])) pf3Sub[tab] = '';
    }else if(!real.some(x => x[0] === pf3Sub[tab])) pf3Sub[tab] = (real[0] || subs[0])[0];
    /* کارتابل: نوار کپسولی خلوت (آیکون، نام و شمارنده)؛ گروه‌ها با یک خط باریک جدا می‌شوند */
    if(tab === 'kart'){
      let first = true;
      return '<div class="pf3-nav kt-nav kt-rail" role="tablist" data-pf3="kart">'
        + subs.map(([k, t, n, ic, d, c, act]) => {
            if(k.charAt(0) === '#'){ const sep = first ? '' : '<i class="kt-sep" aria-hidden="true"></i>'; first = false; return sep; }
            return '<button type="button" role="tab" ' + (act ? 'data-pfq="' + act + '"' : 'data-pf3go="' + k + '"') + ' title="' + esc(d || t) + '"'
              + ' class="' + (!act && pf3Sub[tab] === k ? 'on' : '') + (c ? ' c-' + c : '') + (act ? ' act' : '') + '">'
              + '<span class="p3-ic">' + (ic || '') + '</span><span class="p3-tx"><b>' + t + '</b></span>' + (n ? '<i>' + toFa(n) + '</i>' : '') + '</button>';
          }).join('') + '</div>';
    }
    /* با آیکون و توضیح، به شکل کاشی؛ بدون آن، نوار کپسولی */
    const tiles = subs.some(x => x[3]);
    return '<div class="pf3-nav' + (tiles ? ' tiles' : '') + ((tab === 'kart' || tab === 'person' || tab === 'settings') ? ' kt-nav' : '') + (tab === 'settings' ? ' st-nav' : '') + '" role="tablist" data-pf3="' + tab + '">'
      + subs.map(([k, t, n, ic, d, c, act]) => k.charAt(0) === '#' ? '<div class="p3-gh"><span>' + t + '</span></div>' : '<button type="button" role="tab" ' + (act ? 'data-pfq="' + act + '"' : 'data-pf3go="' + k + '"')
        + ' class="' + (!act && pf3Sub[tab] === k ? 'on' : '') + (c ? ' c-' + c : '') + (act ? ' act' : '') + '">'
        + (tiles
            ? '<span class="p3-ic">' + (ic || '') + '</span><span class="p3-tx"><b>' + t + '</b>' + (d ? '<small>' + d + '</small>' : '') + '</span>'
              + (n ? '<i>' + toFa(n) + '</i>' : '')
            : t + (n ? '<i>' + toFa(n) + '</i>' : ''))
        + '</button>').join('')
      + '</div>';
  }
  function pf3Show(host, k){
    const nav = host && host.querySelector(':scope > .pf3-nav');
    if(!nav) return;
    pf3Sub[nav.dataset.pf3] = k;
    nav.querySelectorAll('[data-pf3go]').forEach(b => b.classList.toggle('on', b.dataset.pf3go === k));
    host.querySelectorAll(':scope > .pf3-pane').forEach(p => p.classList.toggle('on', p.dataset.pf3p === k));
    { const cd = host.querySelector(':scope > .pf3-pane.on #ctDir'); if(cd && (cd.__stale || !cd.firstChild)) setTimeout(() => { try{ ctcRepaint(); }catch(e){} }, 0); }
    if(nav.dataset.pf3 === 'kart' || nav.dataset.pf3 === 'person' || nav.dataset.pf3 === 'settings'){
      const p = host.querySelector(':scope > .pf3-pane.on'), tb = nav.querySelector('[data-pf3go="' + k + '"]');
      if(p && tb && nav.dataset.pf3 !== 'kart' && nav.dataset.pf3 !== 'person' && !p.querySelector(':scope > .kt-ph')){
        p.insertAdjacentHTML('afterbegin', '<div class="kt-ph"><span class="kt-phi">' + ((tb.querySelector('.p3-ic') || {}).innerHTML || '') + '</span>'
          + '<b>' + esc((tb.querySelector('.p3-tx b') || {}).textContent || '') + '</b>'
          + '<button type="button" class="kt-up" data-ktup="1">بخش‌ها<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg></button></div>');
      }
      if(k === 'reps') try{ ktRepState.dayOff = 0; ktRepPaint(); }catch(e){}
      if(k === 'ctr') try{ ktCtrPaint(); }catch(e){}
    }
    /* لاگ کاربران با باز شدن بخشش خوانده می‌شود */
    if(k === 'log') renderUserLog();
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-pf3go]');
    if(!b) return;
    const nav = b.closest('.pf3-nav');
    if(nav.dataset.pf3 === 'person' && b.classList.contains('on')) return;
    if((nav.dataset.pf3 === 'kart' || nav.dataset.pf3 === 'settings') && b.classList.contains('on')){
      pf3Show(nav.parentElement, '');
      return;
    }
    pf3Show(nav.parentElement, b.dataset.pf3go);
    /* در کارتابل، بخش باز شده زیر کاشی‌هاست؛ صفحه خودش تا آن می‌رود */
    if(nav.dataset.pf3 === 'kart' || nav.dataset.pf3 === 'settings'){
      const pane = nav.parentElement.querySelector(':scope > .pf3-pane.on');
      if(pane) setTimeout(() => {
        /* فقط اگر بخش باز شده دیده نمی‌شود، آرام تا سرِ آن می‌رود (بدون پرش) */
        const sc = pane.closest('.modal-body') || document.scrollingElement, R = sc.getBoundingClientRect ? sc.getBoundingClientRect() : {top:0, bottom:innerHeight};
        const t = pane.getBoundingClientRect().top, bot = Math.min(R.bottom || innerHeight, innerHeight);
        if(t > bot - 140 || t < (R.top || 0)) sc.scrollBy({top: t - (R.top || 0) - 12, behavior:'smooth'});
      }, 30);
    }
  });

