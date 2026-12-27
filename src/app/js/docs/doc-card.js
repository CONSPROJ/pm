  /* ====== کارت سند: نما ======
     اسکلت کارت از js/contractors/ctr-card.js. قلبش «نمودار گردش» است (dhRoute در doc-history.js، همان که در فهرست و کارت‌های فعالیت هست): دست چه کسی بوده، چند روز از چند روز، و الان نزد کیست.
     نمای کلی با مرحله عوض می‌شود: پیش از ارسال، در گردش، پایان. داده: doc-card-data.js · ظاهر: css/684-doc-card.css
     ckdOpen(نوع، شناسه، زبانه) از همه‌جا کارت را باز می‌کند؛ ckdSync بعد از هر تغییر، کارت باز را درجا تازه می‌کند. */
  const ckdAt = (a, D) => ' data-' + a + '="' + esc(D.id) + '"', ckdBs = L => (L = L.filter(Boolean)).length ? '<span class="ckd-bs">' + L.join('') + '</span>' : '';
  const ckdRf = (D, t, main) => D.ed ? ckBtn(t, ' data-rfopen="' + esc(D.id) + '" data-rfkind="' + D.k + '"', main) : '', ckdEdB = (D, t, main) => D.ed ? ckBtn(t, ' data-ckded', main) : '';
  /* یادآوری به کسی که کار دست اوست؛ اگر دست خود کاربر است دکمه نمی‌آید */
  function ckdNudge(D, main){ const x = D.now || {}, to = x.k === 'c' ? ckT(() => empHolderNames()[0], '') : ckT(() => dueHolders(D.k, D.r)[0], '') || D.own || D.by; if(!D.id || nameKey(to) === nameKey(D.me)) return ''; return ckBtn('یادآوری', ' data-nudge-to="' + esc(to || '') + '" data-nudge-kind="' + D.k + '" data-nudge-id="' + esc(D.id) + '" data-nudge-title="' + esc(D.name) + '"', main); }

  /* ---- مسیر ---- */
  const CKD_RI = {pay: 'wallet', ifc: 'hard-hat', ok: 'check', next: 'clock', c: 'user', n: 'upload-simple'};
  function ckdBar(x, mx){ if(x.days == null) return ''; const pc = v => Math.min(100, v / mx * 100).toFixed(1), L = x.lim, late = routeLate(x);
    return '<small>' + (x.days ? toFa(x.days) + ' روز' : 'همان روز') + (L ? ' از ' + toFa(L) + ' روز' : '') + '</small><span class="ag"><u style="width:' + pc(late ? L : x.days) + '%"></u>' + (late ? '<i style="inset-inline-start:' + pc(L) + '%;width:' + (pc(x.days) - pc(L)).toFixed(1) + '%"></i>' : '') + (L && L < mx ? '<s style="inset-inline-start:' + pc(L) + '%"></s>' : '') + '</span>'; }
  function ckdSt(x){ const l = routeLate(x);
    return x.st === 'start' ? [ckDay(x.from), ''] : x.st === 'rej' ? [x.ok || 'برگشت خورد', 'r'] : x.st === 'next' ? ['', ''] : x.st === 'now' ? l ? [toFa(l) + ' روز دیر', 'r'] : [x.lim != null && x.days != null ? (x.lim - x.days ? toFa(x.lim - x.days) + ' روز مانده' : 'مهلت امروز') : 'در جریان', 'n'] : [x.ok || (x.k === 'pay' ? 'پرداخت شد' : x.k === 'ok' ? 'ابلاغ شد' : x.k === 'td' ? 'اصلاح شد' : 'تأیید شد'), 'g']; }
  /* در بررسی داخلیِ جاری، هر کس تیک خودش را می‌زند */
  function ckdTicks(D, x){ const boss = ckT(() => canAny('review.tickAny'), false), dn = new Set((x.done || []).map(nameKey));
    return '<div class="ckd-tk">' + (x.names || []).map(n => { const on = dn.has(nameKey(n)), mine = nameKey(n) === nameKey(D.me), t = '<i>' + (on ? icon('check') : '') + '</i>' + esc(n) + (mine ? ' (شما)' : '');
      return boss || mine ? '<button type="button" class="' + (on ? 'rv-done' : '') + '" data-rvtick="' + esc(n) + '" data-rvtid="' + esc(D.id) + '" data-rvtkind="' + D.k + '" title="' + (on ? 'بررسی کرده؛ برای برداشتن بزنید' : 'برای ثبت «بررسی کرد» بزنید') + '">' + t + '</button>' : '<span class="' + (on ? 'rv-done' : '') + '">' + t + '</span>'; }).join('') + '</div>'; }
  function ckdRow1(D, x, mx, pv){
    const N = x.names && x.names.length ? x.names : x.who ? [x.who] : [], n0 = N[0] || (x.st === 'now' && x.k === 'i' && D.own) || '', nm = n0 ? n0 + (N.length > 1 ? ' و ' + toFa(N.length - 1) + ' نفر دیگر' : '') : x.work, s = ckdSt(x), dt = x.st === 'ok' || x.st === 'rej' ? ckDay(x.to || x.from) : '';
    const wk = !n0 ? (x.st === 'next' && pv ? 'بعد از ' + pv.work : dt) : x.work + (dt && dt !== s[0] ? '، ' + dt : '');
    const tk = x.st === 'now' && x.k === 'i' && N.length ? ckdTicks(D, x) : '';
    return '<div class="ckd-r ' + x.st + '"><span class="p"><span class="av">' + (n0 ? ckpAv(n0) : icon(CKD_RI[x.k] || 'user')) + '</span><span><b>' + esc(nm) + '</b><small>' + esc(wk) + '</small></span></span><span class="q">' + ckdBar(x, mx) + '</span><em class="' + s[1] + '">' + s[0] + '</em>' + (x.note ? '<p>' + esc(x.note) + '</p>' : '') + tk + '</div>';
  }
  function ckdRouteH(D, nm, x){ const f = (D.R[0] || {}).from, n = f ? faDiff(f, D.now ? todayShamsi() : (D.R.filter(x => x.st !== 'next').pop() || {}).to || todayShamsi()) : null, t = D.k === 'design' ? 'رویژن ' + noFa(D.revs[D.revs.length - 1].rev) : n > 0 ? toFa(n) + ' روز از شروع' + (D.now ? '' : ' تا پایان') : '';
    const pe = D.ed && ckT(() => can('adm.path'), false) && (D.k === 'statement' || D.k === 'contract'), due = D.now && ckT(() => dueCanFor(D.k, D.r), false) && D.k !== 'minute';
    return ckH(nm, t, due || pe || x ? '<span class="ckc-hb">' + (x || '') + (due ? '<button type="button" class="ckc-lk"' + ckdAt('dueset', D) + ' data-duekind="' + D.k + '">تعیین موعد</button>' : '') + (pe ? '<button type="button" class="ckc-lk"' + ckdAt('pathedit', D) + ' data-pkind="' + D.k + '">اصلاح مسیر</button>' : '') + '</span>' : ''); }
  function ckdRoute(D){ if(!D.R.length) return ''; const mx = routeScale(D.R); return '<section>' + ckdRouteH(D, 'مسیر سند', '<button type="button" class="ckc-lk" data-dhbig="' + esc(D.key) + '">نمودار</button>') + D.R.map((x, i) => ckdRow1(D, x, mx, D.R[i - 1])).join('') + '</section>'; }

  /* نتیجهٔ مرحله با یک لمس: تأیید یا برگرداندن. ویرایشگر سند، یا همان طرفی که سند الان دست اوست (شرکت پیمانکار، تیم کارفرما)؛
     برگرداندن پنجرهٔ علت و مهلت را باز می‌کند (sendAction در long-lists.js) */
  const CKD_NX = {'بررسی داخلی': ['تأیید داخلی', 'رد داخلی'], 'بررسی پیمانکار': ['تأیید پیمانکار', 'رد پیمانکار'], 'بررسی کارفرما': ['تایید شده', 'رد کارفرما']};
  const ckdHold = D => D.ed || ckT(() => can('deck.editAny'), false) || ckT(() => { const s = avaSide(D.me), p = nameKey(extPartyOf(D.me) || ''); return D.rv === 'بررسی پیمانکار' ? !!p && String(admParty(D.k, D.r) || '').split(/[،,]/).some(v => nameKey(v.trim()) === p) : D.rv === 'بررسی کارفرما' && ['emp', 'cons', 'own'].includes(s); }, false);
  const ckdRes = (to, t, main) => ckBtn(t, ' data-ckdst="' + to + '"', main);
  function ckdStep(D, to, b){ const V = {'وضعیت رسیدگی': to}; ckT(() => Object.assign(V, reviewStamp(D.k, D.r, to, ''))); ckT(() => Object.assign(V, stageSideValues(D.k, D.r, to))); return ckdPatch(D, V, b, /^رد/.test(to) ? 'برگردانده شد' : /^بررسی/.test(to) ? 'فرستاده شد' : 'تأیید شد'); }
  /* بعد از تأیید داخلی یا تأیید پیمانکار، ارسال به طرف بعدی هم یک لمس است؛ گیرنده و موعد دیگر در منوی «گردش و مسئولین بررسی» */
  const ckdTo = D => (!D.ed ? [] : D.rv === 'تأیید داخلی' ? [ckT(() => rvCtrOn(D.k, D.r), true) && ['بررسی پیمانکار', 'ارسال به پیمانکار'], ['بررسی کارفرما', 'ارسال به کارفرما']].filter(Boolean) : D.rv === 'تأیید پیمانکار' ? [['بررسی کارفرما', 'ارسال به کارفرما']] : []).filter(t => ckT(() => window.rvJumpOk(D.rv, t[0]), true));

  /* ---- حال سند در یک جمله و مهم‌ترین کار ---- */
  function ckdLead(D){
    const x = D.now, l = x && routeLate(x), k = D.k, r = D.r, red = t => '<i class="r">' + t + '</i>', left = x && x.lim != null && x.days != null ? x.lim - x.days : null;
    const w = x ? (x.names && x.names.length ? x.names.filter(n => !(x.done || []).some(d => nameKey(d) === nameKey(n)))[0] || x.names[0] : x.who) : '', at = x ? (x.k === 'td' ? 'اصلاح ' : '') + (w ? 'نزد ' + esc(w) : esc(x.work)) + (x.days ? '، ' + toFa(x.days) + ' روز' : x.days === 0 ? '، از امروز' : '') : '', tm = !x ? '' : l ? red(toFa(l) + ' روز گذشته از مهلت') : left != null ? (left ? toFa(left) + ' روز مهلت دارد' : 'مهلت امروز است') : '';
    if(D.cx) return ckeLead('کنسل شده', 'گردش این سند بسته است', ckdBs([ckdRf(D, 'تغییر وضعیت')]));
    if(k === 'minute') return ckeLead(mnDone(r) ? 'انجام شد' : at || 'منتظر انجام', mnDone(r) ? ckDay(pick(r, AD.mDoneDate)) : tm, ckdBs([D.ed && ckBtn(mnDone(r) ? 'بازکردن دوباره' : 'انجام شد', ' data-ckdmn', !mnDone(r)), !mnDone(r) && ckdNudge(D)]));
    if(k === 'letter') return ckeLead(x ? at : ltrDirOf(r) === 'دریافتی' ? 'رسیدگی شد' : 'ارسال شد', x ? tm : ckDay(admSentDate(k, r)), ckdBs([x && D.ed && ckBtn(ltrDirOf(r) === 'دریافتی' ? 'رسیدگی شد' : 'ارسال شد', ' data-ckdlt', 1), x && ckdNudge(D, !D.ed)]));
    if(k === 'design'){ const st = dsStOf(r), nx = dsNextOf(st), bad = x && x.k === 'td'; return ckeLead(x ? at : st ? esc(st) : 'گردش ثبت نشده', x ? tm : ckDay((D.R.filter(y => y.st === 'ok').pop() || {}).to), !D.ed ? ckdBs([x && ckdNudge(D, 1)]) : ckdBs([bad ? ckBtn('رویژن تازه', ckdAt('dsrev', D), 1) : st !== 'برای اجرا' ? ckBtn(nx && nx.t || 'ثبت مرحله', ckdAt('dsstep', D) + (nx && nx.st ? ' data-dsto="' + esc(nx.st) + '"' : ''), 1) : '', l && ckdNudge(D)])); }
    if(D.draft){ const n = D.need.filter(y => !y[0]).length; return ckeLead(n ? toFa(n) + ' مورد مانده تا ارسال' : 'آمادهٔ ارسال', 'پیش‌نویس', ckdBs([n ? ckdEdB(D, 'تکمیل', 1) : ckdRf(D, 'ارسال برای بررسی', 1), n && ckdRf(D, 'ارسال')])); }
    if(k === 'statement' && D.full) return ckeLead('پرداخت شد', ckdTm(D.paid) + (payLastDate(r) ? '، ' + ckDay(payLastDate(r)) : ''));
    if(k === 'statement' && x && x.k === 'pay') return ckeLead(D.paid > 0 && D.amt ? ckPc(D.paid / D.amt * 100) + ' پرداخت شد' : 'آمادهٔ پرداخت', (x.days ? toFa(x.days) + ' روز از تأیید' : 'امروز تأیید شد') + (l ? '، ' + red(toFa(l) + ' روز دیر') : ''), ckdBs([D.ed && ckBtn('ثبت پرداخت', ckdAt('pay', D), 1), l && ckdNudge(D, !D.ed)]));
    if(k === 'contract' && !x){ const E = D.E; return ckeLead(!E ? 'تأیید و ابلاغ شد' : E.done ? 'کار این قرارداد تمام شد' : E.over ? red(toFa(E.over) + ' روز از پایان گذشته') : E.left ? toFa(E.left) + ' روز تا پایان' : 'امروز پایان قرارداد است', E && E.over && E.pen && !E.done ? 'جریمهٔ تأخیر تا امروز ' + ckdTm(E.pen) : E && E.done ? ckDay(E.doneAt) : D.amt ? ckdTm(D.amt) : '', ckdBs([E && E.over && !E.done && D.ed && ckBtn('اعلام تکمیل', ckdAt('ctendack', D), 1)])); }
    const mine = x && x.k === 'i' && (x.names || []).some(n => nameKey(n) === nameKey(D.me)) && !(x.done || []).some(n => nameKey(n) === nameKey(D.me)), wait = /^تأیید /.test(D.rv), nx = CKD_NX[D.rv], ok = nx && ckdHold(D), rv = D.rv === 'بررسی داخلی' && (x && x.names || []).some(n => nameKey(n) === nameKey(D.me));
    return ckeLead(wait ? esc(D.rv) + ' شد' : at || esc(D.rv), wait ? 'منتظر مرحلهٔ بعد' + (x && x.days ? '، ' + toFa(x.days) + ' روز' : '') : tm, ckdBs([mine && ckBtn('بررسی کردم', ' data-rvdid="' + esc(D.id) + '" data-rvkind="' + k + '"', 1), ok && !mine && ckdRes(nx[0], 'تأیید', 1), (ok || rv) && nx && ckdRes(nx[1], 'برگرداندن'), wait && ckdTo(D).map((t, i) => ckdRes(t[0], t[1], !i)).join(''), !nx && !wait && (D.ed && RJ_BACK[D.rv] ? ckdRes(RJ_BACK[D.rv], 'ارسال دوباره', 1) : ckdRf(D, 'ثبت نتیجه', 1)), ckdNudge(D, !mine && !ok && !rv)]));
  }

  /* ---- ستون کناری ---- */
  function ckdMoney(D, all){
    if(!D.amt) return D.k === 'statement' || D.k === 'contract' ? '<section>' + ckH('مبلغ') + '<p class="ckc-nt">مبلغ ثبت نشده</p></section>' : '';
    const r = D.r, ct = D.k === 'contract', T = ct ? ckT(() => ctTotalAmt(r)) : null, q = ct ? null : ckT(() => stqOf(r)), left = Math.max(0, D.amt - D.paid), S = ct ? D.rel.L.filter(x => x.g === 'st') : [], cl = S.reduce((t, x) => t + (moneyNum(pick(x.r, AD.sAmount)) || 0), 0), pd = ct ? Math.max(D.paid, S.reduce((t, x) => t + paidOf(x.r), 0)) : D.paid;
    return '<section>' + ckH('مبلغ', '', all ? '' : ckMore('جزئیات', 'pay')) + ckKv([[ct ? 'مبلغ قرارداد' : 'مبلغ درخواستی', ckdTm(D.amt)], T && T.add ? ['الحاقیه‌ها', (T.add > 0 ? '' : 'کاهش ') + ckdTm(Math.abs(T.add))] : null, q && q.meas ? ['طبق متره', ckdTm(q.meas), q.over] : null, ct && S.length ? ['صورت وضعیت شده', ckdTm(cl)] : null, ['پرداخت‌شده', pd ? ckdTm(pd) : 'هنوز نه'], pd && !ct && left ? ['مانده', ckdTm(left)] : null, D.k === 'statement' && pick(r, AD.sType) ? ['نوع', esc(pick(r, AD.sType))] : null, ct ? ['پایان', D.E ? ckDay(D.E.end) : pick(r, AD.cEnd) ? ckDay(pick(r, AD.cEnd)) : '—', D.E && D.E.over && !D.E.done] : null].filter(Boolean)) + '</section>';
  }
  function ckdFiles(D){ const L = D.F, ad = D.k === 'design' ? (D.ed ? ' data-dsfiles="' + esc(D.id) + '"' : '') : D.up ? ' data-ckcgo="files"' : '';
    return '<section' + (L.length ? ' data-fvl="' + esc(L.map(a => a.full).join('\n')) + '" data-fvtitle="' + esc(D.name) + '"' : '') + '>' + ckH('فایل‌ها', L.length > 3 ? toFa(L.length) + ' فایل' : '', ad ? '<button type="button" class="ckc-lk"' + ad + '>' + (L.length ? 'افزودن' : 'افزودن فایل') + '</button>' : L.length > 3 && D.k !== 'design' ? ckMore('همه', 'files') : '') + (L.length ? L.slice(0, 3).map(ckdFile).join('') : '<p class="ckc-nt">فایلی پیوست نشده</p>') + '</section>'; }
  const ckdFile = (a, i) => { const im = wsImgFull(a); return '<button type="button" class="ckd-f" data-fv="' + i + '"><i>' + (im || icon('file-text')) + '</i><span><b><bdi>' + esc(a.name || 'فایل') + '</bdi></b><small>' + esc(a.note || String(a.ext || '').toUpperCase()) + '</small></span></button>'; };
  const ckdRelRow = x => { const s = ckdStT(x.k, x.r), m = x.k === 'statement' ? moneyNum(pick(x.r, AD.sAmount)) : x.k === 'contract' ? moneyNum(pick(x.r, AD.cAmount)) : 0; return '<button type="button" class="ckd-f" data-ckdgo="' + x.k + '¦' + esc(x.id) + '"><i>' + icon(CKD_IC[x.k]) + '</i><span><b>' + esc(ckdTitle(x.k, x.r)) + '</b><small>' + [esc(ckT(() => dhName(x.k, x.r), '')), m ? ckdTm(m) : '', esc(s)].filter(Boolean).join('، ') + '</small></span></button>'; };
  const ckdRelH = (D, n) => D.rel.L.length ? '<section>' + ckH('وابسته‌ها', '', D.rel.L.length > n && D.tabs.includes('rel') ? ckMore('همه', 'rel') : '') + ckCut('rl', D.rel.L, n, ckdRelRow) + '</section>' : '';
  const ckdSeen = D => { const h = ckT(() => docShareHtml(D.k, D.r), ''); return h ? '<section class="ckd-sh">' + ckH('چه کسانی می‌بینند') + h + '</section>' : ''; };
  /* وضعیت ابلاغ برای نامه، صورت وضعیت و قرارداد؛ منوی انتخابش همان منوی سریع دفتر فنی است (review-flow.js) */
  const ckdChip = (D, what, txt) => D.ed ? '<span class="chip-set ckd-ch"><button type="button" class="stat-chip live ckc-bt" data-fast="' + what + '" data-fkind="' + D.k + '" data-fid="' + esc(D.id) + '" title="تغییر">' + '<b>' + esc(txt) + '</b></button></span>' : esc(txt);
  const ckdB = v => '<bdi>' + esc(noFa(v)) + '</bdi>';
  function ckdSpec(D){
    const r = D.r, k = D.k, v = x => String(pick(r, x) || '').trim(), pn = n => n ? '<button type="button" class="ckc-lk" data-hrprof="' + esc(n) + '">' + esc(n) + '</button>' : '', nt = String(admNotify(k, r) || ''), loc = ckT(() => docLocOf(k, r), ''), dc = ckT(() => dcOfRow(k, r), ''), lm = k === 'letter' ? ckT(() => ltrCcOf(r).map(x => ccParse(x).label).join('، '), '') : '';
    const L = {statement: [['پیمانکار', pn(D.party)], ['شمارهٔ قرارداد', v(AD.sCno) && ckdB(v(AD.sCno))], ['تاریخ پرداخت', D.full && v(AD.sPayDate) && ckDay(v(AD.sPayDate))]],
      contract: [['طرف قرارداد', pn(D.party)], ['شماره', D.no && ckdB(D.no)], ['الحاقیه', v(AD.cAdd) && 'شمارهٔ ' + esc(toFa(v(AD.cAdd)))], ['شروع', v(AD.cStart) && ckDay(v(AD.cStart))]],
      letter: [['شماره', D.no && ckdB(D.no)], [ltrDirOf(r) === 'دریافتی' ? 'فرستنده' : 'گیرنده', pn(D.party)], ['رونوشت', esc(lm)]],
      design: [['شماره', D.no && ckdB(D.no)], ['رشته', esc(v(AD.dDisc))], ['طبقه', v(AD.dFloor) && (v(AD.dFloor) === 'ALL' ? 'کل ساختمان' : '<button type="button" class="ckc-lk" data-flr="' + esc(v(AD.dFloor)) + '">' + esc(floorLabel(v(AD.dFloor)) || v(AD.dFloor)) + '</button>')], ['محل', esc(v(AD.dZone))], ['نوع', esc(v(AD.dType))], ['طراح', pn(v(AD.dParty))]],
      minute: [['جلسه', esc(noFa(v(AD.mSubject)))], ['تاریخ جلسه', v(AD.mMeet) && ckDay(v(AD.mMeet))], ['بند', D.no && toFa(D.no)], ['موعد', v(AD.mDate) && ckDay(v(AD.mDate))]]}[k];
    return ckSec('مشخصات', L.concat([['ابلاغ', k !== 'design' && k !== 'minute' && (nt || D.ed) && ckdChip(D, 'notify', notifyLabel(nt) || 'ثبت نشده')], ['مسئول پیگیری', D.own && k !== 'minute' && pn(D.own)], ['محل بایگانی', loc && esc(toFa(loc))], ['کد سند', dc && dc !== D.no && '<bdi dir="ltr">' + esc(dc) + '</bdi>'], ['برچسب', D.rel.tags.length && D.rel.tags.map(esc).join('، ')]]));
  }
  function ckdLast(D){ const L = D.cm, c = L.slice().sort((a, b) => String(pick(a, N.time)).localeCompare(String(pick(b, N.time)))).pop(); if(!c) return '';
    const w = String(pick(c, N.from) || ''); return '<section>' + ckH('آخرین نظر', '', ckMore(L.length > 1 ? 'همهٔ ' + toFa(L.length) + ' نظر' : 'پاسخ', 'cm')) + '<div class="ckd-c"><span class="av">' + ckpAv(w) + '</span><div><b>' + esc(w) + '</b><small>' + ckDay(pick(c, N.date) || stampFa(pick(c, N.time))) + '</small><p>' + esc(pick(c, N.msg) || '') + '</p></div></div></section>'; }
  /* «برای پرداخت»: چیزهایی که پیش از پرداخت باید درست باشد */
  function ckdPayNeed(D){ if(D.k !== 'statement' || D.full || D.draft) return ''; const ct = D.rel.L.find(x => x.g === 'ct'), cok = ct && String(effectiveReview(ct.r) || '') === 'تایید شده', q = ckT(() => stqOf(D.r)), ok = !!(D.now && D.now.k === 'pay');
    const L = [[D.F.length > 0, 'مدرک صورت وضعیت', D.F.length ? toFa(D.F.length) + ' فایل' : 'پیوست نشده', D.up && ['افزودن', ' data-ckcgo="files"']], [cok, 'قرارداد تأییدشده', ct ? (cok ? 'تأیید شده' : ckdStT('contract', ct.r)) : 'قراردادی با این شماره نیست', ct && ['دیدن', ' data-ckdgo="contract¦' + esc(ct.id) + '"']], q ? [!q.over, 'مبلغ با متره', q.over ? toFa(q.pct) + '٪ بیشتر از متره' : 'با متره می‌خواند'] : null, [ok, 'تأیید کارفرما', ok ? 'گرفته شد' : 'هنوز نه']].filter(Boolean);
    return '<section>' + ckH('برای پرداخت', toFa(L.filter(x => x[0]).length) + ' از ' + toFa(L.length)) + L.map(ckeChk).join('') + '</section>'; }
  function ckdNote(D){ const r = D.r, t = String((D.k === 'statement' ? pick(r, AD.sNote) : D.k === 'contract' ? pick(r, AD.cSubject) : D.k === 'design' ? exact(r, 'توضیحات') : D.k === 'minute' ? pick(r, AD.mText) : '') || '').trim(); if(!t || D.k === 'contract' && t === String(pick(r, AD.cTitle) || '').trim() || D.k === 'minute' && t.length <= 140) return '';
    return '<section>' + ckH({contract: 'موضوع قرارداد', minute: 'متن بند'}[D.k] || 'توضیح') + '<p class="ckd-tx">' + esc(noFa(t)) + '</p></section>'; }

  /* ---- نمای کلی ---- */
  function ckdAll(){
    const D = ckc.D, side = ckdSeen(D);
    if(D.draft){ const n = D.need.filter(x => x[0]).length;
      return ckpG(ckdLead(D) + dhRoute(D) + '<section>' + ckH('پیش از ارسال', toFa(n) + ' از ' + toFa(D.need.length)) + D.need.map(x => ckeChk([!!x[0], x[1], x[0] ? noFa(x[2]) : x[2] || 'ثبت نشده', x[3] === 'file' ? D.up && ['افزودن', ' data-ckcgo="files"'] : D.ed && ['ثبت', ' data-ckded']])).join('') + '</section>' + (ckT(() => dhCount(D.k, D.r).n, 0) > (D.k === 'contract' ? 0 : 1) ? dhTable(D) : '') + ckdNote(D) + ckdLast(D), ckdMoney(D) + ckdSpec(D) + ckdRelH(D, 3) + ckdFiles(D) + side); }
    if(D.k === 'design') return ckpG(ckdLead(D) + dhRoute(D) + ckdRevs(D) + ckdNote(D) + ckdLast(D), ckdSpec(D) + ckdRelH(D, 3) + ckdFiles(D) + side);
    if(D.k === 'letter' || D.k === 'minute') return ckpG(ckdLead(D) + dhRoute(D) + ckdNote(D) + ckdLast(D), ckdSpec(D) + ckdRelH(D, 4) + (D.k === 'minute' && !D.F.length ? '' : ckdFiles(D)) + side);
    return ckpG(ckdLead(D) + dhRoute(D) + dhTable(D) + ckdPaid(D, 3) + ckdNote(D) + ckdLast(D), ckdMoney(D) + ckdPayNeed(D) + ckdSpec(D) + ckdRelH(D, 3) + ckdFiles(D) + side);
  }

  /* ---- رویژن‌های نقشه ---- */
  const ckdRvSt = v => { const L = (v.log || []).filter(x => x && x.st); return L.length ? L[L.length - 1] : {}; }, ckdRvC = s => s ? {ok: 'g', bad: 'r'}[dsTone(s)] || '' : '';
  function ckdRevs(D){ const n = D.revs.length; if(n < 2) return ''; return '<section>' + ckH('رویژن‌ها', toFa(n) + ' رویژن', ckMore('همه', 'rev')) + '<div class="ckd-rv">' + D.revs.map((v, i) => [v, i]).reverse().slice(0, 3).map(([v, i]) => { const F = attachList(dsRevFiles(D.r, D.revs, i)), im = F.map(wsImgFull).find(Boolean), s = ckdRvSt(v);
    return '<button type="button" class="' + (i === n - 1 ? 'on' : '') + '" data-ckcgo="rev"><span class="ri">' + (im || icon('compass')) + '</span><span class="rt"><b>رویژن ' + esc(noFa(v.rev)) + '</b><small>' + [ckDay(s.d || v.date), esc(s.st || '')].filter(Boolean).join('، ') + '</small>' + (v.note ? '<small>' + esc(v.note) + '</small>' : '') + '</span></button>'; }).join('') + '</div></section>'; }
  function ckdRevTab(){ const D = ckc.D, n = D.revs.length;
    return '<div class="ckc-m">' + ckeLead(toFa(n) + ' رویژن', '', ckdBs([D.ed && ckBtn('رویژن تازه', ckdAt('dsrev', D), 1), D.ed && ckBtn('ثبت رویژن قبلی', ckdAt('dspast', D))])) + D.revs.map((v, i) => [v, i]).reverse().map(([v, i]) => { const cur = i === n - 1, s = ckdRvSt(v), F = attachList(dsRevFiles(D.r, D.revs, i)), S = dsSegs(v, cur).map((x, j) => Object.assign({}, x, {at: ((v.log || []).filter(y => y && y.st)[j] || {}).at || ''})), cy = ckT(() => dsCycleDays(v, cur)), gp = ckT(() => dsGapDays(D.revs, i));
      return '<section class="ckd-v"' + (F.length ? ' data-fvl="' + esc(F.map(a => a.full).join('\n')) + '" data-fvtitle="' + esc(D.name + '، رویژن ' + v.rev) + '"' : '') + '>' + ckH('رویژن ' + esc(noFa(v.rev)), '<em class="' + ckdRvC(s.st) + '">' + esc(s.st || 'بدون گردش') + '</em>' + (cy != null ? '، ' + toFa(cy) + ' روز گردش' : '') + (gp ? '، ' + toFa(gp) + ' روز اصلاح پیش از آن' : ''), D.ed ? '<span class="ckc-hb">' + (cur ? '<button type="button" class="ckc-lk"' + ckdAt('dsedit', D) + '>اصلاح مرحله</button>' : '') + '<button type="button" class="ckc-lk"' + ckdAt('dsfiles', D) + ' data-dsri="' + i + '">افزودن فایل</button></span>' : '')
        + (v.note ? '<p class="ckd-tx">' + esc(noFa(v.note)) + '</p>' : '') + (S.length ? '<div class="ckd-sg">' + S.map(x => '<div><b>' + esc(x.st) + '</b><span>' + esc([x.at || x.by, x.note].filter(Boolean).join('، ')) + '</span><small>' + ckDay(x.from) + '</small><em>' + (x.days ? toFa(x.days) + ' روز' : '') + '</em></div>').join('') + '</div>' : '') + (F.length ? '<div class="ckd-fs">' + F.map(ckdFile).join('') + '</div>' : '')
        + '<div class="crs" data-crs="' + esc(D.id) + '" data-crsrev="' + esc(v.rev) + '"></div></section>'; }).join('') + '</div>'; }

  /* ---- مبلغ و پرداخت ---- */
  function ckdPaid(D, n){ if(D.k !== 'statement') return ''; const L = payLogOf(D.r); if(!L.length) return '';
    return '<section>' + ckH('پرداخت‌ها', toFa(L.length) + ' پرداخت') + ckCut('py', L.slice().reverse(), n, e => ckRow('wallet', '', ckdTm(moneyNum(e.amount)), [ckDay(e.date), esc(e.by || ''), e.final ? 'تسویه' : ''].filter(Boolean).join('، '))) + '</section>'; }
  function ckdPayTab(){
    const D = ckc.D, r = D.r, ct = D.k === 'contract', S = ct ? D.rel.L.filter(x => x.g === 'st') : [], pc = D.amt ? Math.min(100, D.paid / D.amt * 100) : 0;
    if(!ct) return ckpG(ckeLead(D.full ? D.amt && D.paid < D.amt ? 'تسویه شد' : 'پرداخت شد' : D.paid && D.amt ? ckPc(pc) + ' پرداخت شد' : 'هنوز پرداختی نیست', D.amt ? ckdTm(D.paid || 0) + ' از ' + ckdTm(D.amt) : 'مبلغ ثبت نشده', ckdBs([D.ed && !D.full && D.amt && ckBtn(D.paid ? 'پرداخت تازه' : 'ثبت پرداخت', ckdAt(D.paid ? 'paynew' : 'pay', D), 1), D.ed && D.paid && ckdEdB(D, 'اصلاح پرداخت‌ها')])) + (D.amt ? ckBar(pc) + '<div class="ckd-gp"></div>' : '') + (ckdPaid(D, 20) || ckNone('پرداختی ثبت نشده', 'هر پرداخت با تاریخ و مبلغ خودش این‌جا می‌آید.')), ckdMoney(D, 1) + (D.ed && D.amt ? '<section>' + ckH('وضعیت پرداخت') + ckdChip(D, 'pay', pick(r, AD.sPayStatus) || 'ثبت نشده') + '</section>' : '') + ckdPayNeed(D));
    const cl = S.reduce((t, x) => t + (moneyNum(pick(x.r, AD.sAmount)) || 0), 0), pd = S.reduce((t, x) => t + paidOf(x.r), 0), am = ckT(() => window.ctAmdBlockHtml(r), '');
    return '<div class="ckc-m">' + ckeLead(D.amt ? ckdTm(D.amt) : 'مبلغ ثبت نشده', D.amt && cl ? ckPc(cl / D.amt * 100) + ' صورت وضعیت شده، ' + ckPc(pd / D.amt * 100) + ' پرداخت شده' : '', ckdBs([D.ed && !String(pick(r, AD.cAdd) || '').trim() && ckBtn('الحاقیهٔ تازه', ckdAt('ctaddend', D))])) + (D.amt && cl ? ckBar(cl / D.amt * 100) + '<div class="ckd-gp"></div>' : '')
      + '<section>' + ckH('صورت وضعیت‌های این قرارداد', S.length ? toFa(S.length) + ' صورت وضعیت' : '', ckCan.doc('statement') && D.ed ? '<button type="button" class="ckc-lk" data-ckcnew="statement">صورت وضعیت تازه</button>' : '') + (S.length ? ckCut('cs', S.slice().sort((a, b) => (+toEn(ckdNo('statement', b.r)) || 0) - (+toEn(ckdNo('statement', a.r)) || 0)), 12, x => { const m = moneyNum(pick(x.r, AD.sAmount)), p = paidOf(x.r), c = ckdState('statement', x.r); return '<button type="button" class="ckd-s" data-ckdgo="statement¦' + esc(x.id) + '"><span><b>صورت وضعیت ' + esc(noFa(ckdNo('statement', x.r))) + '</b><small>' + ckDay(admSentDate('statement', x.r)) + '</small></span><span><b>' + (m ? ckdTm(m) : '—') + '</b><small>' + (p ? 'پرداخت‌شده ' + ckdTm(p) : 'پرداخت نشده') + '</small></span><em class="' + c + '">' + esc(ckdStT('statement', x.r)) + '</em></button>'; }) : ckNone('صورت وضعیتی با این شمارهٔ قرارداد ثبت نشده', 'هر صورت وضعیت که همین شمارهٔ قرارداد را داشته باشد، خودکار این‌جا می‌آید.')) + '</section>' + (am ? '<section class="ckd-am">' + am + '</section>' : '') + '</div>';
  }

  /* ---- فایل‌ها، وابسته‌ها، نظرها، تاریخچه ---- */
  const ckdFileTab = () => { const D = ckc.D; return '<div class="ckc-m ckd-ft">' + (fileSecHtml(pick(D.r, AD.link), {kind: D.k, id: D.id, canAdd: D.up, title: D.name}) || ckNone('فایلی پیوست نشده', '')) + '</div>'; };
  function ckdRelTab(){ const D = ckc.D, G = [['ref', 'سندهایی که این سند به آن‌ها ارجاع داده'], ['back', D.k === 'letter' ? 'سندهایی که به این نامه ارجاع داده‌اند' : 'سندهایی که به این سند ارجاع داده‌اند'], ['ct', 'قرارداد'], ['st', 'صورت وضعیت‌ها']], h = G.map(([g, t]) => { const L = D.rel.L.filter(x => x.g === g); return L.length ? '<section>' + ckH(t, toFa(L.length) + ' سند') + ckCut('r' + g, L, 12, ckdRelRow) + '</section>' : ''; }).join('');
    return '<div class="ckc-m">' + (h || ckNone('سند وابسته‌ای ندارد', 'در ویرایش سند، بخش «برچسب و پیوست اسناد»، نامه یا نقشهٔ مربوط را انتخاب کنید تا از هر دو طرف دیده شود.', ckdEdB(D, 'انتخاب سند وابسته', 1))) + (h && D.ed ? '<div class="ckc-ac">' + ckdEdB(D, 'افزودن سند وابسته') + '</div>' : '') + '</div>'; }
  const ckdCmTab = () => { const D = ckc.D; return ckpG('<div class="ckd-cm"><div class="cm-panel" data-cmp="' + D.k + CM_SEP + esc(D.id) + '" data-title="' + esc(D.name) + '" data-owner="' + esc(D.own) + '"></div></div>', ckdSpec(D) + ckdSeen(D)); };
  /* زمان هر مرحله: جمع روزها، با هر چند بار که سند به آن مرحله برگشته */
  function ckdSpan(D){ const M = new Map(); D.R.forEach(x => { if(x.days == null || x.k === 'n') return; const y = M.get(x.work) || {n: 0, c: 0}; y.n += x.days; y.c++; M.set(x.work, y); });
    return ckSec('زمان هر مرحله', Array.from(M, ([w, y]) => [w + (y.c > 1 ? '، ' + toFa(y.c) + ' بار' : ''), y.n ? toFa(y.n) + ' روز' : 'همان روز'])); }
  function ckdLog(){
    const D = ckc.D, r = D.r, E = [], put = (d, t, s, ic) => { const n = normDate(toEn(String(d || ''))); if(n && t) E.push({d: n, t, s: s || '', ic: ic || 'check'}); };
    if(D.k === 'design') D.revs.forEach(v => (v.log || []).forEach(x => x && x.st && put(x.d, esc(x.st) + '، رویژن ' + esc(noFa(v.rev)), esc([x.at || x.by, x.note].filter(Boolean).join('، ')), dsIsFinal(x.st) ? (ckdRvC(x.st) === 'r' ? 'x' : 'check') : 'path')));
    else stageLogOf(r).forEach(e => { if(!e) return; const by = esc(e.by || '');
      if(e.type === 'pay') put(e.date, ckdTm(moneyNum(e.amount)) + ' پرداخت شد', by, 'wallet'); else if(e.type === 'due') put(e.date, e.due ? 'موعد «' + esc(dueStT(D.k, e.st)) + '» ' + ckDay(e.due) + ' شد' : 'موعد «' + esc(dueStT(D.k, e.st)) + '» برداشته شد', by + (e.note ? '، ' + esc(e.note) : ''), 'calendar-blank');
      else if(e.type === 'rv-start') put(e.date, 'بررسی داخلی به ' + esc((e.who || []).join('، ')) + ' سپرده شد', by, 'users'); else if(e.type) return; else if(e.t === 'notify') put(e.date, 'ابلاغ: ' + esc(notifyLabel(e.to)), by, 'paper-plane-tilt'); else if(e.to) put(e.date, esc(e.to), by + (e.rj && e.rj.why ? '، ' + esc(e.rj.why) : ''), /^رد/.test(e.to) ? 'x' : 'path'); });
    if(!E.length || D.k !== 'design') D.R.filter(x => x.k === 'n' && x.from).forEach(x => put(x.from, esc(x.work), esc(x.who), 'upload-simple')); if(D.k === 'minute' && mnDone(r)) put(pick(r, AD.mDoneDate), 'انجام شد', esc(pick(r, AD.mOwner) || ''));
    D.cm.forEach(c => put(pick(c, N.date) || stampFa(pick(c, N.time)), 'نظر ' + esc(pick(c, N.from) || ''), esc(String(pick(c, N.msg) || '').slice(0, 120)), 'chat-circle'));
    const H = String(pick(r, AD.hist) || '').split('،').map(x => x.trim()).filter(Boolean); E.sort((a, b) => dayKey(b.d).localeCompare(dayKey(a.d)));
    return ckpG((E.length ? ckTl(E) : ckNone('هنوز رویدادی ثبت نشده', '')) + (H.length ? '<section>' + ckH('به‌روزرسانی‌های قدیمی') + '<p class="ckc-nt">' + H.map(x => esc(toFa(x))).join('، ') + '</p></section>' : ''), ckdSpan(D) + (ckT(() => isAdminUser(), false) ? '<section>' + ckH('تغییر مشخصات') + '<p class="ckc-nt ckd-hn">چه کسی کدام فیلد را عوض کرده</p>' + ckBtn('دیدن تغییرها', ' data-dochist="' + D.k + '|' + esc(D.id) + '" data-dochist-t="' + esc(D.name) + '"') + '</section>' : ''));
  }

  /* ---- سرصفحه و کارها ---- */
  CKC_KIND.doc = {lead: ckdLead, ty: 'dst', who: 'سند', ph: '', pnt: {own: '.cm-panel, .crs'}, data: ckdData, open: k => { const i = k.indexOf('¦'); ckdOpen(k.slice(0, i), k.slice(i + 1)); },
    tabs: [['all', 'نمای کلی'], ['rev', 'رویژن‌ها'], ['files', 'فایل‌ها'], ['pay', 'مبلغ و پرداخت'], ['rel', 'وابسته‌ها'], ['cm', 'نظرها'], ['log', 'تاریخچه']],
    view: {all: ckdAll, rev: ckdRevTab, files: ckdFileTab, pay: ckdPayTab, rel: ckdRelTab, cm: ckdCmTab, log: ckdLog},
    sub: D => [D.k === 'statement' || D.k === 'contract' ? D.party : D.k === 'design' ? [D.no && noFa(D.no), pick(D.r, AD.dDisc)].filter(Boolean).join('، ') : D.k === 'letter' ? 'نامهٔ ' + ltrDirOf(D.r) + (D.no ? ' ' + noFa(D.no) : '') : noFa(pick(D.r, AD.mSubject) || ''), D.amt ? ckdTm(D.amt) : D.k === 'letter' ? D.party : '', D.cx ? 'کنسل شده' : ckdStT(D.k, D.r)],
    act: D => (D.F.length ? '<span class="ckd-o" data-fvl="' + esc(D.F.map(a => a.full).join('\n')) + '" data-fvtitle="' + esc(D.name) + '"><button type="button" class="ckc-bt pr" data-fv="0">' + icon('file-text') + 'دیدن سند</button></span>' : D.up ? ckAct('افزودن فایل', 'upload-simple', D.k === 'design' ? ckdAt('dsfiles', D) : ' data-ckcgo="files"', 1) : '') + (D.id ? ckAct('نظر' + (D.cm.length ? ' ' + toFa(D.cm.length) : ''), 'chat-circle', ' data-ckcgo="cm"') : ''),
    menu: D => { const M = [], id = esc(D.id), t = esc(D.name), a = attachList(pick(D.r, AD.link)).find(x => x.src !== 's3');
      if(D.ed) M.push(['pencil-simple', 'ویرایش', ' data-ckded']); if(D.ed && (D.k === 'statement' || D.k === 'contract')) M.push(['path', 'گردش و مسئولین بررسی', ' data-rfopen="' + id + '" data-rfkind="' + D.k + '"']);
      if(D.ed && D.k === 'design') M.push(['plus', 'رویژن تازه', ckdAt('dsrev', D)], ['pencil-simple', 'اصلاح همین مرحله', ckdAt('dsedit', D)]); if(D.ed && D.k === 'contract' && !String(pick(D.r, AD.cAdd) || '').trim()) M.push(['file-plus', 'الحاقیهٔ تازه', ckdAt('ctaddend', D)]);
      M.push(['share-network', 'اشتراک‌گذاری', ' class="cm-share" data-share-title="' + t + '" data-share-body="' + esc(ckT(() => admShareText(D.k, D.r, D.no, D.party), '')) + '" data-share-files="' + esc(admFilesTxt(D.k, D.r)) + '" data-share-link="' + esc((a && a.url) || '') + '" data-share-party="' + esc(D.party) + '"']);
      M.push(['bell', 'یادآوری', ' data-nudge-to="' + esc(D.own || (nameKey(D.by) !== nameKey(D.me) ? D.by : '')) + '" data-nudge-kind="' + D.k + '" data-nudge-id="' + id + '" data-nudge-title="' + t + '"'], ['chat-circle', 'گفت‌وگو دربارهٔ سند', ' data-umdisc="' + D.k + '|' + id + '"']);
      if(ckT(() => window.extIsExt(), false)) M.push(['pencil-simple', 'پیشنهاد اصلاح', ' data-sugsend="' + id + '" data-sugkind="' + D.k + '" data-sugtitle="' + t + '"']); M.push(['list', 'دیدن در فهرست', ' data-ckdlist']); if(D.ed) M.push(['trash', 'حذف', ' data-ckddel']); return D.id ? M : []; },
    /* نظرها در کادر خودشان ساخته می‌شوند تا نوشتهٔ نیمه‌کاره با تازه شدن کارت از دست نرود */
    after(b){ const p = b.querySelector('.ckd-cm .cm-panel'); if(p && !p.firstChild) cmRedraw(p, ckc.D.k, ckc.D.id); if(b.querySelector('.crs')) ckT(() => crsPaintAll()); },
    load(me, live){ loadComments(false).then(() => { if(live()) ckdSync(); }).catch(() => {}); if(me.D.k === 'statement') ckT(() => stqEnsure()); },
    click(q, me, back){ let b; const D = me.D;
      if((b = q('[data-ckdgo]'))){ back(); CKC_KIND.doc.open(b.dataset.ckdgo); return 1; }
      if(ckdDo(D, q)) return 1; if(q('[data-ckddel]')){ ckdEdit(D, 'del'); return 1; }
      if(q('[data-ckdlist]')){ back(); gotoAdminItem(D.k, D.id, '', 'list'); return 1; }
      if((b = q('[data-hrprof], [data-flr], [data-ctcedit]'))){ ckcNav(me.bg); return 0; } return 0; }};
  /* کارهای یک‌لمسی سند: در کارت و در پنل بازشوی فهرست (doc-list.js) یکی است */
  function ckdDo(D, q){ let b;
    if(q('[data-ckded]')){ ckdEdit(D, 'edit'); return 1; }
    if((b = q('[data-ckdst]'))){ ckdStep(D, b.dataset.ckdst, b); return 1; }
    if((b = q('[data-ckdmn]'))){ ckdPatch(D, mnDone(D.r) ? {'انجام شده': false, 'تاریخ تکمیل': ''} : {'انجام شده': true, 'تاریخ تکمیل': todayShamsi()}, b, mnDone(D.r) ? 'دوباره باز شد' : 'انجام شد'); return 1; }
    if((b = q('[data-ckdlt]'))){ ckdPatch(D, {'وضعیت ابلاغ': 'برون‌سازمانی'}, b, 'ثبت شد'); return 1; } return 0; }
  async function ckdPatch(D, V, b, t){ if(b) b.disabled = true; const ok = await sendAction({action: 'update', target: D.k, id: D.id, values: V}); if(b) b.disabled = false;
    if(!ok){ showDialog('err', 'ثبت نشد', lastServerError || 'اتصال را بررسی کنید و دوباره بزنید.'); lastServerError = ''; return; } Object.keys(V).forEach(k => setCell(D.r, k, V[k])); clearNetCache(); if(t) shrToast(t); ckdSync(); setTimeout(loadAdmin, 350); }

  /* ویرایش و حذف همان فرم و همان راه دفتر فنی است (long-lists.js)؛ فرم روی کارت باز می‌شود و کارت زیرش می‌ماند */
  function ckdEdit(D, how){ let h = document.getElementById('ckdEd'); if(h) h.remove(); h = document.createElement('div'); h.id = 'ckdEd'; h.className = 'adm-host';
    h.innerHTML = '<div class="rv adm-k adm-' + D.k + '" data-id="' + esc(D.id) + '" data-scope="admin" data-target="' + D.k + '"><button type="button" data-edit="' + esc(D.id) + '" hidden></button><button type="button" data-del="' + esc(D.id) + '" hidden></button></div>'; document.body.appendChild(h); wireAdminNew(h); h.querySelector('[data-' + how + ']').click(); }

  /* ---- باز کردن و تازه ماندن ---- */
  const ckdIs = k => !!CKD_TABS[k];
  /* true یعنی سند پیدا شد و کارتش باز است */
  function ckdOpen(kind, id, tab){ id = String(id || ''); if(!ckdIs(kind) || !id || !ckdRow(kind, id)) return false; const r = ckdRow(kind, id);
    if(!docRowOk({kind, row: r})) return false; ckT(() => markAlertCards('#adminView')); ckcOpen(kind + '¦' + id, tab, 'doc'); return true; }
  window.ckdOpen = ckdOpen;
  function ckdSync(kind, id){ const me = ckc; if(!me || !me.bg.isConnected || me.kind !== CKC_KIND.doc) return; if(kind && (me.D.k !== kind || me.D.id !== String(id))) return;
    if(me.bg.querySelector('.fsec.busy, .fs-done, .cm-editbox, .sc-menu')){ clearTimeout(me.sy); me.sy = setTimeout(ckdSync, 900); return; }
    /* سندی که دیگر در فهرست نیست حذف شده یا از دسترس کاربر بیرون رفته */
    if(adminLoaded && !(adminAll || []).some(x => x.kind === me.D.k && String(pick(x.row, AD.id)) === me.D.id)){ me.bg.querySelector('[data-ctx]').click(); return; }
    me.D = ckdData(me.D.key); ckpTop(me); ckPaint(); }
