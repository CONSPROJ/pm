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
  /* خانه‌های یک قلم در فرم: کالا، مقدار، واحد، مرکز هزینه، توضیح */
  const prLineCells = it => ['<input type="text" class="pr-d" placeholder="مثلاً میلگرد A3 سایز ۱۲" value="' + esc(it.d || '') + '">',
    '<input type="text" class="pr-q" inputmode="decimal" placeholder="۰" value="' + esc(toFa(it.q || '')) + '">',
    '<input type="text" class="pr-u" data-list="prUnitList" autocomplete="off" placeholder="عدد" value="' + esc(it.u || '') + '">',
    '<input type="text" class="pr-cc" data-list="prCcList" autocomplete="off" placeholder="—" value="' + esc(it.cc || '') + '">',
    '<input type="text" class="pr-n" placeholder="برند، مشخصات…" value="' + esc(it.n || '') + '">'];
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
    return frmHtml({key: 'prc', of: D, cls: 'pg' + (ed ? ' ed' : ''), title: ed ? 'ویرایش درخواست خرید' : 'درخواست خرید', no: D.code || prNextCode(), steps: [
      {t: 'اقلام', h: frmLines({cls: 'k-prc', H: ['کالا یا خدمت', 'مقدار', 'واحد', 'مرکز هزینه', 'توضیح'], R: D.items.map(prLineCells), rw: 'data-pri', rm: 'data-prrm', add: 'data-pradd', rq: 'pr-d'})},
      {t: 'درخواست‌کننده', h: '<div class="frm-g">'
        + frmF('درخواست‌کننده', '<input type="text" class="pr-req" data-list="prReqList" autocomplete="off" placeholder="کارکنان یا پیمانکار" value="' + esc(D.requester) + '">')
        + frmF('واحد', '<input type="text" class="pr-unit" data-list="prUnitReqList" autocomplete="off" value="' + esc(D.unit) + '" placeholder="اجرا، تأسیسات، دفتر فنی…">')
        + frmF('تاریخ', '<input type="text" class="pr-date date-in rq" inputmode="numeric" value="' + esc(toFa(D.date)) + '">', {rq: 1})
        + frmF('کد درخواست', '<input type="text" class="pr-code" dir="ltr" autocomplete="off" value="' + esc(D.code || '') + '" placeholder="' + esc(prNextCode()) + '">', {s: 'خالی بماند، خودکار است'}) + '</div>'},
      {t: 'توضیح و پیوست', h: '<div class="frm-g">' + frmF('توضیح درخواست', '<textarea class="pr-note" rows="2" placeholder="برای کدام فعالیت یا تا چه تاریخی لازم است">' + esc(D.note) + '</textarea>')
        + attachFieldHtml(D.files || '', 'prc') + '</div>'}],
      foot: '<button type="button" class="frm-cx" data-prclear="1">' + (ed ? 'انصراف' : 'پاک کردن') + '</button><button type="button" class="go" data-prsave="1"' + (prcState.busy ? ' disabled' : '') + '>' + (prcState.busy ? 'در حال ثبت…' : ed ? 'ذخیرهٔ تغییرات' : 'ثبت درخواست') + '</button>'});
  }
  function prReadDraft(){
    const host = document.getElementById('prcArea'); if(!host || !prcState.draft) return;
    const D = prcState.draft, v = c => String((host.querySelector('.' + c) || {}).value || '').trim();
    D.date = normDate(v('pr-date')) || D.date; D.unit = v('pr-unit'); D.requester = v('pr-req'); D.note = v('pr-note'); D.code = toEn(v('pr-code')).toUpperCase();
    const fl = host.querySelector('.frm .a-link'); if(fl) D.files = fl.value.trim();
    D.items = Array.from(host.querySelectorAll('.frl-r')).map(rw => ({d: rw.querySelector('.pr-d').value.trim(), q: rw.querySelector('.pr-q').value.trim(),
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
      ? '<div data-prfed="' + esc(key) + '">' + frmHtml({key: 'prl', of: it, cls: 'pg in', title: 'ویرایش گردش', steps: [{t: 'گردش', h: '<p class="frm-nt">مرحله و تاریخ هر مرحله؛ مرحلهٔ اشتباه را حذف کنید.</p>' + frmLines(prLogLines((it.log || []).map(prLogRow)))}],
          foot: '<button type="button" class="frm-cx" data-prfx="1">انصراف</button><button type="button" class="go" data-prfsave="1">ذخیره</button>'}) + '</div>'
      : '<button type="button" class="prf-eb" data-prfopen="' + esc(key) + '">ویرایش گردش و تاریخ‌ها</button>') : '';
    return msTrackHtml(msHeadHtml('گردش قلم', '', '', total), items, 'pr-ms') + ed;
  }
  /* ردیف‌های ویرایش گردش خرید؛ «مرحلهٔ دیگر» هم از همین می‌سازد */
  const prLogRow = x => ['<select class="prf-es">' + PR_ST.map(s1 => '<option' + (s1 === x.st ? ' selected' : '') + '>' + esc(s1) + '</option>').join('') + '</select>', '<input type="text" class="date-in prf-ed-d" inputmode="numeric" value="' + esc(toFa(x.d || '')) + '">'];
  const prLogLines = R => ({cls: 'k-prl', H: ['مرحله', 'تاریخ'], R, rw: 'data-j', rm: 'data-prfdel', add: 'data-prfadd', nm: 'مرحله', al: 'مرحلهٔ دیگر'});
  function prMatch(req, q){
    if(!q) return true;
    const t = (s0 => String(s0 || '').toLowerCase());
    const hay = [req.code, req.unit, req.requester, req.by, req.note].concat(req.items.flatMap(it => [it.d, it.cc, it.n, it.st])).map(t).join(' ');
    return toEn(q).toLowerCase().split(/\s+/).filter(Boolean).every(w => hay.indexOf(w) !== -1 || toEn(hay).indexOf(w) !== -1);
  }
  function prcTabs(){
    const A = prcState.list.flatMap(r => r.items.map(it => ({r, it}))), c = f => A.filter(f).length;
    secStrip('prcTabs', [['all', 'همه', A.length], ['open', 'باز', c(x => prIsOpen(x.it))], ['hot', 'بحرانی', c(x => prHot(x.r, x.it)), 'bad'], ['bought', 'خریداری‌شده', c(x => prBought(x.it))]], 'prf', prcState.f, ['prtab', 'درخواست تازه', prcState.tab === 'new']);
  }
  function prListHtml(){
    const q = prcState.q, f = prcState.f;
    const fItem = (r, it) => f === 'all' ? true : f === 'open' ? prIsOpen(it) : f === 'hot' ? prHot(r, it) : f === 'bought' ? prBought(it) : true;
    /* بازها اول، بعد قدیمی‌ترین تاریخ */
    const openN = r => r.items.filter(prIsOpen).length, R0 = prcState.list.filter(r => prMatch(r, q) && r.items.some(it => fItem(r, it))).sort((a, b) => (openN(b) > 0) - (openN(a) > 0) || String(dayKey(a.date)).localeCompare(String(dayKey(b.date))));
    const X = fltMore('prc', prcState.x || (prcState.x = {}), R0, [['st', 'مرحله', r => r.items.map(it => it.st)], ['unit', 'واحد', r => r.unit], ['req', 'درخواست‌کننده', r => r.requester], ['cc', 'مرکز هزینه', r => r.items.map(it => it.cc)], ['d', 'تاریخ', r => r.date, null, 't']], () => prcRender(),
      {u: 'درخواست', nogrp: ['st', 'cc'], sort: [['w', 'فوریت', null, 'desc', 'w'], ['d', 'تاریخ درخواست', r => normDate(r.date)], ['no', 'شماره', r => toEn(r.code || ''), 'desc', 'n'], ['n', 'شمار اقلام', r => r.items.length, 'desc', 'n']]}), reqs = X.rows;
    const canEd = can('write.prc');
    /* ۸۶۱: شاخص‌های خرید (چیزی که فیلترها نمی‌گویند: چند برگه باز است و قدیمی‌ترینش چند روز مانده) */
    const openReqs = prcState.list.filter(r => r.items.some(prIsOpen));
    const oldest = openReqs.reduce((m, r) => { let d = 0; try{ d = daysSince(r.date) || 0; }catch(e){} return Math.max(m, d); }, 0);
    return '<div class="prl wh-in">'
      + sumBar([[toFa(openReqs.length), 'درخواست باز', toFa(prcState.list.length) + ' در کل'], oldest && [toFa(oldest) + ' روز', 'از قدیمی‌ترین درخواست باز', '', oldest > 7 ? 'warn' : '']], {sw: 1})
      + '<div class="wh-bar"><label class="arc-q">' + RF_I.search + '<input type="search" id="prQ" placeholder="جست‌وجو: کد، شرح کالا، درخواست‌کننده، مرکز هزینه…" value="' + esc(q) + '" autocomplete="off"></label>' + X.html + '</div>'
      + (reqs.length ? X.wrap(reqs, R => R.map(r => {
          /* با جست‌وجو فقط اقلامی که خودشان می‌خورند، مگر کد یا سربرگ برگه خورده باشد */
          const head = prMatch({code: r.code, unit: r.unit, requester: r.requester, by: r.by, note: r.note, items: []}, q);
          const its = r.items.map((it, i) => ({it, i})).filter(x => fItem(r, x.it) && (!q || head || prMatch({items: [x.it]}, q)));
          const hotN = r.items.filter(it => prHot(r, it)).length;
          return '<div class="prc-card' + (hotN ? ' hot' : '') + (openN(r) ? '' : ' closed') + '">'
            + '<div class="prc-h"><span class="prc-code">' + esc(toFa(r.code)) + '</span><div class="prc-t"><b>' + esc(r.unit || 'درخواست خرید') + (r.requester ? ' · ' + esc(r.requester) : '') + (r.by && r.requester && nameKey(r.by) !== nameKey(r.requester) ? '<em class="prc-by" title="کسی که در سامانه ثبت کرد">ثبت: ' + esc(r.by) + '</em>' : '') + '</b>'
            +   '<small>' + esc(toFa(faDate(r.date) || r.date)) + ' · ' + toFa(r.items.length) + ' قلم · ' + toFa(openN(r)) + ' باز' + (hotN ? ' · <em>' + toFa(hotN) + ' بحرانی</em>' : '') + '</small></div>'
            +   (canEd ? '<button type="button" class="prc-ph" data-pred="' + esc(r.id) + '" title="ویرایش درخواست (کد، تاریخ، اقلام…)">' + icon('pencil-simple') + '</button><button type="button" class="prc-ph" data-prph="' + esc(r.id) + '" title="افزودن عکس یا پیوست">' + UP_I.cam + '</button>' : '') + '</div>'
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
        }).join('')) : (prcState.list.length ? secNone('prc') + '<b>درخواستی با این فیلتر نیست</b><small>فیلتر یا جست‌وجو را تغییر دهید.</small></div>'
          : secNone('prc') + '<b>هنوز درخواست خریدی ثبت نشده</b><small>از «درخواست خرید» بالای صفحه، کالا یا خدمات لازم را درخواست کنید.</small></div>'))
      + '</div>';
  }

