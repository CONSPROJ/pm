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

