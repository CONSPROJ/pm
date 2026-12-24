  /* ====== ۳) فهرست بها ====== */
  function mqListHtml(){
    const ed = qtCanE(), D = mqDiscs();
    if(mq.ds && !mq.d.has(mq.ds)) mq.ds = '';
    if(!mq.ds && D.length) mq.ds = D[0].id;
    let h = '<div class="mq-lst"><aside class="mq-dl"><div class="mq-dlh"><b>تخصص‌ها</b><span class="mq-sv"></span></div>'
      + mqDiscGroups().map(([g, L]) => '<div class="mq-dg">' + esc(g) + '</div>' + L.map(d => '<button type="button" class="' + (mq.ds === d.id && !mq.cat ? 'on' : '') + '" data-mqds="' + esc(d.id) + '"><b>' + esc(d.n || 'بی‌نام') + '</b><small>' + toFa((d.it || []).length) + ' ردیف</small></button>').join('')).join('')
      + (ed ? '<button type="button" class="mq-catb' + (mq.cat ? ' on' : '') + '" data-mqcatopen="1">' + MQ_I.plus + '<span>از الگوی تخصص‌ها</span></button>'
        + '<div class="mq-dnew"><input type="text" id="mqDn" placeholder="یا تخصص دلخواه…" autocomplete="off"><button type="button" class="mx-btn pri sm" data-mqdadd="1">' + MQ_I.plus + '</button></div>' : '')
      + '<datalist id="mqSkL">' + MQ_SKS.map(k => '<option value="' + esc(k) + '">').join('') + '</datalist></aside><div class="mq-dm">';
    if(mq.cat && ed) return h + mqCatHtml() + '</div></div>';
    if(!mq.ds) return h + mqEmpty('هنوز تخصصی تعریف نشده', ed ? '<button type="button" class="mx-btn pri" data-mqcatopen="1">انتخاب از الگوی تخصص‌های حرفه‌ای</button>' : '') + '</div></div>';
    const d = mq.d.get(mq.ds), its = d.it || [];
    const used = new Set(Array.from(mq.e.values()).filter(r => r.d === mq.ds).map(r => String(r.i)));
    h += '<div class="mq-dmh">' + mqTx('data-mqdn="1"', d.n, 'نام تخصص', !ed, 'mq-dname')
      + (ed ? '<label class="mq-f mq-imp"><span>آوردن از جدول بهای قرارداد</span><select data-mqimp="1" data-nons="1"><option value="">انتخاب قرارداد…</option>' + mqContracts().map(r => mqOpt(String(pick(r, AD.id)), mqCtLb(r), false)).join('') + '</select></label>'
        + '<button type="button" class="mq-ib dng" data-mqdrm="1" title="حذف تخصص">' + MQ_I.tr + '</button>' : '') + '</div>'
      + '<div class="mq-tbl mq-it"><div class="mq-tr mq-th"><span>کد</span><span>شرح ردیف</span><span>واحد</span><span>بهای واحد (ریال)</span><span>مصالح</span><span></span></div>'
      + its.map((it, i) => '<div class="mq-tr" data-mqit="' + i + '"><span>' + mqTx('data-mqitf="c" dir="ltr"', toFa(it.c || ''), 'کد', !ed || used.has(String(it.c))) + '</span>'
        + '<span>' + mqTx('data-mqitf="n"', it.n, 'شرح', !ed) + '</span>'
        + '<span><select data-mqitf="u" data-nons="1"' + (ed ? '' : ' disabled') + '>' + (QT_U.indexOf(qtU(it.u)) === -1 && it.u ? mqOpt(it.u, it.u, true) : '') + QT_U.map(u => mqOpt(u, u, qtU(it.u || 'm²') === u)).join('') + '</select></span>'
        + '<span class="mq-c-n">' + mqIn('data-mqitf="p"', it.p ? Math.round(qtNum(it.p)).toLocaleString('en-US') : '', 'بها', !ed) + '</span>'
        + '<span><button type="button" class="mq-opb' + ((it.mt || []).length ? ' has' : '') + '" data-mqmt="1">' + ((it.mt || []).length ? toFa(it.mt.length) + ' قلم' : 'ضریب مصرف') + '</button></span>'
        + '<span class="mq-c-a">' + (ed && !used.has(String(it.c)) ? '<button type="button" class="dng" data-mqitrm="1">' + MQ_I.tr + '</button>' : '') + '</span></div>'
        + (mq.mte === i ? mqMtHtml(it, ed) : '')).join('')
      + (ed ? '<div class="mq-tr mq-new" data-mqitnew="1"><span>' + mqTx('data-mqin="c" dir="ltr"', '', mqNextItCode(its)) + '</span><span>' + mqTx('data-mqin="n"', '', 'شرح ردیف تازه (یا چند ردیف از اکسل بچسبانید)') + '</span>'
        + '<span><select data-mqin="u" data-nons="1">' + QT_U.map(u => mqOpt(u, u, u === (its.length ? qtU(its[its.length - 1].u) : 'm²'))).join('') + '</select></span><span class="mq-c-n">' + mqIn('data-mqin="p"', '', 'بها') + '</span>'
        + '<span style="grid-column:span 2"><button type="button" class="mx-btn pri sm" data-mqitadd="1">' + MQ_I.plus + '<span>افزودن</span></button></span></div>' : '')
      + '</div>' + (used.size ? '<div class="mq-hint">کد ردیف‌هایی که متره دارند قفل است تا متره‌ها از ردیفشان جدا نشوند.</div>' : '') + '</div></div>';
    return h;
  }
  const mqNextItCode = its => { let mx = 0; its.forEach(x => { const n = parseInt(toEn(String(x.c || '')).replace(/\D/g, ''), 10); if(n > mx) mx = n; }); return String(mx + 1).padStart(2, '0'); };
  function mqMtHtml(it, ed){
    const L = (it.mt && it.mt.length) ? it.mt : (mqDefMt(it.n, (mq.d.get(mq.ds) || {}).n) || []), def = !(it.mt && it.mt.length) && L.length;
    return '<div class="mq-mte"><div class="mq-oph"><b>ضریب مصرف «' + esc(it.n || '') + '»</b><small>مصرف هر قلم در یک ' + esc(qtU(it.u)) + ' کار، با درصد پرت.' + (def ? ' (پیش‌فرض پیشنهادی؛ با ثبت، مال این ردیف می‌شود)' : '') + '</small></div>'
      + L.map(m => '<div class="mq-mtr"><label class="mq-f"><span>مصالح</span>' + mqTx('data-mqmf="n"', m.n, 'نام مصالح', !ed) + '</label><label class="mq-f"><span>واحد</span>' + mqTx('data-mqmf="u" list="cbhUList"', m.u, 'واحد', !ed) + '</label>'
        + '<label class="mq-f mq-n"><span>مصرف در هر واحد</span>' + mqIn('data-mqmf="r"', m.r, '', !ed) + '</label><label class="mq-f mq-n"><span>پرت ٪</span>' + mqIn('data-mqmf="wp"', m.wp, '', !ed) + '</label>'
        + (ed ? '<button type="button" class="mq-ib dng" data-mqmrm="1">' + MQ_I.x + '</button>' : '') + '</div>').join('')
      + (ed ? '<div class="mq-add"><button type="button" data-mqmadd="1">' + MQ_I.plus + 'قلم مصالح</button><span></span><button type="button" class="mx-btn sm" data-mqmsave="1">ثبت ضریب‌ها</button><button type="button" class="mx-btn sm" data-mqmx="1">بستن</button></div>' : '') + '</div>';
  }
  const mqDefMt = (n, dn) => { const hit = MQ_DEF.find(([re]) => re.test(n || '')) || MQ_DEF.find(([re]) => re.test(dn || '')); return hit ? hit[1].map(m => Object.assign({}, m)) : null; };

  /* ====== ۴) صورت وضعیت (تجمعی) ====== */
  const mqWNo = w => qtNum(w.no) || 0;
  function mqPrev(w, rid){ let t = 0; mq.w.forEach((x, id) => { if(id === mq.ws || x.d !== w.d || String(x.ct || '') !== String(w.ct || '')) return; if(mqWNo(x) < mqWNo(w) || (mqWNo(x) === mqWNo(w) && String(x.dt || '') < String(w.dt || ''))) t += qtNum((x.q || {})[rid]); }); return t; }
  function mqStmList(){
    const ed = qtCanE(), L = Array.from(mq.w.entries()).map(([id, w]) => Object.assign({id}, w)).sort((a, b) => String(a.d).localeCompare(String(b.d)) || mqWNo(b) - mqWNo(a));
    const C = mqContracts();
    let h = '<div class="mq-tb mq-tb2"><div class="mq-ttl"><b>صورت وضعیت‌های متره</b><small>برای هر تخصص (و قرارداد): مقدار این دوره از روی متره‌ها؛ قبلی و تا کنون خودکار.</small></div>'
      + (ed ? '<button type="button" class="mx-btn pri" data-mqwnew="1">' + MQ_I.plus + '<span>صورت وضعیت تازه</span></button>' : '') + '</div>';
    if(!L.length) return h + mqEmpty('هنوز صورت وضعیتی نیست', ed ? 'تخصص را انتخاب کنید؛ ردیف‌های متره‌شدهٔ آن تخصص با مقدار برآورد می‌آیند و فقط مقدار این دوره را می‌نویسید.' : '');
    return h + '<div class="mq-tbl mq-wl"><div class="mq-tr mq-th"><span>شماره</span><span>تخصص</span><span>قرارداد</span><span>تاریخ</span><span>عنوان</span><span>این دوره (ریال)</span><span>تا کنون (ریال)</span></div>'
      + L.map(w => { const t = mqWTot(w), r = C.find(x => String(pick(x, AD.id)) === String(w.ct)); return '<button type="button" class="mq-tr" data-mqwop="' + esc(w.id) + '"><span class="mq-c-code">' + esc(toFa(w.no || '—')) + '</span><span><b>' + esc((mq.d.get(w.d) || {}).n || '—') + '</b></span>'
        + '<span class="mq-ell">' + esc(r ? mqCtLb(r) : (w.pt || '—')) + '</span><span>' + esc(w.dt ? toFa(w.dt) : '—') + '</span><span class="mq-ell">' + esc(w.ti || '') + '</span><span class="mq-c-n b">' + (t.a ? qtMoney(t.a) : '<i>—</i>') + '</span><span class="mq-c-n">' + (t.c ? qtMoney(t.c) : '<i>—</i>') + '</span></button>'; }).join('') + '</div>';
  }
  function mqWTot(w){ let a = 0, c = 0; mqRecs(w.d, {}).forEach(r => { const p = mqPrice(w.d, r.i, w.ct), q = qtNum((w.q || {})[r.id]); a += q * p; c += (mqPrev(Object.assign({}, w), r.id) + q) * p; }); return {a, c}; }
  function mqStmHtml(){
    const w = mq.w.get(mq.ws); if(!w){ mq.ws = ''; return mqStmList(); }
    const ed = qtCanE(), ro = !ed, C = mqContracts(), d = mq.d.get(w.d), L = mq.loc;
    let h = '<div class="mq-shd"><button type="button" class="mq-back" data-mqwback="1">' + MQ_I.back + '<span>همهٔ صورت وضعیت‌ها</span></button><span class="mq-sv"></span>'
      + '<button type="button" class="mx-btn" data-mqwx="1">' + MQ_I.xl + '<span>اکسل</span></button>' + (ed ? '<button type="button" class="mx-btn pri" data-mqwsend="1">' + MQ_I.send + '<span>ارسال به صف بررسی امور قراردادی</span></button>' : '') + '</div>'
      + '<div class="mq-card"><div class="mq-fg">' + mqDiscSel('data-mqw="d"' + (ro ? ' disabled' : ''), w.d)
      + '<label class="mq-f"><span>پیمانکار</span>' + mqTx('data-mqw="pt" list="contractorList"', w.pt, 'انتخاب پیمانکار', ro) + '</label>'
      + (function(){ const pk = w.pt ? nameKey(w.pt) : ''; const CC = pk ? C.filter(r => { let pp = ''; try{ pp = ctrRawParty(r) || ''; }catch(e){ pp = pick(r, AD.cParty) || ''; } return String(pp).split(/[،,]/).some(x => nameKey(x) === pk) || nameKey(pp).indexOf(pk) !== -1; }) : C;
          return '<label class="mq-f mq-w2"><span>قرارداد <small>' + (pk ? toFa(CC.length) + ' قرارداد این پیمانکار' : 'بهای هم‌کد جدول بهای قرارداد مقدم است') + '</small></span><select data-mqw="ct" data-nons="1"' + (ro ? ' disabled' : '') + '><option value="">بدون قرارداد</option>'
            + CC.map(r => mqOpt(String(pick(r, AD.id)), mqCtLb(r), String(w.ct || '') === String(pick(r, AD.id)))).join('') + '</select></label>'; })()
      + '<label class="mq-f"><span>شمارهٔ صورت وضعیت</span>' + mqIn('data-mqw="no"', w.no, '۱', ro) + '</label>'
      + '<label class="mq-f"><span>تاریخ</span>' + mqTx('data-mqw="dt" inputmode="numeric"', w.dt ? toFa(w.dt) : '', '۱۴۰۵/۰۸/۰۱', ro) + '</label>'
      + '<label class="mq-f mq-w2"><span>عنوان / توضیح</span>' + mqTx('data-mqw="ti"', w.ti, 'مثلاً بنایی طبقات ۱ تا ۵', ro) + '</label></div></div>';
    if(!d) return h + mqEmpty('تخصص صورت وضعیت را انتخاب کنید', '');
    h += '<div class="mq-top">' + mqLocBar('<span class="mq-hint sm">فیلتر محل فقط برای دیدن است؛ جمع‌ها از همهٔ محل‌هاست.</span>') + '</div>';
    const R = mqRecs(w.d, L), its = d.it || [];
    if(!R.length) return h + mqEmpty('برای ' + esc(d.n || '') + ' در این محل متره‌ای نیست', 'اول در «متره و برآورد» ردیف‌ها را متره کنید.');
    
    h += '<div class="mq-tbl mq-wt"><div class="mq-tr mq-th"><span>ردیف / محل</span><span>برآورد</span><span>قبلی</span><span>این دوره</span><span></span><span>تا کنون</span><span>٪</span><span>بها</span><span>مبلغ این دوره</span></div>';
    its.forEach(it => {
      const RR = R.filter(r => String(r.i) === String(it.c)); if(!RR.length) return;
      const p = mqPrice(w.d, it.c, w.ct), u = qtU(it.u);
      h += '<div class="mq-gh"><b>' + esc(mqItLb(it)) + '</b><span>' + esc(u) + '</span><small>' + (p ? qtMoney(p) + ' ریال' : 'بی‌بها') + '</small></div>';
      RR.forEach(r => { const est = mqRecQ(r), pv = mqPrev(w, r.id), cur = qtNum((w.q || {})[r.id]), td = pv + cur, pc = est ? Math.round(td / est * 100) : 0;
        h += '<div class="mq-tr' + (td > est + 1e-6 ? ' over' : '') + '" data-mqwr="' + esc(r.id) + '"><span class="mq-c-t"><b>' + esc(mqLocLb(r)) + '</b></span><span class="mq-c-n" data-l="برآورد">' + qtFmt(est) + '</span><span class="mq-c-n" data-l="قبلی">' + (pv ? qtFmt(pv) : '<i>—</i>') + '</span>'
          + '<span class="mq-c-n" data-l="این دوره">' + mqIn('data-mqwq="1"', (w.q || {})[r.id], '۰', ro) + '</span><span>' + (ed && est - pv - cur > 1e-6 ? '<button type="button" class="mq-fill" data-mqwfill="1" title="باقی‌مانده">تکمیل</button>' : '') + '</span>'
          + '<span class="mq-c-n b" data-l="تا کنون" data-mqwtd="1">' + qtFmt(td) + '</span><span class="mq-c-n" data-l="٪" data-mqwpc="1">' + toFa(pc) + '٪</span><span class="mq-c-n" data-l="بها">' + (p ? qtMoney(p) : '<i>—</i>') + '</span><span class="mq-c-n b" data-l="مبلغ" data-mqwa="1">' + (cur && p ? qtMoney(cur * p) : '<i>—</i>') + '</span></div>'; });
    });
    h += '</div>';
    const T = mqWTot(w);
    return h + '<div class="mq-tot"><span>این دوره</span><b id="mqWa">' + (T.a ? qtMoney(T.a) : '—') + '</b><span>تا کنون</span><b id="mqWc">' + (T.c ? qtMoney(T.c) : '—') + '</b><small>ریال</small>'
      + (ed ? '<button type="button" class="mx-btn dng" data-mqwdel="1">' + MQ_I.tr + '<span>حذف</span></button>' : '') + '</div>';
  }

  /* ====== ۵) مصالح ====== */
  function mqMatRows(){
    const out = [];
    if(mq.ms === 'est'){ mqRecs(mq.dsc, mq.loc).forEach(r => { const it = mqItem(r.d, r.i); if(it) out.push({d: r.d, it, q: mqRecQ(r)}); }); }
    else { const w = mq.w.get(mq.ms); if(w) mqRecs(w.d, mq.loc).forEach(r => { const it = mqItem(r.d, r.i), q = qtNum((w.q || {})[r.id]); if(it && q) out.push({d: r.d, it, q}); }); }
    return out;
  }
  function mqMatHtml(){
    const W = Array.from(mq.w.entries());
    let h = '<div class="mq-top"><label class="mq-f mq-w2"><span>محاسبه از روی</span><select data-mqms="1" data-nons="1">' + mqOpt('est', 'برآورد (همهٔ متره‌ها)', mq.ms === 'est')
      + W.map(([id, w]) => mqOpt(id, 'صورت وضعیت ' + toFa(w.no || '—') + ' · ' + ((mq.d.get(w.d) || {}).n || '') + ' (این دوره)', mq.ms === id)).join('') + '</select></label>'
      + (mq.ms === 'est' ? mqDiscSel('data-mqdsc="1"', mq.dsc, 'تخصص <small>(خالی = همه)</small>') : '') + mqLocBar('<button type="button" class="mx-btn" data-mqmatx="1">' + MQ_I.xl + '<span>اکسل</span></button>') + '</div>';
    const R = mqMatRows();
    if(!R.length) return h + mqEmpty('مقداری برای محاسبه نیست', 'متره یا صورت وضعیت این انتخاب خالی است.');
    const T = new Map(), by = new Map();
    R.forEach(x => { const k = x.d + '¦' + x.it.c; const o = by.get(k) || {d: x.d, it: x.it, q: 0}; o.q += x.q; by.set(k, o); });
    let noMt = 0;
    by.forEach(o => { const L = (o.it.mt && o.it.mt.length) ? o.it.mt : mqDefMt(o.it.n, (mq.d.get(o.d) || {}).n); if(!L){ noMt++; return; }
      L.forEach(m => { const k = m.n + '¦' + qtU(m.u); const t = T.get(k) || {n: m.n, u: qtU(m.u), q: 0, f: new Set()}; t.q += o.q * qtNum(m.r) * (1 + qtNum(m.wp) / 100); t.f.add(o.it.n); T.set(k, t); }); });
    const TL = Array.from(T.values()).sort((a, b) => a.n.localeCompare(b.n, 'fa'));
    /* موجودی انبار و کسری هر قلم (اگر انبار بارگذاری شده باشد) */
    let whOk = false; try{ whOk = !!(wh && wh.t); if(!whOk && window.whVisible && window.whVisible() && !wh.busy) whLoad().then(() => qtRender()).catch(() => {}); }catch(e){}
    const stk = n => { try{ const it = wh.items.find(x => normName(x.n) === normName(n)); return it ? whStock(it.c) : null; }catch(e){ return null; } };
    mq.matTL = TL;
    h += '<div class="mq-card"><div class="mq-ch"><b>مصالح لازم</b><small>' + toFa(TL.length) + ' قلم، با پرت · ' + esc(mqLocLb(mq.loc)) + (noMt ? ' · ' + toFa(noMt) + ' ردیف ضریب مصرف ندارد (در «تخصص‌ها و ردیف‌ها» تعریف کنید)' : '') + '</small>'
      + (qtCanE() && TL.length ? '<button type="button" class="mx-btn pri sm" data-mqorder="1">' + MQ_I.send + '<span>ثبت درخواست خرید</span></button>' : '') + '</div>'
      + '<div class="mq-tbl mq-mtt' + (whOk ? ' wh' : '') + '"><div class="mq-tr mq-th"><span>مصالح</span><span>مقدار لازم</span><span>واحد</span>' + (whOk ? '<span>موجودی انبار</span><span>کسری</span>' : '') + '<span>از ردیف‌های</span></div>'
      + TL.map(o => { const st = whOk ? stk(o.n) : null, sh = st == null ? null : Math.max(0, o.q - st);
          return '<div class="mq-tr"><span class="mq-c-t"><b>' + esc(o.n) + '</b></span><span class="mq-c-n b">' + qtFmt(o.q) + '</span><span>' + esc(o.u) + '</span>'
            + (whOk ? '<span class="mq-c-n">' + (st == null ? '<i>در انبار تعریف نشده</i>' : qtFmt(st)) + '</span><span class="mq-c-n b' + (sh ? ' neg' : '') + '">' + (sh == null ? '<i>—</i>' : sh ? qtFmt(sh) : icon('check')) + '</span>' : '')
            + '<span class="mq-ell">' + esc(Array.from(o.f).join('، ')) + '</span></div>'; }).join('') + '</div></div>'
      + '<div class="mq-card"><div class="mq-ch"><b>مقدار کار هر ردیف</b><small>ضریب مصرف هر ردیف در «فهرست بها» اصلاح می‌شود.</small></div><div class="mq-tbl mq-mtt"><div class="mq-tr mq-th"><span>ردیف فهرست بها</span><span>مقدار</span><span>واحد</span><span>ضریب مصرف</span></div>'
      + Array.from(by.values()).map(o => '<div class="mq-tr"><span class="mq-c-t"><b>' + esc(mqItLb(o.it)) + '</b><small>' + esc((mq.d.get(o.d) || {}).n || '') + '</small></span><span class="mq-c-n b">' + qtFmt(o.q) + '</span><span>' + esc(qtU(o.it.u)) + '</span><span>' + ((o.it.mt || []).length ? toFa(o.it.mt.length) + ' قلم ثبت‌شده' : mqDefMt(o.it.n, (mq.d.get(o.d) || {}).n) ? 'پیش‌فرض' : '<em class="mq-warn">تعریف نشده</em>') + '</span></div>').join('') + '</div></div>';
    return h;
  }

  const MQ_DIRS = ['شمالی', 'جنوبی', 'شرقی', 'غربی', 'شمال‌شرقی', 'شمال‌غربی', 'جنوب‌شرقی', 'جنوب‌غربی', 'داخلی', 'خارجی', 'نما', 'حیاط', 'بام', 'راهرو', 'لابی'];
  function mqSteelMini(){
    const G = new Map(); QT_STEEL.forEach((v, k) => { const g = v.g || 'سایر'; if(!G.has(g)) G.set(g, []); G.get(g).push([k, v]); });
    return '<div class="mq-stg">' + Array.from(G.entries()).map(([g, L]) => '<div class="mq-card mq-stc"><div class="mq-ch"><b>' + esc(g) + '</b></div>'
      + L.map(([k, v]) => '<div class="mq-str"><span dir="ltr">' + esc(toFa(k)) + '</span><b>' + qtFmt(v.w) + '</b><small>' + (v.pl ? 'kg/m²' : 'kg/m') + '</small></div>').join('') + '</div>').join('') + '</div>';
  }
  /* ====== ۶) جدول اشتال ====== */
  function mqSteelHtml(){
    const q = toEn(mq.sq || '').toLowerCase().trim(), G = new Map();
    QT_STEEL.forEach((v, k) => { if(q && toEn(k).toLowerCase().indexOf(q) === -1) return; const g = v.g || 'سایر'; if(!G.has(g)) G.set(g, []); G.get(g).push([k, v]); });
    return '<div class="mq-top"><label class="mq-f mq-w2"><span>جست‌وجوی پروفیل</span><input type="search" data-mqsq="1" value="' + esc(mq.sq || '') + '" placeholder="IPE، قوطی، نبشی، ورق…" autocomplete="off"></label>'
      + '<div class="mq-hint">ردیف‌های فهرست بها با واحد kg یا ton (مثل آهنگری) در متره سطر پروفیل می‌گیرند: تعداد × طول × وزن واحد از همین جدول (ورق × عرض).</div></div>'
      + '<div class="mq-stg">' + Array.from(G.entries()).map(([g, L]) => '<div class="mq-card mq-stc"><div class="mq-ch"><b>' + esc(g) + '</b><small>' + toFa(L.length) + '</small></div>'
        + L.map(([k, v]) => '<div class="mq-str"><span dir="ltr">' + esc(toFa(k)) + '</span><b>' + qtFmt(v.w) + '</b><small>' + (v.pl ? 'kg/m²' : 'kg/m') + '</small></div>').join('') + '</div>').join('') + '</div>';
  }

