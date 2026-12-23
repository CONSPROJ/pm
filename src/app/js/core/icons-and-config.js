  /* یک سازندهٔ آیکون خطی مشترک */
  function svgIc(d, w){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; }
  /* نشان‌های کوچک رابط به‌جای اموجی (اموجی در هر گوشی شکل دیگری دارد و روی iOS رنگی و درشت می‌شود) */
  const UI_I = {
    warn: svgIc('<path d="M10.3 3.9L2.4 17.6A2 2 0 004.1 20.6h15.8a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z"/><path d="M12 9.5v4M12 17h.01"/>', 2.2),
    bell: svgIc('<path d="M6 8a6 6 0 0112 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 003.4 0"/>', 2.2),
    mega: svgIc('<path d="M3 11v2a1 1 0 001 1h2l5 4V6L6 10H4a1 1 0 00-1 1z"/><path d="M15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13"/>', 2.2),
    ext:  svgIc('<path d="M7 17L17 7M9 7h8v8"/>', 2.4)
  };
  /* هماهنگ‌ساز یکتای رابط — به‌جای بیست setInterval جدا (هر ۳۰۰ تا ۲۰۰۰ میلی‌ثانیه) که هر کدام چیزی از صفحه را
     دوباره می‌سنجیدند (دکمهٔ مدیریت، نشان‌ها، برچسب‌ها…). هر کار ثبت‌شده: بلافاصله بعد از کلیک، تغییر زبانه، بارگذاری
     دسترسی‌ها یا برگشت به برنامه اجرا می‌شود؛ و برای تغییرهای دیگر، با فاصلهٔ خودش. وقتی برنامه پنهان است هیچ‌کدام اجرا نمی‌شود. */
  const UIS = []; let uisQ = false, uisLast = 0;
  function uiSync(fn, ms, o){ UIS.push({fn, ms: Math.max(500, ms || 3000), at: Date.now(), lazy: !!(o && o.lazy)}); }  /* lazy: فقط با فاصلهٔ خودش، نه با هر کلیک */
  /* وسط اسکرول کارهای دوره‌ای اجرا نمی‌شوند (شمارش اسناد و نشان‌ها روی فهرست‌های بلند، فریم‌های اسکرول و نوار بالا را کند می‌کرد)؛ بعد از ایستادن اسکرول اجرا می‌شوند */
  let uisScrollAt = 0; window.addEventListener('scroll', () => { uisScrollAt = Date.now(); }, {passive: true, capture: true});
  const uisRun = (all) => { if(document.hidden) return; if(!all && Date.now() - uisScrollAt < 450) return; const now = Date.now(); UIS.forEach(t => { if((all && !t.lazy) || now - t.at >= t.ms){ t.at = now; try{ t.fn(); }catch(e){} } }); };
  function uiKick(){ if(uisQ) return; uisQ = true; requestAnimationFrame(() => { uisQ = false; const now = Date.now(); if(now - uisLast < 200){ setTimeout(uiKick, 220 - (now - uisLast)); return; } uisLast = now; uisRun(true); }); }
  window.uiKick = uiKick;
  setInterval(() => uisRun(false), 500);
  document.addEventListener('click', uiKick, true);
  window.addEventListener('popstate', () => setTimeout(uiKick, 0));
  document.addEventListener('visibilitychange', () => { if(!document.hidden) uiKick(); });
  document.addEventListener('pm:people', () => uiKick());
  /* یک ناظر برای «عنصر تازه به صفحه آمد ← آماده‌اش کن» به‌جای ده ناظر جدا که بعضی با هر تغییر کل سند را می‌گشتند.
     فقط شاخهٔ اضافه‌شده گشته می‌شود. onAdded(سلکتور، تابع، {now}) — now: همان لحظه (پیش از نقاشی)، وگرنه قاب بعدی.
     onAddedRaw(تابع): فهرست ریشه‌های اضافه‌شده (برای منطق‌هایی که به والد نگاه می‌کنند). تابع‌ها باید تکرارپذیر باشند. */
  const ADDH = []; let addQ = [], addT = 0;
  function onAdded(sel, fn, opt){ ADDH.push({sel, fn, now: !!(opt && opt.now)}); }
  function onAddedRaw(fn){ ADDH.push({sel: null, fn, now: false}); }
  const addRun = (L, now) => { ADDH.forEach(h => { if(h.now !== now) return;
    if(!h.sel){ try{ h.fn(L.filter(n => n.isConnected)); }catch(e){} return; }
    L.forEach(n => { if(!n.isConnected) return; try{ if(n.matches(h.sel)) h.fn(n); if(n.firstElementChild) n.querySelectorAll(h.sel).forEach(h.fn); }catch(e){} }); }); };
  new MutationObserver(ms => { const L = []; for(const m of ms) for(const n of m.addedNodes) if(n.nodeType === 1) L.push(n); if(!L.length) return;
    addRun(L, true); for(const n of L) addQ.push(n); if(!addT) addT = requestAnimationFrame(() => { addT = 0; const Q = addQ; addQ = []; addRun(Q, false); }); })
    .observe(document.documentElement, {childList: true, subtree: true});
  /* سازنده‌های مشترک */
  const svgIcA19 = d => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  const svgIcA2 = d => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  const pcKpi = (lb, v, sub, cls) => '<div class="pc-k ' + (cls || '') + '"><u>' + lb + '</u><b>' + v + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>';
  const whKpi = (v, l, s, c) => '<div class="wh-k ' + (c || '') + '"><b>' + v + '</b><u>' + l + '</u>' + (s ? '<small>' + s + '</small>' : '') + '</div>';
  /* ۸۶۱: شاخص مشترک بخش‌های میز کار؛ با at (ویژگی data-*) دکمه می‌شود و همان فیلتر را می‌زند. توضیح زیر عدد خنثی است مگر شاخص هشدار داشته باشد */
  const wsKpi = (v, l, s, c, at) => '<' + (at ? 'button type="button" ' + at : 'div') + ' class="wh-k' + (at ? ' wh-kb' : '') + (c ? ' ' + c : '') + '"><b>' + v + '</b><u>' + l + '</u>' + (s ? '<small' + (/(^|\s)(bad|warn|run)(\s|$)/.test(c || '') ? '' : ' class="mu"') + '>' + s + '</small>' : '') + '</' + (at ? 'button' : 'div') + '>';
  const rxKpi = (l, v, sub, cls) => '<div class="rx-k' + (cls ? ' ' + cls : '') + '"><u>' + l + '</u><b>' + v + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>';
  const flrKp = (v, t, cls, sub) => '<div class="flr-kp' + (cls ? ' ' + cls : '') + '"><b>' + v + '</b><span>' + t + '</span>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>';
  const flrSec = (t, sub, body) => '<section class="flr-sec spf-s"><h4>' + t + (sub ? '<span class="flr-sub">' + sub + '</span>' : '') + '</h4>' + body + '</section>';
  const dlFill = (id, vals) => { let dl = document.getElementById(id); if(!dl){ dl = document.createElement('datalist'); dl.id = id; document.body.appendChild(dl); } dl.innerHTML = Array.from(new Set(vals.filter(Boolean))).map(v => '<option value="' + esc(v) + '">').join(''); };
  const usersWithPerm = perm => { let all = []; try{ all = listNames(); }catch(e){} return all.filter(n => { try{ return canUser(n, perm); }catch(e){ return false; } }); };
  const extKind = x => { const e = String(x || '').toLowerCase(); return e === 'pdf' ? 'pdf' : /^(dwg|dxf|dwf|dwfx)$/.test(e) ? 'cad' : /^(jpe?g|png|webp|heic|gif)$/.test(e) ? 'img' : /^(xlsx?|csv)$/.test(e) ? 'xls' : /^(docx?)$/.test(e) ? 'doc' : 'any'; };
  const floorLbl = k => { try{ const f = spFloors().find(x => x.key === k); return f ? f.label : 'طبقهٔ ' + toFa(k); }catch(e){ return String(k); } };
  const isTouchMobile = () => { const ua = navigator.userAgent || ''; return /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || (/Macintosh/.test(ua) && (navigator.maxTouchPoints || 0) > 1); };
  /* تنظیم‌های نمایشی هر پروژه (مرتب‌سازی، گروه‌بندی، نمای اسناد) جدا روی دستگاه؛ کلید + «@» + شناسهٔ پروژه */
  function pjLs(k){ let pj = 'p1'; try{ pj = localStorage.getItem('siteLogM.project.v1') || 'p1'; }catch(e){} return k + '@' + pj; }
  /* ====== نمای پیش‌فرض ادمین (بخش اول) ======
     اگر ادمین نمای تازه‌ای برای همه ذخیره کرده که روی این دستگاه هنوز اعمال
     نشده، پیش از خوانده شدن ترجیحات صفحه اعمال می‌شود. */
  /* نمای پیش‌فرض هر پروژه جدا اعمال می‌شود */
  const VD_KIND = 'نمای پیش‌فرض', VD_LS = 'siteLogM.viewDef.v1.' + (function(){ try{ return localStorage.getItem('siteLogM.project.v1') || 'p1'; }catch(e){ return 'p1'; } })(), VD_AP = 'siteLogM.viewDefAt.v1.' + (function(){ try{ return localStorage.getItem('siteLogM.project.v1') || 'p1'; }catch(e){ return 'p1'; } })();
  function vdWrite(d){
    if(!d || !d.v || typeof d.v !== 'object') return false;
    let at = 0; try{ at = +localStorage.getItem(VD_AP) || 0; }catch(e){}
    if(!(+d.ts > at)) return false;
    try{
      Object.keys(d.v).forEach(k => { if(/^(adm|task|tk|gt|tr|siteLogM\.(ds|ltr))/.test(k) && typeof d.v[k] === 'string') localStorage.setItem(k, d.v[k]); });
      localStorage.setItem(VD_AP, String(+d.ts));
    }catch(e){ return false; }
    return true;
  }
  try{ vdWrite(JSON.parse(localStorage.getItem(VD_LS) || 'null')); }catch(e){}
  /* خطاهای شبکه و مرورگر به زبان کاربر */
  function friendlyErr(err){
    const raw = String(err && err.message ? err.message : (err == null ? '' : err));
    const t = raw.toLowerCase();
    if(!navigator.onLine) return 'اینترنت قطع است. بعد از وصل شدن دوباره تلاش کنید.';
    if(/failed to fetch|networkerror|load failed|network request failed|err_network|err_failed/.test(t))
      return 'اتصال به سرور برقرار نشد. اینترنت را بررسی کنید و دوباره تلاش کنید.';
    if(/timeout|timed out|aborted|aborterror/.test(t))
      return 'پاسخ سرور طول کشید. چند لحظه بعد دوباره تلاش کنید.';
    if(/401|403|jwt|permission|not authorized|unauthorized/.test(t))
      return 'اجازهٔ این کار را ندارید یا نشست شما منقضی شده است. یک بار از حساب خارج و دوباره وارد شوید.';
    if(/429|too many/.test(t)) return 'درخواست‌ها زیاد شد. کمی صبر کنید و دوباره تلاش کنید.';
    if(/5\d\d|internal server/.test(t)){ const dt = String((err && (err.detail || '')) || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 140);
      return 'سرور موقتاً مشکل دارد (' + (/پایگاه‌داده/.test(raw) ? 'پایگاه‌داده' : /فضای ابری/.test(raw) ? 'فضای ابری' : 'سرور') + (/(\d{3})/.test(raw) ? '، کد ' + raw.match(/(\d{3})/)[1].replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]) : '') + '). کمی بعد دوباره تلاش کنید.' + (dt ? '\nجزئیات: ' + dt : ''); }
    return raw || 'خطای نامشخص';
  }

  /* ====== پیکربندی ====== */
  /* فقط برای آپلود پیوست در درایو (وقتی فضای ذخیره «گوگل درایو» است) */
  const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzrmfQBiKZUI8XPSIIF5d3TXR9iI_AK8IMWDtWEeznorPWpJN07NMUhmsfBy4cOivcarw/exec";

  // لینک فایل گوگل‌شیت / پوشهٔ درایو — آدرس را داخل گیومه بگذارید تا دکمهٔ پایین صفحه فعال شود
  const SHEET_URL = "";

  /* ====== آپلود پیوست به گوگل درایو ======
     ۱) کد فایل drive-upload.gs را در یک پروژهٔ Google Apps Script بگذارید.
     ۲) Deploy → New deployment → Web app → Execute as: Me، Who has access: Anyone.
     ۳) آدرس exec را در DRIVE_UPLOAD_URL و شناسهٔ پوشهٔ درایو را در DRIVE_FOLDER_ID بگذارید.
     اگر DRIVE_UPLOAD_URL خالی بماند، از همان SCRIPT_URL استفاده می‌شود. */
  const DRIVE_UPLOAD_URL = "";
  const DRIVE_FOLDER_ID  = "";
  const DRIVE_MAX_MB     = 25;

  const DRAFT_KEY = 'siteLogM.draft.v1';

  /* ====== گزارش خطا ====== */
  (function(){
    const bar = document.getElementById('errBar');
    function show(msg){
      if(!bar) return;
      bar.hidden = false;
      bar.innerHTML = '<span>ایراد فنی: <b>' + String(msg).slice(0, 160) + '</b></span>'
        + '<button type="button" id="errBarX">بستن</button>';
      const x = document.getElementById('errBarX');
      if(x) x.addEventListener('click', () => { bar.hidden = true; });
    }
    let hideT = 0;
    const showOnce = m => {
      show(m);
      clearTimeout(hideT);
      hideT = setTimeout(() => { bar.hidden = true; }, 8000);
    };
    /* «Script error.» بی هیچ نشانی، خطای اسکریپتی بیرون از برنامه است
       (پرکن خودکار iOS، افزونهٔ مرورگر، کتابخانهٔ بیرونی) و ربطی به کار
       کاربر ندارد؛ نوار قرمز برایش نشان داده نمی‌شود. */
    window.__opaqueErr = e => !!e && !e.error && !e.lineno && /^script error\.?$/i.test(String(e.message || '').trim());
    window.addEventListener('error', e => { if(window.__opaqueErr(e) || /ResizeObserver loop/i.test(String(e.message || ''))) return; showOnce(e.message || 'خطای ناشناخته'); });
    window.addEventListener('unhandledrejection', e =>
      showOnce((e.reason && e.reason.message) || 'خطا در دریافت داده'));
  })();

