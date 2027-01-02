  /* ====== فهرست‌های بلند اسناد — ساخت تدریجی ======
     با هزاران سند، عوض کردن دسته ده‌ها هزار عنصر می‌ساخت (ساخت HTML + محاسبهٔ سبک ~۲ ثانیه روی دسکتاپ). حالا در هر بار نقاشی یک دسته
     حدود ۱۲۰ سطر اول ساخته می‌شود (هر فهرست سهم خودش، دست‌کم ۶ سطر)؛ بقیه پشت دکمهٔ «نمایش …» می‌مانند و با نزدیک شدن اسکرول یا زدن دکمه
     ساخته می‌شوند. داده‌ها (جست‌وجو، فیلتر، خروجی، شمارها) از ردیف‌ها خوانده می‌شود نه از صفحه، پس دست نمی‌خورند. */
  const ADM_LZ = new Map(); let admLzBudget = 1e9, admLzSeq = 0; const ADM_LZ_STEP = 60;
  /* تعداد سطرهایی که کاربر با اسکرول باز کرده می‌ماند؛ وگرنه با هر تغییر، فهرست کوتاه می‌شد و صفحه بالا می‌پرید */
  const ADM_LZ_SEEN = new Map(); let admLzAt = '', admLzNo = 0;
  window.__admLzReset = (n, at) => { admLzBudget = n; admLzAt = at || ''; admLzNo = 0; };
  window.__admLzClear = () => ADM_LZ.clear();
  function admFastList(items, fastOf){
    const n = items.length, seen = admLzAt + '|' + (admLzNo++); let take = Math.min(n, Math.max(4, admLzBudget)); admLzBudget -= take;
    take = Math.min(n, Math.max(take, Math.min(600, ADM_LZ_SEEN.get(seen) || 0))); if(n - take <= 4) take = n;
    let h = items.slice(0, take).map(fastOf).join('');
    if(take < n){ const key = 'lz' + (++admLzSeq); ADM_LZ.set(key, {rest: items.slice(take), fn: fastOf, seen, n: take});
      h += '<button type="button" class="dql-more" data-lzk="' + key + '"><b>نمایش ' + toFa(Math.min(ADM_LZ_STEP, n - take)) + ' مورد بعد · ' + toFa(n - take) + ' مانده</b><small data-lzall="1">همه</small></button>'; }
    return '<div class="dql-l">' + h + '</div>';
  }
  window.admFastList = admFastList;
  function admLzMore(btn, all){
    const e = btn && ADM_LZ.get(btn.dataset.lzk); if(!e){ if(btn) btn.remove(); return; }
    const chunk = e.rest.splice(0, all ? e.rest.length : ADM_LZ_STEP);
    uiBefore(btn, chunk.map(e.fn).join('')); e.n += chunk.length; ADM_LZ_SEEN.set(e.seen, e.n);
    if(e.rest.length) btn.querySelector('b').textContent = 'نمایش ' + toFa(Math.min(ADM_LZ_STEP, e.rest.length)) + ' مورد بعد · ' + toFa(e.rest.length) + ' مانده';
    else { ADM_LZ.delete(btn.dataset.lzk); try{ admLzIO && admLzIO.unobserve(btn); }catch(er){} uiDrop(btn); }
    try{ markAlertCards('#adminView'); }catch(er){}
  }
  const admLzIO = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting && e.target.isConnected) admLzMore(e.target); }), {rootMargin: '800px 0px'}) : null;
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.dql-more'); if(!b) return; e.preventDefault(); e.stopPropagation(); admLzMore(b, !!e.target.closest('[data-lzall]')); }, true);
  { let t = 0; const av = document.getElementById('adminView');
    if(av && admLzIO) new MutationObserver(() => { if(t) return; t = requestAnimationFrame(() => { t = 0; av.querySelectorAll('.dql-more:not([data-io])').forEach(b => { b.dataset.io = '1'; admLzIO.observe(b); }); }); }).observe(av, {childList: true, subtree: true}); }
  /* پرش به سند یا برگشت به سر جای قبلی: سطرهای ساخته‌نشده اول ساخته می‌شوند */
  window.admLzAll = root => { (root || document).querySelectorAll('.dql-more').forEach(b => admLzMore(b, true)); };
  function admLiveOne(kind, id){
    ckdSync(kind, id);
    const row = admRowById(id, kind); if(!row) return;
    const sel = CSS.escape(id);
    const frag = html => { const t = document.createElement('div'); t.innerHTML = html; return t; };
    document.querySelectorAll('.dql[data-afr="' + sel + '"]').forEach(b => {
      if(b.dataset.afrkind && b.dataset.afrkind !== kind) return;   /* نامهٔ ۱۲ جای صورت وضعیت ۱۲ ننشیند */
      const fr = frag(admFastRow(kind, row)), nb = fr.querySelector('.dql'); { const nv = fr.querySelector('.dqv'), ov = b.parentNode.querySelector('.dqv[data-dqlp="' + CSS.escape(kind + '¦' + id) + '"]'); if(ov && nv) uiSwap(ov, nv.outerHTML) || ov.replaceWith(nv); else if(ov) ov.remove(); else if(nv && b.nextElementSibling) b.nextElementSibling.after(nv); } { const bd = b.nextElementSibling; if(bd && bd.classList.contains('open') && bd.dataset.afrbody === id) admBodyFill(bd, kind); } if(!nb || uiSwap(b, nb.outerHTML, ADM_PNT)) return;
      if(b.classList.contains('open')) nb.classList.add('open');
      b.replaceWith(nb);
    });
    if(kind !== 'minute') document.querySelectorAll('#adminView .rv.adm-k.adm-' + kind + '[data-id="' + sel + '"]').forEach(c => {
      if(c.closest('.dk-adm')) return;
      const nc = frag(admCard(kind, row, true)).querySelector('.rv.adm-k'); if(!nc || uiSwap(c, nc.outerHTML, ADM_PNT)) return;
      if(c.classList.contains('open')){ nc.classList.add('open'); const ax = nc.querySelector('.adm-exp .ax'); if(ax) ax.textContent = '▴'; }
      c.querySelectorAll('details[open]').forEach(d => { const cls = d.className && d.className.split(' ')[0]; const nd = cls && nc.querySelector('details.' + CSS.escape(cls)); if(nd) nd.open = true; });
      c.replaceWith(nc);
    });
    if(kind === 'design') document.querySelectorAll('.dz3[data-dsid="' + sel + '"]').forEach(d => {
      if(d.closest('#adminView .rv.adm-k')) return;
      const nd = frag(designDocHtml(row, d.dataset.dsed === '1', id)).firstElementChild; if(!nd) return;
      d.replaceWith(nd);
    });
  }
  async function sendAction(obj){
    let admBefore = null;
    try{
      if(obj && obj.action === 'update' && (obj.target === 'statement' || obj.target === 'contract') && obj.values)
        admBefore = Object.assign({}, admRowById(obj.id, obj.target) || {});
    }catch(e){}
    /* پرش از روی مرحله‌های اجباری گردش، از هر مسیری (فرم، کارت، منوی سریع، پنجرهٔ گردش) */
    if(admBefore && obj.values && obj.values['وضعیت رسیدگی'] != null && window.rvJumpOk){
      let cur0 = String(pick(admBefore,AD.review) || ''); try{ cur0 = String(effectiveReview(admBefore) || cur0); }catch(e){}
      const nv0 = String(obj.values['وضعیت رسیدگی'] || '');
      if(nv0 !== cur0 && !window.rvJumpOk(cur0, nv0)){
        const sk = window.rvSkipped(cur0, nv0);
        lastServerError = 'رفتن از «' + (cur0 || 'در حال تنظیم') + '» مستقیم به «' + nv0 + '» مرحلهٔ ' + sk.map(x => '«' + x + '»').join(' و ')
          + ' را جا می‌اندازد. مرحله‌ها را به‌ترتیب جلو ببرید؛ پرش از مرحله فقط با اجازهٔ «ویرایش مسیر گردش اسناد» (مسئول دفتر فنی) ممکن است.';
        return false;
      }
    }
    /* تغییر مرحله از مسیری که خودش تاریخ و تاریخچه را نزده (مثلاً فرم «ویرایش»): همین‌جا مهر می‌خورد —
       تاریخ ورود به مرحله، بستن مرحلهٔ باز قبلی، مدت‌ها و یک سطر تاریخچه — تا نمودار گردش درست بماند */
    if(admBefore && obj.values && obj.values['وضعیت رسیدگی'] != null){
      const v = obj.values, nv1 = String(v['وضعیت رسیدگی'] || ''), pv1 = String(pick(admBefore,AD.review) || '');
      const lg0 = stageLogOf(admBefore).length;
      const stamped = Object.keys(RV_DATE_FIELD).some(k => v[RV_DATE_FIELD[k]] !== undefined && k !== RV_PAID)
        || (Array.isArray(v['rvStageLog']) && v['rvStageLog'].slice(lg0).some(e => e && e.to === nv1));
      if(nv1 && nv1 !== pv1 && !stamped){
        try{
          const add = Object.assign({}, reviewStamp(obj.target, admBefore, nv1, ''), stageSideValues(obj.target, admBefore, nv1));
          /* پرداخت را پنجرهٔ «ثبت پرداخت» می‌پرسد؛ این‌جا دست نمی‌خورد */
          if(nv1 === RV_PAID){ delete add['وضعیت پرداخت']; delete add['تاریخ پرداخت']; delete add['مبلغ پرداختی']; }
          const v2 = Object.assign({}, v);
          Object.keys(add).forEach(k => {
            if(k === 'rvStageLog'){
              const entry = add.rvStageLog[add.rvStageLog.length - 1];
              v2.rvStageLog = (Array.isArray(v.rvStageLog) ? v.rvStageLog : stageLogOf(admBefore)).concat([entry]).slice(-80);
            }else if(v2[k] === undefined) v2[k] = add[k];
            else if((k === 'نوع ابلاغ' || k === 'وضعیت ابلاغ') && String(v2[k] || '') === String(exact(admBefore, k) || '')) v2[k] = add[k];
          });
          obj = Object.assign({}, obj, {values: v2});
        }catch(e){}
      }
    }
    /* رفتن به «پرداخت شده» از هر مسیری: اول مبلغ و تاریخ این پرداخت
       پرسیده می‌شود؛ اگر کامل نباشد «پرداخت جزئی» ثبت می‌شود */
    let pay = null;
    if(admBefore && obj.target === 'statement' && !obj.__pay){
      const v = obj.values;
      const toPaid = v['وضعیت رسیدگی'] === RV_PAID || v['وضعیت پرداخت'] === RV_PAID;
      const wasPaid = exact(admBefore,'وضعیت پرداخت') === RV_PAID || String(pick(admBefore,AD.review) || '') === RV_PAID;
      /* تسویه از ویرایشگر پرداخت‌ها — فهرست، جمع و تاریخ همان‌جا تعیین شده؛ پنجرهٔ «ثبت پرداخت» دوباره نمی‌پرسد (وگرنه قسط تکراری) */
      const fromEditor = v['وضعیت پرداخت'] === RV_PAID && Array.isArray(v['rvStageLog']) && v['مبلغ پرداختی'] != null && v['تاریخ پرداخت'] != null;
      if(toPaid && !wasPaid && !fromEditor){
        const ans = await pyAsk(obj.id, admBefore, v['تاریخ پرداخت'] || '');
        if(!ans){ lastServerError = PY_CANCEL; return false; }
        pay = ans;
        obj = Object.assign({}, obj, {values: pyApply(admBefore, v, ans), __pay: ans});
      }
    }
    /* رد و ارسال دوباره از هر مسیری: پیش از ثبت، پنجرهٔ رد (علت، تاریخ، اصلاح‌کننده، مهلت) یا ارسال دوباره (تاریخ، اصلاحات) */
    let rjDo = null;
    if(admBefore && !obj.__rj && obj.values && obj.values['وضعیت رسیدگی'] != null && window.rjAsk){
      const v = obj.values, nv = String(v['وضعیت رسیدگی'] || ''), pv = String(pick(admBefore,AD.review) || '');
      let ev = pv; try{ ev = String(effectiveReview(admBefore) || pv); }catch(e){}
      if(RJ_SIDE[nv] && nv !== pv){
        const ans = await rjAsk(obj.target, admBefore, nv, obj.__rjHint || '');
        if(!ans){ lastServerError = RJ_CANCEL; return false; }
        rjDo = {t: 'rj', nv, ans};
        obj = Object.assign({}, obj, {values: rjApply(obj.target, admBefore, v, nv, ans), __rj: ans});
      }else if(RJ_SIDE[pv] && RJ_SIDE[ev] && nv === RJ_BACK[pv] && !obj.__rjSkip){
        const R = rjOpenOf(admBefore);
        const ans = await rsAsk(obj.target, admBefore, R);
        if(!ans){ lastServerError = RS_CANCEL; return false; }
        rjDo = {t: 'rs', nv, ans, R};
        obj = Object.assign({}, obj, {values: rsApply(obj.target, admBefore, v, nv, ans), __rj: ans});
      }
    }
    /* صورتجلسه: مسئول پیگیری تازه اعلان می‌گیرد */
    let mnFol = null;
    if(obj && obj.action === 'update' && obj.target === 'minute' && obj.values && obj.values['مسئول پیگیری'] != null){
      try{
        const b0 = admRowById(obj.id, obj.target);
        const nf = String(obj.values['مسئول پیگیری'] || '').trim();
        if(nf && (!b0 || nameKey(pick(b0,AD.mFollow) || '') !== nameKey(nf)))
          mnFol = {f: nf, subject: obj.values['موضوع صورتجلسه'] || (b0 && pick(b0,AD.mSubject)), text: obj.values['شرح بند'] || (b0 && pick(b0,AD.mText)),
                   owner: obj.values['مسئول'] || (b0 && pick(b0,AD.mOwner)), due: obj.values['تاریخ اقدام'] || (b0 && pick(b0,AD.mDate))};
      }catch(e){}
    }
    /* «مسئول» عوض شد: مسئول تازه اعلان می‌گیرد */
    let ownNew = null;
    if(obj && obj.action === 'update' && obj.values && ['statement','contract','letter','design','minute'].indexOf(obj.target) !== -1 && obj.values['مسئول'] != null){
      try{
        const b0 = admRowById(obj.id, obj.target);
        const no = String(obj.values['مسئول'] || '').trim();
        if(no && b0 && nameKey(pick(b0, AD_OWNER[obj.target] || ['مسئول']) || '') !== nameKey(no)) ownNew = {o: no, row: b0};
      }catch(e){}
    }
    /* سند طراحی: تغییر وضعیت یا ویرایش از هر مسیری در تاریخچهٔ ویرایش‌ها ثبت می‌شود */
    if(obj && obj.action === 'update' && obj.target === 'design' && obj.values){
      try{
        const b0 = admRowById(obj.id, obj.target);
        if(b0 && (obj.values['وضعیت مدرک'] != null || obj.values['ویرایش'] != null)){
          const v2 = Object.assign({}, obj.values);
          v2['ویرایش‌ها'] = dsApply(b0, v2);
          delete v2.__dsDate; delete v2.__dsNote; delete v2.__dsLink; delete v2.__dsSide; delete v2.__dsAt; delete v2.__dsEdit; delete v2.__dsUndo; delete v2.__dsFiles; delete v2.__dsFilesRi; delete v2.__dsRevNote; delete v2.__dsRevMeta; delete v2.__dsPast; delete v2.__dsDel; delete v2.__dsOrder;
          obj = Object.assign({}, obj, {values: v2});
        }
      }catch(e){}
    }
    const ok = await sendActionRaw(obj);
    /* تغییرِ ثبت‌شده همان لحظه روی ردیف محلی و هر جای صفحه که این سند دیده می‌شود */
    if(ok && obj && obj.action === 'update' && obj.values && ADM_LIVE_KINDS.indexOf(obj.target) !== -1)
      try{ admApplyLocal(obj.target, obj.id, obj.values); }catch(e){}
    if(ok && admBefore) try{ notifyAdmMilestone(obj.target, obj.id, admBefore, obj.values, pay); }catch(e){}
    if(ok && mnFol) try{ mnNotify(obj.id, mnFol.subject, mnFol.text, mnFol.f, mnFol.owner, mnFol.due); }catch(e){}
    if(ok && ownNew) try{ const k = obj.target, rw = admRowById(obj.id, k) || ownNew.row;
      if(k === 'minute') mnOwnerNotify(obj.id, pick(rw,AD.mSubject), pick(rw,AD.mText), ownNew.o, pick(rw,AD.mFollow), pick(rw,AD.mDate));
      else admOwnerNotify(k, obj.id, ownNew.o, typeof rfTitle === 'function' ? rfTitle(k, rw) : ''); }catch(e){}
    if(ok && rjDo) try{ if(rjDo.t === 'rj') rjNotify(obj.target, obj.id, admBefore, rjDo.nv, rjDo.ans); else rsNotify(obj.target, obj.id, admBefore, rjDo.R, rjDo.ans); }catch(e){}
    return ok;
  }
  /* گیرندگان خبرِ ارسال و پرداخت: مدیران سطح ۱ و ۲ و ادمین‌ها */
  function milestoneRecipients(){
    const out = [];
    try{ window.ntHolders('notif.pay').forEach(n => out.push(n)); }catch(e){}
    try{
      const all = listNames();
      (ADMIN_USERS || []).forEach(a => { const hit = all.find(n => nameKey(n) === nameKey(a)); if(hit) out.push(hit); });
    }catch(e){}
    const seen = new Set();
    return out.filter(n => { const k = nameKey(n); if(seen.has(k)) return false; seen.add(k); return true; });
  }
  /* سندِ تازه‌ای که همان موقع ثبت «بررسی کارفرما» یا «پرداخت شده» است:
     ثبتِ تازه از مسیر sendAction نمی‌گذرد، پس اعلان و پنجرهٔ پرداخت
     اینجا جدا انجام می‌شود */
  /* سپردن سند به مسئول: در ثبت تازه یا عوض شدن «مسئول»، خودِ مسئول اعلان می‌گیرد (پیش‌تر فقط پس از چند روز ماندن هشدار می‌رفت) */
  const ADM_OWN_MSG = 'مسئولیت این مورد را به شما سپرد.';
  async function admOwnerNotify(kind, id, owner, title, extra){
    const me = activeUserName();
    owner = String(owner || '').trim();
    if(!owner || !id || nameKey(owner) === nameKey(me)) return;
    try{ await nudgeTo(owner, kind, title || (KIND_LABEL[kind] || 'سند'), me + ' ' + ADM_OWN_MSG + (extra ? '\n' + extra : ''), id, {raw: 1, from: me}); }catch(e){}
    try{ if(typeof invalidateNudges === 'function') invalidateNudges(); }catch(e){}
  }
  window.admOwnerNotify = admOwnerNotify;
  const admItemTitle = (kind, it) => { it = it || {}; const lb = KIND_LABEL[kind] || '';
    if(kind === 'statement') return lb + ' ' + (it.number || '') + ' — ' + (it.party || '');
    if(kind === 'contract') return (it.title || lb) + (it.number ? ' ' + it.number : '') + (it.party ? ' — ' + it.party : '');
    return lb + ' — ' + (it.subject || it.title || it.number || ''); };
  async function admNewMilestones(cr, item){
    if(!cr || !cr.id || !item) return;
    const kind = cr.kind;
    if(kind !== 'statement' && kind !== 'contract') return;
    const rv = String(item.review || '');
    const before = (kind === 'statement')
      ? {'شماره صورت وضعیت': item.number || '', 'طرف قرارداد': item.party || '', 'نام قرارداد': item.contractName || '', 'مبلغ صورت وضعیت': item.amount || ''}
      : {'شماره قرارداد': item.number || '', 'عنوان قرارداد': item.title || '', 'طرف قرارداد': item.party || ''};
    if(rv === 'بررسی کارفرما') await notifyAdmMilestone(kind, cr.id, before, {'وضعیت رسیدگی': rv});
    if(rv !== RV_PAID) return;
    if(kind !== 'statement'){ await notifyAdmMilestone(kind, cr.id, before, {'وضعیت رسیدگی': RV_PAID}); return; }
    const ans = await pyAsk(cr.id, before, '');
    /* انصراف: پرداختی با تاریخ ساختگی ثبت نمی‌شود؛ سند همان «پرداخت شده» می‌ماند و قسط بعداً از دکمهٔ پرداخت ثبت می‌شود */
    if(!ans){ await notifyAdmMilestone(kind, cr.id, before, {'وضعیت رسیدگی': RV_PAID}); return; }
    const vals = pyApply(before, {'وضعیت رسیدگی': RV_PAID}, ans);
    if(!ans.fin) vals['وضعیت رسیدگی'] = 'تایید شده';
    await sendActionRaw({action:'update', target: kind, id: cr.id, values: vals});
    await notifyAdmMilestone(kind, cr.id, before, vals, ans);
  }
  async function notifyAdmMilestone(kind, id, before, values, payInfo){
    const prevRv = String(pick(before,AD.review) || '');
    const prevPay = String(exact(before,'وضعیت پرداخت') || '');
    const payIn = payInfo || null;
    const rv = values['وضعیت رسیدگی'], pay = values['وضعیت پرداخت'];
    const events = [];
    if(rv === 'بررسی کارفرما' && prevRv !== 'بررسی کارفرما') events.push('sent');
    if(payIn) events.push('paid');
    else if((pay === RV_PAID && prevPay !== RV_PAID) || (rv === RV_PAID && prevRv !== RV_PAID && prevPay !== RV_PAID)) events.push('paid');
    /* نزد پیمانکار: فقط اگر تأییدکننده‌اش تعیین شده و حساب دارد خبر می‌رود */
    if(rv === 'بررسی پیمانکار' && prevRv !== rv) events.push('ctr');
    if(!events.length) return;
    const me = activeUserName();
    const lbl = KIND_LABEL[kind] || '';
    const no = kind === 'statement' ? pick(before,AD.sNo) : pick(before,AD.cNo);
    const party = kind === 'statement' ? pick(before,AD.sParty) : (pick(before,AD.cTitle) || pick(before,AD.cParty));
    const docT = lbl + (no ? ' ' + noFa(no) : '') + (party ? ' — ' + party : '');
    const amt = payIn ? payIn.amount : (kind === 'statement' ? moneyNum(values['مبلغ پرداختی'] || pick(before,AD.sAmount)) : 0);
    const fullAmt = kind === 'statement' ? moneyNum(values['مبلغ صورت وضعیت'] || pick(before,AD.sAmount)) : 0;
    const totalPaid = moneyNum(values['مبلغ پرداختی'] || 0);
    for(const ev of events){
      const payLbl = (payIn && !payIn.fin) ? 'پرداخت جزئی' : (payIn ? 'پرداخت و تسویه' : 'پرداخت');
      const msg = ev === 'ctr' ? me + ' ' + docT + ' را برای تأیید شما فرستاد.' : ev === 'sent'
        ? me + ' ' + docT + ' را برای کارفرما ارسال کرد.'
        : (payIn && !payIn.fin
            ? docT + ': ' + arToman(amt) + ' تومان در ' + toFa(payIn.date) + ' واریز شد'
              + (fullAmt && totalPaid > 0 ? ' (جمع ' + arToman(totalPaid) + ' از ' + arToman(fullAmt) + ' تومان؛ مانده ' + arToman(Math.max(0, fullAmt - totalPaid)) + ')' : '') + '؛ ثبت: ' + me + '.'
            : (function(){ const pd = String((payIn && payIn.date) || values['تاریخ پرداخت'] || pick(before,AD.sPayDate) || '').trim();
                const tot = Math.max(totalPaid, amt || 0);
                return docT + (payIn && tot > amt && amt ? ': آخرین قسط ' + arToman(amt) + ' تومان واریز شد و تسویهٔ کامل شد (جمع ' + arToman(tot) + ' تومان)' : ' پرداخت شد' + (amt ? ' (' + arToman(amt) + ' تومان)' : '') + ' و تسویهٔ کامل شد')
                  + (pd ? ' — تاریخ ' + toFa(pd) : '') + '؛ ثبت: ' + me + '.'; })());
      const rcp = ev === 'ctr' ? [] : milestoneRecipients();
      if(ev === 'sent') empHolderNames().forEach(n => { if(!rcp.some(x => nameKey(x) === nameKey(n))) rcp.unshift(n); });
      if(ev !== 'paid') aprOf(kind, before, ev === 'ctr' ? 'p' : 'c').filter(ctrIsUser).forEach(n => { const i = rcp.findIndex(x => nameKey(x) === nameKey(n)); if(i !== -1) rcp.splice(i, 1); rcp.unshift(n); });
      for(const w of (ev !== 'paid' ? rcp.filter(x => nameKey(x) !== nameKey(me)) : rcp)){
        try{ await nudgeTo(w, DONE_KIND, kind + CM_SEP + (ev === 'ctr' ? 'برای تأیید' : ev === 'sent' ? 'ارسال به کارفرما' : payLbl) + CM_SEP + docT, msg, id, {raw: 1, from: me}); }catch(e){}
      }
    }
    try{ if(typeof invalidateNudges === 'function') invalidateNudges(); }catch(e){}
    try{ if(typeof syncInbox === 'function') syncInbox(); }catch(e){}
  }
  /* درگاه واحد اعلان — همهٔ بخش‌ها اعلان را فقط از این دو می‌فرستند (فرستنده، تاریخ و شناسه یک جا؛
     «nudgeMany» تکراری‌ها و خودِ فرستنده را کنار می‌گذارد). انتقال ارسال به سرور فقط همین‌جا را عوض می‌کند. */
  function nudgeTo(to, kind, title, message, itemId, o){ o = o || {};
    return (o.raw ? sendActionRaw : sendAction)({action: 'nudge', from: o.from || activeUserName(), to: to || '', kind, itemId: itemId == null ? '' : itemId, title: title == null ? '' : title, message: message == null ? '' : message, date: o.date || todayShamsi()}); }
  async function nudgeMany(names, kind, title, message, itemId, o){ const me = nameKey((o && o.from) || activeUserName()), seen = new Set(); let n = 0;
    for(const w of names || []){ const k = nameKey(w); if(!w || seen.has(k) || k === me) continue; seen.add(k); try{ if(await nudgeTo(w, kind, title, message, itemId, o)) n++; }catch(e){} }
    return n; }
  async function sendActionRaw(obj){
    if(obj && ['nudge','nudgeRead','update','delete'].indexOf(obj.action) !== -1
       && typeof invalidateNudges === 'function') invalidateNudges();
    clearNetCache();
    return await supaAction(obj);
  }
  let lastServerError = '';

  function refreshScope(scope){
    if(scope === 'mine') loadMine();
    else if(scope === 'admin') loadAdmin();
    else loadReports();
  }

  document.addEventListener('click', async e => {
    const b = e.target.closest('button'); if(!b) return;
    const host = b.closest('[data-id]'); if(!host) return;
    const scope = host.dataset.scope || 'view';
    const target = host.dataset.target || 'activity';
    const id = host.dataset.id;
    if(!id) return;

    // بخش اداری: ادمین، تهیه‌کنندهٔ گزارش و مسئول همان مورد
    if(scope === 'admin' && (b.dataset.edit != null || b.dataset.del != null || b.dataset.save != null)){
      const row = rowMap.get(id, target);
      if(row && !canEditAdm(target, row)){
        const writer = pick(row, AD.eng) || '';
        const owner2 = pick(row, AD_OWNER[target] || ['مسئول']) || '';
        showDialog('warn','اجازهٔ ویرایش ندارید',
          'این مورد را ' + (writer || 'شخص دیگری') + ' ثبت کرده'
          + (owner2 ? ' و مسئولش ' + owner2 + ' است' : '')
          + '. فقط ادمین، تهیه‌کننده و مسئول می‌توانند تغییرش دهند.');
        return;
      }
    }

    // فقط تهیه‌کنندهٔ همان گزارش اجازهٔ ویرایش و حذف دارد — بخش اداری بالاتر بررسی شد
    if(scope !== 'admin' && (b.dataset.edit != null || b.dataset.del != null || b.dataset.save != null)){
      if(!can('write.own')){
        showDialog('warn','اجازهٔ ویرایش ندارید',
          'دسترسی شما «فقط مشاهده» است. برای ثبت و ویرایش با مدیر سامانه هماهنگ کنید.');
        return;
      }
      const owner = pick(rowMap.get(id, target) || {}, F.engineer);
      const me = meNow();
      if(can('rep.editAny')){ /* «ویرایش گزارش روزانهٔ دیگران» */ }
      else if(owner && me && nameKey(owner) !== nameKey(me)){
        showDialog('warn','اجازهٔ ویرایش ندارید','این گزارش را ' + owner + ' ثبت کرده و فقط خودش می‌تواند ویرایش یا حذفش کند.');
        return;
      }
      else if(owner && !me){
        showDialog('warn','نام انتخاب نشده','برای ویرایش، اول نام خودتان را در فیلد تهیه‌کنندهٔ گزارش انتخاب کنید.');
        return;
      }
    }

    /* الحاقیه ویرایش و حذف مخصوص خودش را دارد (فرم الحاقیه، حذف همراه جدول بها و تغییراتش) */
    if(scope === 'admin' && target === 'contract' && b.dataset.del != null){
      const rA = rowMap.get(id, target) || (typeof admRowById === 'function' ? admRowById(id, 'contract') : null);
      if(rA && (function(){ try{ return cctAddV(rA); }catch(er){ return 0; } })()){
        await amdDelete(id, b);
        return;
      }
    }
    if(b.dataset.edit != null){
      const r = rowMap.get(id, target); if(!r) return;
      // تهیه‌کننده از فیلد یا از کاربر واردشده گرفته می‌شود
      if(scope === 'admin' && !isAdminUser()
         && !elVal('admOwner') && !activeUserName()){
        showDialog('warn','نام شما مشخص نیست','اول وارد شوید یا نام تهیه‌کننده را انتخاب کنید.');
        return;
      }
      if(scope === 'admin'){
        /* فرم بیرون از فهرست ساخته می‌شود تا با رسیدن دادهٔ تازه بسته نشود و نوشته نپرد */
        if(ckdIs(target) && !host.closest('#ckdEd')){ ckdEdit({k: target, id}, 'edit'); return; }
        /* ویرایش دقیقاً در همان پنجرهٔ «ثبت تازه» (پنل کناری، همان سربرگ و همان فرم)، نه فرم فشرده داخل ردیف */
        host.dataset.plain = host.innerHTML;
        const eNo = (function(){ try{ return String(pick(r, AD.sNo) || pick(r, AD.cNo) || pick(r, AD.lNo) || pick(r, AD.dNo) || '').trim(); }catch(e){ return ''; } })();
        host.innerHTML = '<div class="rv adm-k adm-' + esc(target) + ' nf open adm-edit" data-persist="1" data-edit-kind="' + esc(target) + '">'
          + '<button type="button" class="nf-toggle"><span class="nf-plus">' + icon('pencil-simple') + '</span>'
          +   '<b>ویرایش ' + esc(KIND_ONE(target) || KIND_LABEL[target] || 'مورد') + (eNo ? ' <small class="nf-eno" dir="auto">' + esc(toFa(eNo)) + '</small>' : '') + '</b>'
          +   '<span class="nf-hint"></span><span class="nf-ar">▴</span></button>'
          + '<div class="nf-body">' + admEditHtml(target, r, id) + '</div></div>';
        return;
      }
      const mode = target === 'issue' ? 'issue' : (target === 'machine' ? 'machine' : 'row');
      host.dataset.plain = host.innerHTML; host.classList.add('row-ed');
      host.innerHTML = editHtml(r, id, mode);
    }
    else if(b.dataset.cancel != null){
      if(host.dataset.plain){ host.innerHTML = host.dataset.plain; host.classList.remove('row-ed'); }
      else refreshScope(scope);
    }
    else if(b.dataset.del != null){
      if(scope === 'admin'){
        if(!await askConfirm('حذف مورد دفتر فنی', 'این مورد حذف شود؟', 'حذف کن')) return;
        host.style.opacity = '.45';
        const okD = await sendAction({action:'delete', target: target, id: id});
        if(!okD){
          host.style.opacity = '';
          showDialog('err','حذف نشد', lastServerError || 'اتصال را بررسی کنید.');
          lastServerError = '';
          return;
        }
        pendingAdmin.delete(id);
        if(typeof clearNetCache === 'function') clearNetCache();
        setTimeout(loadAdmin, 350);
        return;
      }
      if(!await askConfirm('حذف ردیف', 'این ردیف حذف شود؟', 'حذف کن')) return;
      // حذف در همان لحظه دیده می‌شود؛ ثبت در پایگاه‌داده در پس‌زمینه انجام می‌گیرد
      const keep = host.outerHTML;
      const holder = host.parentElement;
      const next = host.nextSibling;
      host.remove();
      const ok = await sendAction({action:'delete', id: id, target: target});
      if(!ok){
        if(holder) holder.insertBefore(
          Object.assign(document.createElement('div'), {innerHTML: keep}).firstElementChild, next);
        showDialog('err','حذف انجام نشد', lastServerError || 'اتصال را بررسی کنید.');
        lastServerError = '';
        return;
      }
      setTimeout(() => refreshScope(scope), 800);
    }
    else if(b.dataset.save != null){
      if(scope === 'admin'){

        // ذخیرهٔ مستقیم، بدون صف و بدون تأیید دوم
        /* هر پرداختِ فهرست (اگر ویرایش شده) باید تاریخ داشته باشد؛ پرداخت بی‌تاریخ نمودار و موعدها را به‌هم می‌ریزد */
        { const pe = target === 'statement' && host.querySelector('.pye[data-touched="1"]');
          const bad = pe ? Array.from(pe.querySelectorAll('.pye-r')).findIndex(x => moneyNum((x.querySelector('.pye-a') || {}).value || '') > 0 && !normDate(toEn((x.querySelector('.pye-d') || {}).value || ''))) : -1;
          if(bad !== -1){ const d = pe.querySelectorAll('.pye-r')[bad].querySelector('.pye-d'); try{ d.focus(); d.scrollIntoView({block: 'center'}); }catch(e){}
            showDialog('warn', 'تاریخ پرداخت لازم است', 'برای پرداخت ردیف ' + toFa(bad + 1) + ' تاریخ واریز را بنویسید (مثلاً ' + toFa(todayShamsi()) + ').'); return; } }
        const vals = admValues(target, host);
        /* حاضران صورتجلسه در فهرست جدا ذخیره می‌شوند، نه در ستون سطر */
        if(vals.__att){ try{ const sj = vals['موضوع صورتجلسه'] || pick(rowMap.get(id, 'minute') || {}, AD.mSubject), mt = vals['تاریخ صورتجلسه'] || pick(rowMap.get(id, 'minute') || {}, AD.mMeet); mnAttSave(sj, mt, vals.__att); }catch(e){} }
        delete vals.__att;
        const lmeta = vals.__lmeta; delete vals.__lmeta;
        const dloc = vals.__dloc; delete vals.__dloc;
        const cend = vals.__cend; delete vals.__cend;
        const cbhv = vals.__cbh; delete vals.__cbh;
        const r1 = target === 'contract' ? (rowMap.get(id, 'contract') || {}) : null;
        const ctO = r1 ? {no: String(pick(r1, AD.cNo) || ''), t: String(pick(r1, AD.cTitle) || '')} : null;
        const ctN = r1 ? {no: 'شماره قرارداد' in vals ? String(vals['شماره قرارداد'] || '') : ctO.no, t: 'عنوان قرارداد' in vals ? String(vals['عنوان قرارداد'] || '') : ctO.t} : null;
        if(r1){ const tk = window.ctNoTaken && window.ctNoTaken(id, ctO.no, ctN.no);
          if(tk){ showDialog('warn', 'شمارهٔ قرارداد تکراری است', 'شمارهٔ «' + toFa(ctN.no) + '» مال قرارداد «' + (pick(tk, AD.cTitle) || '') + '» است. شمارهٔ دیگری بنویسید؛ برای جابه‌جا کردن شمارهٔ دو قرارداد، اول یکی را به شمارهٔ موقت ببرید.'); return; } }
        host.classList.add('busy');
        /* خطای پیش‌بینی‌نشده (پنجرهٔ پرداخت، رد، شبکه) فرم را در حالت «در حال ثبت» قفل نکند */
        let okA = false;
        try{ okA = await sendAction({action:'update', target: target, id: id, values: vals}); }
        catch(er){ console.error(er); lastServerError = (typeof friendlyErr === 'function' ? friendlyErr(er) : '') || String(er && er.message || er); }
        if(okA) await docSide([
          [lmeta && target === 'letter', 'مشخصات نامه (رونوشت و دامنه)', () => window.ltrMetaSave(id, lmeta, rowMap.get(id, 'letter'))],
          [dloc != null, 'محل بایگانی', () => window.docLocSave(target, id, dloc)],
          [cbhv && !cbhv.isNew && target === 'contract' && cbhv.k && cbhv.k !== '__new', 'جدول بها', () => window.cbhSaveKey(cbhv.k, cbhv.rows)],
          [cend && r1, 'جریمهٔ تأخیر قرارداد', () => window.cendSaveFrom(window.cendKeyOfNo(ctO.no) || ('#' + id), cend)],
          [r1, 'جابه‌جایی شماره یا عنوان قرارداد', () => window.ctRenameApply(id, ctO, ctN)]]);
        host.classList.remove('busy');
        if(!okA){
          showDialog('err','ذخیره نشد', lastServerError || 'اتصال را بررسی کنید.');
          lastServerError = '';
          return;
        }
        const rNow = rowMap.get(id, target);
        if(rNow) Object.keys(vals).forEach(kk => setCell(rNow, kk, vals[kk]));
        pendingAdmin.delete(id);
        /* فرم روی کارت سند: بسته می‌شود و کارت با دادهٔ تازه زیرش است */
        if(host.parentNode && host.parentNode.id === 'ckdEd'){ host.parentNode.remove(); window.nfDrSync(); }
        if(typeof clearNetCache === 'function') clearNetCache();
        msg('ok', 'ذخیره شد.');
        setTimeout(loadAdmin, 350);
        return;
      }
      const q = sel => host.querySelector(sel);
      const v = {};
      if(q('.e-name'))    v['پیمانکار']       = q('.e-name').value.trim();
      if(q('.e-skill'))   v['تخصص']           = q('.e-skill').value.trim();
      if(q('.e-ostad'))   v['استادکار']       = num(q('.e-ostad').value);
      if(q('.e-shagerd')) v['شاگرد']          = num(q('.e-shagerd').value);
      if(q('.e-zone'))    v['محل کارکرد']     = q('.e-zone').value.trim();
      if(q('.e-sub'))     v['موقعیت جزء']     = q('.e-sub').value.trim();
      if(q('.e-act'))     v['شرح فعالیت']     = q('.e-act').value.trim();
      if(q('.e-itext'))   v['شرح مانع']        = q('.e-itext').value.trim();
      if(q('.e-izone'))   v['محل مشکل']        = q('.e-izone').value.trim();
      if(q('.e-iwho'))    v['پیمانکار مربوطه'] = q('.e-iwho').value.trim();
      if(q('.e-mname'))   v['ماشین‌آلات']       = q('.e-mname').value.trim();
      if(q('.e-mzone'))   v['محل کارکرد']      = q('.e-mzone').value.trim();
      if(q('.e-msub'))    v['موقعیت جزء']      = q('.e-msub').value.trim();
      /* همان شرط فرم ثبت: سطر بی‌پیمانکار، بی‌تخصص یا بی‌محل در گزارش طبقه و تخصص گم می‌شود */
      const need = target === 'issue' ? [['.e-itext', 'شرح مانع']] : target === 'machine' ? [['.e-mname', 'نام ماشین']] : [['.e-name', 'پیمانکار'], ['.e-skill', 'تخصص'], ['.e-zone', 'طبقه و محل']];
      const miss = need.find(([s]) => q(s) && !q(s).value.trim());
      if(miss){ needField(q(miss[0]), miss[1] + ' لازم است'); return; }
      host.classList.add('busy');
      const ok = await sendAction({action:'update', id: id, values: v, target: target});
      if(!ok){ host.classList.remove('busy'); showDialog('err','ذخیره انجام نشد', lastServerError || 'اتصال را بررسی کنید.'); lastServerError=''; return; }
      setTimeout(() => refreshScope(scope), 400);
    }
  });

