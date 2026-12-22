  /* ====== زیربخش‌های پروفایل ======
     نوار کپسولی بالای هر زبانه؛ هر بار یک بخش دیده می‌شود و انتخاب
     تا بسته شدن برنامه به خاطر می‌ماند. */
  /* ====== افزودن به صفحهٔ اصلی ======
     اندروید و کروم: پنجرهٔ نصب خودِ مرورگر (beforeinstallprompt).
     آیفون: اپل پنجرهٔ نصب ندارد، پس راهنمای سه‌مرحله‌ای «اشتراک ←
     افزودن به صفحهٔ اصلی» نشان داده می‌شود. لوگو از icons/apple-touch-icon.png
     و manifest.webmanifest خوانده می‌شود. */
  const A2HS_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="2.8"/><path d="M12 8v6M9 11h6"/><path d="M10.5 18.5h3"/></svg>';
  let a2hsEvt = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); a2hsEvt = e; });
  window.addEventListener('appinstalled', () => { a2hsEvt = null; });
  function appInstalled(){
    try{ return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true; }catch(e){ return false; }
  }
  const isHandheld = () => isIOS() || /android|mobile|iphone|ipod/i.test(navigator.userAgent);
  const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  /* پیشنهاد افزودن به صفحهٔ اصلی: برای هر کاربر یک بار، پس از ورود.
     اگر برنامه از قبل نصب شده باشد یا پنجرهٔ دیگری باز باشد، صبر می‌کند. */
  const A2HS_SEEN_KEY = 'siteLogM.a2hsSeen.v1';
  function a2hsSeenList(){ try{ return JSON.parse(localStorage.getItem(A2HS_SEEN_KEY) || '[]') || []; }catch(e){ return []; } }
  function maybeA2hs(tries){
    const me = activeUserName();
    // فقط گوشی و تبلت؛ نه مرورگر رایانه، نه وقتی از صفحهٔ اصلی باز شده
    if(!me || appInstalled() || !isHandheld()) return;
    const k = nameKey(me);
    if(a2hsSeenList().includes(k)) return;
    const um = document.getElementById('userModal');
    const busy = document.documentElement.classList.contains('locked') || (um && !um.hidden)
      || document.querySelector('.ix, .tour-welcome, .tour-card, #a2hsModal')
      || Array.from(document.querySelectorAll('.modal-bg')).some(m => !m.hidden && m.offsetParent !== null);
    if(busy){
      if((tries || 0) < 90) setTimeout(() => maybeA2hs((tries || 0) + 1), 2000);
      return;
    }
    try{ localStorage.setItem(A2HS_SEEN_KEY, JSON.stringify(a2hsSeenList().concat(k))); }catch(e){}
    showInstallGuide({auto:true});
  }
  async function showInstallGuide(opts){
    const auto = !!(opts && opts.auto);
    if(a2hsEvt && !auto){
      a2hsEvt.prompt();
      try{ await a2hsEvt.userChoice; }catch(e){}
      a2hsEvt = null;
      return;
    }
    const old = document.getElementById('a2hsModal'); if(old) old.remove();
    const ios = isIOS();
    const share = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5v10h14V11h-1"/></svg>';
    const plus = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
    const steps = ios
      ? [[share, 'دکمهٔ <b>اشتراک‌گذاری</b> را بزنید', 'پایین صفحه در سافاری (در آیپد بالای صفحه)'],
         [plus, 'گزینهٔ <b>Add to Home Screen</b> را بزنید', 'در فهرست کمی پایین بروید تا پیدا شود'],
         [A2HS_ICON, 'بالای صفحه <b>Add</b> را بزنید', 'لوگوی سامانه روی صفحهٔ اصلی می‌نشیند']]
      : [['<b>⋮</b>', 'منوی مرورگر (سه نقطه) را باز کنید', 'بالای صفحه در کروم'],
         [plus, 'گزینهٔ <b>نصب برنامه</b> یا <b>Add to Home screen</b>', ''],
         [A2HS_ICON, 'تأیید کنید', 'لوگوی سامانه روی صفحهٔ اصلی می‌نشیند']];
    const bg = document.createElement('div');
    bg.id = 'a2hsModal';
    bg.className = 'modal-bg a2hs';
    bg.innerHTML = '<div class="modal-card a2hs-card" role="dialog" aria-label="افزودن به صفحهٔ اصلی">'
      + '<div class="a2hs-top"><span class="a2hs-logo"><svg viewBox="0 0 32 32" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">'
      +   '<path d="M11 27V7.5A1.5 1.5 0 0 1 12.5 6h7A1.5 1.5 0 0 1 21 7.5V27"/><path d="M21 27V13h3.5A1.5 1.5 0 0 1 26 14.5V27"/><path d="M11 27V17H7.5A1.5 1.5 0 0 0 6 18.5V27"/></svg></span><b>سامانه پروژه روی صفحهٔ اصلی</b>'
      +   '<small>مثل یک برنامه، تمام‌صفحه و با لوگوی خودش باز می‌شود.</small></div>'
      + (ios && !/safari/i.test(navigator.userAgent.replace(/crios|fxios|edgios/i, 'x')) ? '<div class="a2hs-warn">در آیفون فقط از مرورگر <b>Safari</b> می‌شود این کار را کرد.</div>' : '')
      + '<ol class="a2hs-steps">' + steps.map(([ic, t, d], i) =>
          '<li style="--i:' + i + '"><span class="a2hs-ic">' + ic + '</span><span><b>' + t + '</b>' + (d ? '<small>' + d + '</small>' : '') + '</span></li>').join('') + '</ol>'
      + (auto
          ? '<div class="a2hs-btns">'
            + (a2hsEvt ? '<button type="button" class="mini go a2hs-inst">نصب برنامه</button>' : '<button type="button" class="mini go a2hs-ok">متوجه شدم</button>')
            + '<button type="button" class="mini a2hs-ok a2hs-later">بعداً</button></div>'
            + '<small class="a2hs-note">هر زمان از «پروفایل ← تنظیمات» هم در دسترس است.</small>'
          : '<button type="button" class="mini go a2hs-ok">متوجه شدم</button>')
      + '</div>';
    document.body.appendChild(bg);
    bg.hidden = false;
    bg.addEventListener('click', async e => {
      if(e.target.closest('.a2hs-inst')){
        bg.remove();
        if(a2hsEvt){ a2hsEvt.prompt(); try{ await a2hsEvt.userChoice; }catch(err){} a2hsEvt = null; }
        return;
      }
      if(e.target === bg || e.target.closest('.a2hs-ok')) bg.remove();
    });
  }

  const pf3Sub = {};
  function pf3NavHtml(tab, subs){
    /* سطری که کلیدش با # شروع شود، سرتیتر یک گروه از کاشی‌هاست */
    const real = subs.filter(x => x[0].charAt(0) !== '#' && !x[6]);
    /* کارتابل: کاشی‌ها بسته می‌آیند و با لمس باز و بسته می‌شوند */
    if(tab === 'kart' || tab === 'person' || tab === 'settings'){
      if(!real.some(x => x[0] === pf3Sub[tab])) pf3Sub[tab] = '';
    }else if(!real.some(x => x[0] === pf3Sub[tab])) pf3Sub[tab] = (real[0] || subs[0])[0];
    /* کارتابل: نوار کپسولی خلوت (آیکون، نام و شمارنده)؛ گروه‌ها با یک خط باریک جدا می‌شوند */
    if(tab === 'kart'){
      let first = true;
      return '<div class="pf3-nav kt-nav kt-rail" role="tablist" data-pf3="kart">'
        + subs.map(([k, t, n, ic, d, c, act]) => {
            if(k.charAt(0) === '#'){ const sep = first ? '' : '<i class="kt-sep" aria-hidden="true"></i>'; first = false; return sep; }
            return '<button type="button" role="tab" ' + (act ? 'data-pfq="' + act + '"' : 'data-pf3go="' + k + '"') + ' title="' + esc(d || t) + '"'
              + ' class="' + (!act && pf3Sub[tab] === k ? 'on' : '') + (c ? ' c-' + c : '') + (act ? ' act' : '') + '">'
              + '<span class="p3-ic">' + (ic || '') + '</span><span class="p3-tx"><b>' + t + '</b></span>' + (n ? '<i>' + toFa(n) + '</i>' : '') + '</button>';
          }).join('') + '</div>';
    }
    /* با آیکون و توضیح، به شکل کاشی؛ بدون آن، نوار کپسولی */
    const tiles = subs.some(x => x[3]);
    return '<div class="pf3-nav' + (tiles ? ' tiles' : '') + ((tab === 'kart' || tab === 'person' || tab === 'settings') ? ' kt-nav' : '') + (tab === 'settings' ? ' st-nav' : '') + '" role="tablist" data-pf3="' + tab + '">'
      + subs.map(([k, t, n, ic, d, c, act]) => k.charAt(0) === '#' ? '<div class="p3-gh"><span>' + t + '</span></div>' : '<button type="button" role="tab" ' + (act ? 'data-pfq="' + act + '"' : 'data-pf3go="' + k + '"')
        + ' class="' + (!act && pf3Sub[tab] === k ? 'on' : '') + (c ? ' c-' + c : '') + (act ? ' act' : '') + '">'
        + (tiles
            ? '<span class="p3-ic">' + (ic || '') + '</span><span class="p3-tx"><b>' + t + '</b>' + (d ? '<small>' + d + '</small>' : '') + '</span>'
              + (n ? '<i>' + toFa(n) + '</i>' : '')
            : t + (n ? '<i>' + toFa(n) + '</i>' : ''))
        + '</button>').join('')
      + '</div>';
  }
  function pf3Show(host, k){
    const nav = host && host.querySelector(':scope > .pf3-nav');
    if(!nav) return;
    pf3Sub[nav.dataset.pf3] = k;
    nav.querySelectorAll('[data-pf3go]').forEach(b => b.classList.toggle('on', b.dataset.pf3go === k));
    host.querySelectorAll(':scope > .pf3-pane').forEach(p => p.classList.toggle('on', p.dataset.pf3p === k));
    { const cd = host.querySelector(':scope > .pf3-pane.on #ctDir'); if(cd && (cd.__stale || !cd.firstChild)) setTimeout(() => { try{ ctcRepaint(); }catch(e){} }, 0); }
    if(nav.dataset.pf3 === 'kart' || nav.dataset.pf3 === 'person' || nav.dataset.pf3 === 'settings'){
      const p = host.querySelector(':scope > .pf3-pane.on'), tb = nav.querySelector('[data-pf3go="' + k + '"]');
      if(p && tb && nav.dataset.pf3 !== 'kart' && nav.dataset.pf3 !== 'person' && !p.querySelector(':scope > .kt-ph')){
        p.insertAdjacentHTML('afterbegin', '<div class="kt-ph"><span class="kt-phi">' + ((tb.querySelector('.p3-ic') || {}).innerHTML || '') + '</span>'
          + '<b>' + esc((tb.querySelector('.p3-tx b') || {}).textContent || '') + '</b>'
          + '<button type="button" class="kt-up" data-ktup="1">بخش‌ها<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg></button></div>');
      }
      if(k === 'reps') try{ ktRepState.dayOff = 0; ktRepPaint(); }catch(e){}
      if(k === 'ctr') try{ ktCtrPaint(); }catch(e){}
    }
    /* لاگ کاربران با باز شدن بخشش خوانده می‌شود */
    if(k === 'log') renderUserLog();
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-pf3go]');
    if(!b) return;
    const nav = b.closest('.pf3-nav');
    if(nav.dataset.pf3 === 'person' && b.classList.contains('on')) return;
    if((nav.dataset.pf3 === 'kart' || nav.dataset.pf3 === 'settings') && b.classList.contains('on')){
      pf3Show(nav.parentElement, '');
      return;
    }
    pf3Show(nav.parentElement, b.dataset.pf3go);
    /* در کارتابل، بخش باز شده زیر کاشی‌هاست؛ صفحه خودش تا آن می‌رود */
    if(nav.dataset.pf3 === 'kart' || nav.dataset.pf3 === 'settings'){
      const pane = nav.parentElement.querySelector(':scope > .pf3-pane.on');
      if(pane) setTimeout(() => {
        /* فقط اگر بخش باز شده دیده نمی‌شود، آرام تا سرِ آن می‌رود (بدون پرش) */
        const sc = pane.closest('.modal-body') || document.scrollingElement, R = sc.getBoundingClientRect ? sc.getBoundingClientRect() : {top:0, bottom:innerHeight};
        const t = pane.getBoundingClientRect().top, bot = Math.min(R.bottom || innerHeight, innerHeight);
        if(t > bot - 140 || t < (R.top || 0)) sc.scrollBy({top: t - (R.top || 0) - 12, behavior:'smooth'});
      }, 30);
    }
  });

