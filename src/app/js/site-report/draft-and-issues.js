  /* ====== پیش‌نویس ====== */
  function collect(){
    const contractors = [];
    document.querySelectorAll('.crew').forEach(c => contractors.push({
      name: c.querySelector('.c-name').value.trim(),
      skill: c.querySelector('.c-skill').value.trim(),
      ostad: c.querySelector('.c-ostad').value.trim(),
      shagerd: c.querySelector('.c-shagerd').value.trim(),
      zone: c.querySelector('.c-zone').value.trim(),
      sub: c.querySelector('.c-sub').value.trim(),
      activity: c.querySelector('.c-act').value.trim(),
      photos: ((c.querySelector('.c-photos') || {}).value || '').trim(),
      spl: c.dataset.spl || '', split: crSplitOf(c)
    }));
    const issues = [];
    issueRows.querySelectorAll('.issue').forEach(el => issues.push({
      text: el.querySelector('.i-text').value.trim(),
      zone: el.querySelector('.i-zone').value.trim(),
      who:  el.querySelector('.i-who').value.trim(),
      photos: ((el.querySelector('.i-photos') || {}).value || '').trim()
    }));
    const machines = [];
    machineRows.querySelectorAll('.machine').forEach(el => machines.push({
      name: el.querySelector('.m-name').value.trim(),
      zone: el.querySelector('.m-zone').value.trim(),
      sub:  el.querySelector('.m-sub').value.trim()
    }));
    return Object.assign({
      type: reportType(),
      date: dateInput.value,
      project: document.getElementById('projectName').value.trim(),
      engineer: (document.getElementById('engineerName').value.trim() || activeUserName()),
      contractors, issues, machines
    }, collectAdmin());
  }
  let t = null;
  function saveNow(){
    clearTimeout(t);
    try{
      localStorage.setItem(DRAFT_KEY, JSON.stringify(collect()));
      const dot = document.getElementById('draftDot');
      if(dot){
        dot.textContent = 'پیش‌نویس ذخیره شد';
        clearTimeout(saveNow._t);
        saveNow._t = setTimeout(() => { dot.textContent = ''; }, 1500);
      }
    }catch(e){}
  }
  var fcRaf = 0;
  function saveDraft(){
    /* شمارنده‌ها حداکثر یک بار در هر قاب، نه با هر حرف */
    if(!fcRaf) fcRaf = requestAnimationFrame(() => { fcRaf = 0; try{ updateFormCounts(); }catch(e){} });
    clearTimeout(t);
    t = setTimeout(saveNow, 250);
  }
  // ذخیرهٔ فوری هنگام خروج از فیلد، بستن یا پنهان‌شدن صفحه (مرورگر موبایل صفحه را رها می‌کند)
  document.addEventListener('change', saveNow, true);
  document.addEventListener('visibilitychange', () => { if(document.hidden) saveNow(); });
  window.addEventListener('pagehide', saveNow);
  window.addEventListener('beforeunload', saveNow);
  const clearDraft = () => { try{ localStorage.removeItem(DRAFT_KEY); }catch(e){} };

  function resetForm(keepEng){
    const eng = document.getElementById('engineerName').value;
    crewRows.innerHTML = ''; issueRows.innerHTML = ''; machineRows.innerHTML = '';
    addCrew(); addIssue(); addMachine();
    dateInput.value = yesterdayShamsi();
    refreshDateLong();
    document.getElementById('engineerName').value = keepEng ? eng : '';
    syncCombo('comboEngName', keepEng ? eng : '');
    totals(); clearDraft();
  }
  function restore(){
    let d = null;
    try{ d = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null'); }catch(e){}
    if(!d) return false;
    const has = (d.contractors||[]).some(c => c.name||c.activity||c.ostad||c.shagerd) || (d.issues||[]).some(Boolean);
    if(!has && !d.engineer) return false;
    if(d.date) dateInput.value = d.date;
    if(d.project && !document.getElementById('projectName').readOnly) document.getElementById('projectName').value = d.project;
    if(d.engineer){ document.getElementById('engineerName').value = d.engineer;
      syncCombo('comboEngName', d.engineer); }
    crewRows.innerHTML = ''; issueRows.innerHTML = '';
    (d.contractors && d.contractors.length ? d.contractors : [{}]).forEach(addCrew);
    (d.issues && d.issues.length ? d.issues : [{}]).forEach(x => addIssue(x));
    machineRows.innerHTML = '';
    (d.machines && d.machines.length ? d.machines : [{}]).forEach(x => addMachine(x));
    totals();
    return has;
  }
  form.addEventListener('input', () => { totals(); saveDraft(); });
  // نام پروژه در سربرگ برنامه
  (function(){
    const pn = document.getElementById('projectName');
    const bp = document.getElementById('brandProject');
    const sync = () => { if(bp) bp.textContent = pn.value.trim() || 'دفتر کارگاه'; };
    pn.addEventListener('input', sync);
    sync();
  })();
  document.getElementById('clearDraft').addEventListener('click', () => {
    if(!confirm('کل فرم و پیش‌نویس ذخیره‌شده پاک شود؟ این کار برگشت‌پذیر نیست.')) return; resetForm(false); msg('warn','فرم پاک شد.'); });

  function msg(type, html){ statusMsg.className = 'msg ' + type; statusMsg.innerHTML = html; }

  /* ====== دونات ====== */
  const PAL = ['#2f6f8f','#c0463a','#4e8a6b','#c99a2e','#2a8a86','#5f8fb0','#b06a4a','#3f7a52','#6f8a7a','#9aa3ab'];
  function donut(items, centerLabel){
    const total = items.reduce((s,i) => s+i.value, 0);
    if(total <= 0) return '<div class="empty">داده‌ای ثبت نشده است.</div>';
    const R = 56, C = 2*Math.PI*R, GAP = items.length > 1 ? 3 : 0;
    let off = 0;
    const segs = items.map((it,i) => {
      const len = Math.max(C*it.value/total - GAP, 0.5);
      const s = '<circle cx="70" cy="70" r="'+R+'" fill="none" stroke="'+PAL[i%PAL.length]+'" stroke-width="13"'
        + ' stroke-linecap="butt" stroke-dasharray="'+len.toFixed(2)+' '+(C-len).toFixed(2)+'"'
        + ' stroke-dashoffset="'+(-off).toFixed(2)+'" transform="rotate(-90 70 70)">'
        + '<title>'+esc(it.label)+': '+toFa(it.value)+'</title></circle>';
      off += C*it.value/total;
      return s;
    }).join('');
    const lg = items.map((it,i) =>
      '<div class="lg-row"><span class="d" style="background:'+PAL[i%PAL.length]+'"></span>'
      + '<span class="n" title="'+esc(it.label)+'">'+esc(it.label)+'</span>'
      + '<span class="v">'+toFa(it.value)+' · '+toFa(Math.round(it.value*100/total))+'٪</span></div>'
    ).join('');
    return '<svg viewBox="0 0 140 140" role="img" aria-label="'+esc(centerLabel)+'">'
      + '<circle cx="70" cy="70" r="'+R+'" fill="none" stroke="var(--line-soft)" stroke-width="13"></circle>'
      + segs
      + '<text class="c-num" x="70" y="70" text-anchor="middle">'+toFa(total)+'</text>'
      + '<text class="c-lbl" x="70" y="84" text-anchor="middle">'+esc(centerLabel)+'</text>'
      + '</svg><div class="lg">'+lg+'</div>';
  }

  /* ====== مشکلات: ترکیب و تجزیهٔ محل و پیمانکار ====== */
  /* «متن [محل: …، برچسب: …]» ← [متن، محل، مقدار برچسب] */
  function parseBracket(t, lbl){
    const m = String(t || '').match(/^([\s\S]*?)\s*\[([^\]]*)\]\s*$/);
    if(!m) return [String(t || '').trim(), '', ''];
    const z = m[2].match(/محل:\s*([^،]+)/), w = m[2].match(new RegExp(lbl + ':\\s*([^،]+)'));
    return [m[1].trim(), z ? z[1].trim() : '', w ? w[1].trim() : ''];
  }
  function parseIssue(t){ const [text, zone, who] = parseBracket(t, 'پیمانکار'); return {text, zone, who}; }
  function parseMachine(t){ const [name, zone, sub] = parseBracket(t, 'موقعیت'); return {name, zone, sub}; }
  function machineMetaHtml(i){
    return (i.zone ? '<span class="pill z">'+esc(i.zone)+'</span>' : '')
         + (i.sub ? '<span class="pill z">'+esc(i.sub)+'</span>' : '');
  }
  function machineText(i){
    const p = [];
    if(i.zone) p.push('محل: ' + i.zone);
    if(i.sub)  p.push('موقعیت: ' + i.sub);
    return i.name + (p.length ? ' (' + p.join('، ') + ')' : '');
  }

  function issueMetaHtml(i){
    return (i.zone ? '<span class="pill z">'+esc(i.zone)+'</span>' : '')
         + (i.who ? '<span class="pill sk">'+esc(i.who)+'</span>' : '');
  }
  function issueMetaText(i){
    const p = [];
    if(i.zone) p.push('محل: ' + i.zone);
    if(i.who)  p.push('پیمانکار: ' + i.who);
    return p.length ? ' (' + p.join('، ') + ')' : '';
  }

  // «2026-08-30 17:23:04» → «۱۴۰۵/۰۶/۰۸»
  // زمان ثبت را به وقت تهران تبدیل می‌کند
  function stampParts(stamp){
    const t = String(stamp || '');
    if(!t) return null;
    // اگر ISO با منطقهٔ زمانی است، به وقت تهران تبدیل می‌شود
    if(/T/.test(t) || /Z$/.test(t) || /[+-]\d{2}:\d{2}$/.test(t)){
      const d = new Date(t);
      if(isNaN(d)) return null;
      try{
        const f = new Intl.DateTimeFormat('en-CA', {
          timeZone:'Asia/Tehran', year:'numeric', month:'2-digit', day:'2-digit',
          hour:'2-digit', minute:'2-digit', hour12:false
        }).formatToParts(d).reduce((a,x) => (a[x.type] = x.value, a), {});
        return {y:+f.year, m:+f.month, d:+f.day, hh:f.hour, mm:f.minute};
      }catch(e){
        return {y:d.getFullYear(), m:d.getMonth()+1, d:d.getDate(),
                hh:String(d.getHours()).padStart(2,'0'), mm:String(d.getMinutes()).padStart(2,'0')};
      }
    }
    const m = t.match(/(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2}))?/);
    if(!m) return null;
    return {y:+m[1], m:+m[2], d:+m[3], hh:m[4] ? String(m[4]).padStart(2,'0') : '', mm:m[5] || ''};
  }

  function stampFa(stamp){
    const p = stampParts(stamp);
    if(!p) return '';
    try{
      const j = g2j(p.y, p.m, p.d);
      const pad = x => String(x).padStart(2,'0');
      return toFa(j[0] + '/' + pad(j[1]) + '/' + pad(j[2]));
    }catch(e){ return ''; }
  }

  // «2026-08-30 17:23:04» → «۱۷:۲۳»
  /* زمان اعلان با روز: «امروز ۱۴:۲۰»، «دیروز ۹:۰۵»، «۲۸ مهر · ۱۴:۲۰» (سال دیگر: با سال) */
  /* تاریخ رویداد داخل متن اعلان (اولین «در YYYY/MM/DD») و برچسب کوتاهش (امروز/دیروز/۱۱ مهر) */
  function feedEvDate(msg){ const m = toEn(String(msg || '')).match(/در\s+(1[34]\d\d)\/(\d{1,2})\/(\d{1,2})/); return m ? m[1] + '/' + m[2].padStart(2, '0') + '/' + m[3].padStart(2, '0') : ''; }
  function feedDayFa(sh){ const m = String(sh || '').match(/^(\d{4})\/(\d{2})\/(\d{2})$/); if(!m) return '';
    const td = toEn(String(todayShamsi() || '')).replace(/-/g, '/'); let yd = ''; try{ const d0 = new Date(); d0.setDate(d0.getDate() - 1); const k = g2j(d0.getFullYear(), d0.getMonth() + 1, d0.getDate()); yd = k[0] + '/' + String(k[1]).padStart(2, '0') + '/' + String(k[2]).padStart(2, '0'); }catch(e){}
    return sh === td ? 'امروز' : sh === yd ? 'دیروز' : toFa(+m[3]) + ' ' + (FA_MONTHS[+m[2] - 1] || '') + (m[1] !== td.slice(0, 4) ? ' ' + toFa(m[1]) : ''); }
  window.feedEvDate = feedEvDate; window.feedDayFa = feedDayFa;
  function feedWhen(stamp){
    const p = stampParts(stamp); if(!p || !p.y) return '';
    let j = null; try{ j = p.y > 1700 ? g2j(p.y, p.m, p.d) : [p.y, p.m, p.d]; }catch(e){ return ''; }
    const c = p.hh ? toFa(p.hh + ':' + p.mm) : '';
    const td = String(todayShamsi() || ''), ds = j[0] + '/' + String(j[1]).padStart(2, '0') + '/' + String(j[2]).padStart(2, '0');
    let yd = ''; try{ const d0 = new Date(); d0.setDate(d0.getDate() - 1); const k = g2j(d0.getFullYear(), d0.getMonth() + 1, d0.getDate()); yd = k[0] + '/' + String(k[1]).padStart(2, '0') + '/' + String(k[2]).padStart(2, '0'); }catch(e){}
    const tdE = toEn(td).replace(/-/g, '/');
    const day = ds === tdE ? 'امروز' : ds === yd ? 'دیروز' : toFa(j[2]) + ' ' + (FA_MONTHS[j[1] - 1] || '') + (String(j[0]) !== tdE.slice(0, 4) ? ' ' + toFa(j[0]) : '');
    return c ? day + ' · ' + c : day;
  }
  function clockOf(stamp){
    const p = stampParts(stamp);
    if(p && p.hh) return toFa(p.hh + ':' + p.mm);
    const m = String(stamp || '').match(/(\d{1,2}):(\d{2})/);
    return m ? toFa(String(m[1]).padStart(2,'0') + ':' + m[2]) : '';
  }

  // «نیروی امانی» در برابر بقیهٔ پیمانکاران
  const isAmani = name => /امانی/.test(String(name || ''));

  // نمودار جامع: همهٔ پیمانکاران امروز در برابر روز قبل
  function barsContractors(todayMap, prevMap, onlyName){
    let names = Array.from(new Set(
      Array.from(todayMap ? todayMap.keys() : []).concat(Array.from(prevMap ? prevMap.keys() : []))
    )).filter(Boolean);
    if(onlyName) names = names.filter(n => n === onlyName);
    if(!names.length) return '<div class="empty">داده‌ای برای مقایسه نیست.</div>';

    const rows = names.map(n => ({
      name: n,
      today: (todayMap && todayMap.get(n)) || 0,
      prev: (prevMap && prevMap.get(n)) || 0
    })).sort((a,b) => (b.today - a.today) || (b.prev - a.prev));

    const max = maxOf(rows.map(r => Math.max(r.today, r.prev)), 1);
    const body = rows.map(r => {
      const d = r.today - r.prev;
      const cls = d > 0 ? 'up' : (d < 0 ? 'down' : 'same');
      const sign = d > 0 ? '+' : (d < 0 ? '−' : '');
      return '<div class="cbar">'
        + '<span class="nm" title="'+esc(r.name)+'">'+esc(r.name)+'</span>'
        + '<span class="tr">'
        + '<i class="t" style="width:'+Math.round(r.today/max*100)+'%"></i>'
        + '<i class="p" style="width:'+Math.round(r.prev/max*100)+'%"></i>'
        + '</span>'
        + '<b>'+toFa(r.today)+'</b>'
        + '<span class="dl '+cls+'">'+(d === 0 ? '۰' : sign + toFa(Math.abs(d)))+'</span>'
        + '</div>';
    }).join('');

    return '<div class="cbar-legend">میلهٔ پررنگ: امروز · میلهٔ کم‌رنگ: روز قبل · ستون آخر: تغییر</div>' + body;
  }



  /* ====== عکس پروفایل گزارش‌دهندگان ====== */
  const AVA_KEY = 'siteLogM.avatars.v1';
  let avatars = {};
  try{ avatars = JSON.parse(localStorage.getItem(AVA_KEY) || '{}') || {}; }catch(e){ avatars = {}; }

  const avaKey = n => nameKey(n);
  function avatarOf(name){
    const k = avaKey(name);
    for(const n in avatars){ if(avaKey(n) === k) return avaSrc(avatars[n]); }
    const v = ptyAva && ptyAva.get(k); if(v) return avaSrc(v);
    /* همان طرف با املای دیگر (نام اصلی پرونده یا نام مستعار): عکسش یکی است */
    try{ const c = ctrCanon(name); if(c && avaKey(c) !== k){ const v2 = ptyAva.get(avaKey(c)); if(v2) return avaSrc(v2); for(const n in avatars){ if(avaKey(n) === avaKey(c)) return avaSrc(avatars[n]); } } }catch(e){}
    return '';
  }
  /* عکس پیمانکاران، کارفرما، مشاور و مالکان (کسانی که کاربر نیستند) جدا از جدول افراد،
     در lists با نوع «عکس — طرف» و مقدار «نام¦s3:کلید» (خود عکس در فضای ابری)؛
     عکس‌های قدیمی «نام¦تصویر» تکه‌تکه، که با باز کردن سایت توسط مدیر به فضای ابری منتقل می‌شوند */
  const PTY_AVA_KIND = 'عکس — طرف';
  var ptyAva = new Map();
  try{ (JSON.parse(localStorage.getItem(('siteLogM.ptyAva.v1.' + (function(){ try{ return localStorage.getItem('siteLogM.project.v1') || 'p1'; }catch(e){ return 'p1'; } })())) || '[]') || []).forEach(([k, v]) => ptyAva.set(k, v)); }catch(e){}
  const ptyAvaHold = new Map();   // عکسی که همین الان ذخیره شد؛ تا سرور کامل برگرداند، همین نشان داده می‌شود
  const ptyAvaNm = new Map();
  const ptyAvaDel = new Set();    // عکس‌هایی که همین‌جا حذف شدند
  /* عکس فضای ابری یک بار گرفته و با کلیدش (که هرگز عوض نمی‌شود) روی همین دستگاه می‌ماند؛
     دفعه‌های بعد بی‌هیچ درخواستی نشان داده می‌شود */
  const AVA_S3_KEY = 'siteLogM.avaS3.v1';
  const avaS3 = new Map();        // کلید فایل ← data URI، یا {u: لینک امضاشده, t: انقضا} اگر خواندن از داخل سایت ممکن نبود
  try{ Object.entries(JSON.parse(localStorage.getItem(AVA_S3_KEY) || '{}') || {}).forEach(([k, v]) => avaS3.set(k, v)); }catch(e){}
  function avaS3Save(){
    const o = {}; avaS3.forEach((v, k) => { if(typeof v === 'string') o[k] = v; });
    try{ localStorage.setItem(AVA_S3_KEY, JSON.stringify(o)); }catch(e){}
  }
  const avaRef = v => { const m = /^s3(b?):([a-z]+\/\d{4}\/\d{2}\/[0-9a-f]{24}\.[a-z0-9]{1,8})$/.exec(String(v || '')); return m ? {slot: m[1] ? 2 : 1, key: m[2]} : null; };
  let avaQ = new Map(), avaT = 0;
  const avaBusy = new Set(), avaFail = new Map();
  function avaSrc(v){
    const r = avaRef(v); if(!r) return v || '';
    const c = avaS3.get(r.key);
    if(typeof c === 'string') return c;
    if(c && c.t > Date.now()) return c.u;
    if(!avaBusy.has(r.key) && !(avaFail.get(r.key) > Date.now())){ avaQ.set(r.key, r.slot); if(!avaT) avaT = setTimeout(avaFlush, 40); }
    return '';
  }
  const avaB2U = b => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result || '')); fr.onerror = rej; fr.readAsDataURL(b); });
  const AVA_MIME = {webp:'image/webp', jpg:'image/jpeg', jpeg:'image/jpeg', png:'image/png'};
  /* همهٔ عکس‌های لازمِ این لحظه با یک درخواست لینک می‌گیرند */
  /* عکسی که گرفتنش نشد، تا سه بار خودکار دوباره گرفته و همان‌جا نشانده می‌شود */
  const avaTry = new Map();
  function avaRetry(k, sl){ const n = (avaTry.get(k) || 0) + 1; if(n > 3) return; avaTry.set(k, n);
    setTimeout(() => { if(typeof avaS3.get(k) === 'string') return; avaFail.delete(k); avaQ.set(k, sl); if(!avaT) avaT = setTimeout(avaFlush, 40); }, 15000 * n); }
  async function avaFlush(){
    avaT = 0; const L = Array.from(avaQ.entries()); avaQ = new Map(); if(!L.length) return;
    L.forEach(([k]) => avaBusy.add(k));
    let urls = null;
    try{ urls = (await s3Rpc('pm_file_urls', {p_keys: L.map(x => x[0]), p_slots: L.map(x => x[1])})).urls || []; }
    catch(er){
      if(er.status === 404) urls = await Promise.all(L.map(([k, sl]) => s3Rpc('pm_file_url', {p_key: k, p_name: '', p_download: false, p_slot: sl}).then(r => ({u: r.url, a: r.alt})).catch(() => ({}))));
    }
    if(!urls){ L.forEach(([k, sl]) => { avaBusy.delete(k); avaFail.set(k, Date.now() + 30000); avaRetry(k, sl); }); return; }
    await Promise.all(L.map(async ([k], i) => {
      const o = urls[i] || {}; let src = '';
      for(const u of [o.u, o.a]){
        if(!u || src) continue;
        try{ const r = await fetch(u, {referrerPolicy:'no-referrer'});
          if(r.ok){ const b = await r.blob(); if(b.size && b.size < 600000) src = await avaB2U(new Blob([b], {type: AVA_MIME[k.split('.').pop()] || b.type || 'image/jpeg'})); } }catch(e){}
      }
      if(src){ avaS3.set(k, src); avaS3Save(); }
      else if(o.u){ src = o.u; avaS3.set(k, {u: src, t: Date.now() + 8 * 60000}); }   // اجازهٔ خواندن از داخل سایت نبود: خود لینک
      else{ avaFail.set(k, Date.now() + 30000); avaRetry(k, L[i][1]); }
      avaBusy.delete(k);
      if(src){ ptyAva.forEach((v, nk) => { const r = avaRef(v); if(r && r.key === k) avaPaint(ptyAvaNm.get(nk) || nk, src); });
        try{ for(const n in avatars){ const r = avaRef(avatars[n]); if(r && r.key === k){ avaPaint(n, src); try{ refreshWhoChip(); }catch(e){} } } }catch(e){} }
    }));
  }
  /* هر جای صفحه که عکس/حروف این طرف آمده، همان لحظه عوض می‌شود (بی تازه‌سازی صفحه) */
  function avaPaint(name, src){
    const k = nameKey(name);
    const set = a => { let im = a.querySelector(':scope > img');
      if(!im){ Array.from(a.childNodes).forEach(n => { if(n.nodeType === 3) n.remove(); }); im = document.createElement('img'); im.alt = ''; a.prepend(im); }
      if(im.getAttribute('src') !== src) im.src = src; };
    const same = n => { if(nameKey(n) === k) return true; try{ return nameKey(ctrCanon(n)) === k; }catch(e){ return false; } };
    try{
      document.querySelectorAll('.ava[data-person]').forEach(a => { if(same(a.dataset.person)) set(a); });
      document.querySelectorAll('.afr-pav[data-pav]').forEach(a => { if(same(a.dataset.pav)) set(a); });
      document.querySelectorAll('.pk-it[data-v] > .pk-f').forEach(f => { const it = f.parentElement; if(!same(it.dataset.v) || f.querySelector('.pk-ava')) return; f.innerHTML = window.pkPic ? window.pkPic(src) : ''; });
      document.querySelectorAll('[data-hrprof],[data-ktctr],[data-cdxprof],[data-flrctr]').forEach(el => {
        if(!same(el.dataset.hrprof || el.dataset.ktctr || el.dataset.cdxprof || el.dataset.flrctr || '')) return;
        if(el.classList.contains('ava')) set(el);
        el.querySelectorAll('.ava, .cdx-av').forEach(set);
        const h = el.closest('.adm-pty-h'); if(h){ const ic = h.querySelector('.ap-ic'); if(ic) set(ic); }
      });
    }catch(e){}
  }
  /* عکس (data URI) به فضای ابری؛ خروجی «s3:کلید» یا «s3b:کلید» */
  async function avaUpS3(uri){
    const b = await (await fetch(uri)).blob();
    const ext = /webp/.test(b.type) ? 'webp' : /png/.test(b.type) ? 'png' : 'jpg';
    const link = await s3UpMain(new File([b], 'avatar.' + ext, {type: b.type || 'image/jpeg'}), null, 'avatar');
    const ref = link.slice(0, link.indexOf('#'));
    const r = avaRef(ref); if(!r) throw new Error('نشانی عکس از فضای ابری درست برنگشت');
    avaS3.set(r.key, uri); avaS3Save();
    return ref;
  }
  function ptyAvaLoad(lists){
    if(!lists || !Object.prototype.hasOwnProperty.call(lists, PTY_AVA_KIND) && !Object.keys(lists).length) return;
    const old = new Map(ptyAva), next = new Map(), seen = new Set(), refs = new Map();
    /* عکس بزرگ در چند تکه ذخیره می‌شود («نام¦#شماره/کل[/نسخه]¦تکه») تا از سقف اندازهٔ هر ردیف فهرست رد نشود؛
       هر ذخیره نسخهٔ تازه دارد و تازه‌ترین نسخهٔ کامل برنده است */
    const parts = new Map();
    (lists[PTY_AVA_KIND] || []).forEach(v => { v = String(v); const i = v.indexOf('\u00a6'); if(i <= 0) return;
      const nm = v.slice(0, i), rest = v.slice(i + 1), m = rest.match(/^#(\d+)\/(\d+)(?:\/(\d+))?\u00a6/);
      seen.add(avaKey(nm)); ptyAvaNm.set(avaKey(nm), nm);
      if(avaRef(rest)){ refs.set(avaKey(nm), rest); return; }
      if(!m){ next.set(avaKey(nm), rest); return; }
      const g = nm + '\u0000' + (m[3] || '0');
      const o = parts.get(g) || {nm, ver: +(m[3] || 0), n: +m[2], p: []}; o.p[+m[1]] = rest.slice(m[0].length); parts.set(g, o); });
    const best = new Map();
    parts.forEach(o => { for(let j = 0; j < o.n; j++) if(o.p[j] == null) return;
      const k = avaKey(o.nm), b = best.get(k); if(!b || o.ver > b.ver) best.set(k, o); });
    best.forEach((o, k) => next.set(k, o.p.join('')));
    refs.forEach((v, k) => next.set(k, v));   // عکس فضای ابری بر تکه‌های قدیمیِ پاک‌نشده مقدم است
    /* تکه‌ها ناقص رسیدند (بارگذاری نیمه یا وسط ذخیره): عکس قبلی نمی‌پرد */
    seen.forEach(k => { if(!next.has(k) && old.has(k)) next.set(k, old.get(k)); });
    /* نبودنِ ردیف عکس در یک بارگذاری (پاسخ ناقص یا قطع‌شده) دلیل پاک شدن عکس نیست؛ عکس قبلی می‌ماند.
       حذف عکس از همین دستگاه مستقیم از حافظه برداشته می‌شود (ptyAvaDel) */
    old.forEach((v, k) => { if(!next.has(k) && !ptyAvaDel.has(k)) next.set(k, v); });
    ptyAvaHold.forEach((h, k) => { if(Date.now() - h.at < 120000) next.set(k, h.uri); else ptyAvaHold.delete(k); });
    ptyAva.clear(); next.forEach((v, k) => ptyAva.set(k, v));
    try{ localStorage.setItem(('siteLogM.ptyAva.v1.' + (function(){ try{ return localStorage.getItem('siteLogM.project.v1') || 'p1'; }catch(e){ return 'p1'; } })()), JSON.stringify(Array.from(ptyAva.entries()))); }catch(e){}
    if(Array.from(ptyAva.entries()).some(([k, v]) => seen.has(k) && /^data:/.test(v))) setTimeout(ptyAvaMigrate, 6000);
  }
  /* انتقال یک‌بارهٔ عکس‌های قدیمی (تکه‌تکه در lists) به فضای ابری؛ فقط مدیر یا مسئول پرونده‌ها،
     یکی‌یکی و بی‌سروصدا. اگر فضای ابری تنظیم نشده بود، تا یک روز دوباره امتحان نمی‌شود. */
  let ptyAvaMig = false, ptyAvaMigAt = 0;
  async function ptyAvaMigrate(){
    if(ptyAvaMig || Date.now() - ptyAvaMigAt < 600000) return;
    let ed = false; try{ ed = canAny('ctr.contact', 'ctr.edit'); }catch(e){}
    if(!ed) return;
    try{ if(Date.now() - (+localStorage.getItem('siteLogM.avaMigOff.v1') || 0) < 86400000) return; }catch(e){}
    ptyAvaMig = true; ptyAvaMigAt = Date.now();
    try{
      for(const [k, v] of Array.from(ptyAva.entries())){
        const nm = ptyAvaNm.get(k); if(!nm || !/^data:/.test(v) || ptyAva.get(k) !== v) continue;
        let ref;
        try{ ref = await avaUpS3(v); }
        catch(er){ if(er.reason === 'nocfg' || er.reason === 'denied' || er.status === 404){ try{ localStorage.setItem('siteLogM.avaMigOff.v1', String(Date.now())); }catch(e){} } return; }
        if(ptyAva.get(k) !== v) continue;   // همین وسط عکس تازه‌ای ثبت شد
        await ptyAvaSave(nm, ref);
      }
    }catch(e){}
    finally{ ptyAvaMig = false; }
  }
  async function ptyAvaSave(name, uri){
    const base = 'lists?kind=eq.' + encodeURIComponent(PTY_AVA_KIND) + '&value=like.' + encodeURIComponent(String(name).replace(/[*%]/g, '') + '\u00a6*');
    /* عکس تازه اول به فضای ابری می‌رود و در lists فقط نشانی‌اش می‌ماند؛ اگر فضای ابری
       در دسترس نبود، مثل قبل تکه‌تکه در lists ذخیره می‌شود تا ثبت عکس از کار نیفتد */
    if(uri && /^data:/.test(uri)){ try{ uri = await avaUpS3(uri); }catch(er){} }
    if(uri && avaRef(uri)){
      const val = name + '\u00a6' + uri;
      await listsPut([{kind: PTY_AVA_KIND, value: val}], 'ignore');
      await supaFetch(base + '&value=neq.' + encodeURIComponent(val), {method:'DELETE'}).catch(() => {});
      ptyAvaHold.set(avaKey(name), {uri, at: Date.now()});
    }else if(uri){
      /* اول نسخهٔ تازه کامل نوشته و بازخوانی می‌شود، بعد نسخه‌های قبلی پاک می‌شوند؛
         اگر وسط کار خطا شود، عکس قبلی سر جایش می‌ماند */
      const ver = String(Date.now()), C = 1800, n = Math.ceil(uri.length / C), rows = [];
      for(let j = 0; j < n; j++) rows.push({kind: PTY_AVA_KIND, value: name + '\u00a6#' + j + '/' + n + '/' + ver + '\u00a6' + uri.slice(j * C, (j + 1) * C)});
      for(let i = 0; i < rows.length; i += 8)
        await listsPut(rows.slice(i, i + 8), 'ignore');
      const back = await supaFetch('lists?select=value&kind=eq.' + encodeURIComponent(PTY_AVA_KIND) + '&value=like.' + encodeURIComponent(String(name).replace(/[*%]/g, '') + '\u00a6#*/' + n + '/' + ver + '\u00a6*'), {prefer:'return=representation'}).catch(() => null);
      if(Array.isArray(back) && back.length < n) throw new Error('عکس کامل ذخیره نشد؛ دوباره تلاش کنید.');
      await supaFetch(base + '&value=not.like.' + encodeURIComponent(String(name).replace(/[*%]/g, '') + '\u00a6#*/' + ver + '\u00a6*'), {method:'DELETE'}).catch(() => {});
      ptyAvaHold.set(avaKey(name), {uri, at: Date.now()});
    }else{
      await supaFetch(base, {method:'DELETE'});
      ptyAvaHold.delete(avaKey(name));
    }
    if(uri){ ptyAva.set(avaKey(name), uri); ptyAvaNm.set(avaKey(name), name); ptyAvaDel.delete(avaKey(name)); } else { ptyAva.delete(avaKey(name)); ptyAvaDel.add(avaKey(name)); }
    try{ localStorage.setItem(('siteLogM.ptyAva.v1.' + (function(){ try{ return localStorage.getItem('siteLogM.project.v1') || 'p1'; }catch(e){ return 'p1'; } })()), JSON.stringify(Array.from(ptyAva.entries()))); }catch(e){}
    try{ clearNetCache(); }catch(e){}
  }

