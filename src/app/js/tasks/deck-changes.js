  /* ====== زمان‌ها به‌شکل دایره ======
     هر مدت یک حلقه است: عدد وسط، برچسب زیرش، و پرشدگیِ حلقه نسبت
     به سقفِ همان مفهوم (۳۰ روز). متن کمتر، فهم سریع‌تر. */
  function dkRing(days, label, tone, max){
    const m = max || 30;
    const pct = Math.max(0, Math.min(1, Math.abs(days) / m));
    const R = 20, C = 2 * Math.PI * R;
    return '<div class="dk-ring ' + (tone || '') + '">'
      + '<svg viewBox="0 0 48 48" aria-hidden="true">'
      +   '<circle class="bg" cx="24" cy="24" r="' + R + '"/>'
      +   '<circle class="fg" cx="24" cy="24" r="' + R + '" '
      +     'stroke-dasharray="' + C.toFixed(1) + '" '
      +     'stroke-dashoffset="' + (C * (1 - pct)).toFixed(1) + '"/>'
      + '</svg>'
      + '<span class="dk-rnum">' + toFa(Math.abs(days)) + '</span>'
      + '<span class="dk-rlab">' + esc(label) + '</span>'
      + '</div>';
  }
  function deckTimesHtml(x, kind, row){
    if(!row) return '';
    /* صورت وضعیت، قرارداد و فعالیت: همان خط زمانی کارت‌ها به‌جای دایره‌ها */
    if(kind === 'statement' || kind === 'contract'){
      const tl = admMilestonesHtml(kind, row);
      if(tl) return '<div class="dk-tl">' + tl + '</div>';
    }
    if(kind === 'task' || kind === 'minute'){
      const tl = taskTlBlockHtml(kind === 'minute' ? minuteTaskRow(row) : row);
      if(tl) return '<div class="dk-tl">' + tl + '</div>';
    }
    const r = [];
    if(kind === 'task'){
      const s1 = daysSince(pick(row,T.start));
      if(s1 != null && s1 >= 0) r.push(dkRing(s1, 'از ابلاغ', s1 > 30 ? 'bad' : 'calm'));
      /* حلقهٔ موعد برای فعالیت هم برداشته شد */
    }else if(kind === 'minute'){
      const m1 = daysSince(pick(row,AD.mMeet));
      if(m1 != null && m1 >= 0) r.push(dkRing(m1, 'از جلسه', 'calm'));
      /* حلقهٔ موعد اقدام برداشته شد */
    }else{
      const a1 = daysSince(admSentDate(kind, row));
      const extL = (kind === 'letter') && String(pick(row,AD.lNotify) || '') === 'برون‌سازمانی';
      if(a1 != null && a1 >= 0)
        r.push(dkRing(a1, 'از ابلاغ', extL ? 'ok' : (a1 > 30 ? 'bad' : (a1 > 15 ? 'warn' : 'calm'))));
      const rv = rvInternalDays(row);
      if(rv != null && rv > 0) r.push(dkRing(rv, 'در این مرحله', rv > 7 ? 'bad' : 'warn', 14));
      /* حلقهٔ موعد نمایش داده نمی‌شود (موعد در خط اطلاعات هست) */

    }
    return r.length ? '<div class="dk-rings">' + r.join('') + '</div>' : '';
  }


  /* ====== آخرین تغییرات برای مدیر ======
     از چند منبعِ ثبت‌شده جمع می‌شود:
       • تاریخچهٔ مراحل رسیدگی (بررسی داخلی، کارفرما، تأیید، رد …)
       • واگذاری‌های بررسی داخلی (دورها)
       • تسویه (تاریخ پرداخت)
       • یادداشت‌های خودکار «ابلاغ شد»
     و از تازه به قدیم مرتب می‌شود. */
  const MG_WINDOW_DAYS = pmRule('mgDays', 14);
  function mgChangeList(){
    const out = [];
    const docTitle = (kind, r) => (KIND_LABEL[kind] || '') + ' '
      + toFa(pick(r,AD.sNo) || pick(r,AD.cNo) || pick(r,AD.lNo) || pick(r,AD.mIdx) || '')
      + (admParty(kind, r) ? ' — ' + admParty(kind, r) : '');
    const add = (o) => {
      const d = daysSince(o.date);
      if(d == null || d < 0 || d > MG_WINDOW_DAYS) return;
      o.ago = d; out.push(o);
    };
    (adminAll || []).forEach(a => {
      const kind = a.kind, r = a.row;
      if(!r) return;
      const id = pick(r,AD.id);
      /* پروندهٔ بسته (تسویه، ابلاغ برون‌سازمانی، کنسل) در وضعیت‌های جاری نمی‌آید */
      let closed = false; try{ closed = admCancelled(r) || admDoneState(kind, r).cls === 'ok'; }catch(e){}
      stageLogOf(r).forEach(e => {
        if(!e) return;
        if(e.type === 'rv-round'){
          add({date: e.to, kind: kind, id: id, title: docTitle(kind, r), cat: 'rv',
               what: 'بررسی داخلی دور ' + toFa(e.n) + ' بسته شد',
               tone: 'info', by: e.by || ''});
          return;
        }
        /* ۸۸۴: تعیین یا برداشتن موعد یک مرحله */
        if(e.type === 'due'){
          add({date: e.date, kind: kind, id: id, title: docTitle(kind, r), cat: 'rv',
               what: e.due ? 'موعد «' + (window.dueStT ? window.dueStT(kind, e.st) : e.st) + '» ' + (taskDate(e.due) || toFa(e.due)) + ' تعیین شد' + (e.note ? ' — ' + e.note : '') : 'موعد «' + e.st + '» برداشته شد',
               tone: 'info', by: e.by || ''});
          return;
        }
        if(!e.to) return;
        const tone = (e.to === 'تایید شده' || e.to === 'تأیید داخلی') ? 'ok'
                   : (/رد/.test(e.to) ? 'bad'
                   : (e.to === 'بررسی کارفرما' ? 'emp' : 'info'));
        /* «رفته به کارفرما» و «بررسی داخلی» از وضعیتِ فعلی ساخته می‌شوند
           (پایین‌تر)، نه از تاریخچه؛ وگرنه موردی که برگشته بود هم در
           کارفرما می‌ماند و موردی که قدیمی رفته بود دیده نمی‌شد. */
        if(e.to === 'بررسی کارفرما' || e.to === 'بررسی داخلی') return;
        /* ردها از وضعیت فعلی ساخته می‌شوند (پایین‌تر)؛ ردی که بعدش دور
           دوم بررسی آمده، دیگر رد حساب نمی‌شود. */
        if(/رد/.test(e.to)) return;
        /* «تأییدها» فقط تأیید کارفرما؛ تأیید داخلی جزو جریان داخلی است */
        const cat = (e.to === 'تایید شده') ? 'ok' : 'rv';
        add({date: e.date, kind: kind, id: id, title: docTitle(kind, r), cat: cat,
             what: (e.from ? esc(e.from) + ' ← ' : '') + esc(e.to), raw: true,
             tone: tone, by: e.by || ''});
      });
      const pl = (kind === 'statement') ? payLogOf(r) : [];
      if(pl.length){
        /* یک کارت برای هر سند، با تاریخ آخرین قسط */
        let last = pl[0];
        pl.forEach(e => { if(dayKey(e.date || '') >= dayKey(last.date || '')) last = e; });
        const fin = isPaid(r);
        add({date: last.date, kind: kind, id: id, title: docTitle(kind, r), cat: 'pay',
             what: (fin ? 'تسویه شد ' : 'پرداخت جزئی ') + toFa(faDate(last.date) || last.date) + ' — ' + arToman(moneyNum(last.amount)) + ' تومان'
               + (pl.length > 1 || !fin ? ' · جمع ' + arToman(paidOf(r)) + (moneyNum(pick(r,AD.sAmount)) ? ' از ' + arToman(moneyNum(pick(r,AD.sAmount))) : '') : ''),
             tone: 'ok', by: last.by || ''});
      }else if(kind === 'statement' && isPaid(r) && payLastDate(r))
        add({date: payLastDate(r), kind: kind, id: id, title: docTitle(kind, r), cat: 'pay',
             what: 'پرداخت شد ' + toFa(faDate(payLastDate(r)) || '') + (moneyNum(pick(r,AD.sAmount)) ? ' — ' + arToman(moneyNum(pick(r,AD.sAmount))) + ' تومان' : ''),
             tone: 'ok', by: ''});
      /* وضعیت‌های جاری: فقط پروندهٔ باز */
      if(closed) return;
      const rvNow = effectiveReview(r);
      /* منتظر پرداخت: تأیید کارفرما گرفته و هنوز تسویه نشده (با پرداخت‌های جزئی و مانده) */
      if(kind === 'statement' && (rvNow === 'تایید شده' || /در حال پرداخت/.test(String(pick(r,AD.sPayStatus) || '')))){
        let dW = null; try{ dW = admStageDays(r); }catch(e){}
        const L2 = ADM_STAGE_LIM['تایید شده'] || [15, 30];
        const amt = moneyNum(pick(r,AD.sAmount)); let pd = 0; try{ pd = payLogSum(r) || moneyNum(pick(r,AD.sPaid)); }catch(e){}
        out.push({date:'', ago:-0.55, kind, id, title: docTitle(kind, r), cat:'wpay',
          what: (dW != null ? toFa(dW) + ' روز از تأیید کارفرما' : 'تأیید کارفرما') + ' — '
            + (amt ? (pd > 0 ? 'مانده ' + arToman(Math.max(0, amt - pd)) + ' از ' + arToman(amt) + ' تومان' : arToman(amt) + ' تومان پرداخت نشده') : 'هنوز پرداخت نشده'),
          tone: dW != null && dW > L2[1] ? 'bad' : (dW != null && dW > L2[0] ? 'warn' : 'info'), by:'', live:true, sortKey: -(dW || 0)});
      }
      if(/^رد/.test(rvNow)){
        let since = '';
        const lgR = stageLogOf(r);
        for(let q = lgR.length - 1; q >= 0; q--){
          if(lgR[q] && lgR[q].to === rvNow && lgR[q].date){ since = lgR[q].date; break; }
        }
        const dR = since ? daysSince(since) : null;
        out.push({date:'', ago:-0.6, kind: kind, id: id, title: docTitle(kind, r), cat:'rej',
          what: rvNow + (dR != null ? ' — ' + toFa(dR) + ' روز منتظر اصلاح' : ' — منتظر اصلاح'),
          tone:'bad', by:'', live:true, sortKey: -(dR || 0)});
      }
      if(rvNow === 'بررسی کارفرما'){
        const dE = rvEmployerDays(r);
        out.push({date:'', ago: -0.5, kind: kind, id: id, title: docTitle(kind, r), cat: 'emp',
          what: dE != null ? ('نزد کارفرما — ' + toFa(dE) + ' روز') : 'نزد کارفرما',
          tone: (dE != null && dE > EMP_HOT_DAYS) ? 'bad' : 'emp', by: '', live: true, sortKey: -(dE || 0)});
      }else if(rvNow === 'بررسی داخلی'){
        const dI = rvInternalDays(r);
        const revs = reviewersOf(r), dn = reviewersDoneOf(r);
        const pend = revs.filter(n2 => !dn.has(nameKey(n2)));
        out.push({date:'', ago: -0.5, kind: kind, id: id, title: docTitle(kind, r), cat: 'rv',
          what: rvNow + (pend.length ? ' — نزد ' + pend.join('، ') : '')
            + (dI != null ? ' — ' + toFa(dI) + ' روز' : ''),
          tone: ((dI != null && dI > RV_HOT_DAYS) || (rvInternalTotalDays(r) || 0) > RV_TOTAL_HOT_DAYS) ? 'bad' : 'info', by: '', live: true, sortKey: -(dI || 0)});
      }
      /* بن‌بست: وضعیتِ فعلی است، نه یک رویداد؛ همیشه در خبرها می‌ماند */
      const nt = String(admNotify(kind, r) || '');
      if(nt === 'Hold')
        out.push({date: '', ago: -1, kind: kind, id: id, title: docTitle(kind, r), cat: 'hold',
             what: 'به بن‌بست رسیده', tone: 'bad', by: pick(r, AD_OWNER[kind] || AD_OWNER.statement) || '',
             live: true});
    });
    ((commentCache && commentCache.rows) || []).forEach(c => {
      const m = String(pick(c,N.msg) || '');
      if(!/ابلاغ شد|واگذار شد/.test(m)) return;
      const t0 = pick(c,N.time) || pick(c,N.date);
      const dFa = pick(c,N.date) || (t0 ? stampFa(t0) : '');
      const hit = (adminAll || []).find(a => String(pick(a.row,AD.id)) === String(pick(c,N.itemId)));
      add({date: dFa, kind: hit ? hit.kind : '', id: pick(c,N.itemId),
           title: hit ? docTitle(hit.kind, hit.row) : (cmParts(c).itemTitle || ''),
           cat: /واگذار/.test(m) ? 'rv' : 'notify',
           what: m.replace(/\.$/, ''), tone: /برون/.test(m) ? 'ok' : 'info',
           by: pick(c,N.from) || ''});
    });
    /* فعالیت‌های اجرایی: انجام‌شده‌های اخیر، و موانع فعلی */
    (tasksAll || []).forEach(t => {
      if(t.__adm) return;                       // ردیف‌های ساخته از اسناد اداری
      const id = pick(t,T.id) || '';
      const ttl = pick(t,T.title) || 'فعالیت';
      const who = [pick(t,T.m1), pick(t,T.m2)].filter(Boolean).join('، ');
      let st = {cls:''}; try{ st = taskStatus(t); }catch(e){}
      if(st.cls === 'done'){
        const dRef = pick(t,['تاریخ تکمیل']) || pick(t,T.due) || pick(t,T.start);
        const dd = daysSince(dRef);
        if(dd != null && dd >= -3 && dd <= MG_WINDOW_DAYS)
          out.push({date: dRef, ago: Math.max(0, dd), kind:'task', id: id, title: ttl, cat:'task',
            what:'انجام شد' + (who ? ' — ' + who : ''), tone:'ok', by:''});
      }else{
        const sdN = String(pick(t,T.side) || '').trim();
        const blk = (sdN === 'فعالیت عمومی' || sdN === 'کار اداری') ? ''
                  : String(pick(t,T.blockers) || '').trim();
        /* مانعِ فعالیتی که مدت‌هاست رها شده (موعدش بیش از ۶۰ روز گذشته) خبر نیست؛ بحرانی فقط اگر موعد گذشته باشد */
        const dOv = daysSince(pick(t,T.due));
        if(blk && !(dOv != null && dOv > 60))
          out.push({date:'', ago:-0.4, kind:'task', id: id, title: ttl, cat:'blk',
            what:'مانع: ' + blk + (who ? ' — ' + who : '') + (dOv != null && dOv > 0 ? ' — موعد ' + toFa(dOv) + ' روز گذشته' : ''),
            tone: dOv != null && dOv > 0 ? 'bad' : 'warn', by:'', live:true, sortKey: -(dOv || 0)});
      }
    });
    out.sort((x, y) => (x.ago - y.ago) || ((x.sortKey || 0) - (y.sortKey || 0)));
    /* سقف برای هر دسته جدا. */
    const perCat = {};
    return out.filter(x => {
      const c = x.cat || 'rv';
      perCat[c] = (perCat[c] || 0) + 1;
      return perCat[c] <= 25;
    });
  }
  /* ترتیب بر اساس اهمیت برای مدیر:
       ۱) گیرها: بن‌بست، ردها، موانع
       ۲) پول: تسویه و پرداخت
       ۳) توپ بیرون: نزد کارفرما
       ۴) پیشرفت: تأییدها، ابلاغ‌ها
       ۵) جریان داخلی: در بررسی داخلی، فعالیت‌های انجام‌شده */
  const MGC_CATS = [
    {c:'hold',   t:'به بن‌بست رسیده',      tone:'bad', w:1},
    {c:'rej',    t:'رد شده‌ها',            tone:'bad', w:2},
    {c:'blk',    t:'موانع ثبت‌شده',        tone:'bad', w:3},
    {c:'wpay',   t:'منتظر پرداخت',         tone:'bad', w:4},
    {c:'pay',    t:'آخرین پرداخت‌ها',      tone:'ok',  w:4},
    {c:'emp',    t:'نزد کارفرما',          tone:'emp', w:5},
    {c:'ok',     t:'تأییدها',              tone:'ok',  w:6},
    {c:'notify', t:'ابلاغ‌ها',             tone:'info',w:7},
    {c:'rv',     t:'در بررسی داخلی',       tone:'info',w:8},
    {c:'task',   t:'فعالیت‌های انجام‌شده', tone:'ok',  w:9}
  ];
  const mgcOpen = {};
  function renderMgChanges(){
    const box = document.getElementById('mgChanges');
    if(!box) return;
    const row = x => '<div class="mgc-row ' + x.tone + '">'
      + '<span class="mgc-dot"></span>'
      + '<span class="mgc-body">'
      +   '<b>' + esc(x.title || '') + '</b>'
      +   '<span class="mgc-what">' + (x.raw ? x.what : esc(x.what)) + '</span>'
      + '</span>'
      + '<span class="mgc-meta">'
      +   '<u>' + (x.live ? 'اکنون' : (x.ago === 0 ? 'امروز' : (x.ago === 1 ? 'دیروز' : faDur(x.ago) + ' پیش'))) + '</u>'
      +   (x.by ? '<i>' + esc(x.by) + '</i>' : '')
      +   (x.id ? '<button type="button" class="mini mgc-go" data-mgc-kind="' + esc(x.kind)
              + '" data-mgc-id="' + esc(x.id) + '">رفتن به مورد</button>' : '')
      + '</span></div>';
    const draw = () => {
      const list = mgChangeList();
      const n = document.getElementById('mgChangesN');
      const hot = list.filter(x => x.cat === 'hold').length;
      if(n) n.textContent = list.length ? (toFa(list.length) + ' خبر' + (hot ? '، ' + toFa(hot) + ' بن‌بست' : '')) : '';
      if(!list.length){ box.innerHTML = '<div class="empty">در دو هفتهٔ اخیر خبر مهمی نیست.</div>'; return; }
      box.innerHTML = MGC_CATS.map(g => {
        const items = list.filter(x => (x.cat || 'rv') === g.c)
          .sort((a2, b2) => ((b2.tone === 'bad') - (a2.tone === 'bad'))
                         || ((a2.sortKey || 0) - (b2.sortKey || 0))
                         || (a2.ago - b2.ago));
        if(!items.length) return '';
        const hotN = items.filter(x => x.tone === 'bad').length;
        const op = !!mgcOpen[g.c];
        return '<div class="mgc-grp ' + g.tone + (op ? ' open' : '') + '" data-mgc-grp="' + g.c + '">'
          + '<button type="button" class="mgc-ghead" data-mgc-gopen="' + g.c + '">'
          +   '<i class="gd"></i><b>' + g.t + '</b>'
          +   '<span class="gn">' + toFa(items.length) + '</span>'
          +   (hotN && g.tone !== 'bad' ? '<span class="gn hot">' + toFa(hotN) + ' بحرانی</span>' : '')
          +   '<span class="grp-ar">' + (op ? '▴' : '▾') + '</span></button>'
          + '<div class="mgc-gbody">' + items.map(row).join('') + '</div>'
          + '</div>';
      }).join('');
    };
    draw();
    (async () => {
      try{ if(typeof deckPrime === 'function') await deckPrime(); }catch(e){}
      try{ if(typeof loadComments === 'function') await loadComments(false); }catch(e){}
      draw();
    })();
  }
  document.addEventListener('click', e => {
    const t = e.target.closest ? e.target.closest('[data-mgc-toggle]') : null;
    if(t){
      const p = t.closest('.tcal');
      const op = p.classList.toggle('open');
      const ar = t.querySelector('.tt-arrow'); if(ar) ar.textContent = op ? '▴' : '▾';
      return;
    }
    const g = e.target.closest ? e.target.closest('[data-mgc-gopen]') : null;
    if(g){
      const box = g.parentElement;
      const op = box.classList.toggle('open');
      mgcOpen[g.dataset.mgcGopen] = op;
      const ar = g.querySelector('.grp-ar'); if(ar) ar.textContent = op ? '▴' : '▾';
    }
  });
  document.addEventListener('click', async e => {
    const r = e.target.closest ? e.target.closest('[data-mgc-id]') : null;
    if(!r) return;
    const pm = document.getElementById('profileModal');
    if(pm) pm.hidden = true;
    try{ await gotoAdminItem(r.dataset.mgcKind, r.dataset.mgcId); }catch(err){}
  });

  /* نام‌های در انتظار بررسی، با عکس */
  function deckReviewHtml(kind, row){
    if(!row || (kind !== 'statement' && kind !== 'contract')) return '';
    const st = effectiveReview(row);
    if(!st) return '';
    /* بیرون از مرحلهٔ داخلی، فهرست مسئولین بررسی داخلی معنا ندارد */
    const internal = (st === 'بررسی داخلی' || st === 'رد داخلی');
    /* مرحله و دورها روی خط زمانی آمده‌اند؛ اینجا فقط تیک بررسی‌کنندگان می‌ماند */
    if(!internal) return '';
    const all = reviewersOf(row);
    const done = reviewersDoneOf(row);
    const rounds = reviewRoundsOf(row);
    if(!all.length) return '';
    return '<div class="dk-rv">'
      + '<span class="dk-rvcap">' + esc(st) + (rounds.length > 1 ? ' · دور ' + toFa(rounds.length) : '') + '</span>'
      + '<div class="dk-rvp">'
      +   all.map(n => {
            const ok = done.has(nameKey(n));
            const me = nameKey(activeUserName()) === nameKey(n);
            let can = me;
            try{ if(canAny('review.tickAny')) can = true; }catch(e){}
            return '<span class="dk-rvn' + (ok ? ' ok' : '') + (me ? ' me' : '') + '">'
              + avatarHtml(n, '', true) + '<span>' + esc(n) + '</span>'
              + (can
                  ? '<button type="button" class="dk-tick' + (ok ? ' on' : '') + '" '
                    + 'data-dk-rvtick="' + esc(n) + '" data-kind="' + esc(kind) + '" '
                    + 'data-id="' + esc(pick(row,AD.id) || '') + '" '
                    + 'title="' + (ok ? 'برداشتن تأیید' : 'تأیید بررسی') + ' ' + esc(n) + '">✓</button>'
                  : (ok ? '<i>✓</i>' : ''))
              + '</span>';
          }).join('')
      + '</div></div>';
  }
  /* موانع فعلی + کپسول‌های نوع مانع + ثبت متن مانع */
  function deckBlockHtml(x, kind, row, i){
    if(kind !== 'task' || !row) return '';
    if(isGenTask(row)){
      /* فعالیت عمومی مانع ندارد؛ شرح و وضعیت موعدش نشان داده می‌شود */
      const due = pick(row,T.due);
      const d = due ? daysSince(due) : null;
      const st = (typeof taskStatus === 'function') ? taskStatus(row).cls : '';
      /* موعد و «بحرانی» در سربرگ و روی نمودار هست؛ جعبهٔ جدا تکرار بود */
      if(!due || st === 'done' || true) return '';
      const tone = d > 0 ? 'bad' : (d >= -2 ? 'warn' : 'ok');
      const txt = d > 0 ? ('بحرانی — ' + toFa(d) + ' روز از موعد گذشته')
                : (d === 0 ? 'موعد امروز است' : ('تا موعد ' + toFa(-d) + ' روز'));
      return '<div class="dk-due ' + tone + '"><b>' + txt + '</b><span>موعد: '
        + esc(taskDate(due)) + '</span></div>';
    }
    /* همان بخش موانعِ لیست فعالیت: چند مانع، «رفع شد» و تاریخچه */
    return blockerSectionHtml(row);
  }

  /* یک خط اطلاعات: طرف قرارداد، تاریخ، و مبلغ اگر بود */
  function deckInfoHtml(x, kind, row){
    if(!row) return '';
    const bits = [];
    if(kind === 'task'){
      if(x && x.genAll && x.genAll.length > 1){
        const dn = x.genAll.filter(p => p.done).length;
        bits.push('<span class="dk-ppl">'
          + x.genAll.map(p => '<span class="dk-p1' + (p.done ? ' ok' : '') + '">'
              + avatarHtml(p.who, '', true) + '<span>' + esc(p.who) + '</span>'
              + (p.done ? '<i>✓</i>' : '') + '</span>').join('')
          + '</span>');
        bits.push('<span class="dk-i1">' + toFa(dn) + ' از ' + toFa(x.genAll.length) + ' انجام داده‌اند</span>');
      }else{
      const ppl = [pick(row,T.m1), pick(row,T.m2)].filter(Boolean);
      if(ppl.length) bits.push('<span class="dk-ppl">'
        + ppl.map(n => '<span class="dk-p1">' + avatarHtml(n, '', true)
            + '<span>' + esc(n) + '</span></span>').join('') + '</span>');
      }
      /* تاریخ ابلاغ روی نمودار هست؛ موقعیت فقط اگر در متن کارت نیامده */
      const pos = pick(row,T.pos); if(pos && !(x && String(x.text || '').indexOf(pos) !== -1)) bits.push('<span>' + esc(pos) + '</span>');
    }else{
      const party = admParty(kind, row);
      if(party) bits.push('<button type="button" class="dk-i1 link" data-hrprof="' + esc(party) + '">'
        + esc(party) + '</button>');
      const dt = (kind === 'minute') ? pick(row,AD.mMeet) : admSentDate(kind, row);
      if(dt) bits.push('<span>' + esc(faDate(dt)) + '</span>');
      const amt = (kind === 'statement') ? pick(row,AD.sAmount)
                : (kind === 'contract') ? pick(row,AD.cAmount) : '';
      if(amt && moneyNum(amt) > 0) bits.push('<span class="dk-amt">' + moneyFa(amt) + '<u>ریال</u></span>');
      if(kind === 'statement'){
        const pv = String(pick(row,AD.sPayStatus) || '');
        if(pv) bits.push('<span class="' + (isPaid(row) ? 'dk-ok' : 'dk-bad') + '">' + esc(pv) + '</span>');
      }
    }
    return bits.length ? '<div class="dk-info">' + bits.join('<i class="dot"></i>') + '</div>' : '';
  }

  const dkMoreBtn = t => '<button type="button" class="dk-xbtn" data-dk-x="1"><span>' + t + '</span>'
    + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10l5 5 5-5"/></svg></button>';
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-dk-x]');
    if(!b) return;
    const c = b.closest('.dk-card');
    if(c) c.classList.toggle('dk-x');
  });
  /* پوستهٔ کارت فعالیت، هم‌شکل کارت دفتر فنی: سربرگ با عکس مسئول و نشان
     بحرانی، خط مشخصات، نوار نظر/تلنگر/اشتراک و خط زمانی؛ موانع و بررسی
     و درصد در «جزئیات» */
  /* کارت سند طراحی در «کارت‌های فعالیت»: عنوان و دلیل بحرانی، مشخصات کوتاه، بعد همان
     پنل کارت دفتر فنی (کجاست و چند روز، ثبت مرحلهٔ جدید، گردش پشت «جزئیات»، ویرایش‌ها و فایل‌ها) */
  function dkDesignShellHtml(x, row, i){
    const id = pick(row,AD.id) || (x.goto && x.goto.id) || '';
    const title = pick(row,AD.dTitle) || x.title || 'سند طراحی';
    const hn = dsHolderNow(row);
    const owner = (hn && hn.side === 'in' && hn.at) || String(pick(row, AD_OWNER.design) || '').trim() || x.who || '';
    const emp = x.side === 'employer' || x.who === 'کارفرما';
    const why = hn && hn.days != null ? toFa(hn.days) + ' روز نزد ' + hn.txt : (x.text || '');
    const crit = x.done ? ''
      : x.level === 'hot' ? '<span class="adm-crit' + (emp ? ' emp' : '') + '"><i>' + (emp ? 'بحرانی کارفرما' : 'بحرانی') + '</i>' + esc(why) + '</span>'
      : x.level === 'warm' ? '<span class="adm-crit warn"><i>نزدیک موعد</i>' + esc(why) + '</span>' : '';
    const ed = (function(){ try{ return canEditAdm('design', row); }catch(e){ return false; } })();
    const fk = pick(row,AD.dFloor), party = pick(row,AD.dParty);
    const bits = ['<span class="mi-k">سند طراحی' + (pick(row,AD.dType) ? ' <b>' + esc(pick(row,AD.dType)) + '</b>' : '') + '</span>'];
    /* هر خط برچسب خودش را دارد */
    if(fk) bits.push('<span class="mi-st mi-fl"><button type="button" class="dz-lk" data-flr="' + esc(fk) + '">' + esc(fk === 'ALL' ? 'کل ساختمان' : (floorLabel(fk) || fk)) + '</button></span>');
    if(pick(row,AD.dZone)) bits.push('<span class="mi-st mi-z">' + esc(pick(row,AD.dZone)) + '</span>');
    if(party) bits.push('<span class="mi-p mi-ds"><button type="button" class="dz-lk" data-hrprof="' + esc(party) + '">' + esc(party) + '</button></span>');
    let body = ''; try{ body = designDocHtml(row, ed, id); }catch(e){ body = ''; }
    return '<div class="dk-adm adm-host"><div class="rv adm-k adm-gen dk-dsk" data-id="' + esc(id) + '">'
      + '<div class="adm-head">' + (owner ? avatarHtml(owner, 'rail') : '')
      +   '<div class="adm-titlewrap"><h4 class="adm-title">' + esc(title) + '</h4>' + crit + '</div></div>'
      + commentBarHtml('design', id, title, {owner: owner})
      + '<div class="adm-body"><div class="adm-meta dk-dsm">' + bits.join('<i></i>') + '</div>'
      + '<div class="dk-dsb">' + body + '</div></div>'
      + '</div></div>'
      + dkCmPeek(x, i);
  }
  function dkTaskShellHtml(x, row, i){
    const id = pick(row,T.id) || (x.goto && x.goto.id) || '';
    const title = pick(row,T.title) || x.title || 'فعالیت';
    const owners = [pick(row,T.m1), pick(row,T.m2)].filter(Boolean);
    const owner = owners[0] || x.who || '';
    const st = taskStatus(row);
    const emp = x.side === 'employer' || x.who === 'کارفرما';
    /* دلیل بحرانی، مثل کارت دفتر فنی: فاصله تا موعد یا گذشته از آن */
    const due0 = taskDue(row), dd = due0 ? daysSince(due0) : null;
    const why = dd != null && st.cls !== 'done'
      ? (dd > 0 ? toFa(dd) + ' روز از موعد گذشته' : dd === 0 ? 'موعد امروز' : toFa(-dd) + ' روز تا موعد') : (x.text || '');
    const crit = x.done ? ''
      : x.level === 'hot' ? '<span class="adm-crit' + (emp ? ' emp' : '') + '"><i>' + (emp ? 'بحرانی کارفرما' : 'بحرانی') + '</i>' + esc(why) + '</span>'
      : x.level === 'warm' ? '<span class="adm-crit warn"><i>نزدیک موعد</i>' + esc(why) + '</span>' : '';
    let grp = ''; try{ grp = taskGroupOf(row) || ''; }catch(e){}
    const bits = ['<span class="mi-k">فعالیت' + (grp ? ' <b>' + esc(grp) + '</b>' : '') + '</span>'];
    const pos = pick(row,T.pos); if(pos) bits.push('<span class="mi-p">' + esc(pos) + '</span>');
    if(x.genAll && x.genAll.length > 1){ /* گیرنده‌ها و انجام‌داده‌ها روی نمودار نشان داده می‌شوند */ }
    else if(owners.length > 1) bits.push('<span class="mi-p">' + owners.map(esc).join('، ') + '</span>');
    const due = taskDue(row); if(due) bits.push('<span class="mi-t">موعد ' + esc(taskDate(due)) + '</span>');
    /* بند صورتجلسه: نام جلسه، شمارهٔ بند، مسئول انجام و پیگیر */
    let mnFull = '';
    if(row.__admKind === 'minute' && row.__admRow){ try{ const mr = row.__admRow, sj = String(pick(mr,AD.mSubject) || '').trim(), ix = pick(mr,AD.mIdx), mt = pick(mr,AD.mMeet), fo = pick(mr,AD.mFollow);
      bits.length = 0; bits.push('<span class="mi-k" data-l="صورتجلسه"><b>' + esc(sj || '—') + '</b></span>');
      if(ix || mt) bits.push('<span class="mi-t" data-l="بند">' + [ix ? 'بند ' + toFa(ix) : '', mt ? 'جلسهٔ ' + toFa(faDate(mt) || mt) : ''].filter(Boolean).map(esc).join(' · ') + '</span>');
      if(owner) bits.push('<span class="mi-p" data-l="مسئول انجام">' + esc(owner) + '</span>');
      if(fo) bits.push('<span class="mi-p" data-l="مسئول پیگیری">' + esc(fo) + '</span>');
      if(due) bits.push('<span class="mi-t" data-l="موعد اقدام">' + esc(taskDate(due)) + '</span>');
      const tx = String(pick(mr,AD.mText) || '').trim(); if(tx && tx !== String(title || '').trim()) mnFull = tx; }catch(e){} }
    let tl = ''; try{ row.__gen = (x.genAll && x.genAll.length > 1) ? x.genAll : null; tl = taskTlBlockHtml(row); }catch(e){ tl = ''; } try{ delete row.__gen; }catch(e){}
    /* موانع همیشه پیدا؛ فقط بررسی و فهرست افراد پشت «جزئیات» */
    const blk = deckBlockHtml(x, 'task', row, i);
    const more = deckReviewHtml('task', row) + (x.genAll && x.genAll.length > 1 ? deckInfoHtml(x, 'task', row) : '');
    const nb = 0;
    return '<div class="dk-adm adm-host"><div class="rv adm-k adm-task" data-id="' + esc(id) + '">'
      + '<div class="adm-head">' + (owner ? avatarHtml(owner, 'rail') : '')
      +   '<div class="adm-titlewrap"><h4 class="adm-title">' + esc(title) + '</h4>' + crit + '</div></div>'
      + commentBarHtml('task', id, title, {owner: owner, shareBody: ['فعالیت', owner ? 'مسئول: ' + owner : '', 'وضعیت: ' + st.label, due ? 'موعد: ' + taskDate(due) : ''].filter(Boolean).join('\n')})
      + '<div class="adm-body"><div class="adm-meta">' + bits.join('<i></i>') + '</div>' + tl + '</div>'
      + '</div></div>'
      + (mnFull ? '<p class="dk-text">' + esc(mnFull) + '</p>' : '')
      + dkCmPeek(x, i)
      + blk
      + (more ? dkMoreBtn('جزئیات' + (nb ? ' · ' + toFa(nb) + ' مانع' : '')) + '<div class="dk-xbody">' + more + '</div>' : '');
  }
  /* آخرین نظرها کامل، مثل قبل: دو نظر آخر با متن کامل و پسند؛ «دیدن همه» بقیه را باز می‌کند */
  function dkCmPeek(x, i){
    const h = deckCommentsHtml(x, i);
    return /dk-cmlist empty/.test(h) ? '' : h;
  }
  /* شل عمومی برای بقیهٔ موردها (نقص گزارش، صورتجلسه، طراحی و…) تا هم‌شکل بقیه باشند */
  function dkGenShellHtml(x, row, kind, i){
    const m = DECK_META[x.cat] || {t:'مورد'};
    const emp = x.side === 'employer' || x.who === 'کارفرما';
    const crit = x.done ? ''
      : x.level === 'hot' ? '<span class="adm-crit' + (emp ? ' emp' : '') + '"><i>' + (emp ? 'بحرانی کارفرما' : 'بحرانی') + '</i></span>'
      : x.level === 'warm' ? '<span class="adm-crit warn"><i>نزدیک موعد</i></span>' : '';
    let bits = ['<span class="mi-k">' + esc(m.t) + (kind && KIND_LABEL[kind] ? ' <b>' + esc(KIND_LABEL[kind]) + '</b>' : '') + '</span>'];
    deckWhosOf(x).slice(0, 3).forEach(n => bits.push('<span class="mi-p">' + esc(n) + '</span>'));
    if(x.role) bits.push('<span class="mi-t">' + esc(x.role) + '</span>');
    /* بند صورتجلسه: جلسه، مسئول انجام، پیگیر و موعد؛ متن کامل بند اگر در عنوان کوتاه شده */
    let mnFull = '';
    if(kind === 'minute'){ try{ const mr = (row && (row.__admRow || row)) || {};
      const sj = String(pick(mr,AD.mSubject) || '').trim(), ix = pick(mr,AD.mIdx), mt = pick(mr,AD.mMeet), ow = pick(mr,AD.mOwner), fo = pick(mr,AD.mFollow), du = pick(mr,AD.mDate);
      if(sj || ow){ bits = ['<span class="mi-k" data-l="صورتجلسه"><b>' + esc(sj || '—') + '</b></span>'];
        if(ix || mt) bits.push('<span class="mi-t" data-l="بند">' + [ix ? 'بند ' + toFa(ix) : '', mt ? 'جلسهٔ ' + toFa(faDate(mt) || mt) : ''].filter(Boolean).map(esc).join(' · ') + '</span>');
        if(ow) bits.push('<span class="mi-p" data-l="مسئول انجام">' + esc(ow) + '</span>');
        if(fo) bits.push('<span class="mi-p" data-l="مسئول پیگیری">' + esc(fo) + '</span>');
        if(du) bits.push('<span class="mi-t" data-l="موعد اقدام">' + esc(toFa(faDate(du) || du)) + '</span>'); }
      const tx = String(pick(mr,AD.mText) || '').trim(); if(tx && tx !== String(x.title || '').trim()) mnFull = tx; }catch(e){} }
    const owner = deckWhosOf(x)[0] || '';
    const tl = deckTimesHtml(x, kind, row);
    const more = deckInfoHtml(x, kind, row) + deckBlockHtml(x, kind, row, i) + deckReviewHtml(kind, row);
    return '<div class="dk-adm adm-host"><div class="rv adm-k adm-gen">'
      + '<div class="adm-head">' + (owner ? avatarHtml(owner, 'rail') : '')
      +   '<div class="adm-titlewrap"><h4 class="adm-title">' + esc(x.title || 'مورد باز') + '</h4>' + crit + '</div></div>'
      + (x.goto && x.goto.id ? commentBarHtml(kind || 'task', x.goto.id, x.title || '', {owner: owner}) : '')
      + '<div class="adm-body"><div class="adm-meta">' + bits.join('<i></i>') + '</div>' + tl + '</div>'
      + '</div></div>'
      + dkCmPeek(x, i)
      + (mnFull ? '<p class="dk-text">' + esc(mnFull) + '</p>' : x.text ? '<p class="dk-text">' + esc(x.text) + '</p>' : '')
      + (more ? dkMoreBtn('جزئیات') + '<div class="dk-xbody">' + more + '</div>' : '');
  }
  function deckCardHtml(x, i, n){
    
    const lvl = x.level === 'hot' ? 'hot' : (x.level === 'warm' ? 'warm' : 'calm');
    const kind = deckKindOf(x);
    const row = deckRowOf(x, kind);
    const kindLabel = kind ? (KIND_LABEL[kind] || (kind === 'task' ? 'فعالیت' : '')) : '';
    const dkSameCard = !!(row && ['statement', 'contract', 'letter'].indexOf(kind) !== -1 && typeof admCard === 'function');
    /* فعالیت اجرایی هم همان پوستهٔ کارت دفتر فنی را می‌گیرد تا دو نوع کارت یکدست باشند */
    /* سند طراحی (چه از دفتر فنی، چه ردیفِ فعالیتِ ساخته‌شده از آن): کارت مخصوص خودش */
    const dsRow = row ? (kind === 'design' ? row : (row.__admKind === 'design' && row.__admRow ? row.__admRow : null)) : null;
    const dkTask = !!(row && kind === 'task' && !dkSameCard && !dsRow);
    /* هر کارت هالهٔ (Glow) رنگ دسته‌اش را دارد؛ تمام‌شده‌ها سبز با نوار «تمام شد» و تاریخ تکمیل */
    let gc = '#2f6f8f'; try{ gc = x.done ? '#2f8a5a' : dh4Hue(DECK_KIND_GRP[kind] || x.grp || x.cat || ''); }catch(e){}
    const finB = x.done ? '<div class="dk-finb"><i aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i>'
        + '<span><b>' + (/تأیید شده/.test(String(x.text || '')) ? 'تمام و تأیید شد' : 'تمام شد') + '</b><small>' + esc([kindLabel, x.__when ? 'تکمیل ' + toFa(x.__when) : ''].filter(Boolean).join(' · ')) + '</small></span></div>' : '';
    return '<article class="dk-card ' + lvl + (dkSameCard ? ' dk-same' : '') + (dsRow ? ' dk-ds' : '') + (x.done ? ' fin' : '') + '" data-dk="' + i + '" style="--gc:' + gc + '">'
      + finB
      /* بدون ردیف کپسول بالا: دسته در نوار بالای پنجره هست و سطح روی نشان
         بحرانی سربرگ؛ رفتن به سند یک آیکن کوچک گوشهٔ کارت است */
      + ((x.goto && x.goto.id) ? '<button type="button" class="dk-go3" data-dk-go="' + i + '" title="رفتن به سند" aria-label="رفتن به سند">'
            + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5"/></svg></button>' : '')
      /* صورت وضعیت، قرارداد و نامه: دقیقاً همان کارت دفتر فنی (با نظرات،
         تلنگر و اشتراک)، نه نسخهٔ خلاصهٔ جدا */
      + (dkSameCard ? '<div class="dk-adm adm-host">' + admCard(kind, row) + '</div>'
          + dkCmPeek(x, i) : '')
      + (dkTask ? dkTaskShellHtml(x, row, i) : '')
      + (dsRow ? (function(){ try{ return dkDesignShellHtml(x, dsRow, i); }catch(e){ return dkGenShellHtml(x, row, kind, i); } })() : '')
      + ((dkSameCard || dkTask || dsRow) ? '' : dkGenShellHtml(x, row, kind, i))
      + '<div class="dk-bottom">'
      +   deckActionsHtml(x, i)
      /* موردهایی مثل «نقص گزارش» شناسهٔ سند ندارند؛ برای همین نوار
         نظر نداشتند و تلنگر هم در دسترس نبود. */
      +   ((!(x.goto && x.goto.id) && x.who)
          ? '<div class="dk-cm">'
            + '<textarea class="dk-cmin" rows="1" placeholder="متن تلنگر…" data-dk-i="' + i + '"></textarea>'
            + '<button type="button" class="dk-send" data-dk-nudge="' + i + '">تلنگر</button>'
            + '</div>' : '')
      +   (false
          ? '<div class="dk-cm">'
            + '<textarea class="dk-cmin" rows="1" placeholder="نظر یا یادداشت…" data-dk-i="' + i + '"></textarea>'
            + '<button type="button" class="dk-ic" data-dk-tag="' + i + '" title="تگ کردن افراد" aria-label="تگ">@</button>'
            + (x.who ? '<button type="button" class="dk-ic" data-dk-nudge="' + i + '" '
                + 'title="تلنگر به ' + esc(x.who) + '" aria-label="تلنگر">' + UI_I.bell + '</button>' : '')
            + '<button type="button" class="dk-send" data-dk-cm="' + i + '" aria-label="ثبت">ثبت</button>'
            + '</div>'
            + '<div class="dk-tagbar" data-dk-tb="' + i + '" hidden></div>' : '')

      + '</div>'
      + '</article>';
  }

