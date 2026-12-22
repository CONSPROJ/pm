  /* ====== ابزار ====== */
  const faD = ['۰','۱','۲','۳','۴','۵','۶','۷','۸','۹'];
  /* سرعت: تبدیل ارقام با یک replace */
  const TOFA_C = new Map();
  /* شماره/کد سند: اگر حرف لاتین دارد (کدینگ ISO و...) همان‌طور، وگرنه رقم فارسی */
  window.noFa = v => { const t = String(v == null ? '' : v); return /[A-Za-z]/.test(t) ? t : toFa(t); };
  const toFa = n => { const s = String(n); if(!/[0-9]/.test(s)) return s; const c = TOFA_C.get(s); if(c !== undefined) return c;
    const r = s.replace(/[0-9]/g, d => faD[d]); if(TOFA_C.size > 30000) TOFA_C.clear(); TOFA_C.set(s, r); return r; };
  /* مدت با واحد مناسب: تا ۴۵ روز «روز»، تا یک سال «ماه و روز»، بیشتر «سال و ماه» */
  function faDur(days){
    const d = Math.round(Math.abs(Number(days)));
    if(!isFinite(d)) return toFa(days) + ' روز';
    if(d < 45) return toFa(d) + ' روز';
    if(d < 365){ const m = Math.floor(d / 30.44), r = Math.round(d - m * 30.44); return toFa(m) + ' ماه' + (r >= 1 ? ' و ' + toFa(r) + ' روز' : ''); }
    const y = Math.max(1, Math.floor((d + 15) / 365.25)), m = Math.max(0, Math.min(11, Math.round((d - y * 365.25) / 30.44)));
    return toFa(y) + ' سال' + (m >= 1 ? ' و ' + toFa(m) + ' ماه' : '');
  }
  window.faDur = faDur;
  const toEn = s => { const x = String(s == null ? '' : s); return /[\u06F0-\u06F9\u0660-\u0669]/.test(x) ? x
    .replace(/[\u06F0-\u06F9]/g, d => String(d.charCodeAt(0) - 0x06F0))
    .replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x0660)) : x; };
  const esc = s => String(s == null ? '' : s)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  const num = v => { const n = parseInt(toEn(v),10); return isNaN(n) ? 0 : n; };
  let uid = 0; const nid = p => p + '-' + (++uid);

  function g2j(gy,gm,gd){
    const gdm=[0,31,59,90,120,151,181,212,243,273,304,334]; let jy;
    if(gy<=1600){jy=0;gy-=621;}else{jy=979;gy-=1600;}
    const gy2=(gm>2)?(gy+1):gy;
    let days=(365*gy)+Math.floor((gy2+3)/4)-Math.floor((gy2+99)/100)+Math.floor((gy2+399)/400)-80+gd+gdm[gm-1];
    jy+=33*Math.floor(days/12053); days%=12053;
    jy+=4*Math.floor(days/1461); days%=1461;
    if(days>365){jy+=Math.floor((days-1)/365); days=(days-1)%365;}
    const jm=(days<186)?1+Math.floor(days/31):7+Math.floor((days-186)/30);
    const jd=1+((days<186)?(days%31):((days-186)%30));
    return [jy,jm,jd];
  }
  function todayShamsi(){
    const n = new Date(), [y,m,d] = g2j(n.getFullYear(), n.getMonth()+1, n.getDate());
    const p = x => String(x).padStart(2,'0');
    return toFa(y+'/'+p(m)+'/'+p(d));
  }
  /* دیروز به شمسی. تاریخ پیش‌فرض گزارش، چون گزارش‌های امروز معمولاً
     تا پایان روز ثبت نشده‌اند و باز شدن روی امروز صفحهٔ خالی می‌داد. */
  function yesterdayShamsi(){
    const n = new Date(Date.now() - 86400000);
    const j = g2j(n.getFullYear(), n.getMonth() + 1, n.getDate());
    const p = x => String(x).padStart(2,'0');
    return toFa(j[0] + '/' + p(j[1]) + '/' + p(j[2]));
  }

  /* خواندن تاریخ واردشده در هر شکلی: ۱۴۰۵/۸/۳، 1405-08-03، ۱۴۰۵.۸.۳، 14050803، ۳/۸/۱۴۰۵ (روز اول)، ٠٣/٠٨/١٤٠٥ (عربی)،
     ۰۵/۰۸/۰۳ (سال دورقمی) و میلادی 2026-10-25 (به شمسی)؛ روز نامعتبر (مثلاً ۳۱ مهر) رد می‌شود */
  function normDate(v){
    let t = toEn(String(v == null ? '' : v)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).trim();
    if(!t) return null;
    if(/^\d{8}$/.test(t)) t = t.slice(0, 4) + '/' + t.slice(4, 6) + '/' + t.slice(6);
    const p = t.replace(/[^\d]+/g,'/').split('/').filter(Boolean);
    if(p.length !== 3) return null;
    let y = +p[0], m = +p[1], d = +p[2];
    if(p[0].length <= 2 && p[2].length === 4){ y = +p[2]; d = +p[0]; }           /* روز/ماه/سال */
    else if(p[0].length === 2 && p[2].length <= 2 && y < 100){ y = 1400 + y; }   /* سال دورقمی */
    if(y >= 1900 && y <= 2200){ try{ const J = g2j(y, m, d); if(J){ y = J[0]; m = J[1]; d = J[2]; } }catch(e){ return null; } }
    const dim = m <= 6 ? 31 : (m <= 11 ? 30 : 30);
    if(!(y>=1300 && y<=1500 && m>=1 && m<=12 && d>=1 && d<=dim)) return null;
    const pad = x => String(x).padStart(2,'0');
    return toFa(y+'/'+pad(m)+'/'+pad(d));
  }

  /* ====== تبدیل هر تاریخی به شمسی ======
     ورودی می‌تواند «۱۴۰۵/۰۶/۰۸» یا «1405-06-08» یا «2026-08-30» یا ISO میلادی باشد.
     خروجی همیشه [سال، ماه، روز] شمسی است. */
  /* سرعت: هر تاریخ یک بار خوانده می‌شود (فهرست‌ها هزاران بار همان تاریخ‌ها را می‌خواندند) */
  const FAP_C = new Map();
  function faParts(v){
    const raw = String(v == null ? '' : v).trim();
    if(!raw) return null;
    const c = FAP_C.get(raw); if(c !== undefined) return c && c.slice();
    /* تاریخ‌های ثبت‌شده به شکل‌های دیگر (۳/۸/۱۴۰۵، 14050803، عدد عربی…) هم درست خوانده و نمایش داده می‌شوند */
    const r = faParts0(raw) || (function(){ const n = normDate(raw); return n ? toEn(n).split('/').map(Number) : null; })(); if(FAP_C.size > 20000) FAP_C.clear(); FAP_C.set(raw, r || null);
    return r && r.slice();
  }
  function faParts0(raw){
    if(/T/.test(raw) || /Z$/.test(raw) || /[+-]\d{2}:\d{2}$/.test(raw)){
      const p = (typeof stampParts === 'function') ? stampParts(raw) : null;
      if(!p) return null;
      try{ return g2j(p.y, p.m, p.d); }catch(e){ return null; }
    }
    const q = toEn(raw).replace(/[^0-9]+/g,'/').split('/').filter(Boolean);
    if(q.length < 3) return null;
    const y = +q[0], m = +q[1], d = +q[2];
    if(!(m >= 1 && m <= 12 && d >= 1 && d <= 31)) return null;
    if(y >= 1600){                      // سال میلادی → تبدیل به شمسی
      try{ return g2j(y, m, d); }catch(e){ return null; }
    }
    if(y >= 1200 && y <= 1600) return [y, m, d];   // خودش شمسی است
    return null;
  }
  // «۱۴۰۵/۰۶/۰۸» — اگر تاریخ خوانده نشد، همان متن اصلی برمی‌گردد
  function faDate(v){
    const j = faParts(v);
    if(!j) return toFa(String(v == null ? '' : v).trim());
    const pad = x => String(x).padStart(2,'0');
    return toFa(j[0] + '/' + pad(j[1]) + '/' + pad(j[2]));
  }

  /* ====== نمایش تاریخ به حروف ====== */
  const FA_MONTHS = ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور',
                     'مهر','آبان','آذر','دی','بهمن','اسفند'];
  const FA_DAYS = ['یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه','شنبه'];

  function faDateLong(faDate){
    const p = toEn(faDate).replace(/[^0-9]+/g,'/').split('/').filter(Boolean);
    if(p.length !== 3) return '';
    const y = +p[0], m = +p[1], d = +p[2];
    if(!(m >= 1 && m <= 12)) return '';
    let day = '';
    try{
      const g = j2g(y, m, d);
      day = FA_DAYS[new Date(g[0], g[1]-1, g[2]).getDay()] + ' ';
    }catch(e){}
    return day + toFa(d) + ' ' + FA_MONTHS[m-1] + ' ' + toFa(y);
  }
  function refreshDateLong(){
    /* روز هفته کنار برچسب «تاریخ» می‌نشیند. */
    const a = document.getElementById('dateLong');
    const b = document.getElementById('viewDateLong');
    if(a) a.textContent = faDateLong(document.getElementById('reportDate').value);
    if(b) b.textContent = faDateLong(document.getElementById('viewDate').value);
  }

  /* ====== عناصر ====== */
  const crewRows = document.getElementById('crewRows');
  const issueRows = document.getElementById('issueRows');
  const machineRows = document.getElementById('machineRows');
  const dateInput = document.getElementById('reportDate');
  const dateNote = document.getElementById('dateNote');
  const viewDate = document.getElementById('viewDate');
  const form = document.getElementById('reportForm');
  const statusMsg = document.getElementById('statusMsg');
  const submitBtn = document.getElementById('submitBtn');
  const loadBtn = document.getElementById('loadBtn');
  const dock = document.getElementById('dock');

