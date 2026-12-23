  /* ====== انبار ======
     مثل تدارکات، همه چیز در جدول nudges با نوع‌های جدا ذخیره می‌شود (جدول تازه
     لازم نیست) و فقط وقتی بخش انبار، گزارش یا پروندهٔ پیمانکار باز شود خوانده
     می‌شود. سه نوع رکورد:
       «کالای انبار»   هر کالا: کد، نام، واحد، گروه، حد سفارش، محل نگهداری
       «گردش انبار»    هر سند: رسید (in)، حواله مصرف (out)، امانت (loan)،
                        برگشت (ret) و اصلاح شمارش (adj)؛ موجودی همیشه جمع همین‌هاست
       «درخواست انبار» درخواست کالا: در انتظار تأیید ← تأیید شد ← تحویل شد / رد شد
     هر سند گردش پاک نمی‌شود؛ اشتباه با سند اصلاحی جبران می‌شود. */
  const WH_ITEM_KIND = 'کالای انبار', WH_MOVE_KIND = 'گردش انبار', WH_REQ_KIND = 'درخواست انبار', WH_NOTE_KIND = 'انبار';
  const WH_T = {in:{t:'رسید', c:'ok', s:1}, out:{t:'حوالهٔ مصرف', c:'out', s:-1}, loan:{t:'امانت', c:'loan', s:-1}, ret:{t:'برگشت', c:'ret', s:1}, adj:{t:'اصلاح شمارش', c:'adj', s:1}};
  const WH_PFX = {in:'RC', out:'IS', loan:'LN', ret:'RT', adj:'AD'};
  const WH_GROUPS = ['مصالح ساختمانی','آهن‌آلات','تأسیسات مکانیکی','تأسیسات الکتریکال','ابزار','ایمنی و حفاظت','مصرفی','نازک‌کاری','سایر'];
  const WH_UNITS = ['عدد','شاخه','کیلوگرم','تن','متر','مترمربع','مترمکعب','کیسه','بسته','دستگاه','لیتر','رول','جفت','سرویس'];
  const wh = {t: 0, busy: null, items: [], moves: [], reqs: [], tab: '', q: '', g: '', f: 'all', draft: null, open: ''};
  const whFmt = n => { n = Math.round((+n || 0) * 100) / 100; return toFa(String(n)); };
  const whProj = () => ((document.getElementById('brandProject') || {}).textContent || '').trim();
  const whMgr = () => { try{ return canAny('wh.manage'); }catch(e){ return false; } };
  const whCanReq = () => { try{ return whMgr() || can('wh.request'); }catch(e){ return false; } };
  const whCanAppr = () => { try{ return canAny('wh.approve'); }catch(e){ return false; } };
  async function whLoad(force){
    if(!force && wh.t && Date.now() - wh.t < 30000) return wh;
    if(wh.busy) return wh.busy;
    wh.busy = (async () => {
      try{
        const kinds = encodeURIComponent('"' + WH_ITEM_KIND + '","' + WH_MOVE_KIND + '","' + WH_REQ_KIND + '"');
        const all = [];
        for(let off = 0; off < 40000; off += 1000){
          const rw = await supaFetch('nudges?select=' + NUDGE_COLS + '&kind=in.(' + kinds + ')&order=created_at.asc&limit=1000&offset=' + off) || [];
          all.push.apply(all, rw); if(rw.length < 1000) break;
        }
        const I = [], M = [], R = [];
        all.forEach(x => {
          const r = fromSupa('nudges', x), k = pick(r,N.kind);
          let o = {}; try{ o = JSON.parse(pick(r,N.msg) || '{}') || {}; }catch(e){ return; }
          const base = {id: String(pick(r,N.id)), by: pick(r,N.from) || '', at: pick(r,N.time) || ''};
          if(k === WH_ITEM_KIND) I.push(Object.assign(base, {c: String(o.c || pick(r,N.title) || ''), n: o.n || '', u: o.u || 'عدد', g: o.g || 'سایر', min: moneyNum(o.min), loc: o.loc || '', off: !!o.off}));
          else if(k === WH_MOVE_KIND) M.push(Object.assign(base, o, {no: String(o.no || pick(r,N.title) || ''), lines: Array.isArray(o.lines) ? o.lines : []}));
          else if(k === WH_REQ_KIND) R.push(Object.assign(base, o, {no: String(o.no || pick(r,N.title) || ''), lines: Array.isArray(o.lines) ? o.lines : [], st: o.st || 'در انتظار تأیید'}));
        });
        wh.items = I; wh.moves = M; wh.reqs = R; wh.t = Date.now();
      }catch(e){}
      wh.busy = null;
      return wh;
    })();
    return wh.busy;
  }
  async function whPost(kind, no, o){
    return ndPost({date_fa: o.date || todayShamsi(), from_name: activeUserName(), to_name: 'انبار', kind, item_id: no, title: no, message: JSON.stringify(o), seen: true});
  }
  async function whPatch(id, o){ await supaFetch('nudges?id=eq.' + encodeURIComponent(id), {method:'PATCH', body:{message: JSON.stringify(o)}}); }
  const whPack = (o, keys) => { const x = {}; keys.forEach(k => { if(o[k] != null && o[k] !== '') x[k] = o[k]; }); return x; };
  const WH_MOVE_KEYS = ['no','t','date','lines','to','from','pr','use','note','recv','due','ref','req','files','proj'];
  const WH_REQ_KEYS = ['no','date','for','lines','use','note','st','appr','iss','proj','rej'];
  function whNextNo(pfx, list){
    let mx = 0; (list || []).forEach(m => { if(String(m.no).indexOf(pfx + '-') !== 0) return; const n = parseInt(toEn(String(m.no)).replace(/\D/g, ''), 10); if(!isNaN(n) && n > mx) mx = n; });
    return pfx + '-' + String(mx + 1).padStart(4, '0');
  }
  const whItem = c => wh.items.find(i => i.c === c) || null;
  const whItemByName = n => { n = String(n || '').trim(); if(!n) return null; const k = arcNorm(n); return wh.items.find(i => arcNorm(i.n) === k || arcNorm(i.c) === k || arcNorm(i.n + ' — ' + i.c) === k) || null; };
  function whStock(c){ let s = 0; wh.moves.forEach(m => { const T = WH_T[m.t]; if(!T) return; m.lines.forEach(l => { if(l.c === c) s += T.s * moneyNum(l.q); }); }); return Math.round(s * 1000) / 1000; }
  function whLastMove(c){ for(let i = wh.moves.length - 1; i >= 0; i--){ if(wh.moves[i].lines.some(l => l.c === c)) return wh.moves[i]; } return null; }
  /* امانت‌های باز: هر امانت تا برگشت کامل اقلامش باز است */
  function whLoansOpen(){
    return wh.moves.filter(m => m.t === 'loan').map(m => {
      const back = {}; wh.moves.filter(r => r.t === 'ret' && r.ref === m.no).forEach(r => r.lines.forEach(l => { back[l.c] = (back[l.c] || 0) + moneyNum(l.q); }));
      const left = m.lines.map(l => ({c: l.c, q: Math.max(0, moneyNum(l.q) - (back[l.c] || 0))})).filter(l => l.q > 0);
      return {m, left};
    }).filter(x => x.left.length);
  }
  function whLists(){
    const mk = dlFill;
    mk('whItemList', wh.items.filter(i => !i.off).map(i => i.n + ' — ' + i.c));
    mk('whUnitList', WH_UNITS.concat(wh.items.map(i => i.u)));
    mk('whGroupList', WH_GROUPS.concat(wh.items.map(i => i.g)));
    const opts = id => { const dl = document.getElementById(id); return dl ? Array.from(dl.options).map(o => o.value) : []; };
    mk('whWhoList', opts('engineerList').concat(opts('contractorList'), wh.moves.map(m => m.to), wh.reqs.map(r => r.for)));
    mk('whSupList', wh.moves.filter(m => m.t === 'in').map(m => m.from));
  }
  async function whNotify(names, title, msg, ref){
    try{ if(window.ntCc) window.ntCc('notif.wh', title, msg, names); }catch(e){}
    return nudgeMany(names, WH_NOTE_KIND, title, msg, ref, {raw: 1});
  }
  const whWho = usersWithPerm;
  const whLinesTxt = L => L.slice(0, 5).map(l => { const it = whItem(l.c); return '• ' + (it ? it.n : (l.d || l.c)) + ' — ' + whFmt(l.q) + ' ' + ((it && it.u) || l.u || ''); }).join('\n') + (L.length > 5 ? '\n…' : '');

  /* ---- رابط ---- */
  const WH_I = {
    box:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/></svg>',
    in:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M4 19h16"/></svg>',
    out:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M7 8l5-5 5 5M4 19h16"/></svg>',
    x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>'
  };
  function whTabs(){
    const pend = wh.reqs.filter(r => r.st === 'در انتظار تأیید' || r.st === 'تأیید شد').length;
    const mine = wh.reqs.filter(r => nameKey(r.by) === nameKey(activeUserName()) && (r.st === 'در انتظار تأیید' || r.st === 'تأیید شد')).length
      + wh.moves.filter(m => (m.t === 'out' || m.t === 'loan') && !m.recv && nameKey(m.to) === nameKey(activeUserName())).length;
    const T = whMgr()
      ? [['stock','موجودی'], ['in','رسید کالا', whMrOpen().length], ['out','حواله و امانت'], ['req','درخواست‌ها', pend], ['moves','گردش اسناد'], ['mine','درخواست من', mine]]
      : [['ask','درخواست کالا'], ['mine','درخواست‌های من', mine], ['stock','موجودی']];
    if(!wh.tab || !T.some(x => x[0] === wh.tab)) wh.tab = T[0][0];
    return T.map(([k, t, n]) => '<button type="button" class="kcap sm' + (wh.tab === k ? ' on' : '') + '" data-whtab="' + k + '">' + t + (n ? '<i class="wh-n">' + toFa(n) + '</i>' : '') + '</button>').join('');
  }
  function whKpis(){
    const low = wh.items.filter(i => !i.off && i.min > 0 && whStock(i.c) <= i.min).length;
    const loans = whLoansOpen(), late = loans.filter(x => x.m.due && daysSince(x.m.due) > 0).length;
    const pend = wh.reqs.filter(r => r.st === 'در انتظار تأیید' || r.st === 'تأیید شد').length;
    const k = whKpi;
    return '<div class="wh-kpis">' + k(toFa(wh.items.filter(i => !i.off).length), 'کالا') + k(toFa(low), 'زیر حد سفارش', '', low ? 'bad' : '')
      + k(toFa(loans.length), 'امانت باز', late ? toFa(late) + ' دیرکرد' : '', late ? 'warn' : '') + k(toFa(pend), 'درخواست باز', '', pend ? 'run' : '') + '</div>';
  }
  function whStockHtml(){
    const q = arcNorm(wh.q), mgr = whMgr();
    const groups = Array.from(new Set(wh.items.filter(i => !i.off).map(i => i.g)));
    const L = wh.items.filter(i => !i.off && (!wh.g || i.g === wh.g) && (!q || arcNorm(i.n + ' ' + i.c + ' ' + i.g + ' ' + i.loc).indexOf(q) !== -1))
      .map(i => ({i, s: whStock(i.c)})).filter(x => wh.f !== 'low' || (x.i.min > 0 && x.s <= x.i.min))
      .sort((a, b) => String(a.i.g).localeCompare(String(b.i.g), 'fa') || String(a.i.n).localeCompare(String(b.i.n), 'fa'));
    const lowAll = wh.items.filter(i => !i.off && i.min > 0 && whStock(i.c) <= i.min);
    return whKpis()
      + '<div class="wh-bar"><label class="arc-q">' + CTX_I.search + '<input type="search" data-whq placeholder="جست‌وجوی کالا، کد یا محل…" value="' + esc(wh.q) + '"></label>'
      + (mgr ? '<button type="button" class="wh-pb" data-whnewitem="1">' + WH_I.plus + 'کالای تازه</button>' : '') + '</div>'
      + '<div class="arc-chips"><button type="button" data-whg="" class="' + (!wh.g && wh.f !== 'low' ? 'on' : '') + '">همه</button>'
      + '<button type="button" data-whf="low" class="' + (wh.f === 'low' ? 'on' : '') + (lowAll.length ? '' : ' is-zero') + '">زیر حد سفارش <em>' + toFa(lowAll.length) + '</em></button>'
      + groups.map(g => '<button type="button" data-whg="' + esc(g) + '" class="' + (wh.g === g ? 'on' : '') + '">' + esc(g) + '</button>').join('') + '</div>'
      + (mgr && lowAll.length ? '<div class="wh-low"><span><b>' + toFa(lowAll.length) + ' کالا به حد سفارش رسیده</b><small>' + esc(lowAll.slice(0, 3).map(i => i.n).join('، ')) + (lowAll.length > 3 ? '…' : '') + '</small></span><button type="button" class="dz-b pri" data-whbuy="1">ساخت درخواست خرید</button></div>' : '')
      + (mgr && whMrOpen().length ? '<div class="wh-low info"><span><b>' + toFa(whMrOpen().length) + ' بار رسیده هنوز رسید انبار ندارد</b><small>' + esc(whMrOpen().slice(0, 3).map(x => x.o.item).join('، ')) + '</small></span><button type="button" class="dz-b pri" data-whgoin="1">ثبت رسید</button></div>' : '')
      + (wh.draft && wh.draft.kind === 'item' ? whItemFormHtml() : '')
      + (L.length ? '<div class="atb-wrap">' + '<button type="button" class="ft-btn" data-ftfull aria-label="نمای جدول کامل" title="نمای جدول کامل">' + FT_I + '</button><table class="atb wh-t"><thead><tr><th class="wide">کالا</th><th class="wh-hm">کد</th><th class="wh-hm">گروه</th><th class="num">موجودی</th><th class="num wh-hm">حد سفارش</th><th class="wh-hm">آخرین گردش</th>' + (mgr ? '<th></th>' : '') + '</tr></thead><tbody>'
          + L.map(({i, s}) => { const lm = whLastMove(i.c), low = i.min > 0 && s <= i.min;
              return '<tr class="atb-r' + (low ? ' hot' : '') + '" data-whitem="' + esc(i.c) + '"><td class="wide"><span class="atb-t"><b>' + esc(i.n) + '</b>' + (i.loc ? '<small class="wh-hm">' + esc(i.loc) + '</small>' : '') + '<small class="wh-sm"><span dir="ltr">' + esc(i.c) + '</span>' + (i.min ? ' · حد ' + whFmt(i.min) : '') + (i.loc ? ' · ' + esc(i.loc) : '') + '</small></span></td>'
                + '<td class="wh-hm"><span class="atb-no" dir="ltr">' + esc(toFa(i.c)) + '</span></td><td class="wh-hm">' + esc(i.g) + '</td>'
                + '<td class="num"><b class="wh-q' + (s <= 0 ? ' z' : low ? ' low' : '') + '">' + whFmt(s) + '</b> <small>' + esc(i.u) + '</small></td>'
                + '<td class="num wh-hm">' + (i.min ? whFmt(i.min) : '<span class="atb-mute">—</span>') + '</td>'
                + '<td class="wh-hm">' + (lm ? '<span class="wh-chip ' + WH_T[lm.t].c + '">' + WH_T[lm.t].t + '</span> <span class="atb-d">' + esc(toFa(lm.date || '')) + '</span>' : '<span class="atb-mute">—</span>') + '</td>'
                + (mgr ? '<td class="wh-act"><button type="button" class="wh-mini" data-whcount="' + esc(i.c) + '" title="انبارگردانی: شمارش واقعی">شمارش</button><button type="button" class="wh-mini" data-whedit="' + esc(i.c) + '">ویرایش</button></td>' : '') + '</tr>'
                + (wh.open === i.c ? '<tr class="atb-x"><td colspan="' + (mgr ? 7 : 6) + '">' + whKardexHtml(i) + '</td></tr>' : ''); }).join('')
          + '</tbody></table></div>'
        : '<div class="arc-none"><b>' + (wh.items.length ? 'کالایی با این فیلتر نیست' : 'هنوز کالایی تعریف نشده') + '</b><small>' + (mgr ? 'با «کالای تازه» فهرست کالاهای انبار را بسازید؛ رسید از تدارکات هم کالای تازه را خودکار می‌سازد.' : '') + '</small></div>');
  }
  /* کاردکس: همهٔ گردش‌های یک کالا با مانده */
  function whKardexHtml(i){
    let bal = 0;
    const R = wh.moves.filter(m => m.lines.some(l => l.c === i.c)).map(m => { const q = m.lines.filter(l => l.c === i.c).reduce((a, l) => a + moneyNum(l.q), 0) * (WH_T[m.t] ? WH_T[m.t].s : 0); bal += q; return {m, q, bal}; });
    if(!R.length) return '<div class="wh-kx"><div class="pc-none">هنوز گردشی برای این کالا ثبت نشده.</div></div>';
    return '<div class="wh-kx"><div class="wh-kxh"><b>کاردکس ' + esc(i.n) + '</b><small>' + toFa(R.length) + ' سند</small></div><table class="wh-kt"><thead><tr><th>تاریخ</th><th>سند</th><th>شرح</th><th class="num">ورود</th><th class="num">خروج</th><th class="num">مانده</th></tr></thead><tbody>'
      + R.slice().reverse().slice(0, 60).map(({m, q, bal}) => '<tr><td class="atb-d">' + esc(toFa(m.date || '')) + '</td><td><span class="wh-chip ' + WH_T[m.t].c + '">' + WH_T[m.t].t + '</span> <span dir="ltr" class="wh-no">' + esc(m.no) + '</span></td>'
        + '<td>' + esc(m.t === 'in' ? (m.from || (m.pr ? 'خرید ' + m.pr.code : '')) : (m.to || m.note || '')) + '</td><td class="num ok">' + (q > 0 ? whFmt(q) : '') + '</td><td class="num bad">' + (q < 0 ? whFmt(-q) : '') + '</td><td class="num"><b>' + whFmt(bal) + '</b></td></tr>').join('')
      + '</tbody></table></div>';
  }
  function whItemFormHtml(){
    const D = wh.draft;
    return '<div class="wh-form wh-if"><div class="wh-fh"><b>' + (D.edit ? 'ویرایش کالا' : 'کالای تازه') + '</b><button type="button" class="wh-x" data-whcancel="1">' + WH_I.x + '</button></div>'
      + '<div class="wh-g">'
      + '<label class="te-f"><u>نام کالا</u><input type="text" data-whi="n" value="' + esc(D.n || '') + '" placeholder="مثلاً سیمان تیپ ۲"></label>'
      + '<label class="te-f"><u>کد</u><input type="text" data-whi="c" dir="ltr" value="' + esc(D.c || '') + '" placeholder="' + esc(whNextNo('IT', wh.items.map(i => ({no: i.c})))) + '"' + (D.edit ? ' readonly' : '') + '></label>'
      + '<label class="te-f"><u>واحد</u><input type="text" data-whi="u" data-list="whUnitList" autocomplete="off" value="' + esc(D.u || 'عدد') + '"></label>'
      + '<label class="te-f"><u>گروه</u><input type="text" data-whi="g" data-list="whGroupList" autocomplete="off" value="' + esc(D.g || '') + '" placeholder="مصالح، ابزار…"></label>'
      + '<label class="te-f"><u>حد سفارش</u><input type="text" data-whi="min" inputmode="decimal" value="' + esc(D.min ? toFa(D.min) : '') + '" placeholder="کمتر از این، هشدار خرید"></label>'
      + '<label class="te-f"><u>محل نگهداری</u><input type="text" data-whi="loc" value="' + esc(D.loc || '') + '" placeholder="قفسه، کانتینر…"></label>'
      + '</div><div class="wh-foot">' + (D.edit ? '<button type="button" class="mini" data-whitemoff="1">' + (D.off ? 'فعال کردن' : 'غیرفعال کردن') + '</button>' : '') + '<button type="button" class="send rf-go" data-whsaveitem="1">' + (D.edit ? 'ذخیرهٔ کالا' : 'افزودن کالا') + '</button></div></div>';
  }
  const whUnitIn = u => '<input type="text" class="wh-lun" data-list="whUnitList" autocomplete="off" placeholder="واحد" aria-label="واحد" value="' + esc(u || '') + '">';
  /* ردیف اقلام در رسید، حواله و درخواست */
  function whLineHtml(l, i, opt){
    const it = whItem(l.c), s = it ? whStock(it.c) : null;
    return '<div class="wh-ln" data-whl="' + i + '"><span class="prf-n">' + toFa(i + 1) + '</span>'
      + '<input type="text" class="wh-li" data-list="whItemList" autocomplete="off" value="' + esc(it ? it.n + ' — ' + it.c : (l.d || '')) + '" placeholder="' + (opt && opt.free ? 'کالا از فهرست، یا نام تازه' : 'کالا از فهرست انبار') + '">'
      + '<input type="text" class="wh-lq" inputmode="decimal" value="' + esc(l.q ? toFa(l.q) : '') + '" placeholder="مقدار">'
      + '<span class="wh-lu"' + (opt && opt.free ? ' data-free="1"' : '') + '>' + (!it && opt && opt.free ? whUnitIn(l.u) : esc((it && it.u) || l.u || '')) + (s != null && opt && opt.stock ? '<small>موجودی ' + whFmt(s) + '</small>' : '') + '</span>'
      + '<button type="button" class="wh-x" data-whlrm="' + i + '" aria-label="حذف ردیف">' + WH_I.x + '</button></div>';
  }
  function whReadLines(host){
    return Array.from(host.querySelectorAll('.wh-ln')).map(rw => {
      const raw = rw.querySelector('.wh-li').value.trim(), q = moneyNum(rw.querySelector('.wh-lq').value);
      const m = raw.match(/—\s*([^—]+)$/); const it = (m && whItem(m[1].trim())) || whItemByName(raw);
      const un = rw.querySelector('.wh-lun');
      return it ? {c: it.c, q} : {d: raw, q, u: un ? un.value.trim() : ''};
    });
  }
  function whFloorSel(v){
    return '<label class="te-f"><u>محل مصرف (طبقه / محل)</u><input type="text" data-whu="fl" data-list="whFloorList" autocomplete="off" value="' + esc(v || '') + '" placeholder="مثلاً طبقهٔ ۵ یا محوطه"></label>';
  }
  function whDraft(kind){
    if(!wh.draft || wh.draft.kind !== kind){
      wh.draft = {kind, date: todayShamsi(), lines: [{}], use: {}, src: kind === 'in' ? 'pr' : '', t: kind === 'out' ? 'out' : ''};
    }
    return wh.draft;
  }
  function whFormHtml(kind){
    const D = whDraft(kind);
    const title = kind === 'in' ? 'رسید کالا به انبار' : kind === 'out' ? 'حوالهٔ خروج کالا' : 'درخواست کالا از انبار';
    let head = '';
    if(kind === 'in'){
      head = '<div class="wh-seg"><button type="button" data-whsrc="pr" class="' + (D.src === 'pr' ? 'on' : '') + '">رسیده یا خریداری‌شده</button><button type="button" data-whsrc="man" class="' + (D.src === 'man' ? 'on' : '') + '">خرید مستقیم / سایر</button></div>';
      if(D.src === 'pr') head += whPrPickHtml(D);
      else head += '<div class="wh-g"><label class="te-f"><u>تأمین‌کننده / تحویل‌دهنده</u><input type="text" data-whf="from" data-list="whSupList" autocomplete="off" value="' + esc(D.from || '') + '" placeholder="فروشنده، کارفرما، پیمانکار…"></label>'
        + '<label class="te-f"><u>تاریخ</u><input type="text" class="date-in" data-whf="date" inputmode="numeric" value="' + esc(toFa(D.date)) + '"></label></div>';
    }else if(kind === 'out'){
      head = '<div class="wh-seg"><button type="button" data-wht="out" class="' + (D.t !== 'loan' ? 'on' : '') + '">مصرف</button><button type="button" data-wht="loan" class="' + (D.t === 'loan' ? 'on' : '') + '">امانت (برگشتی)</button></div>'
        + (D.req ? '<div class="wh-from-req">حواله برای درخواست <b dir="ltr">' + esc(D.req) + '</b></div>' : '')
        + '<div class="wh-g"><label class="te-f"><u>تحویل‌گیرنده</u><input type="text" data-whf="to" data-list="whWhoList" autocomplete="off" value="' + esc(D.to || '') + '" placeholder="نام شخص یا پیمانکار"></label>'
        + '<label class="te-f"><u>تاریخ</u><input type="text" class="date-in" data-whf="date" inputmode="numeric" value="' + esc(toFa(D.date)) + '"></label>'
        + (D.t === 'loan' ? '<label class="te-f"><u>موعد برگشت</u><input type="text" class="date-in" data-whf="due" inputmode="numeric" value="' + esc(D.due ? toFa(D.due) : '') + '"></label>' : '')
        + whFloorSel(D.use.fl) + '<label class="te-f"><u>برای فعالیت</u><input type="text" data-whu="act" value="' + esc(D.use.act || '') + '" placeholder="اختیاری"></label></div>';
    }else{
      head = '<div class="wh-g"><label class="te-f"><u>برای</u><input type="text" data-whf="for" data-list="whWhoList" autocomplete="off" value="' + esc(D.for != null ? D.for : activeUserName()) + '" placeholder="خودم، یا پیمانکار"></label>'
        + '<label class="te-f"><u>تاریخ نیاز</u><input type="text" class="date-in" data-whf="date" inputmode="numeric" value="' + esc(toFa(D.date)) + '"></label>'
        + whFloorSel(D.use.fl) + '<label class="te-f"><u>برای فعالیت</u><input type="text" data-whu="act" value="' + esc(D.use.act || '') + '" placeholder="اختیاری"></label></div>';
    }
    const showLines = !(kind === 'in' && D.src === 'pr');
    return '<div class="wh-form"><div class="wh-fh"><b>' + title + '</b><span class="wh-fno" dir="ltr">' + esc(kind === 'ask' ? whNextNo('RQ', wh.reqs) : whNextNo(WH_PFX[kind === 'out' ? (D.t === 'loan' ? 'loan' : 'out') : 'in'], wh.moves)) + '</span></div>'
      + head
      + (showLines ? '<div class="wh-lines"><div class="prf-ih"><b>اقلام</b>' + (kind === 'in' && whMgr() ? '<em>نام تازه = کالای تازه در فهرست</em>' : '') + '</div>'
          + D.lines.map((l, i) => whLineHtml(l, i, {free: kind !== 'out', stock: kind !== 'in'})).join('')
          + '<button type="button" class="prf-add" data-whladd="1">' + WH_I.plus + 'قلم دیگر</button></div>' : '')
      + '<label class="te-f"><u>توضیح</u><textarea data-whf="note" rows="2" placeholder="اختیاری">' + esc(D.note || '') + '</textarea></label>'
      + (kind === 'out' ? '<label class="wh-ck"><input type="checkbox" data-whf="recvnow"' + (D.recvnow ? ' checked' : '') + '><span>تحویل‌گیرنده حضوری تحویل گرفت و تأیید کرد</span></label>' : '')
      + '<div class="wh-foot"><button type="button" class="mini" data-whcancel="1">پاک کردن</button><button type="button" class="send rf-go" data-whsave="' + kind + '"' + (wh.saving ? ' disabled' : '') + '>'
      + (wh.saving ? 'در حال ثبت…' : kind === 'in' ? 'ثبت رسید' : kind === 'out' ? (D.t === 'loan' ? 'ثبت امانت' : 'ثبت حواله') : 'ارسال درخواست') + '</button></div></div>';
  }
  /* بارهای «ورود مصالح» که آمادهٔ رسید انبارند، و آن‌ها که هنوز بازرسی نشده‌اند */
  const whMrOpen = () => regList('mrc').filter(x => mrcReady(x, wh.moves)), whMrWait = () => regList('mrc').filter(x => x.o.st === 'in' && x.o.insp);
  /* باز کردن فرم رسید با یک قلم تیک‌خورده (از ورود مصالح یا درخواست خرید) */
  async function whReceive(k, q, o){ switchTab('tasks'); wsSet('wh'); await whLoad(); wh.draft = Object.assign({kind: 'in', date: todayShamsi(), lines: [{}], use: {}, src: 'pr', pick: {[k]: {on: true, q}}}, o); wh.tab = 'in'; await whRender(); }
  /* اقلام درخواست‌های خرید که خریده شده‌اند و هنوز به انبار نرسیده‌اند */
  function whPrOpen(){
    const out = [];
    const M = regList('mrc').filter(x => x.o.st === 'in' || whMrOpen().indexOf(x) !== -1);
    (prcState.list || []).forEach(req => req.items.forEach((it, idx) => {
      if(['تأیید شد','در حال خرید','خریداری شد'].indexOf(it.st) === -1) return;
      if(M.some(x => mrcOfPr(x, req.code, it))) return;   /* بارش در «ورود مصالح» است؛ از همان‌جا رسید می‌خورد */
      out.push({req, it, idx, k: req.id + '|' + idx});
    }));
    return out;
  }
  function whPrPickHtml(D){
    const W = whMrWait().length, wait = W ? '<div class="wh-low info"><span><b>' + toFa(W) + ' بار منتظر بازرسی کیفیت</b><small>پس از پذیرش در «ورود مصالح» این‌جا می‌آید</small></span></div>' : '';
    const L = whMrOpen().map(x => ({k: 'mr|' + x.id, d: x.o.item, u: x.o.u, q: x.o.q, tag: 'رسیده به کارگاه', s: [x.o.no, x.o.pr ? 'خرید ' + x.o.pr : '', x.o.sup, x.o.bill ? 'بارنامه ' + x.o.bill : ''], hot: 1}))
      .concat(whPrOpen().map(({req, it, k}) => ({k, d: it.d, u: it.u, q: prLeft(it) == null ? it.q : prLeft(it), tag: it.st, s: [req.code, it.rq ? 'رسیده ' + whFmt(it.rq) + ' از ' + toFa(it.q) : '', req.requester]})));
    D.pick = D.pick || {};
    if(!L.length) return wait + '<div class="pc-none">قلم خریداری‌شده‌ای در انتظار رسید نیست. برای رسید بدون درخواست خرید، «خرید مستقیم» را بزنید.</div>';
    return wait + '<div class="wh-g"><label class="te-f"><u>تاریخ رسید</u><input type="text" class="date-in" data-whf="date" inputmode="numeric" value="' + esc(toFa(D.date)) + '"></label>'
      + '<label class="te-f"><u>تحویل‌دهنده</u><input type="text" data-whf="from" data-list="whSupList" autocomplete="off" value="' + esc(D.from || '') + '" placeholder="فروشنده یا مأمور خرید"></label></div>'
      + '<div class="wh-prl">' + L.map(x => { const p = D.pick[x.k] || {}, hit = whItemByName(x.d);
          return '<label class="wh-pri' + (p.on ? ' on' : '') + '"><input type="checkbox" data-whpr="' + esc(x.k) + '"' + (p.on ? ' checked' : '') + '>'
            + '<span class="wh-prt"><b>' + esc(x.d) + '&zwnj;<em class="wh-chip ' + (x.hot ? 'ok' : 'warn') + '">' + esc(x.tag) + '</em></b><small>' + x.s.filter(Boolean).map(v => '<bdi>' + esc(toFa(v)) + '</bdi>').join(' · ') + (hit ? ' · کالای انبار: ' + esc(hit.c) : ' · کالای تازه ساخته می‌شود') + '</small></span>'
            + '<input type="text" class="wh-prq" data-whprq="' + esc(x.k) + '" inputmode="decimal" value="' + esc(toFa(p.q != null ? p.q : (x.q || ''))) + '"><span class="wh-lu">' + esc(x.u || '') + '</span></label>'; }).join('') + '</div>';
  }
  function whReadDraft(){
    const host = document.getElementById('whArea'); if(!host || !wh.draft) return;
    const D = wh.draft;
    host.querySelectorAll('[data-whf]').forEach(i => { const k = i.dataset.whf; if(i.type === 'checkbox') D[k] = i.checked; else D[k] = k === 'date' || k === 'due' ? (normDate(i.value) || '') : i.value.trim(); });
    host.querySelectorAll('[data-whu]').forEach(i => { D.use[i.dataset.whu] = i.value.trim(); });
    if(host.querySelector('.wh-ln')) D.lines = whReadLines(host);
    host.querySelectorAll('[data-whpr]').forEach(c => { const k = c.dataset.whpr; D.pick = D.pick || {}; D.pick[k] = D.pick[k] || {}; D.pick[k].on = c.checked; const qi = host.querySelector('[data-whprq="' + CSS.escape(k) + '"]'); if(qi) D.pick[k].q = moneyNum(qi.value); });
    if(D.kind === 'item') host.querySelectorAll('[data-whi]').forEach(i => { D[i.dataset.whi] = i.dataset.whi === 'min' ? moneyNum(i.value) : i.value.trim(); });
  }
  /* درخواست خرید از انبار: قلمی که همین حالا خرید باز دارد دوباره سفارش نمی‌شود و پیش‌نویس نیمه‌کارهٔ خرید پاک نمی‌شود */
  function whBuy(note, items){
    const open = new Set((prcState.list || []).flatMap(r => r.items.filter(prIsOpen).map(it => matKey(it.d)))), L = items.filter(i => !open.has(matKey(i.d))), skip = items.length - L.length;
    if(!L.length){ showDialog('info', 'خرید در جریان است', 'برای همهٔ این کالاها درخواست خرید باز هست.'); return; }
    const D = prcState.draft && !prcState.draft.editId ? prcState.draft : null, had = D ? D.items.filter(i => i.d) : [];
    prcState.draft = had.length ? Object.assign(D, {items: had.concat(L.filter(i => !had.some(h => matKey(h.d) === matKey(i.d))))}) : {date: todayShamsi(), unit: 'انبار', requester: activeUserName(), note, sig: {}, items: L};
    prcState.tab = 'new'; window.wpickSetMode && window.wpickSetMode('prc'); if(skip) try{ shrToast(toFa(skip) + ' قلم که خرید باز داشت نیامد'); }catch(e){}
  }
  async function whEnsureItem(name, unit){
    const hit = whItemByName(name); if(hit) return hit;
    const c = whNextNo('IT', wh.items.map(i => ({no: i.c})));
    const o = {c, n: String(name).trim().slice(0, 120), u: unit || 'عدد', g: 'سایر', min: 0};
    const id = await whPost(WH_ITEM_KIND, c, o);
    const it = Object.assign({id, by: activeUserName()}, o); wh.items.push(it); return it;
  }
  function whMoveRow(m){
    const T = WH_T[m.t] || {t: m.t, c: ''};
    const lines = m.lines.map(l => { const it = whItem(l.c); return (it ? it.n : l.c) + ' ' + whFmt(l.q) + ' ' + ((it && it.u) || ''); });
    const loan = m.t === 'loan' ? whLoansOpen().find(x => x.m === m) : null;
    const late = loan && m.due && daysSince(m.due) > 0;
    const meRecv = (m.t === 'out' || m.t === 'loan') && !m.recv && nameKey(m.to) === nameKey(activeUserName());
    return '<div class="wh-mv' + (late ? ' late' : '') + '"><div class="wh-mvh"><span class="wh-chip ' + T.c + '">' + T.t + '</span><b dir="ltr">' + esc(m.no) + '</b><span class="atb-d">' + esc(toFa(m.date || '')) + '</span>'
      + '<span class="wh-mvw">' + esc(m.t === 'in' ? (m.from || (m.pr ? 'خرید ' + (m.pr.code || '') : '')) : m.t === 'ret' ? ('برگشت ' + (m.ref || '') + (m.from ? ' · ' + m.from : '')) : (m.to || '')) + '</span></div>'
      + '<div class="wh-mvl">' + lines.map(x => '<span>' + esc(x) + '</span>').join('') + '</div>'
      + '<div class="wh-mvf">' + (m.use && (m.use.fl || m.use.act) ? '<small>' + esc([m.use.fl, m.use.act].filter(Boolean).join(' · ')) + '</small>' : '')
      + (m.t === 'out' || m.t === 'loan' ? (m.recv ? '<em class="ok">تحویل گرفت · ' + esc(m.recv.by || '') + (m.recv.d ? ' · ' + esc(toFa(m.recv.d)) : '') + '</em>' : '<em class="warn">منتظر تأیید دریافت</em>') : '')
      + (loan ? '<em class="' + (late ? 'bad' : 'warn') + '">امانت باز' + (m.due ? ' · موعد ' + esc(toFa(m.due)) + (late ? ' (' + faDur(daysSince(m.due)) + ' گذشته)' : '') : '') + '</em>' : (m.t === 'loan' ? '<em class="ok">برگشت کامل</em>' : ''))
      + '<span class="wh-mvb">' + esc(m.by || '') + '</span>'
      + (meRecv ? '<button type="button" class="dz-b pri" data-whrecv="' + esc(m.id) + '">تأیید دریافت</button>' : '')
      + (loan && whMgr() ? '<button type="button" class="dz-b" data-whret="' + esc(m.id) + '">ثبت برگشت</button>' : '') + '</div></div>';
  }
  function whMovesHtml(){
    const q = arcNorm(wh.q);
    const L = wh.moves.slice().reverse().filter(m => (wh.f === 'all' || wh.f === m.t || (wh.f === 'open' && m.t === 'loan' && whLoansOpen().some(x => x.m === m)))
      && (!q || arcNorm([m.no, m.to, m.from, m.note, (m.use || {}).fl, m.lines.map(l => (whItem(l.c) || {}).n).join(' ')].join(' ')).indexOf(q) !== -1));
    const F = [['all','همه'], ['in','رسید'], ['out','حواله'], ['loan','امانت'], ['open','امانت باز'], ['ret','برگشت'], ['adj','اصلاح']];
    return '<div class="wh-bar"><label class="arc-q">' + CTX_I.search + '<input type="search" data-whq placeholder="شماره سند، کالا، تحویل‌گیرنده…" value="' + esc(wh.q) + '"></label></div>'
      + '<div class="arc-chips">' + F.map(([k, t]) => '<button type="button" data-whf2="' + k + '" class="' + (wh.f === k ? 'on' : '') + '">' + t + '</button>').join('') + '</div>'
      + (L.length ? '<div class="wh-mvs">' + L.slice(0, 120).map(whMoveRow).join('') + '</div>' : '<div class="arc-none"><b>سندی نیست</b></div>');
  }
  /* آنچه برای یک درخواست در انبار کم است */
  const whShort = r => r.lines.map(l => { const it = whItem(l.c), n = Math.round((moneyNum(l.q) - (it ? Math.max(0, whStock(it.c)) : 0)) * 1000) / 1000; return n > 0 ? {d: it ? it.n : l.d, q: toFa(n), u: (it && it.u) || l.u || '', cc: '', n: 'درخواست ' + r.no} : null; }).filter(x => x && x.d);
  function whReqRow(r){
    const tone = r.st === 'تحویل شد' ? 'ok' : r.st === 'رد شد' ? 'bad' : r.st === 'تأیید شد' ? 'run' : 'warn';
    const pend = r.st === 'در انتظار تأیید', appr = r.st === 'تأیید شد';
    return '<div class="wh-mv"><div class="wh-mvh"><span class="wh-chip ' + tone + '">' + esc(r.st) + '</span><b dir="ltr">' + esc(r.no) + '</b><span class="atb-d">' + esc(toFa(r.date || '')) + '</span><span class="wh-mvw">' + esc(r.for || r.by) + (r.for && nameKey(r.for) !== nameKey(r.by) ? ' · درخواست ' + esc(r.by) : '') + '</span></div>'
      + '<div class="wh-mvl">' + r.lines.map(l => { const it = whItem(l.c); const s = it ? whStock(it.c) : null; return '<span>' + esc(it ? it.n : (l.d || '')) + ' ' + whFmt(l.q) + ' ' + esc((it && it.u) || l.u || '') + (s != null && (pend || appr) ? ' <small class="' + (s < moneyNum(l.q) ? 'bad' : '') + '">(موجودی ' + whFmt(s) + ')</small>' : '') + '</span>'; }).join('') + '</div>'
      + '<div class="wh-mvf">' + (r.use && (r.use.fl || r.use.act) ? '<small>' + esc([r.use.fl, r.use.act].filter(Boolean).join(' · ')) + '</small>' : '') + (r.note ? '<small>' + esc(r.note) + '</small>' : '')
      + (r.appr ? '<em class="ok">' + (r.st === 'رد شد' ? 'رد: ' : 'تأیید: ') + esc(r.appr.by || '') + '</em>' : '') + (r.iss ? '<em class="ok">حواله <span dir="ltr">' + esc(r.iss) + '</span></em>' : '')
      + (pend && whCanAppr() ? '<button type="button" class="dz-b pri" data-whappr="' + esc(r.id) + '">تأیید</button><button type="button" class="dz-b dng" data-whrej="' + esc(r.id) + '">رد</button>' : '')
      + ((appr || (pend && whCanAppr())) && whMgr() ? '<button type="button" class="dz-b" data-whissue="' + esc(r.id) + '">صدور حواله</button>' : '')
      + ((appr || pend) && whMgr() && can('write.prc') && whShort(r).length ? '<button type="button" class="dz-b" data-whreqbuy="' + esc(r.id) + '">خرید کمبود</button>' : '')
      + '</div></div>';
  }
  function whReqHtml(){
    const L = wh.reqs.slice().reverse();
    const open = L.filter(r => r.st === 'در انتظار تأیید' || r.st === 'تأیید شد'), done = L.filter(r => !(r.st === 'در انتظار تأیید' || r.st === 'تأیید شد'));
    return (open.length ? '<div class="wh-sh">در انتظار <em>' + toFa(open.length) + '</em></div><div class="wh-mvs">' + open.map(whReqRow).join('') + '</div>' : '<div class="arc-none"><b>درخواست بازی نیست</b></div>')
      + (done.length ? '<details class="wh-old"><summary>درخواست‌های بسته <em>' + toFa(done.length) + '</em></summary><div class="wh-mvs">' + done.slice(0, 80).map(whReqRow).join('') + '</div></details>' : '');
  }
  function whMineHtml(){
    const me = nameKey(activeUserName());
    const toMe = wh.moves.filter(m => (m.t === 'out' || m.t === 'loan') && nameKey(m.to) === me).slice().reverse();
    const reqs = wh.reqs.filter(r => nameKey(r.by) === me || nameKey(r.for) === me).slice().reverse();
    return (whMgr() ? '<div class="wh-ask">' + whFormHtml('ask') + '</div>' : '')
      + '<div class="wh-sh">درخواست‌های من <em>' + toFa(reqs.length) + '</em></div>' + (reqs.length ? '<div class="wh-mvs">' + reqs.slice(0, 60).map(whReqRow).join('') + '</div>' : '<div class="pc-none">درخواستی ثبت نکرده‌اید.</div>')
      + '<div class="wh-sh">کالاهایی که به من تحویل شده <em>' + toFa(toMe.length) + '</em></div>' + (toMe.length ? '<div class="wh-mvs">' + toMe.slice(0, 60).map(whMoveRow).join('') + '</div>' : '<div class="pc-none">کالایی به نام شما تحویل نشده.</div>');
  }
  async function whRender(){
    const body = document.getElementById('whBody'); if(!body) return;
    if(!wh.t) body.innerHTML = '<div class="empty">در حال دریافت انبار…</div>';
    await Promise.all([whLoad(), (typeof prcLoad === 'function' ? prcLoad().catch(() => null) : null), whMgr() ? fxList(REGS.mrc.kind).catch(() => null) : null]);
    whLists();
    try{ const fl = new Set(); (tasksAll || []).forEach(r => { const f = taskFloorRaw(r); if(f) fl.add(f); }); wh.moves.forEach(m => m.use && m.use.fl && fl.add(m.use.fl));
      let dl = document.getElementById('whFloorList'); if(!dl){ dl = document.createElement('datalist'); dl.id = 'whFloorList'; document.body.appendChild(dl); } dl.innerHTML = Array.from(fl).map(v => '<option value="' + esc(v) + '">').join(''); }catch(e){}
    const side = document.getElementById('whSide');
    if(side){ const low = wh.items.filter(i => !i.off && i.min > 0 && whStock(i.c) <= i.min).length; side.innerHTML = toFa(wh.items.filter(i => !i.off).length) + ' کالا' + (low ? ' · <b class="prc-hotlbl">' + toFa(low) + ' زیر حد</b>' : ''); }
    const tabsEl = document.getElementById('whTabs'); const tabs = whTabs(); uiPaint(tabsEl, tabs);
    const t = wh.tab;
    uiView(body, '<div class="wh-in">' + (t === 'stock' ? whStockHtml() : t === 'in' ? whFormHtml('in') : t === 'out' ? whFormHtml('out') : t === 'ask' ? whFormHtml('ask') : t === 'req' ? whReqHtml() : t === 'moves' ? whMovesHtml() : whMineHtml()) + '</div>');
  }
  window.whRender = whRender;
  window.whVisible = () => whCanReq() || whMgr();
  window.whSetTab = t => { wh.draft = null; wh.q = ''; wh.f = 'all'; wh.tab = t; };
  window.whGo = no => {
    wh.draft = null; wh.open = ''; wh.g = '';
    if(/^RQ-/.test(no)){ wh.tab = whMgr() ? 'req' : 'mine'; wh.q = ''; wh.f = 'all'; }
    else if(no){ wh.tab = whMgr() ? 'moves' : 'mine'; wh.q = no; wh.f = 'all'; }
    window.wpickSetMode && window.wpickSetMode('wh');
  };
  async function whSave(kind){
    whReadDraft();
    const D = wh.draft, me = activeUserName(), late = [];
    if(!D.date){ needField(document.querySelector('#whArea [data-whf="date"]'), 'تاریخ را به شکل ۱۴۰۵/۰۸/۰۱ بنویسید'); return; }
    wh.saving = true; whRender();
    try{
      /* رسید: خرید و ورود مصالح هم از نو خوانده می‌شوند تا چیزی که همکار همین حالا رسید زده دوباره ثبت نشود */
      await Promise.all([whLoad(true)].concat(kind === 'in' && D.src === 'pr' ? [prcLoad(true), fxList(REGS.mrc.kind, true)] : []));
      if(kind === 'in'){
        let lines = [];
        const prDone = [], mrDone = [];
        if(D.src === 'pr'){
          const L = whPrOpen();
          for(const x of L){ const p = (D.pick || {})[x.k]; if(!p || !p.on || !(p.q > 0)) continue;
            const it = await whEnsureItem(x.it.d, x.it.u); lines.push({c: it.c, q: p.q}); prDone.push({x, q: p.q}); }
          for(const x of whMrOpen()){ const p = (D.pick || {})['mr|' + x.id]; if(!p || !p.on || !(p.q > 0)) continue;
            const it = await whEnsureItem(x.o.item, x.o.u); lines.push({c: it.c, q: p.q, mr: x.id}); mrDone.push({x, q: p.q}); }
        }else{
          for(const l of D.lines){ if(!(l.q > 0)) continue; if(l.c){ lines.push({c: l.c, q: l.q}); continue; } if(!l.d) continue;
            if(!whMgr()) continue; const it = await whEnsureItem(l.d, l.u); lines.push({c: it.c, q: l.q}); }
        }
        if(!lines.length) throw Object.assign(new Error('دست‌کم یک قلم با مقدار انتخاب کنید.'), {raw: true});
        const no = whNextNo('RC', wh.moves);
        const o = whPack({no, t: 'in', date: D.date, lines, from: D.from, note: D.note, proj: whProj(), pr: prDone.length || mrDone.some(m => m.x.o.pr) ? {code: Array.from(new Set(prDone.map(p => p.x.req.code).concat(mrDone.map(m => m.x.o.pr)).filter(Boolean))).join('، ')} : null}, WH_MOVE_KEYS);
        await whPost(WH_MOVE_KIND, no, o);
        /* بار ورودی «ثبت در انبار» می‌شود و قلم خریدش هم به اندازهٔ همین رسید جلو می‌رود */
        for(const {x, q} of mrDone){ const o1 = Object.assign({}, x.o, {st: 'wh', whNo: no, log: (x.o.log || []).concat([{st: 'wh', d: D.date, by: me, n: 'رسید ' + no + ' — ' + toFa(q)}])});
          try{ await fxPut(REGS.mrc.kind, x.id, o1); }catch(e){ late.push('ورود ' + (x.o.no || '')); }
          const req = x.o.pr && prcState.list.find(r => matKey(r.code) === matKey(x.o.pr)), idx = req ? req.items.findIndex(it => prIsOpen(it) && matKey(it.d) === matKey(x.o.item)) : -1;
          if(idx !== -1) prDone.push({x: {req, idx}, q}); }
        /* قلم خرید: تا همهٔ مقدار نرسیده باز می‌ماند */
        const touched = new Set();
        prDone.forEach(({x, q}) => { x.req.items[x.idx] = prReceive(x.req.items[x.idx], q, no, D.date, me); touched.add(x.req); });
        for(const req of touched){ try{ await prUpdate(req); }catch(e){ late.push('خرید ' + req.code); } }
        if(prDone.length){ const who = Array.from(new Set(prDone.map(p => p.x.req.requester).filter(Boolean))); await whNotify(who, 'رسید انبار ' + no, 'کالاهای درخواست خرید شما به انبار رسید:\n' + whLinesTxt(lines), no); }
        wh.draft = null; wh.saving = false; await whLoad(true); wh.tab = 'stock'; await whRender();
        const t1 = 'رسید ' + no + ' با ' + toFa(lines.length) + ' قلم ثبت شد و موجودی به‌روز شد.';
        if(late.length) showDialog('warn', 'رسید ثبت شد؛ وضعیت این‌ها عوض نشد', t1 + '\nوضعیت ' + late.join('، ') + ' را دستی اصلاح کنید و دوباره رسید نزنید.'); else showDialog('ok', 'رسید ثبت شد', t1);
        return;
      }
      if(kind === 'out'){
        const t2 = D.t === 'loan' ? 'loan' : 'out';
        if(!D.to) throw Object.assign(new Error('تحویل‌گیرنده را بنویسید.'), {raw: true});
        const lines = D.lines.filter(l => l.c && l.q > 0).map(l => ({c: l.c, q: l.q}));
        if(!lines.length) throw Object.assign(new Error('کالا را از فهرست انبار انتخاب کنید و مقدار بنویسید.'), {raw: true});
        const short = lines.filter(l => whStock(l.c) < l.q);
        if(short.length){ wh.saving = false; whRender();
          if(!(await askConfirm('موجودی کافی نیست', short.map(l => (whItem(l.c) || {}).n + ': موجودی ' + whFmt(whStock(l.c)) + '، حواله ' + whFmt(l.q)).join('\n') + '\nبا این حال ثبت شود؟ موجودی منفی می‌شود.', 'ثبت شود'))) return;
          wh.saving = true; whRender(); }
        const no = whNextNo(WH_PFX[t2], wh.moves);
        const o = whPack({no, t: t2, date: D.date, lines, to: D.to, use: (D.use.fl || D.use.act) ? D.use : null, note: D.note, due: t2 === 'loan' ? D.due : '', req: D.req || '', proj: whProj(),
          recv: D.recvnow ? {by: D.to, d: todayShamsi(), at: 'حضوری'} : null}, WH_MOVE_KEYS);
        await whPost(WH_MOVE_KIND, no, o);
        if(D.req){ const r = wh.reqs.find(x => x.no === D.req); if(r){ r.st = 'تحویل شد'; r.iss = no; try{ await whPatch(r.id, whPack(r, WH_REQ_KEYS)); }catch(e){} await whNotify([r.by, r.for], 'درخواست ' + r.no + ' تحویل شد', 'حوالهٔ ' + no + ' برای درخواست شما صادر شد:\n' + whLinesTxt(lines), no); } }
        else if(!D.recvnow) await whNotify([D.to], (t2 === 'loan' ? 'امانت ' : 'حوالهٔ ') + no, 'کالا به نام شما از انبار خارج شد؛ در بخش انبار «تأیید دریافت» را بزنید:\n' + whLinesTxt(lines), no);
        wh.draft = null; wh.saving = false; await whLoad(true); wh.tab = 'moves'; wh.f = 'all'; await whRender();
        showDialog('ok', t2 === 'loan' ? 'امانت ثبت شد' : 'حواله ثبت شد', no + ' برای ' + D.to + ' ثبت شد.');
        return;
      }
      if(kind === 'ask'){
        const lines = D.lines.filter(l => (l.c || l.d) && l.q > 0).map(l => l.c ? {c: l.c, q: l.q} : {d: l.d, q: l.q, u: l.u || ''});
        if(!lines.length) throw Object.assign(new Error('کالا و مقدار را بنویسید.'), {raw: true});
        const no = whNextNo('RQ', wh.reqs);
        const auto = whCanAppr();
        const o = whPack({no, date: D.date, for: D.for || me, lines, use: (D.use.fl || D.use.act) ? D.use : null, note: D.note, st: auto ? 'تأیید شد' : 'در انتظار تأیید', appr: auto ? {by: me, d: todayShamsi()} : null, proj: whProj()}, WH_REQ_KEYS);
        await whPost(WH_REQ_KIND, no, o);
        await whNotify(auto ? whWho('wh.manage') : whWho('wh.approve').concat(whWho('wh.manage')), 'درخواست کالا ' + no, (D.for || me) + ' کالا خواسته است:\n' + whLinesTxt(lines), no);
        wh.draft = null; wh.saving = false; await whLoad(true); wh.tab = 'mine'; await whRender();
        showDialog('ok', 'درخواست ثبت شد', 'درخواست ' + no + (auto ? ' تأییدشده' : '') + ' برای انبار فرستاده شد.');
      }
    }catch(err){ wh.saving = false; whRender(); showDialog(err && err.raw ? 'warn' : 'err', 'ثبت نشد', err && err.raw ? err.message : friendlyErr(err)); }
  }
  document.addEventListener('click', async e => {
    const host = document.getElementById('whArea'); if(!host || !host.contains(e.target)) return;
    const t = e.target;
    if(t.closest('[data-whgoin]')){ wh.draft = null; wh.tab = 'in'; whRender(); return; }
    const tb = t.closest('[data-whtab]'); if(tb){ whReadDraft(); wh.tab = tb.dataset.whtab; wh.q = ''; wh.f = 'all'; wh.open = ''; if(wh.draft && wh.draft.kind === 'item') wh.draft = null; whRender(); return; }
    const g = t.closest('[data-whg]'); if(g){ wh.g = g.dataset.whg; wh.f = 'all'; whRender(); return; }
    const f = t.closest('[data-whf]'); if(f && f.tagName === 'BUTTON'){ wh.f = wh.f === 'low' ? 'all' : 'low'; wh.g = ''; whRender(); return; }
    const f2 = t.closest('[data-whf2]'); if(f2){ wh.f = f2.dataset.whf2; whRender(); return; }
    const src = t.closest('[data-whsrc]'); if(src){ whReadDraft(); wh.draft.src = src.dataset.whsrc; whRender(); return; }
    const ty = t.closest('[data-wht]'); if(ty){ whReadDraft(); wh.draft.t = ty.dataset.wht; whRender(); return; }
    if(t.closest('[data-whladd]')){ whReadDraft(); wh.draft.lines.push({}); whRender(); return; }
    const lr = t.closest('[data-whlrm]'); if(lr){ whReadDraft(); wh.draft.lines.splice(+lr.dataset.whlrm, 1); if(!wh.draft.lines.length) wh.draft.lines.push({}); whRender(); return; }
    if(t.closest('[data-whcancel]')){ wh.draft = null; whRender(); return; }
    const sv = t.closest('[data-whsave]'); if(sv){ whSave(sv.dataset.whsave); return; }
    if(t.closest('[data-whnewitem]')){ wh.draft = {kind: 'item', u: 'عدد'}; whRender(); return; }
    const ed = t.closest('[data-whedit]'); if(ed){ const i = whItem(ed.dataset.whedit); if(i){ wh.draft = Object.assign({kind: 'item', edit: i.id}, i); whRender(); } return; }
    if(t.closest('[data-whitemoff]')){ whReadDraft(); wh.draft.off = !wh.draft.off; }
    if(t.closest('[data-whsaveitem]') || t.closest('[data-whitemoff]')){
      whReadDraft(); const D = wh.draft;
      if(!D.n){ needField(document.querySelector('#whArea [data-whi="n"]'), 'نام کالا را بنویسید'); return; }
      try{
        await whLoad(true);
        if(D.edit){ const i = wh.items.find(x => x.id === D.edit); const o = {c: i.c, n: D.n, u: D.u || 'عدد', g: D.g || 'سایر', min: D.min || 0, loc: D.loc || '', off: !!D.off}; await whPatch(i.id, o); Object.assign(i, o); }
        else { const c = (toEn(D.c || '').toUpperCase().trim()) || whNextNo('IT', wh.items.map(i => ({no: i.c})));
          if(whItem(c)){ showDialog('warn', 'کد تکراری', 'کد «' + c + '» برای کالای دیگری ثبت شده.'); return; }
          if(whItemByName(D.n)){ showDialog('warn', 'کالای تکراری', '«' + D.n + '» در فهرست هست.'); return; }
          const o = {c, n: D.n, u: D.u || 'عدد', g: D.g || 'سایر', min: D.min || 0, loc: D.loc || ''}; const id = await whPost(WH_ITEM_KIND, c, o); wh.items.push(Object.assign({id}, o)); }
        wh.draft = null; whRender(); try{ shrToast('کالا ذخیره شد'); }catch(err){}
      }catch(err){ showDialog('err', 'ذخیره نشد', friendlyErr(err)); }
      return;
    }
    const cnt = t.closest('[data-whcount]');
    if(cnt){ const i = whItem(cnt.dataset.whcount); if(!i) return; const s = whStock(i.c);
      const v = await askText('انبارگردانی «' + i.n + '»', {text: 'موجودی در سامانه: ' + whFmt(s) + ' ' + i.u, label: 'موجودی شمرده‌شده (' + i.u + ')', kind: 'num', need: 1, needT: 'مقداری که شمرده‌اید را بنویسید.'}); if(v == null) return;
      const real = moneyNum(v), diff = Math.round((real - s) * 1000) / 1000; if(!diff){ shrToast('موجودی درست است'); return; }
      try{ await whLoad(true); const no = whNextNo('AD', wh.moves); await whPost(WH_MOVE_KIND, no, whPack({no, t: 'adj', date: todayShamsi(), lines: [{c: i.c, q: diff}], note: 'انبارگردانی: شمارش ' + whFmt(real) + '، سامانه ' + whFmt(s), proj: whProj()}, WH_MOVE_KEYS));
        await whLoad(true); whRender(); showDialog('ok', 'اصلاح شد', 'سند ' + no + ': ' + (diff > 0 ? 'اضافه ' : 'کسری ') + whFmt(Math.abs(diff)) + ' ' + i.u + ' ثبت شد.'); }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); }
      return; }
    const tr = t.closest('tr[data-whitem]'); if(tr && !t.closest('button')){ wh.open = wh.open === tr.dataset.whitem ? '' : tr.dataset.whitem; whRender(); return; }
    if(t.closest('[data-whbuy]')){
      const low = wh.items.filter(i => !i.off && i.min > 0 && whStock(i.c) <= i.min);
      try{ await prcLoad(); whBuy('پیشنهاد خودکار انبار: کالاهای زیر حد سفارش', low.map(i => ({d: i.n, q: toFa(Math.max(i.min * 2 - whStock(i.c), i.min)), u: i.u, cc: 'انبار', n: 'موجودی ' + whFmt(whStock(i.c)) + '، حد ' + whFmt(i.min)}))); }catch(err){}
      return;
    }
    const bq = t.closest('[data-whreqbuy]'); if(bq){ const r = wh.reqs.find(x => x.id === bq.dataset.whreqbuy); if(r){ await prcLoad(); whBuy('کمبود انبار برای درخواست ' + r.no, whShort(r)); } return; }
    const ap = t.closest('[data-whappr], [data-whrej]');
    if(ap){ const rej = ap.hasAttribute('data-whrej'); const r = wh.reqs.find(x => x.id === (rej ? ap.dataset.whrej : ap.dataset.whappr)); if(!r) return;
      let why = ''; if(rej){ why = await askText('رد درخواست کالا', {sub: r.no, label: 'دلیل', why: ['موجودی نداریم', 'مقدار زیاد است', 'کالای جایگزین داریم'], ok: 'رد', bad: 1}); if(why == null) return; }
      r.st = rej ? 'رد شد' : 'تأیید شد'; r.appr = {by: activeUserName(), d: todayShamsi()}; if(why) r.rej = why;
      try{ await whPatch(r.id, whPack(r, WH_REQ_KEYS)); await whNotify(rej ? [r.by] : [r.by].concat(whWho('wh.manage')), 'درخواست ' + r.no + (rej ? ' رد شد' : ' تأیید شد'), rej ? ('درخواست کالای شما رد شد' + (why ? ': ' + why : '.')) : 'درخواست کالا تأیید شد و آمادهٔ صدور حواله است:\n' + whLinesTxt(r.lines), r.no); whRender(); }
      catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); }
      return; }
    const is = t.closest('[data-whissue]');
    if(is){ const r = wh.reqs.find(x => x.id === is.dataset.whissue); if(!r) return;
      if(r.st === 'در انتظار تأیید' && whCanAppr()){ r.st = 'تأیید شد'; r.appr = {by: activeUserName(), d: todayShamsi()}; try{ await whPatch(r.id, whPack(r, WH_REQ_KEYS)); }catch(err){} }
      wh.draft = {kind: 'out', t: 'out', date: todayShamsi(), to: r.for || r.by, use: Object.assign({}, r.use || {}), req: r.no, note: r.note || '', lines: r.lines.map(l => l.c ? {c: l.c, q: l.q} : {d: l.d, q: l.q})};
      wh.tab = 'out'; whRender(); try{ host.scrollIntoView({behavior: 'smooth', block: 'start'}); }catch(err){} return; }
    const rc = t.closest('[data-whrecv]');
    if(rc){ const m = wh.moves.find(x => x.id === rc.dataset.whrecv); if(!m) return;
      m.recv = {by: activeUserName(), d: todayShamsi()};
      try{ await whPatch(m.id, whPack(m, WH_MOVE_KEYS)); await whNotify([m.by], 'دریافت ' + m.no + ' تأیید شد', activeUserName() + ' دریافت کالا را تأیید کرد.', m.no); whRender(); try{ shrToast('دریافت تأیید شد'); }catch(err){} }
      catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); }
      return; }
    const rt = t.closest('[data-whret]');
    if(rt){ const m = wh.moves.find(x => x.id === rt.dataset.whret); const lo = m && whLoansOpen().find(x => x.m === m); if(!lo) return;
      if(!(await askConfirm('برگشت امانت', 'همهٔ اقلام باز امانت ' + m.no + ' از ' + (m.to || '') + ' به انبار برگشت؟\n' + whLinesTxt(lo.left), 'ثبت برگشت'))) return;
      try{ await whLoad(true); const no = whNextNo('RT', wh.moves); await whPost(WH_MOVE_KIND, no, whPack({no, t: 'ret', date: todayShamsi(), lines: lo.left, ref: m.no, from: m.to, proj: whProj()}, WH_MOVE_KEYS)); await whLoad(true); whRender(); showDialog('ok', 'برگشت ثبت شد', 'سند ' + no + ' ثبت شد.'); }
      catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); }
      return; }
  });
  document.addEventListener('change', e => {
    const c = e.target.closest && e.target.closest('#whArea [data-whpr]'); if(!c) return;
    const row = c.closest('.wh-pri'); if(row) row.classList.toggle('on', c.checked);
  });
  /* واحد کالا هنگام انتخاب از فهرست */
  document.addEventListener('change', e => {
    const li = e.target.closest && e.target.closest('#whArea .wh-li'); if(!li) return;
    const rw = li.closest('.wh-ln'), raw = li.value.trim(), m = raw.match(/—\s*([^—]+)$/), it = (m && whItem(m[1].trim())) || whItemByName(raw);
    const u = rw && rw.querySelector('.wh-lu'); if(u) u.innerHTML = it ? esc(it.u) + '<small>موجودی ' + whFmt(whStock(it.c)) + '</small>' : u.dataset.free ? whUnitIn((u.querySelector('.wh-lun') || {}).value) : '';
  });
  let whQT = 0;
  document.addEventListener('input', e => {
    if(!e.target.matches || !e.target.matches('#whArea [data-whq]')) return;
    clearTimeout(whQT); const v = e.target.value;
    whQT = setTimeout(() => { wh.q = v; whRender().then(() => { const i = document.querySelector('#whArea [data-whq]'); if(i){ i.focus(); try{ i.setSelectionRange(v.length, v.length); }catch(err){} } }); }, 220);
  });

  /* ---- پروندهٔ پیمانکار: مصالح تحویلی ---- */
  function whCtrSlot(name){ return '<div class="wh-ctr" data-whctr="' + esc(name) + '"></div>'; }
  function whCtrFill(){
    return fillSlots('whctr', whLoad, nm => {
      const same = v => ctrSame(v, nm);
      const M = wh.moves.filter(m => (m.t === 'out' || m.t === 'loan' || m.t === 'ret') && (same(m.to) || same(m.from)));
      if(!M.length) return '';
      const sum = new Map(); M.forEach(m => m.lines.forEach(l => { const s = m.t === 'ret' ? -1 : 1; sum.set(l.c, (sum.get(l.c) || 0) + s * moneyNum(l.q)); }));
      const loans = whLoansOpen().filter(x => same(x.m.to));
      return '<div class="pf-view"><div class="pf-vh"><b>مصالح تحویلی از انبار</b><small>' + toFa(M.length) + ' سند' + (loans.length ? ' · ' + toFa(loans.length) + ' امانت باز' : '') + '</small></div>'
        + Array.from(sum.entries()).filter(([, q]) => q).map(([c, q]) => { const it = whItem(c); return '<div class="pf-vr"><span class="pf-va"><b>' + esc(it ? it.n : c) + '</b><small dir="ltr">' + esc(c) + '</small></span><span class="pf-vc"></span><span class="pf-vq"><b>' + whFmt(q) + '</b> ' + esc((it && it.u) || '') + '</span></div>'; }).join('')
        + '</div>';
    });
  }
  window.whCtrFill = whCtrFill;

  /* ---- گزارش انبار ---- */
  async function whReportHtml(){
    await whLoad(true);
    const items = wh.items.filter(i => !i.off);
    if(!items.length && !wh.moves.length) return '<div class="pc"><div class="empty">هنوز کالا یا گردشی در انبار ثبت نشده.</div></div>';
    const low = items.filter(i => i.min > 0 && whStock(i.c) <= i.min);
    const loans = whLoansOpen();
    const mon = toEn(todayShamsi()).slice(0, 7);
    const outs = wh.moves.filter(m => m.t === 'out' || m.t === 'loan');
    const byWho = new Map(), byFl = new Map();
    outs.forEach(m => { const w = m.to || '—', f = (m.use && m.use.fl) || 'بدون محل'; byWho.set(w, (byWho.get(w) || 0) + 1); byFl.set(f, (byFl.get(f) || 0) + 1); });
    const monthOut = outs.filter(m => toEn(m.date || '').slice(0, 7) === mon).length, monthIn = wh.moves.filter(m => m.t === 'in' && toEn(m.date || '').slice(0, 7) === mon).length;
    const kpi = pcKpi;
    const rows = (M) => Array.from(M.entries()).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, v]) => ({k, v, n: 0}));
    return '<div class="pc"><div class="pc-head"><div><b>گزارش انبار</b><small>' + toFa(items.length) + ' کالا · ' + toFa(wh.moves.length) + ' سند گردش</small></div><button type="button" class="mini" data-whcsv="1">' + GT_I.dn + 'خروجی اکسل</button></div>'
      + '<div class="pc-kpis">' + kpi('زیر حد سفارش', toFa(low.length), low.length ? 'نیاز به خرید' : 'همه کافی', low.length ? 'bad' : 'ok') + kpi('امانت باز', toFa(loans.length), toFa(loans.filter(x => x.m.due && daysSince(x.m.due) > 0).length) + ' دیرکرد', loans.length ? 'warn' : 'ok')
      + kpi('حواله این ماه', toFa(monthOut), '') + kpi('رسید این ماه', toFa(monthIn), '') + kpi('درخواست باز', toFa(wh.reqs.filter(r => r.st === 'در انتظار تأیید' || r.st === 'تأیید شد').length), '') + kpi('موجودی منفی', toFa(items.filter(i => whStock(i.c) < 0).length), items.some(i => whStock(i.c) < 0) ? 'نیاز به انبارگردانی' : '', items.some(i => whStock(i.c) < 0) ? 'bad' : 'ok') + '</div>'
      + (low.length ? '<section class="pc-sec"><h4>کالاهای زیر حد سفارش <span class="pc-n">' + toFa(low.length) + '</span></h4><div class="pc-tw"><table class="pc-t"><thead><tr><th>کالا</th><th>موجودی</th><th>حد سفارش</th></tr></thead><tbody>'
          + low.map(i => '<tr><td><b>' + esc(i.n) + '</b><small dir="ltr">' + esc(i.c) + '</small></td><td class="bad">' + whFmt(whStock(i.c)) + ' ' + esc(i.u) + '</td><td>' + whFmt(i.min) + '</td></tr>').join('') + '</tbody></table></div></section>' : '')
      + '<section class="pc-sec pc-two"><div><h4>خروجی به تفکیک تحویل‌گیرنده</h4>' + pcBars(rows(byWho), 'سند', 'حواله‌ای نیست.') + '</div><div><h4>خروجی به تفکیک محل مصرف</h4>' + pcBars(rows(byFl), 'سند', 'حواله‌ای نیست.') + '</div></section>'
      + (loans.length ? '<section class="pc-sec"><h4>امانت‌های باز <span class="pc-n">' + toFa(loans.length) + '</span></h4><div class="wh-mvs">' + loans.map(x => whMoveRow(x.m)).join('') + '</div></section>' : '')
      + '<section class="pc-sec"><h4>موجودی همهٔ کالاها</h4><div class="pc-tw"><table class="pc-t"><thead><tr><th>کالا</th><th>گروه</th><th>موجودی</th></tr></thead><tbody>'
      + items.slice().sort((a, b) => String(a.g).localeCompare(String(b.g), 'fa')).map(i => { const s = whStock(i.c); return '<tr><td><b>' + esc(i.n) + '</b><small dir="ltr">' + esc(i.c) + '</small></td><td><small>' + esc(i.g) + '</small></td><td class="' + (s <= 0 ? 'bad' : i.min && s <= i.min ? 'warn' : '') + '">' + whFmt(s) + ' ' + esc(i.u) + '</td></tr>'; }).join('') + '</tbody></table></div></section>'
      + '</div>';
  }
  document.addEventListener('click', e => {
    if(!(e.target.closest && e.target.closest('[data-whcsv]'))) return;
    const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const A = [['کد','کالا','گروه','واحد','موجودی','حد سفارش','محل'].map(q).join(',')].concat(wh.items.map(i => [i.c, i.n, i.g, i.u, whStock(i.c), i.min || '', i.loc].map(q).join(',')));
    const B = [['شماره سند','نوع','تاریخ','کالا','کد','مقدار','واحد','تحویل‌گیرنده / تأمین‌کننده','محل مصرف','ثبت‌کننده','تأیید دریافت'].map(q).join(',')]
      .concat(wh.moves.flatMap(m => m.lines.map(l => { const it = whItem(l.c) || {}; return [m.no, (WH_T[m.t] || {}).t, toEn(m.date || ''), it.n || '', l.c, l.q, it.u || '', m.t === 'in' ? m.from : m.to, (m.use || {}).fl || '', m.by, m.recv ? m.recv.by : ''].map(q).join(','); })));
    gtDownload('انبار-' + toEn(todayShamsi()).replace(/\//g, '-') + '.csv', '﻿' + A.join('\r\n') + '\r\n\r\n' + B.join('\r\n'), 'text/csv;charset=utf-8');
  });
