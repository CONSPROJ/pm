  /* ====== خط زمانی گردش ======
     یک زبان برای کارت اداری و کارت فعالیت: نقطه‌ها (مرحله‌ها) و
     خط‌های میانشان جدا ساخته می‌شوند تا روی خود خط هم چیزی بنشیند —
     مثلاً دورهای گردش داخلی با عکس افراد هر دور.
       نقطه: {k, t, pre, d, now, rej, ahead, ghost, due, tone, last, txt, sub}
       خط:   {a, b, em, tone, ahead, live, round, odd, ppl} */
  function msAvas(who, done, rej){
    const doneSet = new Set((done || []).map(nameKey));
    /* ردکننده‌ها با نشان ✕ روی عکس خودشان، و همیشه جزو عکس‌های پیدا */
    const rjMap = new Map((rej || []).filter(x => x && x.by).map(x => [nameKey(x.by), x]));
    who = who.slice().sort((a, b) => (rjMap.has(nameKey(b)) ? 1 : 0) - (rjMap.has(nameKey(a)) ? 1 : 0));
    return '<span class="ms-avs">'
      + who.slice(0, 3).map(n => {
          const rj = rjMap.get(nameKey(n));
          return '<span class="ms-av' + (rj ? ' rj' : (doneSet.has(nameKey(n)) ? ' ok' : '')) + '"'
            + (rj ? ' title="' + esc(rj.tip) + '"' : '') + '>'
            + avatarHtml(n, '', true) + (rj ? '<i class="ms-rjx">✕</i>' : '') + '</span>';
        }).join('')
      + (who.length > 3 ? '<span class="ms-more">+' + toFa(who.length - 3) + '</span>' : '')
      + '</span>';
  }

  /* ====== جلوگیری از روی‌هم‌افتادن نوشته‌های نمودار گردش ======
     وقتی دو مرحله یکی‌دو روز فاصله دارند، برچسب‌ها (نام مرحله، تاریخ،
     «رد …»، تاریخ دور و موانع) روی هم می‌افتادند. بعد از کشیده شدن،
     جای واقعی هر نوشته اندازه گرفته می‌شود: نوشتهٔ دومِ برخوردکرده یک
     ردیف پایین‌تر می‌رود و اگر آنجا هم جا نبود پنهان می‌شود (تاریخش در
     راهنمای همان نشان می‌ماند). */
  function msDeclutter(root){
    const R = el => el.getBoundingClientRect();
    const hit = (a, b) => a.width && b.width && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
    const pad = (r, p) => ({left: r.left - p, right: r.right + p, top: r.top, bottom: r.bottom, width: r.width});
    root.querySelectorAll('.dc2, .dc-x, .dcp').forEach(el => el.classList.remove('dc2', 'dc-x', 'dcp'));
    root.classList.remove('has-dc');
    const placed = [];
    /* ۱) برچسب نقطه‌ها: اگر به برچسب نقطهٔ قبلی خورد، یک ردیف پایین‌تر */
    root.querySelectorAll('.ms-pt').forEach(pt => {
      const parts = Array.from(pt.querySelectorAll(':scope > u, :scope > b, :scope > small, :scope > var.ms-tag')).filter(e => e.offsetParent);
      if(!parts.length) return;
      const boxes = () => parts.map(e => pad(R(e), 3));
      if(boxes().some(bx => placed.some(p => hit(bx, p)))){ pt.classList.add('dcp'); root.classList.add('has-dc'); }
      boxes().forEach(bx => placed.push(bx));
    });
    /* نوشته‌های ثابت دیگر: جمع دورها، برچسب روزهای بالای خط، عکس افراد */
    root.querySelectorAll('.ms-rsum > span, .ms-ln > em, .ms-span > em').forEach(el => {
      if(el.offsetParent) placed.push(pad(R(el), 2));
    });
    /* ۲) نوشته‌های روی خط: تاریخ رد، تاریخ دور، تاریخ مانع، یادداشت مرحله */
    root.querySelectorAll('.ms-rejd, .ms-rdt, .ms-tbd, .ms-lnote, .ms-ptag').forEach(el => {
      if(!el.offsetParent) return;
      if(!placed.some(p => hit(pad(R(el), 2), p))){ placed.push(pad(R(el), 2)); return; }
      el.classList.add('dc2'); root.classList.add('has-dc');
      if(!placed.some(p => hit(pad(R(el), 2), p))){ placed.push(pad(R(el), 2)); return; }
      el.classList.remove('dc2'); el.classList.add('dc-x');
    });
  }
  let msDcT = 0;
  function msDeclutterAll(){
    clearTimeout(msDcT);
    msDcT = setTimeout(() => requestAnimationFrame(() => {
      document.querySelectorAll('.adm-ms').forEach(m => {
        if(!m.offsetParent) return;
        const w = Math.round(m.getBoundingClientRect().width) + ':' + m.querySelectorAll('.ms-pt').length;
        if(m.__dcw === w) return;
        m.__dcw = w;
        try{ msDeclutter(m); }catch(e){}
      });
    }), 60);
  }
  window.msDeclutterAll = msDeclutterAll;
  try{
    /* فقط وقتی مسیر گردش تازه‌ای به صفحه آمد (نه با هر تغییر کوچک مثل تایپ در فرم) */
    new MutationObserver(ms => { if(ms.some(m => Array.prototype.some.call(m.addedNodes, n => n.nodeType === 1 && (n.closest('.adm-ms') || (n.firstElementChild && n.getElementsByClassName('adm-ms').length))))) msDeclutterAll(); })
      .observe(document.body, {childList:true, subtree:true});
  }catch(e){}
  window.addEventListener('resize', () => { document.querySelectorAll('.adm-ms').forEach(m => { m.__dcw = ''; }); msDeclutterAll(); });
  document.addEventListener('click', () => setTimeout(msDeclutterAll, 80), true);
  try{ document.fonts && document.fonts.ready.then(() => { document.querySelectorAll('.adm-ms').forEach(m => { m.__dcw = ''; }); msDeclutterAll(); }); }catch(e){}
  /* وزن هر تکه (کمینه ۱): با وزن کمتر از ۱، خطِ تک‌تکه کل عرض را پر نمی‌کرد */
  const msW = d => d == null ? 1 : Math.min(7.15, 1 + Math.sqrt(Math.max(0, d)) * 0.786);
  function msTrackHtml(head, items, extraCls, foot){
    let n = 0;
    const lnHtml = x => {
      const i = n++;
      return '<span class="ms-ln' + (x.ahead ? ' ahead' : '') + (x.live ? ' live' : '')
        + (x.round ? ' rd' : '') + (x.odd ? ' odd' : '') + (x.tone ? ' t-' + x.tone : '')
        + (x.ppl ? ' has-ppl' : '') + ((x.tbs && x.tbs.length) ? ' has-tb' : '') + '" '
        + 'style="--a:var(--c-' + x.a + ');--b:var(--c-' + x.b + ');--i:' + i
        /* فاصلهٔ واقعی: هر تکه به نسبت روزهایش جا می‌گیرد (ریشهٔ دوم تا خیلی کوتاه و خیلی بلند هر دو خوانا بمانند) */
        /* تکه‌ای که مانع رویش است جای کافی می‌گیرد تا نشان و تاریخش روی برچسب‌ها نیفتد */
        + ((x.w != null || (x.tbs && x.tbs.length)) ? ';flex-grow:' + ((x.tbs && x.tbs.length) ? Math.max(msW(x.w), 3.7) : msW(x.w)).toFixed(2) : '') + '"'
        + (x.tip ? ' title="' + esc(x.tip) + '"' : '') + '>'
        /* روی تکهٔ دور (با عکس افراد) ضربدرِ رد داخل برچسب بالای خط می‌نشیند
           تا با عکس‌ها و برچسب روی هم نیفتد */
        + (x.em ? '<em>'
            + (x.tone === 'bad' ? '<i class="ms-warn">!</i>' : '') + x.em + '</em>' : '')
        + '<span class="ms-bar"></span>'
        /* زیر خطِ مرحله: «چند روز زودتر از موعد» همان مرحله */
        + (x.note ? '<span class="ms-lnote">' + x.note + '</span>' : '')
        /* زیر هر دور، بازهٔ تاریخش (ماه/روز) */
        + (x.round && (x.from || x.to) && !x.hideRdt
            ? '<span class="ms-rdt" title="' + esc((admDate(x.from || '') || '') + (x.to ? ' تا ' + admDate(x.to) : '')) + '">' + esc(admDate(x.from || x.to || '').slice(5)) + '</span>'
            : '')
        /* ردِ دوری که عکس افراد دارد: نشانِ کوچک روی گوشهٔ همان عکس‌ها؛
           داخل برچسب، از تکهٔ خط بیرون می‌زد و روی نقطهٔ قبلی می‌افتاد */
        + (x.who ? msAvas(x.who, x.done, x.rejs) : (x.ppl || ''))
        + (x.tbs || []).map(tb => '<button type="button" class="ms-tb' + (tb.open ? ' open' : ' done') + '" data-tblbar="' + esc(tb.id) + '" '
            + 'style="--c:' + tb.c + ';inset-inline-start:' + tb.pos.toFixed(1) + '%" title="' + esc(tb.tip) + '" aria-label="' + esc(tb.tip) + '">'
            + (BLOCK_ICO[tb.kind] || '!') + '</button>'
            + (tb.d ? '<span class="ms-tbd' + (tb.open ? '' : ' done') + ((tb.pos < 30 || tb.pos > 70) ? ' up' : '') + '" style="--c:' + tb.c + ';inset-inline-start:' + tb.pos.toFixed(1) + '%">' + esc(toFa(admDate(tb.d)).slice(5)) + '</span>' : '')).join('')
        /* هر رد در لحظهٔ خودش روی خط، با تاریخش؛ ردکننده‌ای که عکسش روی همین دور است
           نشانش روی عکس خودش است و اینجا فقط تاریخ می‌آید */
        + (x.rejs || []).map(rj => {
            const onAva = x.who && rj.by && x.who.some(n => nameKey(n) === nameKey(rj.by));
            return (onAva ? '' : '<span class="ms-rej" style="inset-inline-start:' + rj.pos.toFixed(1) + '%" title="' + esc(rj.tip) + '">✕</span>')
              + (rj.d ? '<span class="ms-rejd' + ((rj.pos < 30 || rj.pos > 70) ? ' up' : '') + '" style="inset-inline-start:' + rj.pos.toFixed(1) + '%" title="' + esc(rj.tip) + '">رد' + (rj.n ? ' ' + toFa(rj.n) : '') + ' · ' + esc(toFa(admDate(rj.d)).slice(5)) + '</span>' : '');
          }).join('')
        + '</span>';
    };
    /* موعدی که وسط یک مرحله می‌افتد خط را دو تکه می‌کرد و درخشش «در
       جریان» و برچسب روزها فقط روی تکهٔ بعد از موعد می‌نشست. حالا دو تکهٔ
       دو طرف موعد یک بازه‌اند: یک برچسب، یک رنگ و یک درخشش سراسری. */
    /* تاریخ زیر دورِ بررسی وقتی همان تاریخِ نقطهٔ پیش از آن است، تکراری
       است و روی برچسب همان نقطه می‌افتاد */
    const dk = v => toEn(faDateOf(v) || String(v || ''));
    const ptDates = new Set(items.filter(x => x && !x.ln && x.d).map(x => dk(x.d)));
    const hideRd = x => (x && x.ln && x.round && x.from && ptDates.has(dk(x.from)))
      ? Object.assign({}, x, {hideRdt:true}) : x;
    items = items.map(x => (x && x.grp && Array.isArray(x.items))
      ? Object.assign({}, x, {items: x.items.map(hideRd)}) : hideRd(x));
    const merged = [];
    for(let q = 0; q < items.length; q++){
      const a = items[q], d = items[q + 1], b2 = items[q + 2];
      /* اگر هر دو تکه برچسب خودشان را دارند (تا موعد / از موعد)، جدا می‌مانند */
      if(a && a.ln && !a.round && d && d.due && b2 && b2.ln && !b2.round && !!a.ahead === !!b2.ahead && !(a.em && b2.em)){
        const tone = b2.tone || a.tone || '', em = b2.em || a.em || '', live = !!(b2.live || a.live);
        merged.push({span:true, tone, em, live, ahead: !!b2.ahead,
          items:[Object.assign({}, a, {em:'', live:false, tone}), d, Object.assign({}, b2, {em:'', live:false, tone})]});
        q += 2;
        continue;
      }
      merged.push(a);
    }
    items = merged;
    const ptHtml = x => {
      const i = n++;
      /* «امروز» هم تاریخ خودش را دارد؛ وضعیت فعلی زیرش کوچک می‌آید */
      const dt = x.d ? admDate(x.d) : (x.isToday ? admDate(todayShamsi()) : '');
      if(x.isToday && x.txt && !x.sub) x = Object.assign({}, x, {sub: esc(x.txt)});
      return '<span class="ms-pt ms-' + x.k + (x.now ? ' now' : '') + (x.rej ? ' rej' : '')
        + (x.ahead ? ' ahead' : '') + (x.ghost ? ' ghost' : '') + (x.last ? ' last' : '')
        + (x.back ? ' back' : '') + (x.ava ? ' has-ava' : '')
        + (x.due ? ' due' + (x.tone ? ' t-' + x.tone : '') : '') + '" style="--i:' + i + '"'
        + (x.note ? ' data-note="' + esc(x.note) + '"' : '') + (x.who ? ' data-who="' + esc(x.who) + '"' : '') + '>'
        + (x.ava ? '<i class="ms-ava" title="' + (x.avaCtr ? 'پیمانکار: ' : 'مسئول: ') + esc(x.ava) + '">' + (x.avaCtr ? ctrAva(x.ava) : avatarHtml(x.ava, '', true)) + '</i>' : '<i></i>')
        + '<u>' + (x.pre ? '<s>' + x.pre + '</s>' : '') + esc(x.t) + '</u>'
        + (dt ? '<b><s>' + esc(dt.slice(0, 5)) + '</s>' + esc(dt.slice(5)) + '</b>'
              : (x.txt ? '<b class="ms-nowtxt">' + esc(x.txt) + '</b>' : ''))
        + (x.sub ? '<small>' + x.sub + '</small>' : '')
        + '</span>';
    };
    const body = items.map(x => {
      if(x.span){
        const sw = (x.items[0].w != null || x.items[2].w != null) ? msW(x.items[0].w || 0) + msW(x.items[2].w || 0) : null;
        return '<span class="ms-span' + (x.live ? ' live' : '') + (x.tone ? ' t-' + x.tone : '') + (x.ahead ? ' ahead' : '') + '"'
          + (sw != null ? ' style="flex-grow:' + sw.toFixed(2) + '"' : '') + '>'
          + (x.em ? '<em>' + (x.tone === 'bad' ? '<i class="ms-warn">!</i>' : '') + x.em + '</em>' : '')
          + lnHtml(x.items[0]) + ptHtml(x.items[1]) + lnHtml(x.items[2])
          + '</span>';
      }
      // گروه دورهای گردش داخلی، با جمع کل زیرشان
      if(x.grp){
        /* پهنای کمینهٔ گروه به تعداد دورهاست؛ با کمینهٔ ثابت، دورِ سوم از
           گروه بیرون می‌زد و روی نقطهٔ بعدی می‌افتاد */
        return '<span class="ms-rds" style="flex-grow:' + (x.items.length * 1.43).toFixed(2) + ';--n:' + x.items.length + '">'
          + '<span class="ms-rdrow">' + x.items.map(lnHtml).join('') + '</span>'
          + (x.sum ? '<span class="ms-rsum' + (x.tone ? ' t-' + x.tone : '') + '">'
              + '<span>مجموع ' + toFa(x.items.length) + ' دور: <b>' + toFa(x.sum) + '</b> روز</span></span>' : '')
          + '</span>';
      }
      if(x.ln) return lnHtml(x);
      /* در صفحهٔ باریک پیشوند برچسب و سالِ تاریخ (داخل <s>) پنهان می‌شوند؛
         نقطهٔ ابلاغ عکس مسئول را به‌جای دایره دارد */
      return ptHtml(x);
    }).join('');
    return '<div class="adm-ms' + (extraCls ? ' ' + extraCls : '') + '">' + head
      + '<button type="button" class="ms-exp" data-msexp="1" title="نمایش کامل گردش" aria-label="نمایش کامل گردش"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg></button>'
      + '<div class="ms-track">' + body + '</div>' + (foot || '') + '</div>';
  }

  /* مسیرهایی که از کارت بزرگ‌ترند: نشانِ ovf برای محو شدن لبه */
  (function(){
    const mark = t => {
      const o = t.scrollWidth - t.clientWidth > 4;
      t.classList.toggle('ovf', o);
      t.classList.toggle('at-end', o && Math.abs(t.scrollLeft) >= t.scrollWidth - t.clientWidth - 4);
      /* ابتدای مسیر (سمت راست) هم اگر از دید بیرون رفته، محو شود تا بریده به نظر نرسد */
      t.classList.toggle('mid', o && Math.abs(t.scrollLeft) > 4);
    };
    /* بار اول، اگر مسیر اسکرول دارد، مرحلهٔ فعلی وسط دیده شود */
    const toNow = t => {
      if(t.dataset.msc) return;
      if(!t.clientWidth) return;          // هنوز پنهان است (کارت بسته)؛ بعد از باز شدن دوباره سنجیده می‌شود
      t.dataset.msc = '1';
      if(t.scrollWidth - t.clientWidth <= 4) return;
      const now = t.querySelector('.ms-pt.now') || t.querySelector('.ms-pt.last');
      if(!now) return;
      const a = now.getBoundingClientRect(), b = t.getBoundingClientRect();
      t.scrollLeft += (a.left + a.width / 2) - (b.left + b.width / 2);
    };
    /* مسیری که پنهان ساخته شده (کارت بسته)، وقتی پهنا گرفت سنجیده می‌شود */
    const ro = (typeof ResizeObserver === 'function') ? new ResizeObserver(es => es.forEach(en => {
      const t = en.target; if(!t.clientWidth) return;
      /* پهنا عوض شد (مثلاً کارت در حال باز شدن): دوباره سنجیده می‌شود */
      if(Math.abs((+t.dataset.msw || 0) - t.clientWidth) > 2){ t.dataset.msw = t.clientWidth; delete t.dataset.msc; if(t.scrollWidth - t.clientWidth <= 4) t.scrollLeft = 0; }
      mark(t); toNow(t); mark(t);
    })) : null;
    /* سرعت: اول همهٔ اندازه‌ها خوانده و بعد کلاس‌ها نوشته می‌شود (یک بار چیدمان برای کل صفحه) */
    const scanL = L => {
      const vis = L.filter(t => t.isConnected && t.clientWidth);
      vis.forEach(toNow);
      const m = vis.map(t => { const d = t.scrollWidth - t.clientWidth, o = d > 4, sl = Math.abs(t.scrollLeft); return [t, o, o && sl >= d - 4, o && sl > 4]; });
      m.forEach(([t, o, e, md]) => { t.classList.toggle('ovf', o); t.classList.toggle('at-end', e); t.classList.toggle('mid', md); });
      if(ro) L.forEach(t => { if(t.isConnected && !t.dataset.msro){ t.dataset.msro = '1'; ro.observe(t); } });
    };
    const scan = () => scanL(Array.from(document.querySelectorAll('.adm-ms .ms-track')));
    let tm = 0, tn = 0, pend = new Set();
    /* محدودکننده، نه تأخیر: اگر جایی از صفحه مدام عوض شود، سنجش باز هم انجام می‌شود */
    const later = ms => { if(tm) return; tm = setTimeout(() => { tm = 0; scan(); }, ms); };
    /* فقط مسیرهای تازه‌ساخته سنجیده می‌شوند؛ تغییر پهنای بقیه را ResizeObserver می‌گیرد */
    new MutationObserver(ms => {
      for(const m of ms) for(const n of m.addedNodes){
        if(n.nodeType !== 1) continue;
        const up = n.closest('.ms-track');
        if(up) pend.add(up);
        else if(n.firstElementChild){ const c = n.getElementsByClassName('ms-track'); for(let i = 0; i < c.length; i++) pend.add(c[i]); }
      }
      if(pend.size && !tn) tn = setTimeout(() => { tn = 0; const L = Array.from(pend).filter(t => t.closest('.adm-ms')); pend = new Set(); scanL(L); }, 150);
    }).observe(document.body, {childList:true, subtree:true});
    /* باز شدن کارت یا «جزئیات بیشتر» فقط کلاس عوض می‌کند، نه DOM را */
    document.addEventListener('click', () => later(220), true);
    window.addEventListener('resize', () => later(150));
    document.addEventListener('scroll', e => {
      if(e.target && e.target.classList && e.target.classList.contains('ms-track')) mark(e.target);
    }, true);
  })();

  /* ====== نمایش کامل گردش ======
     هر نمودار گردش (صورت وضعیت، قرارداد، سند طراحی، فعالیت، …) با کلیک باز می‌شود:
     همان نمودار بزرگ‌تر و زیرش مراحل به‌صورت فهرست عمودی با تاریخ، مسئول،
     مدت هر مرحله و توضیح. روی دسکتاپ نمودار با کشیدن موس هم جابه‌جا می‌شود. */
  function msViewOpen(ms){
    if(!ms) return;
    let m = document.getElementById('msViewModal');
    if(!m){
      m = document.createElement('div'); m.id = 'msViewModal'; m.className = 'modal-bg'; m.hidden = true;
      m.innerHTML = '<div class="modal msv" role="dialog" aria-modal="true"></div>';
      document.body.appendChild(m);
      m.addEventListener('click', e => { if(e.target === m || e.target.closest('[data-msvx]')){ m.hidden = true; document.body.style.overflow = ''; } });
      document.addEventListener('keydown', e => { if(e.key === 'Escape' && !m.hidden){ m.hidden = true; document.body.style.overflow = ''; } });
    }
    const card = ms.closest('.rv, .line, .dk-card, .flr-it, .hr-card, .modal');
    const tEl = card && card.querySelector('.adm-title, .top > b, .dk-ttl, h4, b');
    const title = (tEl && tEl.textContent.trim()) || 'گردش';
    const head = ms.querySelector('.ms-head'), ttl = head && head.querySelector('.ms-ttl'), tot = head && head.querySelector('.ms-total');
    const steps = [];
    ms.querySelectorAll('.ms-track .ms-pt, .ms-track .ms-ln').forEach(el => {
      if(el.classList.contains('ms-pt')){
        const k = (Array.from(el.classList).find(c => /^ms-(?!pt)/.test(c)) || 'ms-i').slice(3);
        const u = el.querySelector('u'), b = el.querySelector('b'), sm = el.querySelector('small'), av = el.querySelector('.ms-ava');
        steps.push({pt: true, k, now: el.classList.contains('now'), rej: el.classList.contains('rej'), ghost: el.classList.contains('ghost') || el.classList.contains('ahead'),
          t: u ? u.textContent.replace(/\s+/g, ' ').trim() : '', d: b ? b.textContent.trim() : '', sub: sm ? sm.textContent.trim() : '',
          who: av ? String(av.getAttribute('title') || '').replace(/^مسئول:\s*/, '') : (el.dataset.who || ''), note: el.dataset.note || ''});
      }else{
        const em = el.querySelector(':scope > em');
        const ppl = Array.from(el.querySelectorAll('.ms-av [data-person], .ms-av .ava')).map(a => a.getAttribute('data-person') || a.getAttribute('title') || '').filter(Boolean);
        steps.push({ln: true, t: em ? em.textContent.replace(/\s+/g, ' ').replace(/^[!✕×]\s*/, '').trim() : '', tone: (Array.from(el.classList).find(c => /^t-/.test(c)) || '').slice(2),
          tip: el.getAttribute('title') || '', ppl: Array.from(new Set(ppl)), live: el.classList.contains('live')});
      }
    });
    const clone = ms.cloneNode(true); clone.querySelectorAll('.ms-exp').forEach(x => x.remove());
    clone.querySelectorAll('.ms-track').forEach(t => { delete t.dataset.msc; delete t.dataset.msro; });
    const list = steps.map(x => x.pt
      ? '<div class="msv-p k-' + x.k + (x.now ? ' now' : '') + (x.rej ? ' rej' : '') + (x.ghost ? ' ghost' : '') + '"><i></i><div><b>' + esc(x.t || '—') + '</b>'
          + '<small>' + [x.d ? '<bdi>' + esc(x.d) + '</bdi>' : '', x.sub ? esc(x.sub) : '', x.who ? 'ثبت/مسئول: ' + esc(x.who) : ''].filter(Boolean).join(' · ') + '</small>'
          + (x.note ? '<p>' + esc(x.note) + '</p>' : '') + '</div></div>'
      : ((x.t || x.tip || x.ppl.length) ? '<div class="msv-l' + (x.tone ? ' t-' + x.tone : '') + (x.live ? ' live' : '') + '"><span>' + esc(x.t || '') + '</span>'
          + (x.ppl.length ? '<em>' + x.ppl.map(esc).join('، ') + '</em>' : '') + (x.tip && x.tip !== x.t ? '<small>' + esc(x.tip) + '</small>' : '') + '</div>' : '')
    ).join('');
    m.querySelector('.msv').innerHTML = '<div class="rf-head"><div><b>' + esc(ttl && ttl.textContent.trim() ? ttl.textContent.trim() : 'گردش') + '</b><small>' + esc(title) + (tot ? ' · ' + esc(tot.textContent.trim()) : '') + '</small></div>'
      + '<button type="button" class="tx-x" data-msvx="1" aria-label="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div>'
      + '<div class="msv-b"><div class="msv-chart"></div><div class="msv-steps">' + list + '</div></div>';
    m.querySelector('.msv-chart').appendChild(clone);
    m.hidden = false; document.body.style.overflow = 'hidden';
  }
  (function(){
    /* کشیدن با موس روی نمودارِ پهن؛ کلیکِ بی‌کشیدن، نمایش کامل را باز می‌کند */
    let drag = null, moved = false;
    document.addEventListener('pointerdown', e => {
      if(e.pointerType !== 'mouse' || e.button !== 0) return;
      const t = e.target.closest && e.target.closest('.adm-ms .ms-track'); if(!t || t.closest('#msViewModal .msv-chart') && false) return;
      if(t.scrollWidth - t.clientWidth <= 4) return;
      drag = {t, x: e.clientX, s: t.scrollLeft}; moved = false;
    });
    document.addEventListener('pointermove', e => {
      if(!drag) return;
      const dx = e.clientX - drag.x;
      if(Math.abs(dx) > 4){ moved = true; drag.t.classList.add('dragging'); }
      if(moved) drag.t.scrollLeft = drag.s - dx;
    });
    document.addEventListener('pointerup', () => { if(drag){ drag.t.classList.remove('dragging'); drag = null; } });
    document.addEventListener('click', e => {
      if(moved){ moved = false; e.preventDefault(); e.stopPropagation(); return; }
      const xb = e.target.closest && e.target.closest('[data-msexp]');
      const ms = e.target.closest && e.target.closest('.adm-ms');
      if(!ms || ms.closest('#msViewModal')) return;
      if(!xb){
        if(!e.target.closest('.ms-track')) return;
        if(e.target.closest('a, button, input, select, textarea, [data-person], [data-hrprof], [data-flr], .ava, .ms-av, .tb-pin, [data-tb], [data-tbid]')) return;
      }
      e.preventDefault(); e.stopPropagation();
      msViewOpen(ms);
    }, true);
  })();
  function msHeadHtml(title, pill, pillK, total){
    return '<div class="ms-head">'
      + '<span class="ms-ttl">' + esc(title) + '</span>'
      + (pill ? '<span class="ms-pill" style="--c:var(--c-' + pillK + ')"><i></i>' + esc(pill) + '</span>' : '')
      + (total ? '<span class="ms-total">' + total + '</span>' : '')
      + '</div>';
  }

  /* سقف روزهای هر مرحله: [زرد، قرمز]. خطی که مدت ماندن در آن مرحله از
     این حد بگذرد رنگ هشدار می‌گیرد؛ td یعنی پیش از شروع گردش
     (مثلاً «در حال تنظیم»). */
  const MS_LIMIT = {n:[3,7], td:[7,15], i:[7,14], p:[7,14], c:[15,30], ok:[15,30]};
  function msTone(k, days){
    const L = MS_LIMIT[k];
    if(!L || days == null) return '';
    return days > L[1] ? 'bad' : (days > L[0] ? 'warn' : '');
  }

  /* ====== خط زمانی سند اداری (صورت وضعیت و قرارداد) ======
       ابلاغ ← گردش داخلی ← گردش پیمانکار ← گردش کارفرما ← تأیید ← پرداخت
     - مرحله‌ای که تاریخ ندارد نمی‌آید، مگر اینکه مورد الان در آن باشد.
     - پیش از شروع گردش (مثلاً «در حال تنظیم»): ابلاغ تا امروز.
     - هر خط، مدت ماندن در مرحلهٔ قبلش است و اگر از سقف آن مرحله
       بگذرد زرد یا قرمز می‌شود. مرحلهٔ فعلی «... روز تاکنون» دارد.
     - خطِ گردش داخلی به تعداد دورها تکه می‌شود، روی هر تکه عکس
       بررسی‌کنندگان همان دور، و زیرشان جمع همهٔ دورها.
     - موعد اتمام به ترتیب تاریخ روی خط، با روزهای مانده یا گذشته. */
  const MS_STAGE = {
    'بررسی داخلی':'i', 'رد داخلی':'i', 'تأیید داخلی':'i',
    'بررسی پیمانکار':'p', 'رد پیمانکار':'p', 'تأیید پیمانکار':'p',
    'بررسی کارفرما':'c', 'رد کارفرما':'c', 'تایید شده':'ok', 'پرداخت شده':'pay'
  };
  /* نقطه‌های گردش صورت وضعیت/قرارداد (ابلاغ، بازگشت به تنظیم، داخلی، پیمانکار، کارفرما، تأیید، پرداخت)
     از تاریخچهٔ مراحل؛ هم نمودار گردش کارت و هم نمودار «مدت گردش» گزارش‌ها از همین می‌خوانند */
  function msPtsOf(kind, r){
    const isSt = kind === 'statement';
    const rv = String(effectiveReview(r) || '');
    const paid = (isSt && isPaid(r)) || rv === RV_PAID;
    const stage = paid ? 'pay' : (MS_STAGE[rv] || '');
    const ok = x => x && faToDate(x);
    const ORD = {n:0, td:1, i:2, p:3, c:4, ok:5, pay:6};
    const LOG_K = {'بررسی داخلی':'i', 'بررسی پیمانکار':'p', 'بررسی کارفرما':'c', 'تایید شده':'ok', 'پرداخت شده':'pay'};
    LOG_K[RV_DRAFT] = 'td';
    const LBL = {i:'داخلی', p:'پیمانکار', c:'کارفرما', ok:'تأیید', pay:'پرداخت', td:'تنظیم'};
    let ev = [];
    /* تطبیق دقیق: pick نبودِ «تاریخ ارسال» را با «تاریخ» ثبت پر می‌کرد */
    const nD = exact(r, 'تاریخ ارسال');
    if(ok(nD)) ev.push({k:'n', t:'ابلاغ', d:nD, ava: pick(r, AD_OWNER[kind]) || ''});
    const logEv = stageLogOf(r).filter(e => e && !e.type && LOG_K[e.to] && ok(e.date));
    logEv.forEach(e => ev.push({k: LOG_K[e.to], d: e.date}));
    /* ردِ پیمانکار یا کارفرما خودش یک نقطه است، به ترتیب تاریخ؛ وگرنه «پیمانکار ← رد ←
       دوباره پیمانکار» یکی می‌شد و رد جای اشتباهی (و ارسال دوباره گم) می‌افتاد */
    const REJ_PT = {'رد پیمانکار':'p', 'رد کارفرما':'c'};
    stageLogOf(r).filter(e => e && !e.type && REJ_PT[e.to] && ok(e.date))
      .forEach(e => ev.push({k: REJ_PT[e.to], d: e.date, rej: true, rejT: e.to, by: e.by || e.who || '', why: (e.rj && e.rj.why) || ''}));
    /* ردیف‌های قدیمی که تاریخچه ندارند: از ستون‌های تاریخ */
    const inLog = new Set(logEv.map(e => LOG_K[e.to]));
    /* تاریخِ ستون‌ها فقط وقتی جایی دارد که با تاریخچه نخواند:
       - بدون تاریخچه: همه، مثل قبل؛
       - با تاریخچه: تاریخ مرحلهٔ «فعلی» فقط اگر بعد از آخرین رویداد باشد
         (وگرنه یک «گردش کارفرما»ی قدیمی جلوتر از بازگشت به داخلی می‌نشست)،
         و بقیه فقط اگر پیش از اولین رویداد تاریخچه باشند. */
    const logDates = logEv.map(e => faToDate(e.date)).filter(Boolean);
    const firstLog = logDates.length ? Math.min.apply(null, logDates) : null;
    const lastLog = logDates.length ? Math.max.apply(null, logDates) : null;
    let curColDate = '';
    [['i', rvStartOf(r, 'rvIS')], ['p', rvStartOf(r, 'rvPS')], ['c', rvStartOf(r, 'rvCS')],
     ['ok', exact(r, 'rvCOk')], ['pay', paid ? exact(r, 'تاریخ پرداخت') : '']].forEach(([k, d]) => {
      if(!ok(d) || inLog.has(k)) return;
      if(!logEv.length){ ev.push({k, d}); return; }
      const t = faToDate(d);
      if(k === stage){ if(t >= lastLog) ev.push({k, d}); else curColDate = d; return; }
      if(t <= firstLog) ev.push({k, d});
    });
    ev = ev.map((x, i) => Object.assign(x, {_i: i}));
    ev.sort((a, b) => a.k === 'n' ? -1 : b.k === 'n' ? 1
      : ((faToDate(a.d) - faToDate(b.d)) || (a._i - b._i) || (ORD[a.k] - ORD[b.k])));
    // پشت‌سرِ هم یکسان یکی می‌شوند؛ «تنظیم» فقط وقتی بازگشت است نشان داده می‌شود
    const pts = [];
    ev.forEach(x => {
      const last = pts[pts.length - 1];
      if(last && last.k === x.k && !last.rej && !x.rej) return;
      if(x.k === 'td' && (!last || last.k === 'n')) return;
      pts.push(x);
    });
    const seen = {};
    pts.forEach(x => {
      if(x.k === 'n') return;
      if(x.rej){ x.t = x.rejT; x.note = x.rejT + ' — ' + admDate(x.d) + (x.by ? ' · ' + x.by : '') + (x.why ? ' — ' + x.why : ''); return; }
      seen[x.k] = (seen[x.k] || 0) + 1;
      const again = seen[x.k] > 1;
      /* بازگشت با نشان «↩» کنار نام مرحله مشخص می‌شود (برچسب کوتاه می‌ماند) */
      if(x.k === 'td'){ x.t = 'تنظیم'; x.back = true; return; }
      x.t = LBL[x.k];
      if(['i','p','c'].indexOf(x.k) !== -1 && !again) x.pre = 'گردش ';
      // بازگشت: همین مرحله قبلاً هم بوده، یا بعد از تأیید/کارفرما دوباره آغاز شده
      const prevK = pts[pts.indexOf(x) - 1];
      if(again || (prevK && (prevK.k === 'ok' || prevK.k === 'c' || prevK.k === 'pay') && ORD[x.k] < ORD[prevK.k])) x.back = true;
    });
    const finished = paid || (!isSt && stage === 'ok');
    const curK = stage || (rv === RV_DRAFT ? 'td' : '');
    /* مرحلهٔ فعلی اگر در تاریخچه نیامده، بی‌تاریخ به آخر اضافه می‌شود */
    /* مرحلهٔ فعلی هم تاریخ دارد: تاریخ ورود به همین مرحله (ستونش)، یا
       برای گردش داخلی شروع دور جاری، یا تاریخ آخرین تغییر مورد. */
    if(stage && (!pts.length || pts[pts.length - 1].k !== stage)){
      let cd = curColDate;
      if(!ok(cd) && stage === 'i'){
        const lgR = stageLogOf(r).filter(e => e && (e.type === 'rv-start' || e.type === 'rv-round') && ok(e.date || e.from));
        if(lgR.length) cd = lgR[lgR.length - 1].date || lgR[lgR.length - 1].from;
      }
      if(!ok(cd)){ const up = faDateOf(exact(r, 'آخرین تغییر')); if(ok(up)) cd = up; }
      const lastD = pts.length ? faToDate(pts[pts.length - 1].d) : null;
      if(ok(cd) && lastD && faToDate(cd) < lastD) cd = '';
      /* هیچ تاریخی ثبت نشده: دست‌کم از آخرین نقطهٔ پیش از آن شروع شده */
      let est = false;
      if(!ok(cd) && pts.length && ok(pts[pts.length - 1].d)){ cd = pts[pts.length - 1].d; est = true; }
      pts.push({k:stage, t:LBL[stage] || rv, d: ok(cd) ? cd : '', est, pre: ['i','p','c'].indexOf(stage) !== -1 ? 'گردش ' : ''});
    }
    /* سندی که از اول «تأییدشده» ثبت شده (بی تاریخچه): همهٔ مراحل پیش از تأیید گذشته‌اند، نه یک نقطهٔ تنها */
    if(finished && !isSt && !pts.some(x => ['i', 'p', 'c'].indexOf(x.k) !== -1)){
      const at = pts.findIndex(x => x.k === 'ok'); if(at !== -1) pts.splice(at, 0, ...['i', 'p', 'c'].map(k => ({k, t: LBL[k], pre: 'گردش ', d: '', est: true, pass: true})));
    }
    return {pts, finished, stage, rv, curK};
  }
  function admMilestonesHtml(kind, r){
    if(kind !== 'statement' && kind !== 'contract') return '';
    const isSt = kind === 'statement';
    const rv = String(effectiveReview(r) || '');
    const paid = (isSt && isPaid(r)) || rv === RV_PAID;
    const stage = paid ? 'pay' : (MS_STAGE[rv] || '');
    const bad = /^رد/.test(rv);
    const ok = x => x && faToDate(x);
    const today = todayShamsi();
    const notify = admNotify(kind, r);

    /* نقطه‌ها از تاریخچهٔ مراحل ساخته و به ترتیب تاریخ چیده می‌شوند —
       نه به ترتیب ثابتِ «داخلی ← پیمانکار ← کارفرما». پس اگر گردش
       پیمانکار زودتر از گردش داخلی بوده، همان‌جا می‌نشیند؛ و اگر مورد
       بعد از رد یا تأیید به «در حال تنظیم» یا «بررسی داخلی» برگشته،
       برگشتش یک نقطهٔ تازه روی خط است و مراحل گذشته پاک نمی‌شوند. */
    const REJ_PT = {'رد پیمانکار':'p', 'رد کارفرما':'c'};
    const _mp = msPtsOf(kind, r), pts = _mp.pts, finished = _mp.finished, curK = _mp.curK;
    if(!pts.length) return '';
    /* مرحلهٔ پیمانکار با عکس همان پیمانکار (یا حروف اول نامش) */
    try{ const pty = admParty(kind, r); if(pty) pts.forEach(x => { if(x.k === 'p' && !x.ava){ x.ava = pty; x.avaCtr = 1; } }); }catch(e){}
    /* نقطهٔ «گردش داخلی» دایرهٔ ساده است؛ چهرهٔ بررسی‌کننده‌ها روی تکه‌های
       همان دور می‌آید، نه روی شروع مرحله. */

    // هنوز گردشی شروع نشده (یا به تنظیم برگشته): تا امروز
    if(!stage && !finished)
      pts.push({k:'td', t:'امروز', d:'', isToday:true, txt: notifyLabel(notify) || 'اکنون'});

    let reached = -1;
    if(stage){ for(let q = pts.length - 1; q >= 0; q--) if(pts[q].k === stage){ reached = q; break; } }
    else reached = pts.findIndex(x => x.isToday);
    if(reached === -1) reached = pts.length - 1;
    void curK;

    if(!finished){
      const goal = isSt ? {k:'pay', t:'پرداخت'} : {k:'ok', t:'تأیید'};
      if(!pts.slice(reached).some(x => x.k === goal.k)) pts.push(Object.assign({ghost:true, d:''}, goal));
    }

    // موعد اتمام، به ترتیب تاریخ
    /* موعد فقط تا پایان بررسی داخلی معنا دارد: همین که سند از بررسی
       داخلی گذشت (پیمانکار، کارفرما، تأیید یا پرداخت)، کار ما به موعد
       رسیده و نشانِ موعد دیگر روی نمودار نمی‌آید. */
    const dueRaw = exact(r, 'موعد اتمام');
    /* موعد فقط تا «در حال تنظیم»؛ از شروع گردش، هر مرحله با مدت خودش سنجیده می‌شود */
    const dueLive = !finished && ['', 'td', 'n'].indexOf(stage) !== -1;
    const due = dueLive ? faToDate(dueRaw) : null;
    if(due){
      const tDate = faToDate(today);
      let at = pts.findIndex((x, i) => i > 0
        && (x.ghost || (x.isToday ? tDate > due : (!x.d || faToDate(x.d) > due))));
      if(at === -1) at = pts.length;
      if(at === 0) at = 1;
      if(at <= reached) reached++;
      const left = -daysSince(dueRaw);
      const inHand = ['n','i','p','','td'].indexOf(stage) !== -1;
      /* موعد واقعی: کارِ تمام‌شده با روزِ تمام شدنش سنجیده می‌شود (به‌موقع یا
         چند روز دیرتر)، کارِ در دستِ ما با امروز، و سندی که نزد کارفرماست
         خاکستری — شمارشش هست، ولی هشدارِ ما نیست. */
      let tone, sub;
      if(finished){
        const endD = (pts.filter(x => x.d && !x.due && !x.ghost).pop() || {}).d;
        const late = endD ? faDiff(dueRaw, endD) : null;
        tone = late == null ? 'flat' : (late > 0 ? 'bad' : 'ok');
        sub = late == null ? '' : (late > 0 ? toFa(late) + ' روز دیرتر' : late < 0 ? toFa(-late) + ' روز زودتر ✓' : 'سر موعد ✓');
      }else if(inHand){
        tone = left < 0 ? 'bad' : (left <= 3 ? 'warn' : '');
        /* روزهای گذشته روی خطِ بعد از موعد نوشته می‌شود؛ زیر نقطه تکرار نمی‌شود */
        sub = left < 0 ? '' : (left === 0 ? 'امروز' : faDur(left) + ' مانده');
      }else{
        tone = 'flat';
        sub = 'نزد ' + (stage === 'c' ? 'کارفرما' : 'دیگران') + (left < 0 ? ' · ' + faDur(-left) + ' گذشته' : '');
      }
      pts.splice(at, 0, {k:'due', t:'موعد', d:dueRaw, due:true, tone:tone, sub:sub});
    }else if(ok(dueRaw)){
      /* موعد مالِ مرحلهٔ «تنظیم» است: بعد از رفتن به مرحلهٔ بعد، فقط نشان می‌دهد
         زودتر یا دیرتر از موعد بیرون آمده؛ زمان مرحلهٔ بعد از تاریخ خودِ مرحله شمرده می‌شود، نه از موعد */
      const leave = pts.find(x => ['i','p','c','ok','pay'].indexOf(x.k) !== -1 && ok(x.d));
      if(leave){
        const diff = faDiff(dueRaw, leave.d), dT = faToDate(dueRaw);
        if(diff != null && diff <= 0){
          /* زودتر یا سر موعد: نشانش همان‌جا که کار واقعاً تمام شد (لحظهٔ رفتن به مرحلهٔ بعد)،
             نه در تاریخ موعد که بعد از همه‌چیز و ته نمودار می‌افتاد */
          leave.dueSub = '<span class="ms-dok" title="موعد تنظیم ' + esc(admDate(dueRaw)) + (diff < 0 ? ' — ' + toFa(-diff) + ' روز زودتر از موعد' : ' — سر موعد') + '">'
            + (diff < 0 ? toFa(-diff) + ' روز زودتر ✓' : 'سر موعد ✓') + '</span>';
        }else{
          let at = pts.findIndex((x, i) => i > 0 && (x.ghost || (!x.d || faToDate(x.d) > dT)));
          if(at === -1) at = pts.length; if(at === 0) at = 1;
          if(at <= reached) reached++;
          pts.splice(at, 0, {k:'due', t:'موعد تنظیم', d:dueRaw, due:true, past:true, tone:'bad',
            sub: toFa(diff) + ' روز دیرتر'});
        }
      }
    }

    pts.forEach((x, i) => {
      if(i > reached) x.ahead = true;
      if(i === reached && !finished){
        x.now = true; x.rej = bad;
        /* نام وضعیت تکرار نمی‌شود («گردش داخلی / بررسی داخلی»)؛ فقط رد زیرش می‌آید */
        if(bad){ let ro = null; try{ ro = rjOpenOf(r); }catch(e){}
          /* ردِ فعلی با تاریخ خودش و اصلاح‌کننده، نه فقط نام وضعیت */
          /* ردِ پیمانکار/کارفرما خودش نقطه است و نام و تاریخش را دارد؛ تکرار نمی‌شود */
          x.sub = x.t === rv ? '' : esc(rv) + (ro && ro.d ? ' <bdi>' + esc(toFa(admDate(ro.d)).slice(5)) + '</bdi>' : ''); }
        else if(!x.d && !x.txt && !x.isToday) x.txt = 'اکنون';
      }
      if(i === reached && finished) x.last = true;
    });

    let rounds = [];
    try{ rounds = reviewRoundsOf(r).filter(x => x.who && x.who.length); }catch(e){}

    const dateOf = x => x.isToday ? today : x.d;
    const items = [];
    let firstAhead = true;
    pts.forEach((x, i) => {
      if(i){
        const prev = pts[i - 1];
        // آخرین نقطهٔ تاریخ‌دارِ پیش از این؛ موعد مرحله نیست و حساب نمی‌شود
        let pv = null;
        for(let q = i - 1; q >= 0; q--) if(!pts[q].due && dateOf(pts[q])){ pv = pts[q]; break; }
        const ln = {ln:true, a: prev.k, b: x.k, ahead: !!x.ahead,
          from: pv ? dateOf(pv) : '', to: dateOf(x) || (x.ahead ? today : '')};

        /* دورهای همین بازهٔ گردش داخلی (اگر چند بار به بررسی داخلی رفته) */
        const lastI = pts.map(y => y.k).lastIndexOf('i') === i - 1;
        const segA = faToDate(prev.d), segB = faToDate(dateOf(x)) || null;
        const segRounds = prev.k !== 'i' ? [] : rounds.filter(rd => {
          const f = faToDate(rd.from);
          if(!f) return lastI;
          return (!segA || f >= segA) && (!segB || x.ahead || f < segB || (lastI && f <= segB));
        });
        if(prev.k === 'i' && segRounds.length){
          // خطِ گردش داخلی، تکه‌تکه به تعداد دورها، با جمع کل زیرشان
          let sum = 0;
          const rds = segRounds.map((rd, j) => {
            /* دورِ بازی که مرحله‌اش گذشته، تا تاریخ مرحلهٔ بعد بسته می‌شود نه تا امروز */
            const end = rd.to || (!prev.now && x.d && !x.due ? x.d : today);
            const dd = (rd.to && rd.days != null) ? rd.days : faDiff(rd.from, end);
            if(dd != null && dd > 0) sum += dd;
            return {ln:true, a:'i', b:'i', round:true, odd: j % 2 === 1, from: rd.from, to: end,
              live: rd.open && prev.now, tone: msTone('i', dd),
              /* جداکنندهٔ «·» کنار رقم فارسی شبیه صفر خوانده می‌شد («دور ۹۰۱ روز») */
              em: (segRounds.length > 1 || rounds.length > 1 ? '<span class="ms-rn">دور ' + toFa(rd.n) + '</span><span class="ms-sep">: </span>' : '')
                + (dd != null && dd >= 0 ? '<span class="ms-rd">' + toFa(dd) + ' روز</span>' : ''),
              tip: 'دور ' + toFa(rd.n) + ': ' + rd.who.join('، '),
              who: rd.who, done: rd.done, ppl: msAvas(rd.who, rd.done)};
          });
          items.push({grp:true, items:rds, sum: segRounds.length > 1 ? sum : 0, tone: msTone('i', sum)});
          if(x.dueSub) x.sub = (x.sub ? x.sub + ' · ' : '') + x.dueSub;
          if(x.ahead){ items.push(ln); firstAhead = false; }
          items.push(x);
          return;
        }

        if(!x.ahead){
          // مدت ماندن در مرحلهٔ قبلی
          const b = dateOf(x);
          if(x.due && x.past){ /* نشانِ موعدِ گذشته روی خط؛ مدت روی خطِ بعدی، از شروع واقعی مرحله */ }
          else if(pv && b && x.due){
            /* از شروع مرحله تا موعد */
            const g = faDiff(dateOf(pv), b);
            if(g != null && g >= 0){ ln.em = toFa(g) + ' روز تا موعد'; ln.tone = ''; }
          }else if(prev.due && prev.past){
            /* موعدِ گذشتهٔ مرحلهٔ قبل: خط بعدی از تاریخ مرحلهٔ واقعی شمرده می‌شود */
            const g = pv ? faDiff(dateOf(pv), b) : null;
            if(g != null && g >= 0) ln.em = toFa(g) + ' روز';
          }else if(prev.due && b && prev.d){
            /* از موعد تا مرحلهٔ بعد (یا امروز): همان تأخیر */
            const g = faDiff(prev.d, b);
            if(g != null && g > 0){ ln.em = toFa(g) + ' روز ' + (x.isToday ? 'از موعد گذشته' : 'پس از موعد'); ln.tone = 'bad'; }
            else if(g != null && g <= 0){ ln.em = 'پیش از موعد'; ln.tone = ''; }
          }else if(pv && b && !x.due){
            const g = faDiff(dateOf(pv), b);
            if(g != null && g >= 0){
              /* مرحله‌ای که همان روز گذشته، «۰ روز» نه — «همان روز» */
              ln.em = g ? toFa(g) + ' روز' : 'همان روز';
              ln.tone = msTone(x.isToday ? 'td' : pv.k, g);
            }
          }
          if(x.isToday) ln.live = true;
          /* «چند روز زودتر از موعد» روی همان خطِ مرحله، کنار مدتش (روی گوشی هم جا می‌شود) */
          if(x.dueSub) ln.em = (ln.em ? ln.em + ' · ' : '') + x.dueSub;
        }else if(firstAhead){
          firstAhead = false;
          // مرحلهٔ فعلی: از ورود تا امروز
          const cur = pts[reached];
          let ro2 = null; if(bad) try{ ro2 = rjOpenOf(r); }catch(e){}
          if(ro2 && ro2.d){
            /* در ردِ باز، روزها از تاریخ رد؛ گذشتن از مهلت اصلاح قرمز */
            const g = daysSince(ro2.d);
            if(g != null && g >= 0){ ln.em = (g ? toFa(g) + ' روز' : 'امروز') + ' از رد'; ln.tone = (ro2.left != null && ro2.left < 0) ? 'bad' : ''; }
          }else if(cur && cur.d && !cur.isToday){
            const g = daysSince(cur.d);
            if(g != null && g >= 0){ ln.em = toFa(g) + ' روز تاکنون'; ln.tone = msTone(cur.k, g); }
          }
        }
        items.push(ln);
      }
      items.push(x);
    });

    /* ردها روی خط: هر «رد» روی خطِ همان مرحله (مدت ماندن در آن) و به
       نسبت تاریخش نشانه می‌خورد؛ ردِ گردش داخلی روی همان دوری که در آن
       رد شده. رد فعلی که در تاریخچه ثبت نشده، وسط خط مرحلهٔ فعلی. */
    const REJ_K = {'رد داخلی':'i', 'رد پیمانکار':'p', 'رد کارفرما':'c'};
    /* شمارهٔ هر رد (به ترتیب کل ردها) و علتش در راهنمای نشان */
    const rjAll = stageLogOf(r).filter(e => e && !e.type && REJ_K[e.to]);
    const rjNo = e => rjAll.indexOf(e) + 1;
    const rjTip = e => 'رد ' + toFa(rjNo(e)) + ' — ' + e.to + (e.date ? ' — ' + admDate(e.date) : '') + (e.by ? ' · ' + e.by : '')
      + (e.rj && e.rj.why ? '\n' + e.rj.why : '') + (e.rj && e.rj.fix ? '\nاصلاح: ' + e.rj.fix : '');
    const rejs = rjAll.filter(e => !(REJ_PT[e.to] && ok(e.date)))
      .map(e => ({k: REJ_K[e.to], d: e.date || '', t: e.to, by: e.by || e.who || '', tip0: rjTip(e), n: rjNo(e)}));
    /* ردِ فعلی که تاریخ ندارد جدا نشان داده نمی‌شود: خودِ نقطهٔ فعلی قرمز است */
    const lnsOf = k => {
      const out = [];
      items.forEach(x => {
        if(x.grp){ if(k === 'i') x.items.forEach(y => out.push(y)); }
        else if(x.ln && x.a === k && !x.ahead) out.push(x);
      });
      return out;
    };
    rejs.forEach(rj => {
      const cands = lnsOf(rj.k);
      if(!cands.length) return;
      const dd = faToDate(rj.d);
      const inR = y => { const a = faToDate(y.from), b = faToDate(y.to); return a && b && dd >= a && dd <= b; };
      const hasBy = y => rj.by && Array.isArray(y.who) && y.who.some(n => nameKey(n) === nameKey(rj.by));
      /* همان دوری که رد در بازه‌اش افتاده (و اگر چند دور، دوری که ردکننده عضوش است)؛
         نه آخرین دور — پیش‌تر هر ردی که در بازه نمی‌افتاد به آخرین نفر می‌چسبید */
      const inside = dd ? cands.filter(inR) : [];
      const before = dd ? cands.filter(y => { const a = faToDate(y.from); return a && a <= dd; }) : [];
      const hit = inside.find(hasBy) || inside[0] || before.filter(hasBy).pop() || before.pop()
        || cands.find(hasBy) || (dd ? cands[0] : cands[cands.length - 1]);
      let pos = 50;
      const a = faToDate(hit.from), b = faToDate(hit.to);
      if(dd && a && b && b > a) pos = Math.max(8, Math.min(92, (dd - a) / (b - a) * 100));
      (hit.rejs = hit.rejs || []).push({pos: pos, d: rj.d, by: rj.by, n: rj.n, tip: rj.tip0});
    });

    // سربرگ: وضعیت فعلی و روزهای سپری‌شده
    const first = pts.find(x => x.d && !x.due);
    let total = '';
    if(first){
      if(finished){
        const endD = pts.filter(x => x.d && !x.due).pop().d;
        const g = faDiff(first.d, endD);
        if(g != null && g >= 0) total = 'تکمیل در <b>' + toFa(g) + '</b> روز';
      }else{
        const g = faDiff(first.d, today);
        if(g != null && g >= 0) total = '<b>' + toFa(g) + '</b> روز از ابلاغ تا امروز';
      }
    }
    
    const pillK = bad ? 'bad' : (stage || 'td');
    /* مرحله و رنگش را نوار گردشِ بالای کارت نشان می‌دهد؛ اینجا تکرار نمی‌شود */
    return msTrackHtml(msHeadHtml('گردش ' + (KIND_LABEL[kind] || ''), '', pillK, total).replace(/<\/div>$/, duePillHtml(kind, r, {cls: 'ms-due'}) + pathEditBtn(kind, r) + '</div>'), items, '', admPctHtml(kind, r) + rjRegHtml(kind, r));
  }

  /* ====== درصد پیشرفت صورت وضعیت و قرارداد ======
     هر مرحلهٔ رسیدگی یک درصد ثابت دارد. گردش پیمانکار همیشه نیست؛
     رسیدن به بررسی کارفرما یعنی تأیید داخلی و تأیید پیمانکار هم
     انجام شده. صورت وضعیت با پرداخت به ۱۰۰ می‌رسد، قرارداد با تأیید. */
  const ADM_PCT = {
    'در حال تنظیم':0, 'بررسی داخلی':25, 'رد داخلی':25, 'تأیید داخلی':40,
    'بررسی پیمانکار':50, 'رد پیمانکار':50, 'تأیید پیمانکار':60,
    'بررسی کارفرما':75, 'رد کارفرما':75, 'تایید شده':90, 'پرداخت شده':100
  };
  window.PCT_ADM = () => ({party: ADM_PCT, noParty: ADM_PCT_NOP});
  /* گردش پیمانکار کم پیش می‌آید (به‌خصوص در صورت وضعیت)؛ فقط وقتی
     واقعاً رخ داده باشد، در درصد و پله‌ها و نمودار حساب می‌شود. */
  function admHasParty(r){
    const rv = String(effectiveReview(r) || '');
    if(/پیمانکار/.test(rv)) return true;
    if(exact(r, 'rvPSent') || exact(r, 'rvPOk')) return true;
    return stageLogOf(r).some(e => e && /پیمانکار/.test(String(e.to || '')));
  }
  const ADM_PCT_NOP = {'در حال تنظیم':0, 'بررسی داخلی':30, 'رد داخلی':30, 'تأیید داخلی':50,
    'بررسی کارفرما':75, 'رد کارفرما':75, 'تایید شده':90, 'پرداخت شده':100};
  function admPct(kind, r){
    if(kind !== 'statement' && kind !== 'contract') return null;
    const rv = String(effectiveReview(r) || '') || RV_DRAFT;
    if(kind === 'statement' && (isPaid(r) || rv === RV_PAID)) return 100;
    if(kind === 'contract' && (rv === 'تایید شده' || rv === RV_PAID)) return 100;
    const map = window.pctOv(admHasParty(r) ? ADM_PCT : ADM_PCT_NOP, kind);
    return map[rv] != null ? map[rv] : 0;
  }

  /* انتخاب چندنفرهٔ پرسنل در ویرایش مسیر (به‌جای متن آزاد با «،»)؛ مقدار همان «الف، ب» در خانهٔ پنهان با کلاس قبلی */
  function peMpHtml(cls, arr, ph, pref){
    const A = Array.from(new Set((arr || []).map(x => String(x).trim()).filter(Boolean)));
    let dl = 'engineerList';
    if(pref && pref.length){ dl = 'peMpDl_' + Math.random().toString(36).slice(2, 7); setTimeout(() => { let d = document.getElementById(dl); if(!d){ d = document.createElement('datalist'); d.id = dl; document.body.appendChild(d); } d.innerHTML = pref.map(n => '<option value="' + esc(n) + '">').join(''); }, 0); }
    return '<div class="pe-mp"><input type="hidden" class="' + cls + '" value="' + esc(A.join('، ')) + '">' + A.map(peMpChip).join('')
      + '<input type="text" class="pe-mpin" data-list="' + dl + '" placeholder="' + esc(ph || '+ افزودن') + '" autocomplete="off"></div>';
  }
  const peMpChip = n => '<span class="pe-mpc" data-n="' + esc(n) + '">' + avatarHtml(n, 'sm', true) + '<b>' + esc(n.replace(/^(آقای|خانم|مهندس|دکتر)\s+/, '')) + '</b><button type="button" data-pempx="1" aria-label="برداشتن">×</button></span>';
  function peMpSet(box, A){ const h = box.querySelector('input[type="hidden"]'); A = Array.from(new Set(A.filter(Boolean)));
    box.querySelectorAll('.pe-mpc').forEach(c => c.remove()); box.querySelector('.pe-mpin').insertAdjacentHTML('beforebegin', A.map(peMpChip).join(''));
    h.value = A.join('، '); h.dispatchEvent(new Event('input', {bubbles: true})); h.dispatchEvent(new Event('change', {bubbles: true})); }
  const peMpVals = box => String(box.querySelector('input[type="hidden"]').value || '').split(/\s*[،,]\s*/).map(x => x.trim()).filter(Boolean);
  function peMpAdd(inp){ const box = inp.closest('.pe-mp'); if(!box) return; const v = inp.value.trim().replace(/[،,]+$/, '').trim(); if(!v) return;
    let n = v; try{ let L = allPeopleNames(); if(!L.length) try{ L = ((window.__peopleAll && window.__peopleAll.length ? window.__peopleAll : peopleRows) || []).map(x => x && x.name).filter(Boolean); }catch(e2){} n = L.find(x => nameKey(x) === nameKey(v)) || L.find(x => nameKey(x).indexOf(nameKey(v)) !== -1 && nameKey(v).length >= 3) || v; }catch(e){}
    inp.value = ''; peMpSet(box, peMpVals(box).concat([n])); }
  document.addEventListener('keydown', e => { const t = e.target; if(!t || !t.classList || !t.classList.contains('pe-mpin')) return;
    if(e.key === 'Enter' || e.key === '،' || e.key === ','){ e.preventDefault(); peMpAdd(t); }
    else if(e.key === 'Backspace' && !t.value){ const box = t.closest('.pe-mp'), A = peMpVals(box); if(A.length){ A.pop(); peMpSet(box, A); } } });
  document.addEventListener('change', e => { const t = e.target; if(t && t.classList && t.classList.contains('pe-mpin') && t.value.trim()) peMpAdd(t); });
  document.addEventListener('input', e => { const t = e.target; if(!t || !t.classList || !t.classList.contains('pe-mpin')) return;
    const dl = document.getElementById(t.getAttribute('data-list') || ''), v = t.value.trim();
    if(dl && v && e.inputType !== 'insertText' && e.inputType !== 'deleteContentBackward' && Array.from(dl.options).some(o => o.value === v)) peMpAdd(t); });
  document.addEventListener('click', e => { const x = e.target.closest && e.target.closest('[data-pempx]'); if(!x) return; e.preventDefault(); e.stopPropagation();
    const box = x.closest('.pe-mp'), n = x.closest('.pe-mpc').dataset.n; peMpSet(box, peMpVals(box).filter(v => v !== n)); }, true);
