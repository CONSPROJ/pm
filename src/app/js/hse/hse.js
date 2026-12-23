  /* ====== ایمنی و HSE ======
     هر گزارش: نوع (حادثه، شبه‌حادثه، رفتار یا شرایط ناایمن)، شدت، محل،
     پیمانکار، افراد، شرح، عامل حادثه، اقدام اصلاحی، تصویر و — اختیاری —
     جریمهٔ پیمانکار یا کارگر با مبلغ و علت. مثل تدارکات در جدول nudges
     نگه داشته می‌شود؛ جدول تازه‌ای لازم نیست. */
  const HSE_KIND = 'گزارش HSE', HSE_NOTE_KIND = 'ایمنی';
  const HSE_TYPES = [['inc','حادثه'],['near','شبه‌حادثه'],['act','رفتار ناایمن'],['cond','شرایط ناایمن'],['fine','جریمه']];
  /* اقدام اصلاحی با مسئول، موعد و وضعیت (باز/بسته) */
  const hseActOpen = r => !!(r && String(r.action || '').trim() && r.aSt !== 'done');
  const hseActLate = r => { if(!hseActOpen(r) || !r.aDue) return 0; const d = daysSince(r.aDue); return d != null && d > 0 ? d : 0; };
  window.hseActOpen = hseActOpen; window.hseActLate = hseActLate;
  const HSE_SEV = [['low','جزئی'],['mid','متوسط'],['high','شدید']];
  const hseState = {tab:'list', list:[], t:0, draft:null, busy:false, f:'all', q:''};
  window.hseSetTab = t => { hseState.tab = t === 'list' ? 'list' : 'new'; if(t === 'list') hseState.q = ''; };
  const hseTypeT = k => (HSE_TYPES.find(x => x[0] === k) || [0, 'گزارش'])[1];
  const hseSevT = k => (HSE_SEV.find(x => x[0] === k) || [0, ''])[1];
  async function hseLoad(force){
    if(!force && hseState.t && Date.now() - hseState.t < 30000) return hseState.list;
    try{
      const raw = await supaFetch('nudges?select=' + NUDGE_COLS + '&kind=eq.' + encodeURIComponent(HSE_KIND) + '&order=created_at.desc&limit=3000') || [];
      hseState.list = raw.map(x => {
        const r = fromSupa('nudges', x);
        let o = {}; try{ o = JSON.parse(pick(r,N.msg) || '{}') || {}; }catch(e){}
        return Object.assign({type:'inc', sev:'low', fine:{}}, o, {id: String(pick(r,N.id)), code: String(pick(r,N.title) || ''), by: pick(r,N.from) || '', at: pick(r,N.time) || '', date: o.date || pick(r,N.date) || ''});
      });
      hseState.t = Date.now();
    }catch(e){}
    return hseState.list;
  }
  const hsePack = d => JSON.stringify({date:d.date, time:d.time || '', type:d.type, sev:d.sev, zone:d.zone || '', ctr:d.ctr || '', people:d.people || '',
    desc:d.desc || '', cause:d.cause || '', action:d.action || '', aOwn:d.aOwn || '', aDue:d.aDue || '', aSt: String(d.action || '').trim() ? (d.aSt === 'done' ? 'done' : 'open') : '', aDoneAt:d.aDoneAt || '', aDoneBy:d.aDoneBy || '',
    files:d.files || '', fine: d.fine && d.fine.on ? d.fine : {}});
  function hseNextCode(){
    let mx = 0;
    hseState.list.forEach(r => { const n = parseInt(toEn(String(r.code)).replace(/\D/g, ''), 10); if(!isNaN(n) && n > mx) mx = n; });
    return 'HSE-' + String(mx + 1).padStart(4, '0');
  }
  function hseRecipients(){
    let all = []; try{ all = listNames(); }catch(e){}
    return all.filter(n => {
      try{ return canUser(n, 'hse.notify'); }catch(e){ return false; }
    });
  }
  async function hseNotify(d){
    const me = activeUserName();
    const fineTxt = d.fine && d.fine.on ? '\nجریمه: ' + (d.fine.name || d.fine.target || '') + (d.fine.amount ? ' — ' + d.fine.amount + ' تومان' : '') + (d.fine.reason ? ' (' + d.fine.reason + ')' : '') : '';
    /* همیشه چهار خانه (نوع · شدت · محل · پیمانکار)؛ خانهٔ خالی «—» تا اعلان محل و پیمانکار را با هم اشتباه نگیرد */
    const msg = hseTypeT(d.type) + ' · ' + (hseSevT(d.sev) || '—') + ' · ' + (d.zone || '—') + ' · ' + (d.ctr || '—')
      + '\n' + (d.desc || '') + (d.cause ? '\nعامل: ' + d.cause : '') + fineTxt;
    const to = new Set(hseRecipients());
    if(d.aOwn && String(d.action || '').trim()) to.add(d.aOwn);
    if(d.fine && d.fine.on && d.fine.target === 'کارگر'){ try{ (listNames() || []).filter(n => !isAdminName(n) && (window.canUser ? window.canUser(n, 'crew.boss') : false)).forEach(n => to.add(n)); }catch(e){} }
    await nudgeMany(Array.from(to), HSE_NOTE_KIND, 'گزارش HSE ' + d.code + ' — ' + hseTypeT(d.type), msg, d.code, {raw: 1, from: me});
  }
  function hseWorkerNames(){
    let W = []; try{ W = (typeof workersAll !== 'undefined' && workersAll.length) ? workersAll : workersLive; }catch(e){ W = []; }
    return Array.from(new Set((W || []).map(w => w && w.name).filter(Boolean)));
  }
  function hseNewHtml(){
    const D = hseState.draft || (hseState.draft = {date: todayShamsi(), time:'', type:'inc', sev:'low', zone:'', ctr:'', people:'', desc:'', cause:'', action:'', files:'', fine:{on:false, target:'پیمانکار', name:'', amount:'', reason:''}});
    const ed = !!D.editId, F = D.fine || {};
    const seg = (cls, opts, cur) => '<div class="hs-seg ' + cls + '">' + opts.map(([k, t]) => '<button type="button" class="' + (k === cur ? 'on' : '') + '" data-hsv="' + cls + '|' + k + '">' + t + '</button>').join('') + '</div>';
    return '<div class="prf hsf">'
      + (ed ? '<div class="prf-edh"><b>ویرایش گزارش ' + esc(toFa(D.code || '')) + '</b><button type="button" class="mini" data-hsclear="1">انصراف از ویرایش</button></div>' : '')
      + '<div class="te-f"><u>نوع رخداد</u>' + seg('hs-type', HSE_TYPES, D.type) + '</div>'
      + '<div class="te-f"><u>شدت</u>' + seg('hs-sev', HSE_SEV, D.sev) + '</div>'
      + '<div class="prf-g">'
      +   '<label class="te-f"><u>تاریخ</u><input type="text" class="hs-date date-in" inputmode="numeric" value="' + esc(toFa(D.date)) + '"></label>'

      /* طبقه و محل با همان انتخابگر گزارش روزانه (طبقه، یک یا چند ← محل) */
      +   (window.slHtml ? '<div class="te-f hs-slw" style="grid-column:1 / -1">' + window.slHtml('hs-zone', '', D.zone || '', '', 'hsz' + Date.now().toString(36), 'hsp' + Date.now().toString(36)) + '</div>'
            : '<label class="te-f"><u>محل</u><input type="text" class="hs-zone" data-list="zoneList" autocomplete="off" placeholder="بلوک، طبقه یا محدوده" value="' + esc(D.zone) + '"></label>')
      +   '<label class="te-f"><u>پیمانکار مرتبط</u><input type="text" class="hs-ctr" data-list="contractorList" autocomplete="off" placeholder="اختیاری" value="' + esc(D.ctr) + '"></label>'
      + '</div>'
      + '<details class="prf-more"' + (D.time || D.people ? ' open' : '') + '><summary><b>ساعت و افراد درگیر</b><small>' + esc([D.time ? toFa(D.time) : '', D.people].filter(Boolean).join(' · ') || 'اختیاری') + '</small></summary><div class="prf-g">'
      +   '<label class="te-f"><u>ساعت</u><input type="text" class="hs-time" inputmode="numeric" data-list="timeList" autocomplete="off" placeholder="۱۰:۳۰" value="' + esc(toFa(D.time || '')) + '"></label>'
      +   '<label class="te-f"><u>افراد درگیر</u><input type="text" class="hs-people" autocomplete="off" placeholder="نام مصدوم یا افراد حاضر" value="' + esc(D.people) + '"></label>'
      + '</div></details>'
      + '<label class="te-f"><u>شرح رخداد <i class="req">*</i></u><textarea class="hs-desc" rows="3" aria-required="true" placeholder="چه اتفاقی افتاد؟">' + esc(D.desc) + '</textarea></label>'
      + '<label class="te-f"><u>عامل رخداد <i class="req">*</i></u><textarea class="hs-cause" rows="2" aria-required="true" placeholder="علت یا عامل اصلی — مثلاً نبود حفاظ لبهٔ سقف، نداشتن کمربند ایمنی">' + esc(D.cause) + '</textarea></label>'
      + '<div class="hsf-act">'
      +   '<label class="te-f"><u>اقدام اصلاحی <em>اختیاری</em></u><textarea class="hs-action" rows="2" placeholder="برای جلوگیری از تکرار چه باید بشود">' + esc(D.action) + '</textarea></label>'
      +   '<div class="prf-g">'
      +     '<label class="te-f"><u>مسئول اقدام</u><input type="text" class="hs-aown" data-list="engineerList" autocomplete="off" placeholder="چه کسی پیگیری می‌کند" value="' + esc(D.aOwn || '') + '"></label>'
      +     '<label class="te-f"><u>موعد اقدام</u><input type="text" class="hs-adue date-in" inputmode="numeric" placeholder="۱۴۰۵/۰۹/۲۰" value="' + esc(toFa(D.aDue || '')) + '"></label>'
      +   '</div>'
      +   (ed && String(D.action || '').trim() ? '<div class="te-f"><u>وضعیت اقدام</u>' + seg('hs-ast', [['open','باز'],['done','انجام شد']], D.aSt === 'done' ? 'done' : 'open') + '</div>' : '')
      + '</div>'
      + '<div class="te-f hsf-ph"><u>تصویر <em>عکس محل، تجهیزات یا آسیب</em></u>' + attachFieldHtml(D.files || '', 'hse') + '</div>'
      + '<div class="hsf-fine' + (F.on ? ' on' : '') + '">'
      +   '<button type="button" class="hsf-ft" data-hsfine="1"><span class="st2-tog' + (F.on ? ' on' : '') + '"><i></i></span><b>جریمه</b><small>' + (F.on ? 'جریمهٔ پیمانکار یا کارگر' : 'اگر این رخداد جریمه دارد روشن کنید') + '</small></button>'
      +   (F.on ? '<div class="hsf-fb">'
            + '<div class="te-f"><u>جریمه برای</u>' + seg('hs-ftg', [['پیمانکار','پیمانکار'],['کارگر','کارگر']], F.target || 'پیمانکار') + '</div>'
            + '<div class="prf-g">'
            +   '<label class="te-f"><u>' + (F.target === 'کارگر' ? 'نام کارگر' : 'نام پیمانکار') + '</u><input type="text" class="hs-fname" data-list="' + (F.target === 'کارگر' ? 'hseWrkList' : 'contractorList') + '" autocomplete="off" value="' + esc(F.name || (F.target !== 'کارگر' ? D.ctr : '') || '') + '"></label>'
            +   '<label class="te-f"><u>مبلغ (تومان)</u><input type="text" class="hs-famt money-in" inputmode="numeric" value="' + esc(F.amount || '') + '"></label>'
            + '</div>'
            + '<label class="te-f"><u>علت جریمه <i class="req">*</i></u><input type="text" class="hs-freason" aria-required="true" autocomplete="off" placeholder="مثلاً کار در ارتفاع بدون کمربند" value="' + esc(F.reason || '') + '"></label>'
            + '</div>' : '')
      + '</div>'
      + '<div class="prf-foot"><button type="button" class="mini" data-hsclear="1">پاک کردن</button>'
      +   '<button type="button" class="send rf-go" data-hssave="1"' + (hseState.busy ? ' disabled' : '') + '>' + (hseState.busy ? 'در حال ثبت…' : (ed ? 'ذخیرهٔ تغییرات' : 'ثبت گزارش HSE')) + '</button></div>'
      + '</div>';
  }
  function hseReadDraft(){
    const host = document.getElementById('hseArea'); if(!host || !hseState.draft) return;
    const D = hseState.draft, v = c => String((host.querySelector('.' + c) || {}).value || '').trim();
    if(host.querySelector('.hs-date')){
      D.date = normDate(v('hs-date')) || D.date; D.time = toEn(v('hs-time')); D.zone = v('hs-zone'); D.ctr = v('hs-ctr'); D.people = v('hs-people');
      D.desc = v('hs-desc'); D.cause = v('hs-cause'); D.action = v('hs-action');
      if(host.querySelector('.hs-aown')){ D.aOwn = v('hs-aown'); D.aDue = normDate(v('hs-adue')) || ''; }
      const fl = host.querySelector('.hsf-ph .a-link'); if(fl) D.files = fl.value.trim();
      if(D.fine && D.fine.on && host.querySelector('.hs-fname')){ D.fine.name = v('hs-fname'); D.fine.amount = v('hs-famt'); D.fine.reason = v('hs-freason'); }
    }
  }
  function hseCardHtml(r){
    const F = r.fine || {};
    const canEd = (function(){ try{ return isAdminUser() || nameKey(r.by) === nameKey(activeUserName()); }catch(e){ return false; } })();
    let files = ''; try{ const L = attachList(r.files || ''); files = L.length ? '<div class="hsc-files">' + L.map(a => attachItemHtml(a, false)).join('') + '</div>' : ''; }catch(e){}
    return '<article class="hsc t-' + esc(r.type) + ' s-' + esc(r.sev) + '">'
      + '<div class="hsc-h"><span class="hsc-ty">' + esc(hseTypeT(r.type)) + '</span>'
      +   (r.sev ? '<span class="hsc-sv">' + esc(hseSevT(r.sev)) + '</span>' : '')
      +   '<span class="hsc-co">' + esc(toFa(r.code)) + '</span>'
      +   '<span class="hsc-dt">' + esc(toFa(r.date)) + (r.time ? ' · ' + esc(toFa(r.time)) : '') + '</span></div>'
      + '<p class="hsc-d">' + esc(r.desc || '') + '</p>'
      + (r.cause ? '<div class="hsc-k"><u>عامل</u><span>' + esc(r.cause) + '</span></div>' : '')
      + (r.action ? (function(){ const op = hseActOpen(r), late = hseActLate(r);
          const st = !op ? '<em class="hsa-st ok">انجام شد' + (r.aDoneAt ? ' · ' + esc(toFa(r.aDoneAt)) : '') + '</em>'
            : late ? '<em class="hsa-st bad">' + toFa(late) + ' روز از موعد گذشته</em>' : '<em class="hsa-st open">باز' + (r.aDue ? ' · تا ' + esc(toFa(r.aDue)) : '') + '</em>';
          const canDone = op && (canEd || (r.aOwn && nameKey(r.aOwn) === nameKey(activeUserName())));
          return '<div class="hsc-act' + (op ? (late ? ' late' : ' open') : ' done') + '"><div class="hsa-h"><u>اقدام اصلاحی</u>' + st + '</div><p>' + esc(r.action) + '</p>'
            + (r.aOwn || canDone ? '<div class="hsa-f">' + (r.aOwn ? '<span class="hsa-own">' + avatarHtml(r.aOwn, 'xs', true) + '<b>' + esc(r.aOwn.replace(/^(آقای|خانم|مهندس|دکتر)\s+/, '')) + '</b></span>' : '<span></span>')
              + (canDone ? '<button type="button" class="mini hsa-done" data-hsdone="' + esc(r.id) + '">انجام شد</button>' : '') + '</div>' : '')
            + '</div>'; })() : '')
      + '<div class="hsc-m">' + [r.zone ? '<span>' + esc(r.zone) + '</span>' : '', r.ctr ? '<button type="button" class="hsc-lk" data-hrprof="' + esc(r.ctr) + '">' + esc(r.ctr) + '</button>' : '',
          r.people ? '<span>' + esc(r.people) + '</span>' : '', '<span class="hsc-by">ثبت: ' + esc(r.by || '') + '</span>'].filter(Boolean).join('<i></i>') + '</div>'
      + files
      + (F.on ? '<div class="hsc-fine"><b>جریمهٔ ' + esc(F.target || '') + '</b><span>' + esc(F.name || '') + '</span>'
          + (F.amount ? '<em>' + esc(toFa((parseInt(toEn(String(F.amount)).replace(/\D/g, ''), 10) || 0).toLocaleString('en-US'))) + ' تومان</em>' : '') + (F.reason ? '<small>' + esc(F.reason) + '</small>' : '') + (F.target === 'کارگر' && F.name && can('write.crew') ? (F.wrk ? '<small class="ok">در حضور کارگران ثبت شد · ' + esc(toFa(F.wrk)) + '</small>' : '<button type="button" class="mini" data-hsfwrk="' + esc(r.id) + '">ثبت در حضور کارگران</button>') : '') + '</div>' : '')
      + '<div class="hsc-a"><button type="button" class="mini hsc-pr" data-hsprint="' + esc(r.id) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 9V3h10v6M7 18H5a2 2 0 01-2-2v-5a2 2 0 012-2h14a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="7" y="14" width="10" height="7" rx="1"/></svg>چاپ / PDF</button>'
      +   (canEd ? '<button type="button" class="mini" data-hsedit="' + esc(r.id) + '">ویرایش</button><button type="button" class="mini danger" data-hsdel="' + esc(r.id) + '">حذف</button>' : '') + '</div>'
      + '</article>';
  }
  /* HSE در میز کار از نو — فهرست فشرده (هر رخداد یک سطر) + پنل جزئیات کنار فهرست (دسکتاپ) یا بازشونده زیر سطر (گوشی)؛
     چاپ/PDF هر گزارش و فهرستِ فیلترشده */
  const HSE_SVC = {high:'var(--alert, #c0392b)', mid:'#d0662a', low:'#c98a1c'};
  function hseShown(){
    const L = hseState.list, f = hseState.f, q = String(hseState.q || '').trim();
    return L.filter(r => (f === 'all' || (f === 'open' ? hseActOpen(r) : f === 'late' ? !!hseActLate(r) : f === 'fine' ? (r.fine && r.fine.on) : f === 'high' ? r.sev === 'high' : r.type === f))
      && (!q || [r.desc, r.cause, r.zone, r.ctr, r.people, r.code, toFa(r.code), r.fine && r.fine.name].join(' ').indexOf(q) !== -1));
  }
  function hseRowHtml(r, on){
    let nf = 0; try{ nf = attachList(r.files || '').length; }catch(e){}
    const late = hseActLate(r), op = hseActOpen(r);
    const st = !String(r.action || '').trim() ? '' : !op ? '<em class="hs2-b ok">اقدام انجام شد</em>' : late ? '<em class="hs2-b bad">اقدام · ' + toFa(late) + ' روز دیرکرد</em>' : '<em class="hs2-b open">اقدام باز</em>';
    return '<button type="button" class="hs2-r t-' + esc(r.type) + ' s-' + esc(r.sev || 'low') + (on ? ' on' : '') + '" data-hssel="' + esc(r.id) + '" style="--hsc:' + (HSE_SVC[r.sev] || HSE_SVC.low) + '">'
      + '<span class="hs2-ty"><b>' + esc(hseTypeT(r.type)) + '</b><small>' + esc(hseSevT(r.sev) || '') + '</small></span>'
      + '<span class="hs2-m"><b>' + esc(r.desc || '—') + '</b><small>' + [esc(toFa(r.code)), esc(toFa(r.date || '')), r.zone ? esc(r.zone) : '', r.ctr ? esc(r.ctr) : ''].filter(Boolean).join('<i></i>') + '</small></span>'
      + '<span class="hs2-bs">' + st + (r.fine && r.fine.on ? '<em class="hs2-b fine">جریمه</em>' : '') + (nf ? '<em class="hs2-b att">' + toFa(nf) + ' پیوست</em>' : '') + '</span>'
      + '<i class="hs2-ch"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></i></button>';
  }
  function hseListHtml(){
    const L = hseState.list;
    const ym = toEn(todayShamsi()).slice(0, 7);
    const mon = L.filter(r => toEn(String(r.date || '')).slice(0, 7) === ym);
    const fines = L.filter(r => r.fine && r.fine.on);
    const fineSum = fines.reduce((t, r) => t + (parseInt(toEn(String(r.fine.amount || '')).replace(/\D/g, ''), 10) || 0), 0);
    const f = hseState.f, q = String(hseState.q || '').trim();
    const shown = hseShown();
    const wide = window.innerWidth >= 1100;
    if(wide && (!hseState.sel || !shown.some(r => r.id === hseState.sel)) && shown.length) hseState.sel = shown[0].id;
    const sel = shown.find(r => r.id === hseState.sel) || null;
    const chip = (k, t, n, cls) => '<button type="button" class="' + (f === k ? 'on' : '') + (cls ? ' ' + cls : '') + (n === 0 && k !== 'all' ? ' is-zero' : '') + '" data-hsf="' + k + '">' + t + (n != null ? ' <em>' + toFa(n) + '</em>' : '') + '</button>';
    const o = L.filter(hseActOpen), lt = o.filter(r => hseActLate(r)).length;
    /* ۸۶۱: قطعه‌های مشترک میز کار — نوار شاخص، نوار فرمان، ردیف فیلتر و پیام خالی مثل انبار و کنترل کیفیت */
    /* مشاهده‌های ایمنی روی نقشه جای خودشان می‌مانند؛ این‌جا فقط شمارش و راه رسیدن */
    const pins = wsCan('pln') ? fxC.get(FX_PIN) : [], nPin = (pins || []).filter(p => fxqT(p) === 'hse' && fxqSt(p) !== 'ok').length;
    if(!pins) fxList(FX_PIN).then(() => { if(fxC.has(FX_PIN)) hseRender(); });
    const kp = (v, t, sub, cls, fk) => wsKpi(v, t, sub, cls, fk ? 'data-hsf="' + fk + '"' : '');
    return '<div class="hsl hs2 wh-in">'
      + '<div class="wh-kpis">' + kp(toFa(mon.length), 'گزارش این ماه', toFa(L.length) + ' در کل', '', 'all')
      +   kp(toFa(mon.filter(r => r.type === 'inc').length), 'حادثهٔ این ماه', toFa(L.filter(r => r.sev === 'high').length) + ' رخداد شدید', mon.some(r => r.type === 'inc') ? 'bad' : '', 'inc')
      +   kp(toFa(o.length), 'اقدام اصلاحی باز', lt ? toFa(lt) + ' دیرکرد' : 'بی‌دیرکرد', lt ? 'bad' : '', 'open')
      +   kp(toFa(fines.length), 'جریمه', fineSum ? toFa(fineSum.toLocaleString('en-US')) + ' تومان' : '—', '', 'fine') + '</div>'
      + '<div class="wh-bar"><label class="arc-q">' + CTX_I.search + '<input type="search" class="hsl-q" placeholder="جست‌وجو در شرح، عامل، محل، پیمانکار، کد…" value="' + esc(q) + '"></label>'
      +   '<div class="wh-tba">' + (nPin ? '<button type="button" class="mini" data-hspins="1" title="مشاهده‌های ایمنی باز روی نقشهٔ طبقات">روی نقشه <b>' + toFa(nPin) + '</b></button>' : '') + '<button type="button" class="mini" data-hslpdf="1" title="چاپ یا PDF همین فهرست">چاپ فهرست</button>'
      +   (typeof hseRepCan === 'function' && hseRepCan() ? '<button type="button" class="mini" data-hsrep="1" title="گزارش دوره‌ای با بازه، پیمانکار و نمودار">گزارش دوره</button>' : '') + '</div></div>'
      + '<div class="arc-chips">' + chip('all', 'همه', L.length) + HSE_TYPES.map(([k, t]) => chip(k, t, L.filter(r => r.type === k).length)).join('')
      +   '<span class="hs2-sep"></span>' + chip('high', 'شدید', L.filter(r => r.sev === 'high').length) + chip('open', 'اقدام باز', o.length) + (lt ? chip('late', 'دیرکرد', lt, 'bad') : '') + chip('fine', 'جریمه‌دار', fines.length) + '</div>'
      + (shown.length
        ? '<div class="hs2-main' + (sel ? ' has-sel' : '') + '"><div class="hs2-l"><div class="hs2-lh"><b>' + toFa(shown.length) + ' گزارش</b><small>جدیدترین بالا</small></div>'
          + shown.map(r => hseRowHtml(r, sel && r.id === sel.id) + (sel && r.id === sel.id ? '<div class="hs2-in">' + hseCardHtml(r) + '</div>' : '')).join('') + '</div>'
          + '<aside class="hs2-d">' + (sel ? hseCardHtml(sel) : '<div class="empty">یک گزارش را انتخاب کنید.</div>') + '</aside></div>'
        : '<div class="arc-none"><b>' + (q || f !== 'all' ? 'گزارشی با این فیلتر نیست' : 'هنوز گزارش ایمنی ثبت نشده') + '</b><small>' + (q || f !== 'all' ? 'فیلتر یا جست‌وجو را تغییر دهید.' : 'از «گزارش تازه» رخداد، رفتار یا شرایط ناایمن و جریمه را ثبت کنید.') + '</small></div>')
      + '</div>';
  }
  /* جریمهٔ کارگر از گزارش HSE: برگهٔ همان کارگر در حضور کارگران با دلیل آماده باز می‌شود؛ روز و تأیید از همان مسیر همیشگی جریمه */
  async function hseFineWrk(r){
    if(!r) return; await wrkLoadWorkers(); const k = nameKey(r.fine.name), w = workersLive.find(x => nameKey(x.name) === k);
    if(!w){ showDialog('warn', 'کارگر پیدا نشد', '«' + r.fine.name + '» در فهرست کارگران فعال امروز نیست. نام را در گزارش اصلاح کنید یا کارگر را در «حضور کارگران» اضافه کنید.'); return; }
    switchTab('tasks'); wsSet('wrk'); wshOpen('daily', w.code || w.name);
    Object.assign(wsh, {tab: 'fine', ewhy: 'ایمنی — ' + r.code + (r.fine.reason ? ' — ' + r.fine.reason : ''), hse: r}); wshPaint();
  }
  /* پس از ثبت جریمه: روی گزارش می‌ماند تا دوباره ثبت نشود */
  async function hseFineDone(r){
    const fine = Object.assign({}, r.fine, {wrk: todayShamsi()});
    await supaFetch('nudges?id=eq.' + encodeURIComponent(r.id), {method: 'PATCH', body: {message: hsePack(Object.assign({}, r, {fine}))}}); r.fine = fine;
  }
  /* جریمه‌های ایمنی یک پیمانکار که هنوز در کسورات هیچ صورت وضعیتی نیامده؛ used: عنوان کسرهای ثبت‌شده */
  const hseFinesOf = (name, used) => hseState.list.filter(r => r.fine && r.fine.on && r.fine.target === 'پیمانکار' && hseAmt(r) && ctrSame(r.fine.name || r.ctr, name) && !issUsed(r.code, used));
  function hsePrint(html, title){
    prPrint(html, title, {ready: area => area.querySelectorAll('.hse-pr .ph img').forEach(x => { if(!x.naturalWidth) x.outerHTML = '<span class="nx">عکس در دسترس نیست</span>'; })});
  }
  const HSE_PR_CSS = '.hse-pr{font-family:Vazirmatn,Tahoma,sans-serif;direction:rtl;color:#15171b;font-size:10.5px;}'
    + '.hse-pr h1{font-size:17px;margin:0 0 2px;} .hse-pr .sub{color:#666;margin-bottom:12px;font-size:11px;}'
    + '.hse-pr .hd{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #15171b;padding-bottom:8px;margin-bottom:12px;} .hse-pr .hd .no{font-size:13px;font-weight:800;direction:ltr;} .hse-pr .hd small{display:block;color:#666;}'
    + '.hse-pr .k{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin-bottom:12px;} .hse-pr .k div{border:1px solid #ddd;border-radius:8px;padding:6px 8px;} .hse-pr .k b{display:block;font-size:16px;} .hse-pr .k small{color:#666;} .hse-pr .k .bad b{color:#c0392b;}'
    + '.hse-pr h2{font-size:12.5px;margin:12px 0 6px;} .hse-pr table{width:100%;border-collapse:collapse;} .hse-pr th,.hse-pr td{border:1px solid #d8dbe0;padding:5px 6px;text-align:right;vertical-align:top;} .hse-pr th{background:#f1f3f6;font-weight:700;}'
    + '.hse-pr .kvg{display:grid;grid-template-columns:repeat(3,1fr);border:1px solid #d8dbe0;border-radius:8px;overflow:hidden;margin-bottom:10px;} .hse-pr .kvg div{padding:6px 10px;border-left:1px solid #e3e5e9;border-bottom:1px solid #e3e5e9;} .hse-pr .kvg u{display:block;text-decoration:none;color:#666;font-size:9.5px;} .hse-pr .kvg b{font-size:11.5px;} .hse-pr .bx{border:1px solid #d8dbe0;border-radius:8px;padding:8px 10px;margin-bottom:8px;break-inside:avoid;} .hse-pr .bx u{display:block;text-decoration:none;font-weight:800;margin-bottom:4px;} .hse-pr .bx p{margin:0;line-height:1.9;white-space:pre-wrap;}'
    + '.hse-pr .ph{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;} .hse-pr .ph figure{margin:0;break-inside:avoid;page-break-inside:avoid;} .hse-pr .ph img{display:block;width:100%;height:210px;object-fit:contain;background:#f4f5f7;border-radius:6px;border:1px solid #ddd;-webkit-print-color-adjust:exact;print-color-adjust:exact;} .hse-pr .ph figcaption{font-size:9.5px;color:#555;margin-top:3px;line-height:1.6;} .hse-pr .ph .nx{display:grid;place-items:center;height:210px;border:1px dashed #bbb;border-radius:6px;color:#888;}'
    + '.hse-pr .sg{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:22px;} .hse-pr .sg div{border-top:1px solid #999;padding-top:6px;text-align:center;color:#555;min-height:46px;}'
    + '.hse-pr tr{break-inside:avoid;page-break-inside:avoid;} .hse-pr small{display:block;color:#666;} .hse-pr .bad{color:#c0392b;font-weight:700;} .hse-pr .foot{margin-top:14px;color:#888;font-size:9.5px;}';
  const hseProj = () => { let p = ''; try{ const pj = (typeof pjCur === 'function' && pjCur()) || {}; p = pj.name || pj.title || ''; }catch(e){} if(p) return String(p).trim(); try{ p = (document.querySelector('.brand-sub, .sb-proj b, .pj-name') || {}).textContent || ''; }catch(e){} return String(p || '').trim(); };
  /* عکس‌های HSE خصوصی‌اند (s3:…)؛ چاپ نشانی خام را می‌گذاشت و عکس شکسته چاپ می‌شد. حالا هر عکس پیش از چاپ گرفته،
     کوچک (حداکثر ۱۴۰۰px) و درون‌خطی می‌شود — در چاپ مستقیم و PDF آیفون هر دو درست است */
  const hsePrBlobUrl = b => new Promise((ok, no) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.onerror = no; fr.readAsDataURL(b); });
  async function hsePrImg(a){
    let b = null;
    try{ if(a.src === 's3') b = await s3Blob(a); else { const r = await fetch(String(a.url || '').split('#')[0], {referrerPolicy: 'no-referrer'}); if(r.ok) b = await r.blob(); } }catch(e){}
    if(b){ try{ const bm = await createImageBitmap(b); const k = Math.min(1, 1400 / Math.max(bm.width, bm.height)); const cv = document.createElement('canvas'); cv.width = Math.round(bm.width * k); cv.height = Math.round(bm.height * k);
        const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(bm, 0, 0, cv.width, cv.height); try{ bm.close(); }catch(e){} return cv.toDataURL('image/jpeg', .86); }
      catch(e){ try{ return await hsePrBlobUrl(b); }catch(er){} } }
    try{ return a.src === 's3' ? await s3Url(a.key, a.name, false, a.slot) : String(a.url || '').split('#')[0]; }catch(e){ return ''; }
  }
  let hsePrBusy = false;
  async function hsePrintOne(r){
    if(hsePrBusy) return; hsePrBusy = true;
    const F = r.fine && r.fine.on ? r.fine : null; let imgs = []; let others = [];
    try{ attachList(r.files || '').forEach(a => { (ATT_KIND(a.ext) === 'img' ? imgs : others).push(a); }); }catch(e){}
    if(imgs.length){ try{ shrToast('آماده‌سازی ' + toFa(imgs.length) + ' عکس برای چاپ…'); }catch(e){}
      const U = await Promise.all(imgs.map(a => hsePrImg(a).catch(() => ''))); imgs = imgs.map((a, i) => Object.assign({}, a, {pr: U[i]})); }
    hsePrBusy = false;
    const kv = (a, b) => '<div><u>' + a + '</u><b>' + (b || '—') + '</b></div>';
    const html = '<section class="hse-pr"><style>' + HSE_PR_CSS + '</style>'
      + '<div class="hd"><div><h1>گزارش رخداد ایمنی (HSE)</h1><small>' + esc(hseProj()) + '</small></div><div style="text-align:left"><div class="no">' + esc(toFa(r.code || '')) + '</div><small>' + esc(toFa(r.date || '')) + (r.time ? ' · ساعت ' + esc(toFa(r.time)) : '') + '</small></div></div>'
      + '<div class="kvg">' + kv('نوع رخداد', esc(hseTypeT(r.type))) + kv('شدت', esc(hseSevT(r.sev) || '')) + kv('محل', esc(r.zone || '')) + kv('پیمانکار', esc(r.ctr || '')) + kv('افراد درگیر', esc(r.people || '')) + kv('ثبت‌کننده', esc(r.by || '')) + '</div>'
      + '<div class="bx"><u>شرح رخداد</u><p>' + esc(r.desc || '—') + '</p></div>'
      + '<div class="bx"><u>عامل / علت</u><p>' + esc(r.cause || '—') + '</p></div>'
      + (String(r.action || '').trim() ? '<div class="bx"><u>اقدام اصلاحی</u><p>' + esc(r.action) + '</p><small>' + [r.aOwn ? 'مسئول: ' + esc(r.aOwn) : '', r.aDue ? 'موعد: ' + esc(toFa(r.aDue)) : '', 'وضعیت: ' + esc(hseActTxt(r)) + (r.aDoneAt ? ' (' + esc(toFa(r.aDoneAt)) + ')' : '')].filter(Boolean).join(' · ') + '</small></div>' : '')
      + (F ? '<div class="bx"><u>جریمه</u><p>' + esc([F.target, F.name].filter(Boolean).join(' — ')) + '</p><small>' + [hseAmt(r) ? 'مبلغ: ' + esc(hseMoney(hseAmt(r))) : '', F.reason ? 'علت: ' + esc(F.reason) : ''].filter(Boolean).join(' · ') + '</small></div>' : '')
      + (imgs.length ? '<h2>تصاویر (' + toFa(imgs.length) + ')</h2><div class="ph">' + imgs.map(a => '<figure>' + (a.pr ? '<img src="' + esc(a.pr) + '" alt="">' : '<span class="nx">عکس در دسترس نیست</span>') + (a.note ? '<figcaption>' + esc(a.note) + '</figcaption>' : '') + '</figure>').join('') + '</div>' : '')
      + (others.length ? '<h2>پیوست‌ها</h2><div>' + others.map(a => esc(a.name || a.url)).join('، ') + '</div>' : '')
      + '<div class="sg"><div>تهیه‌کننده<br>' + esc(r.by || '') + '</div><div>مسئول ایمنی (HSE)</div><div>نمایندهٔ پیمانکار' + (r.ctr ? '<br>' + esc(r.ctr) : '') + '</div></div>'
      + '<div class="foot">چاپ: ' + esc(activeUserName() || '') + ' · ' + esc(toFa(todayShamsi())) + '</div></section>';
    hsePrint(html, 'گزارش ' + toFa(r.code || 'HSE') + ' - ' + toFa(r.date || '').replace(/\//g, '-'));
  }
  window.hseOnePdf = id => { const r = hseState.list.find(x => String(x.id) === String(id)); if(r) hsePrintOne(r).catch(e => { hsePrBusy = false; try{ shrToast('چاپ آماده نشد: ' + (e && e.message || e)); }catch(er){} }); };
  /* صفحه‌کلید گوشی — html.kb-open تا نوار پایین پنهان شود؛ بعد از بستن، جای عناصر fixed دوباره حساب می‌شود (iOS) */
  (function(){
    const mob = () => { try{ return !window.matchMedia('(min-width:1180px)').matches; }catch(e){ return false; } };
    const editable = el => !!(el && el.matches && (el.matches('textarea, select, [contenteditable="true"]') || (el.matches('input') && !/^(checkbox|radio|button|submit|reset|file|range|color|hidden|image)$/i.test(el.type || ''))));
    const H = document.documentElement; let base = window.innerHeight, t = 0;
    const calc = () => { t = 0; if(!mob()){ H.classList.remove('kb-open'); return; }
      const vv = window.visualViewport, vh = vv ? vv.height : window.innerHeight;
      if(!editable(document.activeElement)) base = Math.max(base, window.innerHeight);
      const shrunk = vh < base * 0.8;
      const on = editable(document.activeElement) && (shrunk || /iPhone|iPad|iPod|Android/i.test(navigator.userAgent));
      if(H.classList.contains('kb-open') !== on){ H.classList.toggle('kb-open', on);
        if(!on) requestAnimationFrame(() => { try{ window.scrollTo(window.scrollX, window.scrollY); }catch(e){} }); } };
    const soon = d => { clearTimeout(t); t = setTimeout(calc, d || 60); };
    document.addEventListener('focusin', () => soon(30), true);
    document.addEventListener('focusout', () => soon(120), true);
    try{ if(window.visualViewport) visualViewport.addEventListener('resize', () => soon(40)); }catch(e){}
    window.addEventListener('orientationchange', () => { base = 0; soon(400); });
    window.addEventListener('resize', () => { if(!editable(document.activeElement)) base = window.innerHeight; soon(80); });
  })();
  /* ۸۵۳: iOS گاهی بعد از بسته شدن صفحه‌کلید یا جمع شدن نوار سافاری، لایهٔ fixed را با ارتفاع کهنه می‌کشد و نوار پایین وسط صفحه می‌ماند.
     فاصلهٔ پایینِ دیدنی (visualViewport) تا پایینِ لایه اندازه گرفته و نوار همان‌قدر پایین برده می‌شود؛ بعد از هر تغییر هم جای fixed دوباره حساب می‌شود */
  (function(){
    const vv = window.visualViewport; if(!vv) return;
    const H = document.documentElement; let t = 0, last = 0;
    const fix = () => { t = 0;
      let d = 0;
      if(!H.classList.contains('kb-open') && vv.scale < 1.02 && !window.matchMedia('(min-width:1180px)').matches){
        d = Math.round(vv.offsetTop + vv.height - window.innerHeight);
        if(d < 3 || d > window.innerHeight * 0.6) d = 0;
      }
      if(d !== last){ last = d; H.style.setProperty('--vvFix', d + 'px'); }
    };
    const soon = (ms) => { clearTimeout(t); t = setTimeout(fix, ms || 80); };
    const nudge = () => { if(H.classList.contains('kb-open')) return; try{ window.scrollTo(window.scrollX, window.scrollY); }catch(e){} soon(60); };
    vv.addEventListener('resize', () => soon(80));
    vv.addEventListener('scroll', () => soon(120));
    window.addEventListener('scroll', () => { if(last) soon(150); }, {passive:true});
    document.addEventListener('focusout', () => setTimeout(nudge, 350), true);
    document.addEventListener('visibilitychange', () => { if(!document.hidden) setTimeout(nudge, 200); });
    window.addEventListener('pageshow', () => setTimeout(nudge, 200));
    window.addEventListener('orientationchange', () => setTimeout(nudge, 500));
    soon(500);
  })();
  window.hseOpenCode = async function(code){
    try{ switchTab('tasks'); }catch(e){}
    try{ window.wsSet && window.wsSet('hse'); }catch(e){}
    try{ await hseLoad(true); }catch(e){}
    hseState.tab = 'list'; hseState.f = 'all'; hseState.q = '';
    const c = toEn(String(code || '')).trim(), r = c ? hseState.list.find(x => toEn(String(x.code || '')).trim() === c || String(x.id) === c) : null;
    hseState.sel = r ? r.id : '';
    try{ await hseRender(); }catch(e){}
    if(r) setTimeout(() => { try{ const n = document.querySelector('#hseArea [data-hssel="' + CSS.escape(r.id) + '"]'); if(n) n.scrollIntoView({behavior: 'smooth', block: 'center'}); }catch(e){} }, 250);
  };
  async function hseRender(){
    const host = document.getElementById('hseArea'), body = document.getElementById('hseBody'); if(!host || !body) return;
    host.querySelectorAll('#hseTabs [data-hstab]').forEach(b => b.classList.toggle('on', b.dataset.hstab === hseState.tab));
    if(!hseState.t) body.innerHTML = '<div class="empty">در حال دریافت گزارش‌های ایمنی…</div>';
    await hseLoad();
    try{ if(typeof wrkLoadWorkers === 'function') wrkLoadWorkers().then(() => hseWrkList()); }catch(e){}
    hseWrkList();
    const side = document.getElementById('hseSide');
    if(side){ const ym = toEn(todayShamsi()).slice(0, 7); const n = hseState.list.filter(r => r.type === 'inc' && toEn(String(r.date || '')).slice(0, 7) === ym).length;
      side.innerHTML = n ? '<b class="prc-hotlbl">' + toFa(n) + ' حادثه این ماه</b>' : 'بدون حادثه در این ماه'; }
    uiView(body, hseState.tab === 'new' ? hseNewHtml() : hseListHtml());
  }

  /* ====== گزارش ایمنی و HSE (بازه، پیمانکار، نوع) + اکسل و PDF ====== */
  const hrp = {from:'', to:'', ctr:'', type:'all'};
  const hseRepCan = () => { try{ return canAny('write.hse', 'hse.notify', 'rep.hse'); }catch(e){ return false; } };
  const hseAmt = r => parseInt(toEn(String((r.fine && r.fine.amount) || '')).replace(/\D/g, ''), 10) || 0;
  const hseD = v => toEn(String(v || '')).replace(/-/g, '/');
  function hseRepRows(){
    const f = hseD(hrp.from), t = hseD(hrp.to);
    return hseState.list.filter(r => { const d = hseD(r.date);
      return (!f || d >= f) && (!t || d <= t) && (!hrp.ctr || nameKey(r.ctr || '') === nameKey(hrp.ctr) || (r.fine && r.fine.on && nameKey(r.fine.name || '') === nameKey(hrp.ctr)))
        && (hrp.type === 'all' || (hrp.type === 'fine' ? (r.fine && r.fine.on) : hrp.type === 'open' ? hseActOpen(r) : r.type === hrp.type)); })
      .sort((a, b) => hseD(b.date).localeCompare(hseD(a.date)) || String(b.code).localeCompare(String(a.code)));
  }
  function hseRepStats(L){
    const by = k => L.filter(r => r.type === k).length, fines = L.filter(r => r.fine && r.fine.on);
    const C = new Map(); L.forEach(r => { const n = r.ctr || (r.fine && r.fine.on && r.fine.target === 'پیمانکار' ? r.fine.name : '') || '—';
      const c = C.get(n) || {n, all:0, inc:0, near:0, uns:0, fine:0, amt:0, open:0, late:0}; c.all++;
      if(r.type === 'inc') c.inc++; else if(r.type === 'near') c.near++; else if(r.type === 'act' || r.type === 'cond') c.uns++;
      if(r.fine && r.fine.on){ c.fine++; c.amt += hseAmt(r); } if(hseActOpen(r)){ c.open++; if(hseActLate(r)) c.late++; } C.set(n, c); });
    return {all: L.length, inc: by('inc'), near: by('near'), act: by('act'), cond: by('cond'), fineN: fines.length, amt: fines.reduce((t, r) => t + hseAmt(r), 0),
      open: L.filter(hseActOpen).length, late: L.filter(r => hseActLate(r)).length, high: L.filter(r => r.sev === 'high').length,
      ctr: Array.from(C.values()).sort((a, b) => b.inc - a.inc || b.all - a.all)};
  }
  const hseMoney = n => n ? toFa(n.toLocaleString('en-US')) + ' تومان' : '—';
  /* عکس‌های گزارش HSE همراه شرح، پیمانکار، تاریخ و محل */
  function hseRepPhotos(L){ const out = []; L.forEach(r => { let A = []; try{ A = attachList(r.files || '').filter(a => ATT_KIND(a.ext) === 'img'); }catch(e){} A.forEach(a => out.push({a, r})); }); return out; }
  function hseRepPhotosHtml(L){
    const P = hseRepPhotos(L); if(!P.length) return '';
    const shown = P.slice(0, hrp.phN || 24);
    return '<div class="hr-box hr-phs"><h4>عکس‌ها <span>' + toFa(P.length) + '</span></h4>'
      + '<div class="hr-phg" data-fvl="' + esc(shown.map(x => x.a.full).join('\n')) + '" data-fvtitle="عکس‌های گزارش HSE">'
      + shown.map(({a, r}, i) => '<figure class="hr-ph s-' + esc(r.sev || '') + '">'
          + '<button type="button" class="hr-phb" data-fv="' + i + '" aria-label="نمایش عکس">' + (attThumb(a) || (/^https?:/i.test(String(a.url || '')) ? '<img class="att-th" src="' + esc(String(a.url).split('#')[0]) + '" loading="lazy" decoding="async" referrerpolicy="no-referrer" alt="">' : '<span class="hr-phx">' + esc((a.ext || '').toUpperCase()) + '</span>')) + '<em class="hr-ty t-' + esc(r.type) + '">' + esc(hseTypeT(r.type)) + '</em></button>'
          + '<figcaption><div class="hr-pm"><b>' + esc(toFa(r.date || '')) + '</b><span class="cd">' + esc(toFa(r.code || '')) + '</span></div>'
          + '<p>' + esc(a.note || r.desc || 'بدون شرح') + '</p>'
          + '<div class="hr-pf">' + (r.ctr ? '<span class="hr-pc">' + (window.ctrAva ? window.ctrAva(r.ctr, 'xs') : '') + '<b>' + esc(r.ctr) + '</b></span>' : '<span class="hr-pc none">بدون پیمانکار</span>')
          + (r.zone ? '<small>' + esc(r.zone) + '</small>' : '') + '</div></figcaption></figure>').join('')
      + '</div>' + (P.length > shown.length ? '<button type="button" class="hr-sec hr-phmore" data-hrphm>نمایش ' + toFa(Math.min(24, P.length - shown.length)) + ' عکس دیگر</button>' : '') + '</div>';
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-hrphm]'); if(!b) return; e.preventDefault(); hrp.phN = (hrp.phN || 24) + 24; try{ window.hseRepRender(); }catch(er){} });
  const hseRange = () => (hrp.from ? 'از ' + toFa(hrp.from) : 'از ابتدا') + ' تا ' + (hrp.to ? toFa(hrp.to) : 'امروز');
  const hseActTxt = r => !String(r.action || '').trim() ? '—' : !hseActOpen(r) ? 'انجام شد' : hseActLate(r) ? toFa(hseActLate(r)) + ' روز دیرکرد' : 'باز';
  window.hseRepRender = async function(){
    let R = document.getElementById('hseRep');
    if(!R){ const pv = document.getElementById('reportView'); if(!pv) return; R = document.createElement('div'); R.id = 'hseRep'; pv.parentNode.insertBefore(R, pv); }
    if(!hseRepCan()){ R.innerHTML = '<div class="hr-w"><div class="hr-emp"><b>دسترسی ندارید</b><small>این گزارش برای مسئولان ایمنی و مدیریت است.</small><button type="button" class="mini" data-myacc="hse">درخواست دسترسی</button></div></div>'; return; }
    if(!hrp.init){ hrp.init = 1; const T = toEn(todayShamsi()); hrp.from = T.slice(0, 8) + '01'; hrp.to = T; }
    if(!R.firstChild) R.innerHTML = '<div class="hr-w"><div class="hr-emp">در حال دریافت…</div></div>';
    await hseLoad();
    const L = hseRepRows(), S = hseRepStats(L);
    const ctrs = Array.from(new Set(hseState.list.map(r => r.ctr).concat(hseState.list.filter(r => r.fine && r.fine.on && r.fine.target === 'پیمانکار').map(r => r.fine.name)).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'fa'));
    const chip = (k, t, n) => '<button type="button" class="' + (hrp.type === k ? 'on' : '') + '" data-hrt="' + k + '">' + t + (n != null ? ' <i>' + toFa(n) + '</i>' : '') + '</button>';
    const all = hseState.list.filter(r => { const d = hseD(r.date), f = hseD(hrp.from), t = hseD(hrp.to); return (!f || d >= f) && (!t || d <= t); });
    const kpi = (v, t, cls, sub) => '<div class="hr-k' + (cls ? ' ' + cls : '') + '"><b>' + v + '</b><small>' + t + '</small>' + (sub ? '<em>' + sub + '</em>' : '') + '</div>';
    const mx = Math.max(1, S.inc, S.near, S.act, S.cond, S.fineN);
    const bar = (t, n, c) => '<div class="hr-br"><span>' + t + '</span><i><u style="width:' + Math.round(n / mx * 100) + '%;--bc:' + c + '"></u></i><b>' + toFa(n) + '</b></div>';
    R.innerHTML = '<div class="hr-w"><section class="hr-card">'
      + '<div class="hr-h"><div class="hr-tt"><b>گزارش ایمنی و HSE</b><small>' + esc(hseRange()) + (hrp.ctr ? ' · ' + esc(hrp.ctr) : '') + '</small></div>'
      +   '<div class="hr-hb"><button type="button" class="hr-sec" data-hrcsv>اکسل</button><button type="button" class="hr-sec pri" data-hrpdf>PDF / چاپ</button></div></div>'
      + '<div class="hr-f"><label><u>از تاریخ</u><input type="text" class="hr-from date-in" inputmode="numeric" value="' + esc(toFa(hrp.from)) + '" placeholder="۱۴۰۵/۰۱/۰۱"></label>'
      +   '<label><u>تا تاریخ</u><input type="text" class="hr-to date-in" inputmode="numeric" value="' + esc(toFa(hrp.to)) + '" placeholder="امروز"></label>'
      +   '<label class="hr-cw"><u>پیمانکار</u><select class="hr-ctr"><option value="">همهٔ پیمانکاران</option>' + ctrs.map(n => '<option' + (nameKey(n) === nameKey(hrp.ctr) ? ' selected' : '') + '>' + esc(n) + '</option>').join('') + '</select></label>'
      +   '<div class="hr-qk"><button type="button" data-hrq="m">این ماه</button><button type="button" data-hrq="3">سه ماه</button><button type="button" data-hrq="y">امسال</button><button type="button" data-hrq="a">همه</button></div></div>'
      + '<div class="hr-chips">' + chip('all', 'همه', all.length) + HSE_TYPES.filter(x => x[0] !== 'fine').map(([k, t]) => chip(k, t, all.filter(r => r.type === k).length)).join('') + chip('fine', 'جریمه‌دار', all.filter(r => r.fine && r.fine.on).length) + chip('open', 'اقدام باز', all.filter(hseActOpen).length) + '</div>'
      + '<div class="hr-kpis">' + kpi(toFa(S.all), 'گزارش') + kpi(toFa(S.inc), 'حادثه', S.inc ? 'bad' : '', S.high ? toFa(S.high) + ' شدید' : '') + kpi(toFa(S.near), 'شبه‌حادثه')
      +   kpi(toFa(S.act + S.cond), 'رفتار/شرایط ناایمن') + kpi(toFa(S.fineN), 'جریمه', '', S.amt ? hseMoney(S.amt) : '') + kpi(toFa(S.open), 'اقدام باز', S.late ? 'bad' : '', S.late ? toFa(S.late) + ' دیرکرد' : '') + '</div>'
      + (L.length ? '<div class="hr-2"><div class="hr-box"><h4>بر پایهٔ نوع</h4>' + bar('حادثه', S.inc, '#c0392b') + bar('شبه‌حادثه', S.near, '#d0662a') + bar('رفتار ناایمن', S.act, '#c98a1c') + bar('شرایط ناایمن', S.cond, '#8a6d1c') + bar('جریمه', S.fineN, '#6d5bb5') + '</div>'
      +   '<div class="hr-box"><h4>بر پایهٔ پیمانکار</h4><div class="hr-tw"><table class="hr-t"><thead><tr><th>پیمانکار</th><th>گزارش</th><th>حادثه</th><th>ناایمن</th><th>جریمه</th><th>اقدام باز</th></tr></thead><tbody>'
      +     S.ctr.map(c => '<tr><td class="n"><span class="hr-nm">' + (c.n !== '—' && window.ctrAva ? window.ctrAva(c.n, 'xs') : '') + '<b>' + esc(c.n) + '</b></span></td><td>' + toFa(c.all) + '</td><td' + (c.inc ? ' class="bad"' : '') + '>' + toFa(c.inc) + '</td><td>' + toFa(c.uns) + '</td><td>' + (c.fine ? toFa(c.fine) + (c.amt ? '<small>' + hseMoney(c.amt) + '</small>' : '') : '—') + '</td><td' + (c.late ? ' class="bad"' : '') + '>' + (c.open ? toFa(c.open) + (c.late ? '<small>' + toFa(c.late) + ' دیرکرد</small>' : '') : '—') + '</td></tr>').join('')
      +   '</tbody></table></div></div></div>'
      +   '<div class="hr-box"><h4>فهرست گزارش‌ها <span>' + toFa(L.length) + '</span></h4><div class="hr-tw"><table class="hr-t hr-l"><thead><tr><th>تاریخ</th><th>کد</th><th>نوع</th><th>شدت</th><th>محل</th><th>پیمانکار</th><th>شرح</th><th>اقدام اصلاحی</th><th>جریمه</th></tr></thead><tbody>'
      +     L.map(r => '<tr class="s-' + esc(r.sev || '') + '"><td>' + esc(toFa(r.date)) + '</td><td class="cd">' + esc(toFa(r.code)) + '</td><td><em class="hr-ty t-' + esc(r.type) + '">' + esc(hseTypeT(r.type)) + '</em></td><td>' + esc(hseSevT(r.sev) || '—') + '</td><td>' + esc(r.zone || '—') + '</td><td>' + esc(r.ctr || '—') + '</td>'
          + '<td class="d">' + esc(r.desc || '') + (r.cause ? '<small>عامل: ' + esc(r.cause) + '</small>' : '') + '</td><td class="d">' + (String(r.action || '').trim() ? esc(r.action) + '<small class="' + (hseActLate(r) ? 'bad' : '') + '">' + esc(hseActTxt(r)) + (r.aOwn ? ' · ' + esc(r.aOwn) : '') + '</small>' : '—') + '</td>'
          + '<td>' + (r.fine && r.fine.on ? esc(r.fine.name || r.fine.target || '') + (hseAmt(r) ? '<small>' + hseMoney(hseAmt(r)) + '</small>' : '') : '—') + '</td></tr>').join('')
      +   '</tbody></table></div></div>' + hseRepPhotosHtml(L)
        : '<div class="hr-emp"><b>گزارشی در این بازه نیست</b><small>بازهٔ تاریخ یا فیلترها را تغییر دهید.</small></div>')
      + '</section></div>';
  };
  function hseRepCsv(){
    const L = hseRepRows();
    const rows = [['تاریخ', 'ساعت', 'کد', 'نوع', 'شدت', 'محل', 'پیمانکار', 'افراد', 'شرح', 'عامل', 'اقدام اصلاحی', 'مسئول اقدام', 'موعد اقدام', 'وضعیت اقدام', 'جریمه برای', 'نام جریمه‌شده', 'مبلغ جریمه (تومان)', 'علت جریمه', 'ثبت‌کننده']];
    L.forEach(r => { const F = r.fine && r.fine.on ? r.fine : {}; rows.push([toEn(r.date), r.time || '', r.code, hseTypeT(r.type), hseSevT(r.sev), r.zone || '', r.ctr || '', r.people || '', r.desc || '', r.cause || '', r.action || '', r.aOwn || '', r.aDue || '', hseActTxt(r), F.target || '', F.name || '', hseAmt(r) || '', F.reason || '', r.by || '']); });
    const csv = '﻿' + rows.map(x => x.map(v => { const t = String(v == null ? '' : v); return /[",\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; }).join(',')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], {type: 'text/csv;charset=utf-8'}));
    a.download = 'گزارش-HSE-' + toEn(hrp.from || '').replace(/\//g, '-') + '-تا-' + toEn(hrp.to || '').replace(/\//g, '-') + '.csv'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  async function hseRepPdf(Lx, subx){
    const L = Lx || hseRepRows(), S = hseRepStats(L);
    if(hsePrBusy) return;
    let PH = hseRepPhotos(L).slice(0, 60);
    if(PH.length){ hsePrBusy = true; try{ shrToast('آماده‌سازی ' + toFa(PH.length) + ' عکس برای چاپ…'); }catch(e){}
      try{ const U = await Promise.all(PH.map(x => hsePrImg(x.a).catch(() => ''))); PH = PH.map((x, i) => Object.assign({}, x, {u: U[i]})).filter(x => x.u); }catch(e){ PH = []; } hsePrBusy = false; }
    const phHtml = PH.length ? '<h2>عکس‌ها (' + toFa(PH.length) + ')</h2><div class="pg">' + PH.map(({u, a, r}) => '<figure><img src="' + esc(u) + '" alt=""><figcaption><b>' + esc(toFa(r.date || '')) + ' · ' + esc(toFa(r.code || '')) + ' · ' + esc(hseTypeT(r.type)) + '</b><span>' + esc(a.note || r.desc || '') + '</span><small>' + esc([r.ctr || 'بدون پیمانکار', r.zone || ''].filter(Boolean).join(' · ')) + '</small></figcaption></figure>').join('') + '</div>' : '';
    const proj = hseProj();
    const td = v => '<td>' + v + '</td>';
    const html = '<section class="hse-pr"><style>'
      + '.hse-pr{font-family:Vazirmatn,Tahoma,sans-serif;direction:rtl;color:#15171b;font-size:10.5px;}'
      + '.hse-pr h1{font-size:17px;margin:0 0 2px;} .hse-pr .sub{color:#666;margin-bottom:12px;font-size:11px;}'
      + '.hse-pr .k{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin-bottom:12px;} .hse-pr .k div{border:1px solid #ddd;border-radius:8px;padding:6px 8px;} .hse-pr .k b{display:block;font-size:16px;} .hse-pr .k small{color:#666;} .hse-pr .k .bad b{color:#c0392b;}'
      + '.hse-pr h2{font-size:12.5px;margin:12px 0 6px;} .hse-pr table{width:100%;border-collapse:collapse;} .hse-pr th,.hse-pr td{border:1px solid #d8dbe0;padding:4px 5px;text-align:right;vertical-align:top;} .hse-pr th{background:#f1f3f6;font-weight:700;}'
      + '.hse-pr tr{break-inside:avoid;page-break-inside:avoid;} .hse-pr small{display:block;color:#666;} .hse-pr .bad{color:#c0392b;font-weight:700;} .hse-pr .foot{margin-top:14px;color:#888;font-size:9.5px;}'
      + '.hse-pr .pg{display:grid;grid-template-columns:1fr 1fr;gap:10px;} .hse-pr figure{margin:0;border:1px solid #d8dbe0;border-radius:8px;overflow:hidden;break-inside:avoid;page-break-inside:avoid;} .hse-pr figure img{display:block;width:100%;height:190px;object-fit:contain;background:#f4f5f7;} .hse-pr figcaption{padding:6px 8px;display:flex;flex-direction:column;gap:2px;} .hse-pr figcaption span{color:#222;}'
      + '</style>'
      + '<h1>گزارش ایمنی و HSE' + (proj ? ' — ' + esc(proj.trim()) : '') + '</h1><div class="sub">' + (subx != null ? esc(subx) : esc(hseRange()) + (hrp.ctr ? ' · پیمانکار: ' + esc(hrp.ctr) : '') + (hrp.type !== 'all' ? ' · ' + esc(hrp.type === 'open' ? 'اقدام باز' : hrp.type === 'fine' ? 'جریمه‌دار' : hseTypeT(hrp.type)) : '')) + '</div>'
      + '<div class="k"><div><b>' + toFa(S.all) + '</b><small>گزارش</small></div><div class="' + (S.inc ? 'bad' : '') + '"><b>' + toFa(S.inc) + '</b><small>حادثه</small></div><div><b>' + toFa(S.near) + '</b><small>شبه‌حادثه</small></div><div><b>' + toFa(S.act + S.cond) + '</b><small>رفتار/شرایط ناایمن</small></div><div><b>' + toFa(S.fineN) + '</b><small>جریمه · ' + esc(hseMoney(S.amt)) + '</small></div><div class="' + (S.late ? 'bad' : '') + '"><b>' + toFa(S.open) + '</b><small>اقدام باز' + (S.late ? ' · ' + toFa(S.late) + ' دیرکرد' : '') + '</small></div></div>'
      + (S.ctr.length ? '<h2>بر پایهٔ پیمانکار</h2><table><thead><tr><th>پیمانکار</th><th>گزارش</th><th>حادثه</th><th>ناایمن</th><th>جریمه</th><th>مبلغ جریمه</th><th>اقدام باز</th></tr></thead><tbody>'
          + S.ctr.map(c => '<tr>' + td('<b>' + esc(c.n) + '</b>') + td(toFa(c.all)) + td(toFa(c.inc)) + td(toFa(c.uns)) + td(toFa(c.fine)) + td(esc(hseMoney(c.amt))) + td(toFa(c.open) + (c.late ? '<small class="bad">' + toFa(c.late) + ' دیرکرد</small>' : '')) + '</tr>').join('') + '</tbody></table>' : '')
      + '<h2>فهرست گزارش‌ها (' + toFa(L.length) + ')</h2><table><thead><tr><th>تاریخ</th><th>کد</th><th>نوع / شدت</th><th>محل</th><th>پیمانکار</th><th>شرح و عامل</th><th>اقدام اصلاحی</th><th>جریمه</th></tr></thead><tbody>'
      + (L.length ? L.map(r => '<tr>' + td(esc(toFa(r.date))) + td(esc(toFa(r.code))) + td(esc(hseTypeT(r.type)) + '<small>' + esc(hseSevT(r.sev) || '') + '</small>') + td(esc(r.zone || '—')) + td(esc(r.ctr || '—'))
          + td(esc(r.desc || '') + (r.cause ? '<small>عامل: ' + esc(r.cause) + '</small>' : '')) + td(String(r.action || '').trim() ? esc(r.action) + '<small class="' + (hseActLate(r) ? 'bad' : '') + '">' + esc(hseActTxt(r)) + (r.aOwn ? ' · ' + esc(r.aOwn) : '') + (r.aDue ? ' · موعد ' + esc(toFa(r.aDue)) : '') + '</small>' : '—')
          + td(r.fine && r.fine.on ? esc(r.fine.name || r.fine.target || '') + '<small>' + esc(hseMoney(hseAmt(r))) + (r.fine.reason ? ' · ' + esc(r.fine.reason) : '') + '</small>' : '—') + '</tr>').join('') : '<tr><td colspan="8">گزارشی در این بازه نیست.</td></tr>')
      + '</tbody></table>' + phHtml + '<div class="foot">تهیه: ' + esc(activeUserName() || '') + ' · ' + esc(toFa(todayShamsi())) + '</div></section>';
    hsePrint(html, Lx ? 'فهرست گزارش‌های HSE - ' + toFa(todayShamsi()).replace(/\//g, '-') : 'گزارش HSE - ' + toFa(hrp.from || '').replace(/\//g, '-') + ' تا ' + toFa(hrp.to || '').replace(/\//g, '-'));
  }
  (function(){
    const sync = () => { const b = document.querySelector('#viewKindCaps [data-kind="hse"]'); if(b) b.hidden = !hseRepCan(); };
    setTimeout(sync, 3000); uiSync(sync, 15000);
    document.addEventListener('click', e => {
      const b = e.target.closest && e.target.closest('#viewKindCaps .kcap'); if(!b) return;
      const pv = document.getElementById('panelView');
      if(b.dataset.kind !== 'hse'){ if(pv) pv.classList.remove('hse-on'); const R = document.getElementById('hseRep'); if(R) R.hidden = true; return; }
      e.preventDefault(); e.stopPropagation();
      document.querySelectorAll('#viewKindCaps .kcap').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
      const rc = document.getElementById('rangeCaps'); if(rc) rc.style.display = 'none';
      if(pv) pv.classList.add('hse-on');
      window.hseRepRender().then(() => { const R = document.getElementById('hseRep'); if(R) R.hidden = false; });
    }, true);
    document.addEventListener('click', e => {
      const R = e.target.closest && e.target.closest('#hseRep'); if(!R) return; const t = e.target;
      const c = t.closest('[data-hrt]'); if(c){ hrp.type = c.dataset.hrt; window.hseRepRender(); return; }
      const q = t.closest('[data-hrq]'); if(q){ const T = toEn(todayShamsi()), k = q.dataset.hrq; hrp.to = T;
        if(k === 'm') hrp.from = T.slice(0, 8) + '01'; else if(k === 'y') hrp.from = T.slice(0, 5) + '01/01'; else if(k === 'a'){ hrp.from = ''; hrp.to = ''; }
        else { let y = +T.slice(0, 4), m = +T.slice(5, 7) - 2; if(m < 1){ m += 12; y--; } hrp.from = y + '/' + String(m).padStart(2, '0') + '/01'; }
        window.hseRepRender(); return; }
      if(t.closest('[data-hrcsv]')){ hseRepCsv(); return; }
      if(t.closest('[data-hrpdf]')){ hseRepPdf(); return; }
    });
    document.addEventListener('change', e => {
      const t = e.target; if(!t || !t.closest || !t.closest('#hseRep')) return;
      if(t.classList.contains('hr-ctr')){ hrp.ctr = t.value; window.hseRepRender(); return; }
      if(t.classList.contains('hr-from') || t.classList.contains('hr-to')){ const v = String(t.value || '').trim(), d = v ? normDate(v) : '';
        if(v && !d){ try{ needField(t, 'تاریخ را به شکل ۱۴۰۵/۰۹/۰۱ بنویسید'); }catch(er){} return; }
        hrp[t.classList.contains('hr-from') ? 'from' : 'to'] = d || ''; window.hseRepRender(); }
    });
  })();

  /* ====== ایمنی در کارت پیمانکار ====== */
  /* آمار ایمنی برای کاشی‌های بالای خانه (همگام؛ بار اول در پس‌زمینه می‌خواند و خانه را تازه می‌کند) */
  window.hseHomeStat = function(){
    if(!hseRepCan()) return null;
    if(!hseState.t){ if(!window.hseHomeStat.__ld){ window.hseHomeStat.__ld = 1; hseLoad().then(() => { try{ window.homeSoon && window.homeSoon(); }catch(e){} }).catch(() => {}); } return {ld: false}; }
    const ym = toEn(todayShamsi()).slice(0, 7), M = hseState.list.filter(r => hseD(r.date).slice(0, 7) === ym);
    const fines = M.filter(r => r.fine && r.fine.on), open = hseState.list.filter(hseActOpen);
    return {ld: true, inc: M.filter(r => r.type === 'inc').length, uns: M.filter(r => r.type === 'act' || r.type === 'cond').length, near: M.filter(r => r.type === 'near').length, ev: M.filter(r => r.type !== 'fine').length, all: M.length, fineN: fines.length, amt: fines.reduce((t, r) => t + hseAmt(r), 0), open: open.length, late: open.filter(r => hseActLate(r)).length};
  };
  window.hseGoRep = () => { hrp.init = 0; hrp.ctr = ''; hrp.type = 'all'; try{ switchTab('view'); }catch(e){} setTimeout(() => { const k = document.querySelector('#viewKindCaps [data-kind="hse"]'); if(k){ k.hidden = false; k.click(); } }, 250); };
  window.hseCtrSlot = name => '<div class="hse-ctr" data-hsectr="' + esc(name) + '"></div>';
  window.hseCtrFill = async function(){
    const slots = Array.from(document.querySelectorAll('[data-hsectr]:not([data-done])')); if(!slots.length) return;
    try{ await hseLoad(); }catch(e){ return; }
    const money = hseRepCan();
    slots.forEach(el => {
      el.dataset.done = '1'; const nm = el.dataset.hsectr, k = nameKey(nm);
      const L = hseState.list.filter(r => nameKey(r.ctr || '') === k || (r.fine && r.fine.on && r.fine.target === 'پیمانکار' && nameKey(r.fine.name || '') === k))
        .sort((a, b) => hseD(b.date).localeCompare(hseD(a.date)));
      if(!L.length) return;
      const inc = L.filter(r => r.type === 'inc'), fines = L.filter(r => r.fine && r.fine.on), open = L.filter(hseActOpen), late = open.filter(r => hseActLate(r));
      const amt = fines.reduce((t, r) => t + hseAmt(r), 0);
      let free = null; if(inc.length){ try{ free = daysSince(inc[0].date); }catch(e){} }
      const show = open.concat(L.filter(r => !hseActOpen(r))).slice(0, 4);
      el.innerHTML = '<div class="pf-view hse-cv"><div class="pf-vh"><b>ایمنی (HSE)</b><small>' + toFa(L.length) + ' گزارش' + (money ? ' · <button type="button" class="hse-cvl" data-hsecrep="' + esc(nm) + '">گزارش کامل ›</button>' : '') + '</small></div>'
        + '<div class="qc-cs hse-cs"><span><b class="' + (inc.length ? 'bad' : '') + '">' + toFa(inc.length) + '</b><u>حادثه' + (free != null ? ' · ' + toFa(free) + ' روز بی‌حادثه' : '') + '</u></span>'
        +   '<span><b>' + toFa(fines.length) + '</b><u>جریمه' + (money && amt ? ' · ' + toFa(amt.toLocaleString('en-US')) + ' ت' : '') + '</u></span>'
        +   '<span><b class="' + (late.length ? 'bad' : '') + '">' + toFa(open.length) + '</b><u>اقدام باز' + (late.length ? ' · ' + toFa(late.length) + ' دیرکرد' : '') + '</u></span></div>'
        + show.map(r => '<div class="hse-cr t-' + esc(r.type) + '"><em class="hr-ty t-' + esc(r.type) + '">' + esc(hseTypeT(r.type)) + '</em><span class="hse-crd"><b>' + esc(String(r.desc || '').split('\n')[0].slice(0, 80) || '—') + '</b><small>' + esc(toFa(r.date)) + (r.zone ? ' · <bdi>' + esc(r.zone) + '</bdi>' : '') + ' · <bdi dir="ltr">' + esc(toFa(r.code)) + '</bdi></small></span>'
          + (String(r.action || '').trim() ? '<i class="hse-cst ' + (!hseActOpen(r) ? 'ok' : hseActLate(r) ? 'bad' : 'open') + '">' + esc(hseActTxt(r)) + '</i>' : '') + '</div>').join('')
        + '</div>';
      /* در کارت پیمانکار، ایمنی زبانهٔ خودش را دارد؛ در «خلاصه» فقط یک خط */
      try{
        const sp = el.closest('.ct-body') && el.closest('.ct-body').querySelector('.hr-split.ct2'), tabs = sp && sp.querySelector(':scope > .hr-tabs');
        if(sp && tabs){
          sp.querySelectorAll(':scope > .hr-pane[data-pane="hse"]').forEach(x => x.remove());
          tabs.querySelectorAll(':scope > [data-hrtab="hse"]').forEach(x => x.remove());
          const pane = document.createElement('div'); pane.className = 'hr-pane'; pane.dataset.pane = 'hse'; pane.appendChild(el); sp.appendChild(pane);
          const bad = inc.length || late.length;
          tabs.insertAdjacentHTML('beforeend', '<button type="button" data-hrtab="hse">ایمنی<i' + (bad ? ' class="bad"' : '') + '>' + toFa(L.length) + '</i></button>');
          const sm = sp.querySelector(':scope > .hr-pane[data-pane="sum"]');
          if(sm){ sm.querySelectorAll(':scope > .hse-sum').forEach(x => x.remove());
            sm.insertAdjacentHTML('beforeend', '<button type="button" class="hse-sum" data-hsetab="1"><span class="hse-si">' + (typeof HSE_ICO !== 'undefined' ? HSE_ICO : '') + '</span><b>ایمنی (HSE)</b>'
              + '<span class="' + (inc.length ? 'bad' : '') + '"><em>' + toFa(inc.length) + '</em> حادثه</span><span><em>' + toFa(fines.length) + '</em> جریمه</span>'
              + '<span class="' + (late.length ? 'bad' : '') + '"><em>' + toFa(open.length) + '</em> اقدام باز' + (late.length ? ' · ' + toFa(late.length) + ' دیرکرد' : '') + '</span>'
              + (free != null ? '<small>' + toFa(free) + ' روز بی‌حادثه</small>' : '') + '<i class="hse-sa">جزئیات ›</i></button>'); }
        }
      }catch(e){}
    });
  };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-hsetab]'); if(!b) return; const sp = b.closest('.hr-split'); const t = sp && sp.querySelector(':scope > .hr-tabs > [data-hrtab="hse"]'); if(t) t.click(); });
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-hsecrep]'); if(!b) return;
    e.preventDefault(); e.stopPropagation();
    hrp.ctr = b.dataset.hsecrep; hrp.type = 'all'; hrp.init = 1; hrp.from = ''; hrp.to = '';
    try{ const m = document.getElementById('ctProfModal'); if(m){ const x = m.querySelector('[data-ctx]'); if(x) x.click(); else m.remove(); } }catch(er){}
    try{ switchTab('view'); }catch(er){}
    setTimeout(() => { const k = document.querySelector('#viewKindCaps [data-kind="hse"]'); if(k){ k.hidden = false; k.click(); } }, 250);
  }, true);
  function hseWrkList(){
    let dl = document.getElementById('hseWrkList');
    if(!dl){ dl = document.createElement('datalist'); dl.id = 'hseWrkList'; document.body.appendChild(dl); }
    dl.innerHTML = hseWorkerNames().map(n => '<option value="' + esc(n) + '">').join('');
  }
  document.addEventListener('input', e => {
    const q = e.target.closest && e.target.closest('#hseArea .hsl-q'); if(!q) return;
    hseState.q = q.value; clearTimeout(hseState.qt);
    hseState.qt = setTimeout(() => { const pos = q.selectionStart; hseRender().then(() => { const n = document.querySelector('#hseArea .hsl-q'); if(n){ n.focus(); try{ n.setSelectionRange(pos, pos); }catch(err){} } }); }, 250);
  });
  document.addEventListener('click', async e => {
    const host = document.getElementById('hseArea');
    if(!host || !host.contains(e.target)) return;
    const t = e.target;
    const tab = t.closest('[data-hstab]');
    if(tab){ if(hseState.tab === 'new') hseReadDraft(); hseState.tab = tab.dataset.hstab; hseRender(); return; }
    const sv = t.closest('[data-hsv]');
    if(sv){
      hseReadDraft(); const [c, k] = sv.dataset.hsv.split('|'); const D = hseState.draft;
      if(c === 'hs-type'){ D.type = k; if(k === 'fine') D.fine = Object.assign({target:'پیمانکار'}, D.fine || {}, {on: true}); }
      else if(c === 'hs-sev') D.sev = k;
      else if(c === 'hs-ast'){ D.aSt = k; if(k === 'done' && !D.aDoneAt){ D.aDoneAt = todayShamsi(); D.aDoneBy = activeUserName(); } }
      else if(c === 'hs-ftg'){ D.fine.target = k; if(k === 'کارگر' && D.fine.name === D.ctr) D.fine.name = ''; }
      hseRender(); return;
    }
    if(t.closest('[data-hsfine]')){ hseReadDraft(); const D = hseState.draft; D.fine = Object.assign({target:'پیمانکار'}, D.fine || {}, {on: !(D.fine && D.fine.on)}); hseRender(); return; }
    const fc = t.closest('[data-hsf]'); if(fc){ hseState.f = fc.dataset.hsf; hseState.sel = ''; hseRender(); return; }
    const sl = t.closest('[data-hssel]'); if(sl){ const id = sl.dataset.hssel; hseState.sel = (hseState.sel === id && window.innerWidth < 1100) ? '' : id; hseRender();
      if(window.innerWidth < 1100 && hseState.sel) setTimeout(() => { const n = document.querySelector('#hseArea [data-hssel="' + CSS.escape(id) + '"]'); if(n) n.scrollIntoView({behavior: 'smooth', block: 'start'}); }, 30); return; }
    const fw = t.closest('[data-hsfwrk]'); if(fw){ hseFineWrk(hseState.list.find(x => x.id === fw.dataset.hsfwrk)); return; }
    if(t.closest('[data-hspins]')){ issOpen('hse'); return; }
    const pr = t.closest('[data-hsprint]'); if(pr){ window.hseOnePdf(pr.dataset.hsprint); return; }
    if(t.closest('[data-hslpdf]')){ const L = hseShown(); const fl = hseState.f === 'all' ? 'همهٔ گزارش‌ها' : ((HSE_TYPES.find(x => x[0] === hseState.f) || [])[1] || {open:'اقدام باز', late:'اقدام دیرکرد', fine:'جریمه‌دار', high:'شدید'}[hseState.f] || '');
      hseRepPdf(L, fl + (hseState.q ? ' · جست‌وجو: ' + hseState.q : '') + ' · ' + toFa(L.length) + ' گزارش'); return; }
    if(t.closest('[data-hsrep]')){ window.hseGoRep(); return; }
    if(t.closest('[data-hsclear]')){ hseState.draft = null; hseRender(); return; }
    const edb = t.closest('[data-hsedit]');
    if(edb){
      const r = hseState.list.find(x => x.id === edb.dataset.hsedit); if(!r) return;
      hseState.draft = Object.assign({}, r, {editId: r.id, fine: Object.assign({on:false, target:'پیمانکار'}, r.fine || {})});
      hseState.tab = 'new'; hseRender(); try{ host.scrollIntoView({behavior:'smooth', block:'start'}); }catch(err){} return;
    }
    const dn = t.closest('[data-hsdone]');
    if(dn){
      const r = hseState.list.find(x => x.id === dn.dataset.hsdone); if(!r) return;
      const ok = await askConfirm('بستن اقدام اصلاحی', 'اقدام اصلاحی گزارش ' + toFa(r.code) + ' انجام‌شده ثبت شود؟');
      if(!ok) return;
      const nx = Object.assign({}, r, {aSt:'done', aDoneAt: todayShamsi(), aDoneBy: activeUserName(), fine: r.fine && r.fine.on ? r.fine : {}});
      try{ await supaFetch('nudges?id=eq.' + encodeURIComponent(r.id), {method:'PATCH', body:{message: hsePack(nx)}}); Object.assign(r, {aSt:'done', aDoneAt: nx.aDoneAt, aDoneBy: nx.aDoneBy}); hseRender(); }
      catch(err){ showDialog('err','ثبت نشد', 'دوباره تلاش کنید.'); }
      return;
    }
    const del = t.closest('[data-hsdel]');
    if(del){
      const r = hseState.list.find(x => x.id === del.dataset.hsdel); if(!r) return;
      const ok = await askConfirm('حذف گزارش ' + toFa(r.code), 'این گزارش ایمنی برای همیشه حذف می‌شود.');
      if(!ok) return;
      try{ await supaFetch('nudges?id=eq.' + encodeURIComponent(r.id), {method:'DELETE'}); hseState.list = hseState.list.filter(x => x !== r); hseRender(); }
      catch(err){ showDialog('err','حذف نشد', 'دوباره تلاش کنید.'); }
      return;
    }
    if(t.closest('[data-hssave]')){
      hseReadDraft();
      const D = hseState.draft;
      /* خانهٔ خالی همان‌جا قرمز و فوکوس می‌شود (needField)، نه پنجرهٔ هشدار */
      const q = c => host.querySelector('.' + c);
      if(!D.date){ needField(q('hs-date'), 'تاریخ را به شکل ۱۴۰۵/۰۷/۰۱ بنویسید'); return; }
      if(!D.desc){ needField(q('hs-desc'), 'شرح رخداد را بنویسید'); return; }
      if(!D.cause){ needField(q('hs-cause'), 'عامل یا علت رخداد را بنویسید'); return; }
      if(D.type === 'fine' && !(D.fine && D.fine.on)) D.fine = Object.assign({target:'پیمانکار'}, D.fine || {}, {on: true});
      if(q('hs-adue') && q('hs-adue').value.trim() && !D.aDue){ needField(q('hs-adue'), 'موعد را به شکل ۱۴۰۵/۰۹/۲۰ بنویسید'); return; }
      if(D.fine && D.fine.on){
        if(!D.fine.name){ needField(q('hs-fname'), 'نام ' + (D.fine.target || 'پیمانکار') + ' را بنویسید'); return; }
        if(!D.fine.reason){ needField(q('hs-freason'), 'علت جریمه را بنویسید'); return; }
      }
      if(host.querySelector('.hsf-ph .up-field.up-busy')){ showDialog('warn','آپلود تمام نشده','تا پایان آپلود تصویرها صبر کنید.'); return; }
      hseState.busy = true; hseRender();
      try{
        if(D.editId){
          await supaFetch('nudges?id=eq.' + encodeURIComponent(D.editId), {method:'PATCH', body:{message: hsePack(D), date_fa: D.date}});
        }else{
          await hseLoad(true);
          D.code = hseNextCode();
          await supaFetch('nudges', {method:'POST', body:[{date_fa: D.date, from_name: activeUserName(), to_name: activeUserName(), kind: HSE_KIND, item_id: D.code, title: D.code, message: hsePack(D), seen: true}]});
          try{ await hseNotify(D); }catch(err){}
        }
        const code = D.code, was = !!D.editId;
        hseState.draft = null; hseState.busy = false; hseState.tab = 'list';
        await hseLoad(true); await hseRender();
        showDialog('ok', was ? 'ذخیره شد' : 'ثبت شد', 'گزارش ' + toFa(code || '') + (was ? ' ویرایش شد.' : ' ثبت شد و برای مسئولان ایمنی فرستاده شد.'));
      }catch(err){ hseState.busy = false; hseRender(); showDialog('err','ثبت نشد', (err && err.message) || 'دوباره تلاش کنید.'); }
      return;
    }
  });
  async function prcRender(){
    const host = document.getElementById('prcArea'), body = document.getElementById('prcBody'); if(!host || !body) return;
    try{ segInit(document.getElementById('prcTabs'), '.kcap', el => el.classList.contains('on')); }catch(e){}
    host.querySelectorAll('#prcTabs [data-prtab]').forEach(b => b.classList.toggle('on', b.dataset.prtab === prcState.tab));
    if(!prcState.t) body.innerHTML = '<div class="empty">در حال دریافت درخواست‌های خرید…</div>';
    await prcLoad();
    try{ prListsEnsure(); }catch(e){}
    const openAll = prcState.list.reduce((t, r) => t + r.items.filter(prIsOpen).length, 0);
    const hotAll = prcState.list.reduce((t, r) => t + r.items.filter(it => prHot(r, it)).length, 0);
    const side = document.getElementById('prcSide');
    if(side) side.innerHTML = toFa(openAll) + ' قلم باز' + (hotAll ? ' · <b class="prc-hotlbl">' + toFa(hotAll) + ' بحرانی</b>' : '');
    uiView(body, prcState.tab === 'new' ? prNewHtml() : prListHtml());
    try{ prHotCheck(); }catch(e){}
  }
  document.addEventListener('click', async e => {
    const host = document.getElementById('prcArea');
    if(!host || !host.contains(e.target)) return;
    const t = e.target;
    const tab = t.closest('[data-prtab]');
    if(tab){ if(prcState.tab === 'new') prReadDraft(); prcState.tab = tab.dataset.prtab; prcRender(); return; }
    if(t.closest('[data-pradd]')){ prReadDraft(); prcState.draft.items.push({}); prcRender(); return; }
    const rm = t.closest('[data-prrm]');
    if(rm){ prReadDraft(); prcState.draft.items.splice(+rm.dataset.prrm, 1); if(!prcState.draft.items.length) prcState.draft.items.push({}); prcRender(); return; }
    if(t.closest('[data-prclear]')){ prcState.draft = null; prcRender(); return; }
    if(t.closest('[data-prsave]')){
      prReadDraft();
      const D = prcState.draft;
      const items = D.items.filter(it => it.d).map(it => Object.assign({}, it, {st: PR_ST[0], log: []}));
      if(!items.length){ needField(host.querySelector('.prf-it .pr-d'), 'دست‌کم یک قلم کالا یا خدمت بنویسید'); return; }
      if(!D.date){ const mo = host.querySelector('.prf-more'); if(mo) mo.open = true; needField(host.querySelector('.pr-date'), 'تاریخ را به شکل ۱۴۰۵/۰۷/۰۱ بنویسید'); return; }
      if(host.querySelector('.prf-ph .up-field.up-busy')){ showDialog('warn','آپلود تمام نشده','تا پایان آپلود عکس‌ها صبر کنید.'); return; }
      if(D.editId){
        const req = prcState.list.find(r => r.id === D.editId); if(!req){ prcState.draft = null; prcRender(); return; }
        const nc = String(D.code || '').trim() || req.code;
        if(nc.toUpperCase() !== String(req.code).toUpperCase() && prcState.list.some(r => r.id !== req.id && String(r.code).toUpperCase() === nc.toUpperCase())){ showDialog('warn','کد تکراری','کد «' + nc + '» برای درخواست دیگری ثبت شده است.'); return; }
        const old = Object.assign({}, req, {items: req.items.slice()});
        /* اقلام: گردش و وضعیت قلم‌های قبلی حفظ می‌شود */
        const merged = D.items.filter(it => it.d).map((it, i) => Object.assign({st: PR_ST[0], log: []}, req.items[i] || {}, {d: it.d, q: it.q, u: it.u, cc: it.cc, n: it.n}));
        const codeChanged = nc !== req.code;
        Object.assign(req, {code: nc, date: D.date, unit: D.unit, requester: D.requester, note: D.note, files: D.files || '', items: merged});
        prcState.busy = true; prcRender();
        try{ await prUpdate(req, codeChanged); prcState.draft = null; prcState.busy = false; prcState.tab = 'list'; await prcRender(); showDialog('ok','ذخیره شد','درخواست ' + nc + ' ویرایش شد.'); }
        catch(err){ Object.assign(req, old); prcState.busy = false; prcRender(); showDialog('err','ذخیره نشد', friendlyErr(err)); }
        return;
      }
      prcState.busy = true; prcRender();
      try{
        const code = await prSaveReq({code: D.code, date: D.date, unit: D.unit, requester: D.requester, note: D.note, sig: Object.assign({}, D.sig), files: D.files || '', items});
        prcState.draft = null; prcState.busy = false; prcState.tab = 'list'; prcState.f = 'open'; prcState.q = '';
        await prcRender();
        showDialog('ok','ثبت شد','درخواست خرید \u2066' + code + '\u2069 با ' + toFa(items.length) + ' قلم ثبت شد و در «گزارش و پیگیری خریدها» نشست.');
      }catch(err){ prcState.busy = false; prcRender(); showDialog('err','ثبت نشد', friendlyErr(err)); }
      return;
    }
    const pf = t.closest('[data-prf]');
    if(pf){ prcState.f = pf.dataset.prf; prcRender(); return; }
    const pe = t.closest('[data-pred]');
    if(pe){
      const req = prcState.list.find(r => r.id === pe.dataset.pred); if(!req) return;
      prcState.draft = {editId: req.id, code: req.code, date: req.date, unit: req.unit, requester: req.requester, note: req.note, sig: Object.assign({}, req.sig), files: req.files || '',
        items: req.items.map(it => ({d: it.d, q: it.q, u: it.u, cc: it.cc, n: it.n}))};
      prcState.tab = 'new'; prcRender(); try{ document.getElementById('prcArea').scrollIntoView({behavior:'smooth', block:'start'}); }catch(err){}
      return;
    }
    const ph = t.closest('[data-prph]');
    if(ph){
      const req = prcState.list.find(r => r.id === ph.dataset.prph); if(!req) return;
      const inp = document.createElement('input'); inp.type = 'file'; inp.multiple = true; inp.accept = 'image/*,application/pdf';
      inp.onchange = async () => {
        const files = Array.from(inp.files || []); if(!files.length) return;
        ph.disabled = true; ph.classList.add('busy');
        const got = [];
        for(const f0 of files){
          try{ const f = await upPrep(f0); got.push(await upEnqueue(() => upTry(f, null, 'prc'))); }
          catch(err){ showDialog('err','آپلود نشد', esc(f0.name) + ' — ' + friendlyErr(err)); }
        }
        if(got.length){
          const prev = req.files || '';
          req.files = (prev ? prev + '\n' : '') + got.join('\n');
          try{ await prUpdate(req); }
          catch(err){ req.files = prev; showDialog('err','ثبت نشد', friendlyErr(err)); }
        }
        prcRender();
      };
      inp.click();
      return;
    }
    const fl = t.closest('[data-prfl]');
    if(fl){ const k = fl.dataset.prfl; if(prcState.open.has(k)) prcState.open.delete(k); else prcState.open.add(k); prcRender(); return; }
    const sb = t.closest('[data-prst]');
    if(sb){
      const [rid, ii] = sb.dataset.prst.split(':');
      const old = host.querySelector('.prc-menu'); if(old){ const same = old.dataset.for === sb.dataset.prst; old.remove(); if(same) return; }
      const req = prcState.list.find(r => r.id === rid); const it = req && req.items[+ii]; if(!it) return;
      const m = document.createElement('div'); m.className = 'prc-menu'; m.dataset.for = sb.dataset.prst;
      m.innerHTML = '<div class="prc-mst">' + PR_ST.filter(x => x !== it.st).map(x => '<button type="button" class="prc-st t-' + prTone(x) + '" data-prpick="' + esc(x) + '">' + esc(x) + '</button>').join('') + '</div>'
        + '<div class="prc-mdt" hidden><span>تاریخ <b></b>:</span><input type="text" class="date-in prc-dt" inputmode="numeric" value="' + esc(toFa(todayShamsi())) + '">'
        + '<button type="button" class="mini pri" data-prset="">ثبت</button><button type="button" class="mini" data-prmx="1">انصراف</button></div>';
      sb.closest('.prc-it').appendChild(m);
      return;
    }
    const pk = t.closest('[data-prpick]');
    if(pk){
      const m = pk.closest('.prc-menu'); m.querySelectorAll('[data-prpick]').forEach(b => b.classList.toggle('on', b === pk));
      const dt = m.querySelector('.prc-mdt'); dt.hidden = false; dt.querySelector('b').textContent = '«' + pk.dataset.prpick + '»';
      const go = dt.querySelector('[data-prset]'), rc = pk.dataset.prpick === 'تحویل انبار' && whMgr() && !window.modIsOff('wh'), old = dt.querySelector('[data-prrec]');
      go.dataset.prset = pk.dataset.prpick; go.textContent = rc ? 'بدون رسید' : 'ثبت'; go.classList.toggle('pri', !rc); go.title = rc ? 'مصرف مستقیم یا خدمات؛ موجودی انبار عوض نمی‌شود' : '';
      if(old) old.remove(); if(rc) go.insertAdjacentHTML('beforebegin', '<button type="button" class="mini pri" data-prrec="1">رسید انبار</button>');
      return;
    }
    const fo = t.closest('[data-prfopen]'); if(fo){ prcState.fed = fo.dataset.prfopen; prcRender(); return; }
    if(t.closest('[data-prfx]')){ prcState.fed = ''; prcRender(); return; }
    const fdl = t.closest('[data-prfdel]'); if(fdl){ fdl.closest('.prf-er').remove(); return; }
    const fad = t.closest('[data-prfadd]');
    if(fad){  fad.parentElement.insertAdjacentHTML('beforebegin', '<div class="prf-er" data-j="new"><select class="prf-es">' + PR_ST.map(s1 => '<option>' + esc(s1) + '</option>').join('') + '</select><input type="text" class="date-in prf-ed-d" inputmode="numeric" value="' + esc(toFa(todayShamsi())) + '"><button type="button" class="prf-ex" data-prfdel="n" title="حذف"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div>'); return; }
    const fsv = t.closest('[data-prfsave]');
    if(fsv){
      const box = fsv.closest('.prf-ed'), [rid, ii] = box.dataset.prfed.split(':');
      const req = prcState.list.find(r => r.id === rid); const it = req && req.items[+ii]; if(!it) return;
      const old = (it.log || []).slice(), oldSt = it.st;
      const L = [];
      for(const row of box.querySelectorAll('.prf-er')){
        const j = row.dataset.j, base = j === 'new' ? {by: activeUserName()} : Object.assign({}, old[+j]);
        const dd = normDate(row.querySelector('.prf-ed-d').value);
        if(!dd){ showDialog('warn','تاریخ نادرست','تاریخ همهٔ مرحله‌ها را درست وارد کنید.'); return; }
        L.push(Object.assign(base, {st: row.querySelector('.prf-es').value, d: dd}));
      }
      L.sort((a, b) => String(dayKey(a.d)).localeCompare(String(dayKey(b.d))));
      it.log = L; it.st = L.length ? L[L.length - 1].st : PR_ST[0];
      fsv.disabled = true;
      try{ await prUpdate(req); prcState.fed = ''; }catch(err){ it.log = old; it.st = oldSt; showDialog('err','ثبت نشد', friendlyErr(err)); }
      prcRender(); return;
    }
    if(t.closest('[data-prrec]')){ const [rid, ii] = t.closest('.prc-menu').dataset.for.split(':'), req = prcState.list.find(r => r.id === rid), it = req && req.items[+ii]; if(!it) return;
      const x = regList('mrc').find(y => mrcReady(y, wh.moves) && mrcOfPr(y, req.code, it));
      if(it.st === 'در انتظار تأیید'){ showDialog('warn', 'هنوز تأیید نشده', 'اول خرید این قلم را تأیید کنید، بعد رسید انبار بزنید.'); return; }
      await whReceive(x ? 'mr|' + x.id : rid + '|' + ii, x ? moneyNum(x.o.q) : prLeft(it) == null ? moneyNum(it.q) : prLeft(it), {}); return; }
    if(t.closest('[data-prmx]')){ const m = t.closest('.prc-menu'); if(m) m.remove(); return; }
    const ps = t.closest('[data-prset]');
    if(ps){
      const m = ps.closest('.prc-menu'); const [rid, ii] = m.dataset.for.split(':');
      const req = prcState.list.find(r => r.id === rid); const it = req && req.items[+ii]; if(!it || !ps.dataset.prset) return;
      const dIn = m.querySelector('.prc-dt'), dd = normDate(dIn ? dIn.value : '') ;
      if(!dd){ showDialog('warn','تاریخ نادرست','تاریخ را از تقویم انتخاب کنید یا به شکل ۱۴۰۵/۰۷/۲۰ بنویسید.'); return; }
      const prev = it.st;
      it.st = ps.dataset.prset; it.log = (it.log || []).concat([{st: it.st, d: dd, by: activeUserName()}]);
      prcState.open.add(m.dataset.for);
      try{ await prUpdate(req); }catch(err){ it.st = prev; it.log.pop(); showDialog('err','ثبت نشد', friendlyErr(err)); }
      prcRender();
      return;
    }
  });
  document.addEventListener('input', e => {
    if(e.target && e.target.id === 'prQ'){
      prcState.q = e.target.value;
      clearTimeout(prcState.qt);
      prcState.qt = setTimeout(() => {
        const body = document.getElementById('prcBody'); if(!body) return;
        const pos = e.target.selectionStart;
        uiView(body, prListHtml());
        const qi = document.getElementById('prQ'); if(qi){ qi.focus(); try{ qi.setSelectionRange(pos, pos); }catch(err){} }
      }, 220);
    }
  });

