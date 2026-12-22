  /* ====== سند طراحی: الان دست کیست؟ ======
     هر مرحلهٔ گردش ثبت می‌کند سند نزد کدام طرف است — داخل پروژه (با نام
     نفر)، مشاور، کارفرما یا پیمانکار — تا روی نمودار، کارت و لیست فعالیت
     معلوم باشد توپ در زمین کیست و چند روز آنجا مانده. */
  const DS_SIDES = [{k:'in', t:'داخل پروژه', c:'i'}, {k:'cons', t:'مشاور', c:'cons'}, {k:'emp', t:'کارفرما', c:'emp'}, {k:'ctr', t:'پیمانکار', c:'p'}];
  const dsSideOf = k => DS_SIDES.find(x => x.k === k) || null;
  /* پایان گردش: فقط تأییدها (A، B، IFC)؛ «نیاز به اصلاح» و «رد» یعنی سند دست کسی است */
  const dsDone = st => ['تأیید شده','تأیید مشروط','برای اجرا','کنسل شده'].indexOf(st) !== -1;
  function dsDefSide(st, r){
    if(dsDone(st)) return '';
    if(st === 'دریافت' || st === 'در حال بررسی') return 'in';
    if(st === 'نزد مشاور/کارفرما'){ try{ const ds = window.pjDesignSide && window.pjDesignSide(); if(ds === 'emp') return 'emp'; }catch(e){} return 'cons'; }
    const o = String(pick(r || {},AD.dOrigin) || '');
    return o === 'پیمانکار' ? 'ctr' : o === 'کارفرما' ? 'emp' : o === 'مشاور' ? 'cons' : 'in';
  }
  /* سمتِ ثبت‌شده، یا برای سابقهٔ قدیمی حدس از روی مرحله */
  const dsSideAt = (x, r) => (x && x.side) ? x.side : dsDefSide(x && x.st, r);
  const dsHolderShort = (x, r) => { const sd = dsSideOf(dsSideAt(x, r)); if(!sd) return ''; return x.at || (sd.k === 'in' ? (x.by || String(pick(r || {}, AD_OWNER.design) || '').trim() || 'داخل') : sd.t); };
  const dsHolderTxt = (x, r) => { const sd = dsSideOf(dsSideAt(x, r)); if(!sd) return ''; if(!x.at) return sd.t;
    if(sd.k === 'in') return x.at;
    let lb = sd.t; try{ if(sd.k !== 'emp'){ const d = ctrDiscOf(x.at); if(d) lb += ' ' + d; } }catch(e){}
    return x.at + ' (' + lb + ')'; };
  /* نام نگه‌دارنده، قابل کلیک: نفر داخل پروژه پروفایل خودش، مشاور و
     کارفرما و پیمانکار پروندهٔ طرف (با اطلاعات تماس، یادداشت و نظرات) */
  function dsHolderLink(side, at, txt){
    const nm = at || (side === 'emp' ? 'کارفرما' : '');
    if(!nm) return esc(txt);
    return side === 'in'
      ? '<button type="button" class="ds-hl person" data-person="' + esc(nm) + '">' + esc(txt) + '</button>'
      : '<button type="button" class="ds-hl" data-hrprof="' + esc(nm) + '" title="پروندهٔ ' + esc(nm) + '">' + esc(txt) + '</button>';
  }
  /* فایل‌های هر ویرایش (Rev) در همان ویرایش ذخیره می‌شود (link)؛ سند قدیمی
     که فایلش روی خودِ سند است، آن فایل‌ها مال ویرایش جاری حساب می‌شود */
  function dsRevFiles(r, revs, ri){
    const rv = revs[ri]; if(!rv) return '';
    if(rv.link) return rv.link;
    if(ri === revs.length - 1 && !revs.some(x => x.link)) return pick(r,AD.link) || '';
    return '';
  }
  /* خلاصهٔ همهٔ ویرایش‌ها روی کارت: هر Rev یک ردیف با تاریخ، نتیجه، مدت گردش
     و فایل‌هایش (دانلود مستقیم)، و دکمهٔ آپلود برای کسی که اجازه دارد */
  /* فهرست سادهٔ ویرایش‌ها: هر Rev یک ردیف کوتاه با نتیجه و فایل‌هایش، دانلود با یک
     زدن؛ جزئیات گردش در «جزئیات» بالای کارت است */
  /* ====== ویرایش‌های سند طراحی: خط زمان ======
     هر ویرایش یک کارت روی خط زمان (تازه‌ترین بالا): سرتیتر (شماره، نتیجه، تاریخ، روزشمار گردش، اصلاح)،
     شرح کامل در سطر خودش و فایل‌ها به‌صورت تراشه با نام. */
  function dsRevListHtml(r, revs, editable, id){
    const I = p => svgIc(p, 2);
    const EXT_K = extKind;
    const n = revs.length;
    const cards = revs.map((rv, ri) => {
      const last = ri === n - 1, isCur = last && !rv.sup;
      const fin = (rv.log || []).slice().reverse().find(y => y && dsIsFinal(y.st));
      const tone = fin ? dsTone(fin.st) : (isCur ? 'open' : 'old');
      const fl = attachList(dsRevFiles(r, revs, ri));
      const note = String(rv.note || '').trim();
      let segs = [], tot = null; try{ segs = dsSegs(rv, isCur).filter(x => x.days != null && x.days > 0 && !dsIsFinal(x.st)); tot = dsCycleDays(rv, isCur); }catch(e){}
      const flow = (function(){ try{ return dsFlowHtml(rv, isCur, msHeadHtml('گردش Rev ' + toFa(rv.rev), '', '', tot != null ? toFa(tot) + ' روز' : '')); }catch(e){ return ''; } })();
      const sum = segs.reduce((a2, x) => a2 + x.days, 0) || 1;
      const chart = (flow || segs.length) ? '<div class="dzl-fl">'
          + (segs.length ? '<div class="dzl-bar">' + segs.map(x => '<i class="t-' + dsTone(x.st) + (x.open ? ' live' : '') + '" style="width:' + (x.days / sum * 100).toFixed(1) + '%" title="' + esc(x.st + ': ' + toFa(x.days) + ' روز') + '"><span>' + toFa(x.days) + '</span></i>').join('') + '</div>'
              + '<div class="dsc-leg"><span><i class="t-info"></i>بررسی داخلی</span><span><i class="t-ext"></i>نزد مشاور/کارفرما</span><span><i class="t-bad"></i>اصلاح</span></div>' : '')
          + (flow ? '<div class="dz-flow">' + flow + '</div>' : '') + '</div>' : '';
      const dt = rv.date || (rv.log && rv.log[0] && rv.log[0].d) || '';
      const st = fin ? '<span class="dz2-st t-' + tone + '" title="' + esc(fin.st) + '">' + esc(DS_CODE[fin.st] || fin.st) + '<small>' + esc(fin.st) + '</small></span>'
               : isCur ? '<span class="dz2-st t-open">جاری</span>' : (rv.sup ? '<span class="dz2-st t-old">جایگزین‌شده</span>' : '');
      const chBtn = chart ? '<button type="button" class="dz2-b dzl-ch" data-dzlch="1" title="نمودار گردش Rev ' + esc(rv.rev) + '" aria-label="نمودار گردش Rev ' + esc(rv.rev) + '">'
          + I('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>') + (tot != null ? '<span>' + toFa(tot) + ' روز</span>' : '') + '</button>' : '';
      const upBtn = (editable && id) ? '<button type="button" class="dz2-b dz2-up" data-dsfiles="' + esc(id) + '" data-dsri="' + ri + '" title="اصلاح Rev ' + esc(rv.rev) + ' — شرح و فایل‌ها" aria-label="اصلاح Rev ' + esc(rv.rev) + '">'
          + I('<path d="M4 20h4L18.5 9.5a2.1 2.1 0 00-3-3L5 17v3z"/><path d="M13.5 6.5l3 3"/>') + '<span>اصلاح</span></button>' : '';
      const drg = (editable && id && n > 1) ? ' draggable="true" data-dsdrag="' + esc(id) + '" data-dsri="' + ri + '"' : '';
      const files = fl.length
        ? '<div class="dz2-files">' + fl.slice(0, 6).map(f => '<span class="dz2-f k-' + EXT_K(f.ext) + '" role="button" tabindex="0" data-admdl="' + esc(f.full) + '" data-admttl="' + esc('Rev ' + rv.rev + ' — ' + (f.name || '')) + '" title="' + esc('نمایش و دانلود ' + (f.name || '')) + '">'
              + '<i>' + esc(String(f.ext || 'file').toUpperCase().slice(0, 4)) + '</i><span>' + esc(f.name || 'فایل') + '</span></span>').join('')
            + (fl.length > 6 ? '<span class="dz2-f more" role="button" tabindex="0" data-admdl="' + esc(fl.map(a2 => a2.full).join('\n')) + '" data-admttl="' + esc('Rev ' + rv.rev) + '">+' + toFa(fl.length - 6) + '</span>' : '')
            + (fl.length > 1 ? '<span class="dz2-all" role="button" tabindex="0" data-admdl="' + esc(fl.map(a2 => a2.full).join('\n')) + '" data-admttl="' + esc('Rev ' + rv.rev) + '">' + I('<path d="M12 5v10M8 11.5l4 4 4-4M6.5 19.5h11"/>') + 'همهٔ ' + toFa(fl.length) + ' فایل</span>' : '')
          + '</div>'
        : '<div class="dz2-files none">' + ((editable && id) ? '<button type="button" class="dz2-addf" data-dsfiles="' + esc(id) + '" data-dsri="' + ri + '">' + I('<path d="M12 5v14M5 12h14"/>') + 'افزودن فایل</button>' : '<span>بدون فایل</span>') + '</div>';
      return '<div class="dzl-w dz2-r t-' + tone + (last ? ' cur' : '') + '"' + drg + '>'
        + '<span class="dz2-dot" aria-hidden="true"></span>'
        + '<div class="dz2-c">'
        +   '<div class="dz2-top">'
        +     (drg ? '<span class="dzl-grip" aria-hidden="true" title="برای جابه‌جایی بکشید">⋮⋮</span>' : '')
        +     '<bdi class="dz2-rv" dir="ltr">Rev ' + esc(rv.rev) + '</bdi>' + st
        +     (dt ? '<span class="dz2-dt">' + esc(toFa(admDate(dt))) + '</span>' : '')
        +     '<span class="dz2-sp"></span>' + chBtn + upBtn
        +   '</div>'
        +   (note ? '<div class="dz2-dsc">' + esc(note) + '</div>' : ((editable && id) ? '<button type="button" class="dz2-dsc add" data-dsfiles="' + esc(id) + '" data-dsri="' + ri + '">+ افزودن شرح</button>' : ''))
        +   files
        + '</div>'
        + chart + '</div>';
    }).reverse();
    const addPast = (editable && id) ? '<button type="button" class="dzl-add dz2-past" data-dspast="' + esc(id) + '">' + I('<path d="M12 5v14M5 12h14"/>') + '<span>افزودن ویرایش قبلی (سابقه)</span></button>' : '';
    return '<div class="dzl-box dz2">'
      + '<div class="dz2-h"><b>ویرایش‌ها</b><small>' + toFa(n) + ' ویرایش' + (n ? ' · تازه‌ترین بالا' : '') + '</small></div>'
      + '<div class="dz2-tl">' + cards.join('') + '</div>' + addPast + '</div>';
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-dzfull]'); if(!b) return;
    e.preventDefault(); e.stopPropagation();
    const c = b.closest('.dz-fdc'); if(!c) return;
    const full = b.dataset.dzfull === '1';
    const sm = c.querySelector('.dz-fsum'), fl = c.querySelector('.dz-ffull');
    if(sm) sm.hidden = full; if(fl) fl.hidden = !full;
  }, true);
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-dzfd]'); if(!b) return;
    e.preventDefault(); e.stopPropagation();
    const c = b.closest('.dz-panel') && b.closest('.dz-panel').querySelector('.dz-fdc'); if(!c) return;
    c.hidden = !c.hidden; b.classList.toggle('on', !c.hidden);
  }, true);
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-dzlch]'); if(!b) return;
    e.preventDefault(); e.stopPropagation();
    const w = b.closest('.dzl-w'); if(!w) return;
    const on = w.classList.toggle('fo'); b.classList.toggle('on', on);
  }, true);
  /* قدمِ بعدیِ معمول برای هر مرحله: روی دکمهٔ اصلی کارت نوشته می‌شود */
  function dsNextOf(st){
    switch(st){
      case 'دریافت': return {st:'در حال بررسی', t:'شروع بررسی'};
      case 'در حال بررسی': return {st:'نزد مشاور/کارفرما', t:'ارسال برای مشاور'};
      case 'نزد مشاور/کارفرما': return {st:'', t:'ثبت نتیجهٔ بررسی'};
      case 'نیاز به اصلاح': case 'رد شده': return {rev:true, t:'دریافت ویرایش اصلاحی'};
      case 'تأیید مشروط': case 'تأیید شده': return {st:'برای اجرا', t:'صدور برای اجرا'};
      default: return null;
    }
  }
  function dsHolderNow(r){
    try{
      const revs = dsRevsOf(r), cur = revs[revs.length - 1];
      const L = (cur.log || []).filter(x => x && x.st);
      const last = L[L.length - 1]; if(!last || dsDone(last.st)) return null;
      const side = dsSideAt(last, r); if(!side) return null;
      const d = last.d ? daysSince(last.d) : null;
      /* داخل پروژه بدون نام نگه‌دارنده: مسئول پرونده، وگرنه کسی که این مرحله را ثبت کرده */
      const at = last.at || (side === 'in' ? (String(pick(r, AD_OWNER.design) || '').trim() || last.by || '') : '');
      return {side, at, st: last.st, d: last.d || '', days: (d != null && d >= 0) ? d : null, txt: last.at ? dsHolderTxt(last, r) : (at || dsHolderTxt(last, r))};
    }catch(e){ return null; }
  }

  /* گردش یک ویرایش، با همان خط زمانی کارت‌های دفتر فنی (msTrackHtml) */
  const DS_K = {'دریافت':'n', 'در حال بررسی':'i', 'نزد مشاور/کارفرما':'c', 'نیاز به اصلاح':'bad',
                'تأیید مشروط':'ok', 'تأیید شده':'ok', 'برای اجرا':'ok', 'رد شده':'bad'};
  function dsTrackItems(rev, isCur){
    const L = (rev.log || []).filter(x => x && x.st);
    if(!L.length) return null;
    const today = todayShamsi();
    const lastSt = L[L.length - 1].st;
    const open = isCur && !rev.sup && !dsDone(lastSt);
    const kOf = x => { const sd = dsSideOf(dsSideAt(x, rev.__r)); return dsDone(x.st) ? (DS_K[x.st] || 'ok') : (sd ? sd.c : (DS_K[x.st] || 'i')); };
    const pts = L.map((x, i) => {
      const h = dsHolderTxt(x, rev.__r);
      /* نفرِ داخل پروژه عکسش روی نقطه است؛ بقیه «نزد …» زیر تاریخ */
      /* «دریافت»: سند از طراح رسیده؛ چهرهٔ ثبت‌کننده (که سند را تنظیم کرده) جای گیرنده نمی‌نشیند */
      const ava = (dsSideAt(x, rev.__r) === 'in' && x.at && !(i === 0 && x.st === 'دریافت' && nameKey(x.at) === nameKey(x.by || ''))) ? x.at : '';
      const from0 = (i === 0 && x.st === 'دریافت') ? String(pick(rev.__r || {}, AD.dParty) || '').trim() : '';
      return {k: kOf(x), t: x.lbl || (x.st + (DS_CODE[x.st] ? ' · ' + DS_CODE[x.st] : '')), d: x.d || '',
        rej: x.st === 'نیاز به اصلاح' || x.st === 'رد شده', ava, note: x.note || '', who: x.by || '',
        sub: from0 && !ava ? 'از ' + esc(ctrCanon(from0)) : ((!ava && h) ? dsHolderLink(dsSideAt(x, rev.__r), x.at || '', dsHolderShort(x, rev.__r)) : ''), last: !open && i === L.length - 1, st: x.st};
    });
    if(open){ const lx = L[L.length - 1]; const h = dsHolderShort(lx, rev.__r); pts.push({k: kOf(lx), t:'امروز', d:'', now:true, isToday:true, txt: h || lastSt, st: lastSt}); }
    const items = [];
    pts.forEach((x, i) => {
      if(i){
        const prev = pts[i - 1];
        const a = prev.d, b = x.d || (x.isToday ? today : '');
        const g = (a && b) ? faDiff(a, b) : null;
        const ln = {ln:true, a: prev.k, b: x.k, live: !!x.isToday, from: a, to: b};
        ln.w = (g != null && g >= 0) ? g : 1.2;
        if(g != null && g >= 0){
          ln.em = toFa(g) + ' روز' + (x.isToday ? ' تاکنون' : '');
          const lim = DS_STAGE_LIM[prev.st];
          if(lim) ln.tone = g > lim[1] ? 'bad' : (g > lim[0] ? 'warn' : '');
        }
        items.push(ln);
      }
      items.push(x);
    });
    return {items, open, lastSt};
  }
  function dsFlowHtml(rev, isCur, head){
    const T = dsTrackItems(rev, isCur);
    if(!T) return '';
    return msTrackHtml(head || msHeadHtml('Rev ' + toFa(rev.rev) + (rev.sup ? ' · جایگزین‌شده' : ''), '', '', ''), T.items, 'ds-ms');
  }
  /* گردش کل سند، مثل صورت وضعیت و قرارداد: همهٔ ویرایش‌ها پشت سر هم روی یک خط؛
     هر ویرایش تازه با «Rev N» شروع می‌شود */
  let dzAllMode = (function(){ try{ return localStorage.getItem('siteLogM.dzAll') || ''; }catch(e){ return ''; } })();
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-dzam]'); if(!b) return;
    e.preventDefault();
    dzAllMode = b.dataset.dzam; try{ localStorage.setItem('siteLogM.dzAll', dzAllMode); }catch(err){}
    document.querySelectorAll('.dz-all').forEach(x => { x.dataset.m = dzAllMode; x.querySelectorAll('[data-dzam]').forEach(y => y.classList.toggle('on', y.dataset.dzam === dzAllMode)); });
  });
  function dsAllFlowHtml(r, revs, compact){
    if(!revs.length) return '';
    const cur = revs[revs.length - 1], log = [];
    revs.forEach((rv, ri) => {
      let L = (rv.log || []).filter(x => x && x.st);
      /* خلاصه: هر ویرایش قبلی فقط «شروع» و «نتیجه»؛ ویرایش جاری کامل */
      if(compact && ri < revs.length - 1 && L.length > 2) L = [L[0], L[L.length - 1]];
      L.forEach((x, i) => {
        const y = Object.assign({}, x);
        if(i === 0 && revs.length > 1) y.lbl = 'Rev ' + toFa(rv.rev) + (x.st === 'دریافت' ? '' : ' · ' + x.st);
        log.push(y);
      });
    });
    const all = {rev: cur.rev, sup: cur.sup, log};
    try{ Object.defineProperty(all, '__r', {value: r, enumerable: false, configurable: true}); }catch(e){}
    const first = log[0] && log[0].d, end = (dsDone((log[log.length - 1] || {}).st) && log[log.length - 1].d) || todayShamsi();
    const tot = first ? faDiff(first, end) : null;
    return dsFlowHtml(all, true, msHeadHtml('گردش کل سند' + (revs.length > 1 ? ' · ' + toFa(revs.length) + ' ویرایش' : ''), '', '', tot != null && tot >= 0 ? toFa(tot) + ' روز' : ''));
  }
  /* ====== نمودار گردش سند طراحی v2 ======
     هر ویرایش یک ردیف؛ هر مرحله یک کارت کوچک (وضعیت، تاریخ، نزد چه کسی) و
     بین مرحله‌ها رابطی با روزهای ماندن در آن مرحله — قرمز اگر از سقف مجاز
     (`DS_STAGE_LIM`) گذشته؛ مرحلهٔ باز «تاکنون N روز» و تپنده است. */

  /* ====== CRS — جدول رسیدگی به نظرات بررسی هر سند طراحی ======
     هر نظر مشاور/کارفرما/مدیریت پروژه یک ردیف: ویرایشی که در آن داده شد، متن، پاسخ طراح و وضعیت (باز، پاسخ داده، بسته).
     نظرهای باز ویرایش‌های قبل در ویرایش جاری می‌مانند تا بسته شوند. خروجی CSV برای ارسال به طراح. lists «نظرات بررسی طراحی» شناسه = شناسهٔ سند. */
  const CRS_K = 'نظرات بررسی طراحی';
  const CRS_SIDES = [['cons', 'مشاور'], ['emp', 'کارفرما'], ['pm', 'تیم مدیریت پروژه'], ['des', 'طراح']];
  const CRS_ST = {open: 'باز', ans: 'پاسخ داده', closed: 'بسته'};
  let crsLoaded = false, crsBusy = false, crsAnsOpen = '';
  const crsGet = id => (((fxC.get(CRS_K) || []).find(x => x.id === id) || {}).o || {items: []});
  const crsCanClose = () => { try{ return canAny('write.adm', 'doc.design.all'); }catch(e){ return false; } };
  /* طرفِ ثبت‌کننده خودکار از جایگاه همان نفر در چارت سازمانی — کسی نمی‌تواند به نام طرف یا شخص دیگری نظر بگذارد.
     طراح (سمت در واحد «طراحی» یا نام سمت شامل «طراح») پاسخ می‌دهد و نظر بررسی نمی‌گذارد؛ پیمانکار هیچ‌کدام. */
  function crsMySide(){
    const me = activeUserName(); let I = {}; try{ I = ogPersonInfo(me) || {}; }catch(e){}
    const rl = String(I.rl || ''), dept = String((I.pos && I.pos.dept) || '');
    if(/طراح/.test(rl) && !/مدیر طراحی|مسئول طراحی/.test(rl) || (dept === 'طراحی' && !/مدیر|مسئول/.test(rl))) return 'des';
    let side = I.side || 'pm'; try{ if(isAdminUser()) side = 'pm'; }catch(e){}
    return side === 'emp' || side === 'own' ? 'emp' : side === 'cons' ? 'cons' : side === 'pm' ? 'pm' : '';
  }
  const crsMyPos = () => { try{ return String(roleOf(activeUserName()) || '').trim(); }catch(e){ return ''; } };
  const crsCanReview = () => { const s = crsMySide(); return s === 'cons' || s === 'emp' || s === 'pm'; };
  const crsCanAnswer = () => { try{ return crsMySide() === 'des' || canAny('doc.design.all'); }catch(e){ return false; } };
  function crsHtml(id, rev){
    const D = crsGet(id), L = D.items || [], open = L.filter(x => x.st !== 'closed').length;
    const lb = s => (CRS_SIDES.find(x => x[0] === s) || [s, s])[1];
    return '<div class="crs-h"><b>نظرات بررسی (CRS)</b><span class="crs-n' + (open ? ' on' : '') + '">' + (L.length ? toFa(open) + ' باز از ' + toFa(L.length) : 'هنوز نظری ثبت نشده') + '</span>'
      + (L.length ? '<button type="button" class="mini" data-crscsv="' + esc(id) + '">خروجی CSV</button>' : '') + '</div>'
      + (L.length ? '<div class="crs-l">' + L.map((x, i) => '<div class="crs-r st-' + x.st + '">'
          + '<span class="crs-i">' + toFa(i + 1) + '</span>'
          + '<div class="crs-b"><div class="crs-m"><em>Rev ' + esc(toFa(x.rev)) + '</em>' + (String(x.rev) !== String(rev) && x.st !== 'closed' ? '<em class="carry">مانده از ویرایش قبل</em>' : '') + '<u>' + esc(lb(x.side)) + (x.pos ? ' (' + esc(x.pos) + ')' : '') + (x.by ? ' · ' + esc(x.by) : '') + (x.d ? ' · ' + esc(toFa(x.d)) : '') + '</u><i class="crs-s">' + CRS_ST[x.st] + '</i></div>'
          +   '<p>' + esc(x.t) + '</p>'
          +   (x.r ? '<div class="crs-a"><u>پاسخ طراح' + (x.rb ? ' · ' + esc(x.rb) : '') + (x.rd ? ' · ' + esc(toFa(x.rd)) : '') + '</u><p>' + esc(x.r) + '</p></div>' : '')
          +   (crsAnsOpen === id + ':' + i ? '<div class="crs-ab"><textarea data-crsanstx="' + i + '" rows="2" placeholder="پاسخ طراح…">' + esc(x.r || '') + '</textarea><span><button type="button" class="mini go" data-crsanssave="' + i + '">ثبت پاسخ</button><button type="button" class="mini" data-crsanscancel="1">انصراف</button></span></div>' : '')
          +   '<div class="crs-act">' + (x.st !== 'closed' && crsCanAnswer() && crsAnsOpen !== id + ':' + i ? '<button type="button" data-crsans="' + i + '">' + (x.r ? 'اصلاح پاسخ' : 'پاسخ') + '</button>' : '')
          +     ((crsCanClose() || (x.by && nameKey(x.by) === nameKey(activeUserName()))) ? (x.st !== 'closed' ? '<button type="button" data-crsclose="' + i + '">بستن' + (x.r ? '' : ' بی‌پاسخ') + '</button>' : '<button type="button" data-crsopen="' + i + '">بازگشایی</button>') : '')
          +     (x.st === 'open' && !x.r && x.by && nameKey(x.by) === nameKey(activeUserName()) ? '<button type="button" class="dng" data-crsdel="' + i + '">حذف</button>' : '') + '</div>'
          + '</div></div>').join('') + '</div>' : '')
      + (crsCanReview()
        ? '<div class="crs-add"><div class="crs-me">' + avatarHtml(activeUserName(), 'xs', true) + '<span>نظر شما به‌عنوان <b>' + esc(lb(crsMySide())) + '</b>' + (crsMyPos() ? ' (' + esc(crsMyPos()) + ')' : '') + ' · ' + esc(activeUserName()) + '</span></div>'
          + '<textarea data-crstxt="1" rows="2" placeholder="نظر تازه برای Rev ' + esc(toFa(rev)) + ' — هر نظر جدا (Enter + Shift برای خط تازه)"></textarea><button type="button" class="mini go" data-crsadd="1">افزودن نظر</button></div>'
        : '<p class="crs-note">' + (crsMySide() === 'des' ? 'شما طراح این سند هستید: به نظرها پاسخ دهید.' : 'نظر بررسی را مشاور، کارفرما و مدیریت پروژه ثبت می‌کنند.') + '</p>');
  }
  function crsPaintAll(){
    const B = document.querySelectorAll('.crs[data-crs]'); if(!B.length) return;
    if(!crsLoaded){ if(crsBusy) return; crsBusy = true; fxList(CRS_K, true).then(() => { crsLoaded = true; }).catch(() => { crsLoaded = true; }).finally(() => { crsBusy = false; crsPaintAll(); }); return; }
    B.forEach(b => { const h = crsHtml(b.dataset.crs, b.dataset.crsrev); const ae = document.activeElement, typing = ae && b.contains(ae) && /^(TEXTAREA|INPUT|SELECT)$/.test(ae.tagName) && String(ae.value || '').trim(); if(b.__h !== h && !typing){ b.__h = h; b.innerHTML = h; } });
  }
  uiSync(crsPaintAll, 3000);
  async function crsSave(id, D, box){ try{ await fxPut(CRS_K, id, D); }catch(e){ showDialog('err', 'ثبت نشد', friendlyErr(e)); } if(box){ box.__h = ''; } crsPaintAll(); }
  document.addEventListener('click', async e => {
    const box = e.target.closest && e.target.closest('.crs[data-crs]'); if(!box) return;
    const id = box.dataset.crs, rev = box.dataset.crsrev, D = JSON.parse(JSON.stringify(crsGet(id))); D.items = D.items || [];
    const me = activeUserName(), t0 = todayShamsi();
    if(e.target.closest('[data-crsadd]')){ const ta = box.querySelector('[data-crstxt]'), tx = String(ta.value || '').trim(); if(!tx) return;
      if(!crsCanReview()) return; const side = crsMySide();
      tx.split(/\n\s*\n/).map(x => x.trim()).filter(Boolean).forEach(t => D.items.push({rev, side, pos: crsMyPos(), by: me, d: t0, t, st: 'open'}));
      ta.value = ''; box.__h = ''; await crsSave(id, D, box); return; }
    const an = e.target.closest('[data-crsans]'); if(an){ if(!crsCanAnswer()) return; crsAnsOpen = id + ':' + an.dataset.crsans; box.__h = ''; crsPaintAll(); setTimeout(() => { const t = box.querySelector('[data-crsanstx]'); if(t) t.focus(); }, 30); return; }
    if(e.target.closest('[data-crsanscancel]')){ crsAnsOpen = ''; box.__h = ''; crsPaintAll(); return; }
    const as = e.target.closest('[data-crsanssave]'); if(as){ if(!crsCanAnswer()) return; const i = +as.dataset.crsanssave, x = D.items[i]; if(!x) return; const t = box.querySelector('[data-crsanstx]'), v = String((t && t.value) || '').trim();
      if(!v){ needField(t, 'متن پاسخ را بنویسید'); return; } x.r = v; x.rb = me; x.rd = t0; x.st = 'ans'; crsAnsOpen = ''; await crsSave(id, D, box); return; }
    const dl = e.target.closest('[data-crsdel]'); if(dl){ const i = +dl.dataset.crsdel, x = D.items[i]; if(!x || nameKey(x.by || '') !== nameKey(me) || x.r) return; D.items.splice(i, 1); await crsSave(id, D, box); return; }
    const cl = e.target.closest('[data-crsclose]'); if(cl){ const x = D.items[+cl.dataset.crsclose]; if(!x || !(crsCanClose() || nameKey(x.by || '') === nameKey(me))) return; x.st = 'closed'; x.cr = rev; x.cb = me; x.cd = t0; await crsSave(id, D, box); return; }
    const op = e.target.closest('[data-crsopen]'); if(op){ const x = D.items[+op.dataset.crsopen]; if(!x) return; x.st = x.r ? 'ans' : 'open'; delete x.cr; await crsSave(id, D, box); return; }
    const cv = e.target.closest('[data-crscsv]'); if(cv){ const lb = s => (CRS_SIDES.find(x => x[0] === s) || [s, s])[1];
      const rows = [['#', 'Rev', 'از', 'ثبت‌کننده', 'تاریخ', 'نظر', 'پاسخ طراح', 'وضعیت']].concat(D.items.map((x, i) => [i + 1, x.rev, lb(x.side), x.by || '', x.d || '', x.t, x.r || '', CRS_ST[x.st]]));
      const csv = '﻿' + rows.map(r => r.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\r\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], {type: 'text/csv;charset=utf-8'})); a.download = 'CRS-' + id + '.csv'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); return; }
  });
  document.addEventListener('keydown', e => { if(e.key === 'Enter' && !e.shiftKey && e.target && e.target.matches && e.target.matches('.crs [data-crstxt]')){ e.preventDefault(); const b = e.target.closest('.crs').querySelector('[data-crsadd]'); if(b) b.click(); } });
  function dsFlow2Html(r, revs){
    if(!revs || !revs.length) return '';
    const legend = '<div class="df2-leg">' + DS_SIDES.map(x => '<span class="s-' + x.c + '"><i></i>' + x.t + '</span>').join('') + '<span class="lim"><i></i>بیش از مهلت</span></div>';
    const rows = revs.map((rv, ri) => {
      const isCur = ri === revs.length - 1;
      const L = (rv.log || []).filter(x => x && x.st);
      if(!L.length) return '';
      const segs = dsSegs(rv, isCur);
      const steps = L.map((x, i) => {
        const sd = dsSideOf(dsSideAt(x, r)), done = dsDone(x.st), code = DS_CODE[x.st];
        const sg = segs[i] || {}, lim = (DS_STAGE_LIM[x.st] || [])[1], over = sg.days != null && lim && sg.days > lim;
        const who = done ? '' : (function(){ try{ return dsHolderShort(x, r); }catch(e){ return ''; } })();
        const card = '<div class="df2-st t-' + dsTone(x.st) + (done ? ' done' : '') + (sg.open ? ' live' : '') + '" title="' + esc([x.st, x.d ? toFa(admDate(x.d) || x.d) : '', x.by ? 'ثبت: ' + x.by : '', x.note || ''].filter(Boolean).join(' · ')) + '">'
          + '<b>' + (code ? '<em>' + code + '</em>' : '') + esc(x.st) + '</b>'
          + '<small>' + esc(x.d ? toFa(admDate(x.d) || x.d) : '—') + '</small>'
          + (who && sd ? '<span class="df2-who s-' + sd.c + '"><i></i>' + esc(who) + '</span>' : '') + '</div>';
        const link = (i < L.length - 1 || sg.open) ? '<div class="df2-ln' + (over ? ' over' : '') + (sg.open ? ' open' : '') + (sd ? ' s-' + sd.c : '') + '"><span>' + (sg.days != null ? (sg.open ? 'تاکنون ' : '') + toFa(sg.days) + ' روز' : '') + (over ? ' <u>مهلت ' + toFa(lim) + '</u>' : '') + '</span></div>' : '';
        return card + link;
      }).join('') + (segs.length && segs[segs.length - 1].open ? '<div class="df2-st now"><b>امروز</b><small>' + esc(toFa(todayShamsi())) + '</small></div>' : '');
      const cyc = (function(){ try{ return dsCycleDays(rv, isCur); }catch(e){ return null; } })();
      const gap = dsGapDays(revs, ri);
      return (gap != null ? '<div class="df2-gap' + (gap > 30 ? ' bad' : gap > 14 ? ' warn' : '') + '"><i></i><span>اصلاح و ارسال مجدد Rev ' + esc(toFa(rv.rev)) + ' پس از <b>' + toFa(gap) + ' روز</b></span></div>' : '')
        + '<div class="df2-r' + (isCur ? ' cur' : '') + (rv.sup ? ' sup' : '') + '"><div class="df2-k"><b>Rev ' + esc(toFa(rv.rev)) + '</b><small>' + (cyc != null ? 'بررسی ' + toFa(cyc) + ' روز' : '') + (isCur ? ' · جاری' : rv.sup ? ' · جایگزین' : '') + '</small></div><div class="df2-tr">' + steps + '</div></div>';
    }).filter(Boolean);
    if(!rows.length) return '';
    /* کل گردش: از دریافت اول تا پاسخ نهایی آخرین ویرایش (اگر بسته شده)، وگرنه تا امروز */
    const lastRv = revs[revs.length - 1], fin = ((lastRv.log || []).slice().reverse().find(x => x && x.d && dsIsFinal(x.st)) || {}).d;
    const first = ((revs[0].log || []).find(x => x && x.d) || {}).d, tot = first ? faDiff(first, fin || todayShamsi()) : null;
    const S = dsTimeSummary(revs);
    const kpi = '<div class="df2-kpi"><span><u>کل گردش</u><b>' + (tot != null && tot >= 0 ? toFa(tot) + ' روز' : '—') + '</b></span>'
      + '<span><u>در بررسی</u><b>' + toFa(S.rv) + ' روز</b><small>' + (S.avgR != null ? 'میانگین ' + toFa(S.avgR) + ' در هر ویرایش' : '') + '</small></span>'
      + (S.nG ? '<span class="g"><u>اصلاح و ارسال مجدد</u><b>' + toFa(S.gp) + ' روز</b><small>میانگین ' + toFa(S.avgG) + ' · بیشترین ' + toFa(S.mxG) + '</small></span>' : '')
      + '<span><u>ویرایش‌ها</u><b>' + toFa(revs.length) + '</b></span></div>';
    return '<div class="df2"><div class="df2-h"><b>گردش سند</b>' + legend + '</div>' + kpi
      + rows.slice().reverse().join('') + '</div>';
  }
  /* نمودار چرخش همهٔ ویرایش‌ها: هر ویرایش یک نوار، تکه‌ها به نسبت روزهای هر مرحله */
  function dsCycleChartHtml(revs){
    const rows = revs.map((rv, i) => ({rv, cur: i === revs.length - 1, segs: dsSegs(rv, i === revs.length - 1), tot: dsCycleDays(rv, i === revs.length - 1), gap: dsGapDays(revs, i)}));
    const max = Math.max(1, ...rows.map(x => (x.tot || 0) + (x.gap || 0)));
    return '<div class="dsc">' + rows.slice().reverse().map(x => {
      const fin = x.rv.log.slice().reverse().find(y => dsIsFinal(y.st));
      const segs = x.segs.filter(s => s.days != null && s.days > 0 && !dsIsFinal(s.st));
      return '<div class="dsc-r' + (x.cur ? ' cur' : '') + (x.rv.sup ? ' sup' : '') + '">'
        + '<span class="dsc-k">Rev ' + esc(toFa(x.rv.rev)) + '</span>'
        + '<span class="dsc-bar">' + (x.gap ? '<i class="t-gap" style="width:' + (x.gap / max * 100).toFixed(1) + '%" title="' + esc('اصلاح و ارسال مجدد: ' + toFa(x.gap) + ' روز') + '"></i>' : '') + (segs.length ? segs.map(s => '<i class="t-' + dsTone(s.st) + (s.open ? ' live' : '') + '" style="width:' + (s.days / max * 100).toFixed(1) + '%" title="' + esc(s.st + ': ' + toFa(s.days) + ' روز') + '"></i>').join('') : '<i class="t-none" style="width:2%"></i>') + '</span>'
        + '<span class="dsc-v">' + (x.tot != null ? toFa(x.tot) + ' روز' : '—') + (x.gap ? '<small>+' + toFa(x.gap) + ' اصلاح</small>' : '') + '</span>'
        + '<span class="dsc-c ' + (fin ? 't-' + dsTone(fin.st) : 'open') + '">' + (fin ? DS_CODE[fin.st] : (x.rv.sup ? '—' : 'در گردش')) + '</span>'
        + '</div>';
    }).join('')
      + '<div class="dsc-leg"><span><i class="t-gap"></i>اصلاح و ارسال مجدد (نزد طراح)</span><span><i class="t-info"></i>بررسی داخلی</span><span><i class="t-ext"></i>نزد مشاور/کارفرما</span><span><i class="t-bad"></i>اصلاح</span></div>'
      + '</div>';
  }
  const DS_DISC_C = {'معماری':'#6d5bb5', 'سازه':'#b0632f', 'تأسیسات مکانیکی':'#2a8a86', 'تأسیسات الکتریکال':'#b8860b', 'محوطه':'#3f7a52', 'نما':'#2f6f8f'};
  const dsDiscColor = d => { if(DS_DISC_C[d]) return DS_DISC_C[d]; let h = 0; String(d || '').split('').forEach(ch => { h = (h * 31 + ch.charCodeAt(0)) % 360; }); return 'hsl(' + h + ' 45% 42%)'; };
  /* ====== کارت سند طراحی v3 ======
     بالا: شمارهٔ مدرک، ویرایش، رشته و وضعیت. بعد یک جمله: سند الان دست کیست و
     چند روز. بعد مشخصات به شکل جدول کوچک، دو دکمهٔ هم‌اندازه، و خط گردش. */
  /* محتوای «جزئیات بیشتر» سند طراحی: مشخصات، یادداشت و ویرایش‌های قبلی */
  function dsMoreHtml(r, owner){
    try{
      const revs = dsRevsOf(r);
      revs.forEach(x => { try{ Object.defineProperty(x, '__r', {value: r, enumerable: false, configurable: true}); }catch(e){} });
      const cur = revs[revs.length - 1], old = revs.slice(0, -1).reverse();
      const st = (function(){ const L = (cur.log || []).filter(x => x && x.st); return L.length ? L[L.length - 1].st : (pick(r,AD.dStatus) || ''); })();
      const first = revs[0] && revs[0].log[0] && revs[0].log[0].d, tot = first ? faDiff(first, todayShamsi()) : null;
      const kv = [], add = (k, v) => { if(v) kv.push('<div class="dz-kv"><dt>' + k + '</dt><dd>' + v + '</dd></div>'); };
      add('نوع', esc(pick(r,AD.dType) || ''));
      const party = pick(r,AD.dParty);
      add('طراح', party ? '<button type="button" class="dz-lk" data-hrprof="' + esc(party) + '">' + esc(party) + '</button>' : '');
      add('از طرف', esc(pick(r,AD.dOrigin) || ''));
      if(pick(r,AD.dFloor)){ const fl = pick(r,AD.dFloor); add('طبقه', '<button type="button" class="dz-lk" data-flr="' + esc(fl) + '">' + esc(fl === 'ALL' ? 'کل ساختمان' : (floorLabel(fl) || fl)) + '</button>'); }
      add('محل جزء', esc(pick(r,AD.dZone) || ''));
      const dueRaw = pick(r,AD.due);
      if(dueRaw){ const dl = daysSince(dueRaw), late = dl != null && dl > 0 && !dsDone(st); add('موعد', '<span class="' + (late ? 'dz-late' : '') + '">' + esc(toFa(admDate(dueRaw))) + '</span>' + (late ? '<small class="dz-late">' + faDur(dl) + ' گذشته</small>' : '')); }
      if(tot != null && tot >= 0) add('از دریافت اول', faDur(tot));
      if(owner) add('مسئول پرونده', esc(owner));
      return '<div class="dz-moreb">'
        + (kv.length ? '<dl class="dz-grid">' + kv.join('') + '</dl>' : '')
        + (true ? '' : '<div class="dz-hist"><b>گردش هر ویرایش</b>'
            + '<div class="dz-ov cur"><span class="dz-ovt">Rev ' + esc(toFa(cur.rev)) + ' · جاری</span><div class="dz-flow">'
            + (function(){ try{ const cyc = dsCycleDays(cur, true); return dsFlowHtml(cur, true, msHeadHtml('گردش ویرایش ' + toFa(cur.rev), '', '', cyc != null ? toFa(cyc) + ' روز' : '')); }catch(e){ return ''; } })()
            + '</div></div>'
        + (old.length ? '<div class="dz-hist-old">'
            + old.map(rv => {
                return '<div class="dz-ov"><span class="dz-ovt">Rev ' + esc(toFa(rv.rev)) + (rv.date ? ' · ' + esc(toFa(admDate(rv.date))) : '') + '</span>'
                  + dsFlowHtml(rv, false) + '</div>' + (rv.note ? '<p class="dz-note"><u>یادداشت Rev ' + esc(rv.rev) + '</u>' + esc(rv.note) + '</p>' : ''); }).join('')
            + '</div>' : '')
        + '</div>')
        + '</div>';
    }catch(e){ return ''; }
  }
  /* نوار مرحلهٔ سند طراحی، هم‌شکل نوار رسیدگی صورت وضعیت و قرارداد: چهار گام،
     نام مرحله و نگه‌دارنده، روزشمار؛ با لمس، پنجرهٔ «ثبت مرحلهٔ جدید» باز می‌شود */
  const DSB_SEG = ['داخلی', 'مشاور/کارفرما', 'نتیجه', 'اجرا'];
  function dsBarHtml(r, editable, id){
    const revs = dsRevsOf(r), cur = revs[revs.length - 1];
    const L = (cur.log || []).filter(x => x && x.st), st = L.length ? L[L.length - 1].st : (pick(r,AD.dStatus) || '');
    const lane = !st ? -1 : (st === 'برای اجرا' ? 3 : (DS_CODE[st] ? 2 : (st === 'نزد مشاور/کارفرما' ? 1 : 0)));
    const tn = st ? dsTone(st) : '';
    const bad = tn === 'bad', fin = st === 'برای اجرا' || st === 'تأیید شده';
    const segs = DSB_SEG.map((t, i) => '<span class="rfb-s ' + (i < lane ? 'done' : i === lane ? (bad ? 'bad' : fin ? 'done' : 'now') : 'ahead') + '" title="' + t + '"><i></i></span>').join('');
    const tone = bad ? 'bad' : fin ? 'ok' : !st ? 'idle' : 'go';
    const hn = dsHolderNow(r);
    const cap = (hn ? 'نزد ' + hn.txt + ' · ' : '') + (lane >= 0 ? 'مرحلهٔ ' + DSB_SEG[lane] : 'گردش سند');
    const days = hn && hn.days != null ? hn.days : null;
    const lim = hn ? DS_STAGE_LIM[hn.st] : null;
    const lateD = days != null && lim && days > lim[1];
    const nx = dsNextOf(st);
    const main = '<span class="rfb-track">' + segs + '</span>'
      + '<span class="rfb-tx"><u>' + esc(cap) + '</u><b>' + (DS_CODE[st] ? '<i class="dsb-code">' + DS_CODE[st] + '</i>' : '') + esc(st || 'بدون گردش') + '</b></span>'
      + '<span class="dsb-pct" title="پیشرفت مدرک (DCC)"><b>' + toFa(dsPct(r)) + '٪</b></span>'
      + (days != null ? '<span class="rfb-d' + (lateD ? ' late' : '') + '" title="' + toFa(days) + ' روز در این مرحله"><b>' + toFa(days) + '</b>روز</span>' : '')
      + (editable && id ? '<span class="rfb-go" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 6l-6 6 6 6"/></svg></span>' : '');
    const head = (editable && id)
      ? '<button type="button" class="rfb-main" data-dsstep="' + esc(id) + '"' + (nx && nx.st ? ' data-dsto="' + esc(nx.st) + '"' : '') + ' title="ثبت مرحلهٔ جدید' + (nx ? ' — پیشنهاد: ' + esc(nx.t) : '') + '">' + main + '</button>'
      : '<span class="rfb-main">' + main + '</span>';
    return '<span class="rfb dsb t-' + tone + '">' + head + '</span>';
  }
  function designDocHtml(r, editable, id){
    const revs = dsRevsOf(r);
    revs.forEach(x => { try{ Object.defineProperty(x, '__r', {value: r, enumerable: false, configurable: true}); }catch(e){} });
    const cur = revs[revs.length - 1];
    const L = (cur.log || []).filter(x => x && x.st), lastSt = L.length ? L[L.length - 1].st : '';
    const st = lastSt || pick(r,AD.dStatus) || '';
    const first = revs[0] && revs[0].log[0] && revs[0].log[0].d;
    const tot = (function(){ const d = first ? faDiff(first, todayShamsi()) : null; return d != null && d >= 0 ? d : null; })();
    const no = pick(r,AD.dNo), disc = pick(r,AD.dDisc);
    const tone = st ? dsTone(st) : 'info';
    /* نوار وضعیت یک‌دست: نقطهٔ رنگی · «کجاست» و زیرش شناسهٔ سند · شمار روز در لبهٔ دیگر */
    const hn = dsHolderNow(r);
    const code = DS_CODE[st] ? '<b class="dz-code" dir="ltr">' + DS_CODE[st] + '</b>' : '';
    let main = '', days = null, dCap = '', dTone = '', side = 'done';
    if(hn){
      const lim = DS_STAGE_LIM[hn.st];
      dTone = (lim && hn.days != null) ? (hn.days > lim[1] ? 'bad' : hn.days > lim[0] ? 'warn' : '') : '';
      side = hn.side;
      const who = 'نزد <span class="dz-hw">' + dsHolderLink(hn.side, hn.at, hn.txt) + '</span>';
      main = /^نزد/.test(st) ? who : esc(st);
      if(!/^نزد/.test(st)) main += '<span class="dz-who2"> · ' + who + '</span>';
      days = hn.days; dCap = 'در این مرحله';
    }else if(st){
      main = code + esc(st);
      if(dsDone(st)){ const cyc0 = (function(){ try{ return dsCycleDays(cur, true); }catch(e){ return null; } })(); days = cyc0; dCap = 'کل گردش'; }
    }
    const idl = [no ? '<span dir="ltr">' + esc(no) + '</span>' : '',
                 disc ? '<span class="dz-disc2" style="--dc:' + dsDiscColor(disc) + '">' + esc(disc) + '</span>' : ''].filter(Boolean).join('<i></i>');
    const top = '<div class="dz-bar s-' + side + ' t-' + tone + '">'
      + '<i class="dz-dot2"></i>'
      + '<div class="dz-bm"><span class="dz-now"><i></i>' + (hn ? 'وضعیت فعلی' : 'آخرین وضعیت') + '</span><div class="dz-main">' + (main || 'بدون وضعیت') + '</div><div class="dz-id2">' + idl + '</div></div>'
      + (days != null ? '<div class="dz-dn ' + dTone + '" title="' + esc(dCap) + '"><b>' + toFa(days) + '<u>روز</u></b><small>' + dCap + '</small></div>' : '')
      + '</div>';
    const kv = [];
    const add = (k, v) => { if(v) kv.push('<div class="dz-kv"><dt>' + k + '</dt><dd>' + v + '</dd></div>'); };
    add('نوع', esc(pick(r,AD.dType) || ''));
    const party = pick(r,AD.dParty);
    add('طراح', party ? '<button type="button" class="dz-lk" data-hrprof="' + esc(party) + '">' + esc(party) + '</button>' : '');
    add('از طرف', esc(pick(r,AD.dOrigin) || ''));
    if(pick(r,AD.dFloor)){ const fl = pick(r,AD.dFloor); add('طبقه', '<button type="button" class="dz-lk" data-flr="' + esc(fl) + '">' + esc(fl === 'ALL' ? 'کل ساختمان' : (floorLabel(fl) || fl)) + '</button>'); }
    add('محل جزء', esc(pick(r,AD.dZone) || ''));
    const dueRaw = pick(r,AD.due);
    if(dueRaw){ const dl = daysSince(dueRaw), late = dl != null && dl > 0 && !dsDone(st); add('موعد', '<span class="' + (late ? 'dz-late' : '') + '">' + esc(toFa(admDate(dueRaw))) + '</span>' + (late ? '<small class="dz-late">' + faDur(dl) + ' گذشته</small>' : '')); }
    if(tot != null) add('از دریافت اول', faDur(tot));
    if(revs.length > 1) add('ویرایش‌ها', toFa(revs.length) + ' ویرایش');
    if(pick(r,AD.link)){ try{ add('پیوست', attachChipsHtml(pick(r,AD.link), 3)); }catch(e){} }
    const act = (editable && id) ? (function(){
      const I = p => svgIc(p, 2);
      /* دکمهٔ اصلی همیشه «ثبت مرحلهٔ جدید»؛ قدم معمولِ بعد از پیش انتخاب شده است */
      const ln = (attr, ic, t, tip) => '<button type="button" class="dz-ln" ' + attr + '="' + esc(id) + '" title="' + tip + '" aria-label="' + tip + '">' + I(ic) + '<span>' + t + '</span></button>';
      return '<div class="dz-act3"><span class="dz-alt">'
        + ln('data-dsedit', '<path d="M4 20h4L19 9l-4-4L4 16z"/>', 'اصلاح', 'اصلاح همین مرحله: اگر تاریخ، مرحله یا نگه‌دارنده اشتباه ثبت شده؛ مرحلهٔ تازه‌ای اضافه نمی‌شود')
        + ln('data-dsrev', '<path d="M12 5v14M5 12h14"/>', 'ویرایش جدید', 'ویرایش جدید (Rev ' + esc(dsNextRev(cur.rev)) + '): نسخهٔ تازهٔ سند رسیده است؛ گردش از «دریافت» شروع می‌شود')
        + '</span></div>';
    })() : '';
    
    /* همهٔ ویرایش‌ها با فایل‌هایشان (دانلود و آپلود) */
    const filesH = (function(){ try{ return dsRevListHtml(r, revs, editable, id); }catch(e){ return ''; } })();
    const flowDet = (function(){
      try{
        const full = dsAllFlowHtml(r, revs, false);
        if(!full) return '';
        /* گردش کل: اگر نقطه‌ها زیاد است، اول نمای خلاصه (هر ویرایش قبلی فقط شروع و نتیجه)
           و دکمهٔ «نمایش کامل»؛ نمای کامل افقی جا باز می‌کند تا برچسب‌ها روی هم نیفتند */
        const nPts = revs.reduce((a, rv) => a + (rv.log || []).filter(x => x && x.st).length, 0);
        const many = nPts > 6;
        const fullBox = '<div class="dz-scroll" style="--n:' + (nPts + 1) + '"><div class="dz-flow dz-all">' + full + '</div></div>';
        /* نمودار تازه جای نمودار خطی قبلی (برچسب‌ها لب کار بریده می‌شدند و طرف/روزها معلوم نبود) */
        const f2 = (function(){ try{ return dsFlow2Html(r, revs); }catch(e){ return ''; } })();
        if(f2) return '<div class="dz-fdc" hidden>' + f2 + (revs.length > 1 ? (function(){ try{ return dsCycleChartHtml(revs); }catch(e){ return ''; } })() : '') + '</div>';
        return '<div class="dz-fdc" hidden>'
          + (many ? '<div class="dz-fsum">' + '<div class="dz-flow dz-all">' + dsAllFlowHtml(r, revs, true) + '</div>'
              + '<button type="button" class="dz-fmore" data-dzfull="1"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6"/></svg>نمایش کامل گردش · ' + toFa(nPts) + ' مرحله</button></div>'
              + '<div class="dz-ffull" hidden>' + fullBox + '<button type="button" class="dz-fmore" data-dzfull="0">نمای خلاصه</button></div>'
            : fullBox)
          + (revs.length > 1 ? (function(){ try{ return dsCycleChartHtml(revs); }catch(e){ return ''; } })() : '')
          + '</div>';
      }catch(e){ return ''; }
    })();
    /* یک سطر جمع‌وجور زیر وضعیت: کارها در یک سو، «گردش» در سوی دیگر */
    const fdBtn = flowDet ? '<button type="button" class="dz-fdb" data-dzfd="1" title="' + (tot != null ? toFa(tot) + ' روز از دریافت اول' : 'جزئیات گردش') + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg><span>گردش</span><i>▾</i></button>' : '';
    const foot = (act || fdBtn) ? '<div class="dz-foot">' + (act || '<span></span>') + fdBtn + '</div>' : '';
    return '<div class="dsx2 dz dz3" data-dsid="' + esc(id || pick(r,AD.id) || '') + '" data-dsed="' + (editable && id ? '1' : '') + '">'
      + '<div class="dz-panel dz-panel2 s-' + side + ' t-' + tone + '">' + (function(){ try{ return '<div class="dsb-wrap">' + dsBarHtml(r, editable, id) + '</div>'; }catch(e){ return top; } })() + foot + flowDet + '</div>'
      + filesH
      + ((id || pick(r,AD.id)) ? '<div class="crs" data-crs="' + esc(id || pick(r,AD.id)) + '" data-crsrev="' + esc(cur.rev) + '"></div>' : '')
      + '</div>';
    /* نمای قبلی (گردش همیشه باز و جدول ویرایش‌ها) */
    
  }

  /* ---- پنجرهٔ «ثبت مرحلهٔ گردش» و «ویرایش جدید» ---- */
  let dsS = null;
  function dsModal(){
    let m = document.getElementById('dsModal');
    if(m) return m;
    m = document.createElement('div'); m.id = 'dsModal'; m.className = 'modal-bg ho-bg'; m.hidden = true;
    m.innerHTML = '<div class="modal rf dsm" role="dialog" aria-modal="true"></div>';
    document.body.appendChild(m);
    m.addEventListener('click', async e => {
      if(!dsS) return;
      if(e.target === m || e.target.closest('[data-dsclose]')){ m.hidden = true; dsS = null; return; }
      const c = e.target.closest('[data-dsst]');
      if(c){
        dsS.st = c.dataset.dsst; m.querySelectorAll('[data-dsst]').forEach(x => x.classList.toggle('on', x === c));
        if(dsS.mode !== 'edit' || !dsS.side) dsS.side = dsDefSide(dsS.st, dsS.r);
        const inp = m.querySelector('.ds-at');
        /* نام آخرین کسی که همین طرف سند را داشته، پیشنهاد می‌شود */
        if(inp && !inp.dataset.touched){
          let prevAt = '';
          try{ const rv = dsRevsOf(dsS.r); rv.forEach(x => (x.log || []).forEach(y => { if(y && y.side === dsS.side && y.at) prevAt = y.at; })); }catch(err){}
          inp.value = prevAt;
        }
        dsSidePaint(); return;
      }
      const sd = e.target.closest('[data-dsside]');
      if(sd){ dsS.side = sd.dataset.dsside; const i0 = m.querySelector('.ds-at'); if(i0){ i0.value = ''; delete i0.dataset.touched; } dsSidePaint(); return; }
      const pc = e.target.closest('[data-dspc]');
      if(pc){ const i1 = m.querySelector('.ds-at'); if(i1){ i1.value = pc.dataset.dspc; i1.dataset.touched = '1'; } m.querySelectorAll('[data-dspc]').forEach(x => x.classList.toggle('on', x === pc)); return; }
      if(e.target.closest('[data-dsundo]')){ dsSave(true); return; }
      if(e.target.closest('[data-dsgo]')) dsSave();
    });
    m.addEventListener('input', e => { if(e.target.classList.contains('ds-at')) e.target.dataset.touched = '1'; });
    return m;
  }
  /* طرف‌های شناخته‌شده برای «نزد کیست»: مشاوران، کارفرما یا پیمانکاران، هم‌رشته‌ها اول */
  function dsPartiesFor(side, disc){
    if(side !== 'cons' && side !== 'emp' && side !== 'ctr') return [];
    const out = new Map();
    const put = (n, used) => { n = String(n || '').trim(); if(!n) return; let c = n; try{ c = ctrCanon(canonicalName(n)); }catch(e){}
      try{ if(ctrIsHidden(c)) return; }catch(e){}
      const k = normName(c); if(!k) return; const o = out.get(k) || {n: c, used: 0}; o.used += used || 0; out.set(k, o); };
    try{ ctrContacts.forEach(o => { if(o && o.name && (o.t || 'ctr') === side) put(o.name); }); }catch(e){}
    try{ (adminAll || []).filter(x => x.kind === 'design').forEach(x => dsRevsOf(x.row).forEach(rv => (rv.log || []).forEach(y => { if(y && y.side === side && y.at) put(y.at, 1); }))); }catch(e){}
    return Array.from(out.values()).filter(o => { const t = ctrTypeOf(o.n) || 'ctr'; return t === side || (o.used && !ctrTypeOf(o.n)); })
      .map(o => Object.assign(o, {d: ctrDiscOf(o.n), m: disc ? discSame(ctrDiscOf(o.n), disc) : false}))
      .sort((x, y) => (y.m - x.m) || (y.used - x.used) || x.n.localeCompare(y.n, 'fa'));
  }
  function dsAtListFill(side, disc){
    let dl = document.getElementById('dsAtList');
    if(!dl){ dl = document.createElement('datalist'); dl.id = 'dsAtList'; document.body.appendChild(dl); }
    const P = dsPartiesFor(side, disc), seen = new Set(P.map(o => normName(o.n)));
    const sl = (dsSideOf(side) || {}).t || '';
    const g1 = disc ? (sl + 'ان هم‌رشته با این سند').replace('تیم کارفرماان', 'تیم کارفرما') : '';
    let html = P.map(o => '<option value="' + esc(o.n) + '" data-g="' + esc(o.m ? g1 : (sl === 'تیم کارفرما' ? 'تیم کارفرما' : sl + 'ان')) + '" data-s="' + esc(ctrRoleLabel(o.n, side)) + '"></option>').join('');
    try{ Array.from((document.getElementById('contractPartyList') || {options: []}).options || []).forEach(o => { const v = o.value; if(!v || seen.has(normName(v))) return; seen.add(normName(v)); html += '<option value="' + esc(v) + '" data-g="طرف‌های دیگر"></option>'; }); }catch(e){}
    dl.innerHTML = html;
  }
  const DS_ALL_ST = ['دریافت'].concat(DESIGN_STATES);
  /* حذف و جابه‌جایی ویرایش از پنجرهٔ «اصلاح Rev» */
  document.addEventListener('click', async e => {
    const mv = e.target.closest && e.target.closest('[data-dsmv], [data-dsdel]'); if(!mv || !dsS || dsS.mode !== 'files') return;
    e.preventDefault(); e.stopPropagation();
    const S = dsS, r = admRowById(S.id, 'design'); if(!r) return;
    const n = dsRevsOf(r).length, ri = S.ri;
    if(mv.dataset.dsdel){
      const rv = dsRevsOf(r)[ri] || {};
      if(!(await askConfirm('حذف ویرایش', 'Rev ' + (rv.rev || '') + ' با گردش و فایل‌هایش از فهرست این سند برداشته شود؟' + (ri === n - 1 ? '\n\nاین ویرایش جاری است؛ ویرایش قبلی جاری می‌شود.' : '')))) return;
      dsModal().hidden = true; dsS = null; await dsRevSend(S.id, ri, null); return;
    }
    const to = ri + (+mv.dataset.dsmv); if(to < 0 || to >= n) return;
    const O = Array.from({length: n}, (_, i) => i); O.splice(ri, 1); O.splice(to, 0, ri);
    dsModal().hidden = true; dsS = null; await dsRevSend(S.id, null, O);
  }, true);
  /* دسکتاپ: کشیدن ردیف‌های فهرست ویرایش‌ها برای تغییر ترتیب (بالا = تازه‌تر) */
  let dsDrag = null;
  document.addEventListener('dragstart', e => { const w = e.target.closest && e.target.closest('[data-dsdrag]'); if(!w) return;
    dsDrag = {id: w.dataset.dsdrag, ri: +w.dataset.dsri, el: w}; w.classList.add('dragging'); try{ e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', 'rev'); }catch(err){} });
  document.addEventListener('dragover', e => { if(!dsDrag) return; const w = e.target.closest && e.target.closest('[data-dsdrag]'); if(!w || w.dataset.dsdrag !== dsDrag.id) return;
    e.preventDefault(); document.querySelectorAll('.dzl-w.drop-a, .dzl-w.drop-b').forEach(x => x.classList.remove('drop-a', 'drop-b'));
    const rc = w.getBoundingClientRect(); w.classList.add(e.clientY < rc.top + rc.height / 2 ? 'drop-a' : 'drop-b'); });
  document.addEventListener('dragend', () => { if(dsDrag && dsDrag.el) dsDrag.el.classList.remove('dragging'); document.querySelectorAll('.dzl-w.drop-a, .dzl-w.drop-b').forEach(x => x.classList.remove('drop-a', 'drop-b')); setTimeout(() => { dsDrag = null; }, 0); });
  document.addEventListener('drop', async e => { if(!dsDrag) return; const w = e.target.closest && e.target.closest('[data-dsdrag]'); if(!w || w.dataset.dsdrag !== dsDrag.id) return;
    e.preventDefault();
    const D = dsDrag; dsDrag = null; D.el.classList.remove('dragging');
    const above = w.classList.contains('drop-a'); document.querySelectorAll('.dzl-w.drop-a, .dzl-w.drop-b').forEach(x => x.classList.remove('drop-a', 'drop-b'));
    const r = admRowById(D.id, 'design'); if(!r) return; const n = dsRevsOf(r).length;
    /* ترتیب نمایش بالا به پایین = تازه به قدیمی؛ به ترتیب زمانی برگردانده می‌شود */
    const shown = Array.from({length: n}, (_, i) => n - 1 - i).filter(i => i !== D.ri);
    let pos = shown.indexOf(+w.dataset.dsri); if(+w.dataset.dsri === D.ri) return;
    shown.splice(above ? pos : pos + 1, 0, D.ri);
    const O = shown.slice().reverse();
    if(O.every((v, i) => v === i)) return;
    await dsRevSend(D.id, null, O);
  });
  function dsOpen(id, mode, preset){
    const r = admRowById(id);
    if(!r) return;
    const revs = dsRevsOf(r), cur = revs[revs.length - 1];
    const L = (cur.log || []).filter(x => x && x.st), lastE = L[L.length - 1] || {}, last = lastE.st || '';
    const ed = mode === 'edit';
    dsS = {id, mode, r, disc: pick(r,AD.dDisc) || '',
      st: mode === 'rev' ? 'در حال بررسی' : ed ? last : (preset || ''),
      side: mode === 'rev' ? 'in' : ed ? (dsDone(last) ? '' : dsSideAt(lastE, r)) : '', at: ed ? (lastE.at || '') : ''};
    if(mode === 'step' && dsS.st) dsS.side = dsDefSide(dsS.st, r);
    const m = dsModal(), box = m.querySelector('.dsm');
    const title = (pick(r,AD.dTitle) || 'سند طراحی') + (pick(r,AD.dNo) ? ' · ' + pick(r,AD.dNo) : '');
    const opts = ed ? DS_ALL_ST : DESIGN_STATES.filter(x => x !== last);
    const chip = x => '<button type="button" class="ds-st t-' + dsTone(x) + (x === dsS.st ? ' on' : '') + '" data-dsst="' + esc(x) + '">' + (DS_CODE[x] ? '<b>' + DS_CODE[x] + '</b>' : '') + esc(x) + '</button>';
    if(mode === 'files'){
      const ri = (preset !== '' && preset != null && !isNaN(+preset)) ? Math.max(0, Math.min(+preset, revs.length - 1)) : revs.length - 1;
      dsS.ri = ri; dsS.st = last;
      const rv = revs[ri], isCur = ri === revs.length - 1; dsS.isCur = isCur;
      box.innerHTML = '<div class="rf-head"><span class="rf-hic">' + UP_I.clip + '</span><div><b>اصلاح ویرایش Rev ' + esc(toFa(rv.rev)) + (isCur ? ' (جاری)' : '') + '</b><small>' + esc(title) + '</small></div>'
        + '<button type="button" class="tx-x" data-dsclose="1" aria-label="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div>'
        + '<div class="rf-body ds-body">'
        + (function(){ const FIN = ['تأیید شده','تأیید مشروط','نیاز به اصلاح','رد شده']; const L = (rv.log || []).filter(x => x && FIN.indexOf(x.st) !== -1), fe = L[L.length - 1] || null;
            const rc = (rv.log || []).find(x => x && x.st === 'دریافت'); dsS.res0 = fe ? fe.st : ''; dsS.st = isCur ? last : dsS.res0;
            return '<div class="te-g2"><label class="te-f"><u>شمارهٔ ویرایش</u><input type="text" class="ds-erev" value="' + esc(String(rv.rev == null ? '' : rv.rev)) + '" dir="ltr"></label>'
              + '<label class="te-f"><u>تاریخ دریافت</u><input type="text" class="ds-edate date-in" inputmode="numeric" value="' + esc(toFa(rv.date || (rc && rc.d) || '')) + '" placeholder="۱۴۰۵/۰۵/۰۱"></label></div>'
              + (isCur ? '<p class="rf-hint">نتیجه و مرحلهٔ ویرایش جاری از «اصلاح» مرحلهٔ فعلی عوض می‌شود.</p>'
                : '<div class="ds-blk"><u>نتیجهٔ بررسی</u><div class="ds-sts"><button type="button" class="ds-st' + (!dsS.res0 ? ' on' : '') + '" data-dsst="">بدون نتیجه</button>' + FIN.map(x => '<button type="button" class="ds-st t-' + dsTone(x) + (x === dsS.res0 ? ' on' : '') + '" data-dsst="' + esc(x) + '"><b>' + DS_CODE[x] + '</b>' + esc(x) + '</button>').join('') + '</div></div>'
                  + '<label class="te-f"><u>تاریخ نتیجه</u><input type="text" class="ds-erdate date-in" inputmode="numeric" value="' + esc(toFa(fe && fe.d || '')) + '" placeholder="اختیاری"></label>'); })()
        + '<label class="te-f"><u>توضیح این ویرایش</u><textarea class="ds-rnote" rows="3" placeholder="چه چیزی در این ویرایش عوض شده، ملاحظات مشاور، …">' + esc(rv.note || '') + '</textarea></label>'
        + '<div class="ds-blk"><u>فایل‌های این ویرایش</u>' + attachFieldHtml(dsRevFiles(r, revs, ri), 'design') + '</div>'
        + (revs.length > 1 ? '<div class="ds-rvops"><u>جای این ویرایش در فهرست</u><div>'
            + '<button type="button" class="mini" data-dsmv="1"' + (ri >= revs.length - 1 ? ' disabled' : '') + '>↑ تازه‌تر</button>'
            + '<button type="button" class="mini" data-dsmv="-1"' + (ri <= 0 ? ' disabled' : '') + '>↓ قدیمی‌تر</button>'
            + '<button type="button" class="mini bad" data-dsdel="1">حذف این ویرایش</button></div>'
            + '<small>ویرایش بالای فهرست، ویرایش جاری سند است. در دسکتاپ می‌توانید ردیف‌ها را با کشیدن هم جابه‌جا کنید.</small></div>' : '')
        + '</div>'
        + '<div class="rf-foot"><div class="rf-btns"><button type="button" class="mini" data-dsclose="1">انصراف</button>'
        + '<button type="button" class="send rf-go" data-dsgo="1">ذخیره</button></div></div>';
      m.hidden = false;
      return;
    }
    if(mode === 'past'){
      /* شمارهٔ پیشنهادی: کوچک‌ترین شمارهٔ ثبت‌نشده پیش از ویرایش جاری */
      let sug = '';
      const cn = toEn(String(cur.rev || '')); const have = new Set(revs.map(x => toEn(String(x.rev))));
      if(/^\d+$/.test(cn)){ for(let i = 0; i < +cn; i++){ if(!have.has(String(i))){ sug = String(i); break; } } }
      dsS.st = ''; dsS.cur = last;
      const finals = ['تأیید شده','تأیید مشروط','نیاز به اصلاح','رد شده'];
      box.innerHTML = '<div class="rf-head"><span class="rf-hic">' + DESIGN_ICON_SVG + '</span><div><b>افزودن ویرایش قبلی</b><small>' + esc(title) + ' · ویرایش جاری Rev ' + esc(toFa(cur.rev)) + '</small></div>'
        + '<button type="button" class="tx-x" data-dsclose="1" aria-label="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div>'
        + '<div class="rf-body ds-body">'
        + '<p class="rf-hint">برای ثبت سابقه: ویرایشی که قبلاً بوده ولی در سامانه ثبت نشده. ویرایش جاری و مرحله‌اش دست نمی‌خورد.</p>'
        + '<div class="te-g2"><label class="te-f"><u>شمارهٔ ویرایش</u><input type="text" class="ds-rev" value="' + esc(sug) + '" dir="ltr" placeholder="مثلاً 1"></label>'
        + '<label class="te-f"><u>تاریخ دریافت</u><input type="text" class="ds-date" inputmode="numeric" placeholder="۱۴۰۵/۰۵/۰۱"></label></div>'
        + '<div class="ds-blk"><u>نتیجهٔ بررسی (اگر داشت)</u><div class="ds-sts">'
        +   '<button type="button" class="ds-st on" data-dsst="">بدون نتیجه</button>' + finals.map(x => '<button type="button" class="ds-st t-' + dsTone(x) + '" data-dsst="' + esc(x) + '"><b>' + DS_CODE[x] + '</b>' + esc(x) + '</button>').join('') + '</div></div>'
        + '<label class="te-f"><u>تاریخ نتیجه</u><input type="text" class="ds-rdate" inputmode="numeric" placeholder="اختیاری"></label>'
        + '<label class="te-f"><u>توضیح این ویرایش</u><textarea class="ds-note" rows="2" placeholder="اختیاری"></textarea></label>'
        + '<div class="ds-blk"><u>فایل‌های این ویرایش</u>' + attachFieldHtml('', 'design') + '</div>'
        + '</div>'
        + '<div class="rf-foot"><div class="rf-btns"><button type="button" class="mini" data-dsclose="1">انصراف</button>'
        + '<button type="button" class="send rf-go" data-dsgo="1">ثبت ویرایش قبلی</button></div></div>';
      m.hidden = false;
      return;
    }
    const hd = mode === 'rev' ? 'ویرایش جدید سند' : ed ? 'اصلاح مرحلهٔ فعلی' : 'ثبت مرحلهٔ جدید';
    const lastLine = last ? '<div class="ds-now"><span>مرحلهٔ فعلی</span><b class="t-' + dsTone(last) + '">' + (DS_CODE[last] ? '<i dir="ltr">' + DS_CODE[last] + '</i>' : '') + esc(last) + '</b>'
      + (lastE.d ? '<em>' + esc(toFa(lastE.d)) + '</em>' : '') + '</div>' : '';
    box.innerHTML = '<div class="rf-head"><span class="rf-hic">' + DESIGN_ICON_SVG + '</span><div><b>' + hd + '</b><small>' + esc(title) + ' · Rev ' + esc(toFa(cur.rev)) + '</small></div>'
      + '<button type="button" class="tx-x" data-dsclose="1" aria-label="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div>'
      + '<div class="rf-body ds-body">'
      + (mode === 'rev'
          ? '<p class="rf-hint">Rev ' + esc(toFa(cur.rev)) + ' «جایگزین‌شده» می‌شود و گردش ویرایش تازه از «دریافت» شروع می‌شود. تاریخچهٔ ویرایش قبلی کامل می‌ماند.</p>'
            + '<div class="te-g2"><label class="te-f"><u>شمارهٔ ویرایش جدید</u><input type="text" class="ds-rev" value="' + esc(dsNextRev(cur.rev)) + '" dir="ltr"></label>'
            + '<label class="te-f"><u>تاریخ دریافت</u><input type="text" class="ds-date" inputmode="numeric" value="' + esc(todayShamsi()) + '"></label></div>'
            + '<div class="ds-blk"><u>فایل‌های Rev تازه</u>' + attachFieldHtml('', 'design') + '</div>'
          : (ed ? '<p class="rf-hint">برای درست کردن اشتباه ثبت: مرحله، تاریخ یا نگه‌دارندهٔ همین مرحله عوض می‌شود و مرحلهٔ تازه‌ای به گردش اضافه نمی‌شود.</p>' : '')
            + lastLine
            + '<div class="ds-blk"><u>' + (ed ? 'مرحله' : 'مرحلهٔ تازه') + '</u><div class="ds-sts">' + opts.map(chip).join('') + '</div></div>'
            + '<label class="te-f"><u>' + (ed ? 'تاریخ همین مرحله' : 'تاریخ') + '</u><input type="text" class="ds-date" inputmode="numeric" value="' + esc(ed ? (lastE.d || todayShamsi()) : todayShamsi()) + '"></label>')
      + '<div class="ds-holdp"' + (dsS.side ? '' : ' hidden') + '><u>' + (ed ? 'سند در این مرحله نزد کیست؟' : 'بعد از این مرحله، سند نزد کیست؟') + '</u><div class="ds-sides"></div>'
      +   '<div class="ds-pk"></div>'
      +   '<input type="text" class="ds-at" autocomplete="off" value="' + esc(dsS.at) + '"' + (dsS.at ? ' data-touched="1"' : '') + '></div>'
      + '<label class="te-f"><u>' + (mode === 'rev' ? 'چه چیزی عوض شده؟' : 'توضیح / ملاحظات') + '</u><textarea class="ds-note" rows="2" placeholder="اختیاری">' + esc(ed ? (lastE.note || '') : '') + '</textarea></label>'
      + '</div>'
      + '<div class="rf-foot"><div class="rf-btns">'
      + (ed && L.length > 1 ? '<button type="button" class="mini ds-undo" data-dsundo="1">حذف این مرحله</button>' : '')
      + '<button type="button" class="mini" data-dsclose="1">انصراف</button>'
      + '<button type="button" class="send rf-go" data-dsgo="1">' + (mode === 'rev' ? 'ثبت ویرایش' : ed ? 'ذخیرهٔ اصلاح' : 'ثبت مرحله') + '</button></div></div>';
    dsSidePaint();
    m.hidden = false;
  }
  function dsSidePaint(){
    const m = dsModal(), S = dsS; if(!S) return;
    const box = m.querySelector('.ds-holdp'); if(!box) return;
    const fin = S.st && dsDone(S.st);
    box.hidden = !S.st || fin || !S.side;
    /* طرف از خود وضعیت سند معلوم است (`dsDefSide`)؛ فقط نشان داده می‌شود، دکمهٔ انتخاب لازم نیست */
    box.querySelector('.ds-sides').innerHTML = (function(){ const x = dsSideOf(S.side); return x ? '<span class="ds-side s-' + x.k + ' on auto" title="از وضعیت سند"><i></i>' + x.t + '</span><small class="ds-auto">خودکار از وضعیت سند</small>' : ''; })();
    const inp = box.querySelector('.ds-at'), pk = box.querySelector('.ds-pk');
    if(S.side === 'in'){ try{ designerListEnsure(); }catch(e){} inp.setAttribute('data-list', 'engineerList'); inp.placeholder = 'نام نفر داخل پروژه'; pk.innerHTML = ''; return; }
    try{ dsAtListFill(S.side, S.disc); }catch(e){}
    inp.setAttribute('data-list', 'dsAtList');
    inp.placeholder = S.side === 'emp' ? 'نام کارفرما یا نمایندهٔ آن (اختیاری)' : S.side === 'cons' ? 'نام مشاور یا شرکت مشاور' : 'نام پیمانکار';
    /* انتخاب سریع: مشاوران (یا پیمانکاران) ثبت‌شده با دیسیپلینشان؛ هم‌رشته‌ها اول */
    const P = (function(){ try{ return dsPartiesFor(S.side, S.disc).slice(0, 6); }catch(e){ return []; } })();
    if(!inp.dataset.touched && !inp.value && P.length && P[0].m && (P.length === 1 || !P[1].m)) inp.value = P[0].n;
    pk.innerHTML = P.length ? P.map(o => '<button type="button" class="ds-pc' + (o.m ? ' m' : '') + (normName(o.n) === normName(inp.value) ? ' on' : '') + '" data-dspc="' + esc(o.n) + '">'
        + '<b>' + esc(o.n) + '</b><small>' + esc(ctrRoleLabel(o.n, S.side)) + (o.m ? ' · هم‌رشته' : '') + '</small></button>').join('')
      : (S.side === 'cons' ? '<p class="ds-pk0">هنوز مشاوری ثبت نشده. در «اطلاعات پیمانکاران» نوع طرف را «مشاور» بگذارید و دیسیپلینش را بنویسید تا اینجا با رشته‌اش بیاید.</p>' : '');
  }
  async function dsSave(undo){
    const S = dsS, m = dsModal(); if(!S || S.busy) return;
    if(m.querySelector('.up-it.busy')){ showDialog('warn', 'آپلود تمام نشده', 'صبر کنید تا آپلود فایل‌ها تمام شود.'); return; }
    const files = String((m.querySelector('.up-field .a-link') || {}).value || '').trim();
    if(S.mode === 'files'){
      const r0 = admRowById(S.id, 'design'); if(!r0) return;
      const revs0 = dsRevsOf(r0), isCur = S.ri === revs0.length - 1;
      const erev = String((m.querySelector('.ds-erev') || {}).value || '').trim(), edRaw = String((m.querySelector('.ds-edate') || {}).value || '').trim(), ed0 = edRaw ? normDate(edRaw) : '';
      const erdRaw = String((m.querySelector('.ds-erdate') || {}).value || '').trim(), erd = erdRaw ? normDate(erdRaw) : '';
      if(!erev){ showDialog('warn', 'شماره لازم است', 'شمارهٔ ویرایش را بنویسید.'); return; }
      if(edRaw && !ed0){ showDialog('warn', 'تاریخ نادرست', 'تاریخ دریافت را به شکل ۱۴۰۵/۰۵/۰۱ بنویسید.'); return; }
      if(erdRaw && !erd){ showDialog('warn', 'تاریخ نادرست', 'تاریخ نتیجه را به شکل ۱۴۰۵/۰۵/۰۱ بنویسید.'); return; }
      if(revs0.some((x, i) => i !== S.ri && toEn(String(x.rev)) === toEn(erev))){ showDialog('warn', 'شماره تکراری', 'ویرایش ' + erev + ' از قبل در این سند هست.'); return; }
      const meta = {rev: erev, date: ed0}; if(!isCur){ meta.res = S.st || ''; meta.rd = erd; }
      const v0 = {'وضعیت مدرک': isCur ? (pick(r0,AD.dStatus) || '') : (pick(r0,AD.dStatus) || ''), __dsFiles: files, __dsFilesRi: String(S.ri), __dsRevNote: String((m.querySelector('.ds-rnote') || {}).value || '').trim(), __dsRevMeta: JSON.stringify(meta)};
      if(isCur){ v0['لینک'] = files; if(toEn(erev) !== toEn(String(revs0[S.ri].rev))) v0['ویرایش'] = erev; }
      S.busy = true;
      const b0 = m.querySelector('[data-dsgo]'); if(b0){ b0.disabled = true; b0.textContent = 'در حال ثبت…'; }
      const ok0 = await sendAction({action:'update', target:'design', id: S.id, values: v0});
      if(!ok0){ S.busy = false; if(b0){ b0.disabled = false; b0.textContent = 'ذخیره'; } showDialog('err','ثبت نشد', lastServerError || 'دوباره تلاش کنید.'); lastServerError = ''; return; }
      m.hidden = true; dsS = null;
      try{ window.__admMarkEdited && window.__admMarkEdited('design', S.id); }catch(e){}
      clearNetCache(); setTimeout(loadAdmin, 300);
      return;
    }
    if(S.mode === 'past'){
      const rv = String((m.querySelector('.ds-rev') || {}).value || '').trim();
      const d = normDate((m.querySelector('.ds-date') || {}).value || '');
      const rdRaw = String((m.querySelector('.ds-rdate') || {}).value || '').trim();
      const rd = rdRaw ? normDate(rdRaw) : '';
      if(!rv){ showDialog('warn','شماره لازم است','شمارهٔ ویرایش را بنویسید.'); return; }
      if(!d){ showDialog('warn','تاریخ نادرست','تاریخ دریافت را به شکل ۱۴۰۵/۰۵/۰۱ بنویسید.'); return; }
      if(rdRaw && !rd){ showDialog('warn','تاریخ نادرست','تاریخ نتیجه را به شکل ۱۴۰۵/۰۵/۰۱ بنویسید.'); return; }
      const r1 = admRowById(S.id, 'design'); if(!r1) return;
      if(dsRevsOf(r1).some(x => toEn(String(x.rev)) === toEn(rv))){ showDialog('warn','شماره تکراری','ویرایش ' + rv + ' از قبل در این سند هست.'); return; }
      const note1 = String((m.querySelector('.ds-note') || {}).value || '').trim();
      const v1 = {'وضعیت مدرک': S.cur || pick(r1,AD.dStatus) || '', __dsPast: JSON.stringify({rev: rv, d, res: S.st || '', rd, note: note1, link: files})};
      S.busy = true;
      const b1 = m.querySelector('[data-dsgo]'); if(b1){ b1.disabled = true; b1.textContent = 'در حال ثبت…'; }
      const ok1 = await sendAction({action:'update', target:'design', id: S.id, values: v1});
      if(!ok1){ S.busy = false; if(b1){ b1.disabled = false; b1.textContent = 'ثبت ویرایش قبلی'; } showDialog('err','ثبت نشد', lastServerError || 'دوباره تلاش کنید.'); lastServerError = ''; return; }
      m.hidden = true; dsS = null;
      try{ window.__admMarkEdited && window.__admMarkEdited('design', S.id); }catch(e){}
      clearNetCache(); setTimeout(loadAdmin, 300);
      return;
    }
    const date = normDate((m.querySelector('.ds-date') || {}).value || '');
    if(!undo && !date){ showDialog('warn','تاریخ نادرست','تاریخ را به شکل ۱۴۰۵/۰۷/۰۱ بنویسید.'); return; }
    const note = String((m.querySelector('.ds-note') || {}).value || '').trim();
    const at = String((m.querySelector('.ds-at') || {}).value || '').trim();
    const values = {__dsDate: date, __dsNote: note};
    const r = admRowById(S.id, 'design');
    if(undo){
      const L = dsRevsOf(r).slice(-1)[0].log.filter(x => x && x.st);
      if(L.length < 2) return;
      if(!(await askConfirm('حذف این مرحله', 'مرحلهٔ «' + L[L.length - 1].st + '» از گردش این ویرایش برداشته می‌شود و سند به مرحلهٔ «' + L[L.length - 2].st + '» برمی‌گردد.'))) return;
      Object.assign(values, {'وضعیت مدرک': L[L.length - 2].st, __dsUndo: '1'});
    }else if(S.mode === 'edit'){
      if(!S.st){ showDialog('warn','مرحله انتخاب نشده','مرحلهٔ درست را انتخاب کنید.'); return; }
      const fin = dsDone(S.st);
      values['وضعیت مدرک'] = S.st;
      values.__dsEdit = JSON.stringify({st: S.st, d: date, note, side: fin ? '' : S.side, at: fin ? '' : at});
    }else{
      if(S.side){ values.__dsSide = S.side; values.__dsAt = at; }
      if(S.mode === 'rev'){
        const rv = String((m.querySelector('.ds-rev') || {}).value || '').trim();
        if(!rv){ showDialog('warn','شماره لازم است','شمارهٔ ویرایش جدید را بنویسید.'); return; }
        if(r && String(pick(r,AD.dRev) || '') === rv){ showDialog('warn','شماره تکراری','این همان ویرایش فعلی است؛ شمارهٔ تازه بنویسید.'); return; }
        Object.assign(values, {'ویرایش': rv, 'تاریخ ارسال': date, 'وضعیت مدرک': 'در حال بررسی', __dsLink: files, 'لینک': files});
      }else{
        if(!S.st){ showDialog('warn','مرحله انتخاب نشده','وضعیت تازهٔ سند را انتخاب کنید.'); return; }
        values['وضعیت مدرک'] = S.st;
      }
    }
    S.busy = true;
    const b = m.querySelector('[data-dsgo]'); const bt = b ? b.textContent : ''; if(b){ b.disabled = true; b.textContent = 'در حال ثبت…'; }
    const ok = await sendAction({action:'update', target:'design', id: S.id, values});
    if(!ok){ S.busy = false; if(b){ b.disabled = false; b.textContent = bt; } showDialog('err','ثبت نشد', lastServerError || 'دوباره تلاش کنید.'); lastServerError = ''; return; }
    m.hidden = true; dsS = null;
    try{ window.__admMarkEdited && window.__admMarkEdited('design', S.id); }catch(e){}
    clearNetCache(); setTimeout(loadAdmin, 300);
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-dsstep], [data-dsrev], [data-dsedit], [data-dsfiles], [data-dspast]');
    if(!a) return;
    e.preventDefault(); e.stopPropagation();
    if(a.dataset.dspast) dsOpen(a.dataset.dspast, 'past');
    else if(a.dataset.dsfiles) dsOpen(a.dataset.dsfiles, 'files', a.dataset.dsri != null ? a.dataset.dsri : '');
    else if(a.dataset.dsedit) dsOpen(a.dataset.dsedit, 'edit');
    else if(a.dataset.dsrev) dsOpen(a.dataset.dsrev, 'rev');
    else dsOpen(a.dataset.dsstep, 'step', a.dataset.dsto || '');
  }, true);


