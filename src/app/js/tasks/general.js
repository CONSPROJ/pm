  /* ====== ابلاغ فعالیت عمومی: یک فعالیت برای چند نفر ====== */
  function canSendGeneral(){ return can('task.general'); }


  const genFillers = [];   // برای تازه کردن فهرست افراد در همهٔ کادرها

  function wireGeneralBox(boxId){
    const box = document.getElementById(boxId || 'genBox');
    if(!box || box.dataset.wired === '1') return;
    box.dataset.wired = '1';
    const q = sel => box.querySelector(sel);
    const people = q('.g-people');

    function fillGenPeople(){
      const keep = new Set(Array.from(people.querySelectorAll('.pchip.on')).map(b => b.dataset.gp));
      const names = allPeopleNames();
      people.innerHTML = names.length
        ? names.map(n =>
            '<button type="button" class="pchip'+(keep.has(n) ? ' on' : '')+'" data-gp="'+esc(n)+'">'
            + avatarHtml(n) + '<span>'+esc(n)+'</span></button>').join('')
        : '<div class="empty">فهرست افراد هنوز خوانده نشده است. یک‌بار دکمهٔ «نمایش گزارش» را بزنید.</div>';
    }
    fillGenPeople();
    genFillers.push(fillGenPeople);

    const tgl = q('.g-toggle');
    tgl.addEventListener('click', () => {
      const open = box.classList.toggle('open');
      tgl.querySelector('.nf-ar').textContent = open ? '▴' : '▾';
      if(open) fillGenPeople();
    });

    people.addEventListener('click', e => {
      const b = e.target.closest('.pchip');
      if(b) b.classList.toggle('on');
    });
    q('.g-all').addEventListener('click', () =>
      people.querySelectorAll('.pchip').forEach(b => b.classList.add('on')));
    q('.g-none').addEventListener('click', () =>
      people.querySelectorAll('.pchip').forEach(b => b.classList.remove('on')));

    q('.g-send').addEventListener('click', async () => {
      const val = sel => String((q(sel) || {}).value || '').trim();
      const title = val('.g-title');
      const picked = Array.from(people.querySelectorAll('.pchip.on')).map(b => b.dataset.gp);

      if(!title) return needField(q('.g-title'), 'عنوان فعالیت را بنویسید');
      if(!picked.length) return showDialog('err','گیرنده‌ای انتخاب نشده','دست‌کم یک نفر را انتخاب کنید.');

      const btn = q('.g-send');
      btn.disabled = true;
      const old = btn.textContent;
      btn.textContent = 'در حال ابلاغ...';

      try{
        await createGeneral(picked, title,
          normDate(val('.g-start')) || todayShamsi(),
          normDate(val('.g-due')) || null,
          val('.g-note') || null,
          val('.g-pos') || null);

        clearNetCache();
        showDialog('ok','ابلاغ شد',
          'فعالیت به ' + toFa(picked.length) + ' نفر ابلاغ شد، در لیست فعالیت هرکدام نشست و اعلانش هم فرستاده شد.');
        ['.g-title','.g-start','.g-due','.g-pos','.g-note'].forEach(sel => {
          const el = q(sel); if(el) el.value = '';
        });
        people.querySelectorAll('.pchip').forEach(b => b.classList.remove('on'));
        box.classList.remove('open');
        tgl.querySelector('.nf-ar').textContent = '▾';
        if(typeof tasksLoaded !== 'undefined') tasksLoaded = false;
        const gp0 = document.getElementById('genListPanel');
        if(gp0 && gp0.classList.contains('open')) loadGeneralList();
        if(document.getElementById('genListBodyPf')){
          if(profileState.cal) profileState.cal.ym = null;
          if(profileState.genCal) profileState.genCal.ym = null;
          await renderProfile();   // تقویم و فهرست‌ها همان لحظه تازه می‌شوند
        }
      }catch(err){
        showDialog('err','ابلاغ انجام نشد', friendlyErr(err));
      }finally{
        btn.disabled = false;
        btn.textContent = old;
      }
    });
  }

  function refreshGenPeople(){ genFillers.forEach(f => { try{ f(); }catch(e){} }); }

  /* ====== فعالیت عمومی اداری ======
     کاری که خود شخص برای خودش ثبت می‌کند: ارسال ایمیل، اسکن سند، نوشتن گزارش…
     گیرنده ندارد و با «ابلاغ فعالیت عمومی» فرق دارد. */
  const CHORE_SIDE = 'کار اداری';

  /* فعالیت ابلاغی وقتی گیرنده «انجام شد» می‌زند، در انتظار تأیید مدیر می‌ماند.
     ستون approved در جدول tasks این را نگه می‌دارد؛ اگر نبود، تأیید لازم نیست. */
  const isApproved = r => {
    const v = pick(r, T.approved);
    return v === true || String(v) === 'true';
  };
  const needsApproval = r =>
    String(pick(r,T.side) || '').trim() === GENERAL_SIDE
    && taskStatus(r).cls === 'done' && !isApproved(r);
  const canApprove = () => can('task.approve');

  function choreBoxHtml(){
    /* همان قالب فرم‌های اداری: کلاس نوع برای رنگ نشانه، همان سرتیتر
       و همان ردیف دکمه‌های پایین فرم */
    return '<div class="rv adm-k adm-chore nf chore-box" id="choreBox" data-persist="1">'
      + '<button type="button" class="nf-toggle ch-toggle">'
      +   '<span class="nf-plus">+</span><b>ثبت فعالیت تازه</b>'
      +   '<span class="nf-hint">برای وارد کردن اطلاعات باز کنید</span>'
      +   '<span class="nf-ar">▾</span></button>'
      + '<div class="nf-body">'
      +   '<div class="edit-grid">'
      +     '<div class="field"><label>عنوان کار</label>'
      +       '<input type="text" class="ch-title" placeholder="مثلاً: ارسال ایمیل صورت‌وضعیت به کارفرما"></div>'
      +     '<div class="field"><label>تاریخ شروع</label>'
      +       '<input type="text" class="ch-start date-in" placeholder="۱۴۰۵/۰۱/۰۱"></div>'
      +     '<div class="field"><label>موعد اتمام</label>'
      +       '<input type="text" class="ch-due date-in" placeholder="۱۴۰۵/۰۱/۰۷"></div>'
      +     '<div class="field"><label>مسئول</label>'
      +       '<input type="text" class="ch-owner" hidden>'
      +       '<div class="ch-combo"></div></div>'
      +   '</div>'
      +   '<div class="field"><label>شرح</label>'
      +     '<textarea class="ch-note" placeholder="اختیاری"></textarea></div>'
      +   '<div class="row-act nf-foot">'
      +     '<button type="button" class="add ch-save">ثبت فعالیت</button>'
      +     '<button type="button" class="mini ch-cancel">انصراف</button>'
      +   '</div>'
      + '</div></div>';
  }

  function wireChoreBox(){
    const box = document.getElementById('choreBox');
    if(!box || box.dataset.wired === '1') return;
    box.dataset.wired = '1';
    const q = sel => box.querySelector(sel);

    const tgl = q('.ch-toggle');
    tgl.addEventListener('click', () => {
      const open = box.classList.toggle('open');
      tgl.querySelector('.nf-ar').textContent = open ? '▴' : '▾';
    });

    /* مثل فرم‌های دیگر، تاریخ‌ها از امروز پر می‌شوند */
    const today = todayShamsi();
    if(q('.ch-start') && !q('.ch-start').value) q('.ch-start').value = today;
    if(q('.ch-due') && !q('.ch-due').value) q('.ch-due').value = today;
    const cx = q('.ch-cancel');
    if(cx) cx.addEventListener('click', () => {
      ['.ch-title','.ch-note'].forEach(sel => { const el = q(sel); if(el) el.value = ''; });
      box.classList.remove('open');
      const ar = q('.nf-ar'); if(ar) ar.textContent = '▾';
    });

    const inp = q('.ch-owner');
    inp.value = activeUserName() || '';
    mountPersonCombo(q('.ch-combo'), {
      names: allPeopleNames, value: inp.value, allLabel: 'انتخاب مسئول',
      onPick(v){ inp.value = v; }
    });

    q('.ch-save').addEventListener('click', async () => {
      const val = sel => String((q(sel) || {}).value || '').trim();
      const title = val('.ch-title');
      const who = val('.ch-owner') || activeUserName();
      if(!title) return needField(q('.ch-title'), 'عنوان کار را بنویسید');
      if(!who)   return showDialog('err','مسئول لازم است','مسئول این کار را انتخاب کنید.');

      const btn = q('.ch-save');
      btn.disabled = true;
      const old = btn.textContent;
      btn.textContent = 'در حال ثبت…';
      try{
        const row = {
          title: title, owner1: who, side: CHORE_SIDE,
          start_date: normDate(val('.ch-start')) || todayShamsi(),
          due_date: normDate(val('.ch-due')) || null,
          blockers: val('.ch-note') || null,
          not_done: true
        };
        try{
          await supaFetch('tasks', {method:'POST', body:[Object.assign({created_by: activeUserName()}, row)]});
        }catch(e1){
          await supaFetch('tasks', {method:'POST', body:[row]});
        }
        clearNetCache();
        tasksLoaded = false;
        showDialog('ok','ثبت شد', 'فعالیت در فهرست ' + who + ' نشست.');
        ['.ch-title','.ch-start','.ch-due','.ch-note'].forEach(sel => {
          const el = q(sel); if(el) el.value = '';
        });
        box.classList.remove('open');
        tgl.querySelector('.nf-ar').textContent = '▾';
        const p2 = document.getElementById('secAdmchore');
        if(p2 && p2.classList.contains('open')) loadChoreList();
      }catch(err){
        showDialog('err','ثبت نشد', friendlyErr(err));
      }finally{
        btn.disabled = false; btn.textContent = old;
      }
    });
  }

  /* کارت فعالیت عمومی — هم‌شکل کارت‌های بخش اداری */
  /* کارت فعالیت عمومی در برگهٔ اداری — دقیقاً با ساختار کارت اسناد:
       سرتیتر (نوع، شخص، عنوان، دکمه‌ها) · یک سطر کپسول · نوار نظرها
     بدون ریلِ کناری، بدون جدول تاریخ و بدون چیپ‌های دوطبقه. */
  function choreCardHtml(r, grp){
    const id  = pick(r,T.id);
    const who = pick(r,T.m1) || '';
    /* ابلاغِ مدیر برای چند نفر: همان کارت، ولی با فهرست گیرندگان */
    const mates = (grp && grp.length > 1) ? grp : null;
    const isAbl = String(pick(r,T.side) || '').trim() === 'فعالیت عمومی';
    const st  = taskStatus(r);
    const due = pick(r,T.due);
    const start = pick(r,T.start);
    const mine = nameKey(who) === nameKey(activeUserName()) || isAdminUser();
    const over = (st.cls !== 'done' && due) ? daysSince(due) : null;
    const age  = (st.cls !== 'done') ? daysSince(start) : null;
    const blk  = pick(r,T.blockers);

    return '<div class="rv adm-k adm-chore" data-chore="' + esc(id) + '">'
      + '<div class="adm-head">'
      +   '<div class="adm-titlewrap">'
      +     '<h4 class="adm-title">' + esc(pick(r,T.title) || 'بدون عنوان') + '</h4>'
      +   '</div>'
      +   '<span class="adm-acts">'
      +     (mine
              ? '<button type="button" class="ico-btn edit" data-chedit="' + esc(id) + '" '
                + 'title="ویرایش" aria-label="ویرایش">' + ADM_ICON.edit + '</button>'
                + '<button type="button" class="ico-btn del" data-chdel="' + esc(id) + '" '
                + 'title="حذف" aria-label="حذف">' + ADM_ICON.trash + '</button>'
              : '')
      +   '</span>'
      + '</div>'
      + '<div class="adm-line">'
      +   '<span class="mi-k">' + (isAbl ? 'ابلاغی' : 'فعالیت عمومی') + '</span>'
      +   (mates
            ? '<span class="ch-people">'
              + mates.slice(0,6).map(m => '<span class="ava xs'
                  + (taskStatus(m).cls === 'done' ? ' rv-done' : '') + '" title="'
                  + esc(String(pick(m,T.m1) || '')
                      + (taskStatus(m).cls === 'done' ? ' — انجام داده' : '')) + '">'
                  + (avatarOf(pick(m,T.m1))
                      ? '<img src="' + esc(avatarOf(pick(m,T.m1))) + '" alt="">'
                      : esc(initialsOf(pick(m,T.m1)))) + '</span>').join('')
              + (mates.length > 6 ? '<i class="ch-more">+' + toFa(mates.length - 6) + '</i>' : '')
              + '<u class="ch-cnt">' + toFa(mates.filter(m => taskStatus(m).cls === 'done').length)
              + ' از ' + toFa(mates.length) + '</u></span>'
            : (who ? '<span class="cl-p">' + esc(who) + '</span>' : ''))
      +   (mine
            ? '<button type="button" class="cl-st ' + (st.cls === 'done' ? 'ok'
                : (st.cls === 'doing' ? 'info' : 'bad')) + '" '
              + 'data-chpick="' + esc(id) + '" data-cur="' + st.cls + '" '
              + 'title="تغییر وضعیت"><i></i>' + esc(st.label) + '</button>'
            : '<span class="cl-st ' + (st.cls === 'done' ? 'ok'
                : (st.cls === 'doing' ? 'info' : 'bad')) + '"><i></i>' + esc(st.label) + '</span>')
      +   (start ? '<span class="cl-p">شروع ' + esc(taskDate(start)) + '</span>' : '')
      +   (due
            ? '<span class="' + (over != null && over > 0 ? 'cl-due' : 'cl-p') + '">موعد '
              + esc(taskDate(due))
              + (over != null && over > 0 ? ' · ' + faDur(over) + ' گذشته' : '') + '</span>'
            : '')
      +   (age != null && age >= 0 && (over == null || over <= 0)
            ? '<span class="cl-p">از شروع ' + toFa(age) + ' روز</span>' : '')
      +   ((over != null && over > 0)
            ? '<span class="adm-crit"><i>بحرانی</i></span>'
            : ((st.cls !== 'done' && due && over != null && over >= -2)
                ? '<span class="cl-st warn"><i></i>نزدیک موعد</span>' : ''))
      + '</div>'
      + (blk ? '<div class="ch-note">' + esc(blk) + '</div>' : '')
      + commentBarHtml('task', id, pick(r,T.title) || 'فعالیت', {
          owner: who,
          shareBody: ['فعالیت عمومی',
            who ? 'مسئول: ' + who : '',
            'وضعیت: ' + st.label,
            due ? 'موعد: ' + taskDate(due) : ''].filter(Boolean).join('\n')
        })
      + '</div>';
  }
  const stCls = c => c === 'done' ? 'st-ok' : (c === 'doing' ? 'st-warn' : 'st-bad');

  async function loadChoreList(){
    setTimeout(function wait(){ try{ const cc = document.getElementById('choreCount'), cn = document.querySelector('[data-acn="chore"]');
      if(cc && cn){ if(cc.textContent === '…') return setTimeout(wait, 400); cn.textContent = cc.textContent; } }catch(e){} }, 400);
    const body = document.getElementById('choreBody');
    const cnt = document.getElementById('choreCount');
    if(!body) return;
    body.innerHTML = '<div class="empty">در حال دریافت…</div>';
    try{
      const b = await fetchBundle(normDate(dateInput.value) || todayShamsi());
      /* فعالیت عمومی کارِ اداری است، نه اجرایی: هم کارِ اداری که هرکس
         برای خودش ثبت می‌کند، هم ابلاغ‌هایی که مدیر برای دیگران
         می‌فرستد، هر دو همین‌جا دیده می‌شوند. ابلاغ چندنفره یک کارت
         می‌شود با عکس همهٔ گیرندگان. */
      const list = (b.tasks || []).filter(r => {
        const sd = String(pick(r,T.side) || '').trim();
        return sd === CHORE_SIDE || sd === GENERAL_SIDE;
      });
      const groups = [], gkey = new Map();
      list.forEach(r => {
        if(String(pick(r,T.side) || '').trim() !== GENERAL_SIDE){ groups.push([r]); return; }
        const k = String(pick(r,T.title) || '') + '¦' + String(pick(r,T.start) || '');
        if(!gkey.has(k)){ const a3 = []; gkey.set(k, a3); groups.push(a3); }
        gkey.get(k).push(r);
      });
      const gDone = g => g.every(r => taskStatus(r).cls === 'done');
      const open = groups.filter(g => !gDone(g));
      if(cnt) cnt.textContent = groups.length ? toFa(open.length) : '۰';
      /* انجام‌نشده‌ها اول، و در هر گروه تازه‌ترین بالا */
      const ms = r => { const d = faToDate(pick(r,T.start)); return d ? d.getTime() : 0; };
      const sorted = groups.slice().sort((a2, b2) =>
        ((gDone(a2) ? 1 : 0) - (gDone(b2) ? 1 : 0)) || (ms(b2[0]) - ms(a2[0])));
      body.innerHTML = sorted.length
        ? '<div class="adm-list-grid chore-grid">'
          + sorted.map(g => choreCardHtml(g[0], g)).join('') + '</div>'
        : '<div class="empty">فعالیت عمومی‌ای ثبت نشده است.</div>';
    }catch(e){
      body.innerHTML = '<div class="empty">دریافت اطلاعات انجام نشد.</div>';
    }
  }

  /* نشان هشدار انتهای سرتیتر دسته، با تعداد موارد نیازمند پیگیری */
  function setSecAlert(sec, n){
    const head = sec.querySelector('.adm-sec-head');
    if(!head) return;
    let wrap = head.querySelector('.sec-alert-wrap');
    if(!n){
      if(wrap) wrap.remove();
      sec.classList.remove('has-alert');
      return;
    }
    if(!wrap){
      wrap = document.createElement('span');
      wrap.className = 'sec-alert-wrap';
      head.appendChild(wrap);   // انتهای سمت چپ سرتیتر
    }
    wrap.innerHTML =
      '<span class="sec-alert" data-secjump="1" '
      +   'title="' + toFa(n) + ' مورد نیازمند پیگیری — برای رفتن کلیک کنید">'
      +   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" '
      +   'stroke-width="2.2" stroke-linecap="round">'
      +   '<path d="M12 7.5v6"/><path d="M12 17h.01"/></svg></span>'
      + '<span class="sec-count" title="تعداد موارد نیازمند پیگیری">'
      +   toFa(n) + '</span>';
    sec.classList.add('has-alert');
  }

  /* با کلیک روی دایرهٔ هشدار سرتیتر، دسته باز می‌شود و
     به نخستین هشدار داخلش می‌رویم؛ بار بعد به هشدار بعدی. */
  const secJumpIx = {};
  function jumpToSectionAlert(sec){
    if(!sec.classList.contains('open')){
      sec.classList.add('open');
      const ar = sec.querySelector('.sec-ar, .ss-ar');
      if(ar) ar.textContent = '▴';
      // اگر پنجرهٔ نفر هم بسته است، آن هم باز شود
      const eng = sec.closest('.eng.foldable');
      if(eng && !eng.classList.contains('open')){
        eng.classList.add('open');
        const a5 = eng.querySelector('.eng-ar');
        if(a5) a5.textContent = '▴';
      }
    }
    setTimeout(() => {
      const flags = sec.querySelectorAll('.adm-sec-body .nudge-flag, .subsec-body .nudge-flag');
      if(!flags.length){ scrollToSection(sec); return; }
      const key = sec.id || 'x';
      const i = (secJumpIx[key] || 0) % flags.length;
      secJumpIx[key] = i + 1;
      const target = flags[i].closest('.rv, .band-line') || flags[i];
      const grp = target.closest('.adm-grp');
      if(grp && !grp.classList.contains('open')){
        grp.classList.add('open');
        const ga = grp.querySelector('.grp-ar'); if(ga) ga.textContent = '▴';
      }
      scrollToSection(target);
      target.classList.add('flash');
      setTimeout(() => target.classList.remove('flash'), 1500);
    }, 60);
  }

