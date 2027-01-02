  /* ====== کارت پیمانکار و تأمین‌کننده: نما ======
     یک طرح برای همهٔ رشته‌ها؛ نشان و رنگ رشته ندارد. سرصفحه (نام، تماس، زبانه‌ها) با آخرین عکس کار محو در کنارش،
     زیرش یک زبانه در هر زمان. داده: js/contractors/ctr-card-data.js · ظاهر: css/678-ctr-card.css
     هر نوع طرف یک ردیف در CKC_KIND دارد (زبانه‌ها، نما، داده، دکمه‌ها)؛ پیمانکار این‌جا، کارفرما در emp-card.js، مشاور در cons-card.js، شخص در js/people/person-card.js، کارگر در js/labor/worker-card.js، طبقه و واحد در js/spaces/floor-card.js و unit-view.js، سند در js/docs/doc-card.js، مالک در own-card.js.
     رنگ سرصفحه رنگ تعریف‌شدهٔ همان نوع است (--ty). */
  const CKC_KIND = {}, CKC_T = [['all', 'نمای کلی'], ['work', 'پیشرفت کار'], ['fin', 'مالی'], ['docs', 'اسناد'], ['men', 'نیروی انسانی'], ['log', 'تاریخچه']];
  const CKC_R = [['week', '۷ روز'], ['month', '۳۰ روز'], ['quarter', '۳ ماه'], ['year', '۱ سال']];
  let ckc = null;
  const ckPc = v => toFa(Math.round(v)) + '٪', ckTm = n => esc(arToman(n)), ckB = v => '<bdi>' + esc(toFa(v)) + '</bdi>';
  const ckBtn = (t, at, main) => '<button type="button" class="ckc-bt' + (main ? ' pr' : '') + '"' + at + '>' + t + '</button>';
  const ckH = (t, s, x) => '<h3>' + t + (s ? '<small>' + s + '</small>' : '') + (x || '') + '</h3>';
  const ckMore = (t, k) => '<button type="button" class="ckc-lk" data-ckcgo="' + k + '">' + t + '</button>';
  const ckBar = (p, g) => '<span class="ckc-pl"><u style="width:' + Math.max(0, Math.min(100, p || 0)) + '%"></u>' + (g != null && g > 0 && g < 100 && !(p >= 100) ? '<s style="inset-inline-start:' + g.toFixed(1) + '%" title="طبق برنامه ' + ckPc(g) + '"></s>' : '') + '</span>';
  const ckRow = (ic, tn, t, s, e) => '<div class="ckc-rw"><i class="' + (tn || '') + '">' + icon(ic) + '</i><span><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</span>' + (e || '') + '</div>';
  const ckKv = L => '<dl class="ckc-kv">' + L.map(x => '<div><dt>' + esc(x[0]) + '</dt><dd' + (x[2] ? ' class="r"' : '') + '>' + x[1] + '</dd></div>').join('') + '</dl>';
  const ckSec = (t, L) => (L = L.filter(x => x[1])).length ? '<section>' + ckH(t) + ckKv(L) + '</section>' : '';
  const ckNone = (t, s, b) => '<div class="ckc-no"><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + (b ? '<div>' + b + '</div>' : '') + '</div>';
  const ckDct = (k, L) => docCats(L.map(x => [x[0], x[1], x[2], ckc.f[k] === x[0]]), v => 'data-ckcf="' + k + ':' + v + '"');
  const ckChips = (k, L) => '<div class="ckc-ch" role="group">' + L.map(x => '<button type="button" data-ckcf="' + k + ':' + esc(x[0]) + '" aria-pressed="' + (ckc.f[k] === x[0]) + '">' + x[1] + (x[2] != null ? '<em>' + toFa(x[2]) + '</em>' : '') + '</button>').join('') + '</div>';
  const ckCan = { ed: () => can('ctr.contact'), doc: k => can('write.adm') && docNewOk(k) && docKindOk(k) };
  /* فهرست بلند: اول n مورد، بقیه با یک دکمه */
  const ckCut = (k, L, n, f) => { const m = ckc && ckc.more[k] || n; return L.slice(0, m).map(f).join('') + (L.length > m ? '<button type="button" class="ckc-mr" data-ckcmore="' + k + ':' + (m + Math.max(n, 20)) + '">' + toFa(L.length - m) + ' مورد دیگر</button>' : ''); };

  const ckPp = (av, t, s, e) => '<div class="ckc-pp"><span class="av">' + av + '</span><span><b>' + t + '</b><small>' + s + '</small></span>' + (e || '') + '</div>';
  const ckTel = (p, n) => '<a class="ckc-bt i" href="tel:' + esc(telOf(p)) + '" aria-label="تماس با ' + esc(n) + '" title="' + esc(toFa(p)) + '">' + icon('phone') + '</a>';
  const ckNews = e => (e.at ? '<button type="button"' + e.at + '>' : '<div>') + '<span>' + e.t + '</span><small>' + ckDay(e.d) + '</small>' + (e.at ? '</button>' : '</div>');
  /* مشخصات ثبت‌شدهٔ طرف؛ L ردیف‌های ویژهٔ همان نوع */
  function ckIdent(D, t, L){
    const c = D.c, al = ckT(() => { const sq = v => String(v || '').replace(/[\s\u200c\u200f\u200e]+/g, '').replace(/ي/g, 'ی').replace(/ك/g, 'ک'), k0 = sq(D.name); return aliasesOf(D.name).filter(a => a !== D.name && sq(a) !== k0); }, []), u = ckT(() => unitsOfOwner(D.name).length, 0);
    return ckSec(t, L.concat([['نام در قرارداد', c.cn && normName(c.cn) !== normName(D.name) && esc(c.cn)], ['شناسهٔ ملی', c.nid && '<bdi>' + esc(toFa(c.nid)) + '</bdi>'], ['نشانی', c.a && esc(c.a)], ['واحدهای در مالکیت', u && ckc.kind.ty !== 'own' && toFa(u) + ' واحد'], ['نام‌های دیگر در گزارش‌ها', al.length && al.map(esc).join('، ')]]));
  }
  const ckProjects = D => D.pj.length ? '<section>' + ckH('پروژه‌های دیگر') + D.pj.map(x => ckPp(esc(String(x.p.name || '؟').trim().charAt(0)), esc(x.p.name || 'پروژه'), esc(x.roles.join('، ')), ckBtn('ورود', ' data-pjpgo="' + esc(x.id) + '"'))).join('') + '</section>' : '';

  /* ---- نمای کلی ---- */
  function ckLine(D){
    const K = D.run, one = K.length === 1 ? K[0] : null, left = D.e ? tfLeft(D.e) : null, end = D.st === 'end';
    if(!D.K.length && !D.by) return !D.seeK ? '' : '<div class="ckc-cl"><p><b>هنوز قرارداد ندارد</b><em>مبلغ و تاریخ را که ثبت کنید، پیشرفت این‌جا دیده می‌شود</em></p>' + ckBar(0) + '</div>';
    const sg = D.lag == null || D.by !== 'w' ? '' : D.lag > 2 ? '، ' + toFa(D.lag) + ' روز عقب' : D.lag < -2 ? '، ' + toFa(-D.lag) + ' روز جلو' : '، طبق برنامه';
    return '<div class="ckc-cl"><p><b>' + ckPc(D.p) + '</b><span>' + (D.by === 'm' ? 'مبلغ قرارداد صورت وضعیت شده' : 'انجام شده' + (end ? '، تحویل شد' : left != null && left < 0 ? '' : sg)) + '</span><em>'
      + (one ? 'قرارداد ' + ckB(one.no || one.t) : K.length ? toFa(K.length) + ' قرارداد' + (K === D.K ? '' : ' باز') : '') + (left != null && !end ? (K.length ? '، ' : '') + (left < 0 ? '<i class="r">' + toFa(-left) + ' روز از پایان گذشته</i>' : toFa(left) + ' روز تا پایان') : '') + '</em></p>'
      + ckBar(D.p, D.g) + (D.b || D.e ? '<div class="ckc-cd"><span>' + (D.b ? 'شروع ' + ckDay(D.b) : '') + '</span>' + (D.g != null && D.g > 14 && D.g < 84 && !end ? '<span class="md' + (D.g > 58 || D.g < 36 ? ' far' : '') + '" style="inset-inline-start:' + D.g + '%">' + (D.by === 'm' ? 'زمان گذشته ' : 'برنامهٔ امروز ') + ckPc(D.g) + '</span>' : '') + '<span>' + (D.e ? 'پایان ' + ckDay(D.e) : '') + '</span></div>' : '') + '</div>';
  }
  /* چیزهایی که کاری می‌خواهد؛ اول آن‌چه دست خود کاربر است */
  function ckWait(D, X){
    const L = [], me = nameKey(activeUserName()), go = (k, r) => ' data-ctpgo="' + k + '¦' + esc(ckId(r)) + '"';
    /* صورت وضعیت‌هایی که دست خود کاربر است تک‌تک؛ بقیه اگر در یک حال بیش از دو تا باشند، یک ردیف */
    const G = {mine: [], pay: [], rej: [], wait: []}; D.S.forEach(s => { if(!s.done && s.amt) G[ckT(() => (admHolders('statement', s.r) || []).some(n => nameKey(n) === me), false) ? 'mine' : s.ok ? 'pay' : s.rej ? 'rej' : 'wait'].push(s); });
    const K1 = {mine: ['منتظر بررسی شما', 'file-text', 9], pay: ['منتظر پرداخت', 'money', 2.9], rej: ['رد شده', 'x', 3.8], wait: ['منتظر تأیید', 'file-text', 3.4]}, open = s => s.amt - (s.ok ? s.paid : 0);
    Object.keys(G).forEach(k => { const A = G[k], q = K1[k], o = Math.max(0, ...A.map(s => (s.H && s.H.days) || 0)), tn = k === 'mine' || k === 'rej' || o > 30 ? 'r' : 'a', mine = k === 'mine';
      if(A.length > 2 && !mine) return L.push({w: q[2], ic: q[1], tn, t: toFa(A.length) + ' صورت وضعیت ' + q[0], s: ckTm(A.reduce((t, s) => t + open(s), 0)) + ' تومان' + (o ? '، قدیمی‌ترین ' + toFa(o) + ' روز' : ''), b: ['دیدن', ' data-ckcgo="fin"']});
      A.forEach(s => { const H = s.H, d = H && H.days ? toFa(H.days) + ' روز ' : ''; L.push({w: q[2] + (H ? H.days / 1e3 : 0), ic: q[1], tn, t: 'صورت وضعیت ' + ckB(s.no) + ' ' + (k === 'wait' && s.st === RV_DRAFT ? 'در حال تنظیم' : q[0]), s: ckTm(open(s)) + ' تومان' + (s.ok ? ' مانده' : '') + (H && !mine ? '، ' + d + 'نزد ' + esc(H.who) : d ? '، ' + d : ''), b: [mine ? 'بررسی' : 'دیدن', go('statement', s.r)], mine}); }); });
    D.V.filter(v => v.n <= +pmRule('ctrExp', 30)).forEach(v => L.push({w: 6 - v.n / 100, ic: v.ic, tn: v.n < 0 ? 'r' : 'a', t: esc(v.t) + (v.n < 0 ? ' تمام شده' : ' ' + toFa(v.n) + ' روز دیگر تمام می‌شود'), s: esc(v.s), b: ckCan.ed() ? ['تمدید', ' data-ctcedit="' + esc(D.name) + '"'] : null}));
    D.K.filter(k => !k.done && k.left != null && k.left <= 30).forEach(k => L.push({w: 5 - k.left / 1e4, ic: 'calendar-blank', tn: k.left < 0 ? 'r' : 'a', t: 'قرارداد ' + ckB(k.no || k.t) + (k.left < 0 ? ' تمام شده' : ' رو به پایان است'), s: ckIn(k.e), b: ['دیدن', go('contract', k.r)]}));
    const lt = D.W.filter(w => w.late); if(lt.length) L.push({w: 4, ic: 'clock', tn: 'a', t: toFa(lt.length) + ' کار عقب‌تر از برنامه', s: esc(lt[0].t) + '، ' + toFa(lt[0].late) + ' روز', b: ['دیدن', ' data-ckcgo="work" data-ckcset="w:late"']});
    if(X && X.iss.length){ const O = Math.max(...X.iss.map(x => daysSince(x.date) || 0)); L.push({w: 4.5, ic: 'warning', tn: X.iss.some(x => x.hot) ? 'r' : '', t: toFa(X.iss.length) + ' ایراد و مانع باز', s: O > 0 ? 'قدیمی‌ترین ' + toFa(O) + ' روز پیش' : esc(X.iss[0].t || ''), b: ['دیدن', ' data-ckcgo="work" data-ckcat="iss"']}); }
    return L.sort((a, b) => b.w - a.w);
  }
  function ckTodo(D){ const L = [], c = D.c, ed = ckCan.ed() ? ['ثبت', ' data-ctcedit="' + esc(D.name) + '"'] : null;
    if(!(c.p || []).length && !ctrRepsOf(c).length) L.push(['phone', 'تلفن و نماینده', 'برای تماس و پیگیری', ed]);
    L.push(['file-text', 'قرارداد', 'مبلغ، شروع و پایان', ckCan.doc('contract') ? ['ثبت', ' data-ckcnew="contract"'] : null]);
    D.V.miss.forEach(t => L.push([t === 'بیمه‌نامه' ? 'shield-check' : 'medal', t, 'شماره و تاریخ پایان', ed]));
    return L; }
  const ckJob = w => '<button type="button" class="ckc-jb"' + w.at + '><span class="l"><b>' + esc(toFa(w.t)) + '</b><small>' + esc(toFa(w.pl)) + '</small><em class="' + (w.p >= 100 ? 'g' : w.late ? 'r' : '') + '">' + (w.p >= 100 ? 'تمام شد' : w.late ? toFa(w.late) + ' روز عقب' : w.soon ? 'از ' + ckDay(w.b) : w.e ? 'تا ' + ckDay(w.e) : '') + '</em></span><span class="q">' + ckBar(w.p, w.g) + '<b>' + (w.p == null ? '—' : ckPc(w.p)) + '</b></span></button>';
  function ckMon(D){ const M = D.M; if(!M.amt && !M.bill) return ckNone('مبلغی ثبت نشده', '');
    const P = [['c1', 'پرداخت‌شده', M.paid], ['c4', 'تأییدشده، پرداخت‌نشده', M.due], ['c2', 'منتظر تأیید', M.wait], ['c3', 'انجام‌نشده', M.rest]].filter(x => x[2] > 0);
    return '<div class="ckc-mb">' + P.map(x => '<i class="' + x[0] + '" style="flex:' + Math.max(x[2], (M.amt || M.bill) * .012) + '"></i>').join('') + '</div><div class="ckc-lg">' + P.map(x => '<span><u class="' + x[0] + '"></u>' + x[1] + '<b>' + ckTm(x[2]) + '</b></span>').join('') + '</div>'
      + (M.over ? '<p class="ckc-nt r">' + ckTm(M.over) + ' تومان بیشتر از مبلغ قرارداد صورت وضعیت شده</p>' : ''); }
  const ckAmt = D => D.M.amt ? 'قرارداد ' + ckTm(D.M.amt) + ' تومان' : D.M.bill ? 'کارکرد ' + ckTm(D.M.bill) + ' تومان' : '';
  const ckVal = (D, n, only) => D.V.slice(0, n).map(v => ckRow(v.ic, v.n < 0 ? 'r' : '', esc(v.t), esc(v.s), '<em class="' + (v.n < 0 ? 'r' : v.n <= +pmRule('ctrExp', 30) ? 'a' : '') + '">' + ckIn(v.v) + '</em>')).join('')
    + (only ? [] : D.V.miss).map(t => ckRow(t === 'بیمه‌نامه' ? 'shield-check' : 'medal', 'no', t, 'ثبت نشده', ckCan.ed() ? ckBtn('ثبت', ' data-ctcedit="' + esc(D.name) + '"') : '')).join('');
  /* ستون‌های نیرو: هر روز یک ستون؛ روز بی‌حضور یک خط کم‌رنگ */
  function ckBars(C, n, big){ const L = C.dates.slice(-n), mx = Math.max(1, ...L.map(d => C.by[d] || 0)), t = normDate(todayShamsi());
    return '<div class="ckc-bs' + (big ? ' big' : '') + '">' + L.map(d => { const v = C.by[d] || 0; return '<i class="' + (d === t ? 'on' : '') + (v ? '' : ' z') + '" style="height:' + (v ? Math.max(8, v / mx * 100) : 3).toFixed(0) + '%" title="' + esc(ckDay(d) + '، ' + (v ? toFa(v) + ' نفر' : 'بی‌حضور')) + '"></i>'; }).join('') + '</div>'; }
  function ckMenNow(C){ if(!C) return '<div class="ckc-wt"></div>'; if(!C.days) return '<p class="ckc-nt">در ۳۰ روز گذشته حضوری ثبت نشده</p>';
    const td = C.last === normDate(todayShamsi()); return '<div class="ckc-mn"><div><b>' + toFa(C.by[C.last]) + ' نفر</b><small>' + (td ? 'امروز' : 'آخرین حضور ' + ckDay(C.last)) + '</small><small>میانگین ' + toFa(Math.round(C.n / C.days)) + ' نفر</small></div>' + ckBars(C, 14) + '</div>'; }
  function ckAll(){
    const D = ckc.D, W = ckWait(D, ckc.X), mine = W.some(x => x.mine), ev = ckEvents(D, ckc.X), nw = D.st === 'new', T1 = ckTodo(D), wp = (x, i) => ckRow(x.ic, x.tn, x.t, x.s, x.b ? ckBtn(x.b[0], x.b[1], x.mine && i === 0) : '');
    const has = D.W.length > 0, nz = n => ev.length ? '<section>' + ckH('آخرین رویدادها', '', ckMore('همه', 'log')) + '<div class="ckc-nz">' + ev.slice(0, n).map(ckNews).join('') + '</div></section>' : '';
    return '<div class="ckc-g"><div class="ckc-m">' + ckLine(D) + '<div class="ckc-2"><div>'
      + '<section>' + (nw ? ckH('تکمیل پرونده') + T1.map(x => ckRow(x[0], '', x[1], x[2], x[3] ? ckBtn(x[3][0], x[3][1]) : '')).join('') : ckH(mine ? 'نیازمند اقدام شما' : 'نیازمند پیگیری') + (W.length ? ckCut('wt', W, 4, wp) : ckNone('چیزی باز نمانده', ''))) + '</section>'
      + (has ? nz(4) : '') + '</div><div><section>' + ckH('فعالیت‌های اجرایی', '', has ? ckMore('همه', 'work') : '') + (has ? D.W.slice(0, 5).map(ckJob).join('') : ckNone('فعالیتی ثبت نشده', 'فعالیت‌هایی که به نام این پیمانکار ثبت شود، این‌جا می‌آید.')) + '</section>' + (has ? '' : nz(7)) + '</div></div></div>'
      + '<div class="ckc-s">' + (D.seeM ? '<section>' + ckH('وضعیت مالی', ckAmt(D)) + ckMon(D) + '</section>' : '') + '<section>' + ckH('اعتبار بیمه و گواهی‌ها') + ckVal(D, 4) + '</section>' + (nw ? '' : '<section>' + ckH('نیروی حاضر', '', ckMore('جزئیات', 'men')) + ckMenNow(ckc.C0) + '</section>') + '</div></div>';
  }
  /* ---- کارها ---- */
  function ckWork(){
    const D = ckc.D, X = ckc.X, F1 = {all: () => 1, late: w => w.late && !(w.p >= 100), run: w => w.p > 0 && w.p < 100, soon: w => !(w.p > 0), done: w => w.p >= 100}, L = D.W.filter(F1[ckc.f.w] || F1.all), n = k => D.W.filter(F1[k]).length;
    const pf = Array.isArray(D.c.pf) ? D.c.pf : [];
    return '<div class="ckc-g"><div class="ckc-m">' + (D.W.length ? ckChips('w', [['all', 'همه', D.W.length], ['late', 'عقب‌افتاده', n('late')], ['run', 'در حال کار', n('run')], ['soon', 'شروع‌نشده', n('soon')], ['done', 'تمام‌شده', n('done')]].filter(x => x[2] || x[0] === 'all'))
        + '<div class="ckc-tb ckc-tw"><div class="ckc-thd"><span>کار</span><span>محل</span><span>پیشرفت و برنامه</span><span>موعد</span></div>' + (L.length ? ckCut('wk', L, 14, w => '<button type="button" class="ckc-tr1"' + w.at + '><span><b>' + esc(toFa(w.t)) + '</b>' + (w.q ? '<small>' + esc(w.q) + '</small>' : '') + '</span><span>' + (esc(toFa(w.pl)) || '—') + '</span><span class="q">' + ckBar(w.p, w.g) + '<b>' + (w.p == null ? '—' : ckPc(w.p)) + '</b></span><span class="' + (w.p >= 100 ? 'g' : w.late ? 'r' : '') + '">' + (w.p >= 100 ? 'تمام شد' : w.late ? toFa(w.late) + ' روز عقب' : w.e ? 'تا ' + ckDay(w.e) : '—') + '</span></button>') : ckNone('کاری در این دسته نیست')) + '</div>'
        : ckNone('فعالیتی ثبت نشده', 'در «پیشرفت» محدودهٔ کار این پیمانکار را بگذارید، یا نامش را در «طرف عملیات» یک فعالیت بنویسید.', ckBtn('رفتن به پیشرفت', ' data-ckcsk=""')))
      + '<section id="ckcIss">' + ckH('ایرادها و موانع', X ? (X.iss.length ? toFa(X.iss.length) + ' مورد باز' : '') : '') + (!X ? '<div class="ckc-wt"></div>' : X.iss.length ? ckCut('is', X.iss, 6, x => { const d = daysSince(x.date); return ckRow(ISS_I[x.k] || 'warning', x.hot ? 'r' : '', esc(x.t || '—'), esc([x.no, x.fl, d > 0 ? toFa(d) + ' روز پیش' : ''].filter(Boolean).join('، ')), ckBtn('دیدن', ' data-ckciss="' + esc(x.k + ':' + x.id) + '"')); }) : ckNone('ایراد یا مانع بازی ثبت نشده')) + '</section></div>'
      + '<div class="ckc-s">' + (D.W.some(w => w.e) ? '<section>' + ckH('تقویم کارها') + calBox(ckc.mc = ckc.mc || {}, D.W.filter(w => w.e).map(w => ({t: w.t, s: w.pl, d: w.e, c: w.p >= 100 ? 'd' : w.late ? 'l' : 'o', at: w.at, w: w.p >= 100 ? 'تمام شد' : w.late ? toFa(w.late) + ' روز عقب' : w.p == null ? '' : ckPc(w.p)}))) + '</section>' : '') + (X && X.kv.length ? '<section>' + ckH('کیفیت و ایمنی') + ckKv(X.kv) + (X.hse ? '<div class="ckc-ac">' + ckBtn('گزارش ایمنی', ' data-hsecrep="' + esc(D.name) + '"') + '</div>' : '') + '</section>' : '') + (pf.length ? '<section>' + ckH('بهره‌وری اکیپ', 'هر نفر در روز') + ckKv(pf.map(x => [x.a, (pfPer(x) ? pfFmt(pfPer(x)) : '—') + ' ' + esc(x.u || '')])) + '</section>' : '')
      + (X && X.mt.length ? '<section>' + ckH('مصالح تحویل‌شده', 'از انبار') + ckKv(X.mt.slice(0, 12).map(x => [x[0], esc(x[1])])) + '</section>' : '') + ckSec('برنامهٔ زمانی', [['انجام شده', D.by === 'w' && ckPc(D.p)], ['برنامهٔ امروز', D.g != null && ckPc(D.g)], ['شروع قرارداد', D.b && ckDay(D.b)], ['پایان قرارداد', D.e && ckDay(D.e)]]) + '</div></div>';
  }
  /* ---- پول ---- */
  /* صورت وضعیت و پرداخت روی هم، به ترتیب زمان */
  function ckTrend(S){
    const ev = []; S.forEach(s => { if(s.d && s.amt) ev.push([dayKey(s.d), s.amt, 0]); const P = payLogLive(s.r); let q = 0; P.forEach(e => { const d = normDate(e.date || ''), a = moneyNum(e.amount); if(d){ ev.push([dayKey(d), 0, a]); q += a; } }); const r = s.paid - q, d1 = normDate(payLastDate(s.r) || '') || s.d; if(r > 0 && d1) ev.push([dayKey(d1), 0, r]); });
    if(ev.length < 3) return ''; ev.sort((a, b) => a[0].localeCompare(b[0])); const t0 = +faToDate(ev[0][0]), t1 = Math.max(+faToDate(todayShamsi()), t0 + 864e5); let a = 0, b = 0; const A = [], B = [];
    ev.forEach(e => { const x = Math.max(0, Math.min(100, (+faToDate(e[0]) - t0) / (t1 - t0) * 100)); if(e[1]){ A.push([x, a]); a += e[1]; A.push([x, a]); } if(e[2]){ B.push([x, b]); b += e[2]; B.push([x, b]); } });
    const mx = Math.max(a, b) || 1, pt = (L, v) => [[0, 0]].concat(L, [[100, v]]).map(p => p[0].toFixed(2) + ' ' + (100 - p[1] / mx * 96).toFixed(2)).join('L');
    return '<section>' + ckH('روند کارکرد و پرداخت') + '<div class="ckc-tr"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="ar" d="M' + pt(A, a) + 'V100H0Z"/><path class="a" d="M' + pt(A, a) + '"/><path class="b" d="M' + pt(B, b) + '"/></svg><div class="ckc-cd"><span>' + ckDay(ev[0][0]) + '</span><span>امروز</span></div></div><div class="ckc-lg"><span><u class="c2"></u>صورت وضعیت<b>' + ckTm(a) + '</b></span><span><u class="c1"></u>پرداخت<b>' + ckTm(b) + '</b></span><span>مانده<b>' + ckTm(Math.max(0, a - b)) + '</b></span></div></section>';
  }
  function ckFin(){
    const D = ckc.D, X = ckc.X, fk = ckc.f.k, K1 = D.K.find(k => k.id === fk), of = k => D.S.filter(s => s.cno ? s.cno === ctrNoKey(k.no) : s.cn && normName(s.cn) === normName(k.t)), S = K1 ? of(K1) : D.S, K = K1 ? [K1] : D.K, DD = {M: K1 ? ckMoney(K, S) : D.M}, c = D.c;
    const nb = (ckCan.doc('statement') ? ckBtn(icon('plus') + 'صورت وضعیت', ' data-ckcnew="statement"', !D.S.length) : '') + (ckCan.doc('contract') ? ckBtn(icon('plus') + 'قرارداد یا الحاقیه', ' data-ckcnew="contract"') : '');
    const trm = K1 || (D.K.length === 1 ? D.K[0] : null), ok = (X ? X.ch : []).filter(coOk), pn = (X ? X.ch : []).filter(coOpen);
    return '<div class="ckc-g"><div class="ckc-m">' + (D.K.length > 1 ? ckChips('k', [['', 'همهٔ قراردادها', D.K.length]].concat(D.K.map(k => [k.id, ckB(k.no || k.t)]))) : '')
      + '<section>' + ckH(K1 ? 'قرارداد ' + ckB(K1.no || K1.t) : 'وضعیت مالی', ckAmt(DD), '<span class="ckc-hb">' + nb + '</span>') + ckMon(DD) + '</section>'
      + '<section>' + ckH('صورت وضعیت‌ها', S.length ? toFa(S.length) + ' سند' : '') + (S.length ? '<div class="ckc-tb ckc-ts"><div class="ckc-thd"><span>شماره</span><span>تاریخ</span><span>مبلغ</span><span>پرداخت‌شده</span><span>وضعیت</span></div>'
        + ckCut('st', S, 10, s => '<button type="button" class="ckc-tr1" data-ctpgo="statement¦' + esc(s.id) + '"><span><b>' + (s.no ? ckB(s.no) : '—') + '</b></span><span>' + (ckDay(s.d) || '—') + '</span><span>' + ckTm(s.amt) + '</span><span>' + (s.paid ? ckTm(s.paid) : '—') + '</span><span class="' + (s.done ? 'g' : s.rej ? 'r' : s.ok ? 'a' : '') + '">' + (s.done ? 'پرداخت شد' : s.ok ? 'منتظر پرداخت' : esc(s.st)) + (!s.done && s.H && s.H.days ? '<small>' + toFa(s.H.days) + ' روز نزد ' + esc(s.H.who) + '</small>' : '') + '</span></button>') + '</div>' : ckNone('صورت وضعیتی ثبت نشده')) + '</section>' + ckTrend(S) + '</div>'
      + '<div class="ckc-s"><section>' + ckH(trm ? 'مشخصات قرارداد' : 'قراردادها') + (trm ? ckKv([['عنوان', esc(trm.t || '—')], ['نوع', esc(trm.cost || '—')], ['شروع', ckDay(trm.b) || '—'], ['پایان', trm.e ? ckDay(trm.e) : '—', trm.left < 0 && !trm.done], ['الحاقیه', trm.add ? toFa(trm.add) + ' مورد' : 'ندارد']].concat(trm.pen ? [['جریمهٔ تأخیر', ckTm(trm.pen) + ' تومان', 1]] : [])) + '<div class="ckc-ac">' + ckBtn('باز کردن قرارداد', ' data-ctpgo="contract¦' + esc(trm.id) + '"') + '</div>'
        : D.K.length ? ckCut('ks', D.K, 6, k => '<button type="button" class="ckc-kr" data-ckcf="k:' + esc(k.id) + '"><span><b>' + ckB(k.no || '—') + '</b><small>' + esc(k.t) + '</small></span><span>' + ckTm(k.amt) + '<small class="' + (k.left < 0 && !k.done ? 'r' : '') + '">' + (k.done ? 'تمام شد' : k.e ? ckIn(k.e, ' روز مانده') : '') + '</small></span></button>') : ckNone('قراردادی ثبت نشده')) + '</section>'
      + (X && X.ch.length ? '<section>' + ckH('تغییرات و ادعاها') + ckKv([['پذیرفته', ckTm(ok.reduce((t, x) => t + coAmt(x), 0)) + ' تومان'], ['منتظر تصمیم', toFa(pn.length) + ' مورد', pn.length], ['روز تمدید', toFa(ok.reduce((t, x) => t + coDays(x), 0))]]) + '</section>' : '')
      + (ckCan.ed() ? '<section>' + ckH('اطلاعات بانکی') + (c.iban ? ckKv([['شبا', '<bdi dir="ltr">' + esc(c.iban) + '</bdi>']].concat(c.bank ? [['بانک', esc(c.bank)]] : [], c.hol ? [['به نام', esc(c.hol)]] : [])) : ckRow('identification-card', 'no', 'شبا', 'ثبت نشده', ckBtn('ثبت', ' data-ctcedit="' + esc(D.name) + '"'))) + '</section>' : '') + '</div></div>';
  }
  /* ---- مدارک ---- */
  function ckDocs(){
    const D = ckc.D, L = []; D.docs.forEach(g => g.all.forEach(r => L.push({k: g.kd === 'letter' ? 'letter' : g.kd, d: normDate(admSentDate(g.kd, r) || pick(r, AD.date) || '') || '', r, kd: g.kd, tk: g.tk})));
    D.gen.forEach(f => L.push({k: 'gen', d: normDate(f.d || '') || '', f})); L.sort((a, b) => dayKey(b.d).localeCompare(dayKey(a.d)));
    const TT = [['all', 'همه'], ['contract', 'قرارداد'], ['statement', 'صورت وضعیت'], ['letter', 'نامه'], ['minute', 'صورتجلسه'], ['design', 'نقشه'], ['gen', 'بیمه، گواهی و سایر']], q = normName(ckc.f.q || ''), V = L.filter(x => (ckc.f.d === 'all' || x.k === ckc.f.d));
    const ttl = x => x.f ? x.f.t : x.kd === 'statement' ? pick(x.r, AD.sName) || 'صورت وضعیت' : x.kd === 'contract' ? pick(x.r, AD.cTitle) || 'قرارداد' : x.kd === 'letter' ? pick(x.r, AD.lSubject) || 'نامه' : x.kd === 'design' ? dsTitle(x.r) : mnTitleOf(x.r, 90), no = x => x.f ? x.f.ty || '' : String(pick(x.r, AD[ADM_NO_KEYS[x.kd]] || []) || '');
    const Q = q ? V.filter(x => normName(ttl(x) + ' ' + no(x)).indexOf(q) !== -1) : V;
    const card = x => { const A = x.f ? ckT(() => x.f.f ? attachList(x.f.f) : [], []) : null, st = x.f ? '' : ckT(() => String(effectiveReview(x.r) || ''), '');
      return '<div class="ckc-dc"' + (A && A.length ? ' data-fvl="' + esc(x.f.f) + '" data-fvtitle="' + esc(x.f.t) + '"' : '') + '><button type="button" class="o"' + (x.f ? (A.length ? ' data-fv="0"' : ' disabled') : ' data-ctpgo="' + x.kd + '¦' + esc(ckId(x.r)) + '"') + '><span class="tp" style="--c:' + dcTone(x.k) + '">' + dcIcon(x.k) + '<em>' + (x.f ? esc(x.f.ty || '') : (x.kd === 'statement' ? 'صورت وضعیت ' : '') + (no(x) ? ckB(no(x)) : x.kd === 'minute' ? 'صورتجلسه' : x.kd === 'letter' ? 'نامه' : '')) + '</em></span><b>' + esc(toFa(ttl(x))) + '</b><small>' + esc([x.d ? ckDay(x.d) : '', x.tk === 'letter-in' ? 'دریافتی' : x.tk === 'letter-out' ? 'ارسالی' : st].filter(Boolean).join('، ')) + '</small></button>' + (x.f ? '' : admDlBtnHtml(x.kd, x.r, 'ckc-dl')) + '</div>'; };
    return '<div class="ckc-m w"><div class="ckc-fb">' + ckDct('d', TT.map(t => [t[0], t[1], t[0] === 'all' ? L.length : L.filter(x => x.k === t[0]).length]).filter(t => t[2] || t[0] === 'all')) + '<label class="ckc-sr">' + icon('magnifying-glass') + '<input type="search" data-ckcq placeholder="نام یا شمارهٔ سند" value="' + esc(ckc.f.q || '') + '"></label>' + '</div>'
      + '<div class="ckc-dg">' + (ckc.f.d === 'all' && !q ? D.V.miss.map(t => '<div class="ckc-dc no"><span class="tp">' + icon(t === 'بیمه‌نامه' ? 'shield-check' : 'medal') + '</span><b>' + t + '</b><small>ثبت نشده</small>' + (ckCan.ed() ? ckBtn('ثبت', ' data-ctcedit="' + esc(D.name) + '"') : '') + '</div>').join('') : '') + ckCut('dc', Q, 16, card) + '</div>' + (Q.length ? '' : ckNone(q ? 'سندی با این نام نیست' : 'سندی ثبت نشده'))
      + (D.V.length ? '<section class="ckc-vl">' + ckH('اعتبار بیمه و گواهی‌ها') + '<div>' + ckVal(D, 20, 1) + '</div></section>' : '') + '</div>';
  }
  /* ---- افراد ---- */
  function ckMen(){
    const D = ckc.D, C = ckc.C, c = D.c, R = ctcPeople(c), rep = ctrRepsOf(c), tel = can('ctr.contact') || can('ctr.callmgmt') || R.length, by = ckc.f.b, m = C && (by === 'zone' ? C.zone : by === 'skill' ? C.skill : C.act), G = m ? Object.keys(m).map(k => [k, m[k]]).filter(x => x[1]).sort((a, b) => b[1] - a[1]) : [], mx = G.length ? G[0][1] : 1;
    const seg = '<span class="ckc-sg" role="group" aria-label="بازه">' + CKC_R.map(x => '<button type="button" data-ctrange="' + x[0] + '" class="' + (ckc.mode === x[0] ? 'on' : '') + '">' + x[1] + '</button>').join('') + '<button type="button" data-ctcus' + (/^c:/.test(ckc.mode) ? ' class="on" data-ctrange="' + esc(ckc.mode) + '"' : '') + ' title="از تاریخ تا تاریخ">' + icon('calendar-blank') + 'دلخواه</button></span>';
    return '<div class="ckc-g"><div class="ckc-m"><section>' + ckH('حضور روزانه', '', seg) + (!C ? '<div class="ckc-wt big"></div>' : !C.days ? ckNone('در این بازه حضوری ثبت نشده', 'بازهٔ بلندتری را انتخاب کنید.')
        : '<p class="ckc-ln"><b>' + toFa(C.days) + '</b> روز حضور از ' + toFa(C.dates.length) + ' روز، میانگین <b>' + toFa(Math.round(C.n / C.days)) + '</b> نفر، بیشترین <b>' + toFa(C.max) + '</b> نفر، جمع <b>' + toFa(C.n) + '</b> نفر‌روز' + (C.os ? '، <b>' + toFa(C.os) + '</b> استادکار' : '') + '</p>' + ckBars(C, 366, 1) + '<div class="ckc-cd"><span>' + ckDay(C.dates[0]) + '</span><span>' + ckDay(C.dates[C.dates.length - 1]) + '</span></div>') + '</section>'
      + (C && C.days ? '<section>' + ckH('توزیع نیرو', '', '<span class="ckc-sg" role="group">' + [['zone', 'محل'], ['skill', 'تخصص'], ['act', 'فعالیت']].map(x => '<button type="button" data-ckcf="b:' + x[0] + '" class="' + (by === x[0] ? 'on' : '') + '">' + x[1] + '</button>').join('') + '</span>') + '<div class="ckc-hb2">' + (G.length ? ckCut('gb', G, 8, x => '<div><span>' + esc(toFa(x[0])) + '</span>' + ckBar(x[1] / mx * 100) + '<b>' + toFa(x[1]) + '</b></div>') : ckNone('چیزی نوشته نشده')) + '</div></section>'
        + '<section>' + ckH('گزارش‌های روزانه') + '<div class="ckc-dl2">' + ckCut('lg', C.log, 8, x => '<div><em>' + ckDay(x.d) + '</em><span><b>' + esc(x.a) + '</b><small>' + esc(toFa(x.z)) + '</small></span><i>' + toFa(x.n) + ' نفر</i></div>') + '</div></section>' : '') + '</div>'
      + '<div class="ckc-s"><section>' + ckH('نمایندگان') + (R.length || rep.length ? (R.length ? R : rep.map(x => ({n: x.n, role: x.r, p: ''}))).map(x => ckPp(x.n ? esc(initialsOf(x.n)) : icon('user'), esc(x.n || D.name), esc(x.role || ''), x.p && tel ? ckTel(x.p, x.n || x.role) : '')).join('') : ckNone('شماره‌ای ثبت نشده', '', ckCan.ed() ? ckBtn('ثبت', ' data-ctcedit="' + esc(D.name) + '"') : '')) + '</section>'
      + ckIdent(D, D.ty === 'sup' ? 'مشخصات تأمین‌کننده' : 'مشخصات پیمانکار', [['نوع', esc(ctrTypeLabel(D.ty === 'sup' ? 'sup' : 'ctr'))], ['رشته', esc(ckT(() => ctrDiscInfo(D.name).t, '') || c.d || '—')], ['تخصص', c.s && esc(c.s)]]) + ckProjects(D) + '</div></div>';
  }
  /* ---- سابقه ---- */
  /* رویدادها [{d, t, s, ic, at}]، تازه‌ترین اول، زیر نام هر ماه */
  function ckTl(L){ let mo = ''; return '<div class="ckc-tl">' + ckCut('ev', L, 20, e => { const p = faParts(e.d), k = p[0] + '/' + p[1], h = k === mo ? '' : '<h4>' + FA_MONTHS[p[1] - 1] + ' ' + toFa(p[0]) + '</h4>'; mo = k; const tg = e.at ? 'button type="button"' + e.at : 'div';
        return h + '<' + tg + ' class="r"><i>' + icon(e.ic) + '</i><span><b>' + e.t + '</b>' + (e.s ? '<small>' + esc(e.s) + '</small>' : '') + '</span><em>' + ckDay(e.d) + '</em></' + (e.at ? 'button' : 'div') + '>'; }) + '</div>'; }
  function ckLog(){
    const D = ckc.D, E = ckEvents(D, ckc.X), f = ckc.f.l, L = E.filter(e => f === 'all' || e.k === f), P = ckc.C0 ? ckc.C0.ph : [], n = k => E.filter(e => e.k === k).length;
    return '<div class="ckc-g"><div class="ckc-m">' + ckChips('l', [['all', 'همه', E.length], ['ok', ckc.kind.okT, n('ok')], ['fin', 'قرارداد و پول', n('fin')], ['work', 'کار و ایراد', n('work')], ['doc', 'نامه و جلسه', n('doc')]].concat((ckc.kind.lg || []).map(x => [x[0], x[1], n(x[0])])).filter(x => x[2] || x[0] === 'all'))
      + (L.length ? ckTl(L) : ckNone('هنوز اتفاقی ثبت نشده')) + '</div>'
      + '<div class="ckc-s">' + (ckc.kind.phs ? '<section>' + ckH(ckc.kind.phs, P.length ? toFa(P.length) + ' عکس' : '') + (P.length ? '<div class="ckc-pg" data-fvl="' + esc(P.map(x => x.a.full).join('\n')) + '" data-fvtitle="' + esc(D.name) + '">' + P.slice(0, 10).map((x, i) => '<button type="button" data-fv="' + i + '" title="' + esc([ckDay(x.d), x.z].filter(Boolean).join('، ')) + '">' + (x.v ? icon('play') : wsImgFull(x.a)) + '<small>' + ckDay(x.d) + '</small></button>').join('') + '</div>' : ckNone('عکسی ثبت نشده')) + '</section>' : '') + '</div></div>';
  }

  /* ---- سرصفحه ---- */
  /* حساب کاربری نماینده یا هر عضو این تیم؛ بی‌حساب، دکمهٔ پیام نیست */
  const ckUser = n => ckT(() => { const c = ctrContactOf(n); return (c && c.sv && c.sv.u) || coMembers(ctrCanon(n)).map(u => (window.listNamesAll ? window.listNamesAll() : []).find(a => nameKey(a) === u)).filter(Boolean)[0]; }, '') || '';
  const ckAct = (t, ic, at, main) => '<button type="button" class="ckc-bt' + (main ? ' pr' : '') + '"' + at + '>' + icon(ic) + t + '</button>';
  /* تماس: اگر شماره‌ای هست؛ وگرنه ثبتش برای کسی که پرونده را ویرایش می‌کند */
  const ckActTel = D => ctcPeople(D.c).length ? ckAct('تماس', 'phone', ' data-ctcall="' + esc(D.name) + '"', 1) : ckCan.ed() ? ckAct('ثبت شماره', 'phone', ' data-ctcedit="' + esc(D.name) + '"', 1) : '';
  const ckMnBase = D => (ckCan.ed() ? [['identification-card', 'ویرایش پرونده', ' data-ctcedit="' + esc(D.name) + '"']] : []).concat(ckc.kind.ty !== 'own' && ckT(() => unitsOfOwner(D.name).length, 0) ? [['buildings', 'پروندهٔ مالکیت', ' data-ckcown="1"']] : []), ckMnAva = D => ckT(() => canAny('ctr.contact', 'ctr.edit', 'write.adm'), false) ? [['camera', 'تغییر عکس', ' data-ctava="' + esc(D.name) + '"']] : [];
  CKC_KIND.ctr = {ty: 'ctr', tabs: CKC_T, view: {all: ckAll, work: ckWork, fin: ckFin, docs: ckDocs, men: ckMen, log: ckLog}, data: ckcData, who: 'پیمانکار', ph: 'آخرین عکس کار', phs: 'تصاویر کار',
    sub: D => { const R = ctrRepsOf(D.c)[0]; return [ckT(() => ctrDiscInfo(D.name).t, '') || D.c.d || (D.ty === 'sup' ? 'تأمین‌کننده' : 'پیمانکار'), R && R.n, R && R.n && R.r]; },
    act: D => { const u = ckUser(D.name); return ckActTel(D) + (u ? ckAct('پیام', 'chat-circle', ' data-ckcmsg="' + esc(u) + '"') : ckCan.ed() ? ckAct('پرونده', 'identification-card', ' data-ctcedit="' + esc(D.name) + '"') : ''); },
    menu: D => ckMnBase(D).concat(ckCan.ed() ? [['compass', 'رشتهٔ کار', ' data-discfor="' + esc(D.name) + '"']] : [], ckMnAva(D), ckCan.doc('statement') ? [['money', 'صورت وضعیت تازه', ' data-ckcnew="statement"']] : [], ckCan.doc('contract') ? [['file-plus', 'قرارداد تازه', ' data-ckcnew="contract"']] : []),
    load(me, live){ const name = me.D.name;
      /* نیروی ماه؛ اگر عکسی در این ماه نبود، عکس‌های سه ماه */
      ckCrewLoad(name, 'month').catch(() => ckCrew({}, name)).then(async C => { if(!live()) return; me.C0 = C; if(me.mode === 'month') me.C = C; ckPhoto(); ckPaint();
        if(!C.ph.some(x => !x.v)){ const Q = await ckCrewLoad(name, 'quarter').catch(() => null); if(live() && Q && Q.ph.length){ C.ph = Q.ph; ckPhoto(); if(me.tab === 'log') ckPaint(); } } });
      ckSite(name).then(X => { if(live()){ me.X = X; ckPaint(); } });
      if(!me.D.W.some(w => w.p > 0) && window.ctrPrgData) window.ctrPrgData(name).then(P => { if(live() && P && P.pct > 0){ me.D.by = 'w'; me.D.p = Math.round(P.pct); ckPaint(); } }).catch(() => {}); }};
  const ckTrN = D => D.av ? D.name : ctrPxN(D.name);
  function ckHead(D){
    const k = ckc.kind, img = D.av ? '' : ckT(() => avatarOf(D.name), ''), N = esc(toFa(ckTrN(D))), mn = k.menu(D);
    return '<div class="ckc-ph"></div><div class="ckc-t"><span class="ckc-av">' + (img ? '<img src="' + esc(img) + '" alt="">' : D.av || esc(initialsOf(D.name))) + '</span><div class="ckc-n"><h2>' + N + '</h2><small>' + esc(k.sub(D).filter(Boolean).join('، ')) + '</small></div><div class="ckc-x"><span class="ckc-act">' + k.act(D) + '</span>'
      + (mn.length ? '<button type="button" class="ckc-bt i" data-ckcmenu aria-label="کارهای دیگر" aria-expanded="false">' + icon('dots-three') + '</button><div class="ckc-mu" role="menu" hidden>' + mn.map(x => '<button type="button" role="menuitem"' + x[2] + '>' + icon(x[0]) + x[1] + '</button>').join('') + '</div>' : '')
      + '<button type="button" class="ckc-bt i cl" data-ctx aria-label="بستن کارت">' + icon('x') + '</button></div></div>'
      + '<div class="ckc-tbs" role="tablist">' + k.tabs.filter(t => D.tabs ? D.tabs.includes(t[0]) : t[0] !== 'fin' || D.seeM).map(t => '<button type="button" role="tab" data-ckct="' + t[0] + '" aria-selected="' + (t[0] === ckc.tab) + '">' + t[1] + '</button>').join('') + '</div>';
  }
  /* آخرین عکس کارش، محو در کنار سرصفحه؛ با زدنش نمایشگر باز می‌شود. بی‌عکس، سرصفحه ساده می‌ماند */
  function ckPhoto(){ const bx = ckc.bg.querySelector('.ckc-ph'), x = ckc.C0 && ckc.C0.ph.find(p => !p.v && wsImgFull(p.a)); if(!bx || !x) return;
    bx.innerHTML = wsImgFull(x.a) + '<button type="button" data-fv="0" title="' + esc(x.z) + '">' + icon('camera') + '<span>' + ckc.kind.ph + '، ' + ckDay(x.d) + '</span></button>'; bx.dataset.fvl = x.a.full; bx.dataset.fvtitle = ckc.D.name; bx.classList.add('on'); }
  const ckPaint = how => { if(!ckc || !ckc.bg.isConnected) return; const b = ckc.bg.querySelector('.ckc-b'); uiPaint(b, ckc.host && ckc.host.view(ckc) || ckc.kind.view[ckc.tab](), ckc.kind.pnt); if(ckc.kind.after) ckc.kind.after(b); if(ckc.host) ckc.host.paint(ckc); if(how){ b.scrollTop = 0; moIn(b.firstElementChild, how); } };
  function ckTab(k){ if(!ckc || ckc.tab === k) return; const ix = x => ckc.kind.tabs.findIndex(t => t[0] === x), how = ix(k) > ix(ckc.tab) ? 'next' : 'prev'; ckc.tab = k;
    ckc.bg.querySelectorAll('[data-ckct]').forEach(b => { const on = b.dataset.ckct === k; b.setAttribute('aria-selected', on); if(on) b.scrollIntoView({block: 'nearest', inline: 'nearest'}); }); ckPaint(how); }
  /* رفتن از کارت به جای دیگر: دکمهٔ «برگشت» همین کارت را دوباره باز می‌کند */
  function ckcNav(m){ if(ckc && ckc.host && ckc.bg === m) return ckc.host.leave(); const n = m.dataset.ctname || '', k = CKC_KIND[m.dataset.ctk]; if(n) ckT(() => pushNavBack((k ? 'کارت ' : 'پروندهٔ ') + (m.dataset.cttitle || n), () => (k && k.open || openContractorProfile)(n))); }
  async function ckRange(mode){ const me = ckc, tk = me.tk = (me.tk || 0) + 1; me.mode = mode; me.C = null; me.more.lg = me.more.gb = 0; ckPaint(); let C = null; try{ C = await ckCrewLoad(me.D.name, mode); }catch(e){ C = ckCrew({}, me.D.name); } if(ckc === me && me.tk === tk){ me.C = C; ckPaint(); } }

  /* پنجرهٔ دیگری روی bg باز است؟ */
  const ckUnder = bg => { const zi = x => +getComputedStyle(x).zIndex || 0; return Array.from(document.querySelectorAll('.modal-bg, .fv-bg')).some(x => x !== bg && !x.hidden && x.getClientRects().length && (zi(x) > zi(bg) || (zi(x) === zi(bg) && bg.compareDocumentPosition(x) & 4))); };
  /* ty: نوع کارت وقتی از پروندهٔ طرف نمی‌آید (شخص)
     host: کارت به‌جای پنجرهٔ خودش در قاب دیگری می‌نشیند (میز رسیدگی): {el, close، leave برای رفتن به جای دیگر، view نمای خلاصهٔ خودش (خالی یعنی همان نمای کارت)، paint پس از هر نقاشی، back وقتی پنجرهٔ رویی بسته شد} */
  function ckcOpen(name, tab, ty, host){
    const kind = CKC_KIND[ty] || CKC_KIND[ckT(() => ctrTypeOf(name), '')] || CKC_KIND.ctr;
    const prev = ckc && (ckc.host ? ckc : ckc.prev), bg = host ? document.createElement('div') : moGone(document.createElement('div')); moDrop('ctProfModal'); if(ty) bg.dataset.ctk = ty;
    if(host) bg.className = 'ckq-c'; else{ bg.id = 'ctProfModal'; bg.className = 'modal-bg ckc-bg';
      /* با بسته شدن این پنجره، کارت قاب زیرین دوباره کارت فعال است */
      const rm = bg.remove; bg.remove = () => { rm.call(bg); if(ckc === me && me.prev && me.prev.bg.isConnected){ ckc = me.prev; ckc.host.back(me.shut); } }; }
    ckc = {host: host || null, prev: !host && prev && prev.bg.isConnected ? prev : null, bg, kind, tab: kind.view[tab] ? tab : 'all', mode: 'month', f: {w: 'all', k: '', d: 'all', b: 'zone', l: 'all', o: 'all', q: ''}, more: {}, D: null, X: null, C: null, C0: null};
    const me = ckc, tl = () => { me.D = kind.data(name); bg.dataset.ctname = name; if(me.D.name !== name) bg.dataset.cttitle = me.D.name; if(me.D.tabs && !me.D.tabs.includes(me.tab)) me.tab = me.D.tabs[0]; }; tl();   /* کارگر و طبقه با کدشان باز می‌شوند، نه نام */
    const tint = '--ty:var(--ty-' + (me.D.ty === 'sup' ? 'sup' : me.D.tint || kind.ty) + ')';
    if(host){ bg.setAttribute('style', tint); bg.innerHTML = '<div class="ckq-h" data-ckh>' + ckHead(me.D) + '</div><div class="ckc-b"></div>'; host.el.replaceChildren(bg); }
    else bg.innerHTML = '<div class="ckc" style="' + tint + '" role="dialog" aria-modal="true" aria-label="' + esc(me.D.name) + '"><div class="ckc-h" data-ckh>' + ckHead(me.D) + '</div><div class="ct-body ckc-b"></div></div>';
    if(!host){ document.body.appendChild(bg); document.body.classList.add('ctp-open'); } ckPaint();
    const close = () => { if(host) return host.close(); me.shut = 1; document.removeEventListener('keydown', esc1, true); document.body.classList.remove('ctp-open'); bg.remove(); };
    const menu = on => { const m = bg.querySelector('.ckc-mu'); if(!m) return; m.hidden = !on; bg.querySelector('[data-ckcmenu]').setAttribute('aria-expanded', on); };
    /* در فاز capture: با منوی باز، Escape فقط منو را می‌بندد؛ با پنجرهٔ دیگری روی کارت، کاری نمی‌کند */
    function esc1(e){ if(!bg.isConnected){ document.removeEventListener('keydown', esc1, true); return; } if(e.key !== 'Escape' || document.documentElement.classList.contains('nf-dr')) return; const m = bg.querySelector('.ckc-mu');
      if(m && !m.hidden){ e.stopImmediatePropagation(); menu(false); return; } if(!ckUnder(bg)) close(); }
    if(!host) document.addEventListener('keydown', esc1, true);
    bg.addEventListener('click', e => { const t = e.target, q = s => t.closest(s); let b;
      if((t === bg && !host) || q('[data-ctx]')) return close();
      if((b = q('[data-ckcmenu]'))) return menu(b.getAttribute('aria-expanded') !== 'true'); menu(false);
      if((b = q('[data-ckct]'))) return ckTab(b.dataset.ckct); if(q('[data-ckcown]')){ const n = me.D.name; ckcNav(bg); return ckcOpen(n, 'all', 'own'); }
      if((b = q('[data-ckcgo]'))){ const s = (b.dataset.ckcset || '').split(':'); if(s[1]) me.f[s[0]] = s[1]; ckTab(b.dataset.ckcgo); if(b.dataset.ckcat === 'iss'){ const x = bg.querySelector('#ckcIss'); if(x) x.scrollIntoView({block: 'start'}); } return; }
      if(me.mc && q('[data-mcd], [data-mcn]')){ calBoxGo(me.mc, e); return ckPaint(); }
      if((b = q('[data-ckcf]'))){ const i = b.dataset.ckcf.indexOf(':'); me.f[b.dataset.ckcf.slice(0, i)] = b.dataset.ckcf.slice(i + 1); me.more = {}; return ckPaint(); }
      if((b = q('[data-ckcmore]'))){ const s = b.dataset.ckcmore.split(':'); me.more[s[0]] = +s[1]; return ckPaint(); }
      if((b = q('[data-ctrange]'))){ if(b.dataset.ctrange !== me.mode) ckRange(b.dataset.ctrange); return; }
      if((b = q('[data-ckcmsg]'))) return openNudge(b.dataset.ckcmsg, 'ctr', '', kind.who + ' ' + name);
      const back = () => { ckcNav(bg); if(!host) close(); };
      if(kind.click && kind.click(q, me, back)) return;
      /* یک مورد دفتر (سؤال فنی، مدرک پیمانکار)، خود دفتر، یا فرم تازهٔ آن */
      if((b = q('[data-ckcreg]'))){ const [k, id] = b.dataset.ckcreg.split('¦'); back(); if(id === '+') regOpen(k).then(() => { RG.draft = rgBlank(k); regPaint(); }); else if(id) window.regGo(k, id); else regOpen(k); return; }
      if((b = q('[data-ckcnew]'))){ back(); return homeNewDoc(b.dataset.ckcnew); }
      if((b = q('[data-ckcsk]'))){ back(); return window.spGoSkill(b.dataset.ckcsk); }
      if((b = q('[data-ckciss]'))){ const i = b.dataset.ckciss.indexOf(':'), k = b.dataset.ckciss.slice(0, i), x = me.X && me.X.iss.find(y => y.k === k && String(y.id) === b.dataset.ckciss.slice(i + 1)); if(x){ back(); issTry(() => ISS_SRC.find(s => s.k === k).go(x)); } }
    });
    bg.addEventListener('input', e => { if(!e.target.matches('[data-ckcq]')) return; me.f.q = e.target.value; clearTimeout(me.qt); me.qt = setTimeout(ckPaint, 180); });
    const load = () => { const n0 = name; kind.load(me, () => ckc === me && bg.isConnected && name === n0); };
    /* همان کارت برای یکی دیگر از همین نوع (طبقهٔ بالاتر، واحد بعدی) بی‌آن‌که بسته شود */
    me.go = (n, how) => { name = n; me.X = me.C = me.C0 = null; me.more = {}; tl(); if(!host) bg.querySelector('.ckc').setAttribute('aria-label', me.D.name); bg.querySelector('[data-ckh]').innerHTML = ckHead(me.D); ckPaint(how); load(); };
    load();
  }
