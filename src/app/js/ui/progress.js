  /* ====== نوار پیشرفت یکپارچه (دفتر فنی و فعالیت‌های اجرایی) ======
     زیر نمودار گردش می‌نشیند: درصد، نام مرحله، نواری با پله‌ها و
     برچسب پله‌ها. در فعالیت اجرایی پله‌ها دکمه‌اند: با لمس هر پله همان
     درصد ثبت می‌شود و «ویرایش» درصد دقیق را می‌گیرد. */
  function pgxHtml(o){
    const p = Math.max(0, Math.min(100, Math.round(+o.p || 0)));
    const tone = o.rej ? 'rej' : (p >= 100 ? 'ok' : (p >= 50 ? 'mid' : 'low'));
    /* محور ثابت برای همه‌جا (دفتر فنی، لیست فعالیت، کارت‌ها): ۰، ۲۵، ۵۰، ۷۵ و
       ۱۰۰ درصد، هر کدام دقیقاً سرِ جای خودش — ۰ اول، ۵۰ وسط، ۱۰۰ آخر — و
       پرشدگی نوار همان درصد واقعی. نام مرحله‌ها در راهنمای هر نقطه می‌آید. */
    const AX = [0, 25, 50, 75, 100];
    const names = new Map((o.steps || []).map(x => [+x[1], x[0]]));
    const nameAt = v => { let n = names.get(v); if(n) return n; const below = (o.steps || []).filter(x => +x[1] <= v).pop(); return below ? below[0] : ''; };
    const steps = AX.map(v => [nameAt(v) || (toFa(v) + '٪'), v]);
    const posOf = i => AX[i];
    const fillAt = p;
    const tick = (x, i) => {
      /* نقطهٔ صفر فقط وقتی روشن است که کاری شروع شده باشد */
      const on = x[1] === 0 ? p > 0 : p >= x[1];
      const cur = p > 0 && steps.filter(y => p >= y[1]).pop() === x;
      const attrs = ' style="inset-inline-start:' + posOf(i).toFixed(2) + '%" title="' + esc(x[0] + ' — ' + toFa(x[1]) + '٪') + '"';
      return o.editId
        ? '<button type="button" class="pgx-t' + (on ? ' on' : '') + (cur ? ' cur' : '') + '" data-tpq-direct="' + x[1] + '"' + attrs + ' aria-label="' + esc(x[0] + ' ' + toFa(x[1]) + '٪') + '"></button>'
        : '<i class="pgx-t' + (on ? ' on' : '') + (cur ? ' cur' : '') + '"' + attrs + '></i>';
    };
    return '<div class="pgx tp-sec t-' + tone + (o.cls ? ' ' + o.cls : '') + '"' + (o.editId ? ' data-tpsec="' + esc(o.editId) + '"' : '') + '>'
      + '<div class="pgx-h">'
      +   '<span class="pgx-l">پیشرفت</span>'
      +   '<b class="pgx-v">' + toFa(p) + '<small>٪</small></b>'
      +   (o.stage ? '<span class="pgx-s">' + esc(o.stage) + '</span>' : '')
      +   (o.auto ? '<span class="pgx-a" title="هنوز درصدی ثبت نشده؛ از روی وضعیت">خودکار</span>' : '')
      +   (o.editId ? '<button type="button" class="pgx-e tp-edit" data-tpedit="' + esc(o.editId) + '">ویرایش</button>' : '')
      + '</div>'
      + '<div class="pgx-bar"><i class="pgx-f" style="width:' + fillAt.toFixed(2) + '%"></i>' + steps.map(tick).join('') + '</div>'
      + (steps.length ? '<div class="pgx-sl">' + steps.map((x, i) => '<span class="' + ((x[1] === 0 ? p > 0 : p >= x[1]) ? 'on' : '') + '" style="inset-inline-start:' + posOf(i).toFixed(2) + '%">' + toFa(x[1]) + '٪</span>').join('') + '</div>' : '')
      + (o.meta ? '<div class="pgx-m">' + o.meta + '</div>' : '')
      + (o.hist || '')
      + '</div>';
  }
  function admPctHtml(kind, r){
    const p = admPct(kind, r);
    if(p == null) return '';
    const rv = String(effectiveReview(r) || '');
    const party = admHasParty(r);
    let steps = party ? [['تنظیم',0], ['داخلی',25], ['پیمانکار',50], ['کارفرما',75]]
                      : [['تنظیم',0], ['داخلی',30], ['کارفرما',75]];
    steps = steps.concat(kind === 'contract' ? [['تأیید',100]] : [['تأیید',90], ['پرداخت',100]]);
    return pgxHtml({p, steps, rej: /^رد/.test(rv), stage: (kind === 'statement' && isPaid(r)) ? 'پرداخت شده' : (rv || RV_DRAFT)});
  }

  /* ====== خط زمانی کارت فعالیت ======
     ابلاغ ← امروز ← موعد، و اگر انجام شده: ابلاغ ← انجام ← موعد
     (به ترتیب تاریخ). جای دایره‌های زمان روی کارت می‌نشیند. */
  function taskTimelineHtml(r){
    /* ردیف‌هایی که از صورت وضعیت و قرارداد ساخته شده‌اند، همان خط
       زمانی گردش سند را نشان می‌دهند */
    if(r && r.__admRow && (r.__admKind === 'statement' || r.__admKind === 'contract')){
      const tl = admMilestonesHtml(r.__admKind, r.__admRow);
      if(tl) return tl.replace('<div class="adm-ms"', '<div class="adm-ms tk-ms"');
    }
    const ok = x => x && faToDate(x);
    const start = ok(pick(r,T.start)) ? pick(r,T.start) : '';
    const dueRaw = ok(pick(r,T.due)) ? pick(r,T.due) : '';
    if(!start && !dueRaw) return '';
    const st = taskStatus(r);
    const done = st.cls === 'done';
    const today = todayShamsi();
    const doneD = done ? (taskDoneDate(r) || '') : '';
    const left = dueRaw ? -daysSince(dueRaw) : null;
    const late = !done && left != null && left < 0;

    const pts = [];
    if(start) pts.push({k:'n', t:'ابلاغ', d:start,
      ava: String(pick(r,T.m1) || pick(r,T.m2) || '').trim()});
    const mid = done
      ? {k:'ok', t:'انجام', d:doneD, last:true}
      : {k: late ? 'bad' : 'i', t:'امروز', d:'', now:true, txt: (st.cls === 'doing' || st.cls === 'todo') ? st.label : '', isToday:true};
    /* موعد واقعی: کار انجام‌شده با روز انجامش سنجیده می‌شود */
    const doneLate = (done && doneD && dueRaw) ? faDiff(dueRaw, doneD) : null;
    const dueP = dueRaw ? {k:'due', t:'موعد', d:dueRaw, due:true,
      tone: done ? (doneLate == null ? 'flat' : (doneLate > 0 ? 'bad' : 'ok')) : (late ? 'bad' : (left <= 3 ? 'warn' : '')),
      /* «چند روز گذشته» فقط یک‌بار، روی خط؛ زیر موعد فقط تاریخ */
      sub: done ? (doneLate == null ? '' : (doneLate > 0 ? toFa(doneLate) + ' روز دیرتر' : doneLate < 0 ? toFa(-doneLate) + ' روز زودتر ✓' : 'سر موعد ✓'))
                : (left === 0 ? 'موعد امروز' : '')} : null;
    const midDate = faToDate(mid.d || today);
    if(dueP && done && doneLate != null && doneLate <= 0){
      /* زودتر یا سر موعد انجام شد: نشان موعد روی همان نقطهٔ «انجام»، در زمان واقعی انجام */
      mid.dueNote = '<span class="ms-dok" title="موعد ' + esc(taskDate(dueRaw)) + (doneLate < 0 ? ' — ' + toFa(-doneLate) + ' روز زودتر از موعد' : '') + '">' + (doneLate < 0 ? toFa(-doneLate) + ' روز زودتر ✓' : 'سر موعد ✓') + '</span>';
      pts.push(mid);
    }
    else if(dueP && midDate && faToDate(dueRaw) < midDate){ pts.push(dueP); pts.push(mid); }
    else{ pts.push(mid); if(dueP){ dueP.ahead = !done; pts.push(dueP); } }
    if(!done) pts.push({k:'ok', t:'انجام', d:'', ghost:true, ahead:true});

    const items = [];
    pts.forEach((x, i) => {
      if(i){
        const prev = pts[i - 1];
        const a = prev.d || (prev.isToday ? today : ''), b = x.d || (x.isToday ? today : '');
        const g = (a && b) ? faDiff(a, b) : null;
        const ln = {ln:true, a: prev.k, b: x.k, ahead: !!x.ahead, live: !!x.now, from: a, to: b || (x.ahead ? '' : today)};
        if(x.dueNote) ln.dueNote = x.dueNote;
        ln.w = (g != null && g >= 0 && !x.ghost) ? g : 1.2;
        if(g != null && g >= 0 && !x.ghost){
          if(x.due && x.ahead){ ln.em = g ? toFa(g) + ' روز تا موعد' : 'موعد امروز'; ln.tone = x.tone; }
          else if(x.isToday && prev.due){ ln.em = toFa(g) + ' روز از موعد گذشته'; ln.tone = 'bad'; }
          else ln.em = toFa(g) + ' روز';
        }
        if(ln.dueNote) ln.em = (ln.em ? ln.em + ' · ' : '') + ln.dueNote;
        /* ابلاغ چندنفره — عکس گیرنده‌ها روی خط پایانی (تا «انجام»)، انجام‌داده‌ها با تیک */
        if(i === pts.length - 1 && x.t === 'انجام' && r && Array.isArray(r.__gen) && r.__gen.length > 1){
          ln.who = r.__gen.map(p => p.who); ln.done = r.__gen.filter(p => p.done).map(p => p.who);
          const nd = ln.done.length; ln.em = ''; ln.w = Math.max(ln.w || 0, 2.6 + r.__gen.length * 0.5); x.sub = toFa(nd) + ' از ' + toFa(r.__gen.length); }
        items.push(ln);
      }
      items.push(x);
    });

    /* موانع روی همین نمودار: هر مانع یک نشان رنگی (به رنگ نوعش) روی
       خطی که روز ثبتش در آن افتاده، به نسبت تاریخ؛ رفع‌شده کم‌رنگ با ✓. */
    try{
      const lns = items.filter(y => y.ln && y.from && y.to);
      tbOf(pick(r,T.id)).forEach(it => {
        const sp = tbSpanOf(it), d0 = faToDate(sp.start);
        if(!d0 || !lns.length) return;
        let hit = lns.find(y => { const fa = faToDate(y.from), fb = faToDate(y.to); return fa && fb && d0 >= fa && d0 <= fb; });
        if(!hit) hit = d0 < faToDate(lns[0].from) ? lns[0] : lns[lns.length - 1];
        const fa = faToDate(hit.from), fb = faToDate(hit.to);
        const pos = (fa && fb && fb > fa) ? Math.max(9, Math.min(91, (d0 - fa) / (fb - fa) * 100)) : 50;
        (hit.tbs = hit.tbs || []).push({id: it.id, kind: it.kind || '', open: !!it.open, pos, d: sp.start,
          c: TB_COLOR[it.kind] || 'var(--alert)',
          tip: (it.kind ? it.kind + ': ' : '') + (it.text || '') + (it.ctr ? ' — گیرِ ' + it.ctr + (it.skill ? ' (' + it.skill + ')' : '') : '')
            + ' — بروز ' + toFa(admDate(sp.start)) + (sp.end ? ' · رفع ' + toFa(admDate(sp.end)) : ' · هنوز باز')});
      });
    }catch(e){}

    let total = '';
    if(start){
      const g = faDiff(start, done ? (doneD || today) : today);
      if(g != null && g >= 0)
        total = done ? (doneD ? 'انجام در <b>' + toFa(g) + '</b> روز' : '')
                     : '<b>' + toFa(g) + '</b> روز از ابلاغ تا امروز';
    }
    /* سربرگ هم‌شکل گردش صورت وضعیت و قرارداد: عنوان و مدت، بی کپسول وضعیت
       (وضعیت روی نقطهٔ «امروز» و در کادر پیشرفت آمده است) */
    const sd0 = String(pick(r,T.side) || '').trim();
    const ttl = sd0 === 'صورتجلسه' ? 'گردش بند' : (sd0 === GENERAL_SIDE ? 'گردش ابلاغ' : 'گردش فعالیت');
    return msTrackHtml(msHeadHtml(ttl, '', '', total).replace(/<\/div>$/, (function(){ try{ return pick(r,T.id) && !r.__adm ? duePillHtml('task', r, {cls: 'ms-due'}) : ''; }catch(e){ return ''; } })() + '</div>'), items, 'tk-ms');
  }


  /* ====== کارت مطالعه‌ای برای تب گزارش‌ها ======
     کارت بخش اداری ابزار کار است: کپسول کلیک‌پذیر، دکمهٔ ویرایش،
     تلنگر، نظر. در گزارش هیچ‌کدام کاری نمی‌کنند و فقط جا می‌گیرند.
     این نسخه فقط برای خواندن است و چهار چیز را نگه می‌دارد:
       ۱) عنوان و مبلغ — چیزی که خواننده اول می‌خواهد
       ۲) یک خط شناسه به‌صورت متن، نه کپسول
       ۳) وضعیت ابلاغ و رسیدگی به‌صورت دو نشان ثابت
       ۴) نمودار گردش، باز و بی‌واسطه — مهم‌ترین بخش گزارش
     بقیه — دکمه‌ها، نوار نظرها، دایره‌های زمان — حذف شده‌اند و
     عددهای زمان به یک خط متنی زیر نمودار تبدیل شده‌اند. */
  /* ====== میانگین مدت مرحله‌ها در کل پروژه ======
     برای اینکه «۱۲ روز در بررسی کارفرما» معنا پیدا کند، باید با
     میانگین همان مرحله در پروژه مقایسه شود. این مقدار یک بار برای
     هر دسته حساب و نگه داشته می‌شود تا نمودار هر کارت هم بتواند
     خط میانگین را بکشد. */
  let rvAvg = null;   // {total, byStage:{label:days}}

  function rvSegsOf(kind, r){
    const pts = (typeof rvPoints === 'function') ? rvPoints(kind, r) : [];
    return pts.map((x, i) => {
      const end = (i + 1 < pts.length) ? pts[i + 1].date : '';
      const d = faDiff(x.date, end || todayShamsi());
      return {label: x.label, days: (d == null ? 0 : Math.max(d, 0)), open: !end};
    });
  }

  function computeRvAvg(kind, list){
    const sum = {}, cnt = {};
    let tSum = 0, tCnt = 0;
    (list || []).forEach(r => {
      const segs = rvSegsOf(kind, r);
      if(!segs.length) return;
      let t = 0;
      segs.forEach(x => {
        sum[x.label] = (sum[x.label] || 0) + x.days;
        cnt[x.label] = (cnt[x.label] || 0) + 1;
        t += x.days;
      });
      tSum += t; tCnt++;
    });
    const byStage = {};
    Object.keys(sum).forEach(k => { byStage[k] = Math.round(sum[k] / cnt[k]); });
    return {total: tCnt ? Math.round(tSum / tCnt) : 0, byStage: byStage, n: tCnt};
  }

  /* ====== نمودار مقایسه‌ای ======
     هر سند یک نوار باریک، همه با یک مقیاس زمانی مشترک. بدون این،
     مقایسهٔ ده کارت باید در ذهن انجام می‌شد. خط نقطه‌چین عمودی،
     میانگین کل پروژه است. */
  /* تکه‌های گردش یک سند، هم‌زبان با خط زمانی کارت: مدت ماندن در هر
     مرحله بین تاریخ ورود به آن و ورود به مرحلهٔ بعد؛ مرحلهٔ فعلی تا
     امروز و «باز». رنگ از مرحله، و زرد/قرمز از سقف همان مرحله. */
  const CMP_STAGE = [
    {k:'n',   t:'تنظیم (از ابلاغ تا ارسال)',  lim:'n'},
    {k:'i',   t:'گردش داخلی',     lim:'i'},
    {k:'p',   t:'گردش پیمانکار',  lim:'p'},
    {k:'c',   t:'گردش کارفرما',   lim:'c'},
    {k:'ok',  t:'تأیید تا پرداخت', lim:'ok'}
  ];
  /* بازه‌های گردش برای نمودار «مدت گردش»: از همان نقطه‌های نمودار کارت (msPtsOf)، با
     بازگشت‌ها، ردها و دورهای داخلی. ابلاغ تا ارسال به بررسی = «تنظیم»؛ بازگشت به تنظیم یا
     اصلاح بعد از رد پیمانکار/کارفرما هم «تنظیم» است؛ بعد از آخرین نقطه تا امروز (مگر تمام‌شده). */
  function msSegsOf(kind, r){
    let M; try{ M = msPtsOf(kind, r); }catch(e){ return []; }
    const P = M.pts.filter(x => x.d && faToDate(x.d));
    const rv = M.rv, rej = /^رد/.test(rv);
    const segs = [];
    P.forEach((x, j) => {
      if(x.k === 'pay') return;
      const nx = P[j + 1];
      if(!nx && (M.finished || x.k === 'ok' && kind === 'contract')) return;
      const g = faDiff(x.d, nx ? nx.d : todayShamsi());
      if(g == null || g <= 0) return;
      /* مرحلهٔ فعلی بی‌تاریخ ورود: نمی‌دانیم این روزها در کدام مرحله گذشته — «بی‌تاریخ»، نه مرحلهٔ فعلی */
      if(x.est){ const s0 = CMP_STAGE.find(z => z.k === x.k);
        segs.push({k: x.k === 'td' ? 'n' : x.k, label: (s0 ? s0.t : 'مرحلهٔ فعلی') + ' — تاریخ ورودش ثبت نشده (از تاریخ قبلی شمرده شد)', days: g, open: !nx, est: true, tone: ''}); return; }
      /* ابلاغ، بازگشت به تنظیم و ماندن بعد از رد: تنظیم/اصلاح (در دست ما) */
      const kk = (x.k === 'n' || x.k === 'td' || x.rej) ? 'n' : x.k;
      const open = !nx, draft = kk === 'n' && open;
      const st = CMP_STAGE.find(z => z.k === kk) || CMP_STAGE[0];
      const label = draft ? 'در حال تنظیم' : x.rej ? 'اصلاح پس از ' + (x.rejT || 'رد') : x.k === 'td' ? 'بازگشت به تنظیم' : st.t;
      const last = segs[segs.length - 1];
      /* دو بازهٔ پشت‌سرهم از یک نوع یکی می‌شوند */
      if(last && last.k === kk && last.label === label){ last.days += g; last.open = open; last.tone = msTone(draft ? 'td' : st.lim, last.days); return; }
      segs.push({k: kk, label, days: g, open, rej: open && rej, tone: msTone(draft ? 'td' : st.lim, g)});
    });
    return segs;
  }

  function admCompareHtml(kind, list){
    if(kind !== 'statement' && kind !== 'contract') return '';
    const rows = (list || []).map(r => {
      const segs = msSegsOf(kind, r);
      const total = segs.reduce((n, x) => n + x.days, 0);
      const no = (kind === 'statement') ? pick(r,AD.sNo) : pick(r,AD.cNo);
      const nm = (kind === 'statement')
        ? (pick(r,AD.sName) || pick(r,AD.sParty) || '')
        : (pick(r,AD.cTitle) || '');
      const rv = String(effectiveReview(r) || '');
      return {segs, total, rv, label: (no ? window.noFa(no) + ' — ' : '') + nm};
    }).filter(x => x.total > 0).sort((a, b) => b.total - a.total);

    if(rows.length < 2) return '';
    const max = rows[0].total || 1;
    const avg = Math.round(rows.reduce((n, x) => n + x.total, 0) / rows.length);
    const hot = rows.filter(x => x.segs.some(sg => sg.tone === 'bad')).length;

    /* نمودار تازه: هر سند یک ردیف — برچسب، نوار مراحل با رنگ‌های سامانه (طیف آبی تا سبز پرداخت)، مدت کل؛
       از سقف گذشته فقط یک نشان کوچک کنار عدد. پانزده ردیف اول و بقیه با «نمایش همه». */
    const ST = [['td', 'در حال تنظیم'], ['n', 'تنظیم (ابلاغ تا ارسال)'], ['i', 'گردش داخلی'], ['p', 'گردش پیمانکار'], ['c', 'گردش کارفرما'], ['ok', 'تأیید تا پرداخت']];
    const used = new Set(); rows.forEach(x => x.segs.forEach(sg => used.add(sg.label === 'در حال تنظیم' ? 'td' : sg.k)));
    const avgP = Math.min(100, avg / max * 100);
    const row = (x, j) => { const over = x.segs.some(sg => sg.tone === 'bad');
      return '<div class="cm3-r' + (j >= 15 ? ' more' : '') + '"><span class="cm3-l" title="' + esc(x.label) + '"><b>' + esc(x.label) + '</b>' + (x.rv ? '<small>' + esc(x.rv) + '</small>' : '') + '</span>'
        + '<span class="cm3-t"><span class="cm3-f" style="width:' + (x.total / max * 100).toFixed(1) + '%">'
        + x.segs.map(sg => '<i class="g-' + (sg.label === 'در حال تنظیم' ? 'td' : sg.k) + (sg.open ? ' o' : '') + (sg.est ? ' est' : '') + '" style="flex:' + Math.max(sg.days, .5) + '" title="' + esc(sg.label + ' — ' + toFa(sg.days) + ' روز' + (sg.open ? ' (تا امروز)' : '') + (sg.tone === 'bad' ? ' · بیش از سقف' : '')) + '">' + (sg.days / max * 100 >= 3.2 ? '<em>' + toFa(sg.days) + '</em>' : '') + '</i>').join('')
        + '</span></span>'
        + '<span class="cm3-n' + (x.total > avg ? ' up' : '') + '">' + toFa(x.total) + '<u>روز</u>' + (over ? '<i class="cm3-x" title="دست‌کم یک مرحله از سقفش گذشته"></i>' : '') + '</span></div>'; };
    return '<div class="cm3">'
      + '<div class="cm3-h"><b>مدت گردش ' + esc(KIND_LABEL[kind] || '') + '</b><span>' + toFa(rows.length) + ' سند</span><span>میانگین <b>' + toFa(avg) + '</b> روز</span>'
      +   (hot ? '<span class="bad"><i class="cm3-x"></i>' + toFa(hot) + ' سند بیش از سقف</span>' : '') + '</div>'
      + '<div class="cm3-lg">' + ST.filter(z => used.has(z[0])).map(z => '<span><i class="g-' + z[0] + '"></i>' + z[1] + '</span>').join('') + '<span><i class="g-o"></i>باز تا امروز</span>' + (rows.some(x => x.segs.some(sg => sg.est)) ? '<span><i class="g-est"></i>تاریخ ورود به مرحله ثبت نشده</span>' : '') + '</div>'
      + '<div class="cm3-rows" style="--avg:' + avgP.toFixed(1) + '%">' + rows.map(row).join('') + '</div>'
      + (rows.length > 15 ? '<button type="button" class="cm3-all" data-cm3all>نمایش همهٔ ' + toFa(rows.length) + ' سند</button>' : '')
      + '</div>';
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-cm3all]'); if(!b) return; e.preventDefault(); const w = b.closest('.cm3'); if(w) w.classList.add('all'); b.remove(); });


