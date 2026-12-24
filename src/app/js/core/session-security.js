  /* ====== امنیت: خروج خودکار پس از بی‌کاری، هشدار ورود ناموفق، یادآور پشتیبان ====== */
  const SEC_KIND = 'امنیت سامانه', BKR_KIND = 'پشتیبان سامانه';
  const sec = {idle: 0, raw: ''};
  function secLoad(lists){ const v = ((lists && lists[SEC_KIND]) || []).slice(-1)[0] || ''; sec.raw = v; try{ const o = JSON.parse(v || '{}'); sec.idle = Math.max(0, +o.idle || 0); sec.autoBk = !!o.autoBk; }catch(e){ sec.idle = 0; sec.autoBk = false; } secBox(); try{ bkCloudPaint(); }catch(e){} }
  async function secSave(patch){
    const o = Object.assign({idle: sec.idle, autoBk: !!sec.autoBk}, patch, {by: activeUserName(), d: todayShamsi()}), raw = JSON.stringify(o);
    await listsSwap(SEC_KIND, null, [raw]);
    sec.raw = raw; sec.idle = o.idle; sec.autoBk = o.autoBk; try{ clearNetCache(); }catch(err){}
  }
  const SEC_ACT = 'siteLogM.lastAct';
  const secTouch = () => { try{ localStorage.setItem(SEC_ACT, String(Date.now())); }catch(e){} };
  ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(ev => document.addEventListener(ev, () => { if(!secTouch.t || Date.now() - secTouch.t > 15000){ secTouch.t = Date.now(); secTouch(); } }, {passive: true, capture: true}));
  secTouch();
  setInterval(() => {
    if(!sec.idle || !currentUser) return;
    let last = 0; try{ last = +localStorage.getItem(SEC_ACT) || 0; }catch(e){}
    if(last && Date.now() - last > sec.idle * 60000){
      try{ secTouch(); applyUser(''); document.querySelectorAll('.modal-bg').forEach(m => { m.hidden = true; }); openUserModal(); }catch(e){}
      setTimeout(() => { try{ showDialog('warn', 'خروج خودکار', 'به‌خاطر ' + toFa(sec.idle) + ' دقیقه بی‌کاری، برای امنیت از حساب خارج شدید. دوباره وارد شوید.'); }catch(e){} }, 300);
    }
  }, 30000);
  /* تنظیم در بخش «امنیت و پشتیبان» مدیریت کاربران */
  function secBox(){
    const host = document.getElementById('secIdleBox'); if(!host) return;
    host.innerHTML = '<div class="bk-h"><span class="ict bk-ic">' + BK_I.shield + '</span><span class="bk-tx"><b>خروج خودکار پس از بی‌کاری</b><small>اگر کسی مدتی با سامانه کار نکند، روی همهٔ دستگاه‌ها خودکار خارج می‌شود (برای گوشی‌ها و رایانه‌های مشترک).</small></span></div>'
      + '<div class="wh-seg sec-seg">' + [[0,'خاموش'],[15,'۱۵ دقیقه'],[30,'۳۰ دقیقه'],[60,'۱ ساعت'],[240,'۴ ساعت']].map(([v, t]) => '<button type="button" data-secidle="' + v + '" class="' + (sec.idle === v ? 'on' : '') + '">' + t + '</button>').join('') + '</div>';
  }
  new MutationObserver(() => { const h = document.getElementById('bkStatus'); if(h && !document.getElementById('secIdleBox')){ h.insertAdjacentHTML('afterend', '<div class="bk-card" id="secIdleBox"></div>'); secBox(); }
      const dp = document.getElementById('bkDownProg'); if(dp && !document.getElementById('bkCloudBox')){ dp.closest('.bk-card').insertAdjacentHTML('afterend', '<div class="bk-card" id="bkCloudBox"></div>'); bkCloudPaint(true); } })
    .observe(document.body, {childList: true, subtree: true});
  document.addEventListener('click', async e => {
    const b = e.target.closest && e.target.closest('[data-secidle]'); if(!b) return;
    if(!isAdminUser()) return;
    const v = +b.dataset.secidle;
    try{ await secSave({idle: v}); secBox(); try{ shrToast(v ? 'خروج خودکار پس از ' + toFa(v) + ' دقیقه' : 'خروج خودکار خاموش شد'); }catch(err){} }
    catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); }
  });
  /* ثبت هر پشتیبان روی سرور تا یادآور روی همهٔ دستگاه‌های ادمین درست باشد */
  document.addEventListener('click', e => {
    if(!(e.target.closest && e.target.closest('[data-bkdown]'))) return;
    const t0 = Date.now(), tick = setInterval(() => { const pg = document.getElementById('bkDownProg'); if(Date.now() - t0 > 120000){ clearInterval(tick); return; }
      if(pg && /ok/.test(pg.className) && /ذخیره شد/.test(pg.textContent)){ clearInterval(tick); ndPost(ndRow(BKR_KIND, 'BK-' + todayShamsi(), {date: todayShamsi(), at: Date.now()})).catch(() => {}); sec.bk = {d: todayShamsi(), at: Date.now()}; } }, 1000);
  });
  /* برای خانهٔ ادمین: آخرین پشتیبان و ورودهای ناموفق ۲۴ ساعت اخیر */
  /* هر ده دقیقه یک بار از سرور؛ فراخوانی‌های میان راه منتظر همان یکی می‌مانند */
  function secHomeLoad(){ if(!sec.homeP) sec.homeP = secHomeLoad0().finally(() => { sec.homeP = null; }); return sec.homeP; }
  async function secHomeLoad0(){
    if(sec.homeT && Date.now() - sec.homeT < 600000) return; sec.homeT = Date.now();
    try{ const r = await supaFetch('nudges?select=' + NUDGE_COLS + '&kind=eq.' + encodeURIComponent(BKR_KIND) + '&order=created_at.desc&limit=1');
      if(r && r[0]){ const o = JSON.parse(pick(fromSupa('nudges', r[0]), N.msg) || '{}'); sec.bk = o; } else sec.bk = {d: ''}; }catch(e){ sec.bk = sec.bk || null; }
    try{ const since = new Date(Date.now() - 86400000).toISOString();
      const a = await supaFetch('audit_log?select=op,at,who&tbl=eq.auth&op=in.(LOGIN_FAIL,LOCKED)&at=gte.' + encodeURIComponent(since) + '&limit=100', {prefer: 'return=representation'}) || [];
      sec.fail = a.length; sec.lock = a.filter(x => x.op === 'LOCKED').length; sec.failWho = Array.from(new Set(a.map(x => x.who).filter(Boolean))).slice(0, 3); }catch(e){ sec.fail = 0; }
    try{ homeSoon(); }catch(e){}
  }
  window.pmSecState = () => { try{ secHomeLoad(); }catch(e){} return sec; };
  window.secHomeCards = card => {
    let isA = false; try{ isA = isAdminUser(); }catch(e){} if(!isA) return [];
    secHomeLoad();
    const C = [];
    if(sec.bk){ let ago = null; try{ ago = sec.bk.d ? daysSince(sec.bk.d) : null; }catch(e){}
      if(ago == null || ago >= 1) C.push(card(ago == null || ago > 6 ? 'bad' : 'due', HM_I.shield, ago == null ? 'پشتیبان‌گیری' : 'پشتیبان‌گیری', ago == null ? 'هنوز گرفته نشده' : faDur(ago) + ' پیش · ' + 'پشتیبان روزانه از همهٔ داده‌ها', 'پشتیبان', 'data-h3sec="bk"')); }
    if(sec.fail) C.push(card('bad', HM_I.warn, 'ورود ناموفق', toFa(sec.fail) + ' بار در ۲۴ ساعت · ' + (sec.lock ? toFa(sec.lock) + ' حساب قفل شد · ' : '') + esc((sec.failWho || []).join('، ')), 'بررسی', 'data-h3sec="aud"'));
    return C;
  };
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-h3sec]'); if(!b) return;
    e.stopPropagation();
    h3Open('settings', 'sec', 'پشتیبان و امنیت');
    if(b.dataset.h3sec === 'aud') setTimeout(() => { const x = document.querySelector('[data-audload]'); if(x){ x.click(); x.scrollIntoView({block: 'start', behavior: 'smooth'}); } }, 700);
  }, true);

  /* ====== پشتیبان در فضای ابری ======
     فایل پشتیبان (همان JSON دانلودی) در فضای ابری خصوصی S3 بارگذاری می‌شود و
     نشانی‌اش در «پشتیبان سامانه» می‌ماند تا از هر دستگاهی دانلود یا بازگردانی شود.
     فقط وقتی مقصد آپلود S3 خصوصی است؛ فضای سامانهٔ Supabase عمومی است و پشتیبانِ
     همهٔ داده‌ها نباید آنجا برود. پشتیبان خودکار روزانه: اولین ادمینی که در روز
     سایت را باز کند، در پس‌زمینه یک نسخه می‌گیرد. */
  const bkc = {list: null, busy: false, msg: ''};
  /* رمزگذاری AES-GCM با کلید ساخته‌شده از «رمز پشتیبان» (PBKDF2، ۲۰۰ هزار دور).
     رمز هرگز به سرور نمی‌رود؛ فقط روی دستگاه ادمین می‌ماند تا پشتیبان خودکار کار کند. */
  const BK_PASS_LS = 'siteLogM.bkPass.v1', BK_ENC = BK_APP + '-enc';
  const bkPassGet = () => { try{ return localStorage.getItem(BK_PASS_LS) || ''; }catch(e){ return ''; } };
  const b64 = u8 => { let s = ''; for(let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return btoa(s); };
  const unb64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
  async function bkKey(pass, salt){
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({name: 'PBKDF2', salt, iterations: 200000, hash: 'SHA-256'}, base, {name: 'AES-GCM', length: 256}, false, ['encrypt', 'decrypt']);
  }
  async function bkEncrypt(text, pass){
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({name: 'AES-GCM', iv}, await bkKey(pass, salt), new TextEncoder().encode(text)));
    return JSON.stringify({app: BK_ENC, v: 1, kdf: 'PBKDF2-SHA256-200000', salt: b64(salt), iv: b64(iv), data: b64(ct)});
  }
  async function bkDecrypt(obj, pass){
    const pt = await crypto.subtle.decrypt({name: 'AES-GCM', iv: unb64(obj.iv)}, await bkKey(pass, unb64(obj.salt)), unb64(obj.data));
    return new TextDecoder().decode(pt);
  }
  window.bkIsEnc = o => !!(o && o.app === BK_ENC);
  window.bkOpenEnc = async (obj) => {
    let pass = bkPassGet();
    for(let i = 0; i < 3; i++){
      if(!pass) pass = await askText('پشتیبان رمزدار', {text: i ? 'با این رمز باز نشد. دوباره بنویسید.' : 'این فایل با رمز ذخیره شده است.', label: 'رمز پشتیبان', kind: 'pass', need: 1, ok: 'باز کردن'}) || '';
      if(!pass) return null;
      try{ return await bkDecrypt(obj, pass); }catch(e){ pass = ''; }
    }
    showDialog('warn', 'رمز نادرست', 'سه بار رمز نادرست بود. فایل باز نشد.'); return null;
  };
  async function bkPassSet(){
    const p1 = await askText('رمز پشتیبان', {text: 'فایل‌های پشتیبان بدون این رمز باز نمی‌شوند؛ آن را جایی امن یادداشت کنید.', label: 'رمز (دست‌کم ۸ نویسه)', kind: 'pass', auto: 'new-password', need: 1, ok: 'ادامه', test: v => v.length < 8 ? 'دست‌کم ۸ نویسه لازم است.' : ''});
    if(p1 == null) return false;
    const p2 = await askText('رمز پشتیبان', {label: 'همان رمز، یک بار دیگر', kind: 'pass', auto: 'new-password', need: 1, test: v => v !== p1 ? 'دو رمز یکی نیستند.' : ''}); if(p2 == null) return false;
    try{ localStorage.setItem(BK_PASS_LS, p1); }catch(e){ showDialog('err', 'ذخیره نشد', 'حافظهٔ این مرورگر در دسترس نیست.'); return false; }
    return true;
  }
  const bkPrivate = () => { try{ return upCfg.mode === 's3'; }catch(e){ return false; } };
  async function bkCloudList(){
    try{ const r = await supaFetch('nudges?select=' + NUDGE_COLS + '&kind=eq.' + encodeURIComponent(BKR_KIND) + '&order=created_at.desc&limit=20') || [];
      bkc.list = r.map(x => { const o = JSON.parse(pick(fromSupa('nudges', x), N.msg) || '{}'); o.id = String(x.id); return o; }); }catch(e){ bkc.list = bkc.list || []; }
  }
  async function bkCloudPaint(load){
    const box = document.getElementById('bkCloudBox'); if(!box) return;
    if(load && !bkc.list){ bkc.list = []; bkCloudList().then(() => bkCloudPaint()); }
    const L = (bkc.list || []).filter(o => o.url);
    box.innerHTML = '<div class="bk-h"><span class="ict bk-ic">' + BK_I.db + '</span><span class="bk-tx"><b>پشتیبان در فضای ابری</b><small>'
      + (bkPrivate() ? 'یک نسخه در فضای ابری خصوصی می‌ماند و از هر دستگاهی می‌شود آن را گرفت و برگرداند.' : 'اول در «محل نگهداری فایل‌ها» یک فضای ابری خصوصی تنظیم کنید. فضای فعلی عمومی است و پشتیبان نباید آنجا برود.') + '</small></span>'
      + '<span class="bk-btns"><button type="button" class="mini go" data-bkcloud="1"' + (bkPrivate() && !bkc.busy ? '' : ' disabled') + '>' + (bkc.busy ? 'در حال ذخیره…' : 'ذخیره در فضای ابری') + '</button></span></div>'
      + (bkPrivate() ? '<div class="bkc-pw"><span>' + (bkPassGet() ? 'رمز پشتیبان روی این دستگاه تعیین شده؛ فایل‌ها رمزگذاری‌شده بارگذاری می‌شوند.' : 'رمز پشتیبان روی این دستگاه تعیین نشده. فایل‌ها پیش از بارگذاری با این رمز قفل می‌شوند.') + '</span><button type="button" class="mini" data-bkpass="1">' + (bkPassGet() ? 'تغییر رمز' : 'تعیین رمز') + '</button></div>'
          + '<label class="wh-ck bkc-auto"><input type="checkbox" data-bkauto="1"' + (sec.autoBk ? ' checked' : '') + '><span>پشتیبان خودکار روزانه در فضای ابری <small>(روی دستگاه ادمینی که رمز را دارد)</small></span></label>' : '')
      + (bkc.msg ? '<div class="bk-prog ' + (/✓/.test(bkc.msg) ? 'ok' : /نشد/.test(bkc.msg) ? 'bad' : '') + '">' + esc(bkc.msg) + '</div>' : '')
      + (L.length ? '<div class="bkc-l">' + L.slice(0, 10).map(o => { let a = null; try{ a = attachList(o.url)[0]; }catch(e){}
          return '<div class="bkc-r"><span class="bkc-t"><b>' + esc(toFa(o.date || '')) + (o.auto ? ' · خودکار' : '') + '</b><small>' + (o.n ? toFa(o.n) + ' ردیف · ' : '') + (o.size ? esc(fmtMB(o.size)) + ' · ' : '') + esc(o.by || '') + '</small></span>'
            + (a ? '<span class="up-list">' + attachItemHtml(a, false) + '</span><button type="button" class="mini" data-bkcrestore="' + esc(o.id) + '">بازگردانی</button>' : '') + '</div>'; }).join('') + '</div>' : '');
  }
  async function bkCloudRun(auto){
    if(bkc.busy || !bkPrivate()) return false;
    if(!bkPassGet()){ if(auto) return false; if(!(await bkPassSet())) return false; }
    bkc.busy = true; bkc.msg = auto ? 'پشتیبان خودکار روزانه…' : 'در حال خواندن داده‌ها…'; bkCloudPaint();
    try{
      const data = await bkExport(t => { bkc.msg = 'در حال خواندن: ' + t; const pg = document.querySelector('#bkCloudBox .bk-prog'); if(pg) pg.textContent = bkc.msg; });
      const n = Object.values(data.tables).reduce((a, r) => a + r.length, 0);
      const p = faParts(todayShamsi()) || [], d = new Date();
      const nm = 'pm-backup-' + toEn(String(p[0] || '')) + '-' + toEn(String(p[1] || '')).padStart(2, '0') + '-' + toEn(String(p[2] || '')).padStart(2, '0') + '-' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0') + '.pmbk.json';
      bkc.msg = 'رمزگذاری…'; bkCloudPaint();
      const file = new File([await bkEncrypt(JSON.stringify(data), bkPassGet())], nm, {type: 'application/json'});
      bkc.msg = 'در حال بارگذاری ' + fmtMB(file.size) + '…'; bkCloudPaint();
      const url = await upTry(file, null, 'backup');
      const o = {date: todayShamsi(), at: Date.now(), url, n, size: file.size, by: activeUserName(), auto: !!auto, err: data.errors.length ? data.errors.join('، ') : ''};
      await supaFetch('nudges', {method:'POST', body:[ndRow(BKR_KIND, 'BK-' + todayShamsi(), o, 'پشتیبان')]});
      sec.bk = o; sec.homeT = 0;
      try{ localStorage.setItem('siteLogM.bkLast', JSON.stringify({at: Date.now(), fa: todayShamsi(), n})); }catch(e){}
      bkc.msg = '✓ ' + toFa(n) + ' ردیف (' + fmtMB(file.size) + ') در فضای ابری ذخیره شد' + (data.errors.length ? ' — بخشی خوانده نشد: ' + data.errors.join('، ') : '');
      await bkCloudList(); bkc.busy = false; bkCloudPaint();
      try{ homeSoon(); }catch(e){}
      return true;
    }catch(er){ bkc.busy = false; bkc.msg = 'پشتیبان ذخیره نشد: ' + friendlyErr(er); bkCloudPaint(); return false; }
  }
  document.addEventListener('click', async e => {
    const t = e.target; if(!t.closest || !t.closest('#bkCloudBox')) return;
    if(!isAdminUser()) return;
    if(t.closest('[data-bkcloud]')){ bkCloudRun(false); return; }
    if(t.closest('[data-bkpass]')){ if(await bkPassSet()){ bkCloudPaint(); try{ shrToast('رمز پشتیبان ذخیره شد'); }catch(err){} } return; }
    const rs = t.closest('[data-bkcrestore]');
    if(rs){ const o = (bkc.list || []).find(x => x.id === rs.dataset.bkcrestore); let a = null; try{ a = attachList(o.url)[0]; }catch(err){} if(!a) return;
      rs.disabled = true; rs.textContent = 'در حال دریافت…';
      try{ const u = a.src === 's3' ? await s3Url(a.key, a.name, false, a.slot) : a.url;
        const res = await fetch(u); if(!res.ok) throw new Error('کد ' + res.status);
        const f = new File([await res.blob()], a.name.replace(/\.pmbk\.json$/, '.json'), {type: 'application/json'});
        await bkLoadFile(f); const rb = document.getElementById('bkRestore'); if(rb) rb.scrollIntoView({block: 'center', behavior: 'smooth'}); }
      catch(err){ showDialog('err', 'دریافت نشد', friendlyErr(err)); }
      rs.disabled = false; rs.textContent = 'بازگردانی'; }
  });
  document.addEventListener('change', async e => {
    const c = e.target.closest && e.target.closest('#bkCloudBox [data-bkauto]'); if(!c) return;
    try{ await secSave({autoBk: c.checked}); try{ shrToast(c.checked ? 'پشتیبان خودکار روزانه روشن شد' : 'پشتیبان خودکار خاموش شد'); }catch(err){} }
    catch(err){ c.checked = !c.checked; showDialog('err', 'ثبت نشد', friendlyErr(err)); }
  });
  /* خودکار: ادمین، مقصد خصوصی، و امروز هنوز پشتیبانی روی سرور نیست */
  async function bkAutoCheck(){
    try{ if(!sec.autoBk || !isAdminUser() || !bkPrivate() || bkc.busy || !bkPassGet()) return; }catch(e){ return; }
    const k = 'siteLogM.bkAutoTry'; let last = ''; try{ last = localStorage.getItem(k) || ''; }catch(e){}
    if(last === todayShamsi()) return;
    try{ localStorage.setItem(k, todayShamsi()); }catch(e){}
    await bkCloudList();
    if((bkc.list || []).some(o => o.url && o.date === todayShamsi())) return;
    await bkCloudRun(true);
  }
  setTimeout(bkAutoCheck, 25000);
  setInterval(() => { if(!document.hidden) bkAutoCheck(); }, 30 * 60000);
  document.addEventListener('click', e => {
    const g = e.target.closest && e.target.closest('[data-pcgrp]');
    if(g){ pcS.grp = g.dataset.pcgrp; const pc = g.closest('.pc'); pc.querySelectorAll('[data-pcgrp]').forEach(b => b.classList.toggle('on', b === g)); pc.querySelectorAll('[data-pcg]').forEach(d => { d.hidden = d.dataset.pcg !== pcS.grp; }); return; }
    const go = e.target.closest && e.target.closest('[data-pcgo]'); if(go){ try{ gotoAdminItem('task', go.dataset.pcgo); }catch(err){} return; }
    if(e.target.closest && e.target.closest('[data-pccsv]')){
      const today = gtD0(new Date()), L = gtExecList();
      const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
      const lines = [['شناسه','فعالیت','طبقه','رشته','مسئول','شروع','پایان','مدت (روز)','برنامه ٪','واقعی ٪','راندمان ٪','دیرکرد (روز)','نفرات','ماشین‌آلات','مقدار','واحد','وزن'].map(q).join(',')]
        .concat(L.map(x => { const m = pcMetrics(x, today); return [x.id, x.t, x.floor, x.cat, x.who, toEn(gtShamsi(x.s)), toEn(gtShamsi(x.e)), m.dur, m.plan, Math.round(x.p), m.eff == null ? '' : m.eff, m.late || '', m.res.n || '', m.res.eq || '', m.res.q || '', m.res.u || '', m.res.w || ''].map(q).join(','); }));
      gtDownload('کنترل-پروژه-' + toEn(todayShamsi()).replace(/\//g, '-') + '.csv', '﻿' + lines.join('\r\n'), 'text/csv;charset=utf-8');
    }
  });

  /* کاشی‌های لیست فعالیت: فعالیت‌ها / تقویم. فقط پنجرهٔ انتخاب‌شده دیده
     می‌شود؛ نوار پرش فقط کنار پنجرهٔ باز فعالیت‌ها می‌آید (CSS). */
  (function tkTilesInit(){
    const pn = document.getElementById('panelTasks');
    const tiles = document.getElementById('tkTiles');
    if(!pn || !tiles) return;
    const set = w => {
      pn.dataset.tkw = w;
      tiles.querySelectorAll('[data-tkw]').forEach(b => {
        const on = b.dataset.tkw === w;
        b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      // پنجرهٔ انتخاب‌شده باز باشد
      if(w === 'gantt'){ try{ gtOpen(); }catch(e){} try{ localStorage.setItem('tkWin', w); }catch(e){} return; }
      const win = w === 'cal' ? document.querySelector('#taskCal .tcal') : document.querySelector('#taskView .tcal.tpanel');
      if(win && !win.classList.contains('open')){
        const tg = win.querySelector(':scope > .tcal-toggle, :scope > button');
        if(tg) tg.click(); else win.classList.add('open');
      }
      try{ localStorage.setItem('tkWin', w); }catch(e){}
    };
    tiles.addEventListener('click', e => {
      const b = e.target.closest('[data-tkw]');
      if(b && b.dataset.tkw !== pn.dataset.tkw) set(b.dataset.tkw);
    });
    try{ const w0 = localStorage.getItem('tkWin'); if(w0 === 'cal' || w0 === 'tasks' || w0 === 'gantt') pn.dataset.tkw = w0; }catch(e){}
    if(pn.dataset.tkw === 'gantt') setTimeout(() => { try{ gtOpen(); }catch(e){} }, 400);
    tiles.querySelectorAll('[data-tkw]').forEach(b => b.classList.toggle('on', b.dataset.tkw === pn.dataset.tkw));
    // زیرنویس کاشی‌ها از شمارنده‌های خود پنجره‌ها
    let t = 0;
    const sync = () => {
      clearTimeout(t);
      t = setTimeout(() => {
        const a = document.getElementById('tasksCount');
        const c = document.querySelector('#taskCal .tcal-toggle .tt-n');
        const sa = document.getElementById('tkwTasksSub'), sc = document.getElementById('tkwCalSub');
        /* فقط اگر عوض شده: نوشتنِ همان متن خودش جهشی در پنل است و این
           ناظر را دوباره صدا می‌زد — هر ۶۰ میلی‌ثانیه، بی‌پایان. */
        const ta = a && a.textContent.trim(), tc = c && c.textContent.trim();
        /* زیرنویس کوتاه: فعالیت‌ها «۱۵ باز»، تقویم «۸ موعد» */
        const ta2 = ta ? ta.split('،')[0].trim() : '', tc2 = tc ? tc.split('،').pop().trim() : '';
        if(sa && ta2 && sa.textContent !== ta2) sa.textContent = ta2;
        if(sc && tc2 && sc.textContent !== tc2) sc.textContent = tc2;
      }, 60);
    };
    try{ new MutationObserver(sync).observe(pn, {childList:true, subtree:true}); }catch(e){}
    sync();
  })();

