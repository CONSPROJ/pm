  /* ====== ویرایش مسیر گردش (ادمین) ======
     اگر کسی اشتباهی رد یا تأیید زده، یا تاریخی غلط ثبت شده، ادمین کل
     مسیر را می‌بیند و اصلاح می‌کند: مرحله، تاریخ و ثبت‌کنندهٔ هر گام،
     افزودن و حذف گام. با ذخیره، تاریخچه (stage_log)، وضعیت فعلی و
     ستون‌های تاریخ و مدت هر مرحله همه از روی همین مسیر از نو ساخته
     می‌شوند تا هیچ‌جا ناسازگار نماند. دورهای بررسی داخلی (افراد و
     تأییدهایشان) دست نمی‌خورند. */
  const PATH_STAGES = [RV_DRAFT, 'بررسی داخلی', 'رد داخلی', 'تأیید داخلی', 'بررسی پیمانکار', 'رد پیمانکار',
                       'تأیید پیمانکار', 'بررسی کارفرما', 'رد کارفرما', 'تایید شده', 'پرداخت شده'];
  function pathEditBtn(kind, r){
    if(kind !== 'statement' && kind !== 'contract') return '';
    try{ if(!can('adm.path')) return ''; }catch(e){ return ''; }
    const id = pick(r, AD.id);
    if(!id) return '';
    return '<button type="button" class="ms-pedit" data-pathedit="' + esc(id) + '" data-pkind="' + kind + '" title="اصلاح مراحل و تاریخ‌های گردش">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>'
      + '<span>ویرایش مسیر</span></button>';
  }
  /* مسیر ویرایش‌شده ← مقدارهای ذخیره */
  function pathToValues(kind, row, steps){
    const ORDER = [RV_DRAFT, 'بررسی داخلی', 'تأیید داخلی', 'بررسی پیمانکار', 'تأیید پیمانکار', 'بررسی کارفرما', 'تایید شده', RV_PAID];
    const BACK = {'رد داخلی':'بررسی داخلی', 'رد پیمانکار':'بررسی پیمانکار', 'رد کارفرما':'بررسی کارفرما'};
    const keep = stageLogOf(row).filter(e => e && (e.type || e.t === 'notify'));
    let prev = '';
    const stageLog = steps.map(x => { const e = {from: prev, to: x.to, date: x.date, by: x.by || '', fix: activeUserName()};
      if(x.ex && x.ex.rj && /^رد /.test(x.to)) e.rj = x.ex.rj; if(x.ex && x.ex.rs) e.rs = x.ex.rs; prev = x.to; return e; });
    const out = {};
    /* ستون تاریخ هر مرحله: ورود به آن مرحله؛ برگشت به عقب، تاریخ مراحل بعدی را پاک می‌کند */
    const col = {};
    let lastAt = -1;
    steps.forEach(x => {
      const at = ORDER.indexOf(BACK[x.to] || x.to);
      if(at !== -1 && at < lastAt) ORDER.slice(at + 1).forEach(st => { delete col[st]; });
      if(at !== -1) lastAt = at;
      if(!col[x.to]) col[x.to] = x.date;      // اولین ورود از آخرین برگشت
    });
    Object.keys(RV_DATE_FIELD).forEach(st => {
      const f = RV_DATE_FIELD[st];
      if(f === 'تاریخ پرداخت') return;
      out[f] = col[st] || '';
    });
    const span = (a, b) => { const d = faDiff(a, b); return (d != null && d >= 0) ? d : ''; };
    out['rvIDays'] = span(out.rvISent, out.rvIOk);
    out['rvPDays'] = span(out.rvPSent, out.rvPOk);
    out['rvCDays'] = span(out.rvCSent, out.rvCOk);
    out['rvTotalDays'] = span(out.rvISent || out.rvPSent || out.rvCSent, out.rvCOk || out.rvPOk || out.rvIOk);
    out['rvStageLog'] = keep.concat(stageLog);
    const cur = steps.length ? steps[steps.length - 1].to : RV_DRAFT;
    out['وضعیت رسیدگی'] = cur;
    try{ Object.assign(out, stageSideValues(kind, row, cur)); }catch(e){}
    if(kind === 'statement'){
      if(cur === RV_PAID){
        out['وضعیت پرداخت'] = RV_PAID;
        out['تاریخ پرداخت'] = steps[steps.length - 1].date;
      }else if(String(exact(row, 'وضعیت پرداخت') || '') === RV_PAID){
        out['وضعیت پرداخت'] = 'پرداخت نشده'; out['تاریخ پرداخت'] = '';
      }
    }
    return out;
  }
  const peTone = v => /^رد/.test(v) ? 'bad' : /تأیید|تایید|پرداخت/.test(v) ? 'ok' : /بررسی/.test(v) ? 'run' : 'off';
  /* مسیر به شکل خط زمانی: هر گام یک نقطهٔ رنگی، مرحله، تاریخ، ثبت‌کننده و فاصلهٔ روز تا گام بعد */
  function peSync(bg){ const R = Array.from(bg.querySelectorAll('.pe-row'));
    R.forEach((el, i) => { const st = el.querySelector('.pe-st').value; el.className = 'pe-row t-' + peTone(st);
      const d0 = normDate(el.querySelector('.pe-dt').value), nx = R[i + 1] ? normDate(R[i + 1].querySelector('.pe-dt').value) : (i === R.length - 1 ? todayShamsi() : '');
      const dd = d0 && nx ? faDiff(d0, nx) : null, out = el.querySelector('.pe-days');
      if(out) out.textContent = dd != null && dd >= 0 ? (i === R.length - 1 ? toFa(dd) + ' روز تا امروز' : toFa(dd) + ' روز') : ''; }); }
  function pathRowHtml(x){
    return '<div class="pe-row t-' + peTone(x.to) + '"' + (x.ex ? ' data-ex="' + esc(JSON.stringify(x.ex)) + '"' : '') + '><i class="pe-dot" aria-hidden="true"></i>'
      + '<select class="pe-st">' + PATH_STAGES.map(v => '<option' + (v === x.to ? ' selected' : '') + '>' + esc(v) + '</option>').join('')
      +   (x.to && PATH_STAGES.indexOf(x.to) === -1 ? '<option selected>' + esc(x.to) + '</option>' : '') + '</select>'
      + '<input type="text" class="pe-dt date-in" inputmode="text" placeholder="۱۴۰۵/۰۷/۰۱" value="' + esc(x.date ? toFa(normDate(x.date) || x.date) : '') + '">'
      + '<input type="text" class="pe-by" data-list="engineerList" autocomplete="off" placeholder="ثبت‌کننده" value="' + esc(x.by || '') + '">'
      + '<em class="pe-days"></em>'
      + '<button type="button" class="pe-del" title="حذف این گام" aria-label="حذف">×</button>'
      + '</div>';
  }
  function openPathEditor(kind, id){
    const row = rowMap.get(id, kind);
    if(!row){ showDialog('warn','پیدا نشد','این مورد پیدا نشد؛ صفحه را تازه کنید.'); return; }
    /* علت و شرح رد (rj) و اصلاحات ارسال دوباره (rs) همراه هر گام می‌مانند */
    let steps = stageLogOf(row).filter(e => e && !e.type && e.t !== 'notify' && e.to)
      .map(e => ({to: String(e.to), date: e.date || '', by: e.by || '', ex: (e.rj || e.rs) ? {rj: e.rj, rs: e.rs} : null}));
    /* ردیف قدیمی بدون تاریخچه: از ستون‌های تاریخ ساخته می‌شود */
    if(!steps.length){
      Object.keys(RV_DATE_FIELD).forEach(st => {
        const d = exact(row, RV_DATE_FIELD[st]);
        if(d && normDate(d)) steps.push({to: st, date: d, by: ''});
      });
      steps.sort((a, b) => faToDate(a.date) - faToDate(b.date));
      const cur = String(pick(row, AD.review) || '');
      if(cur && (!steps.length || steps[steps.length - 1].to !== cur)) steps.push({to: cur, date: '', by: ''});
    }
    /* گام بی‌تاریخ (ردیف قدیمی یا تاریخچهٔ ناقص) جلوی ذخیره را می‌گرفت و پیامش ته پنجره دیده نمی‌شد:
       تاریخ همان مرحله از ستونش، وگرنه تاریخ گام قبل، وگرنه تاریخ ابلاغ */
    { let prevD = normDate(exact(row, 'تاریخ ارسال') || '') || '';
      steps.forEach(x => { if(!normDate(x.date || '')){ const f = RV_DATE_FIELD[x.to]; x.date = (f && normDate(exact(row, f) || '')) || prevD || ''; }
        if(normDate(x.date || '')) prevD = normDate(x.date); }); }
    const old = document.getElementById('pathEditModal');
    if(old) moDrop('pathEditModal');
    const bg = moGone(document.createElement('div'));
    bg.id = 'pathEditModal'; bg.className = 'modal-bg';
    bg.innerHTML = '<div class="modal pe-modal" role="dialog" aria-modal="true" aria-label="ویرایش مسیر گردش">'
      + '<div class="modal-head"><b>ویرایش مسیر گردش</b><button type="button" class="x" data-pecancel="1" aria-label="بستن">×</button></div>'
      + '<div class="modal-body">'
      + (function(){
          /* همهٔ چیزهای قابل تغییر گردش، یک‌جا: تاریخ ابلاغ، موعد، مسئول، مراحل، و دورهای بررسی داخلی (چه کسی، از کی تا کی، چه کسی تأیید کرد) */
          const dt = (cls, lb, v) => '<label class="pe-f"><span>' + lb + '</span><input type="text" class="' + cls + ' date-in" inputmode="text" value="' + esc(v ? toFa(normDate(v) || v) : '') + '" placeholder="—"></label>';
          return '<div class="pe-sec"><b class="pe-sh">ابلاغ، موعد و مسئول</b><div class="pe-g">'
            /* صورتجلسه ستون‌های خودش را دارد (تاریخ صورتجلسه، تاریخ اقدام) */
            + dt('pe-sent', kind === 'minute' ? 'تاریخ جلسه' : 'تاریخ ابلاغ', exact(row, kind === 'minute' ? 'تاریخ صورتجلسه' : 'تاریخ ارسال'))
            + dt('pe-due', kind === 'minute' ? 'موعد اقدام (خالی = بی‌موعد)' : 'موعد (مرحلهٔ تنظیم)', exact(row, kind === 'minute' ? 'تاریخ اقدام' : 'موعد اتمام'))
            + '<label class="pe-f"><span>مسئول</span><input type="text" class="pe-own" data-list="engineerList" autocomplete="off" value="' + esc(pick(row, AD_OWNER[kind] || ['مسئول']) || '') + '"></label>'
            + '</div></div>';
        })()
      + '<b class="pe-sh">مراحل</b>'
      + '<p class="pe-lead">گام‌ها به ترتیب تاریخ ذخیره می‌شوند. آخرین گام، وضعیت فعلی است. تاریخ و مدت هر مرحله از روی همین مسیر از نو حساب می‌شود.</p>'
      + '<div class="pe-list pe-tl">' + steps.map(pathRowHtml).join('') + '</div>'
      + '<button type="button" class="mini pe-add">+ افزودن گام</button>'
      + (function(){
          const rds = (function(){ try{ return reviewRoundsOf(row); }catch(e){ return []; } })();
          const rr = (x, i) => '<div class="pe-rd" data-i="' + i + '"' + (x.open ? ' data-open="1"' : '') + '>'
            + '<div class="pe-rh"><span class="pe-rn">دور <b>' + toFa(i + 1) + '</b>' + (x.open ? ' <i>جاری</i>' : '') + '</span>'
            +   '<button type="button" class="pe-rdx" data-perdx="1" title="' + (x.open ? 'حذف دور جاری (مسئولین بررسی فعلی پاک می‌شوند)' : 'حذف این دور از تاریخچه') + '">'
            +   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>حذف دور</button></div>'
            + '<div class="pe-f pe-fw"><span>مسئولین بررسی</span>' + peMpHtml('pe-rw', x.who || [], '+ افزودن بررسی‌کننده') + '</div>'
            + '<div class="pe-f pe-fw"><span>تأیید کرده‌اند</span>' + peMpHtml('pe-rdn', x.done || [], '+ افزودن تأییدکننده', x.who || []) + '</div>'
            + '<label class="pe-f"><span>از</span><input type="text" class="pe-rf date-in" value="' + esc(x.from ? toFa(normDate(x.from) || x.from) : '') + '"></label>'
            + '<label class="pe-f"><span>تا</span><input type="text" class="pe-rt date-in" value="' + esc(x.to ? toFa(normDate(x.to) || x.to) : '') + '" placeholder="' + (x.open ? 'هنوز باز' : '—') + '"></label>'
            + '</div>';
          return rds.length ? '<div class="pe-sec pe-rds"><b class="pe-sh">دورهای بررسی داخلی</b>' + rds.map(rr).join('') + '</div>' : '';
        })()
      + '<div class="pe-acts"><div class="auth-note pe-note" role="alert"></div><button type="button" class="send pe-save">ذخیرهٔ مسیر</button>'
      +   '<button type="button" class="mini" data-pecancel="1">انصراف</button></div>'
      + '</div></div>';
    document.body.appendChild(bg);
    bg.hidden = false;
    peSync(bg); bg.addEventListener('input', () => peSync(bg)); bg.addEventListener('change', () => peSync(bg));
    const list = bg.querySelector('.pe-list');
    const note = bg.querySelector('.pe-note');
    bg.addEventListener('click', async ev => {
      if(ev.target === bg || ev.target.closest('[data-pecancel]')){ bg.remove(); return; }
      const del = ev.target.closest('.pe-del');
      if(del){ del.closest('.pe-row').remove(); peSync(bg); return; }
      /* حذف یک دور بررسی داخلی؛ شمارهٔ بقیه از نو */
      const rdx = ev.target.closest('[data-perdx]');
      if(rdx){ const el = rdx.closest('.pe-rd');
        if(!(await askConfirm('حذف دور بررسی', el.dataset.open ? 'دور جاری حذف شود؟ مسئولین بررسی فعلی و تأییدهایشان پاک می‌شوند.' : 'این دور از تاریخچهٔ بررسی داخلی حذف شود؟', 'حذف دور'))) return;
        if(el.dataset.open) bg.__openDel = 1;
        el.remove();
        const left = Array.from(bg.querySelectorAll('.pe-rd'));
        left.forEach((x, i) => { const b = x.querySelector('.pe-rn b'); if(b) b.textContent = toFa(i + 1); });
        if(!left.length){ const sec = bg.querySelector('.pe-rds'); if(sec) sec.insertAdjacentHTML('beforeend', '<p class="pe-lead pe-rnone">همهٔ دورها حذف شدند؛ با «ذخیرهٔ مسیر» ثبت می‌شود.</p>'); }
        return; }
      if(ev.target.closest('.pe-add')){
        const lastSt = (list.querySelector('.pe-row:last-child .pe-st') || {}).value || '';
        const nx = PATH_STAGES[Math.min(PATH_STAGES.length - 1, PATH_STAGES.indexOf(lastSt) + 1)] || 'بررسی داخلی';
        list.insertAdjacentHTML('beforeend', pathRowHtml({to: nx, date: todayShamsi(), by: activeUserName()}));
        peSync(bg); return;
      }
      const sv = ev.target.closest('.pe-save');
      if(!sv) return;
      const rows = Array.from(list.querySelectorAll('.pe-row')).map((el, i) => ({
        to: el.querySelector('.pe-st').value, date: normDate(el.querySelector('.pe-dt').value), by: el.querySelector('.pe-by').value.trim(), _i: i,
        raw: el.querySelector('.pe-dt').value.trim(), ex: (function(){ try{ return el.dataset.ex ? JSON.parse(el.dataset.ex) : null; }catch(e){ return null; } })()}));
      const badRow = rows.find(x => !x.date);
      if(badRow){ note.textContent = 'تاریخ گام ' + toFa(badRow._i + 1) + ' را وارد کنید (مثل ۱۴۰۵/۰۷/۰۱).';
        const el = list.querySelectorAll('.pe-row')[badRow._i];
        if(el){ el.classList.add('pe-bad'); try{ el.scrollIntoView({block: 'center', behavior: 'smooth'}); }catch(e){} const inp = el.querySelector('.pe-dt'); if(inp) setTimeout(() => { try{ inp.focus({preventScroll: true}); }catch(e){} }, 250); }
        return; }
      rows.sort((a, b) => (faToDate(a.date) - faToDate(b.date)) || (a._i - b._i));
      const values = pathToValues(kind, row, rows.map(x => ({to: x.to, date: x.date, by: x.by, ex: x.ex})));
      /* ابلاغ، موعد، مسئول */
      { const g = c => { const el = bg.querySelector(c); return el ? el.value.trim() : null; };
        const se = g('.pe-sent'), du = g('.pe-due'), ow = g('.pe-own');
        const kS = kind === 'minute' ? 'تاریخ صورتجلسه' : 'تاریخ ارسال', kD = kind === 'minute' ? 'تاریخ اقدام' : 'موعد اتمام';
        if(se !== null){ const v = se ? normDate(se) : ''; if(se && !v){ note.textContent = 'تاریخ ابلاغ نامعتبر است.'; return; } if(v !== (normDate(exact(row, kS) || '') || '')) values[kS] = v; }
        if(du !== null){ const v = du ? normDate(du) : ''; if(du && !v){ note.textContent = 'موعد نامعتبر است.'; return; } if(v !== (normDate(exact(row, kD) || '') || '')) values[kD] = v; }
        if(ow !== null && ow !== String(pick(row, AD_OWNER[kind] || ['مسئول']) || '')) values['مسئول'] = ow; }
      /* دورهای بررسی داخلی: دورهای بسته در تاریخچه بازنویسی می‌شوند؛ دور جاری در ستون مسئولین و تأییدکنندگان */
      { const rdEls = Array.from(bg.querySelectorAll('.pe-rd'));
        if(bg.__openDel){ values['rvWho'] = ''; values['rvDone'] = ''; }
        if(!rdEls.length && bg.querySelector('.pe-rds')) values['rvStageLog'] = values['rvStageLog'].filter(e => !(e && (e.type === 'rv-round' || (bg.__openDel && e.type === 'rv-start'))));
        if(rdEls.length){
          const split = v => String(v || '').split(/[،,|]/).map(x => x.trim()).filter(Boolean);
          const closed = [], log = values['rvStageLog'];
          let bad = '';
          rdEls.forEach((el, i) => {
            const who = split(el.querySelector('.pe-rw').value), done = split(el.querySelector('.pe-rdn').value);
            const f0 = el.querySelector('.pe-rf').value.trim(), t0 = el.querySelector('.pe-rt').value.trim();
            const from = f0 ? normDate(f0) : '', to = t0 ? normDate(t0) : '';
            if((f0 && !from) || (t0 && !to)) bad = 'تاریخ دور ' + toFa(i + 1) + ' نامعتبر است.';
            if(el.dataset.open){
              values['rvWho'] = who.join('|'); values['rvDone'] = done.filter(d => who.some(w => nameKey(w) === nameKey(d))).join('|');
              if(from) values['rvISent'] = from;
              if(to) values['rvIOk'] = to;
              /* شروع دور جاری در تاریخچه هم همان تاریخ */
              for(let q = log.length - 1; q >= 0; q--) if(log[q] && log[q].type === 'rv-start'){ if(from) log[q] = Object.assign({}, log[q], {date: from, who}); break; }
            }else closed.push({type:'rv-round', n: i + 1, who, done, from, to, days: (from && to) ? faDiff(from, to) : null, fix: activeUserName()});
          });
          if(bad){ note.textContent = bad; return; }
          values['rvStageLog'] = log.filter(e => !(e && e.type === 'rv-round')).concat(closed);
        } }
      sv.disabled = true; note.textContent = '';
      const ok = await sendAction({action:'update', target:kind, id:id, values:values});
      sv.disabled = false;
      if(!ok){ note.textContent = lastServerError || 'ذخیره نشد؛ دوباره تلاش کنید.'; lastServerError = ''; return; }
      bg.remove();
      clearNetCache();
      try{ window.__admMarkEdited && window.__admMarkEdited(kind, id); }catch(e){}
      showDialog('ok','مسیر اصلاح شد','مسیر گردش و وضعیت فعلی («' + values['وضعیت رسیدگی'] + '») ذخیره شد.');
      setTimeout(() => { try{ loadAdmin(); }catch(e){} try{ if(typeof loadTasks === 'function') loadTasks(); }catch(e){} }, 400);
    });
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-pathedit]');
    if(!b) return;
    e.preventDefault(); e.stopPropagation();
    if(!can('adm.path')){ showDialog('warn','اجازه ندارید','ویرایش مسیر گردش فقط برای ادمین است.'); return; }
    openPathEditor(b.dataset.pkind, b.dataset.pathedit);
  }, true);

