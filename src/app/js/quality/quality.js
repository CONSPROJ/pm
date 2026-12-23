  /* ====== پنجرهٔ امضای دیجیتال مشترک ======
     sigPadAsk({title, sub, name, nameEd}) → {link, name, d} یا null. بوم با وضوح دستگاه، خط راهنما، پاک کردن و
     برگشت یک خط؛ امضا PNG شفاف در فضای ابری (uploadS3Any 'sign') ذخیره می‌شود. برای QC، اسناد و هر جای دیگر. */
  window.sigPadAsk = function(opt){ opt = opt || {}; return new Promise(res => {
    const m = fxModal('sigPadM', esc(opt.title || 'امضای دیجیتال'), esc(opt.sub || 'با انگشت یا ماوس داخل کادر امضا کنید'),
      '<div class="sgp"><label class="sgp-n"><span>نام امضاکننده</span><input type="text" data-sgpn="1" value="' + esc(opt.name || '') + '"' + (opt.nameEd === false ? ' readonly' : '') + ' placeholder="نام و نام خانوادگی"></label>'
      + '<div class="sgp-w"><canvas data-sgpc="1"></canvas><i class="sgp-l"></i><span class="sgp-x">×</span><small class="sgp-ph">اینجا امضا کنید</small></div>'
      + '<div class="sgp-f"><button type="button" class="sgp-b" data-sgpu="1">برگشت</button><button type="button" class="sgp-b" data-sgpclr="1">پاک کردن</button><span class="sgp-d">' + esc(toFa(todayShamsi())) + '</span><span class="sgp-sp"></span><button type="button" class="sgp-b" data-fxx="1">انصراف</button><button type="button" class="sgp-b pri" data-sgpok="1">ثبت امضا</button></div></div>');
    let done = false; const fin = v => { if(done) return; done = true; res(v); };
    new MutationObserver((r, o) => { if(!m.isConnected){ o.disconnect(); fin(null); } }).observe(document.body, {childList: true});
    const cv = m.querySelector('[data-sgpc]'), w = cv.parentNode, ctx = cv.getContext('2d'), strokes = []; let cur = null;
    const size = () => { const r = w.getBoundingClientRect(), dpr = Math.min(3, window.devicePixelRatio || 1); cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); cv.style.width = r.width + 'px'; cv.style.height = r.height + 'px'; draw(); };
    const draw = () => { ctx.clearRect(0, 0, cv.width, cv.height); const k = cv.width / (cv.getBoundingClientRect().width || 1); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#122a5c';
      strokes.forEach(s => { if(!s.length) return; ctx.beginPath(); ctx.lineWidth = 2.6 * k; ctx.moveTo(s[0][0] * cv.width, s[0][1] * cv.height); for(let i = 1; i < s.length; i++){ const a = s[i - 1], b = s[i]; ctx.quadraticCurveTo(a[0] * cv.width, a[1] * cv.height, (a[0] + b[0]) / 2 * cv.width, (a[1] + b[1]) / 2 * cv.height); } ctx.stroke(); });
      w.classList.toggle('ink', strokes.length > 0); };
    const P = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
    cv.addEventListener('pointerdown', e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); cur = [P(e)]; strokes.push(cur); draw(); });
    cv.addEventListener('pointermove', e => { if(!cur) return; e.preventDefault(); cur.push(P(e)); draw(); });
    ['pointerup', 'pointercancel'].forEach(ev => cv.addEventListener(ev, () => { cur = null; }));
    requestAnimationFrame(size); window.addEventListener('resize', size);
    m.addEventListener('click', async e => {
      if(e.target.closest('[data-sgpclr]')){ strokes.length = 0; draw(); return; }
      if(e.target.closest('[data-sgpu]')){ strokes.pop(); draw(); return; }
      const ok = e.target.closest('[data-sgpok]'); if(!ok) return;
      const nm = String(m.querySelector('[data-sgpn]').value || '').trim();
      if(!nm){ showDialog('warn', 'نام', 'نام امضاکننده را بنویسید.'); return; }
      const pts = strokes.reduce((t, s) => t + s.length, 0); if(pts < 8){ showDialog('warn', 'امضا', 'داخل کادر امضا کنید.'); return; }
      /* برش به اندازهٔ خود امضا */
      let x0 = 1, y0 = 1, x1 = 0, y1 = 0; strokes.forEach(s => s.forEach(p => { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }));
      const pad = 12, sx = Math.max(0, Math.floor(x0 * cv.width) - pad), sy = Math.max(0, Math.floor(y0 * cv.height) - pad), sw = Math.min(cv.width - sx, Math.ceil((x1 - x0) * cv.width) + pad * 2), sh = Math.min(cv.height - sy, Math.ceil((y1 - y0) * cv.height) + pad * 2);
      const out = document.createElement('canvas'); out.width = sw; out.height = sh; out.getContext('2d').drawImage(cv, sx, sy, sw, sh, 0, 0, sw, sh);
      ok.disabled = true; ok.textContent = 'در حال ذخیره…';
      try{ const blob = await new Promise(r => out.toBlob(r, 'image/png')); const f = new File([blob], 'sign-' + Date.now().toString(36) + '.png', {type: 'image/png'});
        const link = await uploadS3Any(f, null, 'sign'); const v = {link, name: nm.slice(0, 60), d: todayShamsi()}; window.removeEventListener('resize', size); fin(v); m.remove();
      }catch(er){ ok.disabled = false; ok.textContent = 'ثبت امضا'; showDialog('err', 'امضا ذخیره نشد', friendlyErr(er)); }
    });
  }); };
  /* ====== کنترل کیفیت (QC) ======
     مثل انبار در nudges، با سه نوع:
       «درخواست بازرسی» IR: پیمانکار/مهندس درخواست می‌دهد، بازرس با چک‌لیست
                          بازرسی می‌کند: پذیرفته / پذیرفته مشروط / رد شد
       «عدم انطباق»     NCR: از بازرسی ردشده یا مستقیم؛ باز ← اقدام اصلاحی ← بسته
       «چک‌لیست کیفیت»  قالب‌های چک‌لیست که مدیر کیفیت می‌سازد (قالب‌های پایه داخلی‌اند)
     فقط هنگام باز شدن بخش، گزارش یا پروندهٔ پیمانکار خوانده می‌شود. */
  const QC_IR_KIND = 'درخواست بازرسی', QC_NCR_KIND = 'عدم انطباق', QC_TPL_KIND = 'چک‌لیست کیفیت', QC_NOTE_KIND = 'کنترل کیفیت';
  const QC_DISC = ['سازه','معماری','تأسیسات مکانیکی','تأسیسات الکتریکال','ایمنی','محوطه'];
  const QC_BASE = [
    {id:'b-conc', n:'بتن‌ریزی', d:'سازه', items:['آرماتوربندی مطابق نقشه و دستور کار','کاور (فاصله‌نگه‌دار) کافی','قالب‌بندی، تراز و شاقول','تمیزی قالب و رهاسازی','اسلامپ و دمای بتن','نمونه‌گیری آزمونه','ویبره و عمل‌آوری']},
    {id:'b-rebar', n:'آرماتوربندی', d:'سازه', items:['قطر و تعداد میلگرد','فاصله و وصله‌ها','طول مهاری و خم‌ها','خاموت‌ها','بست و اتصالات','تمیزی میلگرد از زنگ و روغن']},
    {id:'b-weld', n:'جوشکاری اسکلت فلزی', d:'سازه', items:['تأیید جوشکار','الکترود مناسب و خشک','بعد و طول جوش','نبود ترک، تخلخل و بریدگی','تمیزکاری سرباره','آزمون غیرمخرب در صورت نیاز']},
    {id:'b-mas', n:'دیوارچینی', d:'معماری', items:['شاقول و تراز','ملات و درزها','هشت‌گیر و اتصال به سازه','جای بازشوها و نعل‌درگاه','عایق رطوبتی کرسی‌چینی']},
    {id:'b-plast', n:'گچ و خاک / اندود', d:'معماری', items:['تراز و گونیا','ضخامت مجاز','کنج‌ها و گوشه‌ها','نبود ترک و پوکی','تمیزی محل']},
    {id:'b-tile', n:'کاشی و سرامیک', d:'معماری', items:['شیب‌بندی کف','تراز و فاصلهٔ درز','نبود پوکی','برش‌ها و نصب گوشه‌ها','بندکشی','تطابق رنگ و سری تولید']},
    {id:'b-wp', n:'عایق رطوبتی', d:'معماری', items:['تمیزی و خشکی سطح','پرایمر','همپوشانی لایه‌ها','برگشت روی دیوار','آزمون آب‌بندی']},
    {id:'b-pipe', n:'لوله‌کشی آب و فاضلاب', d:'تأسیسات مکانیکی', items:['جنس و سایز لوله','شیب لوله فاضلاب','بست و نگهدارنده','آزمون فشار / آب‌بندی','عایق حرارتی','برچسب و مسیر']},
    {id:'b-elec', n:'لوله‌گذاری و کابل‌کشی برق', d:'تأسیسات الکتریکال', items:['سایز لوله و کابل','مسیر مطابق نقشه','جعبه‌تقسیم‌ها','ارت و همبندی','آزمون عایقی','برچسب‌گذاری مدارها']},
    {id:'b-scaf', n:'داربست و ایمنی کار در ارتفاع', d:'ایمنی', items:['پایه و صفحهٔ زیرین','مهاربندی','تخته‌گذاری کامل','نرده و پاخور','برچسب سبز بازرسی','کمربند و نقطهٔ اتصال']}
  ];
  const QC_ST = {wait:'در انتظار بازرسی', ok:'پذیرفته', cond:'پذیرفته مشروط', rej:'رد شد', cancel:'لغو شد'};
  const QC_SEV = ['جزئی','عمده','بحرانی'];
  const qc = {t: 0, busy: null, irs: [], ncrs: [], tpls: [], tab: '', q: '', f: 'open', draft: null, insp: null, saving: false};
  const qcCanReq = () => { try{ return canAny('qc.request', 'qc.inspect'); }catch(e){ return false; } };
  const qcCanInsp = () => { try{ return canAny('qc.inspect'); }catch(e){ return false; } };
  const qcCanTpl = () => { try{ return canAny('qc.manage'); }catch(e){ return false; } };
  async function qcLoad(force){
    if(!force && qc.t && Date.now() - qc.t < 30000) return qc;
    if(qc.busy) return qc.busy;
    qc.busy = (async () => {
      try{
        const kinds = encodeURIComponent('"' + QC_IR_KIND + '","' + QC_NCR_KIND + '","' + QC_TPL_KIND + '"');
        const all = [];
        for(let off = 0; off < 40000; off += 1000){
          const rw = await supaFetch('nudges?select=' + NUDGE_COLS + '&kind=in.(' + kinds + ')&order=created_at.asc&limit=1000&offset=' + off) || [];
          all.push.apply(all, rw); if(rw.length < 1000) break;
        }
        const A = [], B = [], C = [];
        all.forEach(x => {
          const r = fromSupa('nudges', x), k = pick(r,N.kind);
          let o = {}; try{ o = JSON.parse(pick(r,N.msg) || '{}') || {}; }catch(e){ return; }
          const base = {id: String(pick(r,N.id)), by: pick(r,N.from) || '', at: pick(r,N.time) || ''};
          if(k === QC_IR_KIND) A.push(Object.assign(base, o, {no: String(o.no || pick(r,N.title) || ''), st: o.st || QC_ST.wait}));
          else if(k === QC_NCR_KIND) B.push(Object.assign(base, o, {no: String(o.no || pick(r,N.title) || ''), st: o.st || 'باز', log: Array.isArray(o.log) ? o.log : []}));
          else if(k === QC_TPL_KIND) C.push(Object.assign(base, o, {items: Array.isArray(o.items) ? o.items : []}));
        });
        qc.irs = A; qc.ncrs = B; qc.tpls = C; qc.t = Date.now();
      }catch(e){}
      qc.busy = null; return qc;
    })();
    return qc.busy;
  }
  async function qcPost(kind, no, o){
    return ndPost({date_fa: o.date || todayShamsi(), from_name: activeUserName(), to_name: 'کنترل کیفیت', kind, item_id: no, title: no, message: JSON.stringify(o), seen: true});
  }
  const QC_IR_KEYS = ['no','date','when','ctr','act','fl','loc','disc','tpl','tplN','note','files','st','insp','ncr','itp','proj'];
  const QC_NCR_KEYS = ['no','date','ctr','fl','loc','disc','desc','sev','ir','due','fix','st','log','files','proj','close'];
  const qcTplAll = () => qc.tpls.filter(t => !t.off).concat(QC_BASE.filter(b => !qc.tpls.some(t => t.base === b.id)));
  const qcTpl = id => qcTplAll().find(t => t.id === id) || null;
  const qcSame = ctrSame;
  const qcNcrLate = n => n.st !== 'بسته' && n.due && daysSince(n.due) > 0;
  const qcWho = usersWithPerm;
  async function qcNotify(names, title, msg, ref){
    try{ if(window.ntCc) window.ntCc('notif.qc', title, msg, names); }catch(e){}
    return nudgeMany(names, QC_NOTE_KIND, title, msg, ref, {raw: 1});
  }
  const QC_I = {
    ok:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    no:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>'
  };
  const qcTone = st => st === QC_ST.ok || st === 'بسته' ? 'ok' : st === QC_ST.rej ? 'out' : st === QC_ST.cond || st === 'اقدام اصلاحی' ? 'adj' : st === QC_ST.cancel ? '' : st === 'باز' ? 'out' : 'run';

  function qcTabs(){
    const insp = qcCanInsp();
    const waitN = qc.irs.filter(r => r.st === QC_ST.wait).length;
    const openN = qc.ncrs.filter(n => n.st !== 'بسته').length;
    const T = insp
      ? [['ir','درخواست‌های بازرسی', waitN], ['ncr','عدم انطباق (NCR)', openN], ['new','درخواست تازه'], ['tpl','چک‌لیست‌ها']]
      : [['new','درخواست بازرسی'], ['ir','درخواست‌های من', qc.irs.filter(r => r.st === QC_ST.wait && nameKey(r.by) === nameKey(activeUserName())).length], ['ncr','عدم انطباق‌ها', openN]];
    if(!qc.tab || !T.some(x => x[0] === qc.tab)) qc.tab = T[0][0];
    return T.map(([k, t, n]) => '<button type="button" class="kcap sm' + (qc.tab === k ? ' on' : '') + '" data-qctab="' + k + '">' + t + (n ? '<i class="wh-n">' + toFa(n) + '</i>' : '') + '</button>').join('');
  }
  function qcKpis(){
    const done = qc.irs.filter(r => r.insp && r.st !== QC_ST.cancel);
    const pass = done.length ? Math.round(100 * done.filter(r => r.st === QC_ST.ok).length / done.length) : null;
    const open = qc.ncrs.filter(n => n.st !== 'بسته'), late = open.filter(qcNcrLate).length;
    const k = whKpi;
    return '<div class="wh-kpis">' + k(toFa(qc.irs.filter(r => r.st === QC_ST.wait).length), 'در انتظار بازرسی', '', qc.irs.some(r => r.st === QC_ST.wait) ? 'run' : '')
      + k(pass == null ? '—' : toFa(pass) + '٪', 'پذیرش در بازرسی', toFa(done.length) + ' بازرسی') + k(toFa(open.length), 'NCR باز', late ? toFa(late) + ' دیرکرد' : '', open.length ? 'bad' : '')
      + k(toFa(qc.ncrs.filter(n => n.st === 'بسته').length), 'NCR بسته') + '</div>';
  }
  function qcLists(){
    const mk = dlFill;
    const opts = id => { const dl = document.getElementById(id); return dl ? Array.from(dl.options).map(o => o.value) : []; };
    mk('qcDiscList', QC_DISC.concat(qc.irs.map(r => r.disc), qcTplAll().map(t => t.d)));
    let fl = []; try{ fl = (tasksAll || []).map(r => taskFloorRaw(r)); }catch(e){}
    mk('qcFloorList', fl.concat(qc.irs.map(r => r.fl), qc.ncrs.map(n => n.fl)));
    let acts = []; try{ acts = (tasksAll || []).map(r => String(pick(r,T.title) || '').trim()).slice(0, 400); }catch(e){}
    mk('qcActList', acts);
    if(!document.getElementById('qcCtrList')) mk('qcCtrList', opts('contractorList'));
  }
  function qcIrFormHtml(){
    const D = qc.draft && qc.draft.kind === 'ir' ? qc.draft : (qc.draft = {kind:'ir', date: todayShamsi(), when: todayShamsi(), tpl: ''});
    const tpls = qcTplAll();
    const groups = Array.from(new Set(tpls.map(t => t.d || 'سایر')));
    return '<div class="wh-form"><div class="wh-fh"><b>درخواست بازرسی</b><span class="wh-fno" dir="ltr">' + esc(whNextNo('IR', qc.irs)) + '</span></div>'
      + '<div class="wh-g">'
      + '<label class="te-f"><u>پیمانکار</u><input type="text" data-qcf="ctr" data-list="contractorList" autocomplete="off" value="' + esc(D.ctr || '') + '" placeholder="نام پیمانکار"></label>'
      + '<label class="te-f"><u>رشته</u><input type="text" data-qcf="disc" data-list="qcDiscList" autocomplete="off" value="' + esc(D.disc || '') + '" placeholder="سازه، معماری…"></label>'
      + '<label class="te-f"><u>طبقه</u><input type="text" data-qcf="fl" data-list="qcFloorList" autocomplete="off" value="' + esc(D.fl || '') + '"></label>'
      + '<label class="te-f"><u>محل دقیق</u><input type="text" data-qcf="loc" value="' + esc(D.loc || '') + '" placeholder="محور، واحد، اتاق…"></label>'
      + '<label class="te-f"><u>فعالیت</u><input type="text" data-qcf="act" data-list="qcActList" autocomplete="off" value="' + esc(D.act || '') + '" placeholder="مثلاً بتن‌ریزی سقف"></label>'
      + '<label class="te-f"><u>زمان درخواستی بازرسی</u><input type="text" class="date-in" data-qcf="when" inputmode="numeric" value="' + esc(toFa(D.when || '')) + '"></label>'
      + '</div>'
      + '<div class="te-f"><u>چک‌لیست</u><div class="qc-tpls">' + groups.map(g => '<div class="qc-tg"><small>' + esc(g) + '</small>' + tpls.filter(t => (t.d || 'سایر') === g).map(t =>
          '<button type="button" class="qc-tp' + (D.tpl === t.id ? ' on' : '') + '" data-qctpl="' + esc(t.id) + '">' + esc(t.n) + '<i>' + toFa(t.items.length) + '</i></button>').join('') + '</div>').join('')
      + '<button type="button" class="qc-tp' + (!D.tpl ? ' on' : '') + '" data-qctpl="">بدون چک‌لیست</button></div></div>'
      + '<label class="te-f"><u>توضیح</u><textarea data-qcf="note" rows="2" placeholder="آماده برای بازرسی؛ نکته‌ها…">' + esc(D.note || '') + '</textarea></label>'
      + '<div class="te-f qc-ph"><u>عکس و پیوست <em>اختیاری</em></u>' + attachFieldHtml(D.files || '', 'qc') + '</div>'
      + '<div class="wh-foot"><button type="button" class="mini" data-qccancel="1">پاک کردن</button><button type="button" class="send rf-go" data-qcsave="ir"' + (qc.saving ? ' disabled' : '') + '>' + (qc.saving ? 'در حال ثبت…' : 'ارسال درخواست بازرسی') + '</button></div></div>';
  }
  function qcNcrFormHtml(){
    const D = qc.draft;
    return '<div class="wh-form qc-nf"><div class="wh-fh"><b>گزارش عدم انطباق (NCR)</b><span class="wh-fno" dir="ltr">' + esc(whNextNo('NCR', qc.ncrs)) + '</span></div>'
      + (D.ir ? '<div class="wh-from-req">از بازرسی <b dir="ltr">' + esc(D.ir) + '</b></div>' : '')
      + '<div class="wh-g">'
      + '<label class="te-f"><u>پیمانکار</u><input type="text" data-qcf="ctr" data-list="contractorList" autocomplete="off" value="' + esc(D.ctr || '') + '"></label>'
      + '<label class="te-f"><u>رشته</u><input type="text" data-qcf="disc" data-list="qcDiscList" autocomplete="off" value="' + esc(D.disc || '') + '"></label>'
      + '<label class="te-f"><u>طبقه</u><input type="text" data-qcf="fl" data-list="qcFloorList" autocomplete="off" value="' + esc(D.fl || '') + '"></label>'
      + '<label class="te-f"><u>محل دقیق</u><input type="text" data-qcf="loc" value="' + esc(D.loc || '') + '"></label>'
      + '<label class="te-f"><u>مهلت اقدام اصلاحی</u><input type="text" class="date-in" data-qcf="due" inputmode="numeric" value="' + esc(D.due ? toFa(D.due) : '') + '"></label>'
      + '</div>'
      + '<div class="te-f"><u>شدت</u><div class="wh-seg">' + QC_SEV.map(s => '<button type="button" data-qcsev="' + s + '" class="' + ((D.sev || 'عمده') === s ? 'on' : '') + '">' + s + '</button>').join('') + '</div></div>'
      + '<label class="te-f"><u>شرح عدم انطباق</u><textarea data-qcf="desc" rows="3" placeholder="چه چیزی با نقشه، مشخصات یا استاندارد نمی‌خواند؟">' + esc(D.desc || '') + '</textarea></label>'
      + '<div class="te-f qc-ph"><u>عکس <em>اختیاری</em></u>' + attachFieldHtml(D.files || '', 'qc') + '</div>'
      + '<div class="wh-foot"><button type="button" class="mini" data-qccancel="1">انصراف</button><button type="button" class="send rf-go" data-qcsave="ncr"' + (qc.saving ? ' disabled' : '') + '>' + (qc.saving ? 'در حال ثبت…' : 'ثبت NCR') + '</button></div></div>';
  }
  function qcFilesView(v){ const L = attachList(v || ''); return L.length ? '<div class="qc-files">' + L.map(a => attachItemHtml(a, false)).join('') + '</div>' : ''; }
  function qcInspHtml(r){
    const t = qcTpl(r.tpl), I = qc.insp;
    const items = t ? t.items : [];
    const cnt = v => items.filter((q, i) => (I.res[i] || {}).v === v).length, nA = cnt('ok') + cnt('nok') + cnt('na'), pc = v => items.length ? (cnt(v) / items.length * 100) + '%' : '0';
    I.sg = I.sg || {};
    const sgBox = (k, lb, req, nm) => { const x = I.sg[k]; return '<div class="qc-sg' + (x ? ' has' : '') + '"><u>' + lb + (req ? ' <em>*</em>' : '') + '</u>'
      + (x ? '<img data-fximg="' + esc(x.link) + '" alt="امضا"><b>' + esc(x.name) + '</b><small>' + esc(toFa(x.d || '')) + '</small><button type="button" class="lnk" data-qcsg="' + k + '">امضای دوباره</button>'
           : '<small>' + (req ? 'برای ثبت نتیجه لازم است' : 'اختیاری — در محل، روی همین دستگاه') + '</small><button type="button" data-qcsg="' + k + '" data-qcsgn="' + esc(nm || '') + '">امضا</button>') + '</div>'; };
    return '<div class="qc-insp"><div class="wh-fh"><b>بازرسی ' + esc(r.no) + (t ? ' · ' + esc(t.n) : '') + '</b></div>'
      + (items.length ? '<div class="qc-ip"><span class="bar"><i class="ok" style="width:' + pc('ok') + '"></i><i class="nok" style="width:' + pc('nok') + '"></i><i class="na" style="width:' + pc('na') + '"></i></span><small>' + toFa(nA) + ' از ' + toFa(items.length) + ' بند' + (cnt('nok') ? ' · ' + toFa(cnt('nok')) + ' نامطابق' : '') + '</small>'
          + (nA < items.length ? '<button type="button" data-qcallok="1">بقیه مطابق</button>' : '') + '</div>' : '')
      + (items.length ? '<div class="qc-cl">' + items.map((q, i) => { const v = (I.res[i] || {}).v || '';
          return '<div class="qc-ci ' + v + '"><span class="qc-cq"><span class="prf-n">' + toFa(i + 1) + '</span>' + esc(q) + '</span>'
            + '<span class="qc-cv"><button type="button" class="ok' + (v === 'ok' ? ' on' : '') + '" data-qcv="' + i + ':ok" title="مطابق">' + QC_I.ok + '</button>'
            + '<button type="button" class="no' + (v === 'nok' ? ' on' : '') + '" data-qcv="' + i + ':nok" title="نامطابق">' + QC_I.no + '</button>'
            + '<button type="button" class="na' + (v === 'na' ? ' on' : '') + '" data-qcv="' + i + ':na">N/A</button>'
            + '<button type="button" class="ph' + (((I.res[i] || {}).ph || []).length ? ' has' : '') + '" data-qcph="' + i + '" title="عکس این بند"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg></button></span>'
            + (v === 'nok' ? '<input type="text" class="qc-cn" data-qcn="' + i + '" value="' + esc((I.res[i] || {}).n || '') + '" placeholder="ایراد چیست؟">' : '')
            + (((I.res[i] || {}).ph || []).length ? '<div class="qc-cph">' + I.res[i].ph.map((l, j) => '<figure><img data-fximg="' + esc(l) + '" alt=""><button type="button" data-qcphx="' + i + ':' + j + '" aria-label="حذف عکس">×</button></figure>').join('') + '</div>' : '') + '</div>'; }).join('') + '</div>'
        : '<div class="pc-none">برای این درخواست چک‌لیست انتخاب نشده؛ نتیجه و توضیح را بنویسید.</div>')
      + '<label class="te-f"><u>توضیح بازرس</u><textarea data-qcin="note" rows="2">' + esc(I.note || '') + '</textarea></label>'
      + '<div class="te-f qc-ph"><u>عکس بازرسی <em>اختیاری</em></u>' + attachFieldHtml(I.files || '', 'qc') + '</div>'
      + '<div class="qc-sgs">' + sgBox('i', 'امضای بازرس', true, activeUserName()) + sgBox('c', 'امضای نمایندهٔ پیمانکار', false, r.ctr || '') + '</div>'
      + '<label class="wh-ck"><input type="checkbox" data-qcin="mkncr"' + (I.mkncr ? ' checked' : '') + '><span>در صورت رد، NCR هم ساخته شود</span></label>'
      + '<div class="wh-foot qc-res"><button type="button" class="mini" data-qcinspx="1">انصراف</button>'
      + '<button type="button" class="dz-b dng" data-qcres="rej">رد شد</button><button type="button" class="dz-b" data-qcres="cond">پذیرفته مشروط</button><button type="button" class="dz-b pri" data-qcres="ok">پذیرفته</button></div></div>';
  }
  function qcIrRow(r){
    const t = qcTpl(r.tpl), insp = qcCanInsp();
    const nok = r.insp && Array.isArray(r.insp.res) ? r.insp.res.filter(x => x && x.v === 'nok').length : 0;
    const okN = r.insp && Array.isArray(r.insp.res) ? r.insp.res.filter(x => x && x.v === 'ok').length : 0;
    return '<div class="wh-mv qc-r"><div class="wh-mvh"><span class="wh-chip ' + qcTone(r.st) + '">' + esc(r.st) + '</span><b dir="ltr">' + esc(r.no) + '</b><span class="atb-d">' + esc(toFa(r.when || r.date || '')) + '</span><span class="wh-mvw">' + esc(r.ctr || r.by) + '</span></div>'
      + '<div class="qc-t">' + esc(r.act || (t ? t.n : '') || 'بازرسی') + '</div>'
      + '<div class="wh-mvl">' + [r.itp ? 'نقطهٔ ITP' : '', r.disc, r.fl, r.loc, t ? 'چک‌لیست ' + t.n : ''].filter(Boolean).map(x => '<span>' + esc(x) + '</span>').join('') + '</div>'
      + (r.note ? '<div class="qc-n">' + esc(r.note) + '</div>' : '') + qcFilesView(r.files)
      + (r.insp ? '<div class="qc-ir"><div class="qc-irh"><b>' + esc(r.insp.by || '') + '</b> · ' + esc(toFa(r.insp.d || '')) + (okN || nok ? ' · <span class="ok">' + toFa(okN) + ' مطابق</span>' + (nok ? ' · <span class="bad">' + toFa(nok) + ' نامطابق</span>' : '') : '') + '</div>'
          + (r.insp.note ? '<div class="qc-n">' + esc(r.insp.note) + '</div>' : '')
          + (nok ? '<ul class="qc-nl">' + r.insp.res.map((x, i) => x && x.v === 'nok' ? '<li>' + esc((t && t.items[i]) || ('بند ' + (i + 1))) + (x.n ? ' — ' + esc(x.n) : '') + ((x.ph || []).length ? '<span class="qc-nph">' + x.ph.map(l => '<img data-fximg="' + esc(l) + '" alt="">').join('') + '</span>' : '') + '</li>' : '').join('') + '</ul>' : '') + qcFilesView(r.insp.files)
          + (r.insp.sg && (r.insp.sg.i || r.insp.sg.c) ? '<div class="qc-rsg">' + [['i', 'بازرس'], ['c', 'پیمانکار']].filter(z => r.insp.sg[z[0]]).map(z => '<span>امضای ' + z[1] + ': <img data-fximg="' + esc(r.insp.sg[z[0]].link) + '" alt=""><b>' + esc(r.insp.sg[z[0]].name || '') + '</b></span>').join('') + '</div>' : '') + '</div>' : '')
      + (qc.insp && qc.insp.id === r.id ? qcInspHtml(r) : '')
      + '<div class="wh-mvf"><span class="wh-mvb">درخواست: ' + esc(r.by || '') + '</span>' + (r.ncr ? '<em class="bad">NCR <span dir="ltr">' + esc(r.ncr) + '</span></em>' : '')
      + (r.insp ? '<button type="button" class="dz-b" data-qcprint="' + esc(r.id) + '">گواهی بازرسی (چاپ/PDF)</button>' : '')
      + (r.st === QC_ST.wait && insp && !(qc.insp && qc.insp.id === r.id) ? '<button type="button" class="dz-b pri" data-qcinsp="' + esc(r.id) + '">بازرسی</button>' : '')
      + (r.st === QC_ST.wait && (insp || nameKey(r.by) === nameKey(activeUserName())) ? '<button type="button" class="dz-b" data-qccanc="' + esc(r.id) + '">لغو</button>' : '')
      + ((r.st === QC_ST.rej || r.st === QC_ST.cond) && !r.ncr && insp ? '<button type="button" class="dz-b" data-qcmkncr="' + esc(r.id) + '">ثبت NCR</button>' : '')
      + (r.st === QC_ST.rej && (insp || nameKey(r.by) === nameKey(activeUserName())) ? '<button type="button" class="dz-b" data-qcre="' + esc(r.id) + '">درخواست بازرسی مجدد</button>' : '')
      + '</div></div>';
  }
  function qcNcrRow(n){
    const insp = qcCanInsp(), late = qcNcrLate(n), mine = nameKey(n.by) === nameKey(activeUserName());
    let party = false; try{ party = qcSame(n.ctr, activeUserName()); }catch(e){}
    return '<div class="wh-mv qc-r' + (late ? ' late' : '') + '"><div class="wh-mvh"><span class="wh-chip ' + qcTone(n.st) + '">' + esc(n.st) + '</span><span class="qc-sev s' + QC_SEV.indexOf(n.sev || 'عمده') + '">' + esc(n.sev || 'عمده') + '</span><b dir="ltr">' + esc(n.no) + '</b><span class="atb-d">' + esc(toFa(n.date || '')) + '</span><span class="wh-mvw">' + esc(n.ctr || '') + '</span></div>'
      + '<div class="qc-t">' + esc(n.desc || '') + '</div>'
      + '<div class="wh-mvl">' + [n.disc, n.fl, n.loc, n.ir ? 'از ' + n.ir : ''].filter(Boolean).map(x => '<span>' + esc(x) + '</span>').join('') + '</div>' + qcFilesView(n.files)
      + (n.log.length ? '<div class="qc-log">' + n.log.map(l => '<div><b>' + esc(l.st) + '</b> · ' + esc(l.by || '') + ' · ' + esc(toFa(l.d || '')) + (l.n ? '<span>' + esc(l.n) + '</span>' : '') + '</div>').join('') + '</div>' : '')
      + '<div class="wh-mvf">' + (n.due ? '<em class="' + (late ? 'bad' : n.st === 'بسته' ? 'ok' : 'warn') + '">مهلت ' + esc(toFa(n.due)) + (late ? ' (' + faDur(daysSince(n.due)) + ' گذشته)' : '') + '</em>' : '')
      + '<span class="wh-mvb">ثبت: ' + esc(n.by || '') + '</span>'
      + (n.st === 'باز' && (insp || mine || party || qcCanReq()) ? '<button type="button" class="dz-b pri" data-qcfix="' + esc(n.id) + '">ثبت اقدام اصلاحی</button>' : '')
      + (n.st !== 'بسته' && insp ? '<button type="button" class="dz-b" data-qcclose="' + esc(n.id) + '">تأیید و بستن</button>' : '')
      + (n.st === 'اقدام اصلاحی' && insp ? '<button type="button" class="dz-b dng" data-qcreopen="' + esc(n.id) + '">برگشت (ناکافی)</button>' : '')
      + '</div></div>';
  }
  function qcFilterBar(F){
    return '<div class="wh-bar"><label class="arc-q">' + CTX_I.search + '<input type="search" data-qcq placeholder="شماره، پیمانکار، طبقه، فعالیت…" value="' + esc(qc.q) + '"></label></div>'
      + '<div class="arc-chips">' + F.map(([k, t]) => '<button type="button" data-qcfl="' + k + '" class="' + (qc.f === k ? 'on' : '') + '">' + t + '</button>').join('') + '</div>';
  }
  const qcHit = (o, keys) => { const q = arcNorm(qc.q); return !q || arcNorm(keys.map(k => o[k] || '').join(' ')).indexOf(q) !== -1; };
  function qcIrListHtml(){
    const insp = qcCanInsp(), me = nameKey(activeUserName());
    const L = qc.irs.slice().reverse().filter(r => (insp || nameKey(r.by) === me || qcSame(r.ctr, activeUserName()))
      && (qc.f === 'all' || (qc.f === 'open' && r.st === QC_ST.wait) || (qc.f === 'rej' && r.st === QC_ST.rej) || (qc.f === 'done' && (r.st === QC_ST.ok || r.st === QC_ST.cond)))
      && qcHit(r, ['no','ctr','act','fl','loc','disc','by']));
    return qcKpis() + qcFilterBar([['open','در انتظار'], ['rej','رد شده'], ['done','پذیرفته'], ['all','همه']])
      + (L.length ? '<div class="wh-mvs">' + L.slice(0, 100).map(qcIrRow).join('') + '</div>' : '<div class="arc-none"><b>' + (qc.q ? 'درخواستی با این جست‌وجو نیست' : 'درخواستی نیست') + '</b><small>' + (qc.q ? 'جست‌وجو را تغییر دهید.' : qc.f !== 'all' ? 'در این دسته موردی نیست؛ «همه» را ببینید.' : 'درخواست بازرسی تازه را از دکمهٔ بالای صفحه ثبت کنید.') + '</small>'
        + (!qc.q && qc.f !== 'all' ? '<button type="button" class="mini" data-qcfl="all">نمایش همه</button>' : '') + '</div>');
  }
  function qcNcrListHtml(){
    const L = qc.ncrs.slice().reverse().filter(n => (qc.f === 'all' || (qc.f === 'open' && n.st !== 'بسته') || (qc.f === 'late' && qcNcrLate(n)) || (qc.f === 'done' && n.st === 'بسته'))
      && qcHit(n, ['no','ctr','desc','fl','loc','disc','sev']));
    return (qcCanInsp() ? '<div class="wh-bar qc-top"><button type="button" class="wh-pb" data-qcnewncr="1">' + WH_I.plus + 'NCR تازه</button></div>' : '')
      + (qc.draft && qc.draft.kind === 'ncr' ? qcNcrFormHtml() : '')
      + qcFilterBar([['open','باز'], ['late','دیرکرد'], ['done','بسته'], ['all','همه']])
      + (L.length ? '<div class="wh-mvs">' + L.slice(0, 100).map(qcNcrRow).join('') + '</div>' : '<div class="arc-none"><b>عدم انطباقی نیست</b></div>');
  }
  function qcTplHtml(){
    const D = qc.draft && qc.draft.kind === 'tpl' ? qc.draft : null;
    const L = qcTplAll();
    return (qcCanTpl() ? '<div class="wh-bar qc-top"><button type="button" class="wh-pb" data-qcnewtpl="1">' + WH_I.plus + 'چک‌لیست تازه</button></div>' : '')
      + (D ? '<div class="wh-form wh-if"><div class="wh-fh"><b>' + (D.edit ? 'ویرایش چک‌لیست' : 'چک‌لیست تازه') + '</b><button type="button" class="wh-x" data-qccancel="1">' + WH_I.x + '</button></div>'
          + '<div class="wh-g"><label class="te-f"><u>نام</u><input type="text" data-qct="n" value="' + esc(D.n || '') + '" placeholder="مثلاً نصب پنجره"></label>'
          + '<label class="te-f"><u>رشته</u><input type="text" data-qct="d" data-list="qcDiscList" autocomplete="off" value="' + esc(D.d || '') + '"></label></div>'
          + '<label class="te-f"><u>بندها <em class="qc-em">هر بند در یک سطر</em></u><textarea data-qct="items" rows="7">' + esc((D.items || []).join('\n')) + '</textarea></label>'
          + '<div class="wh-foot">' + (D.edit ? '<button type="button" class="mini" data-qctploff="1">حذف چک‌لیست</button>' : '') + '<button type="button" class="send rf-go" data-qctplsave="1">ذخیره</button></div></div>' : '')
      + '<div class="qc-tl">' + L.map(t => '<div class="qc-tc"><div class="qc-tch"><b>' + esc(t.n) + '</b><small>' + esc(t.d || '') + ' · ' + toFa(t.items.length) + ' بند' + (String(t.id).indexOf('b-') === 0 ? ' · پایه' : '') + '</small>'
          + (qcCanTpl() ? '<button type="button" class="wh-mini" data-qcedtpl="' + esc(t.id) + '">ویرایش</button>' : '') + '</div>'
          + '<ol>' + t.items.map(x => '<li>' + esc(x) + '</li>').join('') + '</ol></div>').join('') + '</div>';
  }
  async function qcRender(){
    const body = document.getElementById('qcBody'); if(!body) return;
    if(!qc.t) body.innerHTML = '<div class="empty">در حال دریافت…</div>';
    await qcLoad(); qcLists();
    const side = document.getElementById('qcSide');
    if(side){ const w = qc.irs.filter(r => r.st === QC_ST.wait).length, o = qc.ncrs.filter(n => n.st !== 'بسته').length; side.innerHTML = toFa(w) + ' در انتظار' + (o ? ' · <b class="prc-hotlbl">' + toFa(o) + ' NCR باز</b>' : ''); }
    const tabsEl = document.getElementById('qcTabs'); uiPaint(tabsEl, qcTabs());
    const t = qc.tab;
    uiView(body, '<div class="wh-in">' + (t === 'new' ? qcIrFormHtml() : t === 'ir' ? qcIrListHtml() : t === 'ncr' ? qcNcrListHtml() : qcTplHtml()) + '</div>');
    try{ fxImgFill(body); }catch(e){}
  }
  window.qcRender = qcRender;
  window.qcVisible = () => qcCanReq() || qcCanInsp();
  window.qcSetTab = t => { qc.draft = null; qc.insp = null; qc.q = ''; qc.f = 'open'; qc.tab = t; };
  window.qcGo = no => { qc.draft = null; qc.insp = null; qc.f = 'all'; qc.q = no || ''; qc.tab = /^NCR/.test(no || '') ? 'ncr' : 'ir'; switchTab('tasks'); window.wpickSetMode && window.wpickSetMode('qc'); };
  /* گواهی چاپی بازرسی با چک‌لیست، عکس هر بند و امضاها */
  async function qcPrintCert(r){
    const t = qcTpl(r.tpl), items = t ? t.items : [], I = r.insp || {}, res = I.res || [];
    try{ shrToast('در حال آماده‌سازی گواهی…'); }catch(e){}
    const U = async l => { try{ fxImg.full = true; const p = fxImg(l); fxImg.full = false; return await p; }catch(e){ return ''; } };
    const ph = await Promise.all(res.map(x => Promise.all(((x && x.ph) || []).map(U))));
    const sg = {}; for(const k of ['i', 'c']){ if(I.sg && I.sg[k]) sg[k] = await U(I.sg[k].link); }
    let pj = ''; try{ pj = (window.pjCur && window.pjCur().name) || ''; }catch(e){}
    const rk = r.st === QC_ST.ok ? 'ok' : r.st === QC_ST.rej ? 'rej' : r.st === QC_ST.cond ? 'cond' : '';
    const V = {ok: '✓ مطابق', nok: '✗ نامطابق', na: 'N/A'};
    const html = '<section class="qcp"><header><div><b>گواهی بازرسی کیفیت ' + esc(r.no) + '</b><small>' + esc([pj, t ? 'چک‌لیست ' + t.n : '', 'تاریخ بازرسی ' + toFa(I.d || '')].filter(Boolean).join(' · ')) + '</small></div><span class="qcp-res ' + rk + '">' + esc(r.st) + '</span></header>'
      + '<dl>' + [['پیمانکار', r.ctr], ['فعالیت', r.act], ['رشته', r.disc], ['طبقه', r.fl], ['محل', r.loc], ['درخواست‌کننده', r.by], ['بازرس', I.by], ['تاریخ درخواست', toFa(r.date || '')], ['NCR', r.ncr]].filter(x => x[1]).map(x => '<div><dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd></div>').join('') + '</dl>'
      + (items.length ? '<table><thead><tr><th>#</th><th>بند چک‌لیست</th><th>نتیجه</th><th>توضیح / عکس</th></tr></thead><tbody>' + items.map((q, i) => { const x = res[i] || {}; return '<tr><td>' + toFa(i + 1) + '</td><td>' + esc(q) + '</td><td class="c ' + (x.v || '') + '">' + (V[x.v] || '—') + '</td><td>' + esc(x.n || '') + (ph[i] || []).filter(Boolean).map(u => '<img src="' + esc(u) + '" alt="">').join('') + '</td></tr>'; }).join('') + '</tbody></table>' : '')
      + '<div class="qcp-note"><b>نظر بازرس: </b>' + esc(I.note || '—') + '</div>'
      + '<div class="qcp-sg">' + [['i', 'بازرس کیفیت'], ['c', 'نمایندهٔ پیمانکار']].map(z => { const x = I.sg && I.sg[z[0]]; return '<div><u>' + z[1] + '</u>' + (x && sg[z[0]] ? '<img src="' + esc(sg[z[0]]) + '" alt=""><b>' + esc(x.name || '') + '</b><br><small>' + esc(toFa(x.d || '')) + '</small>' : '<br><br><small>امضا نشده</small>') + '</div>'; }).join('') + '</div></section>';
    prPrint(html, 'گواهی بازرسی ' + r.no);
  }
  window.qcPrintCert = qcPrintCert;
  function qcReadDraft(){
    const host = document.getElementById('qcArea'); if(!host) return;
    if(qc.draft){ const D = qc.draft;
      host.querySelectorAll('[data-qcf]').forEach(i => { const k = i.dataset.qcf; D[k] = (k === 'when' || k === 'due' || k === 'date') ? (normDate(i.value) || '') : i.value.trim(); });
      host.querySelectorAll('[data-qct]').forEach(i => { const k = i.dataset.qct; D[k] = k === 'items' ? i.value.split('\n').map(s => s.trim()).filter(Boolean) : i.value.trim(); });
      const fl = host.querySelector('.wh-form .qc-ph .a-link'); if(fl) D.files = fl.value.trim(); }
    if(qc.insp){ const I = qc.insp, box = host.querySelector('.qc-insp'); if(box){
      box.querySelectorAll('[data-qcn]').forEach(i => { const k = +i.dataset.qcn; I.res[k] = Object.assign(I.res[k] || {}, {n: i.value.trim()}); });
      const nt = box.querySelector('[data-qcin="note"]'); if(nt) I.note = nt.value.trim();
      const mk = box.querySelector('[data-qcin="mkncr"]'); if(mk) I.mkncr = mk.checked;
      const fl = box.querySelector('.qc-ph .a-link'); if(fl) I.files = fl.value.trim(); } }
  }
  const qcBusyUp = () => { const h = document.getElementById('qcArea'); return h && h.querySelector('.up-field.up-busy'); };
  /* تنها راه ثبت درخواست بازرسی (فرم کیفیت، نقطهٔ ITP، بازرسی مجدد). نقطهٔ ITP پیوندخورده با درخواست و نتیجهٔ همین بازرسی جلو می‌رود. */
  async function qcSaveIr(D){
    await qcLoad(true); const no = whNextNo('IR', qc.irs), tt = qcTpl(D.tpl);
    await qcPost(QC_IR_KIND, no, whPack({no, date: todayShamsi(), when: D.when, ctr: D.ctr, act: D.act, fl: D.fl, loc: D.loc, disc: D.disc, tpl: D.tpl, tplN: tt ? tt.n : '', note: D.note, files: D.files, itp: D.itp || '', st: QC_ST.wait, proj: whProj()}, QC_IR_KEYS));
    if(D.itp) await qcItpSync(D.itp, 'req', no, 'درخواست بازرسی ' + no);
    await qcNotify(qcWho('qc.inspect').concat(D.itp ? qcWho('reg.qc.ok') : []), 'درخواست بازرسی ' + no, (D.ctr ? D.ctr + ' · ' : '') + (D.act || (tt ? tt.n : '')) + (D.fl ? ' · ' + D.fl : '') + (D.when ? '\nزمان: ' + D.when : ''), no);
    await qcLoad(true); return no;
  }
  async function qcItpSync(id, st, ir, n){
    const x = (await fxList(REGS.itp.kind, true)).find(y => y.id === id); if(!x || (st !== 'req' && x.o.ir && x.o.ir !== ir)) return;
    await fxPut(REGS.itp.kind, id, Object.assign({}, x.o, {st, ir}, {cm: st === 'fail' || st === 'pass' ? n : ''}, {log: (x.o.log || []).concat([{st, d: todayShamsi(), by: activeUserName(), n}])}));
  }
  /* بازرسی باز یک نقطهٔ ITP */
  const qcItpIr = x => x.o.ir ? qc.irs.find(r => r.no === x.o.ir && r.st === QC_ST.wait) || null : null;
  const qcItpResult = r => r.itp ? qcItpSync(r.itp, r.st === QC_ST.rej ? 'fail' : r.st === QC_ST.cancel ? 'plan' : 'pass', r.no, [r.no + ': ' + r.st, r.insp && r.st !== QC_ST.cancel ? r.insp.note : ''].filter(Boolean).join(' — ')).catch(() => showDialog('warn', 'ITP به‌روز نشد', 'نتیجهٔ ' + r.no + ' ثبت شد، ولی نقطهٔ ITP آن عوض نشد؛ در ITP دستی ثبت کنید.')) : null;
  async function qcSaveNcr(D){
    const no = whNextNo('NCR', qc.ncrs), me = activeUserName();
    const o = whPack({no, date: todayShamsi(), ctr: D.ctr, fl: D.fl, loc: D.loc, disc: D.disc, desc: D.desc, sev: D.sev || 'عمده', ir: D.ir || '', due: D.due, st: 'باز', log: [{st: 'باز', by: me, d: todayShamsi()}], files: D.files, proj: whProj()}, QC_NCR_KEYS);
    await qcPost(QC_NCR_KIND, no, o);
    const ir = D.ir && qc.irs.find(r => r.no === D.ir);
    if(ir){ ir.ncr = no; try{ await whPatch(ir.id, whPack(ir, QC_IR_KEYS)); }catch(e){} }
    let ctrUsers = []; try{ ctrUsers = listNames().filter(n => qcSame(n, D.ctr)); }catch(e){}
    await qcNotify((ir ? [ir.by] : []).concat(ctrUsers, qcWho('qc.inspect')), 'NCR ' + no + ' — ' + (D.ctr || ''), (D.sev || 'عمده') + ': ' + String(D.desc || '').slice(0, 220) + (D.due ? '\nمهلت اقدام اصلاحی: ' + D.due : ''), no);
    return no;
  }
  document.addEventListener('click', async e => {
    const host = document.getElementById('qcArea'); if(!host || !host.contains(e.target)) return;
    const t = e.target;
    const tb = t.closest('[data-qctab]'); if(tb){ qcReadDraft(); qc.tab = tb.dataset.qctab; qc.q = ''; qc.f = qc.tab === 'ir' || qc.tab === 'ncr' ? 'open' : 'all'; qc.insp = null; if(qc.draft && qc.draft.kind !== 'ir') qc.draft = null; qcRender(); return; }
    const fl = t.closest('[data-qcfl]'); if(fl){ qc.f = fl.dataset.qcfl; qcRender(); return; }
    const tp = t.closest('[data-qctpl]'); if(tp){ qcReadDraft(); qc.draft.tpl = tp.dataset.qctpl; const tt = qcTpl(qc.draft.tpl); if(tt && !qc.draft.disc) qc.draft.disc = tt.d || ''; if(tt && !qc.draft.act) qc.draft.act = tt.n; qcRender(); return; }
    const sv = t.closest('[data-qcsev]'); if(sv){ qcReadDraft(); qc.draft.sev = sv.dataset.qcsev; qcRender(); return; }
    if(t.closest('[data-qccancel]')){ qc.draft = null; qcRender(); return; }
    if(t.closest('[data-qcnewncr]')){ qc.draft = {kind: 'ncr', sev: 'عمده'}; qcRender(); return; }
    if(t.closest('[data-qcnewtpl]')){ qc.draft = {kind: 'tpl', items: []}; qcRender(); return; }
    const et = t.closest('[data-qcedtpl]'); if(et){ const x = qcTpl(et.dataset.qcedtpl); if(x){ qc.draft = {kind: 'tpl', edit: x.id, n: x.n, d: x.d, items: x.items.slice()}; qcRender(); try{ host.scrollIntoView({block: 'start', behavior: 'smooth'}); }catch(err){} } return; }
    if(t.closest('[data-qctplsave]') || t.closest('[data-qctploff]')){
      const off = !!t.closest('[data-qctploff]'); qcReadDraft(); const D = qc.draft;
      if(!off && (!D.n || !D.items.length)){ showDialog('warn', 'چک‌لیست', 'نام و دست‌کم یک بند لازم است.'); return; }
      if(off && !(await askConfirm('حذف چک‌لیست', '«' + D.n + '» از فهرست چک‌لیست‌ها حذف شود؟ بازرسی‌های گذشته دست نمی‌خورند.', 'حذف'))) return;
      try{
        const own = D.edit && qc.tpls.find(x => x.id === D.edit);
        const o = {n: D.n, d: D.d || '', items: D.items, off};
        if(own){ await whPatch(own.id, Object.assign({}, own.base ? {base: own.base} : {}, o)); }
        else { if(D.edit) o.base = D.edit; await qcPost(QC_TPL_KIND, D.n, o); }
        qc.draft = null; await qcLoad(true); qcRender(); try{ shrToast(off ? 'حذف شد' : 'چک‌لیست ذخیره شد'); }catch(err){}
      }catch(err){ showDialog('err', 'ذخیره نشد', friendlyErr(err)); }
      return;
    }
    const sa = t.closest('[data-qcsave]');
    if(sa){ qcReadDraft(); const D = qc.draft;
      if(qcBusyUp()){ showDialog('warn', 'آپلود تمام نشده', 'تا پایان آپلود صبر کنید.'); return; }
      try{
        if(sa.dataset.qcsave === 'ir'){
          if(!D.ctr && !D.act){ needField(document.querySelector('#qcArea [data-qcf="ctr"]') || document.querySelector('#qcArea [data-qcf="act"]'), 'پیمانکار یا فعالیت را بنویسید'); return; }
          qc.saving = true; qcRender(); const no = await qcSaveIr(D);
          qc.draft = null; qc.saving = false; qc.tab = 'ir'; qc.f = 'open'; await qcRender();
          showDialog('ok', 'درخواست ثبت شد', 'درخواست بازرسی ' + no + ' برای بازرسان فرستاده شد.');
        }else{
          if(!D.desc){ needField(document.querySelector('#qcArea [data-qcf="desc"]'), 'شرح عدم انطباق را بنویسید'); return; }
          qc.saving = true; qcRender(); await qcLoad(true);
          const no = await qcSaveNcr(D);
          qc.draft = null; qc.saving = false; await qcLoad(true); qc.f = 'open'; await qcRender();
          showDialog('ok', 'NCR ثبت شد', no + ' ثبت و به پیمانکار و درخواست‌کننده اعلام شد.');
        }
      }catch(err){ qc.saving = false; qcRender(); showDialog('err', 'ثبت نشد', friendlyErr(err)); }
      return;
    }
    const ins = t.closest('[data-qcinsp]'); if(ins){ qcReadDraft(); qc.insp = {id: ins.dataset.qcinsp, res: [], note: '', files: '', mkncr: true}; qcRender(); return; }
    if(t.closest('[data-qcinspx]')){ qc.insp = null; qcRender(); return; }
    const cv = t.closest('[data-qcv]'); if(cv){ qcReadDraft(); const [i, v] = cv.dataset.qcv.split(':'); const cur = qc.insp.res[+i] || {}; qc.insp.res[+i] = Object.assign(cur, {v: cur.v === v ? '' : v}); qcRender(); return; }
    if(t.closest('[data-qcallok]') && qc.insp){ qcReadDraft(); const r = qc.irs.find(x => x.id === qc.insp.id), tt = r && qcTpl(r.tpl); (tt ? tt.items : []).forEach((q, i) => { const c = qc.insp.res[i] || {}; if(!c.v) qc.insp.res[i] = Object.assign(c, {v: 'ok'}); }); qcRender(); return; }
    const qph = t.closest('[data-qcph]'); if(qph && qc.insp){ qcReadDraft(); const i = +qph.dataset.qcph; const f = await fxPick('image/*'); if(!f) return; qph.disabled = true;
      try{ const ln = await uploadS3Any(f, null, 'qc'); const c = qc.insp.res[i] || {}; c.ph = (c.ph || []).concat([ln]).slice(-4); qc.insp.res[i] = c; qcRender(); }catch(err){ qph.disabled = false; showDialog('err', 'بارگذاری نشد', friendlyErr(err)); } return; }
    const qpx = t.closest('[data-qcphx]'); if(qpx && qc.insp){ qcReadDraft(); const [i, j] = qpx.dataset.qcphx.split(':').map(Number); const c = qc.insp.res[i]; if(c && c.ph){ c.ph.splice(j, 1); } qcRender(); return; }
    const qsg = t.closest('[data-qcsg]'); if(qsg && qc.insp){ qcReadDraft(); const k = qsg.dataset.qcsg, r = qc.irs.find(x => x.id === qc.insp.id);
      const sg = await window.sigPadAsk({title: (k === 'i' ? 'امضای بازرس' : 'امضای نمایندهٔ پیمانکار') + (r ? ' — ' + r.no : ''), sub: k === 'c' ? 'نمایندهٔ پیمانکار روی همین دستگاه امضا می‌کند' : '', name: (qc.insp.sg && qc.insp.sg[k] && qc.insp.sg[k].name) || qsg.dataset.qcsgn || (k === 'i' ? activeUserName() : '')});
      if(sg){ qc.insp.sg = Object.assign(qc.insp.sg || {}, {[k]: sg}); qcRender(); } return; }
    const qpr = t.closest('[data-qcprint]'); if(qpr){ const r = qc.irs.find(x => x.id === qpr.dataset.qcprint); if(r) qcPrintCert(r); return; }
    const rs = t.closest('[data-qcres]');
    if(rs){ qcReadDraft(); const I = qc.insp, r = qc.irs.find(x => x.id === I.id); if(!r) return;
      if(qcBusyUp()){ showDialog('warn', 'آپلود تمام نشده', 'تا پایان آپلود صبر کنید.'); return; }
      const res = rs.dataset.qcres, tt = qcTpl(r.tpl), items = tt ? tt.items : [];
      const nok = I.res.filter(x => x && x.v === 'nok').length;
      if(items.length && I.res.filter(x => x && x.v).length < items.length && !(await askConfirm('بندهای بی‌پاسخ', 'همهٔ بندهای چک‌لیست علامت نخورده‌اند. نتیجه ثبت شود؟', 'ثبت شود'))) return;
      if(res === 'ok' && nok && !(await askConfirm('بند نامطابق', toFa(nok) + ' بند نامطابق علامت خورده. باز هم «پذیرفته» ثبت شود؟', 'ثبت شود'))) return;
      if(res !== 'ok' && !nok && !I.note){ showDialog('warn', 'دلیل', 'بند نامطابق را علامت بزنید یا توضیح بنویسید.'); return; }
      if(!(I.sg && I.sg.i)){ const sg = await window.sigPadAsk({title: 'امضای بازرس — ' + r.no, sub: 'نتیجهٔ «' + QC_ST[res] + '» با امضای شما ثبت می‌شود', name: activeUserName()}); if(!sg) return; I.sg = Object.assign(I.sg || {}, {i: sg}); }
      r.st = QC_ST[res]; r.insp = {by: activeUserName(), d: todayShamsi(), res: I.res.map(x => x ? Object.assign({v: x.v || '', n: x.n || ''}, (x.ph || []).length ? {ph: x.ph} : {}) : {v: ''}), note: I.note, files: I.files, sg: I.sg};
      try{
        await whPatch(r.id, whPack(r, QC_IR_KEYS)); await qcItpResult(r);
        let ncrNo = '';
        if(res === 'rej' && I.mkncr){
          const desc = (items.length ? I.res.map((x, i) => x && x.v === 'nok' ? '• ' + items[i] + (x.n ? ' — ' + x.n : '') : '').filter(Boolean).join('\n') : '') + (I.note ? (nok ? '\n' : '') + I.note : '');
          ncrNo = await qcSaveNcr({ctr: r.ctr, fl: r.fl, loc: r.loc, disc: r.disc, desc: desc || ('رد بازرسی ' + r.no), sev: 'عمده', ir: r.no, files: I.files, due: ''});
        }
        await qcNotify([r.by], 'نتیجهٔ بازرسی ' + r.no + ': ' + r.st, (r.act || '') + (r.fl ? ' · ' + r.fl : '') + (I.note ? '\n' + I.note : '') + (ncrNo ? '\nNCR ' + ncrNo + ' ثبت شد.' : ''), r.no);
        qc.insp = null; await qcLoad(true); await qcRender(); try{ shrToast('نتیجه ثبت شد: ' + r.st); }catch(err){}
      }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); }
      return;
    }
    const cc = t.closest('[data-qccanc]');
    if(cc){ const r = qc.irs.find(x => x.id === cc.dataset.qccanc); if(!r) return; if(!(await askConfirm('لغو درخواست', 'درخواست بازرسی ' + r.no + ' لغو شود؟', 'لغو شود'))) return;
      r.st = QC_ST.cancel; try{ await whPatch(r.id, whPack(r, QC_IR_KEYS)); await qcItpResult(r); qcRender(); }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); } return; }
    const mn = t.closest('[data-qcmkncr]');
    if(mn){ const r = qc.irs.find(x => x.id === mn.dataset.qcmkncr); if(!r) return; const tt = qcTpl(r.tpl);
      const desc = r.insp && Array.isArray(r.insp.res) && tt ? r.insp.res.map((x, i) => x && x.v === 'nok' ? '• ' + tt.items[i] + (x.n ? ' — ' + x.n : '') : '').filter(Boolean).join('\n') : '';
      qc.draft = {kind: 'ncr', ctr: r.ctr, fl: r.fl, loc: r.loc, disc: r.disc, ir: r.no, sev: 'عمده', desc: desc || (r.insp && r.insp.note) || ''}; qc.tab = 'ncr'; qc.f = 'open'; qcRender(); return; }
    const re = t.closest('[data-qcre]');
    if(re){ const r = qc.irs.find(x => x.id === re.dataset.qcre); if(!r) return;
      qc.draft = {kind: 'ir', date: todayShamsi(), when: todayShamsi(), ctr: r.ctr, act: r.act, fl: r.fl, loc: r.loc, disc: r.disc, tpl: r.tpl, itp: r.itp || '', note: 'بازرسی مجدد پس از رفع ایرادهای ' + r.no + (r.ncr ? ' (' + r.ncr + ')' : '')}; qc.tab = 'new'; qcRender(); return; }
    const fx = t.closest('[data-qcfix], [data-qcclose], [data-qcreopen]');
    if(fx){ const id = fx.dataset.qcfix || fx.dataset.qcclose || fx.dataset.qcreopen, n = qc.ncrs.find(x => x.id === id); if(!n) return;
      const kind = fx.hasAttribute('data-qcfix') ? 'fix' : fx.hasAttribute('data-qcclose') ? 'close' : 'reopen';
      const txt = await askText(kind === 'fix' ? 'ثبت اقدام اصلاحی' : kind === 'close' ? 'بستن عدم انطباق' : 'برگشت به باز', {sub: n.no, kind: 'area', need: kind !== 'close', label: kind === 'fix' ? 'چه کاری انجام شد؟' : kind === 'close' ? 'نتیجهٔ بررسی' : 'چرا اقدام اصلاحی کافی نبود؟', ok: kind === 'fix' ? 'ثبت' : kind === 'close' ? 'بستن' : 'برگرداندن'});
      if(txt == null) return;
      const st = kind === 'fix' ? 'اقدام اصلاحی' : kind === 'close' ? 'بسته' : 'باز';
      n.st = st; n.log = n.log.concat([{st: kind === 'reopen' ? 'برگشت' : st, by: activeUserName(), d: todayShamsi(), n: txt.trim()}]);
      if(kind === 'fix') n.fix = txt.trim(); if(kind === 'close') n.close = todayShamsi();
      try{ await whPatch(n.id, whPack(n, QC_NCR_KEYS));
        await qcNotify(kind === 'fix' ? qcWho('qc.inspect').concat([n.by]) : [n.by].concat(listNames().filter(x => qcSame(x, n.ctr))), 'NCR ' + n.no + ': ' + (kind === 'reopen' ? 'برگشت به باز' : st), txt.trim(), n.no);
        qcRender(); }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); }
      return; }
  });
  let qcQT = 0;
  document.addEventListener('input', e => {
    if(!e.target.matches || !e.target.matches('#qcArea [data-qcq]')) return;
    clearTimeout(qcQT); const v = e.target.value;
    qcQT = setTimeout(() => { qc.q = v; qcRender().then(() => { const i = document.querySelector('#qcArea [data-qcq]'); if(i){ i.focus(); try{ i.setSelectionRange(v.length, v.length); }catch(err){} } }); }, 220);
  });

  /* ---- پروندهٔ پیمانکار: کیفیت ---- */
  function qcCtrSlot(name){ return '<div class="qc-ctr" data-qcctr="' + esc(name) + '"></div>'; }
  function qcCtrFill(){
    return fillSlots('qcctr', qcLoad, nm => {
      const I = qc.irs.filter(r => qcSame(r.ctr, nm) && r.st !== QC_ST.cancel), NC = qc.ncrs.filter(n => qcSame(n.ctr, nm));
      if(!I.length && !NC.length) return '';
      const done = I.filter(r => r.insp), pass = done.length ? Math.round(100 * done.filter(r => r.st === QC_ST.ok).length / done.length) : null;
      const open = NC.filter(n => n.st !== 'بسته');
      return '<div class="pf-view"><div class="pf-vh"><b>کنترل کیفیت</b><small>' + toFa(I.length) + ' بازرسی · ' + toFa(NC.length) + ' NCR</small></div>'
        + '<div class="qc-cs"><span><b>' + (pass == null ? '—' : toFa(pass) + '٪') + '</b><u>پذیرش در بازرسی</u></span><span><b class="' + (open.length ? 'bad' : '') + '">' + toFa(open.length) + '</b><u>NCR باز</u></span><span><b>' + toFa(I.filter(r => r.st === QC_ST.wait).length) + '</b><u>در انتظار</u></span></div>'
        + open.slice(0, 4).map(n => '<div class="pf-vr"><span class="pf-va"><b>' + esc(String(n.desc || '').split('\n')[0].slice(0, 70)) + '</b><small dir="ltr">' + esc(n.no) + '</small></span><span class="pf-vc"></span><span class="pf-vq"><span class="qc-sev s' + QC_SEV.indexOf(n.sev || 'عمده') + '">' + esc(n.sev || 'عمده') + '</span></span></div>').join('')
        + '</div>';
    });
  }
  window.qcCtrFill = qcCtrFill;

  /* ---- گزارش کیفیت ---- */
  async function qcReportHtml(){
    await qcLoad(true);
    const I = qc.irs.filter(r => r.st !== QC_ST.cancel), NC = qc.ncrs;
    if(!I.length && !NC.length) return '<div class="pc"><div class="empty">هنوز درخواست بازرسی یا NCR ثبت نشده.</div></div>';
    const done = I.filter(r => r.insp), pass = done.length ? Math.round(100 * done.filter(r => r.st === QC_ST.ok).length / done.length) : 0;
    const open = NC.filter(n => n.st !== 'بسته'), late = open.filter(qcNcrLate);
    /* زمان پاسخ بازرسی: از تاریخ درخواست تا بازرسی */
    const resp = done.map(r => { try{ return Math.max(0, daysSince(r.date) - daysSince(r.insp.d)); }catch(e){ return null; } }).filter(x => x != null);
    const avgResp = resp.length ? Math.round(10 * resp.reduce((a, b) => a + b, 0) / resp.length) / 10 : null;
    const closed = NC.filter(n => n.st === 'بسته' && n.close), clo = closed.map(n => { try{ return Math.max(0, daysSince(n.date) - daysSince(n.close)); }catch(e){ return null; } }).filter(x => x != null);
    const avgClose = clo.length ? Math.round(clo.reduce((a, b) => a + b, 0) / clo.length) : null;
    const kpi = pcKpi;
    const byC = new Map();
    I.forEach(r => { const k = r.ctr || '—'; const o = byC.get(k) || {n: 0, d: 0, ok: 0, ncr: 0, open: 0}; o.n++; if(r.insp){ o.d++; if(r.st === QC_ST.ok) o.ok++; } byC.set(k, o); });
    NC.forEach(n => { const k = n.ctr || '—'; const o = byC.get(k) || {n: 0, d: 0, ok: 0, ncr: 0, open: 0}; o.ncr++; if(n.st !== 'بسته') o.open++; byC.set(k, o); });
    const bySev = QC_SEV.map(s => ({k: s, v: NC.filter(n => (n.sev || 'عمده') === s).length, n: 0})).filter(x => x.v);
    const byD = new Map(); NC.forEach(n => { const k = n.disc || 'بدون رشته'; byD.set(k, (byD.get(k) || 0) + 1); });
    return '<div class="pc"><div class="pc-head"><div><b>گزارش کنترل کیفیت</b><small>' + toFa(I.length) + ' درخواست بازرسی · ' + toFa(NC.length) + ' NCR</small></div><button type="button" class="mini" data-qccsv="1">' + GT_I.dn + 'خروجی اکسل</button></div>'
      + '<div class="pc-kpis">' + kpi('پذیرش در بازرسی', toFa(pass) + '٪', toFa(done.length) + ' بازرسی انجام‌شده', pass >= 80 ? 'ok' : pass >= 60 ? 'warn' : 'bad')
      + kpi('در انتظار بازرسی', toFa(I.filter(r => r.st === QC_ST.wait).length), '') + kpi('NCR باز', toFa(open.length), late.length ? toFa(late.length) + ' دیرکرد' : '', open.length ? 'bad' : 'ok')
      + kpi('میانگین پاسخ بازرسی', avgResp == null ? '—' : toFa(avgResp) + ' روز', '') + kpi('میانگین بستن NCR', avgClose == null ? '—' : toFa(avgClose) + ' روز', '') + kpi('NCR بحرانی باز', toFa(open.filter(n => n.sev === 'بحرانی').length), '', open.some(n => n.sev === 'بحرانی') ? 'bad' : 'ok') + '</div>'
      + '<section class="pc-sec"><h4>به تفکیک پیمانکار</h4><div class="pc-tw"><table class="pc-t"><thead><tr><th>پیمانکار</th><th>بازرسی</th><th>پذیرش</th><th>NCR</th><th>باز</th></tr></thead><tbody>'
      + Array.from(byC.entries()).sort((a, b) => b[1].open - a[1].open || b[1].ncr - a[1].ncr).map(([k, o]) => { const p = o.d ? Math.round(100 * o.ok / o.d) : null;
          return '<tr><td><b>' + esc(k) + '</b></td><td>' + toFa(o.n) + '</td><td class="' + (p == null ? '' : p >= 80 ? 'ok' : p >= 60 ? 'warn' : 'bad') + '">' + (p == null ? '—' : toFa(p) + '٪') + '</td><td>' + toFa(o.ncr) + '</td><td class="' + (o.open ? 'bad' : '') + '">' + toFa(o.open) + '</td></tr>'; }).join('')
      + '</tbody></table></div></section>'
      + '<section class="pc-sec pc-two"><div><h4>NCR به تفکیک شدت</h4>' + pcBars(bySev, 'مورد', 'NCR ثبت نشده.') + '</div><div><h4>NCR به تفکیک رشته</h4>' + pcBars(Array.from(byD.entries()).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({k, v, n: 0})), 'مورد', 'NCR ثبت نشده.') + '</div></section>'
      + (open.length ? '<section class="pc-sec"><h4>NCRهای باز <span class="pc-n">' + toFa(open.length) + '</span></h4><div class="wh-mvs">' + open.slice().sort((a, b) => QC_SEV.indexOf(b.sev) - QC_SEV.indexOf(a.sev)).map(qcNcrRow).join('') + '</div></section>' : '')
      + '</div>';
  }
  document.addEventListener('click', e => {
    if(!(e.target.closest && e.target.closest('[data-qccsv]'))) return;
    const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const A = [['شماره','تاریخ','زمان بازرسی','پیمانکار','فعالیت','رشته','طبقه','محل','چک‌لیست','وضعیت','بازرس','تاریخ بازرسی','بند نامطابق','NCR','درخواست‌کننده'].map(q).join(',')]
      .concat(qc.irs.map(r => [r.no, toEn(r.date || ''), toEn(r.when || ''), r.ctr, r.act, r.disc, r.fl, r.loc, r.tplN || (qcTpl(r.tpl) || {}).n || '', r.st, r.insp ? r.insp.by : '', r.insp ? toEn(r.insp.d || '') : '', r.insp && r.insp.res ? r.insp.res.filter(x => x && x.v === 'nok').length : '', r.ncr || '', r.by].map(q).join(',')));
    const B = [['شماره NCR','تاریخ','پیمانکار','شدت','رشته','طبقه','محل','شرح','مهلت','وضعیت','اقدام اصلاحی','تاریخ بستن','از بازرسی'].map(q).join(',')]
      .concat(qc.ncrs.map(n => [n.no, toEn(n.date || ''), n.ctr, n.sev, n.disc, n.fl, n.loc, n.desc, toEn(n.due || ''), n.st, n.fix || '', toEn(n.close || ''), n.ir || ''].map(q).join(',')));
    gtDownload('کیفیت-' + toEn(todayShamsi()).replace(/\//g, '-') + '.csv', '﻿' + A.join('\r\n') + '\r\n\r\n' + B.join('\r\n'), 'text/csv;charset=utf-8');
  });
