  /* ====== ۱) متره و برآورد ====== */
  function mqEstHtml(){
    const ed = qtCanE(), D = mqDiscs(), L = mq.loc;
    if(mq.dsc && !mq.d.has(mq.dsc)) mq.dsc = '';
    let h = '<div class="mq-top">' + mqDiscSel('data-mqdsc="1"', mq.dsc) + mqLocBar() + '</div>';
    if(!D.length) return h + mqEmpty('اول تخصص‌ها و ردیف‌های فهرست بها را تعریف کنید', 'تخصص‌ها به تفکیک رشته (ابنیه، تأسیسات مکانیکی، برقی، محوطه) با ردیف‌های رایجشان آماده‌اند. <button type="button" class="mq-lk" data-mqcatopen="1">انتخاب از الگوی تخصص‌ها</button>');
    /* بی‌تخصص: خلاصهٔ همهٔ تخصص‌ها در محل انتخابی */
    if(!mq.dsc){
      let tot = 0; const C = D.map(d => { const R = mqRecs(d.id, L); let a = 0; R.forEach(r => { a += mqRecQ(r) * mqPrice(d.id, r.i, ''); }); tot += a;
        return '<button type="button" class="mq-dc" data-mqpickd="' + esc(d.id) + '"><b>' + esc(d.n || 'بی‌نام') + '</b><small>' + toFa((d.it || []).length) + ' ردیف فهرست · ' + toFa(R.length) + ' متره</small><u>' + (a ? qtMoney(a) + ' <i>ریال</i>' : '<i>بدون متره</i>') + '</u></button>'; });
      return h + mqKpi([['برآورد کل ' + esc(mqLocLb(L)), tot ? qtMoney(tot) : '—', 'ریال'], ['تخصص‌ها', toFa(D.length), ''], ['متره‌های ثبت‌شده', toFa(mqRecs('', L).length), 'ردیف × محل']])
        + '<div class="mq-dcs">' + C.join('') + '</div>';
    }
    const d = mq.d.get(mq.dsc), its = d.it || [], R = mqRecs(mq.dsc, L);
    let tot = 0; R.forEach(r => { tot += mqRecQ(r) * mqPrice(mq.dsc, r.i, ''); });
    h += mqKpi([['برآورد ' + esc(d.n || ''), tot ? qtMoney(tot) : '—', 'ریال · ' + esc(mqLocLb(L))], ['ردیف‌های متره‌شده', toFa(new Set(R.map(r => r.i)).size) + ' از ' + toFa(its.length), ''], ['متره‌ها', toFa(R.length), 'ردیف × محل']]);
    if(!its.length) return h + mqEmpty('این تخصص هنوز ردیف فهرست بها ندارد', '<button type="button" class="mq-lk" data-mqtab="list">افزودن ردیف‌ها در فهرست بها</button>');
    /* کل پروژه: جدول خلاصهٔ هر ردیف به تفکیک طبقه (بی هزاران سطر) */
    if(!L.f){
      const F = spFloors();
      h += '<div class="mq-card"><div class="mq-ch"><b>خلاصهٔ ' + esc(d.n || '') + ' به تفکیک طبقه</b><small>برای ثبت یا دیدن سطرهای متره، طبقه را انتخاب کنید (یا روی یک طبقه بزنید).</small></div>'
        + '<div class="mq-tbl mq-sum"><div class="mq-tr mq-th"><span>ردیف فهرست بها</span><span>واحد</span><span>مقدار کل</span><span>بهای واحد</span><span>مبلغ</span><span>طبقه‌ها</span></div>'
        + its.map(it => { const RR = R.filter(r => String(r.i) === String(it.c)); const q = RR.reduce((t, r) => t + mqRecQ(r), 0), p = mqPrice(mq.dsc, it.c, '');
          const byF = new Map(); RR.forEach(r => byF.set(r.f || '', (byF.get(r.f || '') || 0) + mqRecQ(r)));
          return '<div class="mq-tr"><span class="mq-c-t"><b>' + esc(mqItLb(it)) + '</b></span><span>' + esc(qtU(it.u)) + '</span><span class="mq-c-n b">' + (q ? qtFmt(q) : '<i>—</i>') + '</span><span class="mq-c-n">' + (p ? qtMoney(p) : '<i>—</i>') + '</span><span class="mq-c-n b">' + (q && p ? qtMoney(q * p) : '<i>—</i>') + '</span>'
            + '<span class="mq-fls">' + (byF.size ? Array.from(byF.entries()).sort((a, b) => F.findIndex(x => x.key === a[0]) - F.findIndex(x => x.key === b[0])).map(([fk, v]) => '<button type="button" data-mqgof="' + esc(fk) + '">' + esc(fk ? mqFl(fk) : 'کل پروژه') + ' <b>' + qtFmt(v) + '</b></button>').join('') : '<i>هنوز متره نشده</i>') + '</span></div>'; }).join('') + '</div></div>';
      return h;
    }
    /* طبقه یا محل انتخاب شده: برگه‌های متره (هر ردیف فهرست بها در هر محل یک برگه) */
    const used = new Set(R.filter(r => r.f === L.f && (r.z || '') === (L.z || '') && (r.s || '') === (L.s || '')).map(r => String(r.i)));
    if(ed) h += '<div class="mq-addit"><label class="mq-f"><span>شروع متره در «' + esc(mqLocLb(L)) + '»</span><select data-mqnewrec="1" data-nons="1"><option value="">انتخاب ردیف فهرست بها…</option>'
      + its.map(it => mqOpt(it.c, mqItLb(it) + ' (' + qtU(it.u) + ')' + (used.has(String(it.c)) ? ' ✓' : ''), false)).join('') + '<option value="__new">+ ردیف کار تازه در این تخصص…</option></select></label><span class="mq-sv"></span>'
      + (mq.newIt ? '<div class="mq-newit"><label class="mq-f"><span>شرح ردیف کار تازه</span><input type="text" id="mqNiN" placeholder="مثلاً بلوک‌چینی دیوار جداکننده" autocomplete="off"></label>'
        + '<label class="mq-f sm"><span>واحد</span><select id="mqNiU" data-nons="1">' + QT_U.map(u => mqOpt(u, u, u === 'm²')).join('') + '</select></label>'
        + '<button type="button" class="mx-btn pri" data-mqnewit="1">افزودن و شروع متره</button><button type="button" class="mx-btn" data-mqnewitx="1">انصراف</button></div>' : '') + '</div>';
    if(!R.length) return h + mqEmpty('در این محل هنوز متره‌ای برای ' + esc(d.n || '') + ' ثبت نشده', ed ? 'از فهرست بالا ردیف فهرست بها را انتخاب کنید تا برگهٔ متره‌اش باز شود.' : '');
    
    R.sort((a, b) => its.findIndex(x => String(x.c) === String(a.i)) - its.findIndex(x => String(x.c) === String(b.i)) || String(a.z || '').localeCompare(String(b.z || ''), 'fa', {numeric: true}) || String(a.s || '').localeCompare(String(b.s || ''), 'fa'));
    h += R.map(r => mqRecHtml(r, ed)).join('');
    return h;
  }
  function mqRecHtml(r, ed){
    const it = mqItem(r.d, r.i), u = it ? qtU(it.u) : '', W = mqIsW(u), q = mqRecQ(r), p = mqPrice(r.d, r.i, ''), ro = !ed;
    const ln = r.ln || [];
    const head = W ? '<span>#</span><span>شرح / پروفیل</span><span>جهت / محل جزء</span><span>تعداد</span><span>طول (m)</span><span>عرض ورق</span><span>وزن واحد</span><span>مقدار (' + esc(u) + ')</span><span></span>'
      : '<span>#</span><span>شرح</span><span>جهت / محل جزء</span><span>تعداد</span><span>طول</span><span>عرض</span><span>ارتفاع</span><span>مقدار (' + esc(u) + ')</span><span></span>';
    let h = '<section class="mq-rec" data-mqrec="' + esc(r.id) + '"><div class="mq-rh"><span class="mq-rc">' + esc(it && it.c ? toFa(it.c) : '—') + '</span>'
      + '<span class="mq-rt"><b>' + esc(it ? it.n || '' : 'ردیف حذف شده از فهرست بها') + '</b><small>' + esc(mqLocLb(r)) + '</small></span>'
      + '<span class="mq-rq"><b data-mqrq="1">' + qtFmt(q) + '</b> <small>' + esc(u) + '</small></span>'
      + '<span class="mq-rp"><small>' + (p ? qtMoney(p) + ' ریال' : 'بی‌بها') + '</small><b data-mqra="1">' + (p && q ? qtMoney(q * p) : '—') + '</b></span>'
      + (ed ? '<span class="mq-ra"><button type="button" class="mq-ib" data-mqreccp="1" title="کپی به محل‌های دیگر">' + MQ_I.cp + '</button><button type="button" class="mq-ib dng" data-mqrecrm="1" title="حذف این متره">' + MQ_I.tr + '</button></span>' : '') + '</div>'
      + '<div class="mq-tbl mq-lt' + (W ? ' w' : '') + '"><div class="mq-tr mq-th">' + head + '</div>'
      + ln.map((x, i) => mqLineHtml(r, x, i, u, ro)).join('')
      + (ln.length ? '' : '<div class="mq-empty sm"><b>سطری ندارد</b><small>' + (W ? 'پروفیل‌ها را با تعداد و طول وارد کنید.' : 'سطر متره (تعداد × ابعاد) یا دیوارهای داده پایه اضافه کنید.') + '</small></div>') + '</div>'
      + (mq.pk && mq.pk.r === r.id ? mqPickHtml(r) : '')
      + (mq.cp && mq.cp.k === 'e' && mq.cp.id === r.id ? mqCopyHtml() : '')
      + (W ? '<details class="mq-stbl"><summary>جدول اشتال (وزن واحد پروفیل‌ها)</summary>' + mqSteelMini() + '</details>' : '')
      + (ed ? '<div class="mq-add">' + (W ? '<button type="button" data-mqladd="s">' + MQ_I.st + 'پروفیل</button><button type="button" data-mqladd="sd">' + MQ_I.plus + 'سطر کسر</button>'
          : '<button type="button" data-mqladd="m">' + MQ_I.plus + 'سطر متره</button><button type="button" data-mqladd="b">' + MQ_I.wall + 'از داده پایه (دیوار، سقف…)</button><button type="button" data-mqladd="d">' + MQ_I.plus + 'سطر کسر</button>'
            + (mq.o.size ? '<select class="mq-addop" data-mqaddop="1" data-nons="1"><option value="">کسر از تیپ (درب، پنجره…)</option>' + Array.from(mq.o.entries()).map(([c, o]) => mqOpt(c, toFa(c) + ' · ' + (o.n || '') + ' ' + toFa(o.w) + '×' + toFa(o.h), false)).join('') + '</select>' : ''))
          + '<span></span><small class="mq-na">چند سطر را می‌توانید از اکسل در شرح بچسبانید</small></div>' : '')
      + '</section>';
    return h;
  }
  function mqLineHtml(r, x, i, u, ro){
    const k = 'data-mql="' + i + '"', q = mqLineQ(x, u), bad = mqLineBad(x, u);
    let h = '<div class="mq-tr mq-ln' + (x.sg ? ' neg' : '') + (bad ? ' bad' : '') + ' k-' + x.k + '" ' + k + '><span class="mq-c-i">' + toFa(i + 1) + '</span>';
    if(x.k === 'b'){
      const e = mq.b.get(x.id), v = f => e && mqHas(e[f]) ? toFa(e[f]) : '<i>·</i>';
      h += '<span class="mq-c-t"><b>' + MQ_I.wall + (e ? esc((MQ_T[e.t] || '') + ' ' + toFa(e.c || '')) : 'ردیف داده پایه حذف شده') + '</b>'
        + '<small>' + (e ? esc(mqLocLb(e)) + (e.op && e.op.length ? ' · ' + toFa(e.op.length) + ' بازشو کسر شده' : '') : '') + '</small>'
        + '<select data-mqlf="m" data-nons="1"' + (ro ? ' disabled' : '') + '>' + MQ_MS.map(m => mqOpt(m[0], m[1], (x.m || 'na') === m[0])).join('') + '</select></span>'
        + '<span class="mq-c-dr" data-l="جهت / محل جزء">' + mqTx('data-mqlf="dr" list="mqDirL"', x.dr || (e && e.s) || '', 'جهت', ro) + '</span>'
        + '<span class="mq-c-n" data-l="ضریب">' + mqIn('data-mqlf="x"', mqHas(x.x) ? x.x : 1, '۱', ro) + '</span>'
        + '<span class="mq-c-n ro" data-l="طول">' + v('l') + '</span><span class="mq-c-n ro" data-l="عرض">' + v('w') + '</span><span class="mq-c-n ro" data-l="ارتفاع">' + v('h') + '</span>';
    }else if(x.k === 's'){
      const S = qtStW(x.p);
      h += '<span class="mq-c-t">' + mqTx('data-mqlf="n"', x.n, 'شرح (مثلاً نعل درگاه)', ro) + mqTx('data-mqlf="p" list="mqStL" dir="ltr"', x.p, 'پروفیل: IPE 180، قوطی 40×40×2', ro, 'mq-pf')
        + '<small>' + (S ? 'جدول اشتال: <b>' + qtFmt(S.w) + '</b> ' + (S.pl ? 'kg/m²' : 'kg/m') : x.p ? '<em>در جدول اشتال نیست؛ وزن واحد را بنویسید</em>' : '') + '</small></span>'
        + '<span class="mq-c-dr" data-l="جهت / محل جزء">' + mqTx('data-mqlf="dr" list="mqDirL"', x.dr, 'جهت', ro) + '</span>'
        + '<span class="mq-c-n" data-l="تعداد">' + mqIn('data-mqlf="q"', mqHas(x.q) ? x.q : 1, '۱', ro) + '</span>'
        + '<span class="mq-c-n" data-l="طول">' + mqIn('data-mqlf="l"', x.l, 'طول', ro) + '</span>'
        + '<span class="mq-c-n" data-l="عرض ورق">' + (S && S.pl ? mqIn('data-mqlf="w"', x.w, 'عرض', ro) : '<i>·</i>') + '</span>'
        + '<span class="mq-c-n" data-l="وزن واحد">' + mqIn('data-mqlf="uw"', x.uw, S ? qtFmt(S.w) : 'kg/m', ro) + '</span>';
    }else{
      const n0 = mqDimN(u);
      h += '<span class="mq-c-t">' + mqTx('data-mqlf="n"', x.n, x.sg ? 'شرح کسر (درب، پنجره، بازشو، داکت…)' : 'شرح سطر', ro) + (n0 ? '<small class="mq-bw"><em>برای ' + esc(u) + ' ' + toFa(n0) + ' بُعد لازم است</em></small>' : '') + '</span>'
        + '<span class="mq-c-dr" data-l="جهت / محل جزء">' + mqTx('data-mqlf="dr" list="mqDirL"', x.dr, 'جهت', ro) + '</span>'
        + '<span class="mq-c-n" data-l="تعداد">' + mqIn('data-mqlf="q"', mqHas(x.q) ? x.q : 1, '۱', ro) + '</span>'
        + ['l', 'w', 'h'].map(f => '<span class="mq-c-n" data-l="' + {l: 'طول', w: 'عرض', h: 'ارتفاع'}[f] + '">' + mqIn('data-mqlf="' + f + '"', x[f], {l: 'طول', w: 'عرض', h: 'ارتفاع'}[f], ro) + '</span>').join('');
    }
    h += '<span class="mq-c-n b mq-q" data-l="مقدار">' + (q ? qtFmt(q) : '<i>—</i>') + '</span>'
      + '<span class="mq-c-a">' + (ro ? '' : (x.k !== 'b' ? '<button type="button" class="' + (x.sg ? 'on' : '') + '" data-mqlsg="1" title="کسر (منفی)">−</button>' : '') + '<button type="button" class="dng" data-mqlrm="1" title="حذف سطر">' + MQ_I.x + '</button>') + '</span></div>';
    return h;
  }
  /* انتخاب از داده پایهٔ همان محل (و زیرمحل‌هایش) */
  function mqPickHtml(r){
    const P = mq.pk, A = mqSortEls(mqElsUnder({f: r.f, z: r.z, s: r.s})).filter(e => !P.t || e.t === P.t);
    const used = new Set((r.ln || []).filter(x => x.k === 'b').map(x => x.id));
    return '<div class="mq-pick"><div class="mq-ch"><b>از داده پایهٔ ' + esc(mqLocLb(r)) + '</b><small>مقدار هر سطر از ابعاد خودش (با کسر بازشوها) حساب می‌شود و با اصلاح داده پایه به‌روز می‌ماند.</small><button type="button" class="mq-lk" data-mqpkx="1">بستن</button></div>'
      + '<div class="mq-tb"><label class="mq-f"><span>نوع</span><select data-mqpk="t" data-nons="1"><option value="">همه</option>' + Object.keys(MQ_T).map(k => mqOpt(k, MQ_T[k], P.t === k)).join('') + '</select></label>'
      + '<label class="mq-f"><span>اندازه</span><select data-mqpk="m" data-nons="1">' + MQ_MS.map(m => mqOpt(m[0], m[1], P.m === m[0])).join('') + '</select></label>'
      + '<label class="mq-f"><span>ضریب <small>(دو رو = ۲)</small></span>' + mqIn('data-mqpk="x"', P.x, '۱') + '</label></div>'
      + (A.length ? '<div class="mq-pl"><label class="mq-pa"><input type="checkbox" data-mqpall="1"' + (A.every(e => P.sel.has(e.id)) ? ' checked' : '') + '><span>همه (' + toFa(A.length) + ')</span></label>'
        + A.map(e => { const g = mqGeo(e); return '<label class="mq-pi' + (used.has(e.id) ? ' used' : '') + '"><input type="checkbox" data-mqpi="' + esc(e.id) + '"' + (P.sel.has(e.id) ? ' checked' : '') + '>'
          + '<b dir="ltr">' + esc(toFa(e.c || '—')) + '</b><span>' + esc(MQ_T[e.t] || '') + (e.z && e.z !== r.z ? ' · ' + esc(mqZl(e.z)) : '') + (e.s && e.s !== r.s ? ' · ' + esc(e.s) : '') + (e.n ? ' · ' + esc(e.n) : '') + '</span>'
          + '<small>' + qtFmt(g[P.m] || 0) + (used.has(e.id) ? ' · در این متره هست' : '') + '</small></label>'; }).join('') + '</div>'
        : '<div class="mq-empty sm"><b>در این محل داده پایه‌ای نیست</b><small>در «داده پایه» دیوارها و سقف‌های این محل را ثبت کنید.</small></div>')
      + '<div class="mq-ff"><span class="mq-live" data-mqpkn="1">' + toFa(P.sel.size) + ' انتخاب شده</span><button type="button" class="mx-btn pri" data-mqpkadd="1"' + (P.sel.size ? '' : ' disabled') + '>افزودن به متره</button></div></div>';
  }
  /* کپی به محل‌های دیگر: طبقه‌ها (و همان واحد/محل) */
  function mqCopyHtml(){
    const F = spFloors(), C = mq.cp;
    return '<div class="mq-pick mq-cpy"><div class="mq-ch"><b>کپی به طبقه‌های دیگر</b><small>' + (C.k === 'b' ? 'همهٔ ردیف‌های داده پایهٔ «' + esc(mqLocLb(mq.loc)) + '» با بازشوهایشان در طبقه‌های انتخابی ساخته می‌شوند؛ کدها با شمارهٔ طبقهٔ تازه.' : 'این متره با همهٔ سطرهایش در همان واحد/محلِ طبقه‌های انتخابی ساخته می‌شود؛ سطرهای داده پایه به دیوار هم‌کد آن طبقه وصل می‌شوند.') + '</small><button type="button" class="mq-lk" data-mqcpx="1">بستن</button></div>'
      + '<div class="mq-fsel">' + F.filter(f => f.key !== mq.loc.f && !(C.k === 'e' && f.key === (mq.e.get(C.id) || {}).f)).map(f => '<label><input type="checkbox" data-mqcpf="' + esc(f.key) + '"' + (C.sel.has(f.key) ? ' checked' : '') + '><span>' + esc(f.label) + '</span></label>').join('') + '</div>'
      + '<div class="mq-ff"><span class="mq-live">' + toFa(C.sel.size) + ' طبقه</span><button type="button" class="mx-btn pri" data-mqcpgo="1"' + (C.sel.size ? '' : ' disabled') + '>کپی کن</button></div></div>';
  }
  const mqCodeTo = (c, fk) => { const m = toEn(String(c || '')).match(/^([A-Za-z]+)-([^-]+)-(.+)$/); return m ? m[1] + '-' + mqFloorNo(fk) + '-' + m[3] : c; };

