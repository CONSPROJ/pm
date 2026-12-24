  /* ====== پنجرهٔ پیام (موفقیت / خطا) ====== */
  /* ۸۵۰: پنجرهٔ ثبت موفق گزارش (پیمانکاری و کارگری) — با انیمیشن؛ ۹ ثانیه بعد خودش بسته می‌شود (با نگه‌داشتن نشانگر، نه) */
  function repDonePop(o){
    try{ window.sbDone && window.sbDone(); }catch(e){}
    o = o || {};
    try{ const old = document.getElementById('rdnBg'); if(old) old.remove(); }catch(e){}
    const bg = document.createElement('div'); bg.id = 'rdnBg'; bg.className = 'rdn-bg';
    const PC = ['var(--ok)', 'var(--sky)', 'var(--warn)', '#8a6bb8', 'var(--ok)', 'var(--alert)'];
    let parts = ''; for(let i = 0; i < 16; i++){ const a = (i / 16) * Math.PI * 2 + (i % 2 ? .2 : 0), d = 52 + (i % 3) * 14;
      parts += '<i class="p" style="--pc:' + PC[i % PC.length] + ';--dx:' + Math.round(Math.cos(a) * d) + 'px;--dy:' + Math.round(Math.sin(a) * d) + 'px;--rt:' + (i * 47 % 360) + 'deg;' + (i % 3 === 0 ? 'border-radius:50%;' : '') + '"></i>'; }
    const st = (o.stats || []).filter(x => x && x[0] != null && (x[0] > 0 || x[3]));
    const ls = (o.list || []).filter(Boolean);
    let tm = ''; try{ tm = new Date().toLocaleTimeString('fa-IR', {hour:'2-digit', minute:'2-digit'}); }catch(e){}
    bg.innerHTML = '<div class="rdn" role="dialog" aria-modal="true" aria-labelledby="rdnT">'
      + '<div class="rdn-ic" aria-hidden="true"><span class="w"></span><span class="w"></span>' + parts
      + '<svg viewBox="0 0 84 84"><circle class="r" cx="42" cy="42" r="40"/><circle class="c" cx="42" cy="42" r="33"/><path class="k" d="M28 43.5l9.5 9.5L57 33.5"/></svg></div>'
      + '<h3 id="rdnT">' + esc(o.title || 'گزارش ثبت شد') + '</h3>'
      + (o.sub ? '<p>' + esc(o.sub) + '</p>' : '')
      + (st.length ? '<div class="rdn-st" style="grid-template-columns:repeat(' + Math.min(4, st.length) + ',minmax(0,1fr))">' + st.map((x, i) => '<div class="' + (x[2] || '') + '" style="animation-delay:' + (.62 + i * .07).toFixed(2) + 's"><b data-n="' + (+x[0] || 0) + '">' + toFa(0) + '</b><small>' + esc(x[1]) + '</small></div>').join('') + '</div>' : '')
      + (ls.length ? '<div class="rdn-ls">' + ls.slice(0, 8).map((t, i) => '<span style="animation-delay:' + (.8 + i * .05).toFixed(2) + 's">' + esc(t) + '</span>').join('') + (ls.length > 8 ? '<span style="animation-delay:1.2s">+' + toFa(ls.length - 8) + '</span>' : '') + '</div>' : '')
      + '<div class="rdn-tm"><i></i>در سرور ثبت شد' + (tm ? ' · ساعت ' + esc(toFa(tm)) : '') + (o.by ? ' · ' + esc(o.by) : '') + '</div>'
      + '<div class="rdn-bt">' + (o.viewLabel ? '<button type="button" data-rdn="view">' + esc(o.viewLabel) + '</button>' : '') + '<button type="button" class="pr" data-rdn="ok">باشه</button></div>'
      + '<span class="rdn-bar"></span></div>';
    document.body.appendChild(bg);
    let done = false;
    const close = (fn) => { if(done) return; done = true; clearTimeout(bg.__t); document.removeEventListener('keydown', onKey, true); bg.classList.add('out'); setTimeout(() => { bg.remove(); if(fn) try{ fn(); }catch(e){} }, 200); };
    const onKey = e => { if(e.key === 'Escape' || e.key === 'Enter'){ e.preventDefault(); e.stopPropagation(); close(); } };
    document.addEventListener('keydown', onKey, true);
    bg.addEventListener('click', e => { const b = e.target.closest('[data-rdn]'); if(e.target === bg || (b && b.dataset.rdn === 'ok')) close(); else if(b && b.dataset.rdn === 'view') close(o.onView); });
    /* شمارش آمار */
    const nums = bg.querySelectorAll('[data-n]'), t0 = performance.now() + 620, reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tick = now => { const k = reduce ? 1 : Math.max(0, Math.min(1, (now - t0) / 650)), e = 1 - Math.pow(1 - k, 3);
      nums.forEach(n => { const v = +n.dataset.n * e; n.textContent = toFa(Number.isInteger(+n.dataset.n) ? Math.round(v) : Math.round(v * 10) / 10); }); if(k < 1 && !done) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    /* بستن خودکار؛ با نگه‌داشتن نشانگر یا فوکوس متوقف می‌شود */
    const card = bg.querySelector('.rdn'); let left = 10100, at = Date.now();
    const arm = () => { at = Date.now(); bg.__t = setTimeout(() => close(), left); };
    card.addEventListener('pointerenter', () => { clearTimeout(bg.__t); left -= Date.now() - at; });
    card.addEventListener('pointerleave', arm);
    arm();
    try{ if(navigator.vibrate) navigator.vibrate(18); }catch(e){}
    return bg;
  }
  window.repDonePop = repDonePop;
  function showDialog(type, title, text){
    /* انصرافِ کاربر از پنجرهٔ رد/ارسال دوباره خطا نیست */
    if(window.RJ_CANCELS && window.RJ_CANCELS.indexOf(String(text || '')) !== -1){ try{ shrToast(String(text)); }catch(e){} return; }
    /* «انجام شد» کوتاه = پیام کوتاه پایین صفحه، نه پنجره‌ای که باید بست (یک الگو در کل سایت).
       استثنا: متن بلند، یا هر چیزی دربارهٔ رمز، لینک، کلید یا کد که کاربر باید با دقت بخواند یا کپی کند. */
    if(type === 'ok'){ const tx = String(text || ''), all = String(title || '') + ' ' + tx;
      if(tx.length <= 160 && !/رمز|لینک|کلید|توکن|کپی/.test(all)){ try{ shrToast(tx || title || 'انجام شد', {title: tx ? title : ''}); return; }catch(e){} } }
    const bg = document.getElementById('msgModal');
    if(!bg){ alert(text); return; }
    document.getElementById('msgModalTitle').textContent = title || (type === 'ok' ? 'انجام شد' : 'خطا');
    bg.setAttribute('data-dtype', type || 'err');
    document.getElementById('msgModalIcon').innerHTML = icon(type === 'ok' ? 'check' : type === 'warn' ? 'warning' : 'x');
    document.getElementById('msgModalText').textContent = text || '';
    document.getElementById('msgModalAcc').hidden = !/^(دسترسی|اجازه) ندارید/.test(title || '');
    bg.hidden = false;
  }
  /* پنجرهٔ تأیید — به‌جای confirm مرورگر که در برخی مرورگرها بی‌اثر است */
  /* قرمز فقط برای کاری که چیزی را از بین می‌برد یا رد می‌کند؛ بقیه (آپلود، ثبت، ذخیره…) رنگ اصلی سایت */
  const ASK_RED = /^(حذف|پاک|خالی|بردار|برداشتن|رد( |$)|لغو|خروج|بیرون|باطل|خاموش|جایگزین|بازگردان|برگردان)/;
  function askConfirm(title, text, okLabel){
    const red = ASK_RED.test(String(okLabel || title || '').trim());
    return new Promise(resolve => {
      // پنجره با DOM API ساخته می‌شود و ارجاع‌ها نگه داشته می‌شوند،
      // تا اگر عنصر قبلی خالی یا خراب بود، دوباره از نو ساخته شود.
      /* شناسه‌اش با پنجرهٔ «کپی پیش از ثبت» (confirmModal) یکی بود؛ پاک
         کردن پنجرهٔ قبلی، آن پنجره را هم از صفحه برمی‌داشت و دکمهٔ
         «ثبت گزارش» تا تازه‌سازی صفحه بی‌اثر می‌شد. */
      const old = document.getElementById('askConfirmModal');
      if(old) moDrop('askConfirmModal');

      const bg = moGone(document.createElement('div'));
      bg.id = 'askConfirmModal';
      bg.className = 'modal-bg';

      const card = document.createElement('div');
      card.className = 'modal-card';

      const head = document.createElement('div');
      head.className = 'mc-head';
      const ic = document.createElement('span');
      ic.className = 'mc-ic';
      ic.innerHTML = red ? UI_I.warn : icon('question');
      const ttl = document.createElement('b');
      ttl.className = 'mc-title';
      ttl.textContent = title || 'تأیید می‌کنید؟';
      head.appendChild(ic); head.appendChild(ttl);

      const body = document.createElement('div');
      body.className = 'mc-text';
      body.textContent = text || '';

      const acts = document.createElement('div');
      acts.className = 'mc-acts';
      const yes = document.createElement('button');
      yes.type = 'button';
      yes.className = red ? 'add danger-btn' : 'add go';
      yes.textContent = okLabel || 'تأیید';
      const no = document.createElement('button');
      no.type = 'button';
      no.className = 'mini';
      no.textContent = 'انصراف';
      acts.appendChild(yes); acts.appendChild(no);

      card.appendChild(head); card.appendChild(body); card.appendChild(acts);
      bg.appendChild(card);
      document.body.appendChild(bg);

      let settled = false;
      const onEsc = ev => { if(ev.key === 'Escape') done(false); };
      const done = v => {
        if(settled) return;
        settled = true;
        document.removeEventListener('keydown', onEsc);   // شنونده در هر مسیر خروج پاک شود، نه فقط با Escape
        bg.remove();
        resolve(v);
      };
      yes.addEventListener('click', ev => { ev.stopPropagation(); done(true); });
      no.addEventListener('click',  ev => { ev.stopPropagation(); done(false); });
      bg.addEventListener('click',  ev => { if(ev.target === bg) done(false); });
      document.addEventListener('keydown', onEsc);
      setTimeout(() => yes.focus(), 40);
    });
  }

  (function(){
    const bg = document.getElementById('msgModal');
    if(!bg) return;
    const close = () => { bg.hidden = true; };
    document.getElementById('msgModalX').addEventListener('click', close);
    document.getElementById('msgModalOk').addEventListener('click', close);
    bg.addEventListener('click', e => { if(e.target === bg) close(); });
    document.addEventListener('keydown', e => { if(e.key === 'Escape' && !bg.hidden) close(); });
  })();



  /* باز کردن یک نفر در لیست فعالیت دسته‌هایش را باز نمی‌کند؛ هر دسته
     (اجرایی، دفتر فنی، تکمیل‌شده …) بسته می‌ماند تا خودِ کاربر بازش کند. */

  /* کلید دسته‌بندی لیست فعالیت */
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-tkgrp]');
    if(!g || g.dataset.tkgrp === taskGroup) return;
    taskGroup = g.dataset.tkgrp;
    try{ localStorage.setItem(pjLs('taskGroup'), taskGroup); }catch(err){}
    document.querySelectorAll('[data-tkgrp]').forEach(x => x.classList.toggle('on', x.dataset.tkgrp === taskGroup));
    try{ applyTaskFilters(); }catch(err){}
  });

  /* کلید نمای لیست فعالیت */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-tkview]');
    if(!b || b.dataset.tkview === taskView) return;
    taskView = b.dataset.tkview;
    try{ localStorage.setItem(pjLs('taskView'), taskView); }catch(err){}
    document.querySelectorAll('[data-tkview]').forEach(x => x.classList.toggle('on', x.dataset.tkview === taskView));
    /* پنجره‌های باز، باز بمانند */
    const openIds = Array.from(document.querySelectorAll('#taskView .eng.foldable.open')).map(x => x.id);
    const openSubs = Array.from(document.querySelectorAll('#taskView .eng.foldable.open .subsec.open > .subsec-head b'))
      .map(x => x.closest('.eng').id + '|' + x.textContent);
    try{ applyTaskFilters(); }catch(err){}
    openIds.forEach(id => { const el = document.getElementById(id); if(el){ el.classList.add('open'); const a = el.querySelector('.eng-ar'); if(a) a.textContent = '▴'; } });
    document.querySelectorAll('#taskView .eng.foldable.open .subsec > .subsec-head b').forEach(x => {
      if(openSubs.indexOf(x.closest('.eng').id + '|' + x.textContent) !== -1){
        const sub = x.closest('.subsec'); sub.classList.add('open');
        const a = sub.querySelector('.ss-ar'); if(a) a.textContent = '▴';
      }
    });
  });

  /* گزارش مالی و اداری: سطرهای فهرست، مطالبات و پرش از نمودارها */
  document.getElementById('reportView').addEventListener('click', e => {
    const fr = e.target.closest('.ar-kind [data-afr]');
    if(fr && !e.target.closest('.afr-body')){ arFill(fr); try{ wrkOpenFastRow(fr); }catch(err){} return; }
    const rh = e.target.closest('.rc2-h');
    if(rh){
      const it = rh.parentElement; const on = !it.classList.contains('is-open');
      it.classList.toggle('is-open', on); rh.setAttribute('aria-expanded', on ? 'true' : 'false');
      return;
    }
    const pj = e.target.closest('[data-rcjump]');
    if(pj){
      const it = Array.from(document.querySelectorAll('#reportView .rc2')).find(x => x.dataset.rcparty === pj.dataset.rcjump);
      if(it){ it.classList.add('is-open'); const hb = it.querySelector('.rc2-h'); if(hb) hb.setAttribute('aria-expanded','true');
        try{ scrollToSection(it); }catch(err){ it.scrollIntoView({behavior:'smooth', block:'center'}); }
        it.classList.remove('flash'); void it.offsetWidth; it.classList.add('flash'); }
      return;
    }
    const aj = e.target.closest('[data-arjump]');
    if(aj){
      const row = document.querySelector('#reportView .ar-kind [data-afr="' + CSS.escape(aj.dataset.arjump) + '"]');
      if(row){
        arFill(row);
        try{ wrkOpenFastRow(row, true); }catch(err){}
        try{ scrollToSection(row); }catch(err){ row.scrollIntoView({behavior:'smooth', block:'center'}); }
        row.classList.remove('flash'); void row.offsetWidth; row.classList.add('flash');
      }
    }
  });

  /* تیکِ «الحاقیه» خانهٔ شمارهٔ الحاقیه را باز و بسته می‌کند */
  document.addEventListener('change', e => {
    const tg = e.target.closest && e.target.closest('.a-cIsAdd');
    if(!tg) return;
    const inp = tg.closest('.add-row').querySelector('.a-cAdd');
    if(!inp) return;
    inp.disabled = !tg.checked;
    if(tg.checked){ if(!inp.value) inp.value = '۱'; setTimeout(() => { inp.focus(); inp.select(); }, 0); }
  });

  /* ====== الحاقیه ======
     قراردادهای اصلی (بدون شمارهٔ الحاقیه)، تازه‌ترین اول؛ شمارهٔ الحاقیهٔ بعدی هر قرارداد */
  function ctMainContracts(){
    return (adminAll || []).filter(x => x.kind === 'contract' && x.row && !String(pick(x.row,AD.cAdd) || '').trim() && pick(x.row,AD.cNo)).map(x => x.row)
      .sort((a, b) => String(pick(b,AD.cDate) || '').localeCompare(String(pick(a,AD.cDate) || '')));
  }
  function ctNextAdd(row){
    const k = cctNoK(row); let mx = 0;
    (adminAll || []).forEach(x => { if(x.kind === 'contract' && x.row && cctNoK(x.row) === k) mx = Math.max(mx, cctAddV(x.row)); });
    return mx + 1;
  }
  /* الحاقیه فقط با فرم مخصوص؛ همهٔ دکمه‌های «+ الحاقیه» و میان‌بر فرم قرارداد تازه */
  document.addEventListener('click', e => {
    const ad = e.target.closest && e.target.closest('[data-ctaddend]');
    if(ad){ e.preventDefault(); e.stopPropagation(); if(window.ctAmdOpen) window.ctAmdOpen(ad.dataset.ctaddend); return; }
    const pkb = e.target.closest && e.target.closest('[data-ca3pick]');
    if(pkb){ const pk = pkb.parentElement.querySelector('.ca3-pk'); pk.hidden = !pk.hidden; if(!pk.hidden){ const q = pk.querySelector('.ca3-q'); q.dispatchEvent(new Event('input', {bubbles:true})); q.focus(); } return; }
    const hit = e.target.closest && e.target.closest('[data-ca3main]');
    if(hit){ e.preventDefault(); e.stopPropagation();
      /* فرم الحاقیه روی فرم ثبت تازه باز می‌شود؛ با «انصراف» یا × فقط خودش بسته می‌شود و فرم ثبت سر جایش می‌ماند.
         فقط پس از ثبت موفق الحاقیه، فرم قرارداد تازه (که خالی مانده) کنار می‌رود. */
      const nf = hit.closest('[data-new-kind]');
      if(window.ctAmdOpen) window.ctAmdOpen(hit.dataset.ca3main, undefined, {onSaved: () => { try{ const cx = nf && nf.isConnected && nf.querySelector('[data-cancel]'); if(cx) cx.click(); }catch(er){} }}); }
  }, true);
  document.addEventListener('input', e => {
    const q = e.target; if(!q || !q.classList || !q.classList.contains('ca3-q')) return;
    const v = toEn(String(q.value || '').trim()), res = q.parentElement.querySelector('.ca3-res');
    const L = ctMainContracts().filter(r => !v || toEn([pick(r,AD.cNo), pick(r,AD.cTitle), pick(r,AD.cParty)].join(' ')).indexOf(v) !== -1).slice(0, 8);
    res.innerHTML = L.length ? L.map(r => '<button type="button" class="ca3-hit" data-ca3main="' + esc(pick(r,AD.id)) + '"><b>' + esc(toFa(pick(r,AD.cNo) || '')) + ' — ' + esc(pick(r,AD.cTitle) || 'قرارداد') + '</b><small>' + esc(pick(r,AD.cParty) || '') + '</small></button>').join('')
      : '<div class="ca3-none">قراردادی پیدا نشد؛ اول قرارداد اصلی را ثبت کنید.</div>';
  });
  window.ctMainOf = r => { try{ const k = cctNoK(r); return (adminAll || []).map(x => x.row).find(x => x && x.__k !== 1 && cctNoK(x) === k && !cctAddV(x) && (adminAll || []).some(a => a.kind === 'contract' && a.row === x)) || null; }catch(e){ return null; } };
  /* زبانه‌های کارت نیروی انسانی — هم در گزارش، هم در پنجرهٔ پرونده */
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-hrtab]');
    if(!t) return;
    const box = t.closest('.hr2');
    if(!box) return;
    box.querySelectorAll(':scope > .hr-tabs > [data-hrtab]').forEach(b => b.classList.toggle('on', b === t));
    box.querySelectorAll(':scope > .hr-pane').forEach(p => p.classList.toggle('on', p.dataset.pane === t.dataset.hrtab));
  });
  /* ====== دکمهٔ بازگشت ======
     وقتی از یک پنجره (پروندهٔ پیمانکار، اعلان‌ها، کارت‌های فعالیت،
     پروفایل) به جای دیگری از برنامه می‌رویم، یک «بازگشت» شناور می‌ماند
     که همان پنجره را دوباره باز می‌کند. */
  const navBackStack = [];
  function pushNavBack(label, fn){
    navBackStack.push({label, fn, t: Date.now()});
    if(navBackStack.length > 6) navBackStack.shift();
    paintNavBack();
  }
  function paintNavBack(){
    let b = document.getElementById('navBack');
    const top = navBackStack[navBackStack.length - 1];
    if(!top){ if(b) b.remove(); return; }
    if(!b){
      b = document.createElement('div');
      b.id = 'navBack'; b.setAttribute('role', 'navigation');
      b.addEventListener('click', e => {
        /* ✕ کوچک: فقط بستن نوار بازگشت */
        if(e.target.closest('.nb-x')){ navBackStack.length = 0; paintNavBack(); return; }
        const it = navBackStack.pop();
        paintNavBack();
        if(it) try{ it.fn(); }catch(err){}
      });
      document.body.appendChild(b);
    }
    b.innerHTML = '<button type="button" class="nb-go">' + icon('caret-right') + '<span>' + esc(top.label) + '</span></button><button type="button" class="nb-x" aria-label="بستن نوار بازگشت">' + icon('x', 'xi') + '</button>';
    b.classList.remove('in'); void b.offsetWidth; b.classList.add('in');
  }
  /* با رفتن به زبانهٔ دیگری با دست، بازگشتِ قدیمی معنایی ندارد */
  ['tabHome','tabWrite','tabView','tabAdmin','tabTasks'].forEach(id => {
    const t = document.getElementById(id);
    if(t) t.addEventListener('click', () => { navBackStack.length = 0; paintNavBack(); });
  });
  window.pushNavBack = pushNavBack;

  document.addEventListener('click', e => {
    if(e.target.closest('[data-admdl]')) return;     // دکمهٔ دانلود داخل سطر: فقط دانلود
    const d = e.target.closest('.hrd[data-goto-id], .hr2 .stm[data-goto-id], .hr2 .cfd[data-goto-id], .hr2 .cf-st[data-goto-id], .hr2 .cff[data-goto-id], .pv-docs .cff[data-goto-id], .cfdl-r[data-goto-id]');
    if(!d) return;
    e.stopPropagation();
    if(d.closest('#profileModal')){ const pm = document.getElementById('profileModal'); if(pm) pm.hidden = true; }
    const m = document.getElementById('ctProfModal');
    if(m){
      const name = m.dataset.ctname || '';
      if(name) pushNavBack('پروندهٔ ' + name, () => openContractorProfile(name));
      m.remove(); document.body.style.overflow = ''; document.body.classList.remove('ctp-open');
    }
    try{ gotoAdminItem(d.dataset.gotoKind || 'statement', d.dataset.gotoId, ''); }catch(err){}
  }, true);
