  /* ====== میز رسیدگی: پنجرهٔ «کارت‌های فعالیت» ======
     فهرست کارها یک طرف، خود کار طرف دیگر. فهرست از deckBuild (deck.js) می‌آید و گروه‌بندی‌اش از lib/desk-list.mjs.
     زبانه‌ها فقط می‌گویند کار نزد کیست: «نوبت شما» یا «نزد دیگران». بالای هر کار یک جمله می‌گوید چه از کاربر خواسته شده و دکمه‌ها
     زیر همان جمله‌اند؛ بعد نمودار گردش و فایل‌ها. بقیه پشت «جزئیات بیشتر» است که همان کارت کامل سند یا فعالیت را نشان می‌دهد
     (ckcOpen با host)، پس هر دکمه و هر اجازه یک جا نوشته شده. پس از ثبت، مورد بعدی باز می‌شود. موردی که کارت ندارد (گزارش ثبت‌نشده،
     مانع گزارش‌شده) نمای سادهٔ خودش را می‌گیرد.
     ظاهر: css/689-review-desk.css (پیشوند ckq) */
  let deckWho = '', ckq = null;
  const CKQ_TABS = [['me', 'نوبت شما'], ['oth', 'نزد دیگران'], ['b-mgr', 'اخبار مدیریت'], ['done', 'انجام‌شده']], CKQ_BY = [['br', 'دفتر فنی و اجرایی'], ['who', 'مسئول'], ['due', 'موعد'], ['cat', 'نوع کار']], CKQ_LTR = [[1, 'فردا'], [3, 'سه روز دیگر'], [7, 'هفتهٔ بعد']];
  const CKQ_SH = {'k-st': 'صورت وضعیت', 'k-ct': 'قرارداد', 'k-lt': 'نامه', 'k-mn': 'صورتجلسه', 'k-ds': 'نقشه', 'k-gen': 'ابلاغ و اداری', 'k-eng': 'طراحی', 'k-ex': 'اجرا', 'k-pm': 'مجوز و تحویل', 'k-pr': 'تدارکات', 'k-miss': 'گزارش', 'done-adm': 'دفتر فنی', 'done-exec': 'اجرایی'};
  const DECK_CAT_ICON = Object.fromEntries(Object.entries({'k-ds': 'drafting', 'k-pr': 'shopping-cart-simple', 'k-st': 'file-text', 'k-ct': 'file-contract', 'k-lt': 'envelope-simple', 'k-mn': 'meeting', 'k-gen': 'megaphone', 'k-eng': 'compass', 'k-ex': 'site', 'k-pm': 'shield-check', 'k-miss': 'file-dashed',
    'n-stuck': 'prohibit', 'n-rv': 'clock', 'n-ok': 'check-circle', 'n-blk': 'warning', 'n-emp': 'user', 'n-due': 'calendar-x', 'n-pay': 'money', 'done-adm': 'check-circle', 'done-exec': 'check-circle'}).map(([k, v]) => [k, icon(v)]));
  /* رنگ هر دسته همان رنگ بخش خودش در همه‌جای سامانه است */
  const CKQ_SEC = {'k-st': 'statement', 'k-ct': 'contract', 'k-lt': 'letter', 'k-mn': 'minute', 'k-ds': 'design', 'k-gen': 'alert', 'k-eng': 'disc', 'k-pm': 'ptw', 'k-ex': 'tasks', 'k-pr': 'prc', 'k-miss': 'crew', 'n-emp': 'g:hr', 'n-rv': 'smt', 'n-pay': 'cc'}, CKQ_ST = {'n-stuck': 'red', 'n-due': 'amber', 'n-blk': 'amber', 'n-ok': 'green', 'done-adm': 'green', 'done-exec': 'green'};
  const ckqIc = g => '<span class="ict m h-' + (SEC_H[CKQ_SEC[g]] || CKQ_ST[g] || 'blue') + '">' + (DECK_CAT_ICON[g] || icon('cards')) + '</span>';
  const ckqGrp = g => DECK_GROUPS.find(z => z.g === g) || {}, ckqSh = g => CKQ_SH[g] || ckqGrp(g).t || '', ckqTx = s => toFa(String(s || '').replace(/\s+[—–-]\s+/g, '، ').replace(/\s*·\s*/g, '، '));
  const ckqBox = () => document.getElementById('deckModal'), ckqOn = () => { const m = ckqBox(); return !!(m && !m.hidden && ckq); }, ckqPh = () => matchMedia('(max-width:820px)').matches;
  function deckWhosOf(x){ const seen = new Set(); return ((x.whos && x.whos.length) ? x.whos : [x.who]).filter(n => { const k = nameKey(n); if(!n || seen.has(k)) return false; seen.add(k); return true; }); }

  /* ---- «بعداً»: هر کار تا روزی که خود کاربر گفته ته فهرست می‌ماند ---- */
  const ckqLtKey = () => 'siteLogM.deckLater.' + nameKey(activeUserName());
  function ckqLt(m){ try{ if(m) localStorage.setItem(ckqLtKey(), JSON.stringify(m)); else return deskLater(JSON.parse(localStorage.getItem(ckqLtKey()) || '{}') || {}, todayShamsi()); }catch(e){} return m || {}; }

  /* ---- فهرست ---- */
  function ckqNorm(x){
    const z = ckqGrp(x.grp), me = nameKey(activeUserName()), g = x.goto || {}, who = deckWhosOf(x), k = x.cat === 'missing' ? '' : ckT(() => deckKindOf(x), '');
    const N = {id: (z.news ? 'n:' : z.doneGrp ? 'd:' : '') + (k && g.id ? k + ':' + g.id : x.fid), x, k, br: z.p || 'b-exec', mine: !!x.forMe || who.some(n => nameKey(n) === me), hot: x.level === 'hot', late: z.news || z.doneGrp ? null : deckLateOf(x), who, cat: x.grp, date: x.__when || '', t: ckqTx(x.title)}; N.tab = z.news ? 'b-mgr' : z.doneGrp ? 'done' : N.mine ? 'me' : 'oth'; return N; }
  function ckqLoad(){ deckItems = deckBuild(true); const s = new Set(); ckq.L = deckItems.map(ckqNorm).filter(N => !s.has(N.id) && s.add(N.id)); ckq.later = ckqLt(); }
  const ckqGet = id => ckq.L.find(N => N.id === id);
  /* موردهای یک زبانه؛ در «نزد دیگران» با صافی شخص */
  function ckqPool(tab, all){ const w = all || tab !== 'oth' ? '' : nameKey(ckq.who); return ckq.L.filter(N => N.tab === tab && (!w || N.who.some(n => nameKey(n) === w))); }
  /* چیدمان هر زبانه جدا یاد می‌ماند: نوبت شما با دو بخش دفتر فنی و اجرایی، نزد دیگران با نام هر نفر */
  const ckqBys = () => CKQ_BY.filter(b => b[0] !== (ckq.tab === 'me' ? 'who' : 'br')), ckqBy = () => { const v = ckq.byAll || ckT(() => upref(ckq.tab === 'me' ? 'deskBy' : 'deskByO'), '') || '', L = ckqBys(); return L.some(b => b[0] === v) ? v : L[0][0]; };
  /* جای شروع: کار خود کاربر، و اگر نبود کارهای تیم برای کسی که اجازه‌اش را دارد */
  const ckqStart = () => ckqPool('me').length || deckMineOnly() || !ckT(() => can('deck.allFirst'), false) || !ckqPool('oth').length ? 'me' : 'oth';
  const ckqMsg = x => x.cat === 'missing' && x.goto && x.goto.id ? 'گزارش روزانهٔ ' + ckDay(x.goto.id) + ' ثبت نشده' : ckqTx(x.text);
  /* کاری که از خود کاربر خواسته شده، در دو سه کلمه */
  const CKQ_RV = {'بررسی داخلی': 'بررسی و تأیید', 'بررسی پیمانکار': 'تأیید', 'بررسی کارفرما': 'تأیید', 'تأیید داخلی': 'ارسال', 'تأیید پیمانکار': 'ارسال به کارفرما', 'تایید شده': 'پرداخت'};
  function ckqDo(N){ const x = N.x, k = N.k, r = k && k !== 'task' && x.goto ? ckdRow(k, x.goto.id) : null; if(x.cat === 'missing') return 'نوشتن گزارش';
    if(k === 'task'){ const t = deckRowOf(x, 'task'); if(!t || t.__adm) return 'رسیدگی'; const c = taskStatus(t).cls; return c === 'done' ? 'تأیید پایان' : ckqGrp(N.cat).g === 'k-gen' ? 'انجام' : c === 'doing' ? 'ثبت پیشرفت' : 'شروع کار'; }
    if(!r) return ''; if(k === 'minute') return 'انجام'; if(k === 'letter') return ltrDirOf(r) === 'دریافتی' ? 'رسیدگی' : 'ارسال'; if(k === 'design') return (dsNextOf(dsStOf(r)) || {}).t || 'ثبت مرحله';
    const v = String(effectiveReview(r) || '') || RV_DRAFT; return v === RV_DRAFT ? 'تکمیل و ارسال' : /^رد/.test(v) ? 'اصلاح' : CKQ_RV[v] || ''; }
  /* نوبت شما: کار خواسته‌شده و جایش؛ بقیه: نزد چه کسی */
  function ckqSub(N, me){ const x = N.x, w = N.who.map(n => esc(n)), n = w.length > 2 ? w[0] + ' و ' + toFa(w.length - 1) + ' نفر دیگر' : w.join(' و ');
    if(N.tab === 'done') return [n, N.date ? 'پایان ' + ckDay(N.date) : ''].filter(Boolean).join('، ');
    if(N.tab === 'b-mgr' || x.cat === 'missing') return (me ? '<u>نوشتن گزارش</u>، ' : '') + esc(ckqMsg(x));
    const go = me ? ckT(() => ckqDo(N), '') : ''; if(N.k && N.k !== 'task') return me ? '<u>' + esc(go || ckqSh(N.cat)) + '</u>' : ckqBy() === 'who' && w.length < 2 ? esc(ckqSh(N.cat)) : n ? 'نزد ' + n : '';
    const r = N.k === 'task' ? deckRowOf(x, 'task') : null, p = r && !r.__adm ? String(pick(r, T.pos) || '') : ''; return [me ? go && '<u>' + go + '</u>' : ckqBy() === 'who' && w.length < 2 ? '' : n, esc(toFa(p))].filter(Boolean).join('، ') || esc(ckqSh(N.cat)); }
  function ckqLate(N){ if(ckq.later[N.id]) return ['', ckDay(ckq.later[N.id])]; const d = N.late; return d > 0 ? ['r', toFa(d) + ' روز گذشته'] : N.tab === 'b-mgr' || N.tab === 'done' ? ['', ''] : N.hot ? ['r', 'فوری'] : d === 0 ? ['t', 'امروز'] : d === -1 ? ['t', 'فردا'] : d != null ? ['', toFa(-d) + ' روز مانده'] : ['', '']; }
  function ckqGroups(){
    let P = ckqPool(ckq.tab); if(ckq.cat) P = P.filter(N => N.cat === ckq.cat);
    if(ckq.q){ const q = faFold(ckq.q).split(/\s+/).filter(Boolean); P = P.filter(N => { const h = faFold([N.t, N.who.join(' '), ckqSh(N.cat), ckqTx(N.x.text)].join(' ')); return q.every(w => h.includes(w)); }); }
    if(ckq.tab === 'done') return deskDone(P, todayShamsi());
    const by = ckqBy(); if(ckq.tab === 'b-mgr' && by !== 'who') return deskGroups(P, {by: 'cat', later: new Set(Object.keys(ckq.later))}).map(g => [g[0], g[0] === 'later' ? g[1] : ckqGrp(g[0]).t || g[1], g[2]]);
    return deskGroups(P, {by, solo: 1, later: new Set(Object.keys(ckq.later))}).map(g => [g[0], by === 'cat' && g[0] !== 'later' ? ckqGrp(g[0]).t || g[1] : g[1], g[2]]);
  }
  const ckqAt = (k, v) => ' data-ckq="' + k + (v == null ? '' : ':' + esc(v)) + '"', ckqIb = (ic, t, at, on) => '<button type="button" class="ckc-bt i' + (on ? ' on' : '') + '"' + at + ' title="' + t + '" aria-label="' + t + '">' + icon(ic) + '</button>';
  function ckqRow(N, me){ const [c, t] = ckqLate(N), s = ckq.sel, on = s ? s.has(N.id) : N.id === ckq.cur;
    return '<button type="button" class="ckq-i' + (on ? ' on' : '') + '"' + ckqAt('go', N.id) + (s ? ' role="checkbox" aria-checked="' + on + '"' : on ? ' aria-current="true"' : '') + '>' + (s ? '<i class="ckq-ck">' + (on ? icon('check') : '') + '</i>' : ckqIc(N.cat)) + '<span><b>' + esc(N.t) + '</b><small>' + ckqSub(N, me) + '</small></span>' + (t ? '<em class="' + c + '">' + t + '</em>' : '') + '</button>'; }
  function ckqListHtml(){
    const R = ckqGroups(), by = ckqBy(), st = by === 'br' ? 12 : by === 'who' && R.length > 1 ? 6 : 40; ckq.ids = [];
    if(!R.length) return ckNone(ckq.q || ckq.cat || ckq.who && ckq.tab === 'oth' ? 'چیزی پیدا نشد' : ckq.tab === 'done' ? 'در ۴۵ روز گذشته کاری تمام نشده' : deckLoading && !ckq.L.length ? 'در حال خواندن کارها' : ckq.tab === 'me' ? 'کاری نوبت شما نیست' : 'کار بازی نمانده', ckq.q || ckq.cat ? '' : 'کار تازه که برسد، همین‌جا می‌آید.', ckq.q || ckq.cat ? ckBtn('پاک کردن صافی', ckqAt('clr')) : '');
    return R.map(([k, t, L]) => { const shut = k === 'later' && !ckq.open.later, at = shut ? -1 : L.findIndex(N => N.id === ckq.cur), n = Math.max(ckq.lim[k] || st, at < 0 ? 0 : at + 6), V = shut ? [] : L.slice(0, n); if(!shut) L.forEach(N => ckq.ids.push(N.id));
      const pp = by === 'who' && k && k !== 'later' && ckq.tab !== 'done', rem = pp && nameKey(k) !== nameKey(activeUserName());
      return '<section><h4>' + (k === 'later' ? '<button type="button"' + ckqAt('fold') + ' aria-expanded="' + !shut + '">' + t + '<small>' + toFa(L.length) + '</small>' + icon('caret-down') + '</button>' : (pp ? '<i class="av">' + ckpAv(k) + '</i>' : '') + '<span>' + esc(t) + '</span><small>' + toFa(L.length) + '</small>') + (rem ? '<button type="button" class="ckc-lk"' + ckqAt('rem', k) + '>یادآوری</button>' : '') + '</h4>' + V.map(N => ckqRow(N, ckq.tab === 'me')).join('') + (!shut && L.length > n ? '<button type="button" class="ckc-mr"' + ckqAt('more', k) + '>' + toFa(L.length - n) + ' مورد دیگر</button>' : '') + '</section>'; }).join('')
      + (ckq.fin.length && ckq.tab !== 'done' && !ckq.q && !ckq.cat ? '<section><h4><span>همین حالا انجام شد</span></h4>' + ckq.fin.map((f, i) => '<div class="ckq-i fin"><span class="ict m h-green">' + icon('check-circle') + '</span><span><b>' + esc(f.N.t) + '</b><small>' + f.s + '</small></span>' + (f.undo ? '<button type="button" class="ckc-lk"' + ckqAt('undo', i) + '>برگرداندن</button>' : '') + '</div>').join('') + '</section>' : '');
  }
  /* ---- سرصفحه، صافی‌ها ---- */
  function ckqTop(){
    const p = ckT(() => (pjCur() || {}).name, '');
    return '<div class="ckc-t"><span class="ckc-av">' + icon('cards') + '</span><div class="ckc-n"><h2>کارت‌های فعالیت</h2><small>' + esc([faDateLong(todayShamsi()).replace(/\s\S+$/, ''), p].filter(Boolean).join('، ')) + '</small></div><div class="ckc-x"><button type="button" class="ckc-bt i cl" data-ckqx aria-label="بستن کارت‌ها">' + icon('x') + '</button></div></div>'
      + '<div class="ckc-tbs" role="tablist">' + CKQ_TABS.map(([k, t]) => { const n = ckqPool(k, 1).filter(N => !ckq.later[N.id]).length; return (k === 'b-mgr' || k === 'oth') && !ckqPool(k, 1).length ? '' : '<button type="button" role="tab"' + ckqAt('tab', k) + ' aria-selected="' + (k === ckq.tab) + '">' + t + (n && k !== 'done' ? '<i>' + toFa(n) + '</i>' : '') + '</button>'; }).join('') + '</div>'; }
  /* منوی باز با تازه شدن داده بسته نمی‌شود */
  const ckqHid = k => ckq.menu === k ? '' : ' hidden';
  /* یک دکمهٔ صافی به‌جای ردیف‌های جدا: چه کسی، چه نوع کاری، چه چیدمانی، انتخاب چند مورد */
  function ckqMenuF(){
    const C = new Map(), M = new Map(); ckqPool(ckq.tab).forEach(N => C.set(N.cat, (C.get(N.cat) || 0) + 1)); if(ckq.tab === 'oth') ckqPool('oth', 1).forEach(N => N.who.forEach(n => { const k = nameKey(n), o = M.get(k) || {n, c: 0}; o.c++; M.set(k, o); }));
    const L = DECK_GROUPS.filter(z => C.has(z.g)), P = Array.from(M.values()).sort((a, b) => (b.n === 'کارفرما' ? 1 : 0) - (a.n === 'کارفرما' ? 1 : 0) || b.c - a.c || a.n.localeCompare(b.n, 'fa')), by = ckqBy(), tk = on => on ? icon('check') : '';
    const sec = (t, h) => h ? '<h5>' + t + '</h5>' + h : '', it = (at, on, ic, t, n) => '<button type="button" role="menuitemradio" aria-checked="' + !!on + '"' + at + '>' + ic + '<span>' + t + '</span>' + (n ? '<em>' + toFa(n) + '</em>' : '') + tk(on) + '</button>';
    return '<div class="ckq-mu" role="menu" data-ckqm="f"' + ckqHid('f') + '>' + (ckq.tab === 'done' ? '' : it(ckqAt('sel'), ckq.sel, icon('list-checks'), 'انتخاب چند مورد')) + sec('نوع کار', L.length > 1 ? L.map(z => it(ckqAt('cat', ckq.cat === z.g ? '' : z.g), ckq.cat === z.g, DECK_CAT_ICON[z.g] || '', esc(ckqSh(z.g)), C.get(z.g))).join('') : '')
      + (ckq.tab === 'done' ? '' : sec('چیدمان فهرست', ckqBys().map(([k, t]) => it(ckqAt('by', k), k === by, '', 'بر اساس ' + t)).join(''))) + sec('کارهای یک نفر', P.length > 1 ? P.map(o => it(ckqAt('who', nameKey(o.n) === nameKey(ckq.who) ? '' : o.n), nameKey(o.n) === nameKey(ckq.who), '<span class="av">' + ckpAv(o.n) + '</span>', esc(o.n), o.c)).join('') : '') + '</div>'; }
  function ckqBarTop(){
    const w = ckq.tab === 'oth' && ckq.who, on = [w && [w, ckqAt('who', '')], ckq.cat && [ckqSh(ckq.cat), ckqAt('cat', '')]].filter(Boolean);
    return '<div class="ckq-f"><label class="ckc-sr">' + icon('magnifying-glass') + '<input type="search" data-ckqq placeholder="جست‌وجو" aria-label="جست‌وجو در کارها" value="' + esc(ckq.q) + '"></label>' + ckqIb('sliders-horizontal', 'صافی و چیدمان', ckqAt('menu', 'f') + ' aria-haspopup="menu"', on.length || ckq.sel) + ckqMenuF() + '</div>'
      + (on.length ? '<div class="ckq-on">' + on.map(([t, at]) => '<button type="button"' + at + ' title="برداشتن صافی">' + esc(t) + icon('x') + '</button>').join('') + '</div>' : ''); }
  function ckqSelBar(){ const n = ckq.sel ? ckq.sel.size : 0, d = n ? ckqCan().length : 0; return !ckq.sel ? '' : '<b>' + (n ? toFa(n) + ' مورد' : 'کارها را انتخاب کنید') + '</b>' + (n ? ckBtn('یادآوری', ckqAt('srem')) + ckBtn('بعداً', ckqAt('slt')) + (d ? ckBtn('انجام شد', ckqAt('sdone'), 1) : '') : ckBtn('انصراف', ckqAt('sel'))); }
  function ckqPaint(part){ if(!ckqOn()) return; const m = ckqBox(), q = s => m.querySelector(s);
    if(ckq.auto) ckq.tab = ckqStart(); if(ckq.cat && !ckqPool(ckq.tab).some(N => N.cat === ckq.cat)) ckq.cat = ''; if(!part){ uiPaint(q('[data-ckqtop]'), ckqTop()); uiPaint(q('.ckq-ft'), ckqBarTop()); }
    uiPaint(q('.ckq-r'), ckqListHtml()); const sb = q('.ckq-sb'); sb.hidden = !ckq.sel; uiPaint(sb, ckqSelBar()); ckqNav(); }

  /* ---- خود کار ---- */
  /* کارتِ این مورد: ['doc' | 'tsk', کلید]؛ خالی یعنی کارت ندارد و نمای ساده می‌گیرد */
  function ckqKey(N){
    const x = N.x, me = nameKey(activeUserName()); let k = N.k, id = String((x.goto && x.goto.id) || ''); if(!k || !id) return null;
    if(k === 'task'){ const m = (x.genAll || []).find(y => nameKey(y.who) === me && (!y.done || x.done)); if(m && m.id) id = m.id; const r = cktRow(id); if(!r) return null; if(!r.__adm) return ['tsk', id]; k = r.__admKind; id = String(r.__admId || ''); }
    const r = ckdIs(k) && ckdRow(k, id); return r && docRowOk({kind: k, row: r}) ? ['doc', k + '¦' + id] : null; }
  function ckqShow(id, how){
    if(!ckqOn()) return; const m = ckqBox(), el = m.querySelector('.ckq-dp'), N = id && ckqGet(id); ckq.cur = N ? id : ''; ckq.adv = null; ckq.menu = '';
    if(!N){ ckc = ckc && ckc.host ? null : ckc; el.innerHTML = '<div class="ckq-e">' + (ckq.L.length || !deckLoading ? '<i>' + icon('check') + '</i><b>' + (ckqPool(ckq.tab).length ? 'یک کار را از فهرست باز کنید' : 'کار بازی نمانده') + '</b>' : '<div class="ckc-wt big"></div>') + '</div>'; ckqInner(false); return ckqPaint(1); }
    const K = ckqKey(N); if(K) ckcOpen(K[1], 'all', K[0], ckqHost(el)); else{ if(ckc && ckc.host) ckc = null; el.innerHTML = ckqPlain(N); ckqFoot(ckqPlainB(N)); }
    if(how) moIn(el.firstElementChild, how === 'open' ? 'next' : how); if(how === 'open') ckqInner(true); ckqPaint(1); ckqSee(); }
  const ckqSee = () => { const r = ckqBox().querySelector('.ckq-i.on'); if(r) r.scrollIntoView({block: 'nearest'}); };
  /* گوشی: خود کار روی فهرست می‌آید و «برگشت» گوشی اول به فهرست برمی‌گردد */
  function ckqInner(on){ ckqBox().querySelector('.ckq').classList.toggle('open', on); if(on && ckqPh() && window.navStep) window.navStep('ckq', () => ckqOn() && ckqBox().querySelector('.ckq').classList.contains('open'), () => ckqInner(false)); }
  const ckqHost = el => ({el, close: ckqDrop, leave: ckqLeave,
    view(me){ const L = !ckqFull() && me.tab === 'all'; me.bg.classList.toggle('lite', L); return L ? me.D.k ? ckqDoc(me.D) : ckqTsk(me.D) : ''; },
    paint(me){ me.bg.dataset.t = me.tab; const s = me.kind.lead(me.D), D = me.D, a = ckq && ckq.adv; if(!ckqOn()) return;
      /* تأیید داخلی یا تأیید پیمانکار پایان کار نیست: همان‌جا می‌ماند و می‌پرسد برای چه کسی فرستاده شود */
      if(a && a.id === ckq.cur && a.sig !== ckqSig(D) && D.k && ckdTo(D).length){ ckq.adv = null; ckqLoad(); ckqPaint(1); }
      else if(a && a.id === ckq.cur && Date.now() - a.t < 300000 && a.sig !== ckqSig(D)){ ckq.adv = null; return setTimeout(() => ckqDone(a, D), 60); } ckqFoot(s); },
    /* کارتی که روی میز باز شده بود بسته شد؛ اگر کاربر از آن‌جا به بخش دیگری رفته، میز هم بسته می‌شود */
    back(shut){ setTimeout(() => { if(!ckqOn() || ckqTopCard()) return; if(!shut) return closeDeck(1); document.body.style.overflow = 'hidden'; document.body.classList.add('ctp-open'); ckqRefill(); }, 0); }});
  const ckqTopCard = () => { const c = document.getElementById('ctProfModal'); return !!c && c.isConnected && !c.hidden; };
  function ckqLeave(){ const id = ckq.cur; setTimeout(() => { if(!ckqOn() || ckqTopCard()) return; ckT(() => pushNavBack('کارت‌های فعالیت', () => openDeck({id}))); closeDeck(1); }, 0); }
  /* سند یا کار حذف شده */
  function ckqDrop(){ const nx = deskNext(ckq.ids, ckq.cur); ckqLoad(); ckqPaint(); ckqShow(ckqGet(nx) ? nx : '', 'up'); if(!ckqGet(nx)) ckqInner(false); }

  /* کارِ همین مورد: یک جمله که می‌گوید چه خواسته شده، دکمه‌های درشت با یک توضیح کوتاه، «بعداً» و قبلی و بعدی.
     دکمه‌ها همان دکمه‌های کارت‌اند و شنونده‌شان خود کارت است */
  const CKQ_ADV = '[data-ckdst], [data-rvdid], [data-ckdmn], [data-ckdlt], [data-rfopen], [data-sto], [data-pay], [data-cka="done"], [data-cka="ok"]';
  const ckqSig = D => D.k ? [D.rv, D.cx, D.full, D.k === 'minute' && mnDone(D.r), admNotify(D.k, D.r), D.k !== 'design' && ckT(() => Array.from(reviewersDoneOf(D.r)).join(), '')].join('|') : [D.S.cls, D.wait, D.dn].join('|');
  const ckqFull = () => !!ckT(() => upref('deskFull'), 0), CKQ_ONE = {statement: 'این صورت وضعیت', contract: 'این قرارداد', letter: 'این نامه', design: 'این نقشه', minute: 'این کار'};
  /* دکمه ← [نشان، توضیح کوتاه زیر دکمه] */
  const CKQ_HINT = D => ({'تأیید': ['check', 'با تاریخ امروز ثبت می‌شود'], 'برگرداندن': ['arrow-u-up-left', 'علتش را می‌نویسید'], 'بررسی کردم': ['check', 'نظر شما ثبت می‌شود'], 'ارسال به پیمانکار': ['paper-plane-tilt', D.party || ''], 'ارسال به کارفرما': ['paper-plane-tilt', ckdEmp()], 'ارسال به افراد دیگر': ['users', 'بالادستی‌ها یا هر عضو دیگر'], 'ارسال برای بررسی': ['paper-plane-tilt', 'بررسی‌کننده را انتخاب می‌کنید'], 'ارسال': ['paper-plane-tilt', 'با همین اطلاعات'], 'ارسال دوباره': ['paper-plane-tilt', 'اصلاحات را می‌نویسید'], 'تکمیل': ['pencil-simple', 'موردهای مانده را پر می‌کنید'],
    'ثبت پرداخت': ['wallet', 'مبلغ و تاریخ را می‌نویسید'], 'انجام شد': ['check', 'با تاریخ امروز ثبت می‌شود'], 'رسیدگی شد': ['check', 'نامه بسته می‌شود'], 'ارسال شد': ['check', 'با تاریخ امروز ثبت می‌شود'], 'شروع کار': ['play', 'از امروز حساب می‌شود'], 'ثبت پیشرفت': ['chart-line-up', 'درصد انجام‌شده'], 'پایان کار': ['check', 'با تاریخ امروز ثبت می‌شود'], 'ثبت مانع': ['warning', 'چیزی جلوی کار است'], 'یادآوری': ['bell', 'پیام می‌فرستید'], 'شروع بررسی': ['play', 'از امروز حساب می‌شود'], 'ارسال برای مشاور': ['paper-plane-tilt', 'برای بررسی و نظر'], 'رویژن تازه': ['plus', 'فایل اصلاح‌شده را می‌گذارید'], 'صدور برای اجرا': ['check', 'نقشه به کارگاه می‌رود'], 'ثبت نتیجهٔ بررسی': ['check', 'تأیید، مشروط یا رد'], 'تأیید پایان': ['check', 'کار بسته می‌شود'], 'برگشت با نظر': ['arrow-u-up-left', 'علتش را می‌نویسید'], 'نوشتن گزارش': ['pencil-simple', 'گزارش همان روز باز می‌شود']});
  /* یک جمله برای کاربر؛ خالی یعنی کاری از او خواسته نشده و حال خود کار گفته شود */
  const CKQ_DS = {'دریافت': 'این نقشه رسیده؛ بررسی را شروع کنید', 'در حال بررسی': 'بررسی تمام شد؟ برای مشاور بفرستید', 'نزد مشاور/کارفرما': 'نتیجهٔ بررسی این نقشه چه شد؟', 'نیاز به اصلاح': 'نقشهٔ اصلاح‌شده رسید؟ رویژن تازه را ثبت کنید', 'رد شده': 'نقشهٔ اصلاح‌شده رسید؟ رویژن تازه را ثبت کنید', 'تأیید شده': 'این نقشه تأیید شده؛ برای اجرا صادر کنید', 'تأیید مشروط': 'با شرط تأیید شده؛ برای اجرا صادر کنید'};
  function ckqAsk(N, D, p){
    if(!D) return N.x && N.x.cat === 'missing' && N.mine ? 'گزارش این روز را بنویسید' : ''; if(!p) return ''; const at = s => p.matches(s), w = CKQ_ONE[D.k];
    if(!D.k) return D.wait ? 'این کار تمام شده؛ پایانش را تأیید می‌کنید؟' : !N.mine ? '' : D.note ? 'این کار انجام شد؟' : at('[data-cka="go"]') ? D.pre.some(x => !x.ready) ? '' : 'این کار را شروع کنید' : D.p >= 100 ? 'کار تمام است؛ پایانش را ثبت کنید' : 'پیشرفت این کار را ثبت کنید';
    if(at('[data-nudge-to]')) return ''; if(D.draft){ const n = D.need.filter(y => !y[0]).length; return n ? w + ' کامل نیست؛ ' + toFa(n) + ' مورد مانده' : w + ' آماده است؛ برای بررسی بفرستید'; }
    if(D.ed && RJ_BACK[D.rv]) return (D.rv === 'رد داخلی' ? 'در بررسی داخلی برگشت خورده' : (D.rv === 'رد کارفرما' ? 'کارفرما' : 'پیمانکار') + ' برگردانده') + '؛ اصلاح کنید و دوباره بفرستید'; if(D.k === 'minute') return N.mine ? 'این کار انجام شد؟' : ''; if(D.k === 'letter') return ltrDirOf(D.r) === 'دریافتی' ? 'به این نامه رسیدگی کنید' : 'این نامه را بفرستید'; if(D.k === 'design') return CKQ_DS[dsStOf(D.r)] || '';
    if(at('[data-rvdid]')) return w + ' را بررسی کنید'; if(at('[data-pay]')) return w + ' تأیید شده؛ پرداختش را ثبت کنید'; if(D.rv === 'تأیید داخلی') return 'تأیید داخلی شد؛ حالا برای چه کسی بفرستیم؟'; if(D.rv === 'تأیید پیمانکار') return 'پیمانکار تأیید کرد؛ برای کارفرما بفرستید';
    if(at('[data-ckdst]')) return D.rv === 'بررسی داخلی' || !D.ed ? w + ' را تأیید می‌کنید؟' : (D.rv === 'بررسی کارفرما' ? 'کارفرما ' : 'پیمانکار ') + w + ' را تأیید کرد یا برگرداند؟'; return ''; }
  function ckqFoot(html){
    const c = ckqBox().querySelector('.ckq-c'), f = c.querySelector('.ckq-b') || c.insertBefore(Object.assign(document.createElement('div'), {className: 'ckq-b'}), c.children[1]), t = document.createElement('template'); t.innerHTML = html; const N = ckqGet(ckq.cur) || {}, D = ckc && ckc.host ? ckc.D : null, H = CKQ_HINT(D || {});
    /* کار در جریان: پایان و مانع هم جلوی دست است، نه فقط در منو */
    const B = Array.from(t.content.querySelectorAll('.ckd-bs > *')), more = D && !D.k && D.st === 'run' && !D.note && !D.wait && N.mine ? (D.p >= 100 ? '' : ckaB('پایان کار', 'done')) + ckBtn('ثبت مانع', ' data-ckabl="add:"') : ''; if(more){ t.innerHTML += more; B.push(...Array.from(t.content.children).slice(-(more.split('<button').length - 1))); }
    const b0 = t.content.querySelector('.cke-h > b'), s0 = t.content.querySelector('.cke-h > span:not(.ckd-bs)'), lb = b0 ? b0.innerHTML : '', ls = s0 ? s0.innerHTML : '', ask = ckT(() => ckqAsk(N, D, B[0]), ''), h = ask ? esc(ask) : lb, s = ask ? [D && D.draft ? '' : lb, ls].filter(Boolean).join('، ') : ls, L = N.id && (N.tab === 'me' || N.tab === 'oth');
    B.forEach(b => { const x = H[b.textContent.trim()]; if(x) b.innerHTML = icon(x[0]) + '<span>' + b.innerHTML + (x[1] ? '<small>' + esc(x[1]) + '</small>' : '') + '</span>'; });
    uiPaint(f, '<div class="ckq-tx">' + (h ? '<p' + (ask ? ' class="q"' : '') + '>' + h + '</p>' : '') + (s ? '<small>' + s + '</small>' : '') + '</div><div class="ckq-rs">' + (D && ckqFull() ? '<button type="button" class="ckc-lk"' + ckqAt('lite') + '>نمای خلاصه</button>' : '') + '<span class="ckq-n"></span></div><div class="ckq-bs">' + B.map(b => b.outerHTML).join('')
      + (L ? ckq.later[N.id] ? ckBtn('برگشت به فهرست', ckqAt('unlt')) : ckBtn(icon('clock') + '<span>بعداً</span>', ckqAt('menu', 'lt') + ' aria-haspopup="menu"') : '') + '<div class="ckq-mu lt" role="menu" data-ckqm="lt"' + ckqHid('lt') + '>' + CKQ_LTR.map(([n, s]) => '<button type="button" role="menuitem"' + ckqAt('lt', n) + '><span>' + s + '</span><em>' + ckDay(deskLaterDay(todayShamsi(), n)) + '</em></button>').join('') + '</div></div>'); ckqNav(); }

  /* ---- نمای خلاصه: چند مشخصهٔ لازم، نمودار گردش یا برنامه، فایل‌ها و آخرین نظر ---- */
  const ckqKv = L => '<dl class="ckq-kv">' + L.filter(x => x && x[1]).map(x => '<div><dt>' + x[0] + '</dt><dd' + (x[2] ? ' class="r"' : '') + '>' + x[1] + '</dd></div>').join('') + '</dl>', ckqMr = '<button type="button" class="ckc-mr ckq-all"' + ckqAt('full', 1) + '>جزئیات بیشتر' + icon('caret-down') + '</button>';
  function ckqDoc(D){
    const r = D.r, k = D.k, v = x => esc(noFa(String(pick(r, x) || '').trim())), pn = n => n ? '<button type="button" class="ckc-lk" data-hrprof="' + esc(n) + '">' + esc(n) + '</button>' : '', am = D.amt ? ckdTm(D.amt) : '', loc = esc(toFa(ckT(() => docLocOf(k, r), '') || '')), H = ckT(() => dhCount(k, r), {}) || {}, dt = x => pick(r, x) ? ckDay(pick(r, x)) : '';
    const K = {statement: [['مبلغ', am], ['پیمانکار', pn(D.party)], ['قرارداد', v(AD.sCno)], ['رویژن', H.n > 1 ? toFa(H.n) + ' رویژن' : ''], ['محل', loc]], contract: [['مبلغ', am], ['طرف قرارداد', pn(D.party)], ['شماره', v(AD.cNo)], ['پایان کار', D.E ? ckDay(D.E.end) : dt(AD.cEnd)], ['محل', loc]],
      letter: [[ltrDirOf(r) === 'دریافتی' ? 'فرستنده' : 'گیرنده', pn(D.party)], ['شماره', v(AD.lNo)], ['مسئول', pn(D.own)]], design: [['طراح', pn(v(AD.dParty))], ['رشته', v(AD.dDisc)], ['طبقه', v(AD.dFloor) && esc(pick(r, AD.dFloor) === 'ALL' ? 'کل ساختمان' : floorLabel(pick(r, AD.dFloor)) || toFa(pick(r, AD.dFloor)))], ['رویژن', D.revs && D.revs.length > 1 ? toFa(D.revs.length) + ' رویژن' : '']],
      minute: [['مسئول', pn(D.own)], ['جلسه', v(AD.mSubject)], ['موعد', dt(AD.mDate)]]}[k] || [];
    return '<div class="ckc-m">' + ckqKv(K) + (D.draft && D.need.some(x => !x[0]) ? '<section>' + ckH('پیش از ارسال', toFa(D.need.filter(x => x[0]).length) + ' از ' + toFa(D.need.length)) + D.need.map(x => ckeChk([!!x[0], x[1], x[0] ? noFa(x[2]) : x[2] || 'ثبت نشده', x[3] === 'file' ? D.up && ['افزودن', ' data-ckcgo="files"'] : D.ed && ['ثبت', ' data-ckded']])).join('') + '</section>' : '')
      + dhRoute(D) + (k === 'minute' && !D.F.length ? '' : ckdFiles(D)) + ckdNote(D) + ckdLast(D) + ckqMr + '</div>'; }
  function ckqTsk(D){
    const lk = n => '<button type="button" class="ckc-lk" data-hrprof="' + esc(n) + '">' + esc(n) + '</button>', M = D.mates || [], bad = D.pre.filter(x => !x.ready);
    return '<div class="ckc-m">' + ckqKv([['محل', esc(D.pl || '')], ['مسئول', D.pp.map(lk).join('، ')], ['پیمانکار', D.ctr ? lk(D.ctr) : ''], ['رشته', esc(D.cat || '')], ['موعد', D.e ? cktD(D.e) : 'ثبت نشده', D.e && !D.dn && faDiff(D.e, todayShamsi()) > 0]]) + (D.tx ? '<section>' + ckH('شرح کار') + '<p class="ckd-tx">' + esc(toFa(D.tx)) + '</p></section>' : '')
      + (D.note && M.length > 1 ? '<section>' + ckH('گیرنده‌ها', toFa(M.filter(x => x.ok).length) + ' از ' + toFa(M.length) + ' انجام داده‌اند') + M.map(x => ckPp(ckpAv(x.who), esc(x.who || '—'), x.wait ? 'انجام شد، منتظر تأیید' : x.ok ? 'انجام شد' : 'انجام نشده', '')).join('') + '</section>' : '')
      + (bad.length && !D.dn ? '<section>' + ckH('اول باید این‌ها تمام شود') + bad.map(x => cktPreR(D, x)).join('') + '</section>' : '') + cktBlkS(D) + (D.note || !D.b && !D.e ? '' : '<section>' + ckH(D.st === 'start' ? 'برنامه' : 'برنامه و کار انجام‌شده') + cktTime(D) + '</section>')
      + (D.ph.length ? '<section>' + ckH('عکس کار') + cktPh(D, 4) + '</section>' : '') + ckdLast(D) + ckqMr + '</div>'; }
  function ckqNav(){ const i = ckq.ids.indexOf(ckq.cur), n = ckq.ids.length; ckqBox().querySelectorAll('.ckq-n').forEach(e => uiPaint(e, ckqIb('caret-right', 'مورد قبلی', ckqAt('step', -1) + (i > 0 ? '' : ' disabled')) + '<small>' + (i < 0 ? '' : toFa(i + 1) + ' از ' + toFa(n)) + '</small>' + ckqIb('caret-left', 'مورد بعدی', ckqAt('step', 1) + (i < n - 1 ? '' : ' disabled')))); }
  function ckqStep(d){ const i = ckq.ids.indexOf(ckq.cur), id = ckq.ids[i < 0 ? 0 : i + d]; if(id) ckqShow(id, d > 0 ? 'next' : 'prev'); }

  /* موردی که سند و فعالیت ندارد: گزارش روزانهٔ ثبت‌نشده، مانعی که در گزارش‌ها آمده */
  function ckqPlain(N){ const x = N.x, m = x.cat === 'missing', W = N.who;
    return '<div class="ckq-c"><div class="ckq-h"><div class="ckc-t"><span class="ckc-av">' + (DECK_CAT_ICON[N.cat] || icon('cards')) + '</span><div class="ckc-n"><h2>' + esc(N.t) + '</h2><small>' + esc(ckqGrp(N.cat).t || '') + '</small></div></div></div><div class="ckc-b"><div class="ckc-m">' + (ckqMsg(x) ? '<section>' + ckH(m ? 'چه چیزی کم است' : 'شرح') + '<p class="ckd-tx">' + esc(ckqMsg(x)) + '</p></section>' : '')
      + (W.length ? '<section>' + ckH(m ? 'گزارش با' : N.cat === 'n-blk' ? 'گزارش‌کننده' : 'مسئول') + W.map(n => ckPp(ckpAv(n), '<button type="button" class="cka-a"' + ckqAt('prof', n) + '>' + esc(n) + '</button>', esc(ckT(() => roleOf(n), '')))).join('') + '</section>' : '') + '</div></div></div>'; }
  function ckqPlainB(N){ /* نوار کار موردِ بی‌کارت */
     const x = N.x, me = nameKey(activeUserName()), o = N.who.find(n => nameKey(n) !== me), g = x.goto && x.goto.id, L = [];
    if(x.cat === 'missing' && N.mine) L.push(ckBtn('نوشتن گزارش', ckqAt('out'), 1)); else if(g) L.push(ckBtn(x.cat === 'missing' ? 'گزارش آن روز' : 'رفتن به مورد', ckqAt('out'), !o)); else if(N.cat === 'n-blk') L.push(ckBtn('همهٔ مانع‌ها', ckqAt('iss'), !o));
    if(o) L.unshift(ckBtn('یادآوری', ckqAt('rem1'), 1)); return '<span class="ckd-bs">' + L.join('') + '</span>'; }

  /* ---- پس از ثبت ---- */
  const CKQ_SAY = {r: 'برگردانده شد', y: 'ثبت شد'};
  function ckqDone(a, D){ if(!ckqOn()) return; const N = a.N, nx = deskNext(ckq.ids, a.id), stay = ckq.cur !== a.id;
    ckqLoad(); ckq.fin = [{N, s: D.k ? D.k === 'minute' ? 'انجام شد' : /^رد/.test(D.rv) ? CKQ_SAY.r : D.full ? 'پرداخت شد' : esc(D.rv) || CKQ_SAY.y : D.wait ? 'منتظر تأیید' : 'انجام شد', undo: D.k ? D.k === 'minute' && mnDone(D.r) && {k: 'doc', id: D.key} : !D.wait && !a.app && {k: 'tsk', id: D.id, was: a.was, p: a.p}}].concat(ckq.fin.filter(f => f.N.id !== N.id)).slice(0, 6);
    ckqPaint(); if(!stay) ckqShow(ckqGet(nx) ? nx : (ckq.ids.find(i => i !== a.id) || ''), 'next'); }
  async function ckqUndo(i, b){ const f = ckq.fin[i], u = f && f.undo; if(!u) return; b.disabled = true;
    if(u.k === 'doc'){ const D = ckdData(u.id); await ckdPatch(D, {'انجام شده': false, 'تاریخ تکمیل': ''}, null, 'برگشت'); if(mnDone(D.r)) return ckqPaint(1); }
    else{ const D = cktData(u.id); await cktSet(D, u.was === 'doing' ? 'doing' : 'todo', null, 'برگشت'); if(taskStatus(D.r).cls === 'done') return ckqPaint(1); if(!D.note && u.p != null) await ckT(() => tpSet(u.id, u.p)); }
    ckq.fin.splice(i, 1); ckqLoad(); ckqPaint(); ckqShow(ckqGet(f.N.id) ? f.N.id : ckq.cur); }
  function ckqPut(ids, n){ const m = ckqLt(), d = deskLaterDay(todayShamsi(), n); ids.forEach(id => { const N = ckqGet(id), g = N && N.x.goto; m[id] = d;
      /* هشدار امروزِ همین مورد هم بسته می‌شود */
      if(g && g.id && N.k) ckT(() => { const s = alertOffSet(); s.add(String(g.id)); localStorage.setItem(alertKey(), JSON.stringify(Array.from(s))); }); if(N && N.x.fid) ckT(() => feedMarkSeen([N.x.fid])); });
    const nx = deskNext(ckq.ids, ckq.cur, new Set(ids)), move = ids.includes(ckq.cur); ckqLt(m); ckqLoad(); ckqPaint(); shrToast((ids.length > 1 ? toFa(ids.length) + ' مورد' : 'این مورد') + ' ' + ckDay(d) + ' دوباره بالا می‌آید'); if(move) ckqShow(ckqGet(nx) ? nx : '', 'next'); if(move && !nx) ckqInner(false); }

  /* یادآوری: هر نفر یک پیام با همهٔ کارهایش می‌گیرد */
  async function ckqRemind(L){
    const R = deskRemind(L, nameKey, nameKey(activeUserName())); if(!R.length) return shrToast('این کارها نزد خود شماست');
    const one = R.length === 1 && R[0].items.length === 1 ? R[0].items[0] : null, q = await askForm('یادآوری', {sub: one ? one.t : R.map(r => r.who + (r.items.length > 1 ? ' (' + toFa(r.items.length) + ' مورد)' : '')).join('، '), kind: 'area', label: 'متن پیام', need: 1, ok: R.length > 1 ? 'فرستادن به ' + toFa(R.length) + ' نفر' : 'فرستادن', v: one ? one.x.cat === 'missing' ? 'گزارش روزانه ثبت نشده است؛ لطفاً ثبتش کنید.' : 'لطفاً وضعیت این مورد را به‌روز کنید.' : 'لطفاً وضعیت این کارها را به‌روز کنید.'}); if(!q) return;
    let n = 0; for(const r of R){ const to = r.who === 'کارفرما' ? ckT(() => empHolderNames()[0], '') || r.who : r.who, a = r.items[0], g = a.x.goto || {}, many = r.items.length > 1; try{ if(await nudgeTo(to, 'تلنگر', many ? toFa(r.items.length) + ' کار باز' : a.t, q.v + (many ? '\n' + r.items.map(x => '• ' + x.t).join('\n') : ''), many || a.x.cat === 'missing' ? '' : g.id || '')) n++; }catch(e){} }
    ckT(() => invalidateNudges()); if(!n) return showDialog('err', 'یادآوری نرفت', lastServerError || 'اتصال را بررسی کنید و دوباره بزنید.'); shrToast(n < R.length ? 'برای ' + toFa(n) + ' از ' + toFa(R.length) + ' نفر رفت' : 'یادآوری فرستاده شد'); if(ckq && ckq.sel){ ckq.sel = null; ckqPaint(); } }
  /* کارهای انتخاب‌شده‌ای که با «انجام شد» بسته می‌شوند: فعالیت و بند صورتجلسه، اگر خود کاربر اجازه‌اش را دارد */
  function ckqCan(){ return Array.from(ckq.sel || []).map(ckqGet).filter(Boolean).map(N => { const K = N.tab !== 'done' && ckqKey(N); if(!K) return null; if(K[0] === 'tsk'){ const D = cktData(K[1]); return D && !D.dn && !D.wait && (D.mine || D.ed) ? {N, D} : null; } if(N.k !== 'minute') return null; const D = ckdData(K[1]); return D.ed && !mnDone(D.r) ? {N, D} : null; }).filter(Boolean); }
  async function ckqBatch(b){ const L = ckqCan(), n = ckq.sel.size; if(!await askConfirm(toFa(L.length) + ' کار انجام شد؟', (L.length < n ? toFa(n - L.length) + ' مورد دیگر سند است و باید در کارت خودش رسیدگی شود. ' : '') + L.slice(0, 4).map(x => x.N.t).join('، ') + (L.length > 4 ? ' و ' + toFa(L.length - 4) + ' مورد دیگر' : ''), 'انجام شد')) return; b.disabled = true; let ok = 0;
    for(const {N, D} of L){ const was = D.k ? '' : D.S.cls, p = D.p; if(D.k) await ckdPatch(D, {'انجام شده': true, 'تاریخ تکمیل': todayShamsi()}, null, ''); else await cktSet(D, 'done', null, ''); if(D.k ? !mnDone(D.r) : taskStatus(D.r).cls !== 'done') break; ok++; ckq.fin = [{N, s: 'انجام شد', undo: D.k ? {k: 'doc', id: D.key} : {k: 'tsk', id: D.id, was, p}}].concat(ckq.fin).slice(0, 6); }
    if(ok) shrToast(toFa(ok) + ' کار انجام شد'); ckq.sel = null; ckqLoad(); ckqPaint(); if(!ckqGet(ckq.cur)) ckqShow(ckqPh() ? '' : ckq.ids[0]); }

  /* ---- باز، بسته و تازه شدن ---- */
  function ckqRefill(){ if(!ckqOn()) return; ckqLoad(); ckqPaint(); const N = ckqGet(ckq.cur); if(!N && !ckq.cur && !ckqPh() && ckq.ids.length) return ckqShow(ckq.ids[0]); if(ckc && ckc.host){ ckdSync(); cktSync(); } else if(!N && ckq.cur) ckqShow(ckqPh() ? '' : ckq.ids[0]); }
  let ckqT = 0; window.deckRefill = () => { clearTimeout(ckqT); ckqT = setTimeout(ckqRefill, 80); };
  /* o: {id} یا {fid} مورد، {grp} دسته، {all} کارهای همه از فوری‌ها؛ بی‌آن‌ها روی نخستین کار باز می‌شود */
  function openDeck(o){
    const m = ckqBox(), me = activeUserName(); o = o && (o.id || o.fid || o.grp || o.all) ? o : {}; if(!m) return;
    /* در برگهٔ فعالیت شخصی انتخاب شده: کارهای همان شخص */
    const pt = document.getElementById('panelTasks'), tw = ((document.getElementById('taskWho') || {}).value || '').trim(); if(pt && !pt.hidden && tw) deckWho = tw;
    const who = nameKey(deckWho) === nameKey(me) ? '' : deckWho; deckWho = '';
    ckq = {tab: 'me', cat: '', q: '', who, byAll: '', auto: false, sel: null, cur: '', L: [], ids: [], later: {}, open: {}, lim: {}, fin: [], adv: null, menu: ''}; ckqLoad();
    const N = (o.id || o.fid) && ckq.L.find(y => y.id === o.id || (o.fid && y.x.fid === o.fid)), z = o.grp ? ckqGrp(o.grp) : {};
    if(N) ckq.tab = N.tab; else if(o.grp){ ckq.cat = o.grp; ckq.tab = z.news ? 'b-mgr' : z.doneGrp ? 'done' : ckqPool('me').some(y => y.cat === o.grp) ? 'me' : 'oth'; } else if(o.all && ckqPool('oth').length){ ckq.tab = 'oth'; ckq.byAll = 'due'; } else if(who && ckqPool('oth').length) ckq.tab = 'oth'; else ckq.auto = true;
    m.innerHTML = '<div class="ckc ckq" style="--ty:var(--sky)" role="dialog" aria-modal="true" aria-label="کارت‌های فعالیت"><div class="ckc-h" data-ckqtop></div><div class="ckq-m"><div class="ckq-l"><div class="ckq-ft"></div><div class="ckq-r"></div><div class="ckq-sb" hidden></div></div><div class="ckq-d no-sheet-drag"><div class="ckq-pb"><button type="button"' + ckqAt('back') + '>' + icon('caret-right') + 'همهٔ کارها</button><span class="ckq-n"></span></div><div class="ckq-dp"></div></div></div></div>';
    m.hidden = false; document.body.style.overflow = 'hidden'; document.body.classList.add('ctp-open'); ckT(() => markAlertCards('#adminView')); ckqPaint();
    if(N) ckqShow(N.id, 'open'); else{ const h = o.all && ckqGroups().find(g => g[0] === 'late'); ckqShow(ckqPh() ? '' : h ? h[2][0].id : ckq.ids[0]); }
    deckEnsureData(); try{ localStorage.setItem(DECK_SEEN_KEY, todayShamsi()); }catch(e){} deckBadge(); }
  function closeDeck(left){
    const m = ckqBox(); if(!m || m.hidden) return; if(ckc && ckc.host) ckc = null; ckq = null; m.hidden = true; document.body.style.overflow = ''; document.body.classList.remove('ctp-open'); deckBadge(); if(!left) notifBack(); }
  /* کارت از فهرست اعلان‌ها باز شده بود: با بستنش اعلان‌ها همان‌جا که بودید دوباره باز می‌شوند */
  function notifBack(){ const r = window.__notifRet; window.__notifRet = null; if(r && r.until > Date.now()){ window.__notifRetNow = r; setTimeout(() => { const b = document.getElementById('bellBtn'); if(b) b.click(); }, 80); } }
  /* باز کردن یک مورد از هر جای سامانه. سند و فعالیت کارت خودشان را دارند؛ بقیه روی میز باز می‌شوند.
     false یعنی پیدا نشد و همان مسیر «رفتن به مورد» اجرا شود */
  function deckOpenAt(kind, id){
    id = String(id || ''); if(!id || id === 'general') return false;
    ckT(() => { const r = KIND_LABEL[kind] && window.sbRecent && admRowById(id, kind); if(!r) return; const t = ['عنوان قرارداد', 'نام قرارداد', 'موضوع نامه', 'عنوان مدرک', 'شرح بند', 'موضوع صورتجلسه'].map(k => exact(r, k)).find(Boolean) || '', no = exact(r, 'شماره صورت وضعیت') || exact(r, 'شماره قرارداد') || exact(r, 'شماره نامه') || exact(r, 'شماره مدرک') || '';
      window.sbRecent({t: 'd', k: kind, id, l: (kind === 'statement' && no ? 'ص.و ' + noFa(no) + ' — ' : '') + (t || noFa(no) || KIND_LABEL[kind])}); });
    if(ckdIs(kind)) return ckdOpen(kind, id);
    if(kind === 'task' && cktOpen(id)) return true;
    const x = (ckT(() => deckBuild(), []) || []).find(y => String((y.goto && y.goto.id) || '') === id && (!kind || [kind, ''].includes(ckT(() => deckKindOf(y), '')))); if(!x) return false; openDeck({fid: x.fid}); return true; }
  window.deckOpenAt = deckOpenAt;

  /* ---- داده ---- */
  let deckLoading = false;
  /* مسیر سریع: یک درخواستِ بستهٔ روز کافی است؛ loadTasks و loadAdmin کارهای اضافه دارند */
  async function deckPrime(){
    const blP = loadTaskBlockers().catch(() => {}), needT = !(tasksAll || []).length, needA = !(adminAll || []).length; if(!needT && !needA){ await blP; return; }
    let b = null; try{ b = await fetchBundle(normDate(dateInput.value) || todayShamsi()); }catch(e){ return; } finally{ blP.then(() => { try{ homeSoon(); }catch(e){} }); }
    if(!b) return;
    if(needT){ let all = Array.isArray(b.tasks) ? b.tasks.slice() : []; try{ all = all.concat(adminAsTasks(b.admin) || []); }catch(e){} if(all.length){ tasksAll = all; if(!lastTasks || !lastTasks.all) lastTasks = {all: all}; } }
    if(needA && b.admin){ const out = []; DOC_LISTS.forEach(([k, kind]) => (b.admin[k] || []).forEach(row => { const x = {kind, row}; if(!docRowOk(x)) return; out.push(x); try{ const id = pick(row, AD.id); if(id) rowMap.setK(kind, id, row); }catch(e){} })); if(out.length) adminAll = out; }
  }
  async function deckEnsureData(){
    if(deckLoading) return; deckLoading = true; try{ await Promise.all([deckPrime(), deckMineOnly() ? null : dkIssLoad()]); }catch(e){} deckLoading = false;
    if(!commentCache.rows || !commentCache.rows.length) loadComments(false).catch(() => {}); ckqRefill(); if(ckqOn() && !ckq.cur) ckqShow(ckqPh() ? '' : ckq.ids[0]); }
  /* شمارندهٔ دکمه: کارهای باز خود شخص؛ بعد از اولین باز کردن در روز پنهان می‌شود */
  function deckBadge(){
    const el = document.getElementById('deckCount'); if(!el) return; const L = ckT(() => deckBuild(), []) || [], me = nameKey(activeUserName()); let seen = ''; try{ seen = localStorage.getItem(DECK_SEEN_KEY) || ''; }catch(e){}
    const hot = L.filter(x => x.level === 'hot').length, n = L.filter(x => { const m = ckqGrp(x.grp); return !m.news && !m.doneGrp && [].concat(x.whos || [], x.who || [], x.owner || [], x.avatars || []).some(w => w && nameKey(w) === me); }).length, show = n > 0 && seen !== todayShamsi();
    el.hidden = !show; if(show) el.textContent = n > 99 ? '۹۹+' : toFa(n); if(el.parentNode) el.parentNode.title = hot ? 'کارت‌های فعالیت، ' + toFa(hot) + ' مورد فوری' : 'کارت‌های فعالیت'; }
  /* ترجیحات «شروع کار»: صفحهٔ آغاز و باز شدن خودکار کارت‌ها، روزی یک بار پس از رسیدن داده */
  (function upStartup(){
    let tries = 0, tabDone = false;
    const tick = () => { tries++; const who = activeUserName(), ix = document.documentElement.classList.contains('ix-open');
      if(who && !ix && !tabDone){ tabDone = true; try{ const st = upref('start'), ph = document.getElementById('panelHome'); if(st && st !== 'home' && ph && !ph.hidden) switchTab(st); }catch(e){} }
      if(tabDone && ((adminAll || []).length || (tasksAll || []).length)){ if(upref('deck')) setTimeout(deckAutoOpen, 600); return; }
      if(tries < 60) setTimeout(tick, 500); };
    setTimeout(tick, 900);
  })();
  function deckAutoOpen(){ let last = ''; try{ last = localStorage.getItem(DECK_SEEN_KEY) || ''; }catch(e){} if(last === todayShamsi()) return deckBadge(); if(!activeUserName()) return; if(deckBuild().length) openDeck(); else deckBadge(); }

  (function ckqInit(){
    const m = document.createElement('div'); m.className = 'modal-bg ckc-bg'; m.id = 'deckModal'; m.hidden = true; document.body.appendChild(m);
    const menus = k => { const was = ckq.menu; ckq.menu = was === k ? '' : k; m.querySelectorAll('[data-ckqm]').forEach(x => { x.hidden = x.dataset.ckqm !== ckq.menu; }); return !!was; };
    /* پیش از خود دکمه: وضع فعلی نگه داشته می‌شود تا پس از ثبت، رفتن به مورد بعدی معلوم باشد */
    m.addEventListener('click', e => { const b = e.target.closest('.ckq-b .ckc-bt, .ckq-c .ckc-mu button, .ckq-c .ckd-ch button'); if(!b || !ckc || !ckc.host || !ckq || !b.matches(CKQ_ADV)) return; const D = ckc.D; ckq.adv = {id: ckq.cur, N: ckqGet(ckq.cur) || {id: ckq.cur, t: D.name}, t: Date.now(), sig: ckqSig(D), was: D.S ? D.S.cls : '', p: D.p, app: b.dataset.cka === 'ok'}; }, true);
    m.addEventListener('click', e => { if(!ckq) return; if(e.target === m || e.target.closest('[data-ckqx]')) return closeDeck(); const b = e.target.closest('[data-ckq]'), i = b ? b.dataset.ckq.indexOf(':') : -1, k = b ? i < 0 ? b.dataset.ckq : b.dataset.ckq.slice(0, i) : '', v = i < 0 ? '' : b.dataset.ckq.slice(i + 1), cur = b && ckqGet(ckq.cur);
      menus(k === 'menu' ? v : ''); if(!b) return; if(k === 'menu') return;
      if(k === 'go'){ if(!ckq.sel) return ckqShow(v, 'open'); if(!ckq.sel.delete(v)) ckq.sel.add(v); return ckqPaint(1); }
      if(k === 'tab' || k === 'who' || k === 'cat'){ ckq.auto = false; if(k === 'tab'){ ckq.tab = v; ckq.cat = ckq.byAll = ''; ckq.sel = null; } else ckq[k] = v; ckq.lim = {}; ckqPaint(); m.querySelector('.ckq-r').scrollTop = 0; moIn(m.querySelector('.ckq-r'), 'up'); const st = m.querySelector('[data-ckqtop] [aria-selected="true"]'); if(k === 'tab' && st) st.scrollIntoView({block: 'nearest', inline: 'center'}); if(!ckqPh() && !ckq.ids.includes(ckq.cur)) ckqShow(ckq.ids[0]); return; }
      if(k === 'by'){ ckq.byAll = ''; uprefSet(ckq.tab === 'me' ? 'deskBy' : 'deskByO', v); return ckqPaint(); } if(k === 'full'){ uprefSet('deskFull', 1); const b0 = m.querySelector('.ckc-b'); ckPaint('up'); return b0 && b0.focus && b0.focus(); } if(k === 'lite'){ uprefSet('deskFull', 0); ckTab('all'); return ckPaint('up'); } if(k === 'clr'){ ckq.q = ckq.cat = ckq.who = ''; return ckqPaint(); } if(k === 'more'){ ckq.lim[v] = (ckq.lim[v] || 12) + 40; return ckqPaint(1); } if(k === 'fold'){ ckq.open.later = !ckq.open.later; return ckqPaint(1); }
      if(k === 'sel'){ ckq.sel = ckq.sel ? null : new Set(); return ckqPaint(); } if(k === 'step') return ckqStep(+v); if(k === 'back') return ckqInner(false); if(k === 'undo') return ckqUndo(+v, b);
      if(k === 'lt') return ckqPut([ckq.cur], +v); if(k === 'unlt'){ const x = ckqLt(); delete x[ckq.cur]; ckqLt(x); ckqLoad(); ckqPaint(); return ckqShow(ckq.cur); }
      if(k === 'slt'){ const s = Array.from(ckq.sel); ckq.sel = null; return ckqPut(s, 1); } if(k === 'srem') return ckqRemind(Array.from(ckq.sel).map(ckqGet).filter(Boolean)); if(k === 'sdone') return ckqBatch(b);
      if(k === 'rem') return ckqRemind(ckqGroups().find(g => g[0] === v)[2]); if(k === 'prof') return openContractorProfile(v); if(k === 'rem1') return cur && ckqRemind([cur]); if(k === 'iss'){ ckqLeave(); return window.issOpen && window.issOpen(); }
      if(k === 'out' && cur){ const g = cur.x.goto; ckqLeave(); gotoAdminItem(g.kind, g.id, g.who, true); } });
    m.addEventListener('input', e => { if(!e.target.matches('[data-ckqq]')) return; ckq.q = e.target.value.trim(); clearTimeout(ckq.qt); ckq.qt = setTimeout(() => { if(ckqOn()){ ckq.lim = {}; ckqPaint(1); } }, 160); });
    document.addEventListener('keydown', e => { if(!ckqOn() || ckUnder(m) || document.documentElement.classList.contains('nf-dr')) return; const ty = e.target.closest && e.target.closest('input, textarea, select, [contenteditable="true"]');
      if(e.key === 'Escape'){ e.stopImmediatePropagation(); const x = m.querySelector('.ckc-mu:not([hidden])'); if(x){ x.hidden = true; return; } if(menus('')) return; if(ty && ty.value && ty.matches('[data-ckqq]')){ ty.value = ''; ckq.q = ''; return ckqPaint(1); } if(ckq.sel){ ckq.sel = null; return ckqPaint(); } if(ckqPh() && m.querySelector('.ckq.open')) return ckqInner(false); return closeDeck(); }
      if(ty || e.altKey || e.ctrlKey || e.metaKey) return; const d = {ArrowDown: 1, ArrowLeft: 1, ArrowUp: -1, ArrowRight: -1}[e.key]; if(d && !(/Left|Right/.test(e.key) && e.target.closest('[role="tablist"], .ckc-tbs'))){ e.preventDefault(); ckqStep(d); } }, true);
    const btn = document.getElementById('deckBtn'); if(btn) btn.addEventListener('click', openDeck);
    setTimeout(() => ckT(deckBadge), 4000); uiSync(deckBadge, 60000, {lazy: true});
  })();
