  /* ====== آب‌وهوای روز گزارش (از طریق سرور) ====== */
  /* ====== مرتب‌سازی محل کارکرد (طبقات) ====== */
  function zoneRank(z){
    const v = toEn(String(z || '')).trim();
    if(!v) return [2, 0, ''];
    let m;
    if((m = v.match(/^B\s*(\d+)$/i)))          return [0, -parseInt(m[1],10), v];
    if(/^GF$/i.test(v) || v === 'همکف')          return [0, 0, v];
    if((m = v.match(/^طبقه\s*(\d+)\s*-$/)))     return [0, -parseInt(m[1],10), v];
    if((m = v.match(/^طبقه\s*(\d+)$/)))         return [0, parseInt(m[1],10), v];
    if((m = v.match(/^(\d{3,4})$/))){
      const n = parseInt(m[1],10);
      return [0, Math.floor(n/100) + n/100000, v];
    }
    return [1, 0, v];
  }
  /* گروه‌بندی هر فهرستی بر اساس محل/طبقه، مرتب‌شده از پایین به بالا.
     خروجی: [[نام محل، ردیف‌ها], ...] */
  /* برچسب خوانای محل گزارش: «طبقهٔ ۴ · لابی»، «طبقهٔ ۱۰ · واحد ۱۰۱»؛ عدد تنها اگر واحد یا طبقه باشد درست خوانده می‌شود */
  function hrZoneLbl(z){
    z = String(z || '').trim(); if(!z) return '';
    try{
      z = zmRight(z); const P = slParse(z);
      if(P && P.fs && P.fs.length && !P.raw){
        const fl = k => k === 'ALL' ? 'همهٔ طبقات' : floorLabel(k);
        const l1 = v => { v = String(v || '').trim(); if(!v) return ''; return /^\d{3,4}$/.test(toEn(v)) ? 'واحد ' + toFa(toEn(v)) : v; };
        if(P.per) return P.fs.map(k => fl(k) + (P.per[k] ? ' · ' + l1(P.per[k]) : '')).join('؛ ');
        return P.fs.map(fl).join('، ') + (P.l1 ? ' · ' + l1(P.l1) : '');
      }
    }catch(e){}
    return z;
  }
  function groupByZone(list, getZone, emptyLabel){
    const m = new Map(), disp = new Map();
    (list || []).forEach(r => {
      let z = String(getZone(r) || '').trim();
      if(z){ try{ z = zmRight(z); if(/^\d+$/.test(z)) z = toFa(z); const k = zmKey(z); if(!disp.has(k)) disp.set(k, z); z = disp.get(k); }catch(e){} }
      z = z || (emptyLabel || 'بدون محل');
      if(!m.has(z)) m.set(z, []);
      m.get(z).push(r);
    });
    return Array.from(m.entries()).sort((a, b) => byZone({z:a[0]}, {z:b[0]}));
  }

  function byZone(a, b){
    const ra = zoneRank(a.z), rb = zoneRank(b.z);
    if(ra[0] !== rb[0]) return ra[0] - rb[0];
    if(ra[1] !== rb[1]) return ra[1] - rb[1];
    if(ra[2] !== rb[2]) return String(ra[2]).localeCompare(String(rb[2]), 'fa');
    return String(a.c || '').localeCompare(String(b.c || ''), 'fa');
  }

  /* ====== خواندن گزارش‌ها ====== */
  const F = {
    engineer:['مهندس','نام مهندس','مهندس ناظر','تهیه‌کننده','تهیه کننده','تهیه‌کنندهٔ گزارش','engineer'],
    contractor:['پیمانکار','نام پیمانکار','contractor'],
    ostad:['استادکار','ostad'], shagerd:['شاگرد','shagerd'],
    zone:['محل کارکرد','محل','zone'], sub:['محل جزء','موقعیت جزء','موقعیت','subzone'],
    activity:['شرح فعالیت','فعالیت','activity'],
    skill:['تخصص','رشته','skill'], id:['شناسه','id'],
    time:['زمان ثبت','تاریخ ثبت','timestamp'], date:['تاریخ'], rid:['شناسه گزارش'],
    project:['پروژه','نام پروژه','project'], photos:['عکس','photos']
  };
  // نام ستون‌ها با فاصلهٔ اضافه یا نیم‌فاصله هم درست تشخیص داده شود
  const NK_C = new Map();
  function normKey(k){
    const c = NK_C.get(k); if(c !== undefined) return c;
    const r = normKey0(k); if(NK_C.size > 5000) NK_C.clear(); NK_C.set(k, r); return r;
  }
  function normKey0(k){
    return String(k == null ? '' : k)
      .replace(/[\u200c\u200e\u200f\ufeff]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
  /* نام ستون‌ها یک بار نرمال می‌شوند (نقشهٔ «نام نرمال ← نام اصلی»)، ولی مقدار هر بار
     از خودِ ردیف خوانده می‌شود */
  const pickKeys = (row, force) => {
    let kk = row.__kk;
    if(!kk || force){
      const ks = Object.keys(row);
      kk = {map: {}, n: ks.length};
      ks.forEach(k => { kk.map[normKey(k)] = k; });
      try{ Object.defineProperty(row, '__kk', {value: kk, enumerable: false, configurable: true, writable: true}); }
      catch(e){ try{ row.__kk = kk; }catch(e2){} }
    }
    return kk;
  };
  /* تاریخ اتمام قرارداد فقط از ستون خودش؛ تطابق تقریبی ممکن بود «موعد اتمام» یا «تاریخ شروع» را بردارد
     و قراردادِ بی‌تاریخ اتمام را بحرانی کند. */
  const cEndRaw = row => { try{ if(!row || typeof row !== 'object') return ''; if(row['تاریخ اتمام قرارداد'] != null) return String(row['تاریخ اتمام قرارداد']).trim(); const kk = pickKeys(row), k = kk.map[normKey('تاریخ اتمام قرارداد')]; const v = k === undefined ? '' : row[k]; return v == null ? '' : String(v).trim(); }catch(e){ return ''; } };
  window.cEndRaw = cEndRaw;
  /* ویرایش (Rev) صورت وضعیت: فقط از ستون خودش */
  const sRevRaw = row => { try{ if(!row || typeof row !== 'object') return ''; const v = row['ویرایش صورت وضعیت']; return v == null ? '' : String(v).trim(); }catch(e){ return ''; } };
  window.sRevRaw = sRevRaw;
  const pick = (row, keys) => {
    if(!row || typeof row !== 'object') return '';
    if(!keys) return '';               // کلید نامعتبر، به‌جای خطا مقدار خالی
    let kk = pickKeys(row), NK = PICK_NK.get(keys);
    if(!NK || NK.length !== keys.length){ NK = Array.from(keys, normKey); if(typeof keys === 'object') PICK_NK.set(keys, NK); }
    const exactHit = () => {
      for(let i = 0; i < NK.length; i++){
        const ok = kk.map[NK[i]];
        if(ok === undefined) continue;
        const v = row[ok];
        if(v != null && String(v).trim() !== '') return String(v).trim();
      }
      return null;
    };
    // ۱) تطابق دقیق نام ستون
    let hit = exactHit();
    if(hit != null) return hit;
    /* ستونی که بعداً به ردیف اضافه شده (مثلاً پیوست تازه) */
    if(keys.some(k => Object.prototype.hasOwnProperty.call(row, k) && kk.map[normKey(k)] === undefined)){ kk = pickKeys(row, true); hit = exactHit(); if(hit != null) return hit; }
    /* ستون دقیقاً هست ولی خالی است → خالی برمی‌گردد.؛ «تاریخ اقدام»ِ پاک‌شده
       «تاریخ صورتجلسه» را نشان می‌داد و با ذخیرهٔ فرم دوباره نوشته می‌شد (موعدِ پاک‌نشدنی) */
    if(NK.some(k => kk.map[k] !== undefined)) return '';
    // ۲) تطابق تقریبی: اگر نام ستون در شیت کمی فرق داشته باشد
    /* سرعت: ستون‌های نامزد تطابق تقریبی برای هر «مجموعهٔ ستون‌ها × کلیدها» یک بار حساب می‌شود */
    if(!kk.sig) kk.sig = Object.keys(kk.map).join('\u0001');
    let byK = PICK_FZ.get(keys); if(!byK){ byK = new Map(); try{ PICK_FZ.set(keys, byK); }catch(e){} }
    let cand = byK.get(kk.sig);
    if(!cand){
      cand = []; const names = Object.keys(kk.map);
      for(const k of keys){ const nk = normKey(k); for(const n of names) if(n && (n.indexOf(nk) !== -1 || nk.indexOf(n) !== -1)) cand.push(kk.map[n]); }
      if(byK.size > 200) byK.clear(); byK.set(kk.sig, cand);
    }
    for(const c of cand){ const v = row[c]; if(v != null && String(v).trim() !== '') return String(v).trim(); }
    return '';
  };
  const PICK_FZ = new WeakMap(), PICK_NK = new WeakMap(); /* نام‌های نرمال‌شدهٔ هر فهرست کلید، یک بار */

  // گزارش‌دهندگان اصلی که هر روز باید گزارش بدهند. ادمین در پنل مدیریت
  // فهرست را عوض می‌کند و برای روزهای خاص «رفع ایراد» می‌زند.
  /* فهرست پیش‌فرض فقط مال پروژهٔ اصلی است؛ پروژهٔ تازه تا ادمین گزارش‌دهنده تعیین نکند، هیچ‌کس را موظف نمی‌داند */
  /* گزارش‌دهندگان الزامی فقط از تنظیم سرور (lists «گزارش‌دهندگان»)؛ فهرست قدیمیِ داخل کد فقط یک بار به سرور منتقل می‌شود */
  /* گزارش‌دهندگان موظف فقط از تنظیم سرور («گزارش‌دهندگان») می‌آیند */
  const REQUIRED_REPORTERS = [];
  const RPT_KIND = 'گزارش‌دهندگان';
  let rptCfg = {req: null, ex: []};            // ex: «روز|نام|ثبت‌کننده|تاریخ ثبت»
  function rptCfgLoad(lists){
    const raw = (lists && lists[RPT_KIND]) || [];
    if(!raw.length) return;
    try{ rptCfg = Object.assign({req:null, ex:[]}, JSON.parse(raw[0]) || {}); }catch(e){ return; }
    if(Array.isArray(rptCfg.req)) REQUIRED_REPORTERS.splice(0, REQUIRED_REPORTERS.length, ...rptCfg.req.filter(n => { try{ return !window.__pjPeopleOk || window.__pjPeopleOk(n); }catch(e){ return true; } }));
  }
  window.rptHasCfg = () => !!(rptCfg && Array.isArray(rptCfg.req));
  window.rptSetReq = async L => { REQUIRED_REPORTERS.splice(0, REQUIRED_REPORTERS.length, ...L); await rptCfgSave(); };
  async function rptCfgSave(){
    rptCfg.req = REQUIRED_REPORTERS.slice();
    try{ await listsDel(RPT_KIND); }catch(e){}
    await listsPut([{kind: RPT_KIND, value: JSON.stringify(rptCfg)}], 'merge');
    clearNetCache();
  }
  /* وظیفهٔ هر گزارش‌دهنده: گزارش روزانه (با ساعت مهلت)، گزارش کارگری (مجموع روز، با ساعت
     مهلت)، اضافه‌کاری فردا و انتقال مصالح (اختیاری). یادآورِ گزارش کارگری فقط به خودِ شخص،
     مدیریت کارگری و ادمین می‌رود. */
  const CREW_MISS_T = 'گزارش کارگری ثبت‌نشده';
  function rptDuty(n){
    const o = ((rptCfg.duty || {})[nameKey(n)]) || {};
    return {d: o.d !== false, dt: o.dt || '17:00', c: !!o.c, ct: o.ct || '17:00', o: !!o.o, m: !!o.m};
  }
  const rptHM = s0 => { const m = /(\d{1,2}):(\d{2})/.exec(toEn(String(s0 || ''))); return m ? (+m[1]) * 60 + (+m[2]) : 17 * 60; };
  const rptBefore = (fa, hm) => { if(dayKey(fa) !== dayKey(todayShamsi())) return false; const n = new Date(); return n.getHours() * 60 + n.getMinutes() < rptHM(hm); };
  /* روزی که ادمین برای این نفر «رفع ایراد» زده، گزارش‌داده حساب می‌شود */
  function rptExcused(dateFa, who){
    const dk = dayKey(dateFa), nk = nameKey(who);
    /* مرخصی روزانهٔ تأییدشده هم روزِ معاف است */
    try{ if(leaveOnDay(dateFa, who)) return true; }catch(e){}
    /* خارج از دورهٔ همکاری، گزارشی از او انتظار نمی‌رود */
    try{ if(staffOut(who, dateFa)) return true; }catch(e){}
    return (rptCfg.ex || []).some(x => { const p = String(x).split('|'); return dayKey(p[0]) === dk && nameKey(p[1]) === nk; });
  }
  const REPORT_DEADLINE_HOUR = pmRule('reportHour', 17);

  /* ====== نام مستعار ======
     ادمین می‌تواند بگوید «نام الف همان نام ب است» بی‌آنکه رکوردی عوض
     شود. همهٔ مقایسه‌ها (nameKey و normName) نام مستعار را به نام اصلی
     برمی‌گردانند؛ پس هر دو نام با همان کاربری و همان پرونده کار می‌کنند. */
  const ALIAS_KIND = 'نام مستعار';
  const ALIAS_SEP = '⇢';
  const NAME_ALIAS = new Map();      // کلید خام نام مستعار → {n: نام اصلی، k: کلید خام اصلی}
  const NORM_ALIAS = new Map();      // normName خام مستعار → normName خام اصلی
  let aliasPairs = [];               // [{a, b}]
  function aliasLoad(lists){
    const raw = (lists && lists[ALIAS_KIND]) || [];
    aliasPairs = raw.map(v => { const p = String(v).split(ALIAS_SEP); return {a: (p[0] || '').trim(), b: (p[1] || '').trim()}; })
      .filter(x => x.a && x.b);
    aliasRebuild();
  }
  function aliasRebuild(){
    NAME_ALIAS.clear(); NORM_ALIAS.clear();
    try{ NORM_CACHE.clear(); }catch(e){}
    aliasPairs.forEach(x => {
      NAME_ALIAS.set(nameKeyRaw(x.a), {n: x.b, k: nameKeyRaw(x.b)});
      try{ NORM_ALIAS.set(normNameRaw(x.a), normNameRaw(x.b)); }catch(e){}
    });
    try{ NORM_CACHE.clear(); }catch(e){}
  }
  async function aliasSave(){
    await listsDel(ALIAS_KIND).catch(() => {});
    if(aliasPairs.length) await listsPut(aliasPairs.map(x => ({kind: ALIAS_KIND, value: x.a + ALIAS_SEP + x.b})), 'merge');
    aliasRebuild();
    clearNetCache();
  }
  /* اتصال دو نام به یک نفر (نام مستعار) — برای تطبیق حساب‌ها و افراد ثبت‌شده؛ هیچ رکوردی بازنویسی نمی‌شود */
  window.idAlias = async (from, to) => { from = String(from || '').trim(); to = String(to || '').trim(); if(!from || !to || nameKeyRaw(from) === nameKeyRaw(to)) return;
    const root = canonicalName(to);
    aliasPairs = aliasPairs.filter(x => nameKeyRaw(x.a) !== nameKeyRaw(from)).map(x => nameKeyRaw(x.b) === nameKeyRaw(from) ? {a: x.a, b: root} : x);
    aliasPairs.push({a: from, b: root}); await aliasSave(); };
  window.idUnalias = async a => { aliasPairs = aliasPairs.filter(x => nameKeyRaw(x.a) !== nameKeyRaw(a)); await aliasSave(); };
  window.idAliasList = () => aliasPairs.slice();
  function canonicalName(n){
    const hit = NAME_ALIAS.get(nameKeyRaw(n));
    return hit ? hit.n : n;
  }
  function nameKey(n){
    const x = nameKeyRaw(n);
    const al = NAME_ALIAS.size ? NAME_ALIAS.get(x) : null;
    return al ? al.k : x;
  }
  const NKR_C = new Map();
  function nameKeyRaw(n){
    const c = NKR_C.get(n); if(c !== undefined) return c;
    const r = nameKeyRaw0(n); if(NKR_C.size > 20000) NKR_C.clear(); NKR_C.set(n, r); return r;
  }
  function nameKeyRaw0(n){
    let x = String(n || '')
      .replace(/[\u200c\u200e\u200f\s]/g, '')
      .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک');
    // «آقای مهندس علی فلانی» هم باید با «علی فلانی» یکی شود
    let before;
    do{ before = x; x = x.replace(/^(آقای|خانم|مهندس|جناب|سرکار|دکتر)/, ''); }
    while(x !== before);
    return x;
  }
  function pastDeadline(faDate){
    const p = toEn(faDate).replace(/[^0-9]+/g,'/').split('/').filter(Boolean);
    if(p.length !== 3) return false;
    try{
      const g = j2g(+p[0], +p[1], +p[2]);
      if(new Date(g[0], g[1]-1, g[2]).getDay() === 5) return false;   // جمعه یادآوری ندارد
      return new Date() >= new Date(g[0], g[1]-1, g[2], REPORT_DEADLINE_HOUR, 0, 0);
    }catch(e){ return false; }
  }

  /* ====== یادآوری گزارش‌های ثبت‌نشده ======
     برای هر روزِ غیرجمعه که مهلتش گذشته و گزارشی ثبت نشده،
     یک اعلان برای خود گزارش‌دهنده و برای سطح ۱ و ۲ فرستاده می‌شود.
     تا وقتی گزارش ثبت نشود، هر روز تکرار می‌شود. */
  const MISS_KIND = 'missing';
  const MISS_BACK_DAYS = pmRule('missBackDays', 3);          // اعلان نقص گزارش فقط تا سه روز قبل
  /* اعلان‌های «گزارش ثبت‌نشده» که صاحبشان بعداً گزارش داده است */
  const missResolved = new Set();
  /* «روز|نام» هرکسی که واقعاً گزارش داده — برای اینکه اعلانِ اشتباه دیده نشود */
  const reportedSet = new Set();

  /* مثل pastDeadline ولی جمعه را هم حساب می‌کند */
  function pastDeadlineAny(faDate){
    const p = faParts(faDate);
    if(!p) return false;
    try{
      const g = j2g(p[0], p[1], p[2]);
      return new Date() >= new Date(g[0], g[1]-1, g[2], REPORT_DEADLINE_HOUR, 0, 0);
    }catch(e){ return false; }
  }

  function isFridayFa(faDate){
    const p = faParts(faDate);
    if(!p) return false;
    try{
      const g = j2g(p[0], p[1], p[2]);
      return new Date(g[0], g[1]-1, g[2]).getDay() === 5;
    }catch(e){ return false; }
  }

  async function checkMissingReports(){
    try{ await checkMissingReports0(); }
    finally{ try{ settleBell(); }catch(e){} }
  }
  async function checkMissingReports0(){
    /* پروژه‌ای که گزارش روزانهٔ کارگاه ندارد (مرحلهٔ طراحی یا بخش خاموش) اعلان نقص گزارش نمی‌سازد */
    try{ if(window.pjSiteOn && !window.pjSiteOn()) return; }catch(e){}
    try{
      const today = todayShamsi();
      const end = faToDate(today);
      if(!end) return;

      // روزهای غیرجمعه‌ای که مهلتشان گذشته
      const days = [];
      for(let i = 1; i <= MISS_BACK_DAYS; i++){
        const d = new Date(end.getTime() - (i - 1) * 86400000);
        const j = g2j(d.getFullYear(), d.getMonth() + 1, d.getDate());
        const fa = j[0] + '/' + String(j[1]).padStart(2,'0') + '/' + String(j[2]).padStart(2,'0');
        if(isFridayFa(fa)) continue;         // جمعه‌ها اعلانی فرستاده نمی‌شود
        if(!pastDeadlineAny(fa)) continue;
        days.push(fa);
      }
      if(!days.length) return;

      /* تاریخ‌ها را دقیق و با «in» می‌پرسیم، نه با مقایسهٔ بزرگ‌تر/کوچک‌ترِ
         رشته‌ای — چون اگر ارقام فارسی ذخیره شده باشد آن مقایسه جواب نمی‌دهد
         و همه «گزارش‌نداده» تشخیص داده می‌شوند. */
      const seen = new Set();
      let queryOk = false;
      const dayVariants = [];
      days.forEach(d2 => {
        dayVariants.push(d2);
        const fa2 = toFa(d2);
        if(fa2 !== d2) dayVariants.push(fa2);      // نسخهٔ ارقام فارسی هم پرسیده شود
      });
      const inList = dayVariants.map(v => '"' + v + '"').join(',');

      const PAGE = 1000;
      for(let off = 0; off < 40000; off += PAGE){
        const q = 'date_fa=in.(' + encodeURIComponent(inList) + ')'
                + '&select=date_fa,engineer&limit=' + PAGE + '&offset=' + off;
        let page = null;
        try{ page = await supaFetch('activities?' + q); }
        catch(e){ page = null; break; }
        queryOk = true;
        (page || []).forEach(r => {
          const dk = dayKey(r.date_fa);
          if(dk && r.engineer){
            const k2 = dk + '|' + nameKey(r.engineer);
            seen.add(k2); reportedSet.add(k2);
          }
        });
        if(!page || page.length < PAGE) break;
      }
      // اگر خواندن نشد، نه اعلانی ساخته می‌شود نه چیزی پاک — چون «نمی‌دانیم»
      if(!queryOk) return;
      // روزهای «رفع ایراد»شده مثل گزارش‌داده حساب می‌شوند
      days.forEach(d3 => REQUIRED_REPORTERS.forEach(w => {
        if(rptExcused(d3, w)) seen.add(dayKey(d3) + '|' + nameKey(w));
      }));

      // اعلان‌های موجود، تا تکراری فرستاده نشود
      const olds = await supaFetch('nudges?kind=eq.' + MISS_KIND
        + '&select=id,title,to_name&limit=2000').catch(() => []);
      const had = new Set((olds || []).map(x => String(x.title || '')));
      const hadTo = new Set((olds || []).map(x => String(x.title || '') + '|' + nameKey(x.to_name)));
      /* گزارش کارگری: چه کسی برای کدام روز ثبت کرده */
      const crewW = REQUIRED_REPORTERS.filter(w => rptDuty(w).c);
      const crewSeen = new Set();
      let crewOk = !crewW.length;
      if(crewW.length){
        try{
          const cr = await supaFetch('worker_daily?select=date_fa,engineer&date_fa=in.(' + encodeURIComponent(inList) + ')&limit=5000');
          (cr || []).forEach(r => { const dk = dayKey(r.date_fa); if(dk && r.engineer) crewSeen.add(dk + '|' + nameKey(r.engineer)); });
          crewOk = true;
        }catch(e){ crewOk = false; }
      }

      // ---- پاک‌سازی: هر اعلانی که صاحبش بعداً گزارش داده، حذف می‌شود ----
      const staleIds = [];
      const req = n => REQUIRED_REPORTERS.some(x => nameKey(x) === nameKey(n));
      (olds || []).forEach(x => {
        const t = String(x.title || '');
        const pr = t.split(' — ');            // «گزارش ثبت‌نشده — تاریخ — نام»
        if(pr[0] === CREW_MISS_T && pr.length >= 3){
          if(!req(pr[2]) || !rptDuty(pr[2]).c || (crewOk && crewSeen.has(dayKey(pr[1]) + '|' + nameKey(pr[2])))){ missResolved.add(t); if(x.id) staleIds.push(x.id); }
          return;
        }
        if(pr.length < 3){                    // عنوان ناشناخته، کنار گذاشته می‌شود
          missResolved.add(t); if(x.id) staleIds.push(x.id); return;
        }
        // نامی که دیگر جزو گزارش‌دهندگان موظف نیست
        if(!req(pr[2])){
          missResolved.add(t); if(x.id) staleIds.push(x.id); return;
        }
        const dk = dayKey(pr[1]);
        if(!dk) return;
        if(seen.has(dk + '|' + nameKey(pr[2]))){
          missResolved.add(t);                // فوری از نمایش کنار می‌رود
          if(x.id) staleIds.push(x.id);
        }
      });
      if(staleIds.length){
        for(let i2 = 0; i2 < staleIds.length; i2 += 40){
          const chunk = staleIds.slice(i2, i2 + 40);
          try{
            await supaFetch('nudges?id=in.(' + chunk.map(encodeURIComponent).join(',') + ')',
              {method:'DELETE'});
          }catch(e){ /* اگر حذف ممکن نبود، فیلتر نمایش کافی است */ }
        }
        if(typeof invalidateNudges === 'function') invalidateNudges();
      }
      if(staleIds.length || missResolved.size){
        try{
          await loadNotif(true);
          if(!document.getElementById('notifModal').hidden) renderNotif();
          refreshBell();
        }catch(e){}
      }

      const body = [];

      /* گیرندگان یادآور کارگری: خودِ شخص، مدیریت کارگری (سطح ۵) و ادمین */
      const crewTo = who => { const L = [who]; try{ listNames().forEach(n => { if(isAdminName(n) || canUser(n, 'crew.boss')) L.push(n); }); }catch(e){} const sn = new Set(); return L.filter(n => { const k = nameKey(n); if(!k || sn.has(k)) return false; sn.add(k); return true; }); };
      if(crewOk) days.forEach(fa => crewW.forEach(who => {
        const du = rptDuty(who);
        if(rptBefore(fa, du.ct) || rptExcused(fa, who) || crewSeen.has(dayKey(fa) + '|' + nameKey(who))) return;
        const title = CREW_MISS_T + ' — ' + fa + ' — ' + who;
        const msg = 'گزارش کارگری روز ' + faDate(fa) + ' (حضور، کارکرد' + (du.o ? '، اضافه‌کاری فردا' : '') + ') برای ' + who + ' تا ساعت ' + toFa(du.ct) + ' ثبت نشده است.';
        crewTo(who).forEach(to => { if(hadTo.has(title + '|' + nameKey(to))) return;
          body.push({date_fa: today, from_name: 'سامانه', to_name: to, kind: MISS_KIND, item_id: null, title, message: msg, seen:false}); });
      }));
      days.forEach(fa => {
        REQUIRED_REPORTERS.forEach(who => {
          const du0 = rptDuty(who);
          if(!du0.d || rptBefore(fa, du0.dt)) return;
          if(seen.has(dayKey(fa) + '|' + nameKey(who))) return;
          const title = 'گزارش ثبت‌نشده — ' + fa + ' — ' + who;
          if(had.has(title)) return;
          const msg = 'گزارش روز ' + faDate(fa) + ' برای ' + who + ' ثبت نشده است.';
          // فقط یک ردیف: ادمین و مدیریت همین ردیف را در جریان اعلان‌ها می‌بینند
          body.push({date_fa: today, from_name: 'سامانه', to_name: who,
                     kind: MISS_KIND, item_id: null, title, message: msg, seen:false});
        });
      });

      if(body.length) await supaFetch('nudges', {method:'POST', body});
      if(body.length && typeof invalidateNudges === 'function') invalidateNudges();
      try{
        if(typeof refreshBell === 'function') refreshBell();
        const nm = document.getElementById('notifModal');
        if(nm && !nm.hidden && typeof renderNotif === 'function') renderNotif();
      }catch(e){}
    }catch(e){ /* یادآوری اختیاری است */ }
  }

  // نام کسی که الان پای فرم است؛ مبنای اجازهٔ ویرایش
  function meNow(){
    return String(document.getElementById('engineerName').value || mineEng || '').trim();
  }

