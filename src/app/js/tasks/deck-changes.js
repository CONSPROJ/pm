  /* ====== زمان‌ها به‌شکل دایره ======
     هر مدت یک حلقه است: عدد وسط، برچسب زیرش، و پرشدگیِ حلقه نسبت
     به سقفِ همان مفهوم (۳۰ روز). متن کمتر، فهم سریع‌تر. */
  

  /* ====== آخرین تغییرات برای مدیر ======
     از چند منبعِ ثبت‌شده جمع می‌شود:
       • تاریخچهٔ مراحل رسیدگی (بررسی داخلی، کارفرما، تأیید، رد …)
       • واگذاری‌های بررسی داخلی (دورها)
       • تسویه (تاریخ پرداخت)
       • یادداشت‌های خودکار «ابلاغ شد»
     و از تازه به قدیم مرتب می‌شود. */
  const MG_WINDOW_DAYS = () => pmRule('mgDays', 14);
  function mgChangeList(){
    const out = [];
    const docTitle = (kind, r) => (KIND_LABEL[kind] || '') + ' '
      + toFa(pick(r,AD.sNo) || pick(r,AD.cNo) || pick(r,AD.lNo) || pick(r,AD.mIdx) || '')
      + (admParty(kind, r) ? ' — ' + admParty(kind, r) : '');
    const add = (o) => {
      const d = daysSince(o.date);
      if(d == null || d < 0 || d > MG_WINDOW_DAYS()) return;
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
               what: e.due ? 'موعد «' + dueStT(kind, e.st) + '» ' + (taskDate(e.due) || toFa(e.due)) + ' تعیین شد' + (e.note ? ' — ' + e.note : '') : 'موعد «' + e.st + '» برداشته شد',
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
        const L2 = DUE_LIM.a['تایید شده'] || [15, 30];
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
          tone: (dE != null && dE > DUE_LIM.emp) ? 'bad' : 'emp', by: '', live: true, sortKey: -(dE || 0)});
      }else if(rvNow === 'بررسی داخلی'){
        const dI = rvInternalDays(r);
        const revs = reviewersOf(r), dn = reviewersDoneOf(r);
        const pend = revs.filter(n2 => !dn.has(nameKey(n2)));
        out.push({date:'', ago: -0.5, kind: kind, id: id, title: docTitle(kind, r), cat: 'rv',
          what: rvNow + (pend.length ? ' — نزد ' + pend.join('، ') : '')
            + (dI != null ? ' — ' + toFa(dI) + ' روز' : ''),
          tone: ((dI != null && dI > DUE_LIM.rv) || (rvInternalTotalDays(r) || 0) > DUE_LIM.rvTotal) ? 'bad' : 'info', by: '', live: true, sortKey: -(dI || 0)});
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
        if(dd != null && dd >= -3 && dd <= MG_WINDOW_DAYS())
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

