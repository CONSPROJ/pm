  /* ====== لیست فعالیت ====== */
  const T = {
    by:['ابلاغ‌کننده','created_by'],
    approved:['تأیید شده','approved'],
    title:['عنوان فعالیت','عنوان','فعالیت'],
    m1:['مسئول 1','مسئول ۱','مسئول1'],
    m2:['مسئول 2','مسئول ۲','مسئول2'],
    side:['طرف عملیات','طرف'],
    bkind:['نوع مانع'],
    pos:['موقعیت','محل'],
    floor:['طبقه'],
    cat:['رشته'],
    id:['شناسه','id'],
    done:['انجام شده'],
    todo:['انجام نشده'],
    doing:['در حال اجرا'],
    start:['تاریخ ابلاغ'],
    due:['موعد اتمام'],
    blockers:['موانع فعلی','موانع']
  };
  let lastTasks = null;

  function isOne(v){
    const t = toEn(String(v == null ? '' : v)).trim().toLowerCase();
    return t === '1' || t === 'true' || t === 'yes' || t === '✓' || t === 'بله';
  }
  const ST = {
    done:  {label:'انجام شده'},
    doing: {label:'در حال اجرا'},
    todo:  {label:'انجام نشده'},
    none:  {label:'بدون وضعیت'}
  };
  function taskStatus(r){
    if(isOne(pick(r,T.done)))  return Object.assign({cls:'done'},  ST.done);
    if(isOne(pick(r,T.doing))) return Object.assign({cls:'doing'}, ST.doing);
    if(isOne(pick(r,T.todo)))  return Object.assign({cls:'todo'},  ST.todo);
    return Object.assign({cls:'none'}, ST.none);
  }
  // دکمهٔ وضعیت؛ با کلیک، چهار گزینه باز می‌شود
  /* ====== نوع مانع ======
     سه دسته که مانع‌های واقعی کارگاه را پوشش می‌دهند. چندتایی است،
     چون یک فعالیت می‌تواند هم منتظر نقشه باشد هم منتظر متریال.
     مقدارها با | ذخیره می‌شوند، مثل ستون مسئولین بررسی. */
  const BLOCKERS = ['طراحی','متریال','قراردادی','پیمانکار'];
  const BLOCK_ICO = {
    'طراحی':   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5L9 6l5 9 2.5-4 3.5 8.5z"/><path d="M3 20.5h18"/></svg>',
    'متریال':  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5L12 4l8.5 4.5v7L12 20l-8.5-4.5z"/><path d="M3.5 8.5L12 13l8.5-4.5M12 13v7"/></svg>',
    'قراردادی':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l5 5v13a1 1 0 01-1 1H6a1 1 0 01-1-1V4a1 1 0 011-1z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
    'پیمانکار':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 14.5a7 7 0 0114 0"/><path d="M3.5 14.5h17v2h-17z"/><path d="M12 7.5V5M9 8.2V6.4M15 8.2V6.4"/><path d="M8 19.5h8"/></svg>'
  };

  /* ====== موانع فعالیت: قابل رفع، با تاریخچه ======
     هر مانع یک ردیف جداست (در همان جدول nudges، با نوع «مانع» و شناسهٔ
     فعالیت) — پس چند مانع هم‌زمان ممکن است و هیچ‌کدام روی دیگری نوشته
     نمی‌شود. «رفع شد» و «بازگشایی» هم هرکدام یک ردیف تازه است (نوع
     «مانع-رخداد» با شناسهٔ همان مانع)؛ یعنی تاریخچه کامل می‌ماند: چه
     کسی، کی ثبت کرد، کی و با چه توضیحی رفع شد.
     ستون «موانع فعلی» خودِ فعالیت فقط خلاصهٔ موانعِ باز است و خودکار
     به‌روز می‌شود تا گزارش‌ها و کارت‌ها مثل قبل کار کنند.
     برای فعالیت عمومی و کار اداری همان ستون «توضیحات» است، نه مانع. */
  const TB_KIND = 'مانع', TB_EV_KIND = 'مانع-رخداد';
  const isTbRow = r => { const k = pick(r,N.kind); return k === TB_KIND || k === TB_EV_KIND || k === 'پیشرفت' || k === 'تغییر کارگری' || k === 'آپلود'; };
  const isNoteSide = r => {
    const sd = String(pick(r,T.side) || '').trim();
    return sd === 'فعالیت عمومی' || sd === 'کار اداری';
  };
  const taskBlockText = r => (r && !r.__adm && !isNoteSide(r)) ? String(pick(r,T.blockers) || '').trim() : '';
  const taskNoteText = r => (r && isNoteSide(r)) ? String(pick(r,T.blockers) || '').trim() : '';
  let tbCache = {t: 0, items: new Map()};   // شناسهٔ فعالیت ← [مانع‌ها]
  /* پیمانکارِ گیرِ مانع و تخصصش، ته همان متن پیام به شکل ⟦{...}⟧ ذخیره
     می‌شود (ستون تازه لازم نیست)؛ همه‌جا فقط متن تمیز دیده می‌شود */
  const TB_META_RE = /\s*⟦(\{[\s\S]*\})⟧\s*$/;
  function tbParseMsg(m){
    m = String(m || '');
    const x = m.match(TB_META_RE);
    if(!x) return {text: m, ctr: '', skill: ''};
    let o = {}; try{ o = JSON.parse(x[1]) || {}; }catch(e){}
    return {text: m.replace(TB_META_RE, ''), ctr: String(o.c || ''), skill: String(o.s || '')};
  }
  function tbPackMsg(text, ctr, skill){
    text = String(text || '').trim(); ctr = String(ctr || '').trim(); skill = String(skill || '').trim();
    return (ctr || skill) ? text + ' ⟦' + JSON.stringify({c: ctr, s: skill}) + '⟧' : text;
  }
  let tbLoading = null;
  async function loadTaskBlockers(force){
    if(tbLoading) return tbLoading;
    if(!force && tbCache.t && Date.now() - tbCache.t < 60000) return tbCache.items;
    tbLoading = (async () => {
      try{
        const q = 'nudges?select=' + NUDGE_COLS + '&kind=in.(' + encodeURIComponent('"' + TB_KIND + '","' + TB_EV_KIND + '","' + TP_KIND + '"')
          + ')&order=created_at.asc&limit=10000';
        const raw = await supaFetch(q, {prefer:'return=representation'}) || [];
        const rows = raw.map(x => fromSupa('nudges', x));
        const byId = new Map(), items = new Map();
        rows.filter(r => pick(r,N.kind) === TB_KIND).forEach(r => {
          const pm = tbParseMsg(pick(r,N.msg));
          const it = {id: String(pick(r,N.id)), task: String(pick(r,N.itemId) || ''), kind: String(pick(r,N.title) || ''),
            text: pm.text, ctr: pm.ctr, skill: pm.skill, by: pick(r,N.from) || '', at: pick(r,N.time) || '', date: pick(r,N.date) || '',
            open: true, events: []};
          byId.set(it.id, it);
          if(!items.has(it.task)) items.set(it.task, []);
          items.get(it.task).push(it);
        });
        rows.filter(r => pick(r,N.kind) === TB_EV_KIND).forEach(r => {
          const it = byId.get(String(pick(r,N.itemId) || ''));
          if(!it) return;
          const ev = {id: String(pick(r,N.id) || ''), type: String(pick(r,N.title) || ''), by: pick(r,N.from) || '', at: pick(r,N.time) || '',
            date: pick(r,N.date) || '', note: String(pick(r,N.msg) || '')};
          it.events.push(ev);
          if(ev.type === 'رفع') it.open = false;
          if(ev.type === 'بازگشایی') it.open = true;
        });
        tbCache = {t: Date.now(), items};
        const tp = new Map();
        rows.filter(r => pick(r,N.kind) === TP_KIND).forEach(r => {
          const id = String(pick(r,N.itemId) || '');
          const v = parseInt(toEn(String(pick(r,N.msg) || '')), 10);
          if(!id || isNaN(v)) return;
          if(!tp.has(id)) tp.set(id, []);
          tp.get(id).push({p: v, by: pick(r,N.from) || '', date: pick(r,N.date) || '', at: pick(r,N.time) || ''});
        });
        tp.forEach(a => a.sort((x, y) => String(x.at).localeCompare(String(y.at))));
        tpCache = tp;
      }catch(e){ /* بار قبلی سر جایش می‌ماند */ }
      return tbCache.items;
    })();
    try{ return await tbLoading; }finally{ tbLoading = null; }
  }
  const tbOf = id => (tbCache.items.get(String(id)) || []);
  /* خلاصهٔ موانع باز روی خودِ فعالیت (ستون «موانع فعلی» و «نوع مانع») */
  async function tbSync(taskId){
    const open = tbOf(taskId).filter(x => x.open);
    const text = open.map(x => x.text).filter(Boolean).join('؛ ');
    const kinds = Array.from(new Set(open.map(x => x.kind).filter(k => BLOCKERS.indexOf(k) !== -1)));
    try{
      await supaFetch('tasks?id=eq.' + encodeURIComponent(taskId), {method:'PATCH',
        body:{blockers: text || null, blocker_kind: kinds.join('|') || null}});
    }catch(e){}
    const row = taskById(taskId);
    if(row){ setCell(row, 'موانع فعلی', text); setCell(row, 'نوع مانع', kinds.join('|')); }
    clearNetCache();
  }
  const tbWhen = it => {
    const d = it.date || '';
    const c = (typeof clockOf === 'function') ? (clockOf(it.at) || '') : '';
    return toFa(taskDate(d) || d) + (c ? ' · ' + toFa(c) : '');
  };
  function blockerSectionHtml(r, opts){
    if(!r || r.__adm || isNoteSide(r)) return '';
    const id = pick(r,T.id);
    if(!id) return '';
    const o = opts || {};
    const all = tbOf(id);
    const legacy = !all.length ? taskBlockText(r) : '';
    const open = all.filter(x => x.open), done = all.filter(x => !x.open);
    const kindChip = k => k ? '<span class="tb-k">' + (BLOCK_ICO[k] || '') + esc(k) + '</span>' : '';
    const item = it => '<div class="tb-it' + (it.open ? ' open' : ' done') + '">'
      + '<div class="tb-top">' + kindChip(it.kind)
      +   '<span class="tb-tx">' + esc(it.text || '—') + '</span></div>'
      + (it.ctr || it.skill ? '<div class="tb-ctr"><u>گیرِ</u>'
          + (it.ctr ? '<button type="button" class="tb-cn" data-hrprof="' + esc(it.ctr) + '">' + esc(it.ctr) + '</button>' : '')
          + (it.skill ? '<span class="tb-sk">' + esc(it.skill) + '</span>' : '') + '</div>' : '')
      + (function(){
          const sp = tbSpanOf(it), dd = faDiff(sp.start, sp.end || todayShamsi());
          return '<div class="tb-dates"><span><u>بروز مشکل</u>' + toFa(admDate(sp.start) || '—') + '</span>'
            + '<span><u>رفع</u>' + (sp.end ? toFa(admDate(sp.end)) : 'هنوز باز') + '</span>'
            + (dd != null ? '<span><u>مدت</u>' + toFa(dd) + ' روز</span>' : '') + '</div>';
        })()
      + '<div class="tb-meta"><span>ثبت در سامانه: ' + esc(it.by || '—') + ' · ' + (function(){ try{ const d = stampFa(it.at); if(d) return tbWhen({date: d, at: it.at}); }catch(e){} return tbWhen(it); })() + '</span>'
      +   it.events.map(ev => '<span class="' + (ev.type === 'رفع' ? 'ok' : 'bad') + '">'
            + (ev.type === 'رفع' ? '✓ رفع شد' : '↺ دوباره باز شد') + ': ' + esc(ev.by || '—') + ' · ' + tbWhen(ev)
            + (ev.note ? ' — ' + esc(ev.note) : '') + '</span>').join('')
      + '</div>'
      + '<div class="tb-act">'
      + (it.open
          ? '<button type="button" class="mini go" data-tbres="' + esc(it.id) + '" data-tbtask="' + esc(id) + '">رفع شد</button>'
          : '<button type="button" class="mini" data-tbreopen="' + esc(it.id) + '" data-tbtask="' + esc(id) + '">بازگشایی</button>')
      /* مدیر سامانه: ویرایش نوع، شرح و تاریخ‌ها، یا حذف کامل */
      + (tbCanAdmin()
          ? '<button type="button" class="mini tb-ed" data-tbedit="' + esc(it.id) + '">ویرایش</button>'
            + '<button type="button" class="mini tb-del" data-tbdel="' + esc(it.id) + '">حذف</button>'
          : '')
      + '</div>'
      + '</div>';
    return '<div class="tb-sec' + (open.length || legacy ? ' has' : '') + '" data-tbsec="' + esc(id) + '">'
      + '<div class="tb-h"><b>موانع و مشکلات</b>'
      +   (open.length || legacy ? '<span class="tb-n bad">' + toFa(open.length + (legacy ? 1 : 0)) + ' باز</span>' : '<span class="tb-n ok">بدون مانع باز</span>')
      +   '<button type="button" class="tb-add" data-tbadd="' + esc(id) + '">+ مانع جدید</button></div>'
      + (legacy
          ? '<div class="tb-it open"><div class="tb-top"><span class="tb-tx">' + esc(legacy) + '</span></div>'
            + '<div class="tb-meta"><span>ثبت پیش از این نسخه</span></div>'
            + '<div class="tb-act"><button type="button" class="mini go" data-tblegacy="' + esc(id) + '">رفع شد</button></div></div>'
          : '')
      + open.map(item).join('')
      + (done.length
          ? '<details class="tb-hist"' + (o.histOpen ? ' open' : '') + '><summary>تاریخچه · ' + toFa(done.length) + ' مانعِ رفع‌شده</summary>'
            + done.slice().reverse().map(item).join('') + '</details>'
          : '')
      + '</div>';
  }

  /* ====== موانع روی نمودار گردش ======
     زیر نمودار هر فعالیت، یک خط زمانیِ به‌نسبت (از ابلاغ تا امروز/موعد):
     هر مانع یک نوار از روز ثبت تا روز رفع (یا تا امروز اگر هنوز باز است)،
     با رنگ و نشانهٔ نوعش. با لمس هر نوار، جزئیات همان مانع زیرش باز
     می‌شود: شرح، ثبت‌کننده، روز ثبت، روز رفع، مدت و توضیح رفع. */
  const TB_COLOR = {'طراحی':'#7a5cc4', 'متریال':'#c27a1a', 'قراردادی':'#2a8a86', 'پیمانکار':'#c2457a'};
  function tbSpanOf(it){
    const start = faDateOf(it.date) || '';
    let end = '';
    (it.events || []).forEach(ev => {
      if(ev.type === 'رفع') end = faDateOf(ev.date) || end;
      if(ev.type === 'بازگشایی') end = '';
    });
    return {start, end: it.open ? '' : end};
  }
  /* موانع روی خودِ نمودار گردش کشیده می‌شوند (taskTimelineHtml)؛ اینجا فقط
     جای جزئیاتِ مانعِ انتخاب‌شده زیر نمودار ساخته می‌شود. */
  function tbLaneHtml(r){
    if(!r || r.__adm || isNoteSide(r)) return '';
    const id0 = pick(r,T.id);
    return id0 ? '<div class="tbl tbl-only" data-tblane="' + esc(id0) + '"><div class="tbl-info" hidden></div></div>' : '';
  }
  function tbInfoHtml(it){
    const sp = tbSpanOf(it);
    const days = faDiff(sp.start, sp.end || todayShamsi());
    const res = (it.events || []).filter(ev => ev.type === 'رفع').pop();
    return '<div class="tbi" style="--c:' + (TB_COLOR[it.kind] || 'var(--alert)') + '">'
      + '<div class="tbi-h"><span class="tbi-k">' + (BLOCK_ICO[it.kind] || '') + esc(it.kind || 'مانع') + '</span>'
      +   '<b class="' + (it.open ? 'bad' : 'ok') + '">' + (it.open ? 'باز' : 'رفع شده') + '</b></div>'
      + '<div class="tbi-t">' + esc(it.text || '—') + '</div>'
      + (it.ctr || it.skill ? '<div class="tbi-c"><u>پیمانکار مرتبط</u><b>' + esc(it.ctr || '—') + '</b>' + (it.skill ? '<span>' + esc(it.skill) + '</span>' : '') + '</div>' : '')
      + '<div class="tbi-g">'
      +   '<span title="' + esc(toFa(admDate(sp.start) || '')) + '"><u>بروز</u>' + (toFa(admDate(sp.start)).slice(5) || '—') + '<small>' + esc(it.by || '') + '</small></span>'
      +   '<span title="' + esc(sp.end ? toFa(admDate(sp.end)) : '') + '"><u>رفع</u>' + (sp.end ? toFa(admDate(sp.end)).slice(5) : 'هنوز باز') + '<small>' + esc(res && !it.open ? (res.by || '') : '') + '</small></span>'
      +   '<span><u>مدت</u>' + (days != null ? faDur(days) : '—') + (it.open ? '<small>تا امروز</small>' : '') + '</span>'
      + '</div>'
      + (res && !it.open && res.note ? '<div class="tbi-n">چطور رفع شد: ' + esc(res.note) + '</div>' : '')
      + '</div>';
  }
  document.addEventListener('click', e => {
    const bar = e.target.closest('[data-tblbar]');
    if(!bar) return;
    e.preventDefault(); e.stopPropagation();
    const lane = bar.closest('.adm-ms') || bar.closest('.tbl');
    const box = lane && lane.querySelector('.tbl-info');
    if(!box) return;
    const was = bar.classList.contains('sel');
    lane.querySelectorAll('.tbl-bar.sel, .ms-tb.sel').forEach(x => x.classList.remove('sel'));
    if(was){ box.hidden = true; box.innerHTML = ''; return; }
    let it = null;
    tbCache.items && tbCache.items.forEach(list => list.forEach(x => { if(String(x.id) === String(bar.dataset.tblbar)) it = x; }));
    if(!it) return;
    bar.classList.add('sel');
    box.innerHTML = tbInfoHtml(it);
    box.hidden = false;
  }, true);
  /* نمودار گردش + درصد پیشرفت + جای جزئیات مانع، در یک قاب */
  function taskTlBlockHtml(r){
    const tl = taskTimelineHtml(r), pg = taskProgressHtml(r) + tbLaneHtml(r);
    return tl ? (pg ? tl.replace(/<\/div>$/, pg + '</div>') : tl) : pg;
  }
  function tbRepaint(taskId){
    const row = taskById(taskId);
    document.querySelectorAll('[data-tbsec="' + CSS.escape(String(taskId)) + '"]').forEach(sec => {
      const hist = !!(sec.querySelector('details.tb-hist') && sec.querySelector('details.tb-hist').open);
      const html = blockerSectionHtml(row || {[T.id[0]]: taskId}, {histOpen: hist});
      if(html) sec.outerHTML = html;
    });
    if(row) document.querySelectorAll('[data-tblane="' + CSS.escape(String(taskId)) + '"]').forEach(ln => {
      const fr = ln.closest('.adm-ms');
      if(fr) fr.outerHTML = taskTlBlockHtml(row); else ln.outerHTML = tbLaneHtml(row);
    });
  }
  async function tbAdd(taskId, kind, text, opt){
    const me = activeUserName();
    const row = taskById(taskId);
    const o = opt || {};
    await supaFetch('nudges', {method:'POST', body:[{date_fa: o.date || todayShamsi(), from_name: me,
      to_name: row ? (pick(row,T.m1) || me) : me, kind: TB_KIND, item_id: String(taskId),
      title: kind || '', message: tbPackMsg(text, o.ctr, o.skill), seen: true}]});
    await loadTaskBlockers(true);
    await tbSync(taskId);
  }
  async function tbEvent(blockerId, taskId, type, note){
    await supaFetch('nudges', {method:'POST', body:[{date_fa: todayShamsi(), from_name: activeUserName(),
      to_name: activeUserName(), kind: TB_EV_KIND, item_id: String(blockerId),
      title: type, message: note || '', seen: true}]});
    await loadTaskBlockers(true);
    await tbSync(taskId);
  }
  const tbCanAdmin = () => { try{ return canAny('task.blockAdmin'); }catch(e){ return false; } };
  const tbFind = bid => { for(const arr of tbCache.items.values()){ const h = arr.find(x => x.id === String(bid)); if(h) return h; } return null; };
  async function tbEdit(bid, taskId, v){
    const it = tbFind(bid);
    await supaFetch('nudges?id=eq.' + encodeURIComponent(bid), {method:'PATCH',
      body:{title: v.kind || '', message: tbPackMsg(v.text, v.ctr != null ? v.ctr : (it && it.ctr), v.skill != null ? v.skill : (it && it.skill)), date_fa: v.start}});
    if(it && !it.open && v.end){
      const ev = (it.events || []).filter(x => x.type === 'رفع').pop();
      if(ev && ev.id) await supaFetch('nudges?id=eq.' + encodeURIComponent(ev.id), {method:'PATCH',
        body:{date_fa: v.end, message: v.note != null ? v.note : (ev.note || '')}});
    }
    await loadTaskBlockers(true);
    await tbSync(taskId);
  }
  async function tbDelete(bid, taskId){
    const it = tbFind(bid);
    const ids = [bid].concat(((it && it.events) || []).map(x => x.id).filter(Boolean));
    await supaFetch('nudges?id=in.(' + ids.map(encodeURIComponent).join(',') + ')', {method:'DELETE'});
    await loadTaskBlockers(true);
    await tbSync(taskId);
  }
  /* مانعِ ثبت‌شده در نسخهٔ قبلی (فقط متن روی فعالیت): با «رفع شد» یک ردیف
     کامل در تاریخچه می‌سازد و از خلاصه پاک می‌شود */
  async function tbResolveLegacy(taskId, note){
    const row = taskById(taskId);
    const text = taskBlockText(row) || 'مانع ثبت‌شده';
    const kinds = row ? blockersOf(row) : [];
    const me = activeUserName();
    const made = await supaFetch('nudges', {method:'POST', prefer:'return=representation', body:[{date_fa: todayShamsi(), from_name: me,
      to_name: me, kind: TB_KIND, item_id: String(taskId), title: kinds[0] || '', message: text, seen: true}]});
    let bid = made && made[0] && made[0].id;
    if(!bid){
      // اگر پایگاه‌داده ردیف تازه را برنگرداند، از فهرست تازه پیدا می‌شود
      await loadTaskBlockers(true);
      const hit = tbOf(taskId).filter(x => x.open && x.text === text).pop();
      bid = hit && hit.id;
    }
    if(bid) await supaFetch('nudges', {method:'POST', body:[{date_fa: todayShamsi(), from_name: me, to_name: me,
      kind: TB_EV_KIND, item_id: String(bid), title: 'رفع', message: note || '', seen: true}]});
    await loadTaskBlockers(true);
    await tbSync(taskId);
  }
  /* فرم کوچکِ «مانع جدید» و «توضیح رفع» زیر همان بخش */
  function tbOpenForm(sec, mode, data){
    const old = sec.querySelector('.tb-form'); if(old) old.remove();
    const f = document.createElement('div');
    f.className = 'tb-form';
    f.innerHTML = mode === 'add'
      ? '<div class="tb-kinds">' + BLOCKERS.concat(['سایر']).map((k, i) => '<button type="button" class="tb-kc' + (i === BLOCKERS.length ? ' on' : '') + '" data-tbk="' + esc(k) + '">'
          + (BLOCK_ICO[k] || '') + esc(k) + '</button>').join('') + '</div>'
        + '<textarea class="tb-in" rows="2" placeholder="شرح مانع یا مشکل…"></textarea>'
        + (function(){ const D0 = todayShamsi(), C0 = '', S0 = ''; return '<div class="tb-dts tb-dts3"><label><u>تاریخ بروز مشکل</u><input type="text" class="tb-d1" inputmode="numeric" value="' + esc(toFa(D0)) + '" placeholder="۱۴۰۵/۰۷/۰۱"></label>'
        + '<label><u>پیمانکار مرتبط با مانع (اختیاری)</u><input type="text" class="tb-ctr" data-list="contractorList" autocomplete="off" value="' + esc(C0) + '" placeholder="نام پیمانکار"></label>'
        + '<label><u>تخصص</u><input type="text" class="tb-sk" data-list="skillList" autocomplete="off" value="' + esc(S0) + '" placeholder="مثلاً آرماتوربندی"></label></div>'; })()
        + '<div class="tb-fa"><button type="button" class="mini go" data-tbsave="1">ثبت مانع</button><button type="button" class="mini" data-tbcancel="1">انصراف</button></div>'
      : '<textarea class="tb-in" rows="2" placeholder="چطور رفع شد؟ (اختیاری)"></textarea>'
        + '<div class="tb-fa"><button type="button" class="mini go" data-tbsave="1">ثبت رفع مانع</button><button type="button" class="mini" data-tbcancel="1">انصراف</button></div>';
    if(mode === 'edit'){
      const it = tbFind(data.bid) || {};
      const sp = tbSpanOf(it);
      const lastRes = (it.events || []).filter(x => x.type === 'رفع').pop();
      const curK = BLOCKERS.indexOf(it.kind) !== -1 ? it.kind : 'سایر';
      f.innerHTML = '<div class="tb-kinds">' + BLOCKERS.concat(['سایر']).map(k => '<button type="button" class="tb-kc' + (k === curK ? ' on' : '') + '" data-tbk="' + esc(k) + '">'
          + (BLOCK_ICO[k] || '') + esc(k) + '</button>').join('') + '</div>'
        + '<textarea class="tb-in" rows="2" placeholder="شرح مانع…">' + esc(it.text || '') + '</textarea>'
        + '<div class="tb-dts tb-dts3"><label><u>تاریخ بروز مشکل</u><input type="text" class="tb-d1" inputmode="numeric" value="' + esc(toFa(sp.start || '')) + '" placeholder="۱۴۰۵/۰۷/۰۱"></label>'
        + '<label><u>پیمانکار مرتبط با مانع</u><input type="text" class="tb-ctr" data-list="contractorList" autocomplete="off" value="' + esc(it.ctr || '') + '" placeholder="نام پیمانکار"></label>'
        + '<label><u>تخصص</u><input type="text" class="tb-sk" data-list="skillList" autocomplete="off" value="' + esc(it.skill || '') + '"></label></div>'
        + '<div class="tb-dts">'
        + (!it.open && lastRes
            ? '<label><u>تاریخ رفع</u><input type="text" class="tb-d2" inputmode="numeric" value="' + esc(toFa(sp.end || '')) + '" placeholder="۱۴۰۵/۰۷/۰۱"></label>'
              + '<label class="wide"><u>توضیح رفع</u><input type="text" class="tb-n2" value="' + esc(lastRes.note || '') + '"></label>'
            : '')
        + '</div>'
        + '<div class="tb-fa"><button type="button" class="mini go" data-tbsave="1">ذخیرهٔ تغییرات</button><button type="button" class="mini" data-tbcancel="1">انصراف</button></div>';
    }
    f.dataset.mode = mode;
    Object.keys(data || {}).forEach(k => { if(k !== 'anchor') f.dataset[k] = data[k]; });
    const anchor = mode === 'add' ? sec.querySelector('.tb-h') : (data.anchor || sec.querySelector('.tb-h'));
    anchor.after(f);
    const ta = f.querySelector('textarea'); if(ta) setTimeout(() => ta.focus({preventScroll:true}), 30);
  }
  /* با انتخاب پیمانکار، تخصصش از گزارش‌های روزانه پیشنهاد می‌شود */
  document.addEventListener('change', e => {
    const c = e.target.closest && e.target.closest('.tb-form .tb-ctr');
    if(!c) return;
    const sk = c.closest('.tb-form').querySelector('.tb-sk');
    if(!sk || sk.value.trim()) return;
    try{ const a = skillsOfName(c.value.trim()); if(a && a.length) sk.value = a[0]; }catch(err){}
  }, true);
  document.addEventListener('click', async e => {
    const t = e.target;
    const add = t.closest('[data-tbadd]');
    const res = t.closest('[data-tbres], [data-tblegacy]');
    const reo = t.closest('[data-tbreopen]');
    const kc = t.closest('.tb-kc');
    const sv = t.closest('[data-tbsave]');
    const cn = t.closest('[data-tbcancel]');
    const ed = t.closest('[data-tbedit]');
    const dl = t.closest('[data-tbdel]');
    if(!add && !res && !reo && !kc && !sv && !cn && !ed && !dl) return;
    e.preventDefault(); e.stopPropagation();
    const sec = t.closest('.tb-sec');
    if(!sec) return;
    const taskId = sec.dataset.tbsec;
    if(kc){ kc.parentElement.querySelectorAll('.tb-kc').forEach(x => x.classList.toggle('on', x === kc)); return; }
    if(cn){ const f = t.closest('.tb-form'); if(f) f.remove(); return; }
    if(add){ tbOpenForm(sec, 'add', {}); return; }
    if(ed && tbCanAdmin()){ tbOpenForm(sec, 'edit', {bid: ed.dataset.tbedit, anchor: ed.closest('.tb-it')}); return; }
    if(dl && tbCanAdmin()){
      const ok = await askConfirm('حذف مانع', 'این مانع و تاریخچهٔ رفعش کامل حذف شود؟', 'حذف');
      if(!ok) return;
      dl.disabled = true;
      try{ await tbDelete(dl.dataset.tbdel, taskId); tbRepaint(taskId); }
      catch(err){ dl.disabled = false; showDialog('err','حذف نشد', friendlyErr(err)); }
      return;
    }
    if(res){
      tbOpenForm(sec, 'res', {bid: res.dataset.tbres || '', legacy: res.dataset.tblegacy ? '1' : '', anchor: res.closest('.tb-it')});
      return;
    }
    if(reo){
      reo.disabled = true;
      try{ await tbEvent(reo.dataset.tbreopen, taskId, 'بازگشایی', ''); tbRepaint(taskId); }
      catch(err){ reo.disabled = false; showDialog('err','انجام نشد', friendlyErr(err)); }
      return;
    }
    if(sv){
      const f = t.closest('.tb-form');
      const txt = String((f.querySelector('.tb-in') || {}).value || '').trim();
      sv.disabled = true;
      try{
        if(f.dataset.mode === 'add'){
          if(!txt){ sv.disabled = false; needField(f.querySelector('.tb-in'), 'شرح مانع را بنویسید'); return; }
          const k = (f.querySelector('.tb-kc.on') || {}).dataset;
          const d0 = normDate((f.querySelector('.tb-d1') || {}).value || '');
          if(!d0){ sv.disabled = false; needField(f.querySelector('.tb-d1'), 'تاریخ بروز مشکل را به شکل ۱۴۰۵/۰۷/۰۱ وارد کنید'); return; }
          if(faToDate(d0) > faToDate(todayShamsi())){ sv.disabled = false; needField(f.querySelector('.tb-d1'), 'تاریخ بروز مشکل نمی‌تواند بعد از امروز باشد'); return; }
          await tbAdd(taskId, k && k.tbk !== 'سایر' ? k.tbk : '', txt, {date: d0,
            ctr: String((f.querySelector('.tb-ctr') || {}).value || '').trim(), skill: String((f.querySelector('.tb-sk') || {}).value || '').trim()});
        }else if(f.dataset.mode === 'edit'){
          if(!txt){ sv.disabled = false; showDialog('warn','شرح لازم است','شرح مانع را بنویسید.'); return; }
          const k = (f.querySelector('.tb-kc.on') || {}).dataset;
          const d1 = normDate((f.querySelector('.tb-d1') || {}).value || '');
          const d2i = f.querySelector('.tb-d2');
          const d2 = d2i ? normDate(d2i.value || '') : '';
          if(!d1 || (d2i && !d2)){ sv.disabled = false; showDialog('warn','تاریخ نادرست','تاریخ را به شکل ۱۴۰۵/۰۷/۰۱ وارد کنید.'); return; }
          if(d2 && faToDate(d2) < faToDate(d1)){ sv.disabled = false; showDialog('warn','تاریخ نادرست','تاریخ رفع نمی‌تواند پیش از تاریخ ثبت باشد.'); return; }
          const n2 = f.querySelector('.tb-n2');
          await tbEdit(f.dataset.bid, taskId, {kind: k && k.tbk !== 'سایر' ? k.tbk : '', text: txt, start: d1, end: d2,
            note: n2 ? String(n2.value || '').trim() : null,
            ctr: String((f.querySelector('.tb-ctr') || {}).value || '').trim(), skill: String((f.querySelector('.tb-sk') || {}).value || '').trim()});
        }else if(f.dataset.legacy === '1'){
          await tbResolveLegacy(taskId, txt);
        }else{
          await tbEvent(f.dataset.bid, taskId, 'رفع', txt);
        }
        tbRepaint(taskId);
      }catch(err){ sv.disabled = false; showDialog('err','ثبت نشد', friendlyErr(err)); }
    }
  }, true);

