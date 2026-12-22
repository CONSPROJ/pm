  /* ====== امنیت و پشتیبان (فقط ادمین) ======
     • وضعیت امنیت سرور: مرحلهٔ ۱ (نشست امن) و مرحلهٔ ۲ (جدول‌های بسته)
     • دانلود پشتیبان کامل: همهٔ جدول‌ها در یک فایل JSON
     • بازگردانی از همان فایل: ردیف‌های موجود با نسخهٔ فایل جایگزین و
       ردیف‌های گم‌شده اضافه می‌شوند؛ هیچ ردیفی حذف نمی‌شود. پیش از
       بازگردانی، خودکار یک پشتیبان از وضعیت فعلی گرفته می‌شود.
     رمزها در جدول بستهٔ people_auth اند و در پشتیبان نمی‌آیند. */
  const BK_I = {
    shield:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.3-7.5 9.5-4.3-1.2-7.5-4.9-7.5-9.5V6z"/><path d="M8.8 12.2l2.2 2.2 4.3-4.6"/></svg>',
    db:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"/><path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"/></svg>',
    restore:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 108-8 8.3 8.3 0 00-6 2.6L4 8.5"/><path d="M4 4v4.5h4.5"/><path d="M12 8v4l3 2"/></svg>'
  };
  const BK_APP = 'site-pm-backup';
  const bkTables = () => { const out = []; try{ DBX_TABLES.forEach(g => g[1].forEach(([t, lb]) => out.push([t, lb]))); }catch(e){} return out; };
  /* ====== ثبت خودکار خطاهای برنامه ======
     هر خطای اجرایی (و promise ردشده) در گوشی/مرورگر کاربران با پیام، محل (۳ سطر اول stack)، بخش، نسخه و
     دستگاه در nudges (نوع «خطای برنامه»، گیرنده «سامانه» تا در اعلان کسی نیاید) ثبت می‌شود؛ حداکثر ۵ در هر
     بار باز شدن و هر پیام تکراری فقط یک بار در روز. ادمین در «امنیت و پشتیبان» می‌بیند. */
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
  /* فهرست خطاها برای ادمین: گروه‌بندی بر اساس پیام، با شمار، کاربران، آخرین زمان و نسخه */
  async function errLogPaint(){
    const box = document.getElementById('errLogBox'); if(!box) return;
    box.innerHTML = '<div class="bk-row"><i></i><span>در حال خواندن…</span></div>';
    let R = [];
    try{ R = await supaFetch('nudges?select=created_at,from_name,title,message,item_id&kind=eq.' + encodeURIComponent(ERR_KIND) + '&order=created_at.desc&limit=400') || []; }catch(e){ box.innerHTML = '<div class="bk-row bad"><i></i><span>خوانده نشد: ' + esc(friendlyErr(e)) + '</span></div>'; return; }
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
    S.busy = true; const since = new Date(Date.now() - 7 * 86400000).toISOString();
    supaFetch('nudges?select=from_name,title&kind=eq.' + encodeURIComponent(ERR_KIND) + '&created_at=gte.' + encodeURIComponent(since) + '&limit=500', {prefer: 'return=representation'})
      .then(R => { R = R || []; S.v = {n: R.length, g: new Set(R.map(r => r.title)).size, u: new Set(R.map(r => r.from_name)).size}; })
      .catch(() => { S.v = S.v || null; }).finally(() => { S.busy = false; S.at = Date.now(); try{ window.wsRefresh && window.wsRefresh(); }catch(e){} });
    return S.v; };
  function bkPanelHtml(){
    setTimeout(() => { try{ errLogPaint(); }catch(e){} }, 80);
    return '<div class="bk">'
      + '<div class="bk-card"><div class="bk-h"><span class="bk-ic">' + BK_I.shield + '</span><span><b>خطاهای برنامه</b>'
      +   '<small>خطاهایی که روی گوشی یا مرورگر کاربران رخ داده، خودکار ثبت می‌شود (بی متن پیام‌ها و اطلاعات خصوصی).</small></span>'
      +   '<button type="button" class="mini" data-errlog="1">تازه‌سازی</button></div>'
      +   '<div class="bk-st" id="errLogBox"></div></div>'
      + '<div class="bk-card" id="bkStatus"><div class="bk-h"><span class="bk-ic">' + BK_I.shield + '</span><span><b>وضعیت امنیت سرور</b>'
      +   '<small>نشان می‌دهد به‌روزرسانی‌های امنیتی پایگاه‌داده اجرا شده‌اند یا نه.</small></span>'
      +   '<button type="button" class="mini" data-bkcheck="1">بررسی وضعیت</button></div>'
      +   '<div class="bk-st" id="bkStBody"><div class="bk-row"><i></i><span>برای دیدن وضعیت «بررسی وضعیت» را بزنید.</span></div></div></div>'
      + '<div class="bk-card"><div class="bk-h"><span class="bk-ic">' + BK_I.db + '</span><span><b>دانلود پشتیبان کامل</b>'
      +   '<small>همهٔ داده‌های سامانه (' + toFa(bkTables().length) + ' جدول) در یک فایل. هفته‌ای یک بار بگیرید و جایی امن، بیرون از این سایت نگه دارید. رمزها در فایل نیستند.</small></span>'
      +   '<span class="bk-btns"><button type="button" class="mini go" data-bkdown="1">' + UP_I.dl + 'پشتیبان همین پروژه</button>'
      +   ((function(){ try{ return isRootUser(); }catch(e){ return false; } })() ? '<button type="button" class="mini go" data-bkdownall="1">' + UP_I.dl + 'پشتیبان کل سامانه (همهٔ پروژه‌ها)</button>' : '') + '</span></div>'
      +   '<div class="bk-prog" id="bkDownProg" hidden></div></div>'
      + '<div class="bk-card warn"><div class="bk-h"><span class="bk-ic">' + BK_I.restore + '</span><span><b>بازگردانی از فایل پشتیبان</b>'
      +   '<small>فقط فایلی که از همین بخش دانلود شده. ردیف‌های موجود با نسخهٔ فایل جایگزین و ردیف‌های گم‌شده اضافه می‌شوند؛ چیزی پاک نمی‌شود. پیش از شروع، خودکار یک پشتیبان از وضعیت فعلی دانلود می‌شود.</small></span>'
      +   '<button type="button" class="mini" data-bkpick="1">انتخاب فایل…</button></div>'
      +   '<div id="bkRestore"></div></div>'
      + '<div class="bk-card"><div class="bk-h"><span class="bk-ic">' + BK_I.restore + '</span><span><b>سابقهٔ تغییرات</b>'
      +   '<small>هر افزودن، ویرایش و حذف (چه کسی، چه زمانی، از چه به چه) و هر ورود، خروج، رمز اشتباه و تغییر رمز با دستگاه و IP. فقط ادمین می‌بیند و پاک‌شدنی نیست.</small></span>'
      +   '<button type="button" class="mini" data-audload="1">نمایش</button></div>'
      +   '<div id="audBox"></div></div>'
      + '</div>';
  }
  /* ====== سابقهٔ تغییرات هر سند ======
     همان audit_log (تریگر پایگاه‌داده هر افزودن/ویرایش/حذف را با نام کاربر و فیلدهای عوض‌شده ثبت می‌کند)؛
     اینجا فقط ردیف‌های همین سند، با نام فارسی فیلدها و «قبلی ← تازه». */
  function docHistOpen(kind, id, title){
    const tbl = DH_TBL[kind]; if(!tbl) return;
    let m = document.getElementById('docHistM');
    if(!m){ m = document.createElement('div'); m.id = 'docHistM'; m.className = 'modal-bg'; m.hidden = true;
      m.innerHTML = '<div class="modal dh-m" role="dialog" aria-modal="true" aria-label="سابقهٔ تغییرات"><div class="modal-head"><span class="dh-ht"><b>سابقهٔ تغییرات</b><small></small></span><button type="button" class="x" data-dhx aria-label="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div><div class="modal-body dh-body"></div></div>';
      document.body.appendChild(m);
      m.addEventListener('click', e => { if(e.target === m || e.target.closest('[data-dhx]')) m.hidden = true; });
      document.addEventListener('keydown', e => { if(e.key === 'Escape' && !m.hidden) m.hidden = true; }); }
    m.querySelector('.dh-ht small').textContent = (KIND_LABEL[kind] || '') + (title ? ' · ' + title : '');
    const body = m.querySelector('.dh-body'); body.innerHTML = '<div class="empty">در حال خواندن سابقه…</div>'; m.hidden = false;
    const lab = {}; try{ Object.entries(SUPA_MAP[tbl] || {}).forEach(([fa, col]) => { if(!lab[col]) lab[col] = fa; }); }catch(e){}
    const LB = Object.assign({revs:'ویرایش‌ها', updated_at:'', created_at:'زمان ثبت'}, lab);
    const val = v => { if(v == null || v === '') return '<i>خالی</i>'; if(typeof v === 'object') return '<i>(ساختار داده)</i>'; let t = String(v); if(/^\s*[\[{]/.test(t)) return '<i>(ساختار داده)</i>'; if(/^https?:|^s3b?:/.test(t)) t = t.split(/\n/).length + ' پیوست'; return esc(toFa(t.length > 140 ? t.slice(0, 140) + '…' : t)); };
    const fmt = t => { try{ return toFa(new Date(t).toLocaleString('fa-IR', {year:'numeric', month:'short', day:'numeric', hour:'2-digit', minute:'2-digit'})); }catch(e){ return ''; } };
    supaFetch('audit_log?select=at,who,op,data&tbl=eq.' + encodeURIComponent(tbl) + '&row_id=eq.' + encodeURIComponent(id) + '&order=at.desc&limit=200', {prefer:'return=representation'}).then(R => {
      R = R || [];
      if(!R.length){ body.innerHTML = '<div class="empty">برای این سند سابقه‌ای ثبت نشده (سابقه از زمان فعال شدن ثبت تغییرات در سرور نگه داشته می‌شود).</div>'; return; }
      body.innerHTML = '<ol class="dh-tl">' + R.map(r => { const op = AUD_OP[r.op] || [r.op, '']; const d = r.data || {};
        let rows = '';
        if(r.op === 'UPDATE') rows = Object.keys(d).filter(k => LB[k] !== '').map(k => { const pair = Array.isArray(d[k]) ? d[k] : [null, d[k]];
          return '<li><u>' + esc(LB[k] || k) + '</u><span class="dh-o">' + val(pair[0]) + '</span><b>←</b><span class="dh-n">' + val(pair[1]) + '</span></li>'; }).join('');
        else if(r.op === 'INSERT') rows = '<li class="dh-note">سند ساخته شد</li>';
        else if(r.op === 'DELETE') rows = '<li class="dh-note">سند حذف شد</li>';
        const canRev = r.op === 'UPDATE' && Object.keys(d).some(k => !/^(updated_at|created_at|id)$/.test(k));
        return '<li class="dh-e t-' + op[1] + '"><div class="dh-eh"><span class="dh-op">' + esc(op[0]) + '</span><b>' + esc(r.who || 'سامانه') + '</b><small>' + esc(fmt(r.at)) + '</small>'
          + (canRev ? '<button type="button" class="dh-rev" data-dhrev="' + R.indexOf(r) + '" title="مقدارهای پیش از این ویرایش دوباره ثبت می‌شود">بازگردانی</button>' : '') + '</div>' + (rows ? '<ul class="dh-ch">' + rows + '</ul>' : '') + '</li>'; }).join('') + '</ol>';
      /* بازگردانی یک ویرایش — مقدار «قبلی» همهٔ ستون‌های همان ویرایش دوباره نوشته می‌شود (خودش هم در سابقه ثبت می‌شود) */
      body.onclick = async ev => { const bt = ev.target.closest && ev.target.closest('[data-dhrev]'); if(!bt) return; ev.preventDefault(); ev.stopPropagation();
        const r = R[+bt.dataset.dhrev]; if(!r || !r.data) return;
        const cols = Object.keys(r.data).filter(k => !/^(updated_at|created_at|id)$/.test(k)); if(!cols.length) return;
        const names = cols.map(k => LB[k] || k).filter(Boolean);
        if(!(await askConfirm('بازگردانی این ویرایش', 'این فیلدها به مقدار پیش از ویرایش «' + (r.who || 'سامانه') + '» (' + fmt(r.at) + ') برمی‌گردند:\n\n' + names.join('، ') + '\n\nاگر بعد از آن ویرایش، همین فیلدها دوباره عوض شده باشند، آن تغییرهای بعدی هم کنار می‌روند.', 'بازگردانی'))) return;
        const body2 = {}; cols.forEach(k => { const pair = Array.isArray(r.data[k]) ? r.data[k] : [null, r.data[k]]; body2[k] = pair[0] == null ? null : pair[0]; });
        bt.disabled = true; bt.textContent = '…';
        try{
          await supaFetch(tbl + '?id=eq.' + encodeURIComponent(id), {method:'PATCH', body: body2});
          try{ const row = admRowById(id, kind); if(row){ const fa = {}; Object.entries(SUPA_MAP[tbl] || {}).forEach(([f, c]) => { if(!(c in fa)) fa[c] = f; }); cols.forEach(c => { const f = fa[c]; if(f) try{ setCell(row, f, body2[c] == null ? '' : (typeof body2[c] === 'object' ? JSON.stringify(body2[c]) : body2[c])); }catch(er){} }); } }catch(er){}
          try{ if(typeof applyAdminFilters === 'function') applyAdminFilters(); }catch(er){}
          try{ window.deckRefill && window.deckRefill(); }catch(er){}
          try{ if(typeof loadAdmin === 'function') setTimeout(() => { try{ loadAdmin(); }catch(er){} }, 300); }catch(er){}
          try{ shrToast('بازگردانی شد'); }catch(er){}
          docHistOpen(kind, id, title);
        }catch(er){ bt.disabled = false; bt.textContent = 'بازگردانی'; showDialog('err', 'بازگردانی نشد', friendlyErr(er)); }
      };
    }).catch(e => { body.innerHTML = '<div class="empty">سابقه خوانده نشد: ' + esc(friendlyErr(e)) + '</div>'; });
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-dochist]'); if(!b) return; e.preventDefault(); e.stopPropagation(); const [k, id] = b.dataset.dochist.split('|'); docHistOpen(k, id, b.dataset.dochistT || ''); }, true);
  /* ====== سابقهٔ تغییرات (audit_log) ====== */
  const AUD_OP = {INSERT:['افزودن','ok'], UPDATE:['ویرایش','sky'], DELETE:['حذف','bad'],
    LOGIN:['ورود','ok'], LOGOUT:['خروج',''], LOGIN_FAIL:['رمز اشتباه','bad'], LOCKED:['قفل حساب','bad'],
    PASS_CHANGE:['تغییر رمز','sky'], PASS_RESET:['بازنشانی رمز','sky']};
  /* نام دستگاه و مرورگر از user-agent، کوتاه و خوانا */
  function audDevice(ua){
    ua = String(ua || ''); if(!ua) return '';
    const os = /iPhone/.test(ua) ? 'آیفون' : /iPad/.test(ua) ? 'آیپد' : /Android/.test(ua) ? 'اندروید' : /Windows/.test(ua) ? 'ویندوز' : /Mac OS X|Macintosh/.test(ua) ? 'مک' : /Linux/.test(ua) ? 'لینوکس' : 'دستگاه';
    const br = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /SamsungBrowser/.test(ua) ? 'Samsung' : /CriOS|Chrome\//.test(ua) ? 'Chrome' : /FxiOS|Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : '';
    return os + (br ? ' · ' + br : '');
  }
  const AUD_SKIP = /^(id|created_at|updated_at|stage_log|rvStageLog|revs)$/;
  let audRows = [];
  function audTitle(r){
    const d = r.data || {};
    const v = k => { const x = d[k]; return Array.isArray(x) ? x[1] : x; };
    if(r.tbl === 'auth') return r.who || '—';
    /* ردیف‌های lists (بخش‌های تازه): مقدار «شناسه¦JSON» است؛ عنوان خوانا از خود JSON */
    if(r.tbl === 'lists'){ const raw = String(v('value') || ''), i = raw.indexOf('¦');
      if(i > 0){ try{ const o = JSON.parse(raw.slice(i + 1)) || {}; const t = o.title || o.t || o.name || o.subject || o.desc || o.act || o.note || o.item || o.material;
        return String([o.no ? '#' + o.no : '', t || raw.slice(0, i)].filter(Boolean).join(' ')).slice(0, 80); }catch(e){} }
      return raw.slice(0, 80); }
    return String(v('title') || v('subject') || v('contract_name') || v('name') || v('value') || v('activity') || v('contractor') || r.row_id || '').slice(0, 80);
  }
  function audPaint(){
    const box = document.getElementById('audBox'); if(!box) return;
    const fw = (document.getElementById('audWho') || {}).value || '', ft = (document.getElementById('audTbl') || {}).value || '';
    const L = Object.fromEntries(bkTables().concat([['people','کاربران'],['lists','فهرست‌ها'],['auth','ورود و خروج']]));
    const who = Array.from(new Set(audRows.map(r => r.who || '—')));
    const tbls = Array.from(new Set(audRows.map(r => r.tbl)));
    const rows = audRows.filter(r => (!fw || (r.who || '—') === fw) && (!ft || r.tbl === ft));
    box.innerHTML = '<div class="aud-f"><select id="audWho"><option value="">همهٔ افراد</option>' + who.map(w => '<option' + (w === fw ? ' selected' : '') + '>' + esc(w) + '</option>').join('') + '</select>'
      + '<select id="audTbl"><option value="">همهٔ بخش‌ها</option>' + (tbls.indexOf('auth') === -1 ? '<option value="auth"' + (ft === 'auth' ? ' selected' : '') + '>ورود و خروج</option>' : '') + tbls.map(t => '<option value="' + esc(t) + '"' + (t === ft ? ' selected' : '') + '>' + esc(L[t] || t) + '</option>').join('') + '</select></div>'
      + (rows.length ? '<div class="aud-l">' + rows.map(r => {
          const op = AUD_OP[r.op] || [r.op, ''];
          const dt = new Date(r.at);
          let when = ''; try{ when = dt.toLocaleDateString('fa-IR') + ' · ' + dt.toLocaleTimeString('fa-IR', {hour:'2-digit', minute:'2-digit'}); }catch(e){}
          if(r.tbl === 'auth'){
            const d = r.data || {};
            const extra = [audDevice(d.ua), d.ip ? 'IP ' + d.ip : '', d.by ? 'توسط ' + d.by : '', d.n ? 'تلاش ' + toFa(d.n) + ' از ۵' : ''].filter(Boolean).join(' · ');
            return '<div class="aud-r"><span class="aud-op ' + op[1] + '">' + op[0] + '</span><span class="aud-m"><b>' + esc(r.who || '—') + '</b>'
              + '<small>' + esc(when) + (extra ? ' · ' + esc(extra) : '') + '</small></span></div>';
          }
          const ch = r.op === 'UPDATE' ? Object.keys(r.data || {}).filter(k => !AUD_SKIP.test(k)).slice(0, 6).map(k => {
              const a = (r.data[k] || [])[0], b = (r.data[k] || [])[1];
              const f = x => x == null || x === '' ? '—' : String(typeof x === 'object' ? JSON.stringify(x) : x).slice(0, 60);
              return '<span class="aud-c"><u>' + esc(k) + '</u> ' + esc(f(a)) + ' ← ' + esc(f(b)) + '</span>';
            }).join('') : '';
          return '<div class="aud-r"><span class="aud-op ' + op[1] + '">' + op[0] + '</span><span class="aud-m"><b>' + esc(audTitle(r) || '—') + '</b>'
            + '<small>' + esc(r.tbl === 'lists' ? (function(){ const d = r.data || {}, k = Array.isArray(d.kind) ? d.kind[1] || d.kind[0] : d.kind; return k || 'فهرست‌ها'; })() : (L[r.tbl] || r.tbl)) + ' · ' + esc(r.who || 'نامشخص (بیرون از سایت)') + ' · ' + esc(when) + '</small>' + (ch ? '<span class="aud-cs">' + ch + '</span>' : '') + '</span></div>';
        }).join('') + '</div>' : '<div class="bk-prog">موردی نیست.</div>')
      + (audRows.length ? '<div style="display:flex;justify-content:center;gap:8px;margin:12px 0 4px"><small style="color:var(--muted);align-self:center">' + toFa(rows.length) + ' مورد · از ' + esc((function(){ try{ return new Date(audRows[audRows.length - 1].at).toLocaleDateString('fa-IR'); }catch(e){ return ''; } })()) + '</small><button type="button" class="mini" data-audload="1" data-audmore="1">قدیمی‌ترها</button></div>' : '');
  }
  document.addEventListener('change', e => { if(e.target && (e.target.id === 'audWho' || e.target.id === 'audTbl')) audPaint(); });
  document.addEventListener('click', async e => {
    const b = e.target.closest && e.target.closest('[data-audload]');
    if(!b) return;
    const box = document.getElementById('audBox'); if(!box) return;
    b.disabled = true; box.innerHTML = '<div class="bk-prog">در حال دریافت…</div>';
    try{
      const more = b.hasAttribute('data-audmore') && audRows.length;
      const old = more ? audRows[audRows.length - 1].at : null, lt = old ? '&at=lt.' + encodeURIComponent(old) : '';
      const [a1, a2] = await Promise.all([
        supaFetch('audit_log?select=*&tbl=neq.auth&order=at.desc&limit=1000' + lt, {prefer:'return=representation'}),
        supaFetch('audit_log?select=*&tbl=eq.auth&order=at.desc&limit=300' + lt, {prefer:'return=representation'}).catch(() => [])]);
      audRows = (more ? audRows : []).concat(a1 || [], a2 || []).sort((x, y) => String(y.at).localeCompare(String(x.at)));
      audPaint();
    }catch(er){
      box.innerHTML = '<div class="bk-prog bad">' + (er && er.status === 404 ? 'سابقهٔ تغییرات هنوز فعال نشده؛ مرحلهٔ ۴ امنیت را اجرا کنید.' : 'دریافت نشد: ' + esc(friendlyErr(er))) + '</div>';
    }
    b.disabled = false;
  });
  function bkRow(ok, txt, sub){
    return '<div class="bk-row ' + (ok === true ? 'ok' : ok === false ? 'bad' : '') + '"><i></i><span><b>' + txt + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span></div>';
  }
  async function bkStatusPaint(){
    const box = document.getElementById('bkStBody'); if(!box) return;
    box.innerHTML = bkRow(null, 'در حال بررسی…');
    const w = await window.pmWhoami();
    const me = activeUserName();
    let h = '';
    if(!w || !w.v){
      h += bkRow(false, 'مرحلهٔ ۱ (نشست امن) اجرا نشده', 'فایل security_phase1.sql را در Supabase ← SQL Editor اجرا کنید، بعد از سایت خارج و دوباره وارد شوید.');
      h += bkRow(false, 'جدول‌ها برای همه بازند', 'بعد از مرحلهٔ ۱، مرحلهٔ ۲ را اجرا کنید.');
    }else{
      h += bkRow(true, 'مرحلهٔ ۱ اجرا شده؛ تابع‌های رمز فقط برای ادمین');
      h += (w.name && nameKey(w.name) === nameKey(me))
        ? bkRow(true, 'نشست امن کار می‌کند ✓', 'سرور شما را «' + esc(w.name) + '»' + (w.admin ? ' (ادمین)' : '') + ' می‌شناسد.')
        : bkRow(false, 'سرور این نشست را نمی‌شناسد', 'یک بار از سایت خارج و دوباره وارد شوید، بعد دوباره بررسی کنید.');
      h += w.locked
        ? bkRow(true, 'مرحلهٔ ۲ اجرا شده؛ جدول‌ها بسته‌اند', 'بدون ورود چیزی خوانده یا نوشته نمی‌شود و پیام خصوصی را فقط فرستنده و گیرنده می‌بینند.')
        : bkRow(false, 'مرحلهٔ ۲ هنوز اجرا نشده؛ جدول‌ها برای همه بازند',
            (w.name && nameKey(w.name) === nameKey(me)) ? 'آماده است: اول «دانلود پشتیبان» بزنید، بعد security_phase2.sql را اجرا کنید.' : 'اول باید «نشست امن» سبز شود.');
    }

      /* بررسی‌های بعدی: گزارش کار سرور، دسترسی سند به سند، پشتیبان، تعداد ادمین‌ها و ورودهای ناموفق */
      const probe = async (fn) => { try{ await fn(); return true; }catch(e){ return /404|PGRST20[12]|does not exist|Could not find/i.test(String(e && e.message || e)) ? false : null; } };
      const audOk = await probe(() => supaFetch('audit_log?select=id&limit=1', {prefer: 'return=representation'}));
      h += audOk ? bkRow(true, 'گزارش کار سرور فعال است', 'هر تغییر با نام انجام‌دهنده در سرور ثبت می‌شود.' + ' برای پوشش همهٔ جدول‌ها audit_all.sql هم باید اجرا شده باشد.')
        : bkRow(false, 'گزارش کار سرور فعال نیست', 'security_phase4.sql و سپس audit_all.sql را اجرا کنید.');
      const docOk = await probe(() => supaFetch('rpc/pm_can', {method: 'POST', body: {k: 'doc.read', def_lv: [1], def_roles: []}}));
      h += docOk ? bkRow(true, 'دسترسی سند به سند در سرور اعمال می‌شود', 'صورت وضعیت و قرارداد فقط برای کسانی که اجازه دارند از سرور فرستاده می‌شود.')
        : bkRow(false, 'دسترسی سند به سند فقط در مرورگر است', 'security_docs.sql را اجرا کنید تا سرور هم آن را اعمال کند (پیش از آن پشتیبان بگیرید).');
      const posOk = await probe(() => supaFetch('rpc/pm_pos_admin', {method: 'POST', body: {}}));
      h += posOk ? bkRow(true, 'صفحهٔ «دسترسی‌ها» روی سرور هم اعمال می‌شود', 'درجهٔ هر سمت و بالادستِ هر بخش را سرور هم می‌شناسد.')
        : bkRow(false, 'درجهٔ سمت‌ها و بالادست‌ها فقط در مرورگر است', 'access_positions.sql را اجرا کنید تا سرور هم از صفحهٔ «دسترسی‌ها» پیروی کند.');
      try{ const S = (window.pmSecState && window.pmSecState()) || {}; const ago = S.bk && S.bk.d ? daysSince(S.bk.d) : null;
        h += ago == null ? bkRow(false, 'هنوز پشتیبانی ثبت نشده', 'از همین صفحه «دانلود پشتیبان» بزنید و فایل را بیرون از سرور نگه دارید.')
          : bkRow(ago <= 1, 'آخرین پشتیبان ' + (ago === 0 ? 'امروز' : toFa(ago) + ' روز پیش'), ago > 1 ? 'دست‌کم هر روز یک پشتیبان بگیرید.' : '');
        if(S.fail) h += bkRow(S.fail < 5, toFa(S.fail) + ' ورود ناموفق در ۲۴ ساعت اخیر', S.lock ? toFa(S.lock) + ' حساب قفل شد' : ''); }catch(e){}
      try{ const A = Array.from(new Set((ADMIN_USERS || []).concat((peopleRows || []).filter(p => p && p.active !== false && +p.level === 1).map(p => p.name))));
        h += bkRow(A.length <= 2, toFa(A.length) + ' مدیر سامانه', A.length > 2 ? 'تعداد ادمین‌ها را کم نگه دارید: ' + esc(A.join('، ')) : esc(A.join('، '))); }catch(e){}
      try{ const P = (peopleRows || []).filter(p => p && p.active !== false && p.must_change); if(P.length) h += bkRow(null, toFa(P.length) + ' نفر هنوز رمز اولیه را عوض نکرده‌اند', esc(P.map(p => p.name).slice(0, 8).join('، '))); }catch(e){}
    box.innerHTML = h;
  }
  /* همهٔ ردیف‌های یک جدول، صفحه‌به‌صفحه و با ترتیب ثابت */
  async function bkFetchTable(t, onRows, pid){
    const H = pid ? {headers: {'x-pm-project': pid}} : {};
    const first = await supaFetch(t + '?select=*&limit=1', Object.assign({prefer:'return=representation'}, H)) || [];
    const keys = first[0] ? Object.keys(first[0]) : [];
    const ord = keys.indexOf('id') !== -1 ? 'id' : t === 'lists' ? 'kind,value' : keys.indexOf('name') !== -1 ? 'name' : (keys.indexOf('created_at') !== -1 ? 'created_at' : '');
    const rows = [];
    for(let off = 0; off < 500000; off += 1000){
      const part = await supaFetch(t + '?select=*' + (ord ? '&order=' + ord : '') + '&limit=1000&offset=' + off, Object.assign({prefer:'return=representation'}, H)) || [];
      rows.push.apply(rows, part);
      if(onRows) onRows(rows.length);
      if(part.length < 1000) break;
    }
    return rows;
  }
  function bkSave(obj, tag){
    const p = faParts(todayShamsi()) || [];
    const d = new Date();
    const nm = 'pm-backup' + (tag ? '-' + tag : '') + '-' + toEn(String(p[0] || '')) + '-' + toEn(String(p[1] || '')).padStart(2, '0') + '-' + toEn(String(p[2] || '')).padStart(2, '0')
      + '-' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0') + '.json';
    const blob = new Blob([JSON.stringify(obj)], {type:'application/json'});
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nm;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    return {name: nm, size: blob.size};
  }
  /* پشتیبان کل سامانه (فقط مدیر اصلی): هر پروژه با سرآیند خودش خوانده می‌شود؛ ردیف‌های مشترک (حساب‌ها، دسترسی‌ها، ثبت پروژه‌ها) یک بار */
  async function bkExportAll(prog){
    const P = (window.pjAllList ? window.pjAllList() : []).map(p => ({id: p.id, name: p.name || p.id}));
    const T = bkTables(), out = {app: BK_APP, v: 2, scope: 'all', created_at: new Date().toISOString(), created_fa: todayShamsi(), by: activeUserName(), projects: {}, errors: []};
    const seen = new Set();
    for(let pi = 0; pi < P.length; pi++){
      const pj = P[pi], tabs = {};
      for(let i = 0; i < T.length; i++){
        const [t, lb] = T[i];
        try{ const rows = await bkFetchTable(t, n => prog && prog(pj.name + ' — ' + lb + ' · ' + toFa(n) + ' ردیف (پروژهٔ ' + toFa(pi + 1) + ' از ' + toFa(P.length) + ')'), pj.id);
          /* ردیف‌های مشترک بین پروژه‌ها (project_id = *) و جدول‌های بی‌پروژه فقط در اولین پروژه */
          tabs[t] = rows.filter(r => { const g = !('project_id' in r) || r.project_id === '*'; if(!g) return true; const k = t + '|' + JSON.stringify(r.id != null ? r.id : [r.kind, r.value, r.name]); if(seen.has(k)) return false; seen.add(k); return true; })
            .map(r => { const o = {}; Object.keys(r).forEach(k => { if(!DBX_SECRET.test(k)) o[k] = r[k]; }); return o; }); }
        catch(e){ out.errors.push(pj.name + ' / ' + lb + ': ' + friendlyErr(e)); }
      }
      out.projects[pj.id] = {name: pj.name, tables: tabs};
    }
    return out;
  }
  async function bkExport(prog){
    const T = bkTables(), out = {app: BK_APP, v: 1, created_at: new Date().toISOString(), created_fa: todayShamsi(), by: activeUserName(), tables: {}};
    const errs = [];
    for(let i = 0; i < T.length; i++){
      const [t, lb] = T[i];
      try{
        const rows = await bkFetchTable(t, n => prog && prog(lb + ' · ' + toFa(n) + ' ردیف (' + toFa(i + 1) + ' از ' + toFa(T.length) + ')'));
        /* هیچ ستون رمز یا کلیدی (اگر هنوز جایی مانده باشد) وارد فایل نمی‌شود */
        out.tables[t] = rows.map(r => { const o = {}; Object.keys(r).forEach(k => { if(!DBX_SECRET.test(k)) o[k] = r[k]; }); return o; });
      }
      catch(e){ errs.push(lb + ': ' + friendlyErr(e)); }
    }
    out.errors = errs;
    return out;
  }
  document.addEventListener('click', async e => {
    if(e.target.closest && e.target.closest('[data-bkcheck]')){ bkStatusPaint(); return; }
    const da = e.target.closest && e.target.closest('[data-bkdownall]');
    if(da){
      let r = false; try{ r = isRootUser(); }catch(er){} if(!r){ showDialog('warn', 'دسترسی ندارید', 'پشتیبان کل سامانه فقط برای مدیر اصلی است.'); return; }
      const pg = document.getElementById('bkDownProg'); da.disabled = true; pg.hidden = false; pg.className = 'bk-prog';
      try{ const data = await bkExportAll(t => { pg.textContent = 'در حال خواندن: ' + t; });
        const n = Object.values(data.projects).reduce((a, p) => a + Object.values(p.tables).reduce((b, r) => b + r.length, 0), 0);
        const f = bkSave(data, 'all');
        pg.className = 'bk-prog ' + (data.errors.length ? 'bad' : 'ok');
        pg.textContent = (data.errors.length ? 'بخشی خوانده نشد: ' + data.errors.slice(0, 4).join('، ') + ' — ' : '✓ ') + toFa(Object.keys(data.projects).length) + ' پروژه، ' + toFa(n) + ' ردیف در «' + f.name + '» (' + fmtMB(f.size) + ') ذخیره شد.';
        try{ localStorage.setItem('siteLogM.bkLast', JSON.stringify({at: Date.now(), fa: todayShamsi(), n, all: 1})); }catch(e2){}
      }catch(er){ pg.className = 'bk-prog bad'; pg.textContent = 'پشتیبان گرفته نشد: ' + friendlyErr(er); }
      da.disabled = false; return;
    }
    const dn = e.target.closest && e.target.closest('[data-bkdown]');
    if(dn){
      if(!isAdminUser()){ showDialog('warn', 'دسترسی ندارید', 'پشتیبان‌گیری فقط برای ادمین است.'); return; }
      const pg = document.getElementById('bkDownProg');
      dn.disabled = true; pg.hidden = false; pg.className = 'bk-prog';
      try{
        const data = await bkExport(t => { pg.textContent = 'در حال خواندن: ' + t; });
        const n = Object.values(data.tables).reduce((a, r) => a + r.length, 0);
        const f = bkSave(data);
        pg.className = 'bk-prog ' + (data.errors.length ? 'bad' : 'ok');
        pg.textContent = (data.errors.length ? 'بخشی خوانده نشد: ' + data.errors.join('، ') + ' — ' : '✓ ')
          + toFa(n) + ' ردیف از ' + toFa(Object.keys(data.tables).length) + ' جدول در «' + f.name + '» (' + fmtMB(f.size) + ') ذخیره شد.';
        try{ localStorage.setItem('siteLogM.bkLast', JSON.stringify({at: Date.now(), fa: todayShamsi(), n})); }catch(e2){}
      }catch(er){ pg.className = 'bk-prog bad'; pg.textContent = 'پشتیبان گرفته نشد: ' + friendlyErr(er); }
      dn.disabled = false;
      return;
    }
    if(e.target.closest && e.target.closest('[data-bkpick]')){
      if(!isAdminUser()){ showDialog('warn', 'دسترسی ندارید', 'بازگردانی فقط برای ادمین است.'); return; }
      let inp = document.getElementById('bkFile');
      if(!inp){ inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json'; inp.id = 'bkFile'; inp.hidden = true; document.body.appendChild(inp); }
      inp.onchange = async () => { const f = inp.files && inp.files[0]; inp.value = ''; if(f) bkLoadFile(f); };
      inp.click();
      return;
    }
    const go = e.target.closest && e.target.closest('[data-bkgo]');
    if(go) bkRestoreRun(go);
    if(e.target.closest && e.target.closest('[data-bkcancel]')){ const b = document.getElementById('bkRestore'); if(b) b.innerHTML = ''; bkPending = null; }
  });
  let bkPending = null;
  async function bkLoadFile(f){
    const box = document.getElementById('bkRestore'); if(!box) return;
    let data = null;
    try{ data = JSON.parse(await f.text()); }catch(e){}
    if(window.bkIsEnc && window.bkIsEnc(data)){ const pt = await window.bkOpenEnc(data); if(!pt) return; try{ data = JSON.parse(pt); }catch(e){ data = null; } }
    /* پشتیبان کل سامانه: بخش همین پروژه بازگردانده می‌شود (برای پروژهٔ دیگر، اول وارد همان پروژه شوید) */
    if(data && data.app === BK_APP && data.scope === 'all' && data.projects){ const cur = (function(){ try{ return localStorage.getItem('siteLogM.project.v1') || 'p1'; }catch(e){ return 'p1'; } })(), pp = data.projects[cur];
      if(!pp){ box.innerHTML = '<div class="bk-prog bad">این پشتیبان، بخشی برای این پروژه ندارد. پروژه‌های داخل فایل: ' + esc(Object.values(data.projects).map(x => x.name).join('، ')) + '</div>'; return; }
      data = Object.assign({}, data, {tables: pp.tables}); }
    const known = new Set(bkTables().map(x => x[0]));
    if(!data || data.app !== BK_APP || !data.tables || typeof data.tables !== 'object'){
      box.innerHTML = '<div class="bk-prog bad">این فایل، پشتیبانِ همین سامانه نیست یا خراب است.</div>';
      return;
    }
    const T = Object.keys(data.tables).filter(t => known.has(t) && Array.isArray(data.tables[t]));
    bkPending = {data, T};
    const lb = Object.fromEntries(bkTables());
    box.innerHTML = '<div class="bk-sum"><div class="bk-meta">پشتیبانِ <b>' + esc(data.created_fa || '') + '</b>' + (data.by ? ' · گرفته‌شده توسط ' + esc(data.by) : '') + '</div>'
      + '<div class="bk-tbl">' + T.map(t => '<span><u>' + esc(lb[t] || t) + '</u><b>' + toFa(data.tables[t].length) + '</b></span>').join('') + '</div>'
      + '<label class="bk-conf"><span>برای تأیید، کلمهٔ <b>بازگردانی</b> را بنویسید:</span><input type="text" id="bkConfirm" autocomplete="off"></label>'
      + '<div class="bk-acts"><button type="button" class="mini" data-bkcancel="1">انصراف</button><button type="button" class="mini danger" data-bkgo="1">شروع بازگردانی</button></div>'
      + '<div class="bk-prog" id="bkResProg" hidden></div></div>';
  }
  function bkConflictOf(t, rows){
    const k = rows[0] ? Object.keys(rows[0]) : [];
    if(t === 'lists') return 'kind,value';
    if(k.indexOf('id') !== -1) return 'id';
    if(t === 'people') return 'name';
    return '';
  }
  async function bkRestoreRun(btn){
    if(!bkPending || !isAdminUser()) return;
    const cf = document.getElementById('bkConfirm');
    if(!cf || cf.value.trim() !== 'بازگردانی'){ showDialog('warn', 'تأیید نشد', 'برای شروع، کلمهٔ «بازگردانی» را دقیق بنویسید.'); return; }
    const pg = document.getElementById('bkResProg');
    btn.disabled = true; pg.hidden = false; pg.className = 'bk-prog';
    try{
      pg.textContent = 'گرفتن پشتیبان از وضعیت فعلی…';
      const cur = await bkExport(t => { pg.textContent = 'پشتیبان از وضعیت فعلی: ' + t; });
      bkSave(cur, 'before-restore');
    }catch(er){
      pg.className = 'bk-prog bad'; pg.textContent = 'پشتیبان وضعیت فعلی گرفته نشد؛ بازگردانی انجام نشد. ' + friendlyErr(er);
      btn.disabled = false; return;
    }
    const lb = Object.fromEntries(bkTables());
    const done = [], fail = [];
    for(const t of bkPending.T){
      const rows = bkPending.data.tables[t] || [];
      if(!rows.length){ done.push(lb[t] + ': ۰'); continue; }
      const oc = bkConflictOf(t, rows);
      if(!oc){ fail.push((lb[t] || t) + ': کلید ردیف‌ها مشخص نیست'); continue; }
      let n = 0, bad = '';
      for(let i = 0; i < rows.length; i += 300){
        pg.textContent = 'بازگردانی ' + (lb[t] || t) + ' · ' + toFa(Math.min(rows.length, i + 300)) + ' از ' + toFa(rows.length);
        try{
          await supaFetch(t + '?on_conflict=' + encodeURIComponent(oc), {method:'POST',
            headers:{'Prefer':'resolution=merge-duplicates,return=minimal'}, body: rows.slice(i, i + 300)});
          n += Math.min(300, rows.length - i);
        }catch(er){ bad = friendlyErr(er); }
      }
      (bad ? fail : done).push((lb[t] || t) + ': ' + toFa(n) + ' از ' + toFa(rows.length) + (bad ? ' — ' + bad : ''));
    }
    pg.className = 'bk-prog ' + (fail.length ? 'bad' : 'ok');
    pg.innerHTML = (fail.length ? '<b>بخشی بازگردانی نشد</b><br>' + fail.map(esc).join('<br>') + '<br>' : '<b>✓ بازگردانی انجام شد</b><br>')
      + done.map(esc).join('<br>');
    try{ clearNetCache(); }catch(e){}
    btn.disabled = false;
  }

