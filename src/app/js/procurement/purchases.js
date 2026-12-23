  /* ====== تدارکات: درخواست خرید کالا و خدمات ======
     هر برگهٔ درخواست یک ردیف در جدول nudges است (نوع «درخواست خرید»، عنوان
     = کد)، پس جدول یا دسترسی تازه‌ای در پایگاه‌داده لازم نیست. پیام، JSON
     برگه است: {date, unit, requester, items:[{d,q,u,cc,n,st,log,hotSent}], sig, note}.
     هر قلم گردش خودش را دارد و بازِ قدیمی‌تر از PR_HOT روز «بحرانی» می‌شود. */
  const PR_KIND = 'درخواست خرید', PRC_NOTE_KIND = 'تدارکات';
  const PR_ST = ['در انتظار تأیید','تأیید شد','در حال خرید','خریداری شد','تحویل انبار','لغو شد'];
  const PR_CLOSED = ['تحویل انبار','لغو شد'];
  const PR_HOT = () => pmRule('prHot', 7), PR_WARN = () => pmRule('prWarn', 4);
  const PR_UNITS = ['عدد','شاخه','کیلوگرم','تن','متر','مترمربع','مترمکعب','کیسه','بسته','دستگاه','لیتر','رول','سرویس'];
  const prcState = {tab: 'list', q: '', f: 'open', list: [], t: 0, open: new Set(), draft: null, busy: false};
  const prIsOpen = it => PR_CLOSED.indexOf(it.st) === -1;
  const prBought = it => it.st === 'خریداری شد' || it.st === 'تحویل انبار';
  function prEnd(it){ if(prIsOpen(it)) return todayShamsi(); const l = (it.log || []).slice().reverse().find(x => PR_CLOSED.indexOf(x.st) !== -1 && x.d); return l ? l.d : todayShamsi(); }
  function prAge(req, it){ const d = faDiff(req.date, prEnd(it)); return d != null && d >= 0 ? d : 0; }
  const prHot = (req, it) => prIsOpen(it) && prAge(req, it) > PR_HOT();
  const prTone = st => st === 'لغو شد' ? 'bad' : (st === 'تحویل انبار' || st === 'خریداری شد') ? 'ok' : st === 'در حال خرید' ? 'ext' : st === 'تأیید شد' ? 'warn' : 'info';
  function prRecipients(){
    let all = []; try{ all = listNames(); }catch(e){}
    return all.filter(n => {
      try{ return canUser(n, 'proc.notify'); }catch(e){ return false; }
    });
  }
  async function prNotify(code, title, msg){
    const me = activeUserName();
    for(const w of prRecipients()){
      try{ await nudgeTo(w, PRC_NOTE_KIND, title, msg, code, {raw: 1, from: me}); }catch(e){}
    }
  }
  async function prcLoad(force){
    if(!force && prcState.t && Date.now() - prcState.t < 30000) return prcState.list;
    try{
      const raw = await supaFetch('nudges?select=' + NUDGE_COLS + '&kind=eq.' + encodeURIComponent(PR_KIND) + '&order=created_at.desc&limit=3000') || [];
      prcState.list = raw.map(x => {
        const r = fromSupa('nudges', x);
        let o = {}; try{ o = JSON.parse(pick(r,N.msg) || '{}') || {}; }catch(e){}
        return {id: String(pick(r,N.id)), code: String(pick(r,N.title) || ''), by: pick(r,N.from) || '', at: pick(r,N.time) || '',
          date: o.date || pick(r,N.date) || '', unit: o.unit || '', requester: o.requester || '', note: o.note || '', sig: o.sig || {}, files: o.files || '',
          items: (Array.isArray(o.items) ? o.items : []).map(it => Object.assign({st: PR_ST[0], log: []}, it))};
      });
      prcState.t = Date.now();
    }catch(e){}
    return prcState.list;
  }
  const prPack = req => JSON.stringify({date: req.date, unit: req.unit, requester: req.requester, note: req.note, sig: req.sig, files: req.files || '', items: req.items});
  function prNextCode(){
    let mx = 0;
    prcState.list.forEach(r => { const n = parseInt(toEn(String(r.code)).replace(/\D/g, ''), 10); if(!isNaN(n) && n > mx) mx = n; });
    return 'PR-' + String(mx + 1).padStart(4, '0');
  }
  async function prSaveReq(req){
    await prcLoad(true);
    const want = String(req.code || '').trim();
    if(want && prcState.list.some(r => String(r.code).toUpperCase() === want.toUpperCase())){ const er = new Error('کد «' + want + '» قبلاً ثبت شده است؛ کد دیگری بنویسید.'); er.raw = true; throw er; }
    req.code = want || prNextCode();
    await supaFetch('nudges', {method:'POST', body:[{date_fa: req.date, from_name: activeUserName(), to_name: req.requester || activeUserName(),
      kind: PR_KIND, item_id: req.code, title: req.code, message: prPack(req), seen: true}]});
    await prNotify(req.code, 'درخواست خرید ' + req.code,
      'درخواست خرید تازه ' + req.code + ' — ' + req.items.length + ' قلم' + (req.unit ? ' از ' + req.unit : '') + (req.requester ? '، درخواست‌کننده: ' + req.requester : '')
      + '\n' + req.items.slice(0, 4).map(it => '• ' + it.d + (it.q ? ' (' + it.q + ' ' + (it.u || '') + ')' : '')).join('\n'));
    try{ invalidateNudges(); }catch(e){}
    await prcLoad(true);
    return req.code;
  }
  async function prUpdate(req, codeChanged){
    const body = {message: prPack(req)};
    if(codeChanged){ body.title = req.code; body.item_id = req.code; }
    await supaFetch('nudges?id=eq.' + encodeURIComponent(req.id), {method:'PATCH', body});
    prcState.t = Date.now();
  }
  /* اقلامی که تازه بحرانی شده‌اند یک بار اعلان می‌گیرند */
  async function prHotCheck(){
    if(!can('write.prc')) return;
    for(const req of prcState.list){
      const fresh = req.items.filter(it => prHot(req, it) && !it.hotSent);
      if(!fresh.length) continue;
      fresh.forEach(it => { it.hotSent = todayShamsi(); });
      try{
        await prUpdate(req);
        await prNotify(req.code, 'تدارکات بحرانی — ' + req.code,
          fresh.length + ' قلم از درخواست ' + req.code + ' بیش از ' + PR_HOT() + ' روز است خریده نشده:\n' + fresh.map(it => '• ' + it.d + ' — ' + it.st).join('\n'));
      }catch(e){}
    }
  }

  /* ---- رابط ---- */
  function prItemRowHtml(it, i){
    return '<div class="prf-it" data-pri="' + i + '">'
      + '<span class="prf-n">' + toFa(i + 1) + '</span>'
      + '<div class="prf-fl">'
      +   '<input type="text" class="pr-d" aria-required="true" placeholder="چه چیزی لازم است؟ * مثلاً میلگرد A3 سایز ۱۲" value="' + esc(it.d || '') + '">'
      +   '<div class="prf-sub">'
      +     '<label><u>مقدار</u><input type="text" class="pr-q" inputmode="decimal" placeholder="۰" value="' + esc(it.q || '') + '"></label>'
      +     '<label><u>واحد</u><input type="text" class="pr-u" data-list="prUnitList" autocomplete="off" placeholder="عدد" value="' + esc(it.u || '') + '"></label>'
      +     '<label><u>مرکز هزینه</u><input type="text" class="pr-cc" data-list="prCcList" autocomplete="off" placeholder="—" value="' + esc(it.cc || '') + '"></label>'
      +     '<label class="w"><u>توضیح</u><input type="text" class="pr-n" placeholder="برند، مشخصات، فوریت…" value="' + esc(it.n || '') + '"></label>'
      +   '</div>'
      + '</div>'
      + '<button type="button" class="prf-x" data-prrm="' + i + '" aria-label="حذف قلم" title="حذف قلم"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>';
  }
  function prListsEnsure(){
    const mk = dlFill;
    mk('prUnitList', PR_UNITS.concat(prcState.list.flatMap(r => r.items.map(it => it.u))));
    mk('prCcList', prcState.list.flatMap(r => r.items.map(it => it.cc)).concat(['ساختمان اصلی','محوطه','کارگاه','تأسیسات']));
    /* درخواست‌کننده: کارکنان پروژه یا پیمانکاران */
    const opts = id => { const dl = document.getElementById(id); return dl ? Array.from(dl.options).map(o => o.value) : []; };
    mk('prReqList', opts('engineerList').concat(opts('contractorList'), prcState.list.map(r => r.requester)));
    mk('prUnitReqList', prcState.list.map(r => r.unit).concat(['دفتر فنی','اجرا','تأسیسات مکانیکی','تأسیسات الکتریکی','انبار','ایمنی']));
  }
  function prNewHtml(){
    const D = prcState.draft || (prcState.draft = {date: todayShamsi(), unit: '', requester: activeUserName(), note: '', sig: {}, items: [{}]});
    const ed = !!D.editId;
    return '<div class="prf">'
      + (ed ? '<div class="prf-edh"><b>ویرایش درخواست ' + esc(toFa(D.code || '')) + '</b><button type="button" class="mini" data-prclear="1">انصراف از ویرایش</button></div>' : '')
      + '<div class="prf-g">'
      +   '<label class="te-f"><u>درخواست‌کننده</u><input type="text" class="pr-req" data-list="prReqList" autocomplete="off" placeholder="کارکنان یا پیمانکار" value="' + esc(D.requester) + '"></label>'
      +   '<label class="te-f"><u>واحد</u><input type="text" class="pr-unit" data-list="prUnitReqList" autocomplete="off" value="' + esc(D.unit) + '" placeholder="اجرا، تأسیسات، دفتر فنی…"></label>'
      + '</div>'
      /* تاریخ (امروز) و کد (خودکار) معمولاً دست نمی‌خورند؛ زیر «تاریخ و کد» جمع‌اند */
      + '<details class="prf-more"' + (ed || D.code || (D.date && D.date !== todayShamsi()) ? ' open' : '') + '><summary>تاریخ و کد <em>' + esc(toFa(D.date === todayShamsi() ? 'امروز' : D.date)) + ' · ' + esc(D.code ? toFa(D.code) : 'کد خودکار ' + toFa(prNextCode())) + '</em></summary><div class="prf-g">'
      +   '<label class="te-f"><u>تاریخ</u><input type="text" class="pr-date date-in" inputmode="numeric" value="' + esc(toFa(D.date)) + '"></label>'
      +   '<label class="te-f"><u>کد درخواست</u><input type="text" class="pr-code" dir="ltr" autocomplete="off" value="' + esc(D.code || '') + '" placeholder="' + esc(prNextCode()) + '"></label>'
      + '</div></details>'
      + '<div class="prf-items"><div class="prf-ih"><b>اقلام</b></div>'
      +   D.items.map(prItemRowHtml).join('')
      +   '<button type="button" class="prf-add" data-pradd="1"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>قلم دیگر</button>'
      + '</div>'
      + '<label class="te-f"><u>توضیح درخواست</u><textarea class="pr-note" rows="2" placeholder="اختیاری — مثلاً برای کدام فعالیت یا تا چه تاریخی لازم است">' + esc(D.note) + '</textarea></label>'
      + '<div class="te-f prf-ph"><u>عکس و پیوست <em>اختیاری — عکس کالا، نمونه یا پیش‌فاکتور</em></u>' + attachFieldHtml(D.files || '', 'prc') + '</div>'
      + '<div class="prf-foot"><button type="button" class="mini" data-prclear="1">پاک کردن</button>'
      +   '<button type="button" class="send rf-go" data-prsave="1"' + (prcState.busy ? ' disabled' : '') + '>' + (prcState.busy ? 'در حال ثبت…' : (ed ? 'ذخیرهٔ تغییرات' : 'ثبت درخواست خرید')) + '</button></div>'
      + '</div>';
  }
  function prReadDraft(){
    const host = document.getElementById('prcArea'); if(!host || !prcState.draft) return;
    const D = prcState.draft, v = c => String((host.querySelector('.' + c) || {}).value || '').trim();
    D.date = normDate(v('pr-date')) || D.date; D.unit = v('pr-unit'); D.requester = v('pr-req'); D.note = v('pr-note'); D.code = toEn(v('pr-code')).toUpperCase();
    const fl = host.querySelector('.prf-ph .a-link'); if(fl) D.files = fl.value.trim();
    host.querySelectorAll('.pr-sig').forEach(x => { D.sig[x.dataset.sig] = x.value.trim(); });
    D.items = Array.from(host.querySelectorAll('.prf-it')).map(rw => ({d: rw.querySelector('.pr-d').value.trim(), q: rw.querySelector('.pr-q').value.trim(),
      u: rw.querySelector('.pr-u').value.trim(), cc: rw.querySelector('.pr-cc').value.trim(), n: rw.querySelector('.pr-n').value.trim()}));
  }
  /* گردش هر قلم، با همان خط زمانی کارت‌های دفتر فنی */
  const PR_K = {'درخواست':'n', 'در انتظار تأیید':'td', 'تأیید شد':'i', 'در حال خرید':'p', 'خریداری شد':'c', 'تحویل انبار':'ok', 'لغو شد':'bad'};
  const PR_LIM = {'درخواست':[2,4], 'در انتظار تأیید':[2,4], 'تأیید شد':[2,4], 'در حال خرید':[4,7], 'خریداری شد':[2,4]};
  function prFlowHtml(req, it){
    const L = [{st:'درخواست', d: req.date, by: req.requester || req.by}].concat((it.log || []).filter(x => x && x.st));
    const open = prIsOpen(it);
    const today = todayShamsi();
    const pts = L.map((x, i) => ({k: PR_K[x.st] || 'i', t: x.st, d: x.d || '', st: x.st, rej: x.st === 'لغو شد',
      ava: i === 0 ? (x.by || '') : '', sub: i && x.by ? esc(x.by) : '', last: !open && i === L.length - 1}));
    if(open) pts.push({k: PR_K[L[L.length - 1].st] || 'i', t:'امروز', d:'', isToday:true, now:true, txt: it.st, st: it.st});
    if(open) pts.push({k:'ok', t:'تحویل انبار', d:'', ghost:true, ahead:true});
    const items = [];
    pts.forEach((x, i) => {
      if(i){
        const prev = pts[i - 1];
        const a = prev.d || (prev.isToday ? today : ''), b = x.d || (x.isToday ? today : '');
        const g = (a && b && !x.ghost) ? faDiff(a, b) : null;
        const ln = {ln:true, a: prev.k, b: x.k, ahead: !!x.ahead, live: !!x.isToday, from: a, to: b};
        ln.w = (g != null && g >= 0) ? g : 1.2;
        if(g != null && g >= 0){
          ln.em = toFa(g) + ' روز' + (x.isToday ? ' تاکنون' : '');
          const lim = PR_LIM[prev.st];
          if(lim) ln.tone = g > lim[1] ? 'bad' : (g > lim[0] ? 'warn' : '');
        }
        items.push(ln);
      }
      items.push(x);
    });
    const age = prAge(req, it);
    const total = open ? '<b>' + toFa(age) + '</b> روز از درخواست تا امروز' : 'بسته شد در <b>' + toFa(age) + '</b> روز';
    const key = req.id + ':' + req.items.indexOf(it);
    const ed = can('write.prc') ? (prcState.fed === key
      ? '<div class="prf-ed" data-prfed="' + esc(key) + '"><div class="prfe-h">ویرایش گردش <small>مرحله، تاریخ هر مرحله؛ مرحلهٔ اشتباه را حذف کنید</small></div>'
        + (it.log || []).map((x, j) => '<div class="prf-er" data-j="' + j + '"><select class="prf-es">' + PR_ST.map(s1 => '<option' + (s1 === x.st ? ' selected' : '') + '>' + esc(s1) + '</option>').join('') + '</select>'
          + '<input type="text" class="date-in prf-ed-d" inputmode="numeric" value="' + esc(toFa(x.d || '')) + '"><button type="button" class="prf-ex" data-prfdel="' + j + '" title="حذف این مرحله"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div>').join('')
        + '<div class="prf-ea"><button type="button" class="mini" data-prfadd="1">+ مرحله</button><span></span><button type="button" class="mini" data-prfx="1">انصراف</button><button type="button" class="mini pri" data-prfsave="1">ذخیره</button></div></div>'
      : '<button type="button" class="prf-eb" data-prfopen="' + esc(key) + '">ویرایش گردش و تاریخ‌ها</button>') : '';
    return msTrackHtml(msHeadHtml('گردش قلم', '', '', total), items, 'pr-ms') + ed;
  }
  function prMatch(req, q){
    if(!q) return true;
    const t = (s0 => String(s0 || '').toLowerCase());
    const hay = [req.code, req.unit, req.requester, req.by, req.note].concat(req.items.flatMap(it => [it.d, it.cc, it.n, it.st])).map(t).join(' ');
    return toEn(q).toLowerCase().split(/\s+/).filter(Boolean).every(w => hay.indexOf(w) !== -1 || toEn(hay).indexOf(w) !== -1);
  }
  function prListHtml(){
    const q = prcState.q, f = prcState.f;
    let reqs = prcState.list.filter(r => prMatch(r, q));
    const fItem = (r, it) => f === 'all' ? true : f === 'open' ? prIsOpen(it) : f === 'hot' ? prHot(r, it) : f === 'bought' ? prBought(it) : true;
    reqs = reqs.filter(r => r.items.some(it => fItem(r, it)));
    /* بازها اول، بعد قدیمی‌ترین تاریخ */
    const openN = r => r.items.filter(prIsOpen).length;
    reqs.sort((a, b) => (openN(b) > 0) - (openN(a) > 0) || String(dayKey(a.date)).localeCompare(String(dayKey(b.date))));
    const allIt = prcState.list.flatMap(r => r.items.map(it => ({r, it})));
    const cnt = k => allIt.filter(x => k === 'open' ? prIsOpen(x.it) : k === 'hot' ? prHot(x.r, x.it) : k === 'bought' ? prBought(x.it) : true).length;
    const canEd = can('write.prc');
    /* ۸۶۱: شاخص‌های خرید (چیزی که فیلترها نمی‌گویند: چند برگه باز است و قدیمی‌ترینش چند روز مانده) */
    const openReqs = prcState.list.filter(r => r.items.some(prIsOpen));
    const oldest = openReqs.reduce((m, r) => { let d = 0; try{ d = daysSince(r.date) || 0; }catch(e){} return Math.max(m, d); }, 0);
    const hotN = cnt('hot');
    return '<div class="prl wh-in">'
      + '<div class="wh-kpis">' + wsKpi(toFa(openReqs.length), 'درخواست باز', toFa(prcState.list.length) + ' در کل')
        + wsKpi(toFa(cnt('open')), 'قلم باز', '', cnt('open') ? 'run' : '')
        + wsKpi(toFa(hotN), 'قلم بحرانی', '', hotN ? 'bad' : '')
        + wsKpi(oldest ? toFa(oldest) + ' روز' : '—', 'قدیمی‌ترین باز', '', oldest > 7 ? 'warn' : '') + '</div>'
      + '<div class="wh-bar"><label class="arc-q">' + RF_I.search + '<input type="search" id="prQ" placeholder="جست‌وجو: کد، شرح کالا، درخواست‌کننده، مرکز هزینه…" value="' + esc(q) + '" autocomplete="off"></label></div>'
      + '<div class="arc-chips">' + [['open','باز'],['hot','بحرانی'],['bought','خریداری‌شده'],['all','همه']].map(([k, l]) => '<button type="button" class="' + (f === k ? 'on' : '') + (k === 'hot' && hotN ? ' hot' : '') + (!cnt(k) && k !== 'all' ? ' is-zero' : '') + '" data-prf="' + k + '">' + l + ' <em>' + toFa(cnt(k)) + '</em></button>').join('') + '</div>'
      + (reqs.length ? reqs.map(r => {
          /* با جست‌وجو فقط اقلامی که خودشان می‌خورند، مگر کد یا سربرگ برگه خورده باشد */
          const head = prMatch({code: r.code, unit: r.unit, requester: r.requester, by: r.by, note: r.note, items: []}, q);
          const its = r.items.map((it, i) => ({it, i})).filter(x => fItem(r, x.it) && (!q || head || prMatch({items: [x.it]}, q)));
          const hotN = r.items.filter(it => prHot(r, it)).length;
          return '<div class="prc-card' + (hotN ? ' hot' : '') + (openN(r) ? '' : ' closed') + '">'
            + '<div class="prc-h"><span class="prc-code">' + esc(toFa(r.code)) + '</span><div class="prc-t"><b>' + esc(r.unit || 'درخواست خرید') + (r.requester ? ' · ' + esc(r.requester) : '') + (r.by && r.requester && nameKey(r.by) !== nameKey(r.requester) ? '<em class="prc-by" title="کسی که در سامانه ثبت کرد">ثبت: ' + esc(r.by) + '</em>' : '') + '</b>'
            +   '<small>' + esc(toFa(faDate(r.date) || r.date)) + ' · ' + toFa(r.items.length) + ' قلم · ' + toFa(openN(r)) + ' باز' + (hotN ? ' · <em>' + toFa(hotN) + ' بحرانی</em>' : '') + '</small></div>'
            +   (canEd ? '<button type="button" class="prc-ph" data-pred="' + esc(r.id) + '" title="ویرایش درخواست (کد، تاریخ، اقلام…)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4l10-10-4-4L4 16v4z"/></svg></button><button type="button" class="prc-ph" data-prph="' + esc(r.id) + '" title="افزودن عکس یا پیوست">' + UP_I.cam + '</button>' : '') + '</div>'
            + (r.note ? '<div class="prc-note">' + esc(r.note) + '</div>' : '')
            + (attachList(r.files).length ? '<div class="prc-files">' + filePillsHtml(r.files, {max: 6, cls: 'sm'}) + '</div>' : '')
            + its.map(({it, i}) => {
                const age = prAge(r, it), hot = prHot(r, it), warn = prIsOpen(it) && age > PR_WARN();
                const key = r.id + ':' + i, op = prcState.open.has(key);
                return '<div class="prc-it' + (hot ? ' hot' : '') + (prIsOpen(it) ? '' : ' done') + '">'
                  + '<div class="prc-ir"><span class="prc-in">' + toFa(i + 1) + '</span><div class="prc-id"><b>' + esc(it.d || '—') + '</b>'
                  +   '<small>' + (it.q ? esc(toFa(it.q)) + ' ' + esc(it.u || '') : '') + (it.rq && prIsOpen(it) ? ' · رسیده ' + esc(toFa(it.rq)) : '') + (it.cc ? ' · ' + esc(it.cc) : '') + (it.n ? ' · ' + esc(it.n) : '') + '</small></div>'
                  +   '<span class="prc-age t-' + (hot ? 'bad' : warn ? 'warn' : prIsOpen(it) ? 'info' : 'ok') + '">' + toFa(age) + ' روز' + (hot ? ' · بحرانی' : '') + '</span>'
                  +   '<button type="button" class="prc-st t-' + prTone(it.st) + '"' + (canEd ? ' data-prst="' + esc(key) + '"' : ' disabled') + '>' + esc(it.st) + (canEd ? ' ▾' : '') + '</button>'
                  +   '<button type="button" class="prc-fl" data-prfl="' + esc(key) + '" aria-expanded="' + op + '" title="گردش">⌁</button></div>'
                  + (op ? prFlowHtml(r, it) : '')
                  + '</div>';
              }).join('')
            + '</div>';
        }).join('') : (prcState.list.length ? '<div class="arc-none"><b>درخواستی با این فیلتر نیست</b><small>فیلتر یا جست‌وجو را تغییر دهید.</small></div>'
          : '<div class="arc-none"><b>هنوز درخواست خریدی ثبت نشده</b><small>از «درخواست خرید» بالای صفحه، کالا یا خدمات لازم را درخواست کنید.</small></div>'))
      + '</div>';
  }

