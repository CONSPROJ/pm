  /* ---------- سطر یک کارگر در فرم روزانه و اضافه کاری ---------- */
  /* ====== سطر کارگر (طراحی تازه) ======
     سطرِ کسی که هنوز در گزارش نیست، یک خط جمع‌وجور است: کد، نام، سمت و
     یک دکمهٔ «افزودن». فقط وقتی کسی به گزارش اضافه شد، خانه‌های شرح،
     محل و ساعت برایش باز می‌شود. */
  let wrkJustKey = '';          // سطری که همین حالا تغییر کرد، برای انیمیشن
  /* سطرهای ثبت‌شده بسته‌اند: فقط خلاصه، و با «ویرایش» (اگر اجازه دارید) باز می‌شوند */
  let wrkEditing = new Set();     // kind|key
  /* کپی گزارش دیروز — آخرین روزِ ثبت‌شده (تا ۷ روز عقب) برای همین تاریخ پر می‌شود: مسئول، شرح، محل و ساعت.
     فقط سطرهایی که خود کاربر می‌تواند بنویسد (مدیر: همه)؛ کسی که امروز ثبت دارد یا غایب است دست نمی‌خورد؛ کارگر غیرفعال کنار می‌رود.
     هیچ چیز خودکار ذخیره نمی‌شود: سطرها «تغییر ثبت‌نشده» می‌شوند تا بعد از بررسی «ثبت» زده شود. */
  async function wrkCopyPrev(kind){
    const d = wrkDateVal(), me = wrkMe(), mgr = wrkCanManage(), tb = kind === 'ot' ? 'worker_ot' : 'worker_daily';
    let src = '', rows = [];
    for(let i = 1; i <= 7 && !rows.length; i++){ src = faAddDays(d, -i);
      try{ rows = await supaFetch(tb + '?select=*&date_fa=eq.' + encodeURIComponent(src) + '&limit=2000', {prefer: 'return=representation'}) || []; }catch(e){ rows = []; }
      rows = rows.filter(r => r.engineer && (mgr || nameKey(r.engineer) === nameKey(me))); }
    if(!rows.length){ showDialog('warn', 'گزارشی برای کپی نیست', 'در هفت روز گذشته ' + (mgr ? '' : 'از طرف شما ') + (kind === 'ot' ? 'اضافه‌کاری' : 'گزارش روزانه‌ای') + ' ثبت نشده است.'); return; }
    const live = new Map((workersLive || []).map(w => [String(w.code || w.name), w]));
    let n = 0, skip = 0;
    rows.forEach(r => { const key = wrkRowKey(r), w = live.get(String(key)); if(!w){ skip++; return; }
      const c = wrkData[kind].get(key);
      if(c && (c.engineer || (c.state && c.state !== 'ok'))){ skip++; return; }
      const nc = Object.assign({activity: '', engineer: '', zone: '', state: 'ok', t1: '', t2: ''}, c || {});
      nc.engineer = r.engineer; nc.activity = r.activity || ''; nc.zone = r.zone || '';
      if(kind === 'ot'){ nc.t1 = r.t_start || ''; nc.t2 = r.t_end || ''; nc.t3 = r.t_start2 || ''; nc.t4 = r.t_end2 || ''; }
      else{ const dp = wrkDefTimes(src, w), dn = wrkDefTimes(d, w), a = r.t_in || '', b = r.t_out || '';
        /* ساعت پیش‌فرضِ آن روز = ساعت پیش‌فرضِ امروز (مثلاً پنجشنبه با شنبه فرق دارد) */
        nc.t1 = (!a || a === dp[0]) ? dn[0] : a; nc.t2 = (!b || b === dp[1]) ? dn[1] : b; }
      if(!wrkCanEditRow(nc)) { skip++; return; }
      nc.auto = false; wrkData[kind].set(key, nc); wrkDirty[kind].add(key); wrkGone[kind].delete(key); n++; });
    const box = document.getElementById('wrkListBox'); if(box) box.innerHTML = wrkListHtml(kind);
    try{ const dt = document.querySelector('[data-wkdirty="' + kind + '"]'); if(dt){ const k2 = wrkDirty[kind].size + wrkGone[kind].size; dt.hidden = !k2; dt.textContent = toFa(k2) + ' تغییر ثبت‌نشده'; } }catch(e){}
    if(n) showDialog('ok', toFa(n) + ' نفر از گزارش ' + toFa(src) + ' آمد', 'مسئول، شرح فعالیت، محل و ساعت پر شد' + (skip ? ' (' + toFa(skip) + ' نفر که امروز ثبت دارند، غایب‌اند یا دیگر فعال نیستند کنار ماندند)' : '') + '. بعد از بررسی و اصلاح، «ثبت» را بزنید.');
    else showDialog('warn', 'چیزی اضافه نشد', 'همهٔ افراد گزارش ' + toFa(src) + ' برای امروز ثبت دارند، غایب‌اند یا دیگر فعال نیستند.');
  }
  /* پنجرهٔ «گروه کاری مشترک»: سمت‌های دو نفر به بالا با کلید روشن/خاموش (فقط مدیر) */
  function wrkGrpHtml(){ const R = wrkGrpRoles(), can = isAdminUser();
    const pairs = []; (workersLive || []).forEach(m => wrkKidsAll(m).forEach(k => pairs.push([m, k])));
    const sw = (on, attr, lab) => '<button type="button" class="wgp-sw" role="switch" aria-checked="' + on + '" aria-label="' + esc(lab) + '" ' + attr + (can ? '' : ' disabled') + '><i></i></button>';
    return '<div class="wgp">' + (can ? '' : '<p class="wgp-ro">فقط ادمین می‌تواند گروه‌ها را روشن یا خاموش کند.</p>')
      + '<section class="wgp-sec"><h5>استاد و شاگرد</h5><p class="wgp-in">هر شاگرد هر چه برای استادش نوشته شود (مسئول، شرح، محل، ساعت و حضور) خودکار می‌گیرد؛ مگر جدا به مهندس دیگری سپرده شده باشد. با خاموش کردن، آن شاگرد جدا پر می‌شود.</p>'
      +   (pairs.length ? '<div class="wgp-l">' + pairs.map(([m, k]) => { const on = !wrkKidOff(k);
            return '<div class="wgp-r' + (on ? ' on' : '') + '"><div class="wgp-t"><b>' + esc(m.name) + ' <i class="wgp-ar">←</i> ' + esc(k.name) + '</b><small>' + esc(wrkRoleKey(wrkRole(m)) || 'استاد') + ' و شاگردش</small></div>'
              + sw(on, 'data-wkidt="' + esc(k.code || k.name) + '"', 'هم‌پر شدن ' + k.name + ' با ' + m.name) + '</div>'; }).join('') + '</div>'
          : '<div class="wk-empty">شاگردی ثبت نشده (سمت «شاگرد <نام استاد>» در مدیریت کارگران).</div>') + '</section>'
      + '<section class="wgp-sec"><h5>هم‌سمت‌ها</h5><p class="wgp-in">وقتی گروه یک سمت روشن است (مثلاً تاور)، هر کاری که برای یکی از افرادش ثبت شود (افزودن، مسئول، شرح، محل و ساعت) برای بقیهٔ همان سمت هم ثبت می‌شود. غایب‌ها و کسی که به مهندس دیگری سپرده شده دست نمی‌خورند.</p>'
      +   (R.length ? '<div class="wgp-l">' + R.map(([r, L]) => { const on = wrkGrpOn(r);
            return '<div class="wgp-r' + (on ? ' on' : '') + '"><div class="wgp-t"><b>' + esc(r) + '</b><small>' + toFa(L.length) + ' نفر · ' + esc(L.slice(0, 4).map(w => String(w.name).split(' ').slice(-1)[0]).join('، ')) + (L.length > 4 ? '…' : '') + '</small></div>'
              + sw(on, 'data-wgrpt="' + esc(r) + '"', 'گروه مشترک ' + r) + '</div>'; }).join('') + '</div>'
          : '<div class="wk-empty">سمتی با دو نفر یا بیشتر پیدا نشد.</div>') + '</section></div>'; }
  function wrkGrpOpen(){ const m = fxModal('wgrpM', 'گروه کاری مشترک', '', wrkGrpHtml()); m.classList.add('wgp-m');
    m.addEventListener('click', async e => { const kb = e.target.closest('[data-wkidt]'); if(kb && !kb.disabled && isAdminUser()){ const kk = kb.dataset.wkidt, off = !(window.__wrkKidOff && window.__wrkKidOff.has(kk)); kb.disabled = true;
        try{ if(off) await listsPut([{kind: 'شاگرد جدا', value: kk}], 'merge');
          else await listsDel('شاگرد جدا', {eq: kk});
          if(!window.__wrkKidOff) window.__wrkKidOff = new Set(); if(off) window.__wrkKidOff.add(kk); else window.__wrkKidOff.delete(kk); try{ clearNetCache(); }catch(er){}
          const body = m.querySelector('.wgp'); if(body) body.outerHTML = wrkGrpHtml(); window.wrkGrpChanged(); try{ shrToast(off ? 'شاگرد جدا پر می‌شود' : 'شاگرد دوباره با استادش پر می‌شود'); }catch(er){} }
        catch(err){ kb.disabled = false; showDialog('err', 'ذخیره نشد', friendlyErr(err)); } return; }
      const b = e.target.closest('[data-wgrpt]'); if(!b || b.disabled || !isAdminUser()) return; const r = b.dataset.wgrpt, on = !wrkGrpOn(r); b.disabled = true;
      try{ if(on) await listsPut([{kind: WRK_GRP_KIND, value: r}], 'merge');
        else for(const v of Array.from(window.__wrkGrp || []).filter(v => wrkRoleKey(v) === r)) await listsDel(WRK_GRP_KIND, {eq: v});
        if(!window.__wrkGrp) window.__wrkGrp = new Set(); if(on) window.__wrkGrp.add(r); else Array.from(window.__wrkGrp).filter(v => wrkRoleKey(v) === r).forEach(v => window.__wrkGrp.delete(v)); try{ clearNetCache(); }catch(er){}
        const body = m.querySelector('.wgp'); if(body) body.outerHTML = wrkGrpHtml(); window.wrkGrpChanged();
        try{ shrToast('گروه مشترک «' + r + '» ' + (on ? 'روشن شد' : 'خاموش شد')); }catch(er){} }
      catch(err){ b.disabled = false; showDialog('err', 'ذخیره نشد', friendlyErr(err)); } }); }
  window.wrkGrpChanged = () => { try{ const box = document.getElementById('wrkListBox'); if(box && (wrkTab === 'daily' || wrkTab === 'ot')) box.innerHTML = wrkListHtml(wrkTab);
      document.querySelectorAll('[data-wgrp] span').forEach(sp => { sp.innerHTML = 'گروه مشترک' + (window.__wrkGrp && window.__wrkGrp.size ? ' <b>' + toFa(new Set(Array.from(window.__wrkGrp).map(wrkRoleKey)).size) + '</b>' : ''); }); }catch(e){ console.error('wrkGrpChanged', e); } };
  /* زمان ثبت هر سطر (created_at) به شمسی؛ اگر روزِ ثبت بعد از تاریخ گزارش باشد «دیرثبت» است */
  function wrkAtFa(iso){ try{ const d = new Date(iso); if(isNaN(d)) return null; const j = g2j(d.getFullYear(), d.getMonth() + 1, d.getDate()), p = x => String(x).padStart(2, '0');
      const day = toFa(j[0] + '/' + p(j[1]) + '/' + p(j[2])), tm = toFa(p(d.getHours()) + ':' + p(d.getMinutes())), rep = wrkDateVal();
      const late = faCmp(day, rep) > 0; return {t: (day === rep ? '' : day + ' ') + 'ساعت ' + tm, late}; }catch(e){ return null; } }
  function wrkRowHtml(w, kind){
    const key = w.code || w.name;
    const cur = wrkData[kind].get(key) || {};
    const eng = cur.engineer || '';
    const on  = !!eng;
    const night = wrkIsNight(w);
    const t1 = cur.t1 || '', t2 = cur.t2 || '';
    const def = wrkDefTimes(wrkDateVal(), w);
    const ph1 = (kind === 'ot') ? '—' : toFa(def[0]);
    const ph2 = (kind === 'ot') ? '—' : toFa(def[1]);
    const hrs = kind === 'ot' ? wrkOtH(cur) : wrkDayHours(t1 || def[0], t2 || def[1]);
    const nightTag = (night && !/شب/.test(String(w.role || ''))) ? ' · نوبت شب' : '';
    const stt = wrkStateOf(cur.state || 'ok');
    const away = (kind === 'daily' && stt.k !== 'ok');
    const off = (kind === 'daily' && stt.k === 'off');
    const open = on && !off;
    const mine = on && nameKey(eng) === nameKey(wrkMe());
    const canPick = wrkCanManage();
    const canEdit = wrkCanEditRow(cur);
    const ro = canEdit ? '' : ' readonly aria-readonly="true"';
    const editor = wrkEditorOf(cur);
    const sealed = on && !!cur.id && !wrkDirty[kind].has(key) && !wrkEditing.has(kind + '|' + key);
    const cls = 'wrow' + (on ? ' on' : '') + (open ? ' open' : '') + (mine ? ' mine' : '') + (canEdit ? '' : ' locked') + (sealed ? ' sealed' : '')
      + (night ? ' night' : '') + (away ? ' away ' + stt.cls : '')
      + (key === wrkJustKey ? ' w-just' : '');
    return '<div class="' + cls + '" data-wcode="' + esc(key) + '">'
      + '<span class="w-id" title="کد پرسنلی">' + esc(toFa(w.pno || w.code || '—')) + '</span>'
      + '<span class="w-who"><b>' + esc(w.name) + '</b><u>' + esc(wrkRole(w) || '')
      +   nightTag + '</u>'
      +   (wrkGrpOn(wrkRole(w)) && !WRK_KID_RE.test(String(w.role || '')) ? '<i class="w-grpb" title="گروه مشترک: کار ثبت‌شده برای یکی از «' + esc(wrkRoleKey(wrkRole(w))) + '» برای بقیه هم ثبت می‌شود">گروه مشترک</i>' : '')
      +   (function(){
            const hs = wrkHs(kind, w);
            if(!hs.length) return editor ? '<i class="w-edited" title="این سطر را ' + esc(editor) + ' تغییر داده است">✎ تغییر: ' + esc(editor) + '</i>' : '';
            return '';
          })()
      +   '<span class="w-evs">' + wrkEvChips(kind, w, cur) + '</span>'
      +   (on && !canEdit ? '<i class="w-lock">فقط ' + esc(eng) + ' می‌تواند تغییر دهد</i>' : '')
      + '</span>'
      + '<span class="w-side">'
      +   (kind === 'daily'
            ? '<button type="button" class="w-state ' + (stt.cls || 'ok') + '" data-wsheet="' + esc(key) + '" title="حضور، جریمه، تشویق یا حذف">'
              + '<i class="w-dot"></i>' + stt.t + '<svg class="w-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10l5 5 5-5"/></svg></button>'
            : (on ? '<button type="button" class="w-state ok w-more" data-wsheet="' + esc(key) + '" title="جریمه، تشویق یا حذف" aria-label="جریمه، تشویق یا حذف">⋯</button>' : ''))
      +   (on
            ? '<span class="w-eng" title="مسئول: ' + esc(eng) + '">'
              + avatarHtml(eng, '', true)
              + '<b>' + esc(eng) + '</b></span>'
              + (sealed
                  ? (canEdit ? '<button type="button" class="w-edit" data-wedit="' + esc(key) + '" title="ویرایش این سطر">'
                      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>'
                      + '<span>ویرایش</span></button>' : '')
                  : '')
              + ((canEdit && !sealed) ? '<button type="button" class="w-assign on" data-wassign="' + esc(key) + '" '
              +   'title="برداشتن از گزارش" aria-label="برداشتن از گزارش">'
              +   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" '
              +     'stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg></button>' : '')
            : (off ? ''
               : '<button type="button" class="w-assign" data-wassign="' + esc(key) + '">'
                 + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" '
                 +   'stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>'
                 + '<span>افزودن</span></button>'))
      +   (canPick && !sealed
            ? '<button type="button" class="w-pick" data-wpick="' + esc(key) + '" '
              + 'title="انتخاب مسئول" aria-label="انتخاب مسئول">'
              + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" '
              +   'stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="8" r="3.4"/>'
              +   '<path d="M3.5 19.5a6.5 6.5 0 0113 0"/><path d="M18 8v6M15 11h6"/></svg></button>'
            : '')
      + '</span>'
      + ((open && sealed)
          ? '<div class="w-sum">'
            + '<span class="ws-act">' + (cur.activity ? esc(cur.activity) : '<i>شرح فعالیت ننوشته</i>') + '</span>'
            + (cur.zone ? '<span class="ws-zone">' + esc(cur.zone) + '</span>' : '')
            + '<span class="ws-time">' + esc(toFa(t1 || (kind === 'ot' ? '' : def[0]) || '')) + ' – ' + esc(toFa(t2 || (kind === 'ot' ? '' : def[1]) || ''))
            +   (hrs != null ? ' · <b>' + toFa(hrs) + ' ساعت</b>' : '') + '</span>'
            + '<span class="ws-ok">✓ ثبت شده</span>'
            + (cur.at ? (function(){ const A = wrkAtFa(cur.at); return A ? '<span class="ws-at' + (A.late ? ' late' : '') + '" title="زمان ثبت در سامانه' + (A.late ? ' — بعد از روز گزارش ثبت شده' : '') + '">ثبت ' + esc(A.t) + (cur.by && nameKey(cur.by) !== nameKey(eng) ? ' · ' + esc(String(cur.by).replace(/^(آقای|خانم|مهندس)\s+/, '')) : '') + '</span>' : ''; })() : '')
            + '</div>'
          : '')
      + ((open && !sealed)
          ? '<div class="w-fields">'
            + '<label class="w-f w-f-act"><span>' + (kind === 'ot' ? 'شرح اضافه کار *' : 'شرح فعالیت')
            +   '</span><input type="text" class="w-act" data-wact="' + esc(key) + '"' + ro + ' '
            +   'placeholder="' + (kind === 'ot' ? 'مثلاً بتن‌ریزی شبانهٔ سقف' : 'مثلاً آرماتوربندی سقف')
            +   '" value="' + esc(cur.activity || '') + '"></label>'
            /* محل کارکرد مثل گزارش روزانه: طبقه (بلوک‌دار، یک یا چند) + محل؛ مقدار همان متن قبلی در خانهٔ پنهان data-wzone */
            + (canEdit && window.slHtml
                ? '<div class="w-f w-f-zone w-f-sl">' + window.slHtml('w-zh', '', cur.zone || '', '', 'wz_' + String(key).replace(/[^\w-]/g, '_'), 'wzp_' + String(key).replace(/[^\w-]/g, '_')).replace('<input type="hidden" class="w-zh"', '<input type="hidden" class="w-zh" data-wzone="' + esc(key) + '"') + '</div>'
                : '<label class="w-f w-f-zone"><span>محل کارکرد</span>'
                  + '<input type="text" class="w-zone" data-wzone="' + esc(key) + '"' + ro + ' autocomplete="off" placeholder="طبقه / محل" value="' + esc(cur.zone || '') + '"></label>')
            + '<div class="w-f w-f-time"><span>ساعت</span><div class="w-range">'
            +   '<input type="text" class="w-t" data-wt1="' + esc(key) + '"' + ro + ' inputmode="numeric" '
            +     (canEdit ? 'data-list="timeList" ' : '') + 'autocomplete="off" aria-label="از ساعت" '
            +     'placeholder="' + ph1 + '" value="' + esc(wrkFaTime(t1)) + '">'
            +   '<i class="w-arrow" aria-hidden="true">←</i>'
            +   '<input type="text" class="w-t" data-wt2="' + esc(key) + '"' + ro + ' inputmode="numeric" '
            +     (canEdit ? 'data-list="timeList" ' : '') + 'autocomplete="off" aria-label="تا ساعت" '
            +     'placeholder="' + ph2 + '" value="' + esc(wrkFaTime(t2)) + '">'
            +   '<span class="w-dur" data-wdur="' + esc(key) + '">'
            +     (hrs != null ? toFa(hrs) + ' ساعت' : '') + '</span>'
            + '</div>'
            /* بازهٔ دوم اضافه‌کاری */
            + (kind === 'ot' ? ((cur.t3 || cur.t4 || cur.r2)
                ? '<div class="w-range w-range2"><input type="text" class="w-t" data-wt3="' + esc(key) + '"' + ro + ' inputmode="numeric" ' + (canEdit ? 'data-list="timeList" ' : '') + 'autocomplete="off" aria-label="بازهٔ دوم از ساعت" placeholder="—" value="' + esc(wrkFaTime(cur.t3 || '')) + '">'
                  + '<i class="w-arrow" aria-hidden="true">←</i>'
                  + '<input type="text" class="w-t" data-wt4="' + esc(key) + '"' + ro + ' inputmode="numeric" ' + (canEdit ? 'data-list="timeList" ' : '') + 'autocomplete="off" aria-label="بازهٔ دوم تا ساعت" placeholder="—" value="' + esc(wrkFaTime(cur.t4 || '')) + '">'
                  + (canEdit ? '<button type="button" class="w-r2x" data-wr2x="' + esc(key) + '" title="حذف بازهٔ دوم" aria-label="حذف بازهٔ دوم">×</button>' : '') + '</div>'
                : (canEdit ? '<button type="button" class="w-r2add" data-wr2add="' + esc(key) + '">+ بازهٔ دوم</button>' : '')) : '')
            + '</div>'
            + '</div>'
          : '')
      /* تاریخچهٔ تغییرات، پایینِ کارت همین کارگر */
      + (function(){
          const hs = wrkHs(kind, w);
          if(!hs.length) return '';
          const op = wrkHistOpen.has(kind + '|' + key);
          const last = hs[hs.length - 1];
          return '<button type="button" class="w-hbar' + (op ? ' on' : '') + '" data-whist="' + esc(key) + '" aria-expanded="' + op + '">'
            + '<span class="w-hic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 109-9 9.5 9.5 0 00-6.5 2.7L3 8"/><path d="M3 3v5h5M12 7v5l3.5 2"/></svg></span>'
            + '<b>' + toFa(hs.length) + ' تغییر در این روز</b>'
            + '<u>آخرین: ' + esc(String(last.by || '—').replace(/^(آقای|خانم|مهندس)\s+/, '')) + ' · ' + toFa(clockOf(last.at) || '') + '</u>'
            + '<i>' + (op ? 'بستن ▴' : 'جزئیات ▾') + '</i></button>'
            + (op ? wrkRowHistHtml(kind, w, key) : '');
        })()
      + '</div>';
  }

  let wrkOnlyPicked = false;
  let wrkFilter = 'all';          // all | mine | picked | free | away | eng:<نام مهندس>
  let wrkRingLast = 0;            // برای انیمیشن حلقهٔ پیشرفت از مقدار قبلی

  function wrkCounts(kind){
    const me = nameKey(wrkMe());
    const c = {all:0, mine:0, picked:0, free:0, away:0};
    workersLive.forEach(w => {
      const cur = wrkData[kind].get(w.code || w.name) || {};
      const st = String(cur.state || 'ok');
      c.all++;
      if(kind === 'daily' && st === 'off'){ c.away++; return; }
      if(cur.engineer){ c.picked++; if(nameKey(cur.engineer) === me) c.mine++; }
      else c.free++;
    });
    return c;
  }

  /* مهندس‌هایی که امروز کارگر برداشته‌اند، با تعدادشان */
  function wrkEngsOf(kind){
    const m = new Map();
    workersLive.forEach(w => {
      const cur = wrkData[kind].get(w.code || w.name) || {};
      if(!cur.engineer) return;
      if(kind === 'daily' && String(cur.state || 'ok') === 'off') return;
      const k = nameKey(cur.engineer);
      if(!m.has(k)) m.set(k, {nm: cur.engineer, n: 0});
      m.get(k).n++;
    });
    return Array.from(m.values()).sort((a, b) => b.n - a.n || a.nm.localeCompare(b.nm, 'fa'));
  }
  function wrkSumHtml(kind){
    const c = wrkCounts(kind);
    /* نیروی امروز = همه منهای غایب‌ها؛ حلقه نشان می‌دهد چند نفرشان تکلیفشان روشن است */
    const base = Math.max(1, c.all - c.away);
    const pct = Math.min(1, c.picked / base);
    const from = wrkRingLast; wrkRingLast = pct;
    const R = 22, L = 2 * Math.PI * R;
    const chip = (k, lb, n) => (k === 'away' && kind !== 'daily') ? ''
      : '<button type="button" class="wf-chip' + (wrkFilter === k ? ' on' : '') + (!n && k !== 'all' ? ' is-zero' : '') + '" '
        + 'data-wfilter="' + k + '">' + lb + '<b>' + toFa(n) + '</b></button>';
    return '<div class="wk-sum">'
      + '<div class="wk-ring' + (pct <= 0 ? ' zero' : '') + '" style="--L:' + L.toFixed(1) + ';--from:' + (L * (1 - from)).toFixed(1)
      +   ';--to:' + (L * (1 - pct)).toFixed(1) + '">'
      +   '<svg viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="' + R + '" class="rg-bg"/>'
      +   '<circle cx="28" cy="28" r="' + R + '" class="rg-fg"/></svg>'
      +   '<b>' + toFa(Math.round(pct * 100)) + '<u>٪</u></b>'
      + '</div>'
      + '<div class="wk-sum-tx">'
      +   '<b>' + toFa(c.picked) + ' نفر از ' + toFa(base) + ' نفر در گزارش امروز</b>'
      +   '<span>' + (c.free
            ? toFa(c.free) + ' نفر هنوز مسئول ندارند'
              + (c.mine ? ' · ' + toFa(c.mine) + ' نفر با شما' : '')
            : 'همه تکلیفشان روشن است ✓') + '</span>'
      + '</div>'
      + '<div class="wk-filters" role="tablist">'
      +   chip('all', 'همه', c.all)
      +   chip('mine', 'با من', c.mine)
      +   chip('picked', 'در گزارش', c.picked)
      +   chip('free', 'بدون مسئول', c.free)
      +   chip('away', 'غایب', c.away)
      + '</div>'
      +   (function(){
            /* مسئولانِ گزارش امروز، با عکس: لمس هر نفر فقط کارگران او را نشان می‌دهد */
            const engs = wrkEngsOf(kind);
            if(!engs.length) return '';
            const cur = wrkFilter.indexOf('eng:') === 0 ? wrkFilter.slice(4) : '';
            return '<div class="wf-engs"><u>مسئولان امروز</u><div class="wf-eng-row">'
              + engs.map(x => {
                  const on = cur && nameKey(x.nm) === nameKey(cur);
                  return '<button type="button" class="wf-ep' + (on ? ' on' : '') + '" data-wfilter="' + (on ? 'all' : 'eng:' + esc(x.nm)) + '" title="' + esc(x.nm) + ' — ' + toFa(x.n) + ' نفر">'
                    + avatarHtml(x.nm, 'sm', true)
                    + '<span>' + esc(String(x.nm).replace(/^(آقای|خانم|مهندس)\s+/, '')) + '</span>'
                    + '<b>' + toFa(x.n) + '</b></button>';
                }).join('')
              + '</div></div>';
          })()
      + '</div>';
  }

  function wrkListHtml(kind){
    const q = String((document.getElementById('wrkSearch') || {}).value || '').trim();
    const nk = v => normKey(v).replace(/‌/g,'');
    const me = nameKey(wrkMe());
    /* جست‌وجوی نام مهندس، کارگرانی را می‌آورد که در گزارش او هستند */
    const engOf = w => String((wrkData[kind].get(w.code || w.name) || {}).engineer || '');
    const list = workersLive.filter(w => !q
      || nk(w.name).indexOf(nk(q)) !== -1
      || (engOf(w) && nk(engOf(w)).indexOf(nk(q)) !== -1)
      || nk(w.role).indexOf(nk(q)) !== -1
      || nk(w.pno || '').indexOf(nk(toEn(q))) !== -1
      || nk(w.code).indexOf(nk(q)) !== -1);
    const f = wrkOnlyPicked && wrkFilter === 'all' ? 'picked' : wrkFilter;
    const list2 = list.filter(w => {
      if(f === 'all') return true;
      const c = wrkData[kind].get(w.code || w.name) || {};
      const off = kind === 'daily' && String(c.state || 'ok') === 'off';
      if(f === 'away') return off;
      if(off) return false;
      if(f === 'picked') return !!c.engineer;
      if(f === 'mine') return !!c.engineer && nameKey(c.engineer) === me;
      if(f === 'free') return !c.engineer;
      if(f.indexOf('eng:') === 0) return !!c.engineer && nameKey(c.engineer) === nameKey(f.slice(4));
      return true;
    });
    const empty = {
      all: 'کارگری با این نام پیدا نشد.',
      mine: 'هنوز کسی را به گزارش خودتان اضافه نکرده‌اید. کنار هر نام «افزودن» را بزنید.',
      picked: 'هنوز کسی در گزارش امروز نیست.',
      free: 'همه مسئول دارند. 👏',
      away: 'امروز غایبی ثبت نشده است.'
    }[f] || (f.indexOf('eng:') === 0 ? 'این مهندس امروز کارگری در گزارش ندارد.' : 'موردی نیست.');
    const out = wrkSumHtml(kind)
      + (list2.length
          ? '<div class="wrk-list">' + list2.map(w => wrkRowHtml(w, kind)).join('') + '</div>'
          : '<div class="wk-empty">' + empty + '</div>');
    wrkJustKey = '';
    return out;
  }

  function wrkFormHtml(kind){
    const ic = {
      dl:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
      up:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V9M7 14l5-5 5 5M5 4h14"/></svg>',
      pdf:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
      me:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.6"/><path d="M5 20a7 7 0 0114 0"/></svg>',
      search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/></svg>',
      send:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/></svg>'
    };
    const title = kind === 'ot' ? 'اضافه کاری' : 'گزارش روزانهٔ کارگران';
    return '<div class="wk-top">'
      + '<label class="wk-search">' + ic.search
      +   '<input type="text" class="wrk-search" id="wrkSearch" '
      +   'placeholder="جست‌وجوی نام، سمت، کد یا نام مهندس" autocomplete="off"></label>'
      + '<div class="wk-tools" role="group" aria-label="خروجی و ورودی">'
      +   '<button type="button" class="wk-tool" data-wdl="' + kind + '" title="دانلود اکسل همین فهرست">' + ic.dl + '<span>دانلود</span></button>'
      +   '<button type="button" class="wk-tool" data-wup="' + kind + '" title="آپلود اکسل">' + ic.up + '<span>بارگذاری</span></button>'
      +   '<button type="button" class="wk-tool" data-wpdfall="' + kind + '" title="پی‌دی‌اف کل فهرست">' + ic.pdf + '<span>پی‌دی‌اف</span></button>'
      +   '<button type="button" class="wk-tool" data-wpdf="' + kind + '" title="پی‌دی‌اف فهرست من">' + ic.me + '<span>فهرست من</span></button>'
      /* کپی گزارش دیروز (یا آخرین روز ثبت‌شده) برای امروز، و گروه‌های کاری مشترک */
      +   '<button type="button" class="wk-tool wk-copy" data-wcopy="' + kind + '" title="کارگران و شرح کارِ آخرین گزارش ثبت‌شده (دیروز) برای همین تاریخ پر شود؛ بعد از بررسی «ثبت» را بزنید"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2"/></svg><span>کپی گزارش دیروز</span></button>'
      +   (!isAdminUser() ? '' : '<button type="button" class="wk-tool wk-grp" data-wgrp="1" title="گروه کاری مشترک: کار ثبت‌شده برای یک نفر، برای بقیهٔ همان سمت (مثلاً تاور) هم ثبت شود"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M3.5 19a5.5 5.5 0 0111 0M14.5 15.5a4.5 4.5 0 016 3.5"/></svg><span>گروه مشترک' + (window.__wrkGrp && window.__wrkGrp.size ? ' <b>' + toFa(new Set(Array.from(window.__wrkGrp).map(wrkRoleKey)).size) + '</b>' : '') + '</span></button>')
      + '</div>'
      + '</div>'
      + '<div id="wrkListBox">' + wrkListHtml(kind) + '</div>'
      + '<div class="wk-savebar">'
      +   '<span class="wk-sb-tx"><b>' + esc(title) + '</b>'
      +     '<u>' + esc(wrkDayLabel(wrkDateVal()).split(' —')[0] || '') + ' ' + esc(toFa(wrkDateVal())) + '</u>'
      +     '<i class="wk-dirty" data-wkdirty="' + kind + '"' + (wrkDirty[kind].size + wrkGone[kind].size ? '' : ' hidden') + '>'
      +       toFa(wrkDirty[kind].size + wrkGone[kind].size) + ' تغییر ثبت‌نشده</i></span>'
      +   '<button type="button" class="wk-save" data-wsave="' + kind + '">' + ic.send
      +     '<span>ثبت ' + esc(title) + '</span></button>'
      + '</div>';
  }

  /* ---------- کارکرد: جمع روزانه و اضافه کاری، برای اکسل ----------
     یک سطر برای هر کارگرِ آن روز: کد پرسنلی، نام، سمت، ساعت کارکرد
     روزانه و شرحش، ساعت اضافه کاری و شرحش، و مهندس هرکدام. */
  /* هرکس که آن روز در پروژه بوده، اینجا هست — مگر غایب خورده باشد.
     پیش از این فقط کسانی می‌آمدند که مهندسی انتخابشان کرده بود، و
     برای همین «تراز نیرو» فقط چند نفرِ همیشگی را می‌شمرد. */
  function wrkHrsRows(){
    const out = [];
    const day = wrkDateVal();
    workersLive.forEach(w => {
      const key = w.code || w.name;
      const d = wrkData.daily.get(key) || null;
      const o = wrkData.ot.get(key) || null;
      const st = d ? String(d.state || 'ok') : 'ok';
      const def = wrkDefTimes(day, w) || [];
      /* ساعت ثبت‌شده مقدم است؛ اگر ثبت نشده، ساعت پیش‌فرض همان روز */
      const t1 = (d && d.t1) || (st === 'off' ? '' : (def[0] || ''));
      const t2 = (d && d.t2) || (st === 'off' ? '' : (def[1] || ''));
      const dh = (st === 'off') ? 0 : wrkDayCount(day, wrkDayHours(t1, t2) || 0);
      const oh = (o && (o.t1 || o.t2)) ? (wrkHours(o.t1, o.t2) || 0) + wrkOtX(o) : 0;
      out.push({
        pno: w.pno || w.code || '', name: w.name, role: wrkRole(w) || '',
        state: wrkStateOf(st).t,
        auto: !d,                       // ردیفی ثبت نشده، حاضر فرض شده
        t1: t1, t2: t2, dh: dh || 0,
        dAct: d ? (d.activity || '') : '', dZone: d ? (d.zone || '') : '',
        dEng: d ? (d.engineer || '') : '',
        o1: o ? o.t1 : '', o2: o ? o.t2 : '', oh: oh || 0,
        span: wrkSpan(st === 'off' ? '' : t1, st === 'off' ? '' : t2, o ? o.t1 : '', o ? o.t2 : ''),
        oAct: o ? (o.activity || '') : '', oEng: o ? (o.engineer || '') : '',
        pay: wrkPayAt(w, (typeof wrkDateVal === 'function' ? wrkDateVal() : '')) || '', fine: w.fine || ''
      });
    });
    return out;
  }

  const WRK_HRS_COLS = ['ردیف','کد پرسنلی','نام و نام خانوادگی','سمت','وضعیت',
    'ورود','خروج','ساعت کارکرد','شرح فعالیت روزانه','محل کارکرد','مسئول روزانه',
    'شروع اضافه کاری','پایان اضافه کاری','ساعت اضافه کاری','شرح اضافه کاری','مسئول اضافه کاری',
    'جمع ساعت','دریافتی روزانه','جریمه (روز)',
    'شروع کارکرد','پایان کارکرد','بازهٔ کارکرد'];
  // شمارهٔ ستون‌های ساعت و کد در WRK_HRS_COLS (برای نوع خانه در اکسل)

  /* بازهٔ پیوستهٔ کارکرد: اگر اضافه کاری درست از پایان کار روزانه شروع
     شده (یا درست به شروعش ختم شده)، یک بازه حساب می‌شود؛
     ۰۸:۰۰–۱۷:۰۰ و ۱۷:۰۰–۲۰:۰۰ ← ۰۸:۰۰–۲۰:۰۰. */
  function wrkSpan(d1, d2, o1, o2){
    const a1 = wrkNormTime(d1), a2 = wrkNormTime(d2), b1 = wrkNormTime(o1), b2 = wrkNormTime(o2);
    if(a1 && a2 && b1 && b2){
      if(b1 === a2) return [a1, b2];
      if(b2 === a1) return [b1, a2];
      return [a1, a2];
    }
    if(a1 && a2) return [a1, a2];
    if(b1 && b2) return [b1, b2];
    return ['', ''];
  }
  /* در اکسل: کد پرسنلیِ عددی به‌صورت عدد و ساعت‌ها به‌صورت «زمان»
     واقعی (hh:mm) نوشته می‌شوند، نه متن — تا مرتب‌سازی، جمع و فرمول
     درست کار کند. */
  function wrkXlsTypes(sh, timeCols, codeCols, headRow){
    if(!sh || !sh['!ref']) return;
    const R = XLSX.utils.decode_range(sh['!ref']);
    for(let r = headRow + 1; r <= R.e.r; r++){
      timeCols.forEach(c => {
        const ad = XLSX.utils.encode_cell({r, c});
        const cell = sh[ad];
        if(!cell || cell.v == null || cell.v === '') return;
        const t = wrkNormTime(cell.v);
        if(!t) return;
        const [h, m] = t.split(':').map(Number);
        sh[ad] = {t:'n', v: (h * 60 + m) / 1440, z:'hh:mm'};
      });
      codeCols.forEach(c => {
        const ad = XLSX.utils.encode_cell({r, c});
        const cell = sh[ad];
        if(!cell || cell.v == null || cell.v === '') return;
        const v = toEn(String(cell.v)).trim();
        if(/^\d{1,15}$/.test(v)) sh[ad] = {t:'n', v: Number(v), z:'0'};
      });
    }
  }

  let wrkHrsMode = 'day';      // day | month
  /* کارکرد: همان جست‌وجوی یکتای فهرست‌ها (نام، کد، سمت) روی جدول روز و بازه */
  let wrkHrsQ = '';
  const hrsQHtml = () => '<label class="wm2-q hrs-qq"><input type="search" id="hrsQ" value="' + esc(wrkHrsQ) + '" placeholder="جست‌وجوی نام، سمت یا کد" autocomplete="off"></label>';
  function hrsFilter(){ const q = normName(String(wrkHrsQ || '').trim()); document.querySelectorAll('#wrkBody table.hrs > tbody > tr').forEach(tr => { if(tr.classList.contains('hrs-sum')) return; const ok = !q || normName(toFa(tr.textContent || '')).indexOf(q) !== -1 || normName(tr.textContent || '').indexOf(q) !== -1; if(tr.hidden === ok) tr.hidden = !ok; }); }
  window.hrsFilter = hrsFilter;
  document.addEventListener('input', e => { if(e.target && e.target.id === 'hrsQ'){ wrkHrsQ = e.target.value; hrsFilter(); } });
  function wrkHrsHtml(){
    const bar = '<div class="kind-caps wrk-caps" id="wrkHrsCaps">'
      + '<button type="button" class="kcap sm' + (wrkHrsMode === 'day' ? ' on' : '')
      +   '" data-hmode="day">روزانه</button>'
      + '<button type="button" class="kcap sm' + (wrkHrsMode === 'month' ? ' on' : '')
      +   '" data-hmode="month">ماهانه</button>'
      + '<span class="grow"></span>'
      + '<span class="wrk-stat">' + esc(wrkHrsMode === 'day'
          ? wrkDateVal() : (function(){ const D = wrkRangeDays(); return D.length ? toFa(D[0]) + ' تا ' + toFa(D[D.length - 1]) + ' · ' + toFa(D.length) + ' روز' : ''; })()) + '</span>'
      + '</div>';

    if(wrkHrsMode === 'month'){ const D = wrkRangeDays(), f0 = D[0] || '', t0 = D[D.length - 1] || '';
      return bar
        + '<div class="wrk-bar hrs-rg">' + hrsQHtml()
        +   '<label class="hrs-d"><span>از</span><input type="text" class="date-in" inputmode="numeric" data-hrsfrom="1" value="' + esc(toFa(f0)) + '"></label>'
        +   '<label class="hrs-d"><span>تا</span><input type="text" class="date-in" inputmode="numeric" data-hrsto="1" value="' + esc(toFa(t0)) + '"></label>'
        +   '<span class="hrs-q">' + [['7', '۷ روز'], ['30', '۳۰ روز'], ['m', 'این ماه'], ['pm', 'ماه قبل']].map(([k, t]) => '<button type="button" data-hrsq="' + k + '">' + t + '</button>').join('') + '</span>'
        +   '<button type="button" class="hrs-fri' + (wrkFriFull() ? ' on' : '') + '" data-hrsfri="1"' + (isAdminUser() ? '' : ' disabled') + ' title="' + (isAdminUser() ? 'تعیین برای همهٔ پروژه' : 'فقط ادمین تغییر می‌دهد') + '"><i></i>جمعهٔ کاری = روز کامل ۸ ساعته</button>'
        /* دو خروجی با هم یک گروه‌اند و با هم به سطر بعد می‌روند (نه «لیست حقوق» تنها در یک سطر) */
        +   '<span class="hrs-out"><button type="button" class="mini" id="wrkPayXls" data-wfpay="1" title="هر کارگری که در این بازه در پروژه بوده، یک بار، با کارکرد و شبا">لیست حقوق</button><button type="button" class="mini go" id="wrkHrsXlsM">دانلود اکسل این بازه</button></span>'
        + '</div>'
        + '<div id="wrkHrsMonth"><div class="empty">در حال جمع‌بندی بازه…</div></div>'; }

    const rows = wrkHrsRows();
    const tH = rows.reduce((t, x) => t + x.dh, 0);
    const tO = rows.reduce((t, x) => t + x.oh, 0);
    const present = rows.filter(x => x.state !== 'غایب').length;
    return bar
      + '<div class="wrk-bar">' + hrsQHtml()
      + '<span class="wrk-stat"><b>' + toFa(present) + '</b> نفر حاضر از '
      +   '<b>' + toFa(rows.length) + '</b> · '
      +   '<b>' + toFa(Math.round(tH * 10) / 10) + '</b> ساعت کارکرد · '
      +   '<b>' + toFa(Math.round(tO * 10) / 10) + '</b> ساعت اضافه کاری</span>'
      + '<span class="grow"></span>'
      + '<button type="button" class="mini go" id="wrkHrsXls">دانلود اکسل این روز</button>'
      + '</div>'
      + '<div id="wrkBal" class="wrk-bal">در حال مقایسه با گزارش روزانه…</div>'
      + (rows.length
          ? '<div class="hrs-wrap"><table class="hrs"><thead><tr>'
            + ['کد','نام','سمت','وضعیت','بازهٔ کارکرد','کارکرد','اضافه','شرح روزانه','شرح اضافه کاری']
                .map(c => '<th>' + c + '</th>').join('')
            + '</tr></thead><tbody>'
            + rows.map(x => '<tr' + (x.auto ? ' class="hrs-auto"' : '') + '>'
                + '<td class="c">' + esc(toFa(x.pno)) + '</td>'
                + '<td>' + esc(x.name) + '</td>'
                + '<td>' + esc(x.role) + '</td>'
                + '<td class="c' + (x.state === 'غایب' ? ' bad' : '') + '">'
                +   esc(x.state) + (x.auto ? '<u title="ردیفی ثبت نشده">*</u>' : '') + '</td>'
                + '<td class="c">' + (x.span[0] && x.span[1] ? toFa(x.span[0]) + ' تا ' + toFa(x.span[1]) : '') + '</td>'
                + '<td class="c">' + (x.dh ? toFa(x.dh) : (x.state === 'غایب' ? '—' : '')) + '</td>'
                + '<td class="c">' + (x.oh ? toFa(x.oh) : '') + '</td>'
                + '<td>' + esc(x.dAct) + '</td>'
                + '<td>' + esc(x.oAct) + '</td>'
                + '</tr>').join('')
            + '</tbody></table></div>'
            + '<div class="xls-note">* یعنی برای آن نفر ردیفی ثبت نشده و طبق'
            + ' ساعت کاری همان روز حاضر حساب شده است.</div>'
          : '<div class="empty">برای این تاریخ کارگری در پروژه نیست.</div>');
  }

  /* جمع‌بندی سی روز: یک سطر برای هر کارگر */
  /* کارکرد بازه‌ای — بازهٔ آزاد (از/تا)، ترک کار و شروع کار در بازه، قاعدهٔ جمعه (تعیین ادمین: کار جمعه، مثلاً ۸ تا ۱۳، یک روز کامل ۸ ساعته) */
  let wrkHrsFrom = '', wrkHrsTo = '';
  const wrkFriFull = () => { try{ return !!(window.__pmRules || {}).wrkFriFull; }catch(e){ return false; } };
  /* ساعتِ حساب‌شدهٔ یک روز: جمعهٔ کاری با قاعدهٔ جمعه دست‌کم ۸ ساعت */
  function wrkDayCount(d, h){ h = +h || 0; if(h > 0 && wrkFriFull() && isFridayFa(d)) return Math.max(h, 8); return h; }
  window.wrkDayCount = wrkDayCount;
  function wrkRangeDays(){ const to = normDate(wrkHrsTo) || wrkDateVal(); let from = normDate(wrkHrsFrom); if(!from){ let c = to; for(let i = 0; i < 29; i++) c = faMinusDay(c); from = c; }
    if(faCmp(from, to) > 0){ const t0 = from; from = to; wrkHrsTo = t0; }
    const out = []; let c = normDate(wrkHrsTo) || to; for(let i = 0; i < 186 && c && faCmp(c, from) >= 0; i++){ out.push(c); c = faMinusDay(c); } return out.reverse(); }
  /* جمع‌بندی بازه برای هر کارگر یکتا: جدول ماهانه، اکسل و لیست حقوق همه از همین می‌خوانند */
  async function wrkRangeAgg(dates){
    const from = dates[0], to = dates[dates.length - 1];
    const {daily, ot} = await crewFetchRange(dates);
    const by = new Map();
    const get = w => {
      const k = w.code || w.name;
      if(!by.has(k)) by.set(k, {w, pno: w.pno || w.code || '', name: w.name, role: wrkRole(w, to) || wrkRole(w) || '', days:0, off:0, fri:0, hrs:0, oth:0, left:'', join:''});
      return by.get(k);
    };
    const dMap = new Map(), oMap = new Map();
    (daily || []).forEach(r => dMap.set(r.date_fa + '¦' + wrkRowKey(r), r));
    (ot || []).forEach(r => { const k = r.date_fa + '¦' + wrkRowKey(r); oMap.set(k, (oMap.get(k) || 0) + (wrkHours(r.t_start, r.t_end) || 0) + wrkOtX(r)); });
    const fri = wrkFriFull();
    dates.forEach(d => {
      const isF = isFridayFa(d);
      (workersAll || []).forEach(w => {
        if(!wrkOnDay(w, d)) return;
        const key = String(w.code || '');
        const rec = dMap.get(d + '¦' + key) || dMap.get(toEn(d) + '¦' + key) || dMap.get(toFa(d) + '¦' + key);
        /* جمعهٔ بی‌ثبت: تعطیل، نه حضور */
        if(isF && !rec && !oMap.has(d + '¦' + key)) return;
        const g = get(w);
        const st = rec ? String(rec.state || 'ok') : 'ok';
        if(st === 'off'){ g.off++; }
        else{
          const def = wrkDefTimes(d, w) || [];
          const h = (rec && (rec.t_in || rec.t_out)) ? (wrkDayHours(rec.t_in, rec.t_out) || 0) : (wrkDayHours(def[0], def[1]) || 0);
          if(h > 0 || !isF){ g.days++; if(isF) g.fri++; }
          g.hrs += wrkDayCount(d, h);
        }
        g.oth += (oMap.get(d + '¦' + key) || 0);
      });
    });
    /* شروع و ترک کار در بازه، از دوره‌های همکاری */
    (workersAll || []).forEach(w => { wrkPeriodsOf(w).forEach(p2 => {
      if(p2.to && faCmp(p2.to, from) >= 0 && faCmp(p2.to, to) <= 0){ const g = get(w); g.left = p2.to; }
      if(p2.from && faCmp(p2.from, from) >= 0 && faCmp(p2.from, to) <= 0){ const g = get(w); g.join = p2.from; } }); });
    const rows = Array.from(by.values()).sort((a, b) => (!!a.left - !!b.left) || String(a.role).localeCompare(String(b.role), 'fa') || String(a.name).localeCompare(String(b.name), 'fa'));
    return {rows, daily, ot, from, to};
  }
  async function wrkHrsMonthFill(){
    const box = document.getElementById('wrkHrsMonth');
    if(!box) return;
    try{
      const dates = wrkRangeDays(); if(!dates.length){ box.innerHTML = '<div class="empty">بازه درست نیست.</div>'; return; }
      const from = dates[0], to = dates[dates.length - 1];
      const {rows} = await wrkRangeAgg(dates);
      const fri = wrkFriFull();
      const r1 = n => Math.round(n * 10) / 10, L = rows.filter(g => g.left), J = rows.filter(g => g.join);
      const sum = k => rows.reduce((t, g) => t + g[k], 0);
      box.innerHTML = rows.length
        ? '<div class="hrs-kpi">'
          + [['نفر', rows.length], ['نفر-روز حضور', sum('days')], ['روز غیبت', sum('off')], ['ساعت کارکرد', r1(sum('hrs'))], ['ساعت اضافه‌کاری', r1(sum('oth'))], ['ترک کار', L.length], ['شروع کار', J.length]]
            .map(([t, v], i) => '<div class="' + (i === 5 && v ? 'bad' : i === 6 && v ? 'ok' : '') + '"><b>' + toFa(v) + '</b><small>' + t + '</small></div>').join('') + '</div>'
          + (L.length ? '<div class="hrs-left"><b>ترک کار در این بازه</b>' + L.map(g => '<span>' + esc(g.name) + ' <em>' + esc(g.role) + ' · ' + esc(toFa(g.left)) + '</em></span>').join('') + '</div>' : '')
          + '<div class="hrs-wrap"><table class="hrs"><thead><tr>'
          + ['#','کد','نام','سمت','روز حضور','روز غیبت', fri ? 'جمعه (روز کامل)' : 'جمعه','ساعت کارکرد','اضافه کاری','شروع / ترک']
              .map((c, i2) => '<th' + (i2 >= 4 ? ' class="c"' : '') + '>' + c + '</th>').join('')
          + '</tr></thead><tbody>'
          + rows.map((g, i) => '<tr' + (g.left ? ' class="hrs-gone"' : '') + '><td class="c">' + toFa(i + 1) + '</td>'
              + '<td class="c">' + esc(toFa(g.pno)) + '</td><td>' + esc(g.name) + '</td><td>' + esc(g.role) + '</td>'
              + '<td class="c">' + toFa(g.days) + '</td>'
              + '<td class="c' + (g.off ? ' bad' : '') + '">' + (g.off ? toFa(g.off) : '') + '</td>'
              + '<td class="c">' + (g.fri ? toFa(g.fri) : '') + '</td>'
              + '<td class="c">' + toFa(r1(g.hrs)) + '</td>'
              + '<td class="c">' + (g.oth ? toFa(r1(g.oth)) : '') + '</td>'
              + '<td class="c">' + (g.join ? '<em class="hrs-j">شروع ' + esc(toFa(g.join)) + '</em>' : '') + (g.left ? '<em class="hrs-l">ترک ' + esc(toFa(g.left)) + '</em>' : '') + '</td></tr>').join('')
          + '</tbody><tfoot><tr><td colspan="4">جمع</td>'
          + '<td class="c">' + toFa(sum('days')) + '</td><td class="c">' + toFa(sum('off')) + '</td><td class="c">' + toFa(sum('fri')) + '</td>'
          + '<td class="c">' + toFa(r1(sum('hrs'))) + '</td><td class="c">' + toFa(r1(sum('oth'))) + '</td><td></td></tr></tfoot>'
          + '</table></div>'
        : '<div class="empty">در این بازه کارگری در پروژه نبوده است.</div>';
    }catch(e){
      box.innerHTML = '<div class="empty">جمع‌بندی بازه انجام نشد.</div>';
    }
  }

  /* مقایسهٔ نفراتِ گزارش کارگری با گزارش روزانهٔ مهندس‌ها */
  async function wrkBalanceLine(){
    const el = document.getElementById('wrkBal');
    if(!el) return;
    const d = wrkDateVal();
    const head = wrkHrsRows().filter(x => x.state !== 'غایب').length;
    let inRep = 0, got = false;
    try{
      const day = await fetchDay(d);
      inRep = (day.rows || []).reduce((t, r) =>
        t + num(pick(r,F.ostad)) + num(pick(r,F.shagerd)), 0);
      got = true;
    }catch(e){}
    if(!got){ el.textContent = ''; return; }
    const diff = head - inRep;
    el.className = 'wrk-bal' + (diff > 0 ? ' warn' : (diff < 0 ? ' bad' : ' ok'));
    el.innerHTML = '<b>' + toFa(head) + '</b> نفر در گزارش کارگری · '
      + '<b>' + toFa(inRep) + '</b> نفر در گزارش‌های روزانه · '
      + (diff > 0
          ? '<u>' + toFa(diff) + ' نفر به‌عنوان «نیروی امانی» به گزارش روزانه اضافه می‌شود</u>'
          : (diff < 0
              ? '<u>گزارش روزانه ' + toFa(-diff) + ' نفر بیشتر از گزارش کارگری دارد</u>'
              : '<u>برابرند</u>'));
  }


  /* ====== اکسل کارکرد ======
     هر روز یک برگه که نامش خودِ تاریخ است؛ ردیف‌ها به ترتیب کد پرسنلی.
     بازه‌های کارکرد: اگر اضافه‌کاری به کار روزانه چسبیده، یک بازهٔ کامل؛
     اگر جدا بوده، هر دو بازه کنار هم در انتهای ردیف. یک برگهٔ جدا هم
     فقط بازه‌ها را دارد تا بشود یک‌بازه‌ای‌ها و دوبازه‌ای‌ها را مرتب کرد. */
  const XLS_HRS_COLS = ['ردیف','کد پرسنلی','نام و نام خانوادگی','سمت','وضعیت',
    'ورود','خروج','ساعت کارکرد','شرح فعالیت روزانه','محل کارکرد','مسئول روزانه',
    'شروع اضافه‌کاری','پایان اضافه‌کاری','ساعت اضافه‌کاری','شرح اضافه‌کاری','مسئول اضافه‌کاری',
    'جمع ساعت','تعداد بازه','شروع بازهٔ ۱','پایان بازهٔ ۱','شروع بازهٔ ۲','پایان بازهٔ ۲',
    'دریافتی روزانه','جریمه (روز)'];
  const XLS_HRS_TIME = [5, 6, 11, 12, 18, 19, 20, 21];
  const XLS_HRS_W = [5, 10, 24, 14, 9, 8, 8, 9, 34, 18, 18, 9, 9, 9, 30, 18, 9, 8, 9, 9, 9, 9, 12, 9];
  const XLS_SPAN_COLS = ['ردیف','کد پرسنلی','نام و نام خانوادگی','سمت','نوع بازه',
    'شروع بازهٔ ۱','پایان بازهٔ ۱','ساعت بازهٔ ۱','شروع بازهٔ ۲','پایان بازهٔ ۲','ساعت بازهٔ ۲','جمع ساعت'];
  const XLS_SPAN_TIME = [5, 6, 8, 9];
  /* بازه‌ها: یک بازهٔ پیوسته یا دو بازهٔ جدا */
  function wrkSpans(off, t1, t2, o1, o2){
    const a1 = off ? '' : wrkNormTime(t1), a2 = off ? '' : wrkNormTime(t2);
    const b1 = wrkNormTime(o1), b2 = wrkNormTime(o2);
    const A = (a1 && a2), B = (b1 && b2);
    if(A && B){
      if(b1 === a2) return [[a1, b2]];
      if(b2 === a1) return [[b1, a2]];
      return a1 <= b1 ? [[a1, a2], [b1, b2]] : [[b1, b2], [a1, a2]];
    }
    if(A) return [[a1, a2]];
    if(B) return [[b1, b2]];
    return [];
  }
  const pnoNum = v => { const n = parseInt(toEn(String(v || '')).replace(/[^\d]/g, ''), 10); return isNaN(n) ? Infinity : n; };
  const byPno = (a, b) => (pnoNum(a.pno) - pnoNum(b.pno)) || String(a.pno || '').localeCompare(String(b.pno || ''))
    || String(a.name || '').localeCompare(String(b.name || ''), 'fa');
  /* یک روز → اقلام یک‌دست (هم از فرم امروز، هم از پایگاه‌داده) */
  function wrkDayItems(day, dMap, oMap){
    const out = [];
    (workersAll || []).forEach(w => {
      if(!wrkOnDay(w, day)) return;
      const k = String(w.code || w.name);
      const d = dMap.get(k) || null, o = oMap.get(k) || null;
      const st = d ? String(d.state || 'ok') : 'ok';
      const def = wrkDefTimes(day, w) || [];
      const t1 = (d && (d.t_in || d.t1)) || (st === 'off' ? '' : (def[0] || ''));
      const t2 = (d && (d.t_out || d.t2)) || (st === 'off' ? '' : (def[1] || ''));
      const o1 = o ? (o.t_start || o.t1 || '') : '', o2 = o ? (o.t_end || o.t2 || '') : '';
      const dh = st === 'off' ? 0 : wrkDayCount(day, wrkDayHours(t1, t2) || 0);
      const oh = (o1 || o2) ? (wrkHours(o1, o2) || 0) + wrkOtX(o) : 0;
      out.push({pno: w.pno || w.code || '', name: w.name, role: wrkRole(w) || '', state: wrkStateOf(st).t,
        t1, t2, dh, dAct: d ? (d.activity || '') : '', dZone: d ? (d.zone || '') : '', dEng: d ? (d.engineer || '') : '',
        o1, o2, oh, oAct: o ? (o.activity || '') : '', oEng: o ? (o.engineer || '') : '',
        pay: wrkPayAt(w, day) || '', fine: w.fine || '', spans: wrkSpans(st === 'off', t1, t2, o1, o2)});
    });
    return out.sort(byPno);
  }
  function wrkSheetOf(items, title){
    const aoa = [[title], [], XLS_HRS_COLS];
    items.forEach((x, i) => {
      const s1 = x.spans[0] || ['', ''], s2 = x.spans[1] || ['', ''];
      aoa.push([i + 1, x.pno, x.name, x.role, x.state,
        toEn(x.t1 || ''), toEn(x.t2 || ''), x.dh || '', x.dAct, x.dZone, x.dEng,
        toEn(x.o1 || ''), toEn(x.o2 || ''), x.oh || '', x.oAct, x.oEng,
        Math.round(((x.dh || 0) + (x.oh || 0)) * 100) / 100,
        x.spans.length ? (x.spans.length === 1 ? 'یک بازه' : 'دو بازه') : '—',
        s1[0], s1[1], s2[0], s2[1], x.pay || '', x.fine || '']);
    });
    const sh = XLSX.utils.aoa_to_sheet(aoa);
    wrkXlsTypes(sh, XLS_HRS_TIME, [1], 2);
    sh['!cols'] = XLS_HRS_W.map(w => ({wch: w}));
    sh['!merges'] = [{s:{r:0, c:0}, e:{r:0, c:XLS_HRS_COLS.length - 1}}];
    sh['!autofilter'] = {ref: XLSX.utils.encode_range({s:{r:2, c:0}, e:{r:2 + items.length, c:XLS_HRS_COLS.length - 1}})};
    return sh;
  }
  function wrkSpanSheetOf(perDay){
    const multi = perDay.length > 1;
    const head = (multi ? ['تاریخ'] : []).concat(XLS_SPAN_COLS);
    const aoa = [['بازه‌های کارکرد — یک‌بازه‌ای‌ها و دوبازه‌ای‌ها'], [], head];
    let n = 0;
    perDay.forEach(([day, items]) => {
      /* اول یک‌بازه‌ای‌ها، بعد دوبازه‌ای‌ها؛ داخل هر کدام به ترتیب کد پرسنلی */
      items.filter(x => x.spans.length).slice().sort((a, b) => (a.spans.length - b.spans.length) || byPno(a, b)).forEach(x => {
        const s1 = x.spans[0] || ['', ''], s2 = x.spans[1] || ['', ''];
        const h1 = (s1[0] && s1[1]) ? (wrkDayHours(s1[0], s1[1]) || '') : '';
        const h2 = (s2[0] && s2[1]) ? (wrkHours(s2[0], s2[1]) || '') : '';
        aoa.push((multi ? [toFa(day)] : []).concat([++n, x.pno, x.name, x.role, x.spans.length === 1 ? 'یک بازه' : 'دو بازه',
          s1[0], s1[1], h1, s2[0], s2[1], h2, Math.round(((+h1 || 0) + (+h2 || 0)) * 100) / 100]));
      });
    });
    const sh = XLSX.utils.aoa_to_sheet(aoa);
    const off = multi ? 1 : 0;
    wrkXlsTypes(sh, XLS_SPAN_TIME.map(c => c + off), [1 + off], 2);
    sh['!cols'] = (multi ? [{wch:12}] : []).concat([5, 10, 24, 14, 10, 10, 10, 9, 10, 10, 9, 9].map(w => ({wch: w})));
    sh['!autofilter'] = {ref: XLSX.utils.encode_range({s:{r:2, c:0}, e:{r:2 + n, c:head.length - 1}})};
    return sh;
  }
  const xlsSheetName = d => toFa(d).replace(/\//g, '-');
  function xlsBookRtl(wb){ wb.Workbook = wb.Workbook || {}; wb.Workbook.Views = [{RTL: true}]; }

  function wrkHrsExcel(){
    if(!window.XLSX){ showDialog('err','اکسل در دسترس نیست','کتابخانهٔ اکسل بارگذاری نشده.'); return; }
    const d = wrkDateVal();
    const dMap = new Map(), oMap = new Map();
    wrkData.daily.forEach((v, k) => dMap.set(k, v));
    wrkData.ot.forEach((v, k) => oMap.set(k, v));
    const items = wrkDayItems(d, dMap, oMap);
    if(!items.length){ showDialog('warn','داده‌ای نیست','برای این تاریخ کارکردی ثبت نشده است.'); return; }
    const wb = XLSX.utils.book_new(); xlsBookRtl(wb);
    XLSX.utils.book_append_sheet(wb, wrkSheetOf(items, 'کارکرد کارگران — ' + toFa(d)), xlsSheetName(d));
    XLSX.utils.book_append_sheet(wb, wrkSpanSheetOf([[d, items]]), 'بازه‌ها');
    XLSX.writeFile(wb, 'کارکرد کارگران - ' + xlsSheetName(d) + '.xlsx');
  }

  /* لیست حقوق: هر کارگری که در بازه در پروژه بوده، یک بار، با کارکرد و اطلاعات واریز */
  const XLS_PAY_COLS = ['ردیف','کد پرسنلی','نام و نام خانوادگی','سمت','روز حضور','روز غیبت','جمعه','ساعت کارکرد','ساعت اضافه‌کاری',
    'دریافتی روزانه (ریال)','جریمه (روز)','نحوهٔ پرداخت','شماره شبا','بانک','صاحب حساب','نقدی آخر ماه (ریال)','شروع کار','ترک کار'];
  function wrkPaySheetOf(rows, from, to){
    const r1 = n => Math.round((+n || 0) * 10) / 10;
    const L = rows.slice().sort(byPno);
    const aoa = [['لیست حقوق کارگران — ' + toFa(from) + ' تا ' + toFa(to)], [], XLS_PAY_COLS];
    L.forEach((g, i) => { const w = g.w || {}, ib = String(w.iban || '');
      aoa.push([i + 1, g.pno, g.name, g.role, g.days, g.off || '', g.fri || '', r1(g.hrs), g.oth ? r1(g.oth) : '',
        wrkPayAt(w, to) || '', w.fine ? +toEn(String(w.fine)) || w.fine : '', WF_PM_T[w.payMode] || '',
        ib, ib ? (wfBank(ib) || '') : '', w.holder || (ib ? g.name : ''), +w.cash || '', g.join ? toFa(g.join) : '', g.left ? toFa(g.left) : '']); });
    const sum = k => L.reduce((t, g) => t + (+g[k] || 0), 0);
    aoa.push(['', '', 'جمع ' + toFa(L.length) + ' نفر', '', sum('days'), sum('off'), sum('fri'), r1(sum('hrs')), r1(sum('oth'))]);
    const sh = XLSX.utils.aoa_to_sheet(aoa);
    wrkXlsTypes(sh, [], [1], 2);
    sh['!cols'] = [5, 10, 24, 14, 9, 9, 7, 11, 12, 16, 9, 14, 30, 14, 22, 16, 11, 11].map(w => ({wch: w}));
    sh['!merges'] = [{s:{r:0, c:0}, e:{r:0, c:XLS_PAY_COLS.length - 1}}];
    sh['!autofilter'] = {ref: XLSX.utils.encode_range({s:{r:2, c:0}, e:{r:2 + L.length, c:XLS_PAY_COLS.length - 1}})};
    return sh;
  }
  const wrkRangeTag = (from, to) => xlsSheetName(from) + ' تا ' + xlsSheetName(to);

  /* اکسل بازهٔ انتخابی: اول لیست حقوق، بعد برگهٔ بازه‌ها، بعد هر روز برگهٔ خودش */
  async function wrkHrsExcelMonth(onlyPay){
    if(!window.XLSX){ showDialog('err','اکسل در دسترس نیست','کتابخانهٔ اکسل بارگذاری نشده.'); return; }
    const days = wrkRangeDays();
    if(!days.length){ showDialog('warn','بازه درست نیست','تاریخ «از» و «تا» را بررسی کنید.'); return; }
    const btn = document.getElementById(onlyPay ? 'wrkPayXls' : 'wrkHrsXlsM'), lbl = btn ? btn.textContent : '';
    if(btn){ btn.disabled = true; btn.textContent = 'در حال گرفتن…'; }
    try{
      /* شبا و اطلاعات واریز فقط برای کسی که اکسل مالی را می‌بیند */
      const fin = !!(window.xlOk && window.xlOk());
      if(onlyPay && !fin) return;
      if(fin){ try{ await wfLoad(true); workersAll.forEach(wfApply); }catch(e){} }
      const {rows, daily, ot, from, to} = await wrkRangeAgg(days);
      if(!rows.length){ showDialog('warn','داده‌ای نیست','در این بازه کارگری در پروژه نبوده است.'); return; }
      const wb = XLSX.utils.book_new(); xlsBookRtl(wb);
      if(fin) XLSX.utils.book_append_sheet(wb, wrkPaySheetOf(rows, from, to), 'لیست حقوق');
      if(onlyPay){ XLSX.writeFile(wb, 'لیست حقوق کارگران - ' + wrkRangeTag(from, to) + '.xlsx'); return; }
      const byDay = (L, dd) => { const k = toEn(dd), m = new Map(); (L || []).forEach(r => { if(toEn(String(r.date_fa || '')) === k) m.set(wrkRowKey(r), r); }); return m; };
      const perDay = [];
      days.forEach(dd => {
        const dMap = byDay(daily, dd), oMap = byDay(ot, dd);
        const items = wrkDayItems(dd, dMap, oMap);
        if(!items.length || isFridayFa(dd) && !dMap.size && !oMap.size) return;
        perDay.push([dd, items]);
      });
      if(perDay.length){
        XLSX.utils.book_append_sheet(wb, wrkSpanSheetOf(perDay), 'بازه‌ها');
        perDay.forEach(([dd, items]) =>
          XLSX.utils.book_append_sheet(wb, wrkSheetOf(items, 'کارکرد کارگران — ' + toFa(dd)), xlsSheetName(dd)));
      }
      XLSX.writeFile(wb, 'کارکرد کارگران - ' + wrkRangeTag(from, to) + '.xlsx');
    }catch(err){
      showDialog('err','گرفته نشد', friendlyErr(err));
    }finally{
      if(btn){ btn.disabled = false; btn.textContent = lbl; }
    }
  }

