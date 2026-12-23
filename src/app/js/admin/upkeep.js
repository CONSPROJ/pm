  /* ====== نگهداری سایت ======
     کارهای فنی که به اطلاعات پروژه‌ها نیاز ندارد: خطاهای برنامه، حالت نگهداری و نسخه‌های سایت (profile/old-versions.js).
     مدیر سامانه این‌ها را در «نگهداری» دارد؛ «پشتیبان فنی» فقط همین‌ها را می‌بیند. */
  const MAINT_MSG = 'سایت در حال به‌روزرسانی است؛ ثبت و ویرایش تا پایان امروز بسته است.';
  window.maintOpen = function(){
    const on = window.maintNow(), all = isTechUser(), may = all || !(on && on.all);
    const m = fxModal('maintM', 'بستن موقت سایت', 'برای روز انتقال یا تعمیر: همه سایت را می‌بینند ولی تا پایان کار چیزی ثبت نمی‌شود', '', false), B = m.querySelector('.fx-bd');
    B.innerHTML = '<div class="upk"><p class="upk-s' + (on ? ' on' : '') + '"><b>' + (on ? 'سایت بسته است' : 'سایت باز است') + '</b><span>' + (on ? esc(on.by || '') + (on.all ? '، برای همهٔ پروژه‌ها' : '، برای همین پروژه') : 'همه می‌توانند ثبت و ویرایش کنند') + '</span></p>'
      + (on ? '<p class="upk-m">' + esc(on.msg || '') + '</p>' : '<label class="upk-f"><span>پیامی که کاربران می‌بینند</span><textarea rows="3" data-upkm="1">' + MAINT_MSG + '</textarea></label>')
      + '<div class="upk-b"><small>' + (on ? (may ? 'با باز کردن، همه دوباره می‌توانند ثبت کنند.' : 'مدیر اصلی یا پشتیبان فنی آن را روشن کرده و خودشان خاموش می‌کنند.') : (all ? 'برای همهٔ پروژه‌ها بسته می‌شود؛ خودتان می‌توانید کار کنید.' : 'فقط همین پروژه بسته می‌شود؛ خودتان می‌توانید کار کنید.')) + '</small>'
      + (may ? '<button type="button"' + (on ? ' class="go"' : '') + ' data-upkgo="1">' + (on ? 'باز شود' : 'بسته شود') + '</button>' : '') + '</div></div>';
    B.onclick = async e => { const g = e.target.closest('[data-upkgo]'); if(!g) return; g.disabled = true;
      try{ await window.maintSet(!on, on ? '' : B.querySelector('[data-upkm]').value.trim()); m.remove(); shrToast(on ? 'سایت برای همه باز شد' : 'سایت برای دیگران بسته شد'); try{ window.acRepaint(); }catch(er){} }
      catch(er){ g.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(er)); } };
  };
  window.errLogOpen = function(){
    fxModal('errM', 'خطاهای برنامه', 'خطاهایی که روی گوشی یا مرورگر کاربران رخ داده و خودکار ثبت شده؛ بدون متن پیام‌ها و اطلاعات خصوصی', '<div class="upk-t"><button type="button" class="mini" data-errlog="1">تازه‌سازی</button></div><div class="bk-st" id="errLogBox"></div>', true);
    errLogPaint();
  };
  /* ====== ثبت خودکار خطاهای برنامه ======
     هر خطای اجرایی (و promise ردشده) در گوشی/مرورگر کاربران با پیام، محل (۳ سطر اول stack)، بخش، نسخه و
     دستگاه در nudges (نوع «خطای برنامه»، گیرنده «سامانه» تا در اعلان کسی نیاید) ثبت می‌شود؛ حداکثر ۵ در هر
     بار باز شدن و هر پیام تکراری فقط یک بار در روز. در «نگهداری سایت ← خطاهای برنامه» دیده می‌شود. */
  const ERR_KIND = 'خطای برنامه';
  (function(){
    let n = 0; const seen = new Set();
    const send = (msg, stack) => {
      try{
        msg = String(msg || '').replace(/\s+/g, ' ').slice(0, 220); if(!msg || /ResizeObserver loop|Script error\.?$|NetworkError|Failed to fetch|Load failed|AbortError/i.test(msg)) return;
        const key = msg.slice(0, 120); if(seen.has(key) || n >= 5) return; seen.add(key);
        let day = {}; try{ day = JSON.parse(localStorage.getItem('siteLogM.errSent') || '{}'); }catch(e){}
        const today = todayShamsi(); if(day.d !== today) day = {d: today, k: []}; if(day.k.indexOf(key) !== -1) return;
        day.k.push(key); day.k = day.k.slice(-40); try{ localStorage.setItem('siteLogM.errSent', JSON.stringify(day)); }catch(e){}
        n++;
        const st = String(stack || '').split('\n').slice(0, 4).join(' | ').replace(/https?:\/\/[^\s)]+\//g, '').slice(0, 600);
        const cur = (document.getElementById('tabBar') || {dataset:{}}).dataset.cur || '';
        const where = [cur, (window.__vm && window.__vm.mode) || '', innerWidth + 'px'].filter(Boolean).join(' · ');
        const build = (document.querySelector('meta[name="pm-build"]') || {}).content || '';
        const ua = (navigator.userAgent || '').replace(/^Mozilla\/5\.0 /, '').slice(0, 160);
        let me = ''; try{ me = activeUserName() || ''; }catch(e){}
        supaFetch('nudges', {method:'POST', body:[{date_fa: today, from_name: me || 'ناشناس', to_name: 'سامانه', kind: ERR_KIND, item_id: build || null,
          title: msg, message: JSON.stringify({s: st, w: where, b: build, u: ua}), seen: true}]}).catch(() => {});
      }catch(e){}
    };
    window.addEventListener('error', e => { if(e && e.message) send(e.message, e.error && e.error.stack || (e.filename ? e.filename + ':' + e.lineno + ':' + e.colno : '')); });
    window.addEventListener('unhandledrejection', e => { const r = e && e.reason; if(!r) return; send((r && r.message) || String(r), r && r.stack); });
    window.pmLogError = (m, st) => send(m, st);
  })();
  /* خطاها: مدیر اصلی و پشتیبان فنی از همهٔ پروژه‌ها (تابع سرور system_roles.sql)، وگرنه همین پروژه */
  async function errRows(n, since){
    const iso = since ? new Date(since).toISOString() : null;
    if(isTechUser()) try{ const R = await supaRpc('pm_app_errors', {p_since: iso, p_limit: n}); if(Array.isArray(R)) return R; }catch(e){}
    return await supaFetch('nudges?select=created_at,from_name,title,message,item_id&kind=eq.' + encodeURIComponent(ERR_KIND) + (iso ? '&created_at=gte.' + encodeURIComponent(iso) : '') + '&order=created_at.desc&limit=' + n, {prefer: 'return=representation'}) || [];
  }
  /* فهرست خطاها برای ادمین: گروه‌بندی بر اساس پیام، با شمار، کاربران، آخرین زمان و نسخه */
  async function errLogPaint(){
    const box = document.getElementById('errLogBox'); if(!box) return;
    box.innerHTML = '<div class="bk-row"><i></i><span>در حال خواندن…</span></div>';
    let R = [];
    try{ R = await errRows(400); }catch(e){ box.innerHTML = '<div class="bk-row bad"><i></i><span>خوانده نشد: ' + esc(friendlyErr(e)) + '</span></div>'; return; }
    if(!R.length){ box.innerHTML = '<div class="bk-row ok"><i></i><span>خطایی ثبت نشده ✓</span></div>'; return; }
    const G = new Map();
    R.forEach(r => { const k = String(r.title || ''); if(!G.has(k)) G.set(k, {t: k, n: 0, who: new Set(), last: r.created_at, b: r.item_id || '', m: r.message}); const g = G.get(k); g.n++; if(r.from_name) g.who.add(r.from_name); });
    const fmt = t => { try{ return toFa(new Date(t).toLocaleString('fa-IR', {month:'short', day:'numeric', hour:'2-digit', minute:'2-digit'})); }catch(e){ return ''; } };
    box.innerHTML = '<div class="el-sum">' + toFa(R.length) + ' مورد در ' + toFa(G.size) + ' خطای جدا (۴۰۰ مورد آخر)</div>'
      + Array.from(G.values()).sort((a, b) => b.n - a.n).slice(0, 40).map(g => { let d = {}; try{ d = JSON.parse(g.m || '{}'); }catch(e){}
        return '<details class="el-r"><summary><b dir="auto">' + esc(g.t) + '</b><span>' + toFa(g.n) + ' بار · ' + toFa(g.who.size) + ' نفر · آخرین ' + esc(fmt(g.last)) + '</span></summary>'
          + '<div class="el-d"><div><u>کاربران</u> ' + esc(Array.from(g.who).slice(0, 8).join('، ')) + '</div><div><u>بخش</u> ' + esc(d.w || '—') + ' · <u>نسخه</u> ' + esc(toFa(g.b || '—')) + '</div>'
          + '<div><u>دستگاه</u> <span dir="ltr">' + esc(d.u || '—') + '</span></div><pre dir="ltr">' + esc(d.s || '') + '</pre></div></details>'; }).join('');
  }
  document.addEventListener('click', e => { if(e.target.closest && e.target.closest('[data-errlog]')){ e.preventDefault(); errLogPaint(); } });
  /* شمار خطاهای برنامه در ۷ روز اخیر، برای کنسول مدیریت (هر ۱۰ دقیقه یک بار) */
  window.pmErrCount = function(){ const S = window.pmErrCount; if(S.busy || (S.at && Date.now() - S.at < 600000)) return S.v;
    S.busy = true; const since = Date.now() - 7 * 86400000;
    S.p = errRows(500, since)
      .then(R => { R = R || []; S.v = {n: R.length, g: new Set(R.map(r => r.title)).size, u: new Set(R.map(r => r.from_name)).size}; })
      .catch(() => { S.v = S.v || null; }).finally(() => { S.busy = false; S.at = Date.now(); try{ window.wsRefresh && window.wsRefresh(); }catch(e){} });
    return S.v; };
