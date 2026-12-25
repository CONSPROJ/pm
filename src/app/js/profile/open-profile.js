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
    { const pm = document.getElementById('profileModal'); if(pm){ pm.classList.toggle('pg-mode', !!pfPage); if(pfPage){ pm.classList.remove('ds-sheet'); const c0 = pm.firstElementChild; if(c0){ c0.classList.remove('ds-card'); c0.style.transform = ''; } } pm.dataset.pgt = pfPage ? pfPage.t : ''; pm.dataset.pgAt = String(Date.now()); (pfPage ? window.pgBackOn : window.pgBackOff)(pm); } }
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

  const WARN_ICON = icon('warning');

  const PF_TAB_ICON = {
    settings: icon('gear'),
    reports:  icon('file-text'),
    tasks:    icon('list-checks'),
    mgreport: icon('warning'),
    general:  icon('chart-bar'),
    kart:     icon('briefcase'),
    msgs:     icon('chat-circle')
  };

  /* نام سطح‌ها فقط از LEVEL_DEF */
  const PF_I = {
    cam:icon('camera'),
    msg:icon('chat-circle'),
    copy:icon('copy'),
    prev:icon('caret-right'),
    next:icon('caret-left'),
    user:icon('user'),
    edit:icon('pencil-simple'),
    help:icon('question'),
    swap:icon('arrows-left-right'),
    out:icon('sign-out'),
    mega:icon('megaphone'),
    log:icon('clock-counter-clockwise'),
    shield:icon('shield-check'),
    act:icon('file-text')
  };
  /* سربرگ پروفایل v2: نوار رنگی، آواتار بزرگ، نقش و سطح، و چهار عدد
     کلیدی همان روز. تب‌ها زیرش می‌چسبند. */
