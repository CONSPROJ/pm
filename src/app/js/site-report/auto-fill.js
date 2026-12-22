  /* ====== کشیدن افقی با ماوس ======
     روی وب، ردیف‌های افقی (افراد، بج دسته‌ها، نوار پرش) با گرفتن و
     کشیدن ماوس هم اسکرول می‌شوند، نه فقط با چرخ یا لمس. */
  (function(){
    const SEL = '.dk-prow-h, .dk-tabs, .jump-bar, #adminView .gen-people-list, .dk-track,'
      + ' .kind-caps, .month-caps, .dk-tagbar, .rm-people';
    let el = null, startX = 0, startLeft = 0, moved = false;
    const isScrollable = n => n && n.scrollWidth - n.clientWidth > 4;
    document.addEventListener('pointerdown', e => {
      if(e.pointerType !== 'mouse' || e.button !== 0) return;
      const n = e.target.closest ? e.target.closest(SEL) : null;
      if(!isScrollable(n)) return;
      el = n; startX = e.clientX; startLeft = n.scrollLeft; moved = false;
      /* در چیدمان راست‌به‌چپ، scrollLeft منفی است؛ جهت کشیدن برعکس می‌شود */
      el.__rtl = getComputedStyle(n).direction === 'rtl';
    });
    document.addEventListener('pointermove', e => {
      if(!el) return;
      const dx = e.clientX - startX;
      if(Math.abs(dx) > 3){
        moved = true;
        el.scrollLeft = startLeft + (el.__rtl ? dx : -dx);
        el.classList.add('dragging');
        e.preventDefault();
      }
    });
    /* پیش‌تر برای هر کشیدن یک شنوندهٔ یک‌بارمصرفِ «کلیک را بخور» اضافه
       می‌شد. اگر بعدش کلیکی نمی‌آمد، روی هم انبار می‌شدند و بعد از چند
       بار کشیدن، چند کلیک بعدیِ کاربر خورده می‌شد و برنامه قفل به نظر
       می‌رسید. حالا فقط یک مهر زمانی نگه داشته می‌شود. */
    let dragUntil = 0;
    document.addEventListener('click', ev => {
      if(Date.now() < dragUntil){ ev.stopPropagation(); ev.preventDefault(); dragUntil = 0; }
    }, true);
    const done = () => {
      if(el) el.classList.remove('dragging');
      dragUntil = moved ? (Date.now() + 260) : 0;
      moved = false;
      el = null;
    };
    /* چرخ ماوس فقط روی ردیف‌های کپسولی افقی کار می‌کند.
       نوار کارت‌ها (dk-track) از این قاعده بیرون است، وگرنه چرخ ماوس
       به‌جای اسکرول عمودیِ محتوای کارت، کارت‌ها را افقی می‌برد. */
    const SEL_WHEEL = '.dk-prow-h, .dk-tabs, .jump-bar, #adminView .gen-people-list,'
      + ' .kind-caps, .month-caps, .dk-tagbar, .rm-people';
    const canScrollY = n => {
      let el2 = n;
      while(el2 && el2 !== document.body){
        if(el2.scrollHeight - el2.clientHeight > 4){
          const ov = getComputedStyle(el2).overflowY;
          if(ov === 'auto' || ov === 'scroll') return true;
        }
        el2 = el2.parentElement;
      }
      return false;
    };
    document.addEventListener('wheel', e => {
      const n = e.target.closest ? e.target.closest(SEL_WHEEL) : null;
      if(!isScrollable(n)) return;
      if(Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      if(canScrollY(e.target)) return;      // جایی برای اسکرول عمودی هست
      const rtl = getComputedStyle(n).direction === 'rtl';
      n.scrollLeft += (rtl ? -e.deltaY : e.deltaY);
      e.preventDefault();
    }, {passive:false});
    document.addEventListener('pointerup', done);
    document.addEventListener('pointercancel', done);
    document.addEventListener('mouseleave', done);
  })();

  /* ====== پر شدن خودکار پیمانکار ⇄ تخصص در فرم ثبت گزارش ======
     با انتخاب پیمانکار، اگر تخصص خالی است، پرتکرارترین تخصصِ همان
     پیمانکار در سوابق نوشته می‌شود. برعکس، با نوشتن تخصص، اگر نام
     پیمانکار خالی است و آن تخصص تقریباً فقط یک پیمانکار دارد، نامش
     پر می‌شود. کاربر همیشه می‌تواند عوضش کند. */
  (function(){
    let histMap = null, histAt = 0;
    const norm = v => String(v || '').replace(/[\u200c\u200f\u200e]/g, ' ')
      .replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/\s+/g, ' ').trim();
    function buildHist(){
      if(histMap && Date.now() - histAt < 60000) return histMap;
      const byName = new Map(), bySkill = new Map(), orig = new Map();
      const add = (n0, sk0) => {
        const n = norm(n0), sk = norm(sk0);
        if(!n || !sk) return;
        /* برای جست‌وجو نرمال‌شده، ولی برای نوشتن همان املای اصلی
           (با نیم‌فاصله) نگه داشته می‌شود */
        if(!orig.has('n:' + n)) orig.set('n:' + n, String(n0).trim());
        if(!orig.has('s:' + sk)) orig.set('s:' + sk, String(sk0).trim());
        if(!byName.has(n)) byName.set(n, new Map());
        byName.get(n).set(sk, (byName.get(n).get(sk) || 0) + 1);
        if(!bySkill.has(sk)) bySkill.set(sk, new Map());
        bySkill.get(sk).set(n, (bySkill.get(sk).get(n) || 0) + 1);
      };
      /* سوابق با نام اصلی پرونده جمع می‌شوند تا املاهای پیوندخورده یکی شمرده شوند */
      const cn = n => { try{ const c = ctrCanon(canonicalName(n)); const sp = splitParts(c); return sp ? sp.n : c; }catch(e){ return n; } };
      (allRows || []).forEach(r => add(cn(pick(r,F.contractor)), pick(r,F.skill)));
      try{ (mtAllRows || []).forEach(r => add(cn(r.contractor), r.skill)); }catch(e){}
      histMap = {byName, bySkill, orig}; histAt = Date.now();
      return histMap;
    }
    const topOf = m => {
      if(!m || !m.size) return null;
      let best = null, bestN = 0, total = 0;
      m.forEach((n, k) => { total += n; if(n > bestN){ best = k; bestN = n; } });
      return {key: best, share: total ? bestN / total : 0, count: m.size};
    };
    function fillFrom(inp){
      const row = inp.closest('.crew');
      if(!row) return;
      const nameIn  = row.querySelector('.c-name');
      const skillIn = row.querySelector('.c-skill');
      if(!nameIn || !skillIn) return;
      const H = buildHist();
      const mark = el => {
        el.dataset.auto = '1';
        el.classList.add('auto-filled');
        setTimeout(() => el.classList.remove('auto-filled'), 1400);
        el.dispatchEvent(new Event('input', {bubbles:true}));
      };
      if(inp === nameIn){
        /* نامِ تطبیق‌شده با نام اصلی جایگزین می‌شود */
        try{
          let canon = ctrCanon(canonicalName(nameIn.value));
          const sp = splitParts(canon); if(sp) canon = sp.n;
          if(canon && canon !== nameIn.value.trim()){
            nameIn.value = canon;
            nameIn.classList.add('auto-filled');
            setTimeout(() => nameIn.classList.remove('auto-filled'), 1400);
          }
        }catch(e){}
        const v = norm(nameIn.value);
        if(!v) return;
        /* تخصص‌های ثبت‌شده در اطلاعات پیمانکار مقدم‌اند: اگر یکی است همان می‌نشیند،
           اگر چند تاست کپسول‌هایش برای انتخاب می‌آید (پرتکرارترینِ همان‌ها پیش‌فرض) */
        let fileSk = [];
        try{ const c0 = ctrContactOf(nameIn.value); fileSk = c0 ? ctrTagsOf(c0.s) : []; }catch(e){}
        if(fileSk.length){
          const hist = H.byName.get(v) || new Map();
          const m = new Map(fileSk.map(x => [norm(x), hist.get(norm(x)) || 0]));
          fileSk.forEach(x => { if(!H.orig.has('s:' + norm(x))) H.orig.set('s:' + norm(x), x); });
          const curSk = norm(skillIn.value);
          if(!curSk || skillIn.dataset.auto === '1' || !m.has(curSk)){
            const best = Array.from(m.entries()).sort((a, b) => b[1] - a[1])[0][0];
            if(curSk !== best){ skillIn.value = H.orig.get('s:' + best) || best; mark(skillIn); }
          }
          skChips(row, m, H);
          return;
        }
        const skills = H.byName.get(v);
        const t = topOf(skills);
        if(!t || !t.key) return;
        const curSk = norm(skillIn.value);
        /* تخصص عوض می‌شود اگر: خالی است، یا قبلاً خودکار پر شده بود،
           یا با پیمانکارِ تازه جور نیست (این پیمانکار هرگز آن را نداشته) */
        const fits = curSk && skills && skills.has(curSk);
        if(!curSk || skillIn.dataset.auto === '1' || !fits){
          if(curSk !== t.key){ skillIn.value = H.orig.get('s:' + t.key) || t.key; mark(skillIn); }
        }
        skChips(row, skills, H);
      }else if(inp === skillIn){
        const v = norm(skillIn.value);
        if(!v) return;
        const curN = norm(nameIn.value);
        if(curN && nameIn.dataset.auto !== '1') return;   // نامِ دستی دست نمی‌خورد
        const t = topOf(H.bySkill.get(v));
        if(t && t.key && (t.count === 1 || t.share >= 0.7) && curN !== t.key){
          nameIn.value = H.orig.get('n:' + t.key) || t.key;
          mark(nameIn);
        }
      }
    }
    /* پیمانکاری که بیش از یک تخصص دارد: کپسول هر تخصص زیر کادر، تا با
       یک لمس انتخاب شود (پرتکرارترین خودکار نوشته می‌شود) */
    function skChips(row, skills, H){
      const skillIn = row.querySelector('.c-skill');
      const host = skillIn && skillIn.closest('.field');
      if(!host) return;
      let box = host.querySelector('.c-skchips');
      const list = skills ? Array.from(skills.entries()).sort((a, b) => b[1] - a[1]) : [];
      if(list.length < 2){ if(box) box.remove(); return; }
      if(!box){ box = document.createElement('div'); box.className = 'c-skchips'; host.appendChild(box); }
      const cur = norm(skillIn.value);
      box.innerHTML = '<u>تخصص‌های این پیمانکار:</u>' + list.slice(0, 6).map(([k]) => {
        const v = H.orig.get('s:' + k) || k;
        return '<button type="button" class="' + (k === cur ? 'on' : '') + '" data-csk="' + esc(v) + '">' + esc(v) + '</button>';
      }).join('');
    }
    document.addEventListener('click', e => {
      const b = e.target.closest ? e.target.closest('.c-skchips [data-csk]') : null;
      if(!b) return;
      e.preventDefault();
      const row = b.closest('.crew'), inp = row && row.querySelector('.c-skill');
      if(!inp) return;
      inp.value = b.dataset.csk; delete inp.dataset.auto;
      inp.dispatchEvent(new Event('input', {bubbles:true}));
      b.parentElement.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    });
    let typeT = null;
    document.addEventListener('input', e => {
      const t = e.target;
      if(!(t && t.matches && t.matches('#panelWrite .crew .c-name, #panelWrite .crew .c-skill'))) return;
      if(e.isTrusted) delete t.dataset.auto;            // کاربر خودش نوشت
      clearTimeout(typeT);
      typeT = setTimeout(() => {
        const H = buildHist(), v = norm(t.value);
        const known = t.classList.contains('c-name') ? H.byName.has(v) : H.bySkill.has(v);
        if(known) fillFrom(t);
      }, 350);
    });
    // هم انتخاب از فهرست و هم تایپ کامل نام
    document.addEventListener('change', e => {
      const t = e.target;
      if(t && t.matches && t.matches('#panelWrite .crew .c-name, #panelWrite .crew .c-skill')) fillFrom(t);
    });
    document.addEventListener('focusout', e => {
      const t = e.target;
      if(t && t.matches && t.matches('#panelWrite .crew .c-name, #panelWrite .crew .c-skill'))
        setTimeout(() => fillFrom(t), 60);
    });
    // انتخاب از کشوی کمبو
    document.addEventListener('click', e => {
      const it = e.target.closest ? e.target.closest('.combo-pop [data-v], .combo-pop .combo-item') : null;
      if(!it) return;
      setTimeout(() => {
        const a = document.activeElement;
        document.querySelectorAll('#panelWrite .crew .c-name, #panelWrite .crew .c-skill')
          .forEach(inp => { if(inp === a || inp.value) fillFrom(inp); });
      }, 80);
    }, true);
    // سوابق کامل از پایگاه‌داده، بی‌سروصدا در پس‌زمینه
    setTimeout(() => { try{ if(typeof mtLoadAllNames === 'function') mtLoadAllNames(); }catch(e){} }, 6000);
  })();

  /* متن بریده (…) با نگه‌داشتن نشانگر کامل دیده می‌شود، هر جا که title جدا نگرفته */
  document.addEventListener('pointerover', e => {
    const el = e.target; if(!el || el.nodeType !== 1 || el.title || el.children.length > 2) return;
    if(el.scrollWidth <= el.clientWidth + 1 || el.closest('[title]')) return;
    if(getComputedStyle(el).textOverflow !== 'ellipsis') return;
    const t = (el.textContent || '').trim(); if(t) el.title = t;
  }, {passive: true});

  /* سرعت: انیمیشن کارت‌های بیرون از صفحه متوقف می‌شود */
  (function(){
    if(typeof IntersectionObserver !== 'function') return;
    /* سطر اسناد (.afr) و گروه‌ها حذف شدند — انیمیشنی ندارند و جابه‌جایی کلاس روی صدها سطر هر بار محاسبهٔ دوبارهٔ سبک همه را می‌خواست */
    const SEL = '.rv, .tfr-item, .dk-card, .prc-card, .cct-r, .ctdk-c, .tkp, .hr-card, .dzl-w, .flr-it';
    const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('anim-off', !e.isIntersecting)), {rootMargin: '200px 0px'});
    const add = el => { if(el.__io) return; el.__io = 1; io.observe(el); };
    onAdded(SEL, add);
    document.querySelectorAll(SEL).forEach(add);
  })();

