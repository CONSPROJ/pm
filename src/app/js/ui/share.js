  /* ====== اشتراک‌گذاری (طرح تازه) ======
     سه بخش: «به چه کسی» (پیمانکار مربوطه با تلفن و ایمیل ثبت‌شده‌اش،
     پیمانکار دیگر، یا همکار داخل سامانه)، «چه چیزی» (متن، لینک یا هر دو،
     قابل ویرایش) و «از چه راهی» (واتساپ، پیامک، ایمیل، تلگرام، کپی،
     اشتراک دستگاه). */
  let shareCtx = {title:'', body:'', link:'', mode:'text', party:'', to:'', edited:null, kind:''};
  /* متن آمادهٔ رسمی: خطاب به گیرنده، معرفی سند، مشخصات به شکل فهرست، نام
     فایل‌های پیوست، و امضا با نام، سمت و نام پروژه */
  function shareBuild(){
    if(shareCtx.edited != null) return shareCtx.edited;
    const to = shareCtx.to || shareCtx.party;
    const c = to ? ctrContactOf(to) : null;
    const me = activeUserName() || '';
    let role = ''; try{ role = roleOf(me) || ''; }catch(e){}
    let proj = ''; try{ proj = (document.getElementById('projectName') || {}).value || ''; }catch(e){}
    const files = (shareCtx.files || []).filter((a, i) => shareCtx.sel && shareCtx.sel.has(i));
    const L = [];
    if(to){
      L.push(ctrCanon(to) + ' محترم');
      if(c && c.c && nameKey(c.c) !== nameKey(to)) L.push(c.c + ' گرامی');
    }
    L.push('با سلام و احترام؛');
    const ttl = shareCtx.title ? '«' + shareCtx.title + '»' : 'مدارک این موضوع';
    L.push('بدین‌وسیله ' + ttl + (files.length ? ' به پیوست' : '') + ' جهت استحضار و اقدام لازم ارسال می‌گردد.');
    /* اطلاعات داخلی (موعد، ابلاغ، مسئول، وضعیت بررسی و…) هرگز در متنِ ارسالی نمی‌آید */
    const PRIV = /^(مسئول|موعد|تاریخ ابلاغ|ابلاغ|وضعیت|بررسی|تهیه|مانع|توضیحات داخلی|روز از)/;
    const body = String(shareCtx.body || '').split('\n').map(x => x.trim()).filter(x => x && (!shareCtx.title || x !== shareCtx.title) && !PRIV.test(x)
      && !(to && /^طرف\s*:/.test(x) && nameKey(x.replace(/^طرف\s*:\s*/, '')) === nameKey(to)));
    if(shareCtx.mode !== 'link' && body.length){ L.push(''); L.push('مشخصات:'); body.forEach(x => L.push('• ' + x)); }
    if(files.length){ L.push(''); L.push('پیوست' + (files.length > 1 ? '‌ها (' + toFa(files.length) + ' فایل)' : '') + ':'); files.forEach(a => L.push('• ' + a.name)); }
    if(shareCtx.mode !== 'text' && shareCtx.link) L.push('', 'لینک پیوست: ' + shareCtx.link);
    L.push('');
    L.push('در صورت نیاز به توضیح بیشتر، در خدمت هستیم.');
    L.push('با تشکر');
    L.push([me, role].filter(Boolean).join(' — '));
    if(proj) L.push('پروژهٔ ' + proj);
    return L.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  }
  function shareUrl(){ return shareCtx.link || ''; }
  function shareRender(){
    const box = document.getElementById('shareBody');
    if(!box) return;
    const to = shareCtx.to || shareCtx.party;
    const isLead = !!shareCtx.party && (!shareCtx.to || nameKey(shareCtx.to) === nameKey(shareCtx.party));
    const users = (typeof allPeopleNames === 'function' ? allPeopleNames() : []).filter(n => nameKey(n) !== nameKey(activeUserName())).slice(0, 40);
    const pickOpen = !to || !!shareCtx.pickOpen;
    const c = to ? ctrContactOf(to) : null;
    const PL = ctcPeople(c), pi = Math.min(shareCtx.pi || 0, Math.max(0, PL.length - 1)), P0 = PL[pi], ph = P0 && P0.p, wa = P0 && (P0.w || ph);
    const nF = (shareCtx.files || []).length;
    const modeBtn = (k, t) => '<button type="button" data-shw="' + k + '" class="' + (shareCtx.mode === k ? 'on' : '') + '"' + ((k !== 'text' && !shareCtx.link) ? ' disabled' : '') + '>' + t + '</button>';
    const app = (k, ic, t) => '<button type="button" class="sx-app ' + k + '" data-sh="' + k + '"><span class="sx-ai">' + ic + '</span><b>' + t + '</b></button>';
    const rd = (k, ic, t, href) => href
      ? '<a class="sx-d ' + k + '" href="' + href + '" title="' + t + '" aria-label="' + t + '">' + ic + '</a>'
      : '<button type="button" class="sx-d ' + k + '" data-shd="' + k + '" title="' + t + '" aria-label="' + t + '">' + ic + '</button>';
    box.innerHTML = '<div class="sx">'
      + '<div class="sx-grab" aria-hidden="true"></div>'
      + '<div class="sx-h"><span class="sx-hic">' + CTC_I.share + '</span><span class="sx-ht"><b id="shrTtl">اشتراک‌گذاری</b><small>' + esc(shareCtx.title || 'گزارش پروژه') + '</small></span>'
      +   '<button type="button" class="sx-x" id="shareX" aria-label="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div>'
      /* گیرنده: پیش‌فرض طرفِ همین سند */
      + '<div class="sx-sec"><div class="sx-lbl">برای</div>'
      +   (to ? '<div class="sx-rc' + (isLead ? ' lead' : '') + '"><span class="sx-av">' + esc(initialsOf(to)) + '</span>'
          +   '<span class="sx-rn"><b>' + esc(ctrCanon(to)) + (isLead ? '<em>پیش‌فرض این سند</em>' : '') + '</b>'
          +   '<small' + (c ? ' dir="ltr" style="font-family:var(--m, inherit)"' : '') + '>' + (c ? esc([P0 ? (P0.n || P0.role) : '', ph ? toFa(ph) : '', c.e].filter(Boolean).join(' · ')) : 'اطلاعات تماس ثبت نشده') + '</small></span>'
          +   '<span class="sx-ds">'
          +     (wa ? rd('wa', CTC_I.wa, 'واتساپ به ' + to) : '') + (ph ? rd('sms', CTC_I.sms, 'پیامک') : '') + (c && c.e ? rd('mail', CTC_I.mail, 'ایمیل') : '')
          +     (ph ? (PL.length > 1 ? '<button type="button" class="sx-d tel" data-ctcall="' + esc(to) + '" title="تماس" aria-label="تماس">' + CTC_I.tel + '</button>' : rd('tel', CTC_I.tel, 'تماس', 'tel:' + esc(telOf(ph)))) : '')
          +   '</span>'
          +   '<button type="button" class="sx-chg" data-shrpick="1">' + (pickOpen ? 'بستن' : 'تغییر') + '</button></div>'
          + (PL.length > 1 ? '<div class="sx-who"><small>به کدام شخص؟</small>' + PL.map((x, j) => '<button type="button" class="' + (j === pi ? 'on' : '') + '" data-shpi="' + j + '">' + esc(x.n || x.role) + (x.n ? '<i>' + esc(x.role) + '</i>' : '') + '</button>').join('') + '</div>' : '')
          + (!c && can('ctr.contact') ? '<button type="button" class="sx-addc" data-ctcedit="' + esc(to) + '">+ افزودن تلفن و ایمیل ' + esc(ctrCanon(to)) + '</button>' : '')
        : '')
      +   (pickOpen ? '<div class="sx-pick"><label class="sx-in">' + CTC_I.user + '<input type="text" id="shrTo" data-list="contractorList" placeholder="' + (to ? 'گیرندهٔ دیگری از پیمانکاران…' : 'انتخاب گیرنده از پیمانکاران…') + '" autocomplete="off"></label>'
          + (shareCtx.to && shareCtx.party && !isLead ? '<button type="button" class="sx-back" data-shrclear="1">برگشت به ' + esc(ctrCanon(shareCtx.party)) + '</button>' : '')
          + (users.length ? '<div class="sx-ul">همکار داخل سامانه <small>پیام در سامانه</small></div><div class="sx-ppl">'
              + users.map(n => '<button type="button" class="sx-p" data-shu="' + esc(n) + '">' + avatarHtml(n, '', true) + '<small>' + esc(String(n).replace(/^(آقای|خانم)\s+/, '')) + '</small></button>').join('') + '</div>' : '')
          + '</div>' : '')
      + '</div>'
      /* فایل‌ها و متن */
      + '<div class="sx-sec">' + (nF ? '' : '<div class="sx-lbl">متن</div>')
      +   shrFilesHtml()
      +   (shareCtx.link && !nF ? '<div class="sx-mode">' + modeBtn('text', 'متن') + modeBtn('link', 'لینک') + modeBtn('both', 'هر دو') + '</div>' : '')
      +   '<button type="button" class="sx-tg' + (shareCtx.noText ? '' : ' on') + '" data-shrtxt="1" role="switch" aria-checked="' + (shareCtx.noText ? 'false' : 'true') + '"><span class="sw"><i></i></span><b>همراه با متن</b><small>' + (shareCtx.noText ? 'فقط فایل فرستاده می‌شود' : 'متن آماده؛ قابل ویرایش') + '</small></button>'
      +   (shareCtx.noText ? '' : '<div class="sx-msg"><textarea id="shrText" class="sx-txt" rows="' + (nF ? 3 : 5) + '" aria-label="متن پیام">' + esc(shareBuild()) + '</textarea>'
      +   (shareCtx.edited != null ? '<button type="button" class="sx-reset" data-shreset="1">متن پیش‌فرض</button>' : '') + '</div>')
      + '</div>'
      /* ارسال */
      /* دکمهٔ جدای «ارسال فایل + متن» حذف شد؛ دکمه‌های پایین همین کار را می‌کنند */
      + '<div class="sx-apps">'
      +   app('wa', CTC_I.wa, 'واتساپ') + app('tg', CTC_I.tg, 'تلگرام') + app('mail', CTC_I.mail, 'ایمیل') + app('sms', CTC_I.sms, 'پیامک')
      +   app('copy', CTC_I.copy, 'کپی متن') + (navigator.share && shrMobile() ? app('native', CTC_I.share, 'بیشتر') : '')
      +   (shareCtx.link ? app('link', CTC_I.link, 'پیوست') : '')
      + '</div>'
      + (nF ? '<p class="sx-note">' + (shrMobile() ? 'با واتساپ و تلگرام، فایل‌های تیک‌خورده هم همراه متن فرستاده می‌شوند (از برگهٔ اشتراک گوشی).' : 'روی رایانه واتساپ وب یا تلگرام باز می‌شود؛ فایل‌ها دانلود و متن کپی می‌شود — فایل را داخل گفت‌وگو بکشید.') + '</p>' : '')
      + '</div>';
  }
  function openShare(title, body, link, party, files){
    const FL = files ? attachList(files) : [];
    shareCtx = {title: title || '', body: body || '', link: link || '', mode: (body ? 'text' : (link ? 'link' : 'text')),
                party: party ? ctrCanon(canonicalName(party)) : '', to: '', edited: null,
                files: FL, sel: new Set(FL.map((a, i) => i)), ready: new Map(), tok: (shareCtx.tok || 0) + 1};
    shareRender();
    document.getElementById('shareSheet').hidden = false;
    shrPrefetch();
  }
  /* خودِ فایل‌ها همان لحظهٔ باز شدن پنجره آماده می‌شوند؛ «اشتراک» دستگاه باید
     بلافاصله بعد از لمس صدا زده شود و فرصتی برای دانلود در آن لحظه نیست */
  function shrPrefetch(){
    const tok = shareCtx.tok;
    (shareCtx.files || []).forEach((a, i) => {
      if(shareCtx.ready.has(i)) return;
      shareCtx.ready.set(i, {st: 'load'});
      (async () => {
        const once = async () => {
          if(a.src === 's3') return await s3Blob(a);
          const u = attachDownloadUrl(a) && !/^#/.test(attachDownloadUrl(a)) ? attachDownloadUrl(a) : (a.url || '').split('#')[0];
          const r = await fetch(u, {referrerPolicy: 'no-referrer'}); if(!r.ok) throw new Error('کد ' + r.status);
          const blob = await r.blob();
          return new File([blob], a.name || 'file', {type: blob.type || 'application/octet-stream'});
        };
        try{ return await once(); }
        catch(e1){ if(e1 && e1.big) throw e1; await new Promise(z => setTimeout(z, 1200)); return await once(); }
      })().then(f => { if(tok === shareCtx.tok){ shareCtx.ready.set(i, {st: 'ok', f}); shrFilesPaint(); } })
         .catch(er => { try{ console.warn('share prefetch', a.name, er); }catch(e){} if(tok === shareCtx.tok){ shareCtx.ready.set(i, {st: 'err', er: String(er && (er.big ? 'big' : er.message) || er)}); shrFilesPaint(); } });
    });
  }
  /* برگهٔ اشتراکِ دستگاه فقط روی گوشی و تبلت؛ روی رایانه (ویندوز و…) واتساپ و تلگرام وب باز می‌شوند */
  const shrMobile = isTouchMobile;
  const shrCanFiles = files => shrMobile() && files.length && typeof navigator.canShare === 'function' && navigator.canShare({files});
  function shrFilesHtml(){
    const L = shareCtx.files || [];
    if(!L.length) return '';
    return '<div class="sx-files" id="shrFiles"><div class="sx-lbl">فایل‌ها <small>خودِ فایل فرستاده می‌شود، نه لینک</small></div>'
      + L.map((a, i) => { const r = shareCtx.ready.get(i) || {st: 'load'}, on = shareCtx.sel.has(i);
          return '<button type="button" class="sx-f' + (on ? ' on' : '') + ' st-' + r.st + '" data-shf="' + i + '"><i class="sx-ck"></i>'
            + '<em class="k-' + ATT_KIND(a.ext) + '">' + esc((a.ext || 'فایل').toUpperCase()) + '</em><span>' + esc(a.name) + '</span>'
            + '<small' + (r.st === 'err' && r.er ? ' title="' + esc(r.er) + '"' : '') + '>' + (r.st === 'ok' ? 'آماده' : r.st === 'err' ? 'دریافت نشد · دوباره' : 'آماده‌سازی…') + '</small></button>'
            + (r.st === 'err' && r.er ? '<div class="sx-fer">' + esc(r.er) + '</div>' : ''); }).join('')
      + '</div>';
  }
  function shrFilesPaint(){
    const el = document.getElementById('shrFiles'); if(el) el.outerHTML = shrFilesHtml();
    const b = document.querySelector('#shareSheet [data-sh="files"]');
    if(b){ const st = shrFileState(); b.classList.toggle('wait', st.wait); const sm = b.querySelector('small'); if(sm) sm.textContent = st.txt; }
  }
  function shrFileState(){
    const idx = Array.from(shareCtx.sel || []);
    if(!idx.length) return {wait: true, txt: 'فایلی انتخاب نشده'};
    const rs = idx.map(i => shareCtx.ready.get(i) || {st: 'load'});
    if(rs.some(r => r.st === 'load')) return {wait: true, txt: 'آماده‌سازی ' + toFa(rs.filter(r => r.st === 'ok').length) + ' از ' + toFa(idx.length) + '…'};
    const ok = rs.filter(r => r.st === 'ok').length;
    return {wait: !ok, txt: ok ? toFa(ok) + ' فایل · واتساپ، تلگرام و…' : 'فایل‌ها دریافت نشدند'};
  }
  window.openShare = openShare;
  /* خانهٔ اجباری خالی: همان‌جا قرمز، فوکوس و پیام کوتاه — یک الگو در همهٔ فرم‌ها (به‌جای پنجرهٔ هشدار) */
  function needField(el, msg){
    if(!el){ showDialog('warn', 'اطلاعات ناقص', msg); return; }
    const f = el.closest('.field, label, .fld, .rg-f') || el; f.classList.add('fld-miss'); el.classList.add('fld-miss');
    const off = () => { f.classList.remove('fld-miss'); el.classList.remove('fld-miss'); }; el.addEventListener('input', off, {once: true}); el.addEventListener('change', off, {once: true});
    try{ el.scrollIntoView({block: 'center', behavior: 'smooth'}); el.focus({preventScroll: true}); }catch(e){}
    try{ shrToast(msg); }catch(e){ showDialog('warn', 'اطلاعات ناقص', msg); }
  }
  window.needField = needField;
  /* ۸۵۲: پیام کوتاه یکدست همهٔ سایت — کارت با تیک کشیده‌شونده برای «ثبت/ذخیره/ارسال…»، سطل برای حذف، و نشانهٔ ساده برای راهنما.
     همهٔ بخش‌ها همین را صدا می‌زنند (مستقیم یا از showDialog('ok')) تا انیمیشن ثبت همه‌جا یکی باشد. */
  const STK_BAD = /آفلاین|نشد|نشده|نمی‌|نمی |خطا|ناموفق|هنوز|صبر کنید|فقط |انتخاب کنید|بزنید|بنویسید|ندارد|نیست|نبود|پیدا نشد/;
  function stkKind(s){
    s = String(s || '');
    if(STK_BAD.test(s)) return 'info';
    if(/(حذف|پاک)\s*(شد|شدند)/.test(s)) return 'del';
    if(/(برداشته|رد|بی‌صدا|لغو|خالی|خاموش|خارج)\s*(شد|شدند|شدید)/.test(s)) return 'off';
    if(/(شد|شدند|شدید|رفت|آمد|آماده است|درست است|به‌روز است)(\s|[.،؛!)✓]|$)/.test(s)) return 'ok';
    return 'info';
  }
  const STK_IC = {
    ok: '<svg viewBox="0 0 36 36" aria-hidden="true"><circle class="c" cx="18" cy="18" r="16"/><circle class="r" cx="18" cy="18" r="16"/><path class="k" d="M11 18.6l4.6 4.6L25.4 13"/></svg>',
    del: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9.5 7V4.8h5V7M6.5 7l.9 12.2a1.6 1.6 0 0 0 1.6 1.5h6a1.6 1.6 0 0 0 1.6-1.5L17.5 7"/><path d="M10.3 11v6M13.7 11v6"/></svg>',
    off: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M7 12h10"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 11v6"/><path d="M12 7.2v.1"/></svg>'
  };
  function shrToast(t, o){
    o = o || {};
    let el = document.getElementById('shrToast');
    if(!el){ el = document.createElement('div'); el.id = 'shrToast'; el.className = 'shr-toast'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); document.body.appendChild(el);
      el.addEventListener('click', () => { clearTimeout(el.__t); el.classList.remove('on'); }); }
    const tx = String(t == null ? '' : t).trim(), ti = String(o.title || '').trim();
    const k = o.kind || stkKind(ti + ' ' + tx);
    const head = ti && ti !== tx ? ti : tx, sub = ti && ti !== tx ? tx : '';
    const dur = Math.min(5200, 2600 + Math.max(0, (head + sub).length - 40) * 28);
    let clk = ''; try{ clk = toFa(new Date().toLocaleTimeString('fa-IR', {hour: '2-digit', minute: '2-digit', hour12: false})); }catch(e){}
    el.innerHTML = '<div class="stk k-' + k + '" style="--stkd:' + dur + 'ms"><span class="stk-ic">' + STK_IC[k] + '</span><span class="stk-tx"><b>' + esc(head) + '</b>'
      + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span>' + (k === 'ok' && clk ? '<span class="stk-tm">' + esc(clk) + '</span>' : '') + '<i class="stk-bar"></i></div>';
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    if(k === 'ok'){ try{ navigator.vibrate && navigator.vibrate(12); }catch(e){} try{ window.sbDone && window.sbDone(); }catch(e){} }
    clearTimeout(el.__t); el.__t = setTimeout(() => el.classList.remove('on'), dur);
  }
  window.shrToast = shrToast;

  /* ۸۵۵: زبانه‌های پوشه‌ای — نوار زبانهٔ سربرگ بخش‌ها (data-ft) و کارت زیرش (data-ftb)؛ بدون دست زدن به رویدادهای خود زبانه‌ها */
  /* ۸۸۳: تغییرهای DOM که فقط داخل پنجرهٔ اعلان‌ها، گفت‌وگو، نوار کناری یا شمارنده‌های سربرگ است، اسکن‌های سراسری نوار فرمان را وسط انیمیشن باز شدن اجرا نکنند؛
     همان اسکن کمی بعد (پس از انیمیشن) انجام می‌شود، پس نتیجه همان است. پیش‌تر هر بار باز شدن اعلان‌ها دو فریم ۲۰۰ تا ۴۰۰ میلی‌ثانیه‌ای داشت. */
  /* ۸۸۵: ورق زدن کارت‌های فعالیت: هر قدم یک اسکن سراسری کل صفحه (۳۰۰ تا ۵۰۰ میلی‌ثانیه روی گوشی) راه می‌انداخت که در خود کارت‌ها چیزی را عوض نمی‌کرد؛
     تغییرهای فقط داخل نوار کارت‌ها دیگر اسکنی راه نمی‌اندازند */
  window.moSkip = recs => { for(let i = 0; i < recs.length; i++){ const t = recs[i].target, el = t && (t.nodeType === 1 ? t : t.parentElement); if(!el || !el.closest('#deckTrack, #deckPos, #deckDots')) return false; } return true; };
  window.moQuiet = recs => { for(let i = 0; i < recs.length; i++){ const t = recs[i].target, el = t && (t.nodeType === 1 ? t : t.parentElement); if(!el || !el.closest('#notifModal, #chatModal, #tabBar, header.app-head')) return false; } return true; };
  window.moLater = fn => { clearTimeout(fn.__mlT); fn.__mlT = setTimeout(fn, 480); };
  /* پویش‌های سراسری (نوار ⋯، برچسب‌ها، فیلترها) با هر تغییر صفحه: حداکثر هر ۲۵۰ میلی‌ثانیه یک بار و همیشه یک بار پس از آخرین تغییر.
     پیش‌تر هر فریم اجرا می‌شدند؛ فهرست بلند اسناد که هنگام اسکرول ردیف می‌افزود، هر فریم کل صفحه را دوباره می‌گشت */
  window.moThrottle = (fn, ms) => { let last = 0, t = 0, raf = 0; ms = ms || 250;
    const run = () => { t = 0; raf = 0; last = Date.now(); try{ fn(); }catch(e){} };
    return () => { if(t || raf) return; const w = ms - (Date.now() - last); if(w <= 0) raf = requestAnimationFrame(run); else t = setTimeout(() => { t = 0; raf = requestAnimationFrame(run); }, w); }; };
  (function(){
    const SEL = '.block[id$="Head"] > .kind-caps.wrk-caps, #crewTabsBlk > .kind-caps.wrk-caps, #adminView.dvh-on > #admCats';
    const nextBody = blk => { let n = blk && blk.nextElementSibling; while(n && (n.hidden || getComputedStyle(n).display === 'none')) n = n.nextElementSibling; return n; };
    /* نشانهٔ «ادامه دارد»: محو شدن لبه و پیکان کوچک در هر سمتی که زبانهٔ دیگری مانده؛ لمس پیکان نوار را می‌لغزاند */
    const PK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>';
    function arrows(bar){
      if(bar.__mo || !bar.dataset.ft || !bar.parentElement) return;
      bar.__mo = ['l', 'r'].map(d => { const b = document.createElement('button'); b.type = 'button'; b.className = 'ft-mo'; b.dataset.d = d; b.tabIndex = -1;
        b.setAttribute('aria-label', d === 'l' ? 'زبانه‌های بیشتر' : 'زبانه‌های قبلی'); b.innerHTML = PK;
        b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); const w = Math.max(120, bar.clientWidth * .6);
          try{ bar.scrollBy({left: d === 'l' ? -w : w, behavior: 'smooth'}); }catch(x){ bar.scrollLeft += d === 'l' ? -w : w; } });
        bar.parentElement.appendChild(b); return b; });
    }
    const ends = bar => {
      const br = bar.getBoundingClientRect(); let lo = Infinity, hi = -Infinity;
      Array.from(bar.children).forEach(c => { if(c.offsetParent === null) return; const r = c.getBoundingClientRect(); if(r.width){ lo = Math.min(lo, r.left); hi = Math.max(hi, r.right); } });
      const L = lo < br.left - 3, R = hi > br.right + 3;
      if(L) bar.dataset.ftl = '1'; else delete bar.dataset.ftl; if(R) bar.dataset.ftr = '1'; else delete bar.dataset.ftr;
      if(!L) bar.dataset.ftend = '1'; else delete bar.dataset.ftend;
      if(bar.__mo){ const top = bar.offsetTop + bar.offsetHeight / 2; bar.__mo.forEach(b => { b.style.top = top + 'px'; b.classList.toggle('on', b.dataset.d === 'l' ? L : R); }); }
      if((L || R) && !bar.__pk && innerWidth < 760){ bar.__pk = 1; let k = ''; try{ k = 'ftPeek:' + (bar.parentElement && bar.parentElement.id || bar.className); if(sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1'); }catch(e){}
        if(matchMedia('(prefers-reduced-motion: reduce)').matches) return; const dx = L ? -46 : 46;
        setTimeout(() => { try{ bar.scrollBy({left: dx, behavior: 'smooth'}); setTimeout(() => bar.scrollBy({left: -dx, behavior: 'smooth'}), 520); }catch(e){} }, 700); }
    };
    function center(bar, smooth){ const on = bar.querySelector('.on, [aria-selected="true"]'); if(!on || bar.scrollWidth <= bar.clientWidth + 2) { ends(bar); return; }
      const br = bar.getBoundingClientRect(), r = on.getBoundingClientRect(); const dx = (r.left + r.width / 2) - (br.left + br.width / 2);
      try{ bar.scrollBy({left: dx, behavior: smooth ? 'smooth' : 'auto'}); }catch(e){ bar.scrollLeft += dx; } setTimeout(() => ends(bar), smooth ? 380 : 0); }
    /* نشانهٔ کوچک هر زبانه از روی متنش؛ فقط یک span افزوده می‌شود و متن و رویداد زبانه دست نمی‌خورد */
    const IC = [
      [/اضافه/, '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5M9 2h6"/>'],
      [/انتقال|جابه/, '<path d="M4 8h13l-3-3M20 16H7l3 3"/>'],
      [/روزانه/, '<rect x="4" y="4" width="16" height="17" rx="3"/><path d="M8 2v4M16 2v4M8 11h8M8 15h5"/>'],
      [/مدیریت|کارگران|اعضا|افراد/, '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M16 4.5a3 3 0 0 1 0 6M18 14.5c2 .6 3 2.6 3 5.5"/>'],
      [/کارکرد|آمار|گزارش ماه/, '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>'],
      [/موجودی|انبار/, '<path d="M3 8l9-5 9 5-9 5-9-5zM3 8v8l9 5 9-5V8M12 13v8"/>'],
      [/رسید|ورود/, '<path d="M12 3v12m-4-4 4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>'],
      [/حواله|امانت|خروج/, '<path d="M12 21V9m-4 4 4-4 4 4M4 7V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2"/>'],
      [/گردش|سوابق|تاریخچه/, '<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2"/>'],
      [/من$|من\b/, '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/>'],
      [/بازرسی|چک/, '<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 3h6v3H9zM9 13l2 2 4-4"/>'],
      [/انطباق|NCR|ایراد|خطر|حادثه/, '<path d="M12 3 2 20h20L12 3zM12 10v4M12 17v.5"/>'],
      [/تازه|جدید/, '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>'],
      [/درخواست/, '<path d="M4 13h4l2 3h4l2-3h4M5 5h14l1 8v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-6l1-8z"/>'],
      [/گزارش/, '<rect x="4" y="4" width="16" height="17" rx="3"/><path d="M8 2v4M16 2v4M8 11h8M8 15h5"/>'],
      [/خرید|سفارش/, '<path d="M3 4h2l2.4 11h11L21 7H6.2M9 20h.01M18 20h.01"/>'],
      [/ماشین|تعمیر/, '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4 2.5-2.5z"/>'],
      [/مرخصی|حضور/, '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>']
    ];
    function icons(bar){
      Array.from(bar.children).forEach(t => { if(!(t.tagName === 'BUTTON' || t.tagName === 'A') || t.querySelector('svg, .ft-ic')) return;
        const tx = (t.textContent || '').trim(); const hit = IC.find(x => x[0].test(tx)); if(!hit) return;
        const s = document.createElement('span'); s.className = 'ft-ic'; s.setAttribute('aria-hidden', 'true');
        s.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + hit[1] + '</svg>';
        t.insertBefore(s, t.firstChild); });
    }
    function mark(bar){
      /* نوار دسته‌های اسناد خودش سربرگ است (پدرش کل صفحه است) */
      const own = bar.id === 'admCats', blk = own ? bar : bar.parentElement; if(!blk) return;
      bar.dataset.ft = '1'; if(!own){ blk.dataset.fth = '1'; icons(bar); } arrows(bar);
      const gw = document.querySelector(own ? '#adminView > .rvh' : '#wsBar .wmh'), gc = gw && gw.style.getPropertyValue('--gc'); if(gc && blk.style.getPropertyValue('--ftc') !== gc) blk.style.setProperty('--ftc', gc);
      document.querySelectorAll('[data-ftb]').forEach(x => { if(x.__ftOf === blk && x !== nextBody(blk)) delete x.dataset.ftb; });
      const b = nextBody(blk); if(b){ b.dataset.ftb = '1'; b.__ftOf = blk; }
      if(!bar.__ft){ bar.__ft = 1; bar.addEventListener('scroll', () => ends(bar), {passive: true});
        bar.addEventListener('click', e => { const t = e.target.closest('button, a'); if(!t || t.parentElement !== bar) return;
          setTimeout(() => { mark(bar); center(bar, true); const nb = nextBody(blk); if(nb){ nb.classList.remove('ft-in'); void nb.offsetWidth; nb.classList.add('ft-in'); } }, 30); }); }
      center(bar, false);
    }
    /* زبانه‌های بخش درون پنجره‌ها و صفحه‌ها: نوع «بسته» — خط زیر خود نوار، زبانهٔ فعال به سطح زیر می‌چسبد */
    const SEL2 = '#panelTasks > #tkTiles, .cr-tabs, .hr-tabs, .um-tabs, .pf-tabs, .org-tabs, .rla-tabs, .pc2-tabs, .arc-tabs, .lf-tabs, .tms-tabs, .dq-tabs, .rx-tabs, .nr-tabs';
    function mark2(bar){
      const n = Array.from(bar.children).filter(c => (c.tagName === 'BUTTON' || c.tagName === 'A') && !c.hidden).length;
      /* یک زبانهٔ تنها چیزی را عوض نمی‌کند: نوارش پنهان می‌شود */
      if(n < 2){ delete bar.dataset.ft2; if(n === 1){ if(bar.dataset.ft1 !== '1') bar.dataset.ft1 = '1'; } else delete bar.dataset.ft1; return; }
      if(bar.dataset.ft1) delete bar.dataset.ft1;
      if(!bar.dataset.ft2){ bar.dataset.ft2 = '1';
        let bg = '', el = bar.parentElement; while(el && el !== document.body){ const c = getComputedStyle(el).backgroundColor; if(c && c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent'){ bg = c; break; } el = el.parentElement; }
        if(bg) bar.style.setProperty('--ftbg', bg);
        bar.addEventListener('scroll', () => ends(bar), {passive: true});
        bar.addEventListener('click', e => { const t = e.target.closest('button, a'); if(!t || t.parentElement !== bar) return; setTimeout(() => { const b2 = Array.from(document.querySelectorAll(SEL2)).find(x => x.isConnected && x.offsetParent && x.className === bar.className) || bar; center(b2, true); }, 40); }); }
      center(bar, false);
    }
    function scan(){ const ac = document.getElementById('admCats');
      if(ac && ac.dataset.ft && !ac.matches('#adminView.dvh-on > #admCats')){ delete ac.dataset.ft; delete ac.dataset.ftl; delete ac.dataset.ftr; delete ac.dataset.ftend; document.querySelectorAll('[data-ftb]').forEach(x => { if(x.__ftOf === ac) delete x.dataset.ftb; }); }
      document.querySelectorAll(SEL).forEach(bar => { if(bar.offsetParent) mark(bar); }); document.querySelectorAll(SEL2).forEach(bar => { if(bar.offsetParent || (bar.dataset.ft1 && bar.parentElement && bar.parentElement.offsetParent)) mark2(bar); }); }
    let raf = 0; const kick = () => { if(!raf) raf = requestAnimationFrame(() => { raf = 0; try{ scan(); }catch(e){} }); };
    const go = () => { scan(); new MutationObserver(recs => { if(window.moSkip(recs)) return; if(window.moQuiet(recs)) window.moLater(kick); else kick(); }).observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['hidden']}); window.addEventListener('resize', kick); };
    if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
    window.ftScan = scan;
  })();
  /* ۸۵۶: نوار فرمان یکپارچه — کارهای هر بخش در «⋯»؛ هر گزینه همان دکمهٔ اصلی را می‌زند، پس رفتار و دسترسی‌ها دست نمی‌خورد */
  (function(){
    const BARS = [['.wk-top', '.wk-tools'], ['.wh-bar', '.wh-tba'], ['#tkViewBar', '.tk-tba']];
    /* ۸۶۳ — کپسول فیلتر یونیورسال: هر ردیف فیلتر فهرست در هر جای سایت برچسب data-ui="chips" می‌گیرد و فقط یک شکل دارد
       (docs/FILTERS_UNIFY.md). ردیف تازه = یک کلاس در این فهرست، یا مستقیم data-ui="chips" در HTML. */
    const CHIP_ROWS = '.wm2-roles, .hr-qk, .mdr-f, .fxq-seg, .wk-filters, .arc-chips, .aq-ch, .tkc-chips, .hsl-f, .prl-f, .rg-chips, .ibx-tf, .gx-chips, .lv-tabs, .ltr-scs, .hr-chips, .mr-ff, .ulx-chips, .org-fl, .lf-flt, .spf-locs, .gt-vw, .sp-scopes, .cr-sort';
    const CHIP_KIDS = '.dc-f, .hrd-c, .ds-st, .adm-xchip';
    const CHIPS = '[data-ui="chips"]';
    /* نوار شاخص بالای فهرست‌ها (کاشی‌های شمارش) — data-ui="stats" */
    const STATS_ROWS = '.wh-kpis, .mdr-kpi, #taskInner > .tkc, .arh-ks, .wm3-kpi, .hrs-kpi';
    const NUM = /^[\s۰-۹0-9٬,+]+$/, ZERO = /^[\s۰0]+$/;
    /* سوییچ نما (فهرستی/کارتی، روزانه/ساعتی، شبکه/طبقه/زمان، …) — کنترل تکه‌ای یکتا: data-ui="seg" */
    const SEG_ROWS = '.admview-seg, .lv-seg, .gx-seg, .ogc-seg, .bld-modes, .ibm-seg, .cwk-sw, .hdb2-vs, .dk-seg, .dk-seg2, .mr-seg, .hs-seg, .ltr-seg:not(.ltr-seg3), .um-fold, .gt-seg, .rc-per, .ax-sw, .pc-seg';
    function tagChips(){
      document.querySelectorAll(SEG_ROWS).forEach(r => { if(r.dataset.ui !== 'seg' && r.dataset.ui !== 'chips') r.dataset.ui = 'seg'; });
      document.querySelectorAll('[data-ui="seg"] > button').forEach(b => { const ns = Array.from(b.children).filter(c => c.matches('em, i, u, b, small, .n') && NUM.test(c.textContent || '') && (c.textContent || '').trim()); const n = ns[ns.length - 1]; if(n && !n.hasAttribute('data-cn')) n.setAttribute('data-cn', ''); });
      document.querySelectorAll(CHIP_ROWS).forEach(r => { if(r.dataset.ui !== 'chips') r.dataset.ui = 'chips'; });
      document.querySelectorAll(STATS_ROWS).forEach(r => { if(r.dataset.ui !== 'stats') r.dataset.ui = 'stats'; });
      document.querySelectorAll(CHIP_KIDS).forEach(b => { const r = b.parentElement; if(r && r.dataset.ui !== 'chips') r.dataset.ui = 'chips'; });
      /* شمار هر کپسول (آخرین em/i/u/b عددی) نشانهٔ data-cn می‌گیرد تا همه‌جا بعد از نام بنشیند؛ صفرِ غیرفعال کم‌رنگ می‌شود */
      document.querySelectorAll('[data-ui="chips"] > button').forEach(b => {
        const ns = Array.from(b.children).filter(c => c.matches('em, i, u, b, small, .n') && NUM.test(c.textContent || '') && (c.textContent || '').trim());
        const n = ns[ns.length - 1]; if(n && !n.hasAttribute('data-cn')) n.setAttribute('data-cn', '');
        const z = !!n && ZERO.test(n.textContent) && !b.classList.contains('on');
        if(z !== b.classList.contains('is-zero') && (z || b.dataset.cz)){ b.classList.toggle('is-zero', z); if(z) b.dataset.cz = '1'; } });
    }
    const DOTS = '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg>';
    const SV = d => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
    const FB = [[/چاپ|PDF|پی‌دی‌اف/i, '<path d="M7 8V3h10v5M7 17H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M7 14h10v7H7z"/>'], [/دوره|بازه/, '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>']];
    const vis = b => !b.hidden && getComputedStyle(b).display !== 'none';
    function items(g){ return Array.from(g.querySelectorAll('button, a')).filter(vis); }
    function label(b){ const sp = b.querySelector('span'); const t = ((sp ? sp.firstChild && sp.firstChild.nodeType === 3 ? sp.firstChild.textContent : sp.textContent : b.textContent) || '').trim(); return t || b.title || b.getAttribute('aria-label') || ''; }
    let cur = null;
    /* fast: پنجره بی‌حرکت برداشته می‌شود و پس‌زمینهٔ گوشی برمی‌گردد تا پنجرهٔ بعدی همان گروه جای آن را بگیرد */
    function close(fast){ if(!cur) return; const c = cur; cur = null; c.btn.setAttribute('aria-expanded', 'false'); const g = c.btn.closest('.ut'); if(g) utInd(g, null); if(c.pop.__done) try{ c.pop.__done(); }catch(e){}
      document.removeEventListener('keydown', c.key, true); window.removeEventListener('resize', close); window.removeEventListener('scroll', c.scr, true);
      if(fast === true){ c.pop.remove(); return c.bd; }
      c.pop.classList.remove('in'); if(c.bd) c.bd.classList.remove('in');
      setTimeout(() => { c.pop.remove(); if(c.bd) c.bd.remove(); }, 330); }
    /* ۸۶۶ — هر کار «⋯» بر اساس کارش یک نوع دارد (خروجی PDF، اکسل، بارگذاری، چاپ، دانلود، ارائه): نماد، رنگ و برچسب یکتا در کل سایت */
    const IO_IC = {pdf: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
      xls: '<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M4 9h16M4 15h16M10 3v18"/>', up: '<path d="M12 20V9m-4.5 4.5L12 9l4.5 4.5M5 4h14"/>',
      dl: '<path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M5 20h14"/>', print: '<path d="M7 8V3h10v5M7 17H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M7 14h10v7H7z"/>',
      show: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>'};
    function ioKind(t){ t = String(t || ''); const xl = /اکسل|Excel|xlsx|CSV/i.test(t), csv = /CSV/i.test(t);
      if(/PDF|پی‌دی‌اف/i.test(t)) return {k: 'pdf', tag: 'PDF'};
      if(/بارگذاری|آپلود|ورود از|انتخاب فایل|وارد کردن/.test(t) && !/دانلود/.test(t)) return {k: 'up', tag: xl ? 'XLSX' : ''};
      if(xl) return {k: 'xls', tag: csv ? 'CSV' : 'XLSX'};
      if(/چاپ|پرینت/.test(t)) return {k: 'print', tag: ''};
      if(/دانلود|خروجی|دریافت فایل/.test(t)) return {k: 'dl', tag: ''};
      if(/ارائه/.test(t)) return {k: 'show', tag: ''};
      return null; }
    const IO_G = {pdf: 0, xls: 0, print: 0, dl: 0, up: 1}, IO_GT = ['خروجی', 'ورود', 'بیشتر'];
    function open(btn, g){
      const list = (g ? items(g) : []).concat(mxEntries(btn)); if(!list.length) return;
      const rows = list.map(b => { const fake = !!b.__mxFake, tx = fake ? b.t : label(b), sub = fake ? b.sub : (b.title && b.title !== tx ? b.title : ''), K = ioKind(tx + ' ' + (fake ? '' : b.title || ''));
        return {b, fake, tx, sub, K, grp: K && K.k in IO_G ? IO_G[K.k] : 2}; });
      /* ترتیب گروه‌ها ثابت؛ ترتیب درون هر گروه همان ترتیب خود بخش */
      const G = [0, 1, 2].map(n => rows.filter(r => r.grp === n)).filter(x => x.length);
      openPop(btn, 'کارها', pop => { let k = 0; G.forEach((rs, gi) => {
        if(G.length > 1){ const h = document.createElement('div'); h.className = 'cb-h' + (gi ? ' sep' : ''); h.textContent = IO_GT[rs[0].grp]; pop.appendChild(h); }
        rs.forEach(r => { const b = r.b, it = document.createElement('button'); it.type = 'button'; it.className = 'cb-it'; it.setAttribute('role', 'menuitem'); it.style.setProperty('--i', k++); if(!r.fake && b.disabled) it.disabled = true;
          const own = r.fake ? r.b.ic : (b.querySelector('svg') || {}).outerHTML; const fb = FB.find(x => x[0].test(r.tx));
          const ic = r.K ? SV(IO_IC[r.K.k]) : (own || SV(fb ? fb[1] : '<circle cx="12" cy="12" r="3"/>'));
          const badge = r.fake ? '' : (b.querySelector('span b') || {}).textContent;
          if(r.K) it.dataset.k = r.K.k;
          it.innerHTML = '<i>' + ic + '</i><span><b></b>' + (r.sub ? '<small></small>' : '') + '</span>' + (r.K && r.K.tag ? '<em class="cb-tag"></em>' : badge ? '<em></em>' : '');
          it.querySelector('b').textContent = r.tx; if(r.sub) it.querySelector('small').textContent = r.sub; const em = it.querySelector('em'); if(em) em.textContent = r.K && r.K.tag ? r.K.tag : badge;
          it.addEventListener('click', () => { close(); if(r.fake) b.run(); else b.click(); }); pop.appendChild(it); }); }); });
    }
    /* پنجرهٔ مشترک «⋯» و «فیلتر»: دسکتاپ منوی کوچک کنار دکمه، گوشی برگهٔ پایینی؛ fill محتوا را می‌سازد */
    function openPop(btn, title, fill, cls){
      /* بخش دیگری از همان گروه ابزار: همان قاب به شکل تازه می‌لغزد (بسته و باز نمی‌شود) */
      let from = null, bd0 = null;
      if(cur){ const same = cur.btn === btn, ug = btn.closest('.ut'); if(!same && ug && cur.btn.closest('.ut') === ug){ from = cur.pop.getBoundingClientRect(); bd0 = close(true); } else { close(); if(same) return; } }
      const phone = innerWidth < 760;
      const pop = document.createElement('div'); pop.className = 'cb-pop ' + (phone ? 'sh' : 'dd') + (cls ? ' ' + cls : ''); pop.setAttribute('role', 'menu');
      pop.innerHTML = '<h4></h4>'; pop.firstChild.textContent = title;
      fill(pop);
      /* عنوان برگه و سرگروه اول یکی است: یک بار */
      const h1 = pop.children[1]; if(h1 && h1.matches('.uf-h, .cb-h') && h1.textContent.trim() === title) h1.textContent = '';
      /* پنجرهٔ «نما»ی اسناد (جدا از این موتور) هم‌زمان باز نمی‌ماند */
      const avb = document.getElementById('admViewBar'); if(avb && avb.classList.contains('pop')){ avb.classList.remove('pop'); const ab = document.getElementById('admViewBtn'); if(ab){ ab.classList.remove('on'); ab.setAttribute('aria-expanded', 'false'); } }
      let bd = bd0 || null;
      if(phone && !bd){ bd = document.createElement('div'); bd.className = 'cb-bd'; bd.addEventListener('click', () => close()); document.body.appendChild(bd); }
      if(from) pop.classList.add('in', 'mo');
      document.body.appendChild(pop);
      /* دکمه داخل پنجرهٔ بالاتر (مودال): منو بالای همان لایه */
      let zb = 0; for(let x = btn; x && x !== document.body; x = x.parentElement){ const v = parseInt(getComputedStyle(x).zIndex, 10); if(v > zb) zb = v; }
      if(zb >= 2400){ pop.style.zIndex = zb + 2; if(bd) bd.style.zIndex = zb + 1; }
      /* راست‌چین: لبهٔ راست پنجره روی لبهٔ راست دکمه؛ اگر جا نبود، چپ‌چین */
      if(!phone){ const r = btn.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight; let x = r.right - w, y = r.bottom + 6; if(x < 8) x = r.left;
        if(x + w > innerWidth - 8) x = innerWidth - 8 - w; if(x < 8) x = 8; if(y + h > innerHeight - 8) y = Math.max(8, r.top - 6 - h);
        pop.style.left = x + 'px'; pop.style.top = y + 'px'; pop.style.transformOrigin = Math.round(r.left + r.width / 2 - x) + 'px ' + (y >= r.bottom ? '0' : '100%'); }
      if(from){ const to = pop.getBoundingClientRect(), L = pop.style.left, T = pop.style.top;
        if(phone){ pop.style.height = from.height + 'px'; } else Object.assign(pop.style, {left: from.left + 'px', top: from.top + 'px', width: from.width + 'px', height: from.height + 'px'});
        pop.style.overflow = 'hidden'; void pop.offsetWidth; pop.classList.add('mo-go');
        if(phone) pop.style.height = to.height + 'px'; else Object.assign(pop.style, {left: L, top: T, width: to.width + 'px', height: to.height + 'px'});
        setTimeout(() => { pop.classList.remove('mo', 'mo-go'); pop.style.width = ''; pop.style.height = ''; pop.style.overflow = ''; }, 300); }
      const key = e => { if(e.key === 'Escape'){ e.stopPropagation(); close(); btn.focus(); } };
      const scr = e => { if(!phone && !pop.contains(e.target)) close(); };
      document.addEventListener('keydown', key, true); window.addEventListener('resize', close); window.addEventListener('scroll', scr, true);
      setTimeout(() => document.addEventListener('pointerdown', function out(e){ if(!cur || cur.pop !== pop){ document.removeEventListener('pointerdown', out, true); return; } if(!pop.contains(e.target) && !btn.contains(e.target)){ document.removeEventListener('pointerdown', out, true); close(); } }, true), 0);
      cur = {btn, pop, bd, key, scr}; btn.setAttribute('aria-expanded', 'true'); { const ug = btn.closest('.ut'); if(ug) utInd(ug, null); }
      requestAnimationFrame(() => { pop.classList.add('in'); if(bd) bd.classList.add('in'); const f = pop.querySelector('.cb-it:not([disabled])'); if(f && !phone) f.focus({preventScroll: true}); });
    }
    function edges(el){ const br = el.getBoundingClientRect(); let lo = Infinity, hi = -Infinity;
      Array.from(el.children).forEach(c => { const r = c.getBoundingClientRect(); if(r.width){ lo = Math.min(lo, r.left); hi = Math.max(hi, r.right); } });
      if(lo < br.left - 3) el.dataset.ftl = '1'; else delete el.dataset.ftl; if(hi > br.right + 3) el.dataset.ftr = '1'; else delete el.dataset.ftr; }
    /* ۸۶۵ — کارهای جانبی (اکسل، PDF، چاپ، ورود/خروجی، ارائه) در کل سایت داخل «⋯» (docs/SITE_UNIFY.md).
       دکمهٔ اصلی سر جایش می‌ماند ولی پنهان (data-mx)؛ گزینهٔ منو همان دکمه را می‌زند، پس رفتار و دسترسی همان است.
       دکمه‌های سربرگ صفحه به «⋯»ی نوار جست‌وجوی همان صفحه می‌روند؛ بقیه «⋯»ی خود همان نوار را می‌گیرند. */
    const MX_ATTR = '[data-mxsel], [data-xlhub], [data-wup], [data-wdl], [data-admxtg], [data-hslpdf], [data-hsrep], .rvh-b:not(.rvh-pr), [data-rvprint], .ws-bxl, [data-mdrseed]';
    const MX_TX = /^(?:[+↓↑]\s*)?(?:اکسل|Excel|PDF|چاپ|دانلود|بارگذاری از|ورود از|خروجی|ارائه|پرینت)/i;
    const MX_NO = 'form, .cb-pop, .nf, tr, li, [data-id], .modal-foot, .fx-foot, .adm-xbar, .wh-tba, .tk-tba, .wk-tools, .uf-pop, [contenteditable], .sb, .app-head, #tabBar, .rvh-st, .wmh-st';
    const MX_HERO = '.wmh-a, .rvh-a';
    const isMx = b => { if(b.closest(MX_NO) || b.matches('.cb-more, .uf-btn, .uv-btn, .ur-btn, .rvh-pr:not([data-rvprint]), .ws-badd, #admNewBtn, #vbPrint')) return false; if(b.matches(MX_ATTR)) return true;
      const t = (b.textContent || b.title || '').replace(/\s+/g, ' ').trim(); return t.length > 0 && t.length <= 28 && MX_TX.test(t); };
    /* «⋯»ی اصلی هر صفحه: نوار جست‌وجو/فیلتر همان صفحه */
    const pageMore = from => { const pg = from.closest('#adminView, #panelTasks, #panelView, #panelWrite, .page, .modal') || document.body;
      return Array.from(pg.querySelectorAll('.cb-more')).find(m => shown(m) && !m.closest(MX_HERO)) || null; };
    function mxEntries(m){ const L = (m.__mx || []).filter(b => b.isConnected); const out = [];
      L.forEach((b, i) => {
        if(b.matches('[data-admxtg]')){ const x = b.parentElement && b.parentElement.querySelector('.adm-xbar'); if(!x) return;
          const pick = () => { let k = ''; try{ k = admCat || ''; }catch(e){} const ch = x.querySelector('.adm-xchip[data-admxk="' + (k && k !== 'all' ? k : 'all') + '"]') || x.querySelector('.adm-xchip[data-admxk="all"]'); if(ch) ch.click(); };
          [['xls', 'خروجی Excel', 'همین بخش، برای ویرایش و تحلیل'], ['pdf', 'خروجی PDF', 'نسخهٔ چاپی با سربرگ']].forEach(([k, tt, sub], j) => { const h = x.querySelector('[data-admx="' + k + '"]'); if(!h) return;
            out.push({__mxFake: 1, __mxSep: !out.length, t: tt, sub, ic: (h.querySelector('svg') || {}).outerHTML || '', run: () => { pick(); h.click(); }}); });
          const im = x.querySelector('[data-xlhub]'); if(im) out.push({__mxFake: 1, t: 'ورود از اکسل', sub: 'افزودن گروهی از فایل', ic: (im.querySelector('svg') || {}).outerHTML || '', run: () => im.click()});
          return; }
        if(!out.length) b.__mxSep = 1; else b.__mxSep = 0; out.push(b); });
      return out; }
    function moreFor(bar){ let m = bar.__cbm && bar.__cbm.isConnected ? bar.__cbm : bar.querySelector(':scope > .cb-more'); if(m){ bar.__cbm = m; return m; }
      m = document.createElement('button'); m.type = 'button'; m.className = 'cb-more mx-more'; m.setAttribute('aria-haspopup', 'menu'); m.setAttribute('aria-expanded', 'false'); m.setAttribute('aria-label', 'کارهای بیشتر'); m.title = 'کارهای بیشتر'; m.innerHTML = DOTS; bar.__cbm = m; m.__bar = bar;
      m.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); const p = m.__bar, bs = p && BARS.find(([s]) => p.matches(s)); open(m, bs ? p.querySelector(':scope > ' + bs[1]) : null); }); return m; }
    function mxScan(){
      const G = new Map();
      document.querySelectorAll('button, a[role="button"]').forEach(b => { const w = b.closest('.adm-xwrap'), el = w || b, host = el.parentElement; if(!host || !shown(host)) return;
        if(el.dataset.mx !== '1' && !shown(b)) return; if(!isMx(b)) return; if(!G.has(host)) G.set(host, []); G.get(host).push(b); });
      const T = new Map(), add = (m, list) => { if(!T.has(m)) T.set(m, []); T.get(m).push(...list); };
      /* اول نوارهای خود صفحه، بعد سربرگ (که به «⋯»ی نوار صفحه می‌رود) */
      const hero = [], rest = []; G.forEach((list, host) => (host.matches(MX_HERO) ? hero : rest).push([host, list]));
      rest.forEach(([host, list]) => { const m = moreFor(host); if(!m.isConnected){ const first = list[0].closest('.adm-xwrap') || list[0]; const v = host.querySelector(':scope > .uv-btn, :scope > #admViewBtn') || host.querySelector(':scope > .uf-btn'); if(v) v.after(m); else first.before(m); } add(m, list); });
      hero.forEach(([host, list]) => { let m = pageMore(host);
        if(!m){ const pg = host.closest('#adminView, #panelTasks, #panelView, #panelWrite, .page') || document.body; const bar = Array.from(pg.querySelectorAll('.wh-bar, #tkViewBar, .wk-top, .adm-srch .ftb, .rg-tools, .arc-bar')).find(shown);
          if(bar){ m = moreFor(bar); if(!m.isConnected) bar.appendChild(m); } else { m = moreFor(host); if(!m.isConnected) host.prepend(m); } }
        add(m, list); });
      T.forEach((list, m) => { m.__mx = list; list.forEach(b => { const el = b.closest('.adm-xwrap') || b; if(el.dataset.mx !== '1') el.dataset.mx = '1'; }); });
      document.querySelectorAll('.cb-more').forEach(m => { if(m.__mx && !T.has(m)){ m.__mx = null; if(m.classList.contains('mx-more')) m.remove(); } });
    }
    /* ۸۶۴ — دکمهٔ یکتای «فیلتر» (docs/FILTERS_UNIFY.md): هر ردیف کپسول فیلتر فهرست و هر سوییچ نما در کل سایت
       داخل یک دکمه کنار جست‌وجوی همان بخش جمع می‌شود. ردیف اصلی دست نمی‌خورد (فقط پنهان، data-uf)؛ هر گزینهٔ پنجره
       همان دکمهٔ اصلی را می‌زند، پس منطق فیلتر، شمارش و دسترسی هر بخش همان است که بود. فیلتر فعال = نشانهٔ «×» کنار دکمه. */
    const UF_CHIPS = '.wm2-roles, .fxq-seg, .mdr-f, .wk-filters, .arc-chips, .aq-ch, .tkc-chips, .hsl-f, .prl-f, .rg-chips, .ibx-tf, .gx-chips, .ltr-scs, .hr-chips, .mr-ff, .ulx-chips, .org-fl, .lf-flt, .spf-locs, .gt-vw';
    const UF_VIEW = '.admview-seg, .gx-seg, .ogc-seg, .cr-sort, .arc-vw, #wrkHrsCaps';
    /* ترتیب همیشه داخل «نما»: هر <select data-ui="sort"> کنار جست‌وجو گزینه‌هایش را در همان پنجره می‌آورد و خودش پنهان می‌شود */
    const UF_SORT = 'select[data-ui="sort"]';
    const sortEl = x => (x.parentElement && x.parentElement.tagName === 'LABEL' && !x.parentElement.querySelector(UF_Q)) ? x.parentElement : x;
    const UF_NO = 'form, .cb-pop, #admViewBar, .fd-body, .lv-grid, .ib-form, .nf';
    const UF_Q = 'input[type="search"], input.sd-in, #wrkSearch';
    const UF_BOX = '.fdrawer, label, .arc-q, .wk-search, .la-q, .fxq-q, .prl-q, .ax-q';
    const UF_TT = {'cr-sort': 'ترتیب', 'arc-vw': 'نوع نما', 'wrk-caps': 'بازه'};
    const FI = SV('<path d="M4 6h16M7 12h10M10 18h4"/>');
    const VI = SV('<rect x="3.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.8"/>');
    /* ۸۶۵ — خلاصهٔ آمار (کاشی‌های شمارش بالای فهرست): هر کس از «نما» روشن/خاموش می‌کند؛ پیش‌فرض با can('ui.stats') */
    const UV_K = 'siteLogM.uvStats.v1';
    const stKey = s => { const a = s.closest('[id$="Area"], [id]'); let u = ''; try{ u = activeUserName(); }catch(e){} return u + '|' + (a ? a.id : 'x'); };
    const stGet = s => { let m = {}; try{ m = JSON.parse(localStorage.getItem(UV_K) || '{}') || {}; }catch(e){} const k = stKey(s); if(k in m) return !!m[k]; try{ return typeof can !== 'function' || !!can('ui.stats'); }catch(e){ return true; } };
    const stSet = (s, v) => { let m = {}; try{ m = JSON.parse(localStorage.getItem(UV_K) || '{}') || {}; }catch(e){} m[stKey(s)] = v ? 1 : 0; try{ localStorage.setItem(UV_K, JSON.stringify(m)); }catch(e){} };
    const shown = e => !!(e && e.getClientRects().length);
    const isOn = b => b.classList.contains('on') || b.getAttribute('aria-selected') === 'true' || b.getAttribute('aria-pressed') === 'true';
    function optLabel(b){ const c = b.querySelector('[data-cn]'); let t = ''; b.childNodes.forEach(n => { if(n !== c && !(n.matches && n.matches('svg, .aq-d, [aria-hidden="true"]'))) t += n.textContent; }); return t.replace(/\s+/g, ' ').trim(); }
    /* گروه‌های یک ردیف: هر چیزِ غیر دکمه (جداکننده) گروه تازه می‌سازد */
    function groups(r){ const G = []; let g = [];
      Array.from(r.children).forEach(c => { if(c.matches('button, [role="tab"]')){ if(!c.hidden) g.push(c); } else if(g.length){ G.push(g); g = []; } });
      if(g.length) G.push(g); return G.filter(x => x.length > 1); }
    /* پیش‌فرض گروه = «همه…»؛ گروهی که «همه» ندارد کلید روشن/خاموش است و پیش‌فرضش «هیچ‌کدام» */
    const allOf = g => g.find(b => /^همه/.test(optLabel(b)));
    function hostOf(r){ let a = r.parentElement;
      for(let i = 0; i < 5 && a && a !== document.body; i++, a = a.parentElement){
        const q = Array.from(a.querySelectorAll(UF_Q)).find(x => shown(x) && !x.closest(UF_NO.replace(', .fd-body', '')) && !r.contains(x)); if(!q) continue;
        const box = q.closest(UF_BOX) || q; if(!box.parentElement) return null;
        /* بخش‌هایی که پنل «فیلترهای بیشتر» خودشان را دارند (فعالیت‌ها، اسناد): دکمهٔ آن پنل جای خود را به دکمهٔ یکتا می‌دهد */
        const adv = box.classList.contains('fdrawer') ? Array.from(box.parentElement.children).find(x => x !== box && x.classList.contains('fdrawer') && !x.classList.contains('sd2')) : null;
        /* دکمه جای دکمهٔ پنل قدیمی می‌نشیند (همان خانهٔ چیدمان)، نه کنار آن */
        return adv ? {bar: adv, box: null, adv} : {bar: box.parentElement, box, adv: null}; }
      return null; }
    function ufFill(btn){ return pop => {
      const S = btn.__uf, add = (cls, html) => { const d = document.createElement('div'); d.className = cls; if(html) d.textContent = html; pop.appendChild(d); return d; };
      let k = 0; const it = (b, on, extra) => { const o = document.createElement('button'); o.type = 'button'; o.className = 'cb-it uf-o' + (on ? ' on' : '') + (extra || ''); o.setAttribute('role', 'menuitemradio'); o.setAttribute('aria-checked', on ? 'true' : 'false'); o.style.setProperty('--i', k++);
        const c0 = b.querySelector('[data-cn]'), c = c0 && !ZERO.test(c0.textContent) ? c0 : null; o.innerHTML = '<i></i><span><b></b></span>' + (c ? '<em></em>' : ''); o.querySelector('b').textContent = optLabel(b); if(c) o.querySelector('em').textContent = c.textContent.trim();
        if(b.classList.contains('is-zero') || b.classList.contains('z')) o.classList.add('z'); if(b.matches('.hot, .bad, .alert, .late')) o.classList.add('hot');
        o.addEventListener('click', () => { close(); if(!isOn(b) || !allOf(g0(b))) b.click(); }); return o; };
      const g0 = b => (S.rows.map(groups).flat().find(g => g.includes(b)) || [b]);
      S.rows.forEach((r, ri) => groups(r).forEach((g, gi) => { add('uf-h', UF_TT[Array.from(r.classList).find(c => UF_TT[c])] || (ri || gi ? '' : 'فیلتر')).classList.toggle('sep', !!(ri || gi));
        const on = g.find(isOn) || allOf(g); g.forEach(b => pop.appendChild(it(b, b === on))); }));
      const act = S.act.length;
      if(S.adv || act){ add('cb-sep');
        if(S.adv){ const t = S.adv.querySelector('.fd-toggle'); const n = ((t && t.querySelector('.fd-n')) || {}).textContent || ''; const o = document.createElement('button'); o.type = 'button'; o.className = 'cb-it uf-more'; o.innerHTML = '<i>' + SV('<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>') + '</i><span><b>فیلترهای بیشتر</b></span>' + (n.trim() ? '<em></em>' : '');
          if(n.trim()) o.querySelector('em').textContent = n.trim(); o.addEventListener('click', () => { close(); if(t){ t.__ufok = 1; t.click(); t.__ufok = 0; } }); pop.appendChild(o); }
        if(act){ const o = document.createElement('button'); o.type = 'button'; o.className = 'cb-it uf-clr'; o.innerHTML = '<i>' + SV('<path d="M6 6l12 12M18 6L6 18"/>') + '</i><span><b>برداشتن فیلترها</b></span>'; o.addEventListener('click', () => { close(); btn.__uf.act.forEach(([, d]) => d.click()); }); pop.appendChild(o); } }
    }; }
    function uvFill(btn){ return pop => {
      const S = btn.__uf, add = (cls, html) => { const d = document.createElement('div'); d.className = cls; if(html) d.textContent = html; pop.appendChild(d); return d; };
      S.views.forEach((r, i) => { add('uf-h' + (i ? ' sep' : ''), UF_TT[Array.from(r.classList).find(c => UF_TT[c])] || 'نما'); const sg = add('uf-seg');
        groups(r).flat().forEach(b => { const o = document.createElement('button'); o.type = 'button'; o.className = isOn(b) ? 'on' : ''; o.innerHTML = b.innerHTML; o.querySelectorAll('[data-cn]').forEach(x => x.remove());
          /* دکمهٔ فقط‌نماد (فهرست/کاشی) در پنجره نامش را هم دارد */
          if(!o.textContent.trim() && b.title){ const t = document.createElement('span'); t.textContent = b.title; o.appendChild(t); }
          o.addEventListener('click', () => { close(); if(!isOn(b)) b.click(); }); sg.appendChild(o); }); });
      (S.sorts || []).forEach((sel, i) => { add('uf-h' + (i || S.views.length ? ' sep' : ''), 'ترتیب'); let k = 0;
        Array.from(sel.options).filter(op => !op.disabled && !op.hidden).forEach(op => { const on = op.selected; const o = document.createElement('button'); o.type = 'button'; o.className = 'cb-it uf-o' + (on ? ' on' : ''); o.setAttribute('role', 'menuitemradio'); o.setAttribute('aria-checked', on ? 'true' : 'false'); o.style.setProperty('--i', k++);
          o.innerHTML = '<i></i><span><b></b></span>'; o.querySelector('b').textContent = op.textContent.trim();
          o.addEventListener('click', () => { close(); if(sel.value === op.value) return; sel.value = op.value; sel.dispatchEvent(new Event('change', {bubbles: true})); }); pop.appendChild(o); }); });
      if(S.stats){ const s = S.stats; add('uf-h' + (S.views.length || (S.sorts || []).length ? ' sep' : ''), 'نمایش');
        const o = document.createElement('button'); o.type = 'button'; o.className = 'cb-it uv-sw' + (stGet(s) ? ' on' : ''); o.setAttribute('role', 'menuitemcheckbox'); o.setAttribute('aria-checked', stGet(s) ? 'true' : 'false');
        o.innerHTML = '<span><b>خلاصهٔ آمار</b><small>شمارش‌های بالای فهرست · برای شما ذخیره می‌شود</small></span><i aria-hidden="true"></i>';
        o.addEventListener('click', () => { const v = !stGet(s); stSet(s, v); o.classList.toggle('on', v); o.setAttribute('aria-checked', v ? 'true' : 'false'); ufScan(); if(v){ s.classList.remove('uv-in'); void s.offsetWidth; s.classList.add('uv-in'); setTimeout(() => s.classList.remove('uv-in'), 500); } });
        pop.appendChild(o); }
    }; }
    function ufBtn(){ const b = document.createElement('button'); b.type = 'button'; b.className = 'uf-btn'; b.setAttribute('aria-haspopup', 'menu'); b.setAttribute('aria-expanded', 'false'); b.title = 'فیلتر'; b.setAttribute('aria-label', 'فیلتر'); b.innerHTML = FI + '<b hidden></b>';
      b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); openPop(b, 'فیلتر', ufFill(b), 'uf-pop'); }); return b; }
    function uvBtn(){ const b = document.createElement('button'); b.type = 'button'; b.className = 'uv-btn'; b.setAttribute('aria-haspopup', 'menu'); b.setAttribute('aria-expanded', 'false'); b.title = 'نما'; b.setAttribute('aria-label', 'نما'); b.innerHTML = VI;
      b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); openPop(b, 'نما', uvFill(b), 'uf-pop uv-pop'); }); return b; }
    /* ۸۶۵ — بازهٔ زمانی یونیورسال (data-ui="range"): ردیف دوره‌ها و ردیف‌های زیرش (هفته‌ها، ماه‌ها) یک دکمه می‌شوند که
       دوره و جزئیاتش را می‌گوید و در همان پنجرهٔ مشترک باز می‌شود؛ هر گزینه همان دکمهٔ اصلی را می‌زند (رفتار و دسترسی دست نمی‌خورد).
       بازهٔ تازه = یک ردیف در RANGES: [ردیف دوره‌ها، ردیف‌های زیر، عنوان] */
    const RANGES = [['#rangeCaps', '#weekCaps, #monthCaps', 'بازهٔ گزارش']];
    const RI = SV('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>');
    const RCH = SV('<path d="M6 9l6 6 6-6"/>');
    const rgName = b => (b.title || optLabel(b) || '').trim();
    function rgInfo(R){ const [ms, ss] = R.__rg, on = R.querySelector(':scope > [data-range].on') || R.querySelector(':scope > [data-range]');
      const sub = Array.from(document.querySelectorAll(ss)).find(x => x.isConnected); const so = sub && sub.querySelector('.on');
      let det = so ? so.textContent.trim() : '';
      if(on && on.dataset.range === 'custom'){ const f = document.getElementById('rngFrom'), t = document.getElementById('rngTo'); if(f && t && f.value && t.value) det = f.value + ' تا ' + t.value; }
      return {on, sub, det}; }
    function rgFill(btn){ return pop => {
      const R = btn.__R, add = (cls, tx) => { const d = document.createElement('div'); d.className = cls; if(tx) d.textContent = tx; pop.appendChild(d); return d; };
      const draw = () => { Array.from(pop.children).slice(1).forEach(x => x.remove()); const I = rgInfo(R);
        add('uf-h', 'دوره'); const sg = add('uf-seg rg-seg');
        Array.from(R.querySelectorAll(':scope > [data-range]')).filter(b => !b.hidden).forEach(b => { const o = document.createElement('button'); o.type = 'button'; o.className = b === I.on ? 'on' : '';
          o.textContent = b.dataset.range === 'custom' ? 'دلخواه' : optLabel(b); o.title = rgName(b);
          o.addEventListener('click', () => { if(b !== I.on) b.click(); if(b.dataset.range === 'custom'){ close(); setTimeout(() => { const f = document.getElementById('rngFrom'); if(f) f.focus(); }, 60); return; }
            /* دوره‌ای که انتخاب‌های ریزتر دارد (هفته‌ها، ماه‌ها) همین‌جا می‌ماند تا آن را هم بگیرد */
            setTimeout(() => { if(cur && cur.pop === pop){ const J = rgInfo(R); if(J.sub) draw(); else close(); } btnSync(btn); }, 60); });
          sg.appendChild(o); });
        if(I.sub){ add('uf-h sep', I.on ? rgName(I.on) : ''); let k = 0;
          Array.from(I.sub.querySelectorAll('button')).forEach(b => { const on = b.classList.contains('on'); const o = document.createElement('button'); o.type = 'button'; o.className = 'cb-it uf-o' + (on ? ' on' : ''); o.setAttribute('role', 'menuitemradio'); o.setAttribute('aria-checked', on ? 'true' : 'false'); o.style.setProperty('--i', k++);
            o.innerHTML = '<i></i><span><b></b></span>'; o.querySelector('b').textContent = b.textContent.trim(); o.addEventListener('click', () => { close(); if(!on) b.click(); }); pop.appendChild(o); }); } };
      draw(); }; }
    function btnSync(b){ const I = rgInfo(b.__R); const n = I.on ? rgName(I.on) : 'بازه', d = I.det && I.det !== n ? I.det : '';
      const sig = n + '|' + d; if(b.__sig === sig) return; b.__sig = sig;
      b.querySelector('b').textContent = n; const sm = b.querySelector('small'); sm.textContent = d; sm.hidden = !d; b.setAttribute('aria-label', 'بازه: ' + n + (d ? '، ' + d : '')); }
    function rgScan(){
      RANGES.forEach(([ms, ss, tt]) => document.querySelectorAll(ms).forEach(R => {
        R.__rg = [ms, ss]; let b = R.previousElementSibling; if(b && !b.classList.contains('ur-btn')) b = null;
        /* ردیف دوره را کد خود بخش نشان/پنهان می‌کند؛ دکمه همان را دنبال می‌کند */
        const live = R.style.display !== 'none' && !R.hidden && !!R.parentElement && shown(R.parentElement);
        document.querySelectorAll(ss).forEach(x => { if(x.dataset.urg !== '1') x.dataset.urg = '1'; });
        if(!live){ if(b) b.hidden = true; return; }
        if(R.dataset.urg !== '1') R.dataset.urg = '1';
        if(!b){ b = document.createElement('button'); b.type = 'button'; b.className = 'ur-btn'; b.dataset.ui = 'range'; b.setAttribute('aria-haspopup', 'menu'); b.setAttribute('aria-expanded', 'false'); b.title = tt;
          b.innerHTML = RI + '<span><b></b><small hidden></small></span>' + RCH; b.__R = R; b.__tt = tt;
          b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); openPop(b, b.__tt, rgFill(b), 'uf-pop rg-pop'); }); R.before(b); }
        b.__R = R; if(b.hidden) b.hidden = false; btnSync(b); }));
      document.querySelectorAll('.ur-btn').forEach(b => { if(!b.__R || !b.__R.isConnected || b.nextElementSibling !== b.__R) b.remove(); });
    }
    function ufScan(){
      const H = new Map();
      document.querySelectorAll(UF_CHIPS + ',' + UF_VIEW + ',' + UF_SORT).forEach(r => {
        const view = r.matches(UF_VIEW), sort = r.matches(UF_SORT), pe = (sort ? sortEl(r) : r).parentElement;
        if(!pe || !shown(pe) || r.closest(UF_NO)) return;
        const h = hostOf(sort ? sortEl(r) : r);
        if(!h){ if(sort){ const w = sortEl(r); if(w.dataset.uf) delete w.dataset.uf; return; } if(view){ if(r.dataset.uf) delete r.dataset.uf; return; }
          /* بخشی که جست‌وجو ندارد: دکمه جای خود ردیف می‌نشیند */
          let bar = r.previousElementSibling; while(bar && bar.matches('[data-uf]')) bar = bar.previousElementSibling; if(!bar || !bar.classList.contains('uf-bar')){ bar = document.createElement('div'); bar.className = 'uf-bar'; r.before(bar); }
          H.set(bar, H.get(bar) || {bar, box: null, adv: null, rows: [], views: [], sorts: []}); H.get(bar).rows.push(r); return; }
        const k = h.bar; if(!H.has(k)) H.set(k, Object.assign(h, {rows: [], views: [], sorts: []})); (sort ? H.get(k).sorts : view ? H.get(k).views : H.get(k).rows).push(r); });
      H.forEach(S => {
        /* خلاصهٔ آمار همان بخش: نزدیک‌ترین [data-ui="stats"] هم‌سطح نوار جست‌وجو */
        S.stats = null; for(let a = S.bar, i = 0; a && i < 4 && !S.stats; a = a.parentElement, i++) S.stats = a.querySelector(':scope > [data-ui="stats"], :scope > :not([data-ui]) > [data-ui="stats"]');
        if(!S.rows.length && !S.views.length && !S.sorts.length && !S.stats) return;
        S.rows.concat(S.views, S.sorts.map(sortEl)).forEach(r => { if(r.dataset.uf !== '1') r.dataset.uf = '1'; });
        /* ترتیب یکتا: جست‌وجو ← فیلتر ← نما ← نشانه‌های فیلتر فعال */
        let at = S.box;
        /* دکمه‌ها با ارجاع پیدا می‌شوند، نه با جایشان: گروه ابزار (.ut) آن‌ها را جابه‌جا می‌کند */
        const inUt = x => !!(x.parentElement && x.parentElement.classList.contains('ut'));
        let b = S.bar.__ufb && S.bar.__ufb.isConnected ? S.bar.__ufb : S.bar.querySelector(':scope > .uf-btn');
        if(S.rows.length){ if(!b) b = ufBtn(); b.__bar = S.bar; S.bar.__ufb = b; if(!inUt(b) && (at ? at.nextElementSibling !== b : S.bar.firstElementChild !== b)){ if(at) at.after(b); else S.bar.prepend(b); } at = b; }
        else if(b){ if(b.__tk) b.__tk.remove(); b.remove(); b = null; S.bar.__ufb = null; }
        let v = S.bar.__uvb && S.bar.__uvb.isConnected ? S.bar.__uvb : S.bar.querySelector(':scope > .uv-btn');
        if(S.views.length || S.sorts.length || S.stats){ if(!v) v = uvBtn(); v.__bar = S.bar; S.bar.__uvb = v; if(!inUt(v) && (at ? at.nextElementSibling !== v : S.bar.firstElementChild !== v)){ if(at) at.after(v); else S.bar.prepend(v); } v.__uf = S; at = v; }
        else if(v){ v.remove(); v = null; S.bar.__uvb = null; }
        /* نشانه‌های فیلتر فعال بعد از خود گروه می‌نشینند */
        if(at && inUt(at)) at = at.parentElement;
        if(S.stats){ const s = S.stats, on = stGet(s); if(s.hidden === on) s.hidden = !on;
          /* خاموش: فقط وقتی چیزی دیرکرد/هشدار دارد یک خط کوتاه همان هشدار (لمس = همان کاشی) */
          const bad = on ? [] : Array.from(s.children).filter(k => k.matches('.bad, .warn'));
          let al = s.previousElementSibling; if(al && !al.classList.contains('uv-al')) al = null;
          const sig = bad.map(k => k.textContent).join('|');
          if(!bad.length){ if(al) al.remove(); }
          else if(!al || al.__sig !== sig){ if(!al){ al = document.createElement('div'); al.className = 'uv-al'; s.before(al); } al.__sig = sig; al.innerHTML = '';
            bad.forEach(k => { const x = document.createElement('button'); x.type = 'button'; x.className = 'uv-ali' + (k.classList.contains('bad') ? ' bad' : '');
              const n = (k.querySelector('b') || {}).textContent || '', u = (k.querySelector('u') || {}).textContent || '', sm = (k.querySelector('small') || {}).textContent || '';
              x.innerHTML = '<i aria-hidden="true">!</i><span><b></b> <u></u>' + (sm && sm !== '—' ? '<small></small>' : '') + '</span>'; x.querySelector('b').textContent = n.trim(); x.querySelector('u').textContent = u.trim(); if(x.querySelector('small')) x.querySelector('small').textContent = sm.trim();
              x.addEventListener('click', () => k.click()); al.appendChild(x); }); } }
        if(!b) return;
        if(S.adv){ const t = S.adv.querySelector(':scope > .fd-toggle'); if(t && !t.__ufh){ t.__ufh = 1; t.classList.add('uf-hid'); } }
        S.act = []; S.rows.forEach(r => groups(r).forEach(g => { const d = allOf(g); g.filter(isOn).forEach(on => { if(on !== d) S.act.push([on, d || on]); }); }));
        b.__uf = S;
        /* پنل پیشرفته‌ای که خودش فیلتر فعال را نشان می‌دهد (برچسب‌های fd-chips): همان فیلتر دوباره شمرده و نشان داده نمی‌شود */
        const fdc = ((S.adv && S.adv.querySelector(':scope > .fd-chips')) || {}).textContent || ''; S.tok = S.act.filter(([o]) => !fdc.includes(optLabel(o)));
        const an = ((S.adv && S.adv.querySelector('.fd-n')) || {}).textContent || ''; const n = S.tok.length + (parseInt(String(an).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)), 10) || 0);
        const bb = b.querySelector('b'); const nt = n ? (typeof toFa === 'function' ? toFa(n) : String(n)) : ''; if(bb.textContent !== nt){ bb.textContent = nt; bb.hidden = !n; if(n){ bb.classList.remove('pop'); void bb.offsetWidth; bb.classList.add('pop'); } }
        b.classList.toggle('on', !!n);
        /* نشانهٔ فیلتر فعال: «باز ۱۴۸ ×» — یک لمس برای برداشتن */
        let tk = b.__tk; if(!tk || !tk.isConnected){ tk = document.createElement('div'); tk.className = 'uf-tk'; tk.__btn = b; b.__tk = tk; } if(at.nextElementSibling !== tk) at.after(tk);
        const sig = S.tok.map(([o]) => optLabel(o) + '|' + ((o.querySelector('[data-cn]') || {}).textContent || '')).join('/');
        if(tk.__sig !== sig){ tk.__sig = sig; tk.innerHTML = ''; tk.hidden = !S.tok.length;
          S.tok.forEach(([o, d]) => { const x = document.createElement('button'); x.type = 'button'; x.className = 'uf-chip'; x.title = 'برداشتن این فیلتر'; const c = o.querySelector('[data-cn]');
            const cz = c && !ZERO.test(c.textContent) ? c : null; /* شمار صفر در نشانه نمی‌آید */
            x.innerHTML = '<span></span>' + (cz ? '<em></em>' : '') + SV('<path d="M7 7l10 10M17 7L7 17"/>'); x.firstChild.textContent = optLabel(o); if(cz) x.querySelector('em').textContent = cz.textContent.trim();
            x.addEventListener('click', e => { e.preventDefault(); d.click(); }); tk.appendChild(x); }); } });
      /* دکمه، نشانه و نوار یتیم (بخش عوض شد یا ردیفش رفت) */
      const live = new Set(Array.from(H.keys()));
      document.querySelectorAll('.uf-btn, .uv-btn').forEach(x => { if(!live.has(x.__bar || x.parentElement)){ if(x.__tk) x.__tk.remove(); x.remove(); } });
      document.querySelectorAll('.uf-tk').forEach(x => { if(!x.__btn || !x.__btn.isConnected) x.remove(); });
      document.querySelectorAll('.uv-al').forEach(x => { const s = x.nextElementSibling; if(!s || s.dataset.ui !== 'stats' || !s.hidden) x.remove(); });
      document.querySelectorAll('.uf-bar').forEach(x => { if(!live.has(x)) x.remove(); });
      /* کشوی فیلتر قدیمی که ردیف کپسولی ندارد: همان دکمهٔ فقط‌نماد فیلتر (نماد یکسان، نام فقط برای صفحه‌خوان) */
      document.querySelectorAll('.fdrawer:not(.sdrawer) > .fd-toggle:not(.uf-hid) > .fd-ic').forEach(ic => { if(!ic.__fi){ ic.__fi = 1; ic.innerHTML = FI; } });
      document.querySelectorAll('.fd-toggle.uf-hid').forEach(t => { const d = t.parentElement; if(!d || !(d.__ufb && d.__ufb.isConnected)){ t.classList.remove('uf-hid'); t.__ufh = 0; } });
    }
    /* ۸۶۶ — گروه ابزار یکتا (docs/TOOLBAR_UNIFY.md): فیلتر، نما و ⋯ هر نوار یک گروه پیوسته‌اند؛ قرص پس‌زمینه زیر موس و روی بخشِ باز می‌لغزد.
       هر دکمه در گروهِ همان ردیف می‌رود (یا گروه تازه‌ای در جای خودش)؛ رفتار دکمه‌ها دست نمی‌خورد. «⋯»ی سربرگ رنگی بیرون می‌ماند. */
    const UT_SEL = '.uf-btn, .uv-btn, #admViewBtn, .cb-more';
    const utRank = b => b.matches('.uf-btn') ? 0 : b.matches('.uv-btn, #admViewBtn') ? 1 : 2;
    function utInd(g, b){ const k = g.querySelector(':scope > .ut-ind'); if(!k) return; const t = b || g.querySelector(':scope > button[aria-expanded="true"]');
      g.classList.toggle('ut-op', !!g.querySelector(':scope > button[aria-expanded="true"]'));
      if(!t || !shown(t)){ g.classList.remove('ut-hv'); return; }
      const fresh = !g.classList.contains('ut-hv'); if(fresh) k.style.transition = 'none';
      k.style.width = t.offsetWidth + 'px'; k.style.transform = 'translateX(' + t.offsetLeft + 'px)';
      if(fresh){ void k.offsetWidth; k.style.transition = ''; } g.classList.add('ut-hv'); }
    function utMk(){ const g = document.createElement('div'); g.className = 'ut'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'ابزار فهرست'); g.innerHTML = '<i class="ut-ind" aria-hidden="true"></i>';
      g.addEventListener('pointerover', e => { if(e.pointerType === 'touch') return; const b = e.target.closest && e.target.closest('.ut > button'); if(b && b.parentElement === g) utInd(g, b); });
      g.addEventListener('pointerleave', () => utInd(g, null)); return g; }
    function utScan(){
      /* همهٔ جاها پیش از هر جابه‌جایی اندازه گرفته می‌شوند (جابه‌جایی چیدمان را عوض می‌کند) */
      const GR = new Map(); document.querySelectorAll('.ut').forEach(g => GR.set(g, shown(g) ? g.getBoundingClientRect() : null));
      const L = Array.from(document.querySelectorAll(UT_SEL)).filter(b => { const p = b.parentElement; return p && !p.classList.contains('ut') && !b.closest(MX_HERO) && !b.closest('.cb-pop') && shown(b); }).map(b => [b, b.getBoundingClientRect()]);
      L.forEach(([b, r]) => { const p = b.parentElement; if(!p || p.classList.contains('ut')) return;
        const rk = utRank(b); let g = null;
        /* گروهِ همان ردیف (نزدیک، بی‌دکمهٔ هم‌نوع)؛ «⋯» گروهِ بالاتر نزدیک خود را هم می‌پذیرد (ردیف دوم همان نوار) */
        for(let a = p, i = 0; a && a !== document.body && i < 3 && !g; a = a.parentElement, i++)
          g = Array.from(a.querySelectorAll('.ut')).find(x => { const q = GR.get(x); if(!q || x.closest(MX_HERO) || Array.from(x.children).some(c => c.tagName === 'BUTTON' && utRank(c) === rk)) return false;
            if(x === b.previousElementSibling || x === b.nextElementSibling) return true;
            const dy = Math.abs(q.top - r.top), dx = Math.max(q.left - r.right, r.left - q.right, 0);
            return (dy < 14 && dx < 200) || (rk === 2 && q.top < r.top && r.top - q.top < 72 && (dx < 260 || i === 1)); }) || null;
        if(!g){ g = utMk(); b.before(g); GR.set(g, r); }
        const nx = Array.from(g.children).find(c => c.tagName === 'BUTTON' && utRank(c) > rk); if(nx) nx.before(b); else g.appendChild(b); });
      document.querySelectorAll('.ut').forEach(g => { if(!g.querySelector(':scope > button')) g.remove(); });
    }
    /* ۸۶۶ — دکمه‌های دانلود/بارگذاری/چاپ بیرون از ⋯ (فرم‌ها، ردیف‌ها، پنجره‌ها): برچسب data-io تا همه‌جا یک شکل باشند؛ متن و رویداد دست نمی‌خورد */
    const IO_RX = /^(?:[+↓↑]\s*)?(دانلود|بارگذاری|آپلود|انتخاب فایل|از فایل‌های قبلی|خروجی\s*(?:PDF|Excel|اکسل|CSV)|چاپ|ورود از)/i;
    const IO_NO = '.cb-pop, [data-ui], [role="tab"], [role="tablist"], .ltr-seg, #tabBar, .sb, .bnav, [data-sb], .ut, .ur-btn, .rvh-a, .wmh-a, .fd-toggle, .up-box > .up-drop';
    /* پیش‌فیلتر ارزان: innerText چیدمان را اندازه می‌گیرد؛ دکمه‌ای که هیچ‌کدام از واژه‌های IO_RX را ندارد و برچسب هم ندارد، به آن نمی‌رسد */
    const IO_PRE = /دانلود|بارگذاری|آپلود|فایل|خروجی|چاپ|ورود/;
    function ioScan(){
      document.querySelectorAll('button, a.btn, a[download], label.mini').forEach(b => { if(b.dataset.io === '0') return;
        if(!b.dataset.io && !b.hasAttribute('download') && !IO_PRE.test(b.textContent) && !IO_PRE.test(b.title) && !IO_PRE.test(b.getAttribute('aria-label') || '')) return;
        /* کاری که به ⋯ رفته (data-mx) پنهان می‌ماند و برچسب نمی‌گیرد */
        if(b.closest(IO_NO) || b.type === 'submit' || b.closest('[data-mx="1"]')){ if(b.dataset.io){ delete b.dataset.io; delete b.dataset.iol; } return; }
        const t = (b.innerText || b.textContent || '').replace(/\s+/g, ' ').trim(), tt = (b.title || b.getAttribute('aria-label') || '').trim();
        const hit = (t && t.length <= 30 && IO_RX.test(t)) || (!t && (IO_RX.test(tt) || b.hasAttribute('download')));
        if(!hit){ if(b.dataset.io) delete b.dataset.io; return; }
        const K = ioKind(t + ' ' + tt) || {k: 'dl'}; if(b.dataset.io !== K.k) b.dataset.io = K.k; const l = t ? '1' : ''; if((b.dataset.iol || '') !== l){ if(l) b.dataset.iol = l; else delete b.dataset.iol; } });
    }
    /* ۸۶۷ — جست‌وجوی یکتا (docs/TOOLBAR_UNIFY.md): قاب هر کادر جست‌وجوی فهرست data-ui="search" می‌گیرد و همه‌جا یک شکل است
       (۴۴px، قاب نازک، نماد ثابت)؛ کادر تازه = یک کلاس در SQ. ورودی و رویدادش دست نمی‌خورد. */
    const SQ = ':is(.arc-q, .wk-search, .wm2-q, .la-q, .fxq-q, .prl-q, .ax-q, .sd-row, .ac-q, .ws-q, .rv-q) > input', SQ_HERO = '.ws-q, .rv-q';
    /* ۸۶۸ — رفتار یکتای جست‌وجو: data-us-v وقتی متن دارد (نماد و قاب رنگی، دکمهٔ پاک کردن)، «/» روی دسکتاپ جست‌وجوی صفحه را باز می‌کند،
       Esc متن را پاک می‌کند. دکمهٔ پاک کردن خود بخش (sd-clear) اگر هست همان می‌ماند و فقط شکل یکتا می‌گیرد. */
    const usV = f => { const i = f.querySelector(':scope > input'); const v = !!(i && i.value); if(v !== f.hasAttribute('data-us-v')){ if(v) f.setAttribute('data-us-v', ''); else f.removeAttribute('data-us-v'); } };
    function sScan(){ document.querySelectorAll(SQ).forEach(i => { const f = i.parentElement; if(f.closest('form, .nf, .cb-pop') || (i.type && !/^(search|text)$/.test(i.type))) return; if(f.dataset.ui !== 'search') f.dataset.ui = 'search'; if(f.matches(SQ_HERO) && f.dataset.us !== 'hero') f.dataset.us = 'hero';
      const own = f.querySelector(':scope > .sd-clear'); if(own){ own.classList.add('us-x'); }
      else if(!f.querySelector(':scope > .us-x')){ const x = document.createElement('button'); x.type = 'button'; x.className = 'us-x us-own'; x.setAttribute('aria-label', 'پاک کردن جست‌وجو'); x.tabIndex = -1;
        x.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>'; f.appendChild(x); }
      usV(f); }); }
    const usClear = i => { i.value = ''; i.dispatchEvent(new Event('input', {bubbles: true})); i.dispatchEvent(new Event('change', {bubbles: true})); usV(i.parentElement); };
    document.addEventListener('input', e => { const f = e.target && e.target.parentElement; if(f && f.dataset && f.dataset.ui === 'search') usV(f); }, true);
    document.addEventListener('click', e => { const x = e.target.closest && e.target.closest('[data-ui="search"] > .us-own'); if(!x) return; e.preventDefault(); const i = x.parentElement.querySelector(':scope > input'); if(i){ usClear(i); i.focus(); } });
    document.addEventListener('keydown', e => { const t = e.target;
      if(t && t.matches && t.matches('[data-ui="search"] > input') && e.key === 'Escape' && t.value){ e.preventDefault(); e.stopPropagation(); usClear(t); return; }
      if((e.key !== '/' && e.code !== 'Slash') || e.ctrlKey || e.metaKey || e.altKey || innerWidth < 701) return;
      if(t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if([...document.querySelectorAll('.modal-bg:not([hidden])')].some(m => m.getClientRects().length)) return;
      const i = [...document.querySelectorAll('[data-ui="search"] > input')].find(x => x.getClientRects().length && !x.closest('[hidden], .modal-bg'));
      if(i){ e.preventDefault(); i.focus(); try{ i.select(); }catch(_){} } }, true);
    /* دکمهٔ پنل قدیمی فقط از راه «فیلترهای بیشتر» باز می‌شود */
    document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('.fd-toggle.uf-hid'); if(t && !t.__ufok && e.isTrusted){ e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    function scan(){
      BARS.forEach(([bs, gs]) => document.querySelectorAll(bs).forEach(bar => { const g = bar.querySelector(':scope > ' + gs);
        let m = bar.__cbm && bar.__cbm.isConnected ? bar.__cbm : bar.querySelector(':scope > .cb-more');
        const n = g ? Array.from(g.querySelectorAll('button, a')).filter(b => !b.hidden && !(document.documentElement.classList.contains('no-xl') && b.matches('[data-wup], [data-wdl]'))).length : 0;
        if(!n){ if(m && !(m.__mx && m.__mx.length)) m.remove(); return; }
        if(!m){ m = document.createElement('button'); m.type = 'button'; m.className = 'cb-more'; m.setAttribute('aria-haspopup', 'menu'); m.setAttribute('aria-expanded', 'false'); m.setAttribute('aria-label', 'کارهای بیشتر'); m.title = 'کارهای بیشتر'; m.innerHTML = DOTS;
          m.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); const gg = bar.querySelector(':scope > ' + gs); open(m, gg || null); }); bar.appendChild(m); }
        else if(m.parentElement === bar && m.nextElementSibling) bar.appendChild(m);
        bar.__cbm = m; m.__bar = bar; }));
      tagChips(); sScan(); ufScan(); rgScan(); mxScan(); utScan(); ioScan();
      document.querySelectorAll(CHIPS).forEach(el => { if(el.offsetParent){ edges(el); if(!el.__cbs){ el.__cbs = 1; el.addEventListener('scroll', () => edges(el), {passive: true}); } } });
    }
    const kick = window.moThrottle(scan, 250);
    const go = () => { scan(); new MutationObserver(recs => { if(window.moSkip(recs)) return; if(window.moQuiet(recs)) window.moLater(kick); else kick(); }).observe(document.body, {childList: true, subtree: true}); window.addEventListener('resize', kick); };
    if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
    window.cbScan = scan; window.cbClose = close;
  })();
  /* ۸۵۳: موتور دکمهٔ ثبت یکدست — بدون دست زدن به متن یا رویداد دکمه‌ها؛ فقط برچسب data-sb/data-sbf/data-sbx */
  (function(){
    const SEL = '#submitBtn, [data-amdsave], .wk-save, .af-foot .go, .prf-foot .send, .rf-go, .wh-foot .send, .lv-send, .rf-foot .go, .mx-foot .pri, .modal-foot .go, .org-new, .ch-save, .pe-save, .nd2-send, .rx-save, .ib-go, .ib-sv, .dk-send';
    /* ۸۸۵: «ثبت» هر ردیف جدول اصلاح نام/محل (.lf-sv) دکمهٔ اصلی فرم نیست؛ موتور به آن پهنای ۲۶۰ و جای اول ردیف می‌داد و از جدول بیرون می‌زد */
    const TX = /^\s*(ثبت|ذخیره|ارسال|ابلاغ|فرستادن|اعمال|ساخت|درخواست|تأیید و|بررسی و)/;
    const NO = /^\s*ثبت (تازه|جدید)\s*$/;
    const CANCEL = /^\s*(انصراف|لغو|بستن|پاک کردن|برگشت)\s*$/;
    function sec(b){
      if(b.id === 'submitBtn' || b.closest('#dock')) return 'rep';
      if(b.classList.contains('wk-save') || b.closest('#wrkBody')) return 'wrk';
      if(b.closest('.af, .amd, #amdModal')) return 'doc';
      const f = b.parentElement, has = q => !!(f && f.querySelector(q)) || b.matches(q);
      if(has('[data-qcsave], [data-qccancel]')) return 'qc';
      if(has('[data-whsave], [data-whcancel]')) return 'wh';
      if(has('[data-hsclear]') || b.closest('.hsf')) return 'hse';
      if(has('[data-prclear]')) return 'prc';
      if(b.matches('.org-new, .ch-save') || /ابلاغ/.test(b.textContent)) return 'task';
      return 'gen';
    }
    function scan(){
      document.querySelectorAll(SEL).forEach(b => {
        if(b.dataset.sb || b.tagName !== 'BUTTON') return;
        const t = b.textContent || '';
        if(!TX.test(t) || NO.test(t)) return;
        b.dataset.sb = sec(b);
        const f = b.parentElement;
        if(f && f !== document.body && !f.classList.contains('dock-in') && f.children.length <= 5){
          f.dataset.sbf = '1';
          Array.from(f.children).forEach(c => { if(c !== b && c.tagName === 'BUTTON' && CANCEL.test(c.textContent || '')) c.dataset.sbx = '1'; });
        }
      });
    }
    let raf = 0; const kick = () => { if(!raf) raf = requestAnimationFrame(() => { raf = 0; try{ scan(); }catch(e){} }); };
    let last = null, lastAt = 0;
    document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-sb]'); if(b){ last = b; lastAt = Date.now(); } }, true);
    const mo = new MutationObserver(L => {
      let add = false;
      for(const m of L){
        if(m.type === 'childList'){ if(m.addedNodes.length) add = true; continue; }
        const b = m.target; if(!b.dataset || !b.dataset.sb) continue;
        if(b.disabled){ if(b === last && Date.now() - lastAt < 2500) b.dataset.sbs = 'busy'; }
        else if(b.dataset.sbs === 'busy') delete b.dataset.sbs;
      }
      if(add) kick();
    });
    const go = () => { scan(); mo.observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['disabled']}); };
    if(document.body) go(); else document.addEventListener('DOMContentLoaded', go);
    /* پیام «ثبت شد» آمد: دکمه‌ای که همین الان زده شده سبز و تیک‌دار می‌شود */
    window.sbDone = function(){
      if(!last || !last.isConnected || Date.now() - lastAt > 30000) return;
      const b = last; b.dataset.sbs = 'done'; clearTimeout(b.__sbt);
      b.__sbt = setTimeout(() => { if(b.dataset.sbs === 'done') delete b.dataset.sbs; }, 1800);
    };
    window.sbScan = scan;
  })();

  (function(){
    const sheet = document.getElementById('shareSheet');
    if(!sheet) return;
    const close = () => { sheet.hidden = true; };
    sheet.addEventListener('click', e => { if(e.target === sheet || e.target.closest('#shareX')) close(); });
    sheet.addEventListener('input', e => {
      if(e.target.id === 'shrText'){ shareCtx.edited = e.target.value; if(!sheet.querySelector('[data-shreset]')){ e.target.insertAdjacentHTML('afterend', '<button type="button" class="shr-reset" data-shreset="1">برگرداندن متن پیش‌فرض</button>'); } }
    });
    const pickTo = v => {
      v = String(v || '').trim(); if(!v) return;
      shareCtx.to = ctrCanon(canonicalName(v)); shareCtx.pi = 0; shareCtx.pickOpen = false; shareCtx.edited = null; shareRender();
    };
    sheet.addEventListener('change', e => { if(e.target.id === 'shrTo') pickTo(e.target.value); });
    sheet.addEventListener('keydown', e => { if(e.target.id === 'shrTo' && e.key === 'Enter'){ e.preventDefault(); pickTo(e.target.value); } });
    document.addEventListener('click', e => {
      const it = e.target.closest ? e.target.closest('.combo-pop .combo-item') : null;
      if(!it || sheet.hidden) return;
      setTimeout(() => { const i = document.getElementById('shrTo'); if(i && i.value) pickTo(i.value); }, 60);
    }, true);
    sheet.addEventListener('click', async e => {
      const w = e.target.closest('[data-shw]');
      if(w){ if(w.disabled) return; shareCtx.mode = w.dataset.shw; shareCtx.edited = null; shareRender(); return; }
      if(e.target.closest('[data-shreset]')){ shareCtx.edited = null; shareRender(); return; }
      if(e.target.closest('[data-shrtxt]')){ const ta = document.getElementById('shrText'); if(ta && ta.value !== shareBuild()) shareCtx.edited = ta.value; shareCtx.noText = !shareCtx.noText; shareRender(); return; }
      const fb = e.target.closest('[data-shf]');
      if(fb && (shareCtx.ready.get(+fb.dataset.shf) || {}).st === 'err' && e.target.closest('small')){ shareCtx.ready.delete(+fb.dataset.shf); shrFilesPaint(); shrPrefetch(); return; }
      if(fb){ const i = +fb.dataset.shf; if(shareCtx.sel.has(i)) shareCtx.sel.delete(i); else shareCtx.sel.add(i); shrFilesPaint();
        if(shareCtx.edited == null){ const ta = document.getElementById('shrText'); if(ta) ta.value = shareBuild(); } return; }
      if(e.target.closest('[data-sh="files"]')){
        const ta = document.getElementById('shrText'); if(ta && shareCtx.edited == null && ta.value !== shareBuild()) shareCtx.edited = ta.value;
        const txt = shareCtx.noText ? '' : shareBuild();
        const idx = Array.from(shareCtx.sel);
        const files = idx.map(i => shareCtx.ready.get(i)).filter(r => r && r.st === 'ok').map(r => r.f);
        if(idx.some(i => (shareCtx.ready.get(i) || {}).st === 'load')){ shrToast('فایل‌ها هنوز آماده نشده‌اند؛ چند لحظه صبر کنید'); return; }
        if(shrCanFiles(files)){
          /* برگهٔ اشتراک دستگاه: واتساپ، تلگرام، ایمیل و هر برنامهٔ دیگر */
          navigator.share(txt ? {files, text: txt, title: shareCtx.title || undefined} : {files}).then(() => { close(); }).catch(err => {
            if(err && err.name === 'AbortError') return;
            navigator.share({files}).then(() => close()).catch(() => {});
          });
          return;
        }
        /* مرورگری که فرستادن فایل را پشتیبانی نمی‌کند (بیشتر رایانه‌ها): فایل دانلود و
           متن کپی می‌شود تا در تلگرام یا واتساپ دسکتاپ پیوست شود */
        try{ fvDownloadAll(idx.map(i => shareCtx.files[i]).filter(Boolean)); }catch(err){}
        if(txt){ try{ await navigator.clipboard.writeText(txt); }catch(err){} }
        shrToast(txt ? 'فایل‌ها دانلود شدند و متن کپی شد؛ در تلگرام یا واتساپ پیوست کنید' : 'فایل‌ها دانلود شدند؛ در تلگرام یا واتساپ پیوست کنید');
        return;
      }
      const spi = e.target.closest('[data-shpi]'); if(spi){ shareCtx.pi = +spi.dataset.shpi; shareRender(); return; }
      if(e.target.closest('[data-shrclear]')){ shareCtx.to = ''; shareCtx.pickOpen = false; shareCtx.edited = null; shareRender(); return; }
      if(e.target.closest('[data-shrpick]')){ shareCtx.pickOpen = !shareCtx.pickOpen; shareRender(); if(shareCtx.pickOpen){ const i = document.getElementById('shrTo'); if(i) setTimeout(() => i.focus(), 30); } return; }
      const u = e.target.closest('[data-shu]');
      if(u){
        const who = u.dataset.shu, txt = shareBuild();
        u.disabled = true;
        const ok = await nudgeTo(who, MSG_KIND, '', txt);
        u.disabled = false;
        if(ok){ u.classList.add('sent'); shrToast('برای ' + who + ' در پیام‌های سامانه فرستاده شد ✓'); }
        else showDialog('err','ارسال نشد', lastServerError || 'دوباره تلاش کنید.');
        return;
      }
      const d = e.target.closest('[data-shd]');
      const b = e.target.closest('[data-sh]');
      if(!d && !b) return;
      const txt = shareCtx.noText ? '' : shareBuild(), t = encodeURIComponent(txt), url = shareUrl();
      /* واتساپ و تلگرام با فایل: لینک‌های wa.me و t.me فقط متن می‌گیرند؛ برای خودِ
         فایل، برگهٔ اشتراک دستگاه باز می‌شود و همان‌جا واتساپ یا تلگرام انتخاب می‌شود */
      const how0 = d ? d.dataset.shd : b.dataset.sh;
      if((how0 === 'wa' || how0 === 'tg') && (shareCtx.files || []).length && shareCtx.sel.size){
        const idx = Array.from(shareCtx.sel);
        if(idx.some(i => (shareCtx.ready.get(i) || {}).st === 'load')){ shrToast('فایل‌ها هنوز آماده نشده‌اند؛ چند لحظه صبر کنید'); return; }
        const files = idx.map(i => shareCtx.ready.get(i)).filter(r => r && r.st === 'ok').map(r => r.f);
        if(shrCanFiles(files)){
          shrToast('در برگهٔ اشتراک، ' + (how0 === 'wa' ? 'واتساپ' : 'تلگرام') + ' را انتخاب کنید');
          navigator.share(txt ? {files, text: txt} : {files}).then(() => close()).catch(err => { if(!err || err.name !== 'AbortError') navigator.share({files}).then(() => close()).catch(() => {}); });
          return;
        }
        /* رایانه: فایل دانلود و متن کپی می‌شود، بعد گفت‌وگو باز می‌شود تا فایل را بکشید داخلش */
        try{ fvDownloadAll(idx.map(i => shareCtx.files[i]).filter(Boolean)); }catch(err){}
        if(txt){ try{ await navigator.clipboard.writeText(txt); }catch(err){} }
        shrToast('فایل‌ها دانلود شد' + (txt ? ' و متن کپی شد' : '') + '؛ در ' + (how0 === 'wa' ? 'واتساپ' : 'تلگرام') + ' پیوست کنید');
      }
      const rc = ctrContactOf(shareCtx.to || shareCtx.party);
      if(d){
        const P0 = ctcPeople(rc)[shareCtx.pi || 0] || ctcPeople(rc)[0] || {}, how = d.dataset.shd, ph = P0.p, wph = P0.w || ph;
        if(how === 'wa') window.open(shrMobile() ? 'https://wa.me/' + waOf(wph) + '?text=' + t : 'https://web.whatsapp.com/send?phone=' + waOf(wph) + '&text=' + t, '_blank', 'noopener');
        else if(how === 'sms') window.location.href = 'sms:' + telOf(ph) + '?&body=' + t;
        else if(how === 'mail') window.location.href = 'mailto:' + encodeURIComponent(rc.e) + '?subject=' + encodeURIComponent(shareCtx.title || 'گزارش پروژه') + '&body=' + t;
        close(); return;
      }
      const how = b.dataset.sh;
      /* مثل دکمهٔ تماس: اگر گیرنده شماره دارد، گفت‌وگوی خودِ او باز می‌شود */
      const P1 = ctcPeople(rc)[shareCtx.pi || 0] || ctcPeople(rc)[0] || {}, ph1 = P1.p || '', wa1 = P1.w || ph1;
      if(how === 'wa') window.open(wa1 ? (shrMobile() ? 'https://wa.me/' + waOf(wa1) + '?text=' + t : 'https://web.whatsapp.com/send?phone=' + waOf(wa1) + '&text=' + t) : (shrMobile() ? 'https://wa.me/?text=' + t : 'https://web.whatsapp.com/send?text=' + t), '_blank', 'noopener');
      else if(how === 'tg'){
        /* اول باز کردن (تا لمس کاربر از دست نرود و آیفون جلویش را نگیرد)، بعد کپی متن */
        if(ph1){ window.open('https://t.me/+' + waOf(ph1), '_blank', 'noopener'); if(txt){ try{ navigator.clipboard.writeText(txt).then(() => shrToast('متن کپی شد؛ در گفت‌وگوی تلگرام بچسبانید')).catch(() => {}); }catch(err){} } }
        else window.open('https://t.me/share/url?url=' + encodeURIComponent(url || location.href) + '&text=' + t, '_blank', 'noopener');
      }
      else if(how === 'mail') window.location.href = 'mailto:' + (rc && rc.e ? encodeURIComponent(rc.e) : '') + '?subject=' + encodeURIComponent(shareCtx.title || 'گزارش پروژه') + '&body=' + t;
      else if(how === 'sms') window.location.href = 'sms:' + (ph1 ? telOf(ph1) : '') + '?&body=' + t;
      else if(how === 'copy'){ try{ await navigator.clipboard.writeText(txt); shrToast('متن کپی شد ✓'); }catch(err){ shrToast('کپی انجام نشد'); } }
      else if(how === 'link' && shareCtx.link) window.open(shareCtx.link, '_blank', 'noopener');
      else if(how === 'native' && navigator.share){ try{ await navigator.share({title: shareCtx.title, text: txt, url: url || undefined}); }catch(err){} }
      close();
    });
    /* بعد از ثبت اطلاعات تماس از داخل پنجره، گیرنده تازه نشان داده می‌شود */
    document.addEventListener('click', e => { if(e.target.closest && e.target.closest('#ctcModal [data-ctcsave]') && !sheet.hidden) setTimeout(shareRender, 700); }, true);
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-share-title]');
      if(!b) return;
      e.preventDefault(); e.stopPropagation();
      openShare(b.dataset.shareTitle, b.dataset.shareBody, b.dataset.shareLink, b.dataset.shareParty, b.dataset.shareFiles);
    });
  })();

  // حباب گفت‌وگو: پیام خودم راست، پیام طرف مقابل چپ
  /* متن پیام + پیوست‌ها: هر خطی که نشانی فایل باشد پیوست است؛ عکس‌ها بندانگشتی */
  /* پیش‌نمایش کوتاه: نشانی‌ها به «عکس» یا «فایل» */
  function cmPreview(msg){
    msg = String(msg || '').replace(/^⟦re:[^⟧]*⟧\n?/gm, '').replace(/^⟦ref:[a-z]+:[^:⟧]+:([^⟧]*)⟧$/gm, (m0, t) => (t ? 'پیوست: ' + t : 'پیوست'));
    const L = String(msg || '').split('\n'); let ni = 0, nf = 0, nv = 0; const t = [];
    L.forEach(l => { const u = l.trim(); if(/^(https?:\/\/|s3b?:)/.test(u)){ let a = null; try{ a = attachList(u)[0]; }catch(e){} if(a){ if(/^(m4a|mp3|webm|ogg|oga|wav|aac|opus)$/.test(a.ext)) nv++; else if(ATT_KIND(a.ext) === 'img') ni++; else nf++; return; } } t.push(l); });
    return [t.join(' ').trim(), nv ? 'پیام صوتی' : '', ni ? (ni > 1 ? toFa(ni) + ' عکس' : 'عکس') : '', nf ? (nf > 1 ? toFa(nf) + ' فایل' : 'فایل') : ''].filter(Boolean).join(' · ');
  }
  window.cmPreview = cmPreview;
  function cmBodyHtml(msg){
    const q0 = cmReSplit(msg); msg = q0.s;
    const sp0 = umSplit(msg), refs = sp0.refs; msg = sp0.text;
    return (q0.re ? '<button type="button" class="b-quote" data-cmjump="' + esc(q0.re.id) + '"><b>' + esc(q0.re.f) + '</b><span>' + esc(q0.re.t) + '</span></button>' : '')
      + (refs.length ? '<div class="um-cards">' + refs.map(umCardHtml).join('') + '</div>' : '') + cmBodyHtml0(msg);
  }
  function cmBodyHtml0(msg){
    const lines = msg.split('\n'), txt = [], att = [];
    lines.forEach(l => { let a = null; try{ a = /^(https?:\/\/|s3b?:)/.test(l.trim()) ? attachList(l.trim())[0] : null; }catch(e){} if(a) att.push(a); else txt.push(l); });
    const t = txt.join('\n').trim();
    const only = !t && att.length && att.every(a => ATT_KIND(a.ext) === 'img');
    const emoOnly = t && !att.length && /^(\p{Extended_Pictographic}|\u200d|\ufe0f|\s){1,8}$/u.test(t);
    const isAud = a => /^(m4a|mp3|webm|ogg|oga|wav|aac|opus)$/i.test(String(a.ext || ''));
    const auds = att.filter(isAud);
    const imgs = att.filter(a => ATT_KIND(a.ext) === 'img'), files = att.filter(a => ATT_KIND(a.ext) !== 'img' && !isAud(a));
    return (imgs.length ? '<div class="b-imgs n' + Math.min(imgs.length, 4) + '" data-fvl="' + esc(imgs.map(a => a.full).join('\n')) + '" data-fvtitle="پیام">' + imgs.slice(0, 4).map((a, i) => '<button type="button" class="b-img" data-fv="' + i + '">' + (attThumb(a) || '<span class="b-imgx">' + esc(a.name) + '</span>') + (i === 3 && imgs.length > 4 ? '<em>+' + toFa(imgs.length - 4) + '</em>' : '') + '</button>').join('') + '</div>' : '')
      + auds.map(a => { const sec = (String(a.name || '').match(/-(\d+)s\./) || [])[1];
          return '<div class="b-voice" data-vfull="' + esc(a.full || '') + '" data-vkey="' + esc(a.key || '') + '" data-vslot="' + (a.slot || 1) + '" data-vname="' + esc(a.name || '') + '">'
          + '<button type="button" class="bv-play" aria-label="پخش"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg></button>'
          + '<span class="bv-bar"><i></i></span><span class="bv-t">' + (sec ? toFa(Math.floor(sec / 60)) + ':' + toFa(String(sec % 60).padStart(2, '0')) : 'صدا') + '</span></div>'; }).join('')
      + (files.length ? '<div class="b-files up-list">' + files.map(a => attachItemHtml(a, false)).join('') + '</div>' : '')
      + (t ? '<div class="b-text' + (emoOnly ? ' emo' : '') + '">' + cmAtHl(esc(t)) + '</div>' : (only ? '' : ''));
  }
  function msgRowHtml(r){
    const me = activeUserName();
    const mine = nameKey(pick(r,N.from)) === nameKey(me);
    const who = mine ? me : pick(r,N.from);
    const unread = !mine && pick(r,N.state) !== 'خوانده‌شده';
    const t = pick(r,N.time);
    const isNudge = pick(r,N.kind) !== MSG_KIND;
    const itemId = pick(r,N.itemId);
    const title = pick(r,N.title);

    const gone = String(pick(r,N.msg) || '') === MSG_DELETED, rm0 = !gone && cmRemOf(pick(r,N.id));
    return '<div class="chat-row'+(mine ? ' out' : ' in')+(!gone && cmAtMe(r) ? ' at-me' : '')+'" data-mid="'+esc(pick(r,N.id) || '')+'">'
      + avatarHtml(who, 'chat')
      + '<div class="bubble'+(mine ? ' mine' : '')+(unread ? ' unread' : '')+(isNudge ? ' nudge' : '')+(gone ? ' gone' : '')+'">'
      + (!gone && pick(r,N.id) && !isNudge ? cmToolsHtml(r) : '')
      + (isRoom(pick(r,N.to)) && !mine
          ? '<div class="b-from">'+esc(pick(r,N.from) || '')+'</div>' : '')
      + (isNudge
          ? '<button type="button" class="b-ref" data-goto-kind="'+esc(pick(r,N.kind))+'" '
            + 'data-goto-who="'+esc(pick(r,N.to) || '')+'" '
            + 'data-goto-id="'+esc(itemId || (pick(r,N.kind) === 'general' ? 'general' : ''))+'">'
            + (pick(r,N.kind) === 'general' ? UI_I.mega : UI_I.bell)
            + esc(title || 'تلنگر')+' ›</button>'
          : '')
      + (String(pick(r,N.msg) || '') === MSG_DELETED
          ? '<div class="b-text gone">' + esc(MSG_DELETED) + '</div>'
          : cmBodyHtml(String(pick(r,N.msg) || '')))
      + (String(pick(r,N.msg) || '') !== MSG_DELETED && pick(r,N.id)
          ? '<div class="b-rx">' + reactOpsHtml(pick(r,N.id)) + '</div>' : '')
      + (!mine && isRoom(pick(r,N.to)) && String(pick(r,N.msg) || '') !== MSG_DELETED
          ? '<button type="button" class="b-reply" data-reply-to="'+esc(pick(r,N.from) || '')+'" '
          + 'data-reply-mid="'+esc(pick(r,N.id) || '')+'">پاسخ خصوصی</button>' : '')
      + '<div class="b-meta">'
      + (rm0 ? '<span class="b-rem" title="یادآوری: ' + esc(cmRemWhen(rm0.at)) + '">' + CM_IC.rem + '</span>' : '')
      + '<span class="b-time">' + esc(clockOf(t) || stampFa(t) || '') + '</span>'
      + (mine ? '<span class="b-tick' + (pick(r,N.state) === 'خوانده‌شده' ? ' seen' : '') + '" title="'
          + (pick(r,N.state) === 'خوانده‌شده' ? 'خوانده شد' : 'ارسال شد') + '">'
          + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12.5l4.5 4.5L15 8.5"/>'
          + (pick(r,N.state) === 'خوانده‌شده' ? '<path d="M11.5 16l1 1L21 8.5"/>' : '') + '</svg></span>' : '')

      + (msgLogOf(r).length && String(pick(r,N.msg) || '') !== MSG_DELETED
          ? '<button type="button" class="b-hist" data-msg-hist="'+esc(pick(r,N.id))+'">'
            + 'ویرایش شد · ' + toFa(msgLogOf(r).length) + '</button>' : '')
      + (canEditMsg(r) || canDelMsg(r)
          ? '<span class="b-acts">'
            + (canEditMsg(r) ? '<button type="button" class="b-act" data-msg-edit="'+esc(pick(r,N.id))+'">ویرایش</button>' : '')
            + (canDelMsg(r) ? '<button type="button" class="b-act del" data-msg-del="'+esc(pick(r,N.id))+'">حذف</button>' : '')
            + '</span>' : '')
      + '</div></div></div>';
  }

  /* به‌روزرسانی متن پیام. اگر ستون «تاریخچه ویرایش» (edit_log) در پایگاه
     داده نباشد سرور ۴۰۰ می‌دهد؛ آن‌وقت بدون تاریخچه دوباره فرستاده می‌شود. */
  async function msgUpdate(id, text, log){
    let ok = await sendAction({action:'update', target:'nudge', id: id,
      values:{'پیام': text, 'تاریخچه ویرایش': log}});
    if(!ok){
      lastServerError = '';
      ok = await sendAction({action:'update', target:'nudge', id: id, values:{'پیام': text}});
    }
    return ok;
  }
