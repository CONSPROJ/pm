  /* ====== تطبیق محل‌ها و تخصص‌ها با فضاها و واحدها ======
     محل‌هایی که در گزارش‌ها نوشته شده ولی به طبقه/واحد/فضای تعریف‌شده نمی‌خورند، اینجا
     به یکی از آن‌ها وصل می‌شوند (همان «محل مستعار»؛ گزارش‌های قبلی دست نمی‌خورند ولی همه‌جا
     با نام درست خوانده می‌شوند). تخصص‌های گزارش هم با تخصص‌های پیشرفت یکی می‌شوند. */
  /* ====== موتور تطبیق محل ======
     متن آزادِ محل (گزارش روزانه، مانع، فعالیت) با همهٔ جاهای تعریف‌شده سنجیده می‌شود: طبقه‌ها،
     واحدها، فضاهای هر طبقه و فضاهای عمومی. یکسان‌سازی حروف و ارقام، برگردان واژه‌های لاتین
     (lobby ← لابی)، هم‌معنی‌ها (لیفت ← آسانسور)، شمارهٔ واحد، الگوی طبقه، فاصلهٔ ویرایشی و
     هم‌پوشانی واژه‌ها با هم امتیاز می‌سازند؛ خروجی چند پیشنهاد مرتب با درصد اطمینان است. */
  const LM_LAT = [[/\blobby\b/g, 'لابی'], [/\bparking\b|\bpark\b/g, 'پارکینگ'], [/\broof\b/g, 'بام'], [/\bfa[cç]ade\b|\bfasad\b/g, 'نما'],
    [/\bstair\s*case\b|\bstairs?\b/g, 'راه پله'], [/\belevator\b|\blift\b/g, 'آسانسور'], [/\bshaft\b|\bduct\b/g, 'داکت'], [/\bcore\b/g, 'هسته'],
    [/\bpool\b/g, 'استخر'], [/\bgym\b/g, 'سالن ورزش'], [/\bcorridor\b|\bhall\s*way\b/g, 'راهرو'], [/\byard\b|\bsite\b/g, 'محوطه'],
    [/\bnorth\b/g, 'شمالی'], [/\bsouth\b/g, 'جنوبی'], [/\beast\b/g, 'شرقی'], [/\bwest\b/g, 'غربی'], [/\bunit\b/g, 'واحد'], [/\bfloor\b|\blevel\b/g, 'طبقه'],
    [/\bbasement\b/g, 'زیرزمین'], [/\bmotor\s*room\b|\bmech(anical)?\b/g, 'موتورخانه'], [/\bwc\b|\btoilet\b/g, 'سرویس بهداشتی'], [/\bkitchen\b/g, 'آشپزخانه'],
    [/\bbath\s*room\b|\bbath\b/g, 'حمام'], [/\bbalcony\b/g, 'بالکن'], [/\bbed\s*room\b/g, 'اتاق خواب'], [/\bliving\b/g, 'پذیرایی'], [/\bterrace\b/g, 'تراس'], [/\bwarehouse\b|\bstore\b/g, 'انبار']];
  const LM_SYN = [[/لیفت/g, 'آسانسور'], [/پشت ?بام|روف/g, 'بام'], [/موتور ?خانه/g, 'موتورخانه'], [/دستشویی|توالت/g, 'سرویس بهداشتی'], [/سرویس(?! ?بهداشتی)/g, 'سرویس بهداشتی'],
    [/کریدور/g, 'راهرو'], [/هال(?!ی)/g, 'پذیرایی'], [/راه ?پله‌?ها/g, 'راه پله'], [/پاسیو/g, 'نورگیر'], [/فاسا?د/g, 'نما'], [/محوطه ?سازی/g, 'محوطه'], [/ایوان/g, 'بالکن']];
  const LM_STOP = new Set(['طبقه', 'طبقهٔ', 'واحد', 'محل', 'ناحیه', 'قسمت', 'بخش', 'در', 'و', 'به', 'از', 'کل', 'همه', 'همهٔ', 'فضای', 'فضا', 'سمت']);
  function lmNorm(v){
    let x = toEn(String(v == null ? '' : v)).toLowerCase();
    x = x.replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[ۀة]/g, 'ه').replace(/[أإآ]/g, m => m === 'آ' ? 'آ' : 'ا').replace(/[ً-ٰٟـ]/g, '').replace(/ٔ/g, '');
    LM_LAT.forEach(([r, t]) => { x = x.replace(r, ' ' + t + ' '); });
    x = x.replace(/[‌‏‎]/g, ' ').replace(/[^\p{L}\p{N}]+/gu, ' ');
    LM_SYN.forEach(([r, t]) => { x = x.replace(r, t); });
    /* «ط۵» = طبقهٔ ۵؛ «زیرزمین دوم» = زیرزمین ۲ */
    x = x.replace(/(^|\s)ط\s*(?=\d)/g, '$1طبقه ');
    const ORD = {'اول': 1, 'یکم': 1, 'یک': 1, 'دوم': 2, 'دو': 2, 'سوم': 3, 'سه': 3, 'چهارم': 4, 'چهار': 4, 'پنجم': 5, 'پنج': 5, 'ششم': 6, 'شش': 6, 'هفتم': 7, 'هفت': 7, 'هشتم': 8, 'هشت': 8, 'نهم': 9, 'نه': 9, 'دهم': 10, 'ده': 10};
    x = x.replace(/(طبقه|زیرزمین|منفی)\s+(اول|یکم|یک|دوم|دو|سوم|سه|چهارم|چهار|پنجم|پنج|ششم|شش|هفتم|هفت|هشتم|هشت|نهم|نه|دهم|ده)(?=\s|$)/g, (m, a, b) => a + ' ' + ORD[b]);
    return x.replace(/\s+/g, ' ').trim();
  }
  const lmToks = v => lmNorm(v).split(' ').filter(t => t && !LM_STOP.has(t) && !/^[a-z]{0,2}\d+[a-z]?$/.test(t) && !/^(زیرزمین|منفی|همکف)$/.test(t));
  function lmLev(a, b){
    if(a === b) return 0; if(!a.length) return b.length; if(!b.length) return a.length;
    let p = Array.from({length: b.length + 1}, (_, i) => i);
    for(let i = 1; i <= a.length; i++){ const c = [i]; for(let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; }
    return p[b.length];
  }
  const lmSim = (a, b) => { a = String(a); b = String(b); const m = Math.max(a.length, b.length); return m ? 1 - lmLev(a, b) / m : 1; };
  /* شباهت دو متن از روی واژه‌ها: هر واژهٔ مقصد بهترین هم‌تای خود را در متن پیدا می‌کند */
  function lmTokSim(srcT, dstT){
    if(!dstT.length) return 0;
    let sum = 0;
    dstT.forEach(d => { let best = 0; srcT.forEach(s0 => { let v = s0 === d ? 1 : (Math.min(d.length, s0.length) >= 4 && Math.min(d.length, s0.length) / Math.max(d.length, s0.length) >= 0.6 && (s0.indexOf(d) === 0 || d.indexOf(s0) === 0)) ? 0.86 : lmSim(s0, d); if(v < 0.72) v = 0; if(v > best) best = v; }); sum += best; });
    const cov = sum / dstT.length;
    const whole = lmSim(srcT.join(''), dstT.join(''));
    return Math.max(cov * (srcT.length > dstT.length + 2 ? 0.9 : 1), whole >= 0.8 ? whole : 0);
  }
  const lmCandC = {sig: '', L: []};
  function lmCands(){
    const F = spFloors(), sig = F.length + ':' + F.map(f => f.key + (f.units || []).length + spZonesOf(f.key).length).join(',') + ':' + spZonesOf('*').length;
    if(lmCandC.sig === sig) return lmCandC.L;
    const L = [];
    F.forEach(f => {
      L.push({f: f.key, l1: '', t: f.label, kind: 'floor', toks: []});
      (f.units || []).forEach(u => L.push({f: f.key, l1: String(u), t: spUnitLb(u) + ' · ' + f.label, kind: 'unit', u: String(u), toks: []}));
      spZonesOwn(f.key).forEach(z => L.push({f: f.key, l1: z, t: f.label + ' · ' + z, kind: 'zone', toks: lmToks(z)}));
    });
    spZonesOf('*').forEach(z => L.push({f: '', l1: z, t: z, kind: 'gzone', toks: lmToks(z)}));
    lmCandC.sig = sig; lmCandC.L = L;
    return L;
  }
  /* پیشنهادهای مرتب برای یک متن؛ هر پیشنهاد: {f, l1, t, sc (۰ تا ۱), why} */
  function lmMatch(text, n){
    const raw = String(text || '').trim(); if(!raw) return [];
    const norm = lmNorm(raw), T = lmToks(raw);
    let ks = []; try{ ks = floorKeysOf(raw) || []; if(!ks.length) ks = floorKeysOf(norm) || []; }catch(e){}
    const nums = (toEn(raw).match(/\d{3,4}/g) || []);
    const out = [];
    lmCands().forEach(c => {
      let sc = 0, why = '';
      if(c.kind === 'unit'){
        if(nums.indexOf(c.u) !== -1){ sc = 0.97; why = 'شمارهٔ واحد'; }
        else if(ks.length === 1 && ks[0] === c.f){ const m = toEn(raw).match(/واحد\s*(\d{1,2})(?!\d)/); if(m && c.u.slice(-2) === String(+m[1]).padStart(2, '0')){ sc = 0.9; why = 'واحد طبقه'; } }
      }else if(c.kind === 'floor'){
        if(ks.length === 1 && ks[0] === c.f){ sc = T.length ? 0.62 : 0.95; why = 'الگوی طبقه'; }
      }else{
        const ns = lmTokSim(T, c.toks);
        if(ns >= 0.6){
          if(c.kind === 'zone'){ const fm = ks.length ? (ks.indexOf(c.f) !== -1 ? 1 : 0) : 0.45; sc = ns * 0.72 + fm * 0.26; why = fm === 1 ? 'نام فضا و طبقه' : 'نام فضا'; }
          else { sc = ns * (ks.length > 1 && ns < 0.95 ? 0.8 : 0.92); why = 'فضای عمومی';
            /* فضای عمومی در یک طبقهٔ مشخص («طبقه ۵ لابی») → همان طبقه + فضا */
            if(ks.length === 1){ const fl = spFloors().find(f => f.key === ks[0]); if(fl){ out.push({f: fl.key, l1: c.l1, t: fl.label + ' · ' + c.l1, kind: 'zone', sc: Math.min(1, ns * 0.72 + 0.26), why: 'نام فضا و طبقه'}); } } }
        }
      }
      if(sc > 0.3) out.push(Object.assign({}, c, {sc: Math.min(1, sc), why}));
    });
    /* نام مستعارِ ثبت‌شده همیشه اول است */
    try{ const al = ZM_ALIAS.get(zmKey(raw)); if(al){ const P = slParse(al); out.unshift({f: (P.fs || [])[0] || '', l1: P.l1 || '', t: al, sc: 1, why: 'تطبیق ثبت‌شده'}); } }catch(e){}
    const seen = new Set();
    return out.sort((a, b) => b.sc - a.sc).filter(x => { const k = x.f + '|' + x.l1; if(seen.has(k)) return false; seen.add(k); return true; }).slice(0, n || 3);
  }
  window.lmMatch = lmMatch; window.lmNorm = lmNorm;
  const mt = {rows: null, sk: null, busy: false, all: false};
  function mtMatchOf(z){
    const c = canonicalZone(z), P = slParse(c);
    if(!P.raw && P.fs && P.fs.length) return {ok: true, to: c, P};
    /* تصمیم صریح (وصل کن / جای دیگر) یا «بیرون ساختمان» = حل‌شده، حتی اگر مقصد طبقه نداشته باشد (حیاط، محوطه، …) */
    try{ if(zmAliasPairs.some(x => zmKey(x.a) === zmKey(z)) || ZM_NOFL.has(zmKey(z)) || ZM_NOFL.has(zmKey(c))) return {ok: true, to: c, P}; }catch(e){}
    /* بازهٔ چند طبقه («طبقه ۳ تا ۷») خودش معنادار است */
    try{ if(/(تا|الی|-|–)/.test(c) && (floorKeysOf(c) || []).length > 1) return {ok: true, to: c, P}; }catch(e){}
    return {ok: false, P};
  }
  function mtSuggest(z){
    const M = lmMatch(z, 3);
    if(!M.length || M[0].sc < 0.55) return M.length ? {f: '', l1: '', alt: M} : null;
    return {f: M[0].f, l1: M[0].l1, sc: M[0].sc, why: M[0].why, alt: M.slice(1)};
  }
  async function mtLoad(){
    if(mt.busy) return; mt.busy = true;
    try{ mt.rows = await zmLoadRows(true); }catch(e){ mt.rows = null; }
    if(!Array.isArray(mt.rows) || !mt.rows.some(x => x.src && x.src.has && x.src.has('rep'))){ const m = new Map(); (mt.rows || []).forEach(x => { if(x.n > 0) m.set(x.z, x.n); }); (allRows || []).forEach(r => { const z = String(r['محل کارکرد'] || r.zone || '').trim(); if(z) m.set(z, (m.get(z) || 0) + 1); }); mt.rows = Array.from(m.entries()).map(([z, n]) => ({z, n})); }
    try{
      const m = new Map();
      let R1 = null; try{ R1 = await supaFetch('activities?select=zone,subzone&subzone=not.is.null&limit=50000', {prefer:'return=representation'}); }catch(e){}
      (Array.isArray(R1) ? R1 : (allRows || []).map(r => ({zone: r['محل کارکرد'] || r.zone, subzone: r['موقعیت جزء'] || r['محل جزء'] || r.subzone}))).forEach(r => { const sz = String(r.subzone || '').trim(); if(!sz) return; const k = sz + '¦' + String(r.zone || '').trim(); m.set(k, (m.get(k) || 0) + 1); });
      mt.sub = Array.from(m.entries()).map(([k, n]) => { const i = k.indexOf('¦'); return {s: k.slice(0, i), z: k.slice(i + 1), n}; });
    }catch(e){ mt.sub = []; }
    try{
      const m = new Map();
      const R0 = await supaFetch('activities?select=skill&skill=not.is.null&limit=50000', {prefer:'return=representation'});
      (Array.isArray(R0) ? R0 : (allRows || []).map(r => ({skill: r['تخصص'] || r.skill}))).forEach(r => String(r.skill || '').split(/[،,|]/).map(x => x.trim()).filter(Boolean).forEach(x => m.set(x, (m.get(x) || 0) + 1)));
      mt.sk = Array.from(m.entries()).map(([n, c]) => ({n, c}));
    }catch(e){ mt.sk = []; }
    mt.busy = false;
    if(sp.tab === 'mt') spRender();
    try{ window.__dcLocRefresh && window.__dcLocRefresh(); }catch(e){}
  }
  /* ====== بررسی نام‌ها: طبقات، محل‌ها و محل‌های جزء جدا ======
     هر سطح جدا (و هر طبقه جدا) بررسی می‌شود؛ نام‌هایی که شبیه‌اند و ممکن است اشتباه تایپی
     باشند کنار هم می‌آیند و یکی از سه کار: یکی کردن در یکی از دو نام، هم‌نام کردن هر دو با
     نامی تازه، یا «هر دو درست است» (دیگر پیشنهاد نمی‌شوند). */
  const MR_FL = /^(?:(?:طبقه[ٔٔ]?\s*|ط\s*)[\d۰-۹]+(?:\s*(?:تا|الی|-|–)\s*[\d۰-۹]+)?|[bB]\s*[\d۰-۹]+|(?:زیرزمین|منفی)\s*(?:[\d۰-۹]+|اول|دوم|سوم|چهارم|پنجم|یک|دو|سه)|همکف|[\d۰-۹]{1,2})(?=\s|$|[·،,\-])/;
  function mrSplit(z){
    const raw = String(z || '').trim(); let ks = []; try{ ks = floorKeysOf(raw) || []; if(!ks.length) ks = floorKeysOf(lmNorm(raw)) || []; }catch(e){}
    let fp = '', name = raw;
    try{ const P = slParse(raw); if(P && P.fs && P.fs.length && !P.raw){ return {ks: P.fs, fp: '', name: P.l1 || '', unit: /^\d+$/.test(P.l1 || '')}; } }catch(e){}
    const m = raw.match(MR_FL); if(m && ks.length){ fp = m[0].trim(); name = raw.slice(m[0].length).replace(/^[\s·،,\-]+/, '').trim(); }
    return {ks, fp, name, unit: /^[\d۰-۹]{3,4}$/.test(name)};
  }
  const MR_DIR = new Set(['شمالی', 'جنوبی', 'شرقی', 'غربی', 'شمال', 'جنوب', 'شرق', 'غرب', 'چپ', 'راست', 'بالا', 'پایین', 'بالایی', 'پایینی', 'جلو', 'عقب', 'جلویی', 'عقبی', 'داخلی', 'خارجی', 'اصلی', 'فرعی', 'قدیم', 'جدید']);
  const MR_FLW = /^(همکف|زیرزمین|منفی|پیلوت|طبقه|طبقات|پنت|هاوس|پنتهاوس|ط\d+|b\d+|\d{1,2}|اول|دوم|سوم|چهارم|پنجم|ششم|هفتم|هشتم|نهم|دهم)$/;
  const mrToks = v => lmNorm(v).split(' ').filter(Boolean);
  /* «مشکوک» یعنی واقعاً احتمال اشتباه نوشتن هست؛ «شمالی/جنوبی» یا شمارهٔ متفاوت یعنی دو جای جدا */
  function mrRel(a, b){
    const ka = lmNorm(a).replace(/\s+/g, ''), kb = lmNorm(b).replace(/\s+/g, '');
    if(ka === kb) return {cat: 'typo', sim: 1, why: 'فقط املا یا فاصله فرق دارد'};
    const ta = mrToks(a), tb = mrToks(b);
    const same = (x, y) => x === y || (x.length >= 3 && y.length >= 3 && lmSim(x, y) >= 0.8);
    const oa = ta.filter(x => !tb.some(y => same(x, y))), ob = tb.filter(y => !ta.some(x => same(x, y)));
    if(!oa.length && !ob.length){ return {cat: 'typo', sim: 0.95, why: 'احتمالاً اشتباه تایپی'}; }
    if(oa.length && ob.length){
      if(oa.concat(ob).some(x => MR_DIR.has(x) || /\d/.test(x))) return null;
      if(oa.length === 1 && ob.length === 1 && Math.min(oa[0].length, ob[0].length) >= 3){ const sm = lmSim(oa[0], ob[0]); if(sm >= 0.7) return {cat: 'typo', sim: 0.7 + sm * 0.25, why: '«' + oa[0] + '» و «' + ob[0] + '» شبیه‌اند؛ احتمالاً اشتباه تایپی'}; }
      return null;
    }
    const ex = oa.length ? oa : ob, longer = oa.length ? a : b, base = oa.length ? b : a;
    if(!mrToks(base).filter(x => !MR_FLW.test(x)).length) return null;
    if(ex.every(x => MR_FLW.test(x))) return {cat: 'floor', sim: 0.9, why: 'در «' + longer + '» نام طبقه هم آمده؛ می‌شود طبقه و محل را جدا کرد', longer, base, ex: ex.join(' ')};
    if(ex.length > 2 || ex.some(x => MR_DIR.has(x))) return null;
    return {cat: 'sub', sim: 0.75, why: '«' + longer + '» دقیق‌ترِ «' + base + '» است (' + ex.join(' ') + ')؛ اگر یک جاست یکی کنید', longer, base};
  }
  function mrPairs(names){
    const L = names.filter(x => x.v && !/^[\d۰-۹]+$/.test(x.v));
    const out = [];
    for(let i = 0; i < L.length; i++) for(let j = i + 1; j < L.length; j++){
      const a = L[i], b = L[j];
      if(ZM_DIST.has(zmPairKey(a.v, b.v))) continue;
      if(zmKey(canonicalZone(a.v)) === zmKey(canonicalZone(b.v))) continue;
      const r = mrRel(a.v, b.v); if(!r) continue;
      out.push(Object.assign({a, b}, r));
    }
    const ord = {typo: 0, floor: 1, sub: 2};
    return out.sort((x, y) => ord[x.cat] - ord[y.cat] || y.sim - x.sim || (y.a.n + y.b.n) - (x.a.n + x.b.n));
  }
  /* فرم جدا کردن / تغییر نام یک املا: طبقه (یک یا چند) + نام محل */
  function mrEdHtml(raw, opt){
    opt = opt || {}; const F = spFloors(); let ks = [];
    try{ ks = (opt.fs || floorKeysOf(opt.ex || raw) || []).slice(); if(ks.length > 6 || /طبقات|کلیه|همه/.test(opt.ex || raw)) ks = ['*']; }catch(e){}
    let nm = opt.name; if(nm == null){ try{ const S = mrSplit(raw); nm = S.ks.length ? S.name : raw; }catch(e){ nm = raw; } nm = String(nm || '').replace(MR_FL, '').replace(/\s*(?:طبقه|طبقات)\s*$/,'').trim() || raw; }
    return '<div class="mr-ed" data-mre="' + esc(raw) + '"><div class="mr-edh"><b>«' + esc(raw) + '»</b><small>طبقه و نام درست را تعیین کنید؛ گزارش‌های قبلی دست نمی‌خورند، همه‌جا درست خوانده می‌شوند</small></div>'
      + '<label class="mr-edn"><u>نام محل</u><input type="text" data-mren value="' + esc(nm) + '" list="zoneList" autocomplete="off"></label>'
      + '<div class="mr-edf"><u>طبقه</u><div class="mr-fq"><button type="button" data-mrq="*" class="' + (ks[0] === '*' ? 'on' : '') + '">همهٔ طبقات</button><button type="button" data-mrq="out">محوطه / بیرون ساختمان</button><button type="button" data-mrq="none">بدون طبقه</button></div>'
      + '<div class="mr-fg">' + F.map(f => '<button type="button" data-mrfk="' + esc(f.key) + '" class="' + (ks.indexOf(f.key) !== -1 ? 'on' : '') + '">' + esc(/^\d+$/.test(f.key) ? toFa(f.key) : f.key) + (toFa(f.key) === f.label.replace(/^طبقهٔ\s*/, '') || f.key === f.label.replace(/^طبقهٔ\s*/, '') ? '' : '<small>' + esc(f.label.replace(/^طبقهٔ\s*/, '')) + '</small>') + '</button>').join('') + '</div></div>'
      + '<div class="mr-eda"><button type="button" class="dz-b pri" data-mresave="1">ثبت</button><button type="button" class="dz-b" data-mrex="1">انصراف</button></div></div>';
  }
  function mrData(){
    const F = spFloors(), fl = new Map(), l1 = new Map(), l2 = new Map(), unk = new Map();
    (mt.rows || []).filter(x => x.n > 0).forEach(x => {
      const S = mrSplit(x.z);
      if(!S.ks.length && !ZM_NOFL.has(zmKey(x.z)) && !ZM_FLOOR.get(zmKey(x.z))){ const o = unk.get(x.z) || {v: x.z, n: 0}; o.n += x.n; unk.set(x.z, o); }
      S.ks.slice(0, 1).forEach(k => { const o = fl.get(k) || {k, n: 0, vars: new Map()}; o.n += x.n; const fv = S.fp || (S.name ? '' : x.z); if(fv) o.vars.set(fv, (o.vars.get(fv) || 0) + x.n); fl.set(k, o); });
      const nm = S.name || (S.ks.length ? '' : x.z); if(!nm || S.unit) return;
      const fk = S.ks.length === 1 ? S.ks[0] : '';
      const key = fk + '¦' + nm; const o = l1.get(key) || {v: nm, f: fk, n: 0}; o.n += x.n; l1.set(key, o);
    });
    (mt.sub || []).forEach(x => { const S = mrSplit(x.z), fk = S.ks.length === 1 ? S.ks[0] : ''; const key = fk + '¦' + x.s; const o = l2.get(key) || {v: x.s, f: fk, n: 0}; o.n += x.n; l2.set(key, o); });
    return {F, fl, l1: Array.from(l1.values()), l2: Array.from(l2.values()), unk: Array.from(unk.values())};
  }
  function mrHtml(){
    const D = mrData(), lv = (mt.lv === 'fl') ? 'fl' : 'l1', ff = mt.ff || '';
    /* محل و محل جزء یک مفهوم‌اند و با هم بررسی می‌شوند */
    D.l1 = D.l1.concat(D.l2);
    /* املاهایی که فقط در «ي/ی» یا فاصله فرق دارند یک نام‌اند (پرتکرارترین املا نمایش داده می‌شود) */
    const scope = A => { const m = new Map(); A.filter(x => !ff || (ff === '_' ? x.f === '' : x.f === ff)).forEach(x => { const k = zmKey(x.v); const o = m.get(k) || {v: x.v, n: 0, top: 0}; o.n += x.n; if(x.n > o.top){ o.top = x.n; o.v = x.v; } m.set(k, o); }); return Array.from(m.values()); };
    const N1 = scope(D.l1), N2 = scope(D.l2), P1 = mrPairs(N1), P2 = mrPairs(N2);
    let h = '<div class="mr"><div class="mr-seg">'
      + [['fl', 'طبقات', D.fl.size + D.unk.length, D.unk.length], ['l1', 'محل‌ها', N1.length, P1.length]].map(([k, t, n, w]) => '<button type="button" class="' + (lv === k ? 'on' : '') + '" data-mrlv="' + k + '"><b>' + t + '</b><small>' + toFa(n) + ' نام</small>' + (w ? '<i>' + toFa(w) + (k === 'fl' ? ' نامشخص' : ' مشکوک') + '</i>' : '') + '</button>').join('') + '</div>';
    if(lv !== 'fl'){
      const used = new Set(D.l1.map(x => x.f));
      h += '<div class="mr-ff"><button type="button" class="' + (!ff ? 'on' : '') + '" data-mrff="">همهٔ طبقات</button>' + D.F.filter(f => used.has(f.key)).map(f => '<button type="button" class="' + (ff === f.key ? 'on' : '') + '" data-mrff="' + esc(f.key) + '">' + esc(f.label) + '</button>').join('') + (used.has('') ? '<button type="button" class="' + (ff === '_' ? 'on' : '') + '" data-mrff="_">بدون طبقه</button>' : '') + '</div>';
    }
    if(lv === 'fl'){
      h += '<div class="mr-sh">هر طبقه و املاهایی که برایش نوشته شده <em>همهٔ این املاها یک طبقه حساب می‌شوند</em></div><div class="mr-fls">'
        + D.F.filter(f => D.fl.has(f.key)).map(f => { const o = D.fl.get(f.key); const V = Array.from(o.vars.entries()).sort((a, b) => b[1] - a[1]);
          return '<div class="mr-fc"><div><b>' + esc(f.label) + '</b><small>' + toFa(o.n) + ' ردیف</small></div><div class="mr-vs">' + (V.length ? V.map(([v, n]) => '<span>' + esc(v) + '<i>' + toFa(n) + '</i></span>').join('') : '<span class="mu">با نام طبقه</span>') + '</div>' + (V.length > 1 ? '<em class="mr-ok">✓ یکی</em>' : '') + '</div>'; }).join('') + '</div>';
      if(D.unk.length) h += '<div class="mr-sh">طبقهٔ این محل‌ها شناخته نشد <em>' + toFa(D.unk.length) + ' نام؛ برای هر کدام طبقه (یک یا چند)، «همهٔ طبقات»، «محوطه» یا «بدون طبقه» را بزنید و در صورت نیاز نامش را اصلاح کنید</em></div><div class="mr-uk">'
        + D.unk.sort((a, b) => b.n - a.n).slice(0, 80).map(x => { const g = lmMatch(x.v, 1)[0];
          return '<div class="mr-ur" data-mrz="' + esc(x.v) + '"><button type="button" class="mr-nm" data-mredit="' + esc(x.v) + '"><b>' + esc(x.v) + '</b><small>' + toFa(x.n) + ' ردیف</small></button>'
            + (g && g.sc >= 0.6 ? '<button type="button" class="mr-sug" data-mrapply="' + esc(x.v) + '" data-f="' + esc(g.f) + '" data-l="' + esc(g.l1) + '">پیشنهاد: ' + esc(g.t) + ' <i>' + toFa(Math.round(g.sc * 100)) + '٪</i></button>' : '<span class="mr-nosug">پیشنهادی نیست</span>')
            + '<button type="button" class="dz-b" data-mredit="' + esc(x.v) + '">تعیین طبقه و نام</button></div>'; }).join('') + '</div>';
      return h + '</div>';
    }
    const N = N1, P = P1; void N2; void P2;
    h += '<div class="mr-sh">نام‌های شبیه <em>' + (P.length ? toFa(P.length) + ' جفت که ممکن است اشتباه نوشته شده باشند' : 'جفت مشکوکی نیست ✓') + '</em></div>';
    const CAT = {typo: 'احتمال اشتباه تایپی', floor: 'نام طبقه داخل نام محل', sub: 'یکی دقیق‌تر از دیگری'};
    if(P.length) h += '<div class="mr-ps">' + P.slice(0, 60).map(x => '<div class="mr-p c-' + x.cat + '" data-mra="' + esc(x.a.v) + '" data-mrb="' + esc(x.b.v) + '">'
        + '<div class="mr-pt"><i>' + CAT[x.cat] + '</i><small>' + esc(x.why) + '</small></div>'
        + '<div class="mr-pv"><button type="button" class="mr-nm" data-mredit="' + esc(x.a.v) + '"><b>' + esc(x.a.v) + '</b><small>' + toFa(x.a.n) + ' ردیف</small></button><i class="mr-vs2">' + (x.cat === 'typo' ? '≈' : '⊂') + '</i><button type="button" class="mr-nm" data-mredit="' + esc(x.b.v) + '"><b>' + esc(x.b.v) + '</b><small>' + toFa(x.b.n) + ' ردیف</small></button></div>'
        + '<div class="mr-q">این دو یک محل‌اند؟</div>'
        + '<div class="mr-pa2">'
        +   '<button type="button" class="mr-dist" data-mrok="1"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6v12M16 6v12"/></svg><b>دو محل جدا هستند</b><small>هر دو نام می‌مانند و دیگر پیشنهاد نمی‌شوند</small></button>'
        +   (x.cat === 'floor' ? '<button type="button" class="mr-spl" data-mrsplit="' + esc(x.longer) + '" data-mrbase="' + esc(x.base) + '" data-mrxw="' + esc(x.ex) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16M12 4v16"/></svg><b>طبقه را جدا کن</b><small>«' + esc(x.longer) + '» ← طبقه + «' + esc(x.base) + '»</small></button>' : '')
        +   '<div class="mr-same"><u>یکی‌اند؛ نام درست:</u><button type="button" data-mrto="a">' + esc(x.a.v) + '</button><button type="button" data-mrto="b">' + esc(x.b.v) + '</button><button type="button" class="ghost" data-mrren="1">نام تازه…</button></div>'
        + '</div></div>').join('') + '</div>';
    h += '<details class="mr-all"><summary>همهٔ محل‌ها' + (ff ? ' این طبقه' : '') + ' (' + toFa(N.length) + ')</summary><div class="mr-vs">' + N.sort((a, b) => b.n - a.n).map(x => { const c = canonicalZone(x.v); return '<button type="button" class="mr-chip" data-mredit="' + esc(x.v) + '" title="جدا کردن یا تغییر نام">' + esc(x.v) + (zmKey(c) !== zmKey(x.v) ? ' <em>← ' + esc(c) + '</em>' : '') + '<i>' + toFa(x.n) + '</i></button>'; }).join('') + '</div><small class="mr-tip">روی هر نام بزنید تا طبقه و نامش را جدا یا اصلاح کنید.</small></details>';
    return h + '</div>';
  }
  async function mrAlias(from, to){
    from = String(from).trim(); to = String(to).trim(); if(!from || !to) return;
    if(zmKey(from) === zmKey(to)){ zmAliasPairs.forEach(x => { if(zmKey(x.b) === zmKey(to)) x.b = to; }); return; }   /* فقط املا عوض شده: مقصد تطبیق‌های قبلی هم همان املای تازه */
    zmAliasPairs = zmAliasPairs.filter(x => zmKey(x.a) !== zmKey(from)).concat([{a: from, b: to}]);
    /* زنجیره نسازد: هرچه قبلاً به «from» می‌رفت حالا به «to» برود */
    zmAliasPairs.forEach(x => { if(zmKey(x.b) === zmKey(from)) x.b = to; });
  }
  /* جایگزینی واقعی در دیتابیس — هر املای هم‌ارز «from» (فاصلهٔ اضافه، ي/ی، ارقام فارسی/لاتین) در گزارش‌ها و موارد باز
     با «to» نوشته می‌شود؛ نام مستعار هم می‌ماند تا فعالیت‌ها و داده‌های قدیمی دیگر هم درست خوانده شوند */
  async function zmRewrite(from, to){
    from = String(from || '').trim(); to = String(to || '').replace(/\s+/g, ' ').trim(); if(!from || !to) return 0;
    const kf = zmKey(from), R = (typeof mt !== 'undefined' && mt.rows) || zmState.rows || [];
    const hits = R.filter(x => x.z === from || zmKey(x.z) === kf), raws = new Set([from]);
    hits.forEach(x => { raws.add(x.z); if(x.raw) x.raw.forEach(v => raws.add(v)); });
    raws.delete(to);
    for(const v of raws){
      await supaFetch('activities?zone=eq.' + encodeURIComponent(v), {method: 'PATCH', body: {zone: to}});
      for(const [tb, col] of [['issues', 'zone'], ['machines', 'zone'], ['tasks', 'position'], ['designs', 'zone']]){ try{ await supaFetch(tb + '?' + col + '=eq.' + encodeURIComponent(v), {method: 'PATCH', body: {[col]: to}}); }catch(e){} }
    }
    try{ (allRows || []).forEach(r => { const z = String(pick(r,F.zone) || '').trim(); if(z && z !== to && (z === from || zmKey(z) === kf)) setCell(r, 'محل کارکرد', to); }); }catch(e){}
    let n = 0; hits.forEach(x => { if(x.z === to) return; n += x.n; x.n = 0; });
    if(n){ const y = R.find(x => x.z === to); if(y) y.n += n; else R.push({z: to, n, src: new Set(['rep']), raw: new Set()}); }
    try{ (mt.sub || []).forEach(x => { if(x.z !== to && (x.z === from || zmKey(x.z) === kf)) x.z = to; }); }catch(e){}
    for(const x of hits) if(zmKey(x.z) !== zmKey(to)) await mrAlias(x.z, to);
    if(kf !== zmKey(to)) await mrAlias(from, to);
    return n;
  }
  window.zmRewrite = zmRewrite;
  /* نام محل بدون عبارت طبقه («لابي طبقه 3» ← «لابی») */
  function zmStripFloor(v){
    return String(v || '').replace(/(?:طبقه[ٔ]?|ط)\s*[\d۰-۹]+(?:\s*(?:تا|الی|-|–)\s*[\d۰-۹]+)?|(?:زیرزمین|منفی)\s*(?:[\d۰-۹]+|اول|دوم|سوم|چهارم|پنجم|یک|دو|سه)?|همکف|(?:^|\s)[bB]\s*[\d۰-۹]+(?=\s|$)/g, ' ')
      .replace(/[·،,\-–]+/g, ' ').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/\s+/g, ' ').trim();
  }
  window.zmStripFloor = zmStripFloor;
  function mtHtml(){
    if(!mt.rows){ mtLoad(); return '<div class="empty">در حال خواندن محل‌ها و تخصص‌های گزارش‌ها…</div>'; }
    const F = spFloors();
    const L = mt.rows.filter(x => x.n > 0).map(x => Object.assign({}, x, mtMatchOf(x.z)));
    const bad = L.filter(x => !x.ok).sort((a, b) => b.n - a.n), good = L.filter(x => x.ok && zmKey(x.to) !== zmKey(x.z));
    const fOpts = cur => '<option value="">طبقه…</option><option value="ALL"' + (cur === 'ALL' ? ' selected' : '') + '>همهٔ طبقات / عمومی</option>' + F.map(f => '<option value="' + esc(f.key) + '"' + (f.key === cur ? ' selected' : '') + '>' + esc(f.label) + '</option>').join('');
    const row = x => { const sg = mtSuggest(x.z) || {f: '', l1: ''};
      return '<div class="mt-r" data-mtz="' + esc(x.z) + '"><span class="mt-z"><b>' + esc(x.z) + '</b><small>' + toFa(x.n) + ' ردیف</small></span>'
        + '<span class="mt-to"><select class="mt-f" data-nons="1">' + fOpts(sg.f) + '</select>'
        + '<input type="text" class="mt-l" value="' + esc(sg.l1 ? (/^\d+$/.test(sg.l1) ? toFa(sg.l1) : sg.l1) : '') + '" placeholder="واحد یا فضا" data-list="' + esc(slL1List([sg.f || 'ALL'])) + '" autocomplete="off"></span>'
        + '<button type="button" class="mt-ok" data-mtsave="1"' + (sg.l1 || sg.f ? ' title="پیشنهاد سامانه"' : '') + '>' + (sg.l1 || sg.f ? 'تأیید' : 'وصل کن') + '</button>'
        + ((sg.sc || (sg.alt && sg.alt.length)) ? '<span class="mt-sg">' + (sg.sc ? '<em class="mt-cf ' + (sg.sc >= 0.85 ? 'hi' : sg.sc >= 0.7 ? 'md' : 'lo') + '" title="' + esc(sg.why || '') + '">' + toFa(Math.round(sg.sc * 100)) + '٪ ' + esc(sg.why || '') + '</em>' : '')
            + (sg.alt || []).map(a2 => '<button type="button" class="mt-alt" data-mtpick="' + esc(a2.f) + '" data-mtpl="' + esc(a2.l1) + '">' + esc(a2.t) + ' <i>' + toFa(Math.round(a2.sc * 100)) + '٪</i></button>').join('') + '</span>' : '')
        + '</div>'; };
    const show = mt.all ? bad : bad.slice(0, 40);
    const RV = mrHtml(); if(mt.lv === 'fl') return RV;
    let h = RV + '<div class="mr-sh" style="margin-top:18px">تطبیق با فضاهای تعریف‌شده <em>محل‌هایی که به طبقه، واحد یا فضای تعریف‌شده نمی‌خورند</em></div><div class="mt"><div class="mt-hd"><div><b>' + toFa(bad.length) + '</b><small>محل بی‌تطبیق</small></div><div class="ok"><b>' + toFa(L.length - bad.length) + '</b><small>محل شناخته‌شده</small></div><div><b>' + toFa(good.length) + '</b><small>تطبیق دستی</small></div></div>'
      + '<div class="sp-sh">محل‌های گزارش‌ها <em>هر محل را به طبقه و واحد یا فضای درست وصل کنید؛ پیشنهاد سامانه از قبل پر شده</em></div>'
      + (function(){ const H = bad.filter(x => { const g = mtSuggest(x.z); return g && g.sc >= 0.85; }).length; return H ? '<div class="mt-bulk"><span><b>' + toFa(H) + '</b> محل با اطمینان بالا (۸۵٪ به بالا) پیشنهاد دارند</span><button type="button" class="dz-b pri" data-mtbulk="1">تأیید همه</button></div>' : ''; })()
      + (show.length ? '<div class="mt-list">' + show.map(row).join('') + '</div>' + (bad.length > show.length ? '<button type="button" class="ctd-more" data-mtall="1">نمایش همهٔ ' + toFa(bad.length) + ' محل</button>' : '') : '<div class="empty">همهٔ محل‌های گزارش‌ها با فضاها و واحدها تطبیق دارند ✓</div>');
    if(good.length) h += '<details class="mt-done"><summary>تطبیق‌های ثبت‌شده (' + toFa(good.length) + ')</summary>' + good.map(x => '<div class="mt-g"><span>' + esc(x.z) + '</span><i>←</i><b>' + esc(x.to) + '</b><button type="button" data-mtdel="' + esc(x.z) + '" aria-label="برداشتن">×</button></div>').join('') + '</details>';
    /* تخصص‌ها جای خودشان را دارند: پروندهٔ پیمانکاران ← تخصص‌ها (ادغام و تکراری‌ها همان‌جاست) */
    h += '<button type="button" class="mt-sklink" data-mtsklink="1"><b>تطبیق و یکی کردن تخصص‌ها</b><small>در «نیروی انسانی ← تخصص‌ها»؛ تخصص‌های تکراری یا شبیه همان‌جا ادغام می‌شوند و پیشرفت همه‌جا یکی است</small><i>‹</i></button>';
    return h + '</div>';
  }
  document.addEventListener('change', e => {
    const f = e.target.closest && e.target.closest('.mt-r .mt-f'); if(!f) return;
    const l = f.closest('.mt-r').querySelector('.mt-l'); if(l){ l.setAttribute('data-list', slL1List([f.value || 'ALL'])); }
  });
  document.addEventListener('click', async e => {
    const host = document.getElementById('spArea'), dch = e.target.closest && e.target.closest('#dataCenter .dc-loc, .phb .dc-loc');
    if(!dch && (!host || !host.contains(e.target))) return;
    const t = e.target;
    if(t.closest('[data-mtall]')){ mt.all = true; spRender(); return; }
    const mlv = t.closest('[data-mrlv]'); if(mlv){ mt.lv = mlv.dataset.mrlv; spRender(); return; }
    const mff = t.closest('[data-mrff]'); if(mff){ mt.ff = mff.dataset.mrff; spRender(); return; }
    const mp = t.closest('.mr-p');
    if(mp && t.closest('[data-mrto], [data-mrren], [data-mrok]')){
      const A = mp.dataset.mra, B = mp.dataset.mrb;
      try{
        if(t.closest('[data-mrok]')){
          await listsPut([{kind: ZM_DIST_KIND, value: zmKey(A) + ZM_SEP + zmKey(B)}], 'merge'); zmLocAdd(ZM_DIST_KIND, [zmKey(A) + ZM_SEP + zmKey(B)]);
          ZM_DIST.add(zmPairKey(A, B)); try{ clearNetCache(); }catch(e){}
        }else{
          let to = '';
          if(t.closest('[data-mrren]')){ to = (window.prompt('نام درست برای هر دو:', A.length >= B.length ? A : B) || '').replace(/\s+/g, ' ').trim(); if(!to) return; await mrAlias(A, to); await mrAlias(B, to); }
          else{ const keepA = t.closest('[data-mrto]').dataset.mrto === 'a'; to = keepA ? A : B; await mrAlias(keepA ? B : A, to); }
          await zmSaveAlias();
        }
        mp.classList.add('done'); setTimeout(() => spRender(), 220);
      }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); }
      return;
    }
    /* فرم جدا کردن / تغییر نام */
    const me = t.closest('[data-mredit]'); if(me){ const v = me.dataset.mredit; document.querySelectorAll('#spArea .mr-ed').forEach(x => x.remove()); const host2 = me.closest('.mr-p, .mr-ur, .mr-all'); (host2 || me.parentElement).insertAdjacentHTML('beforeend', mrEdHtml(v)); return; }
    const msp = t.closest('[data-mrsplit]'); if(msp){ document.querySelectorAll('#spArea .mr-ed').forEach(x => x.remove()); msp.closest('.mr-p').insertAdjacentHTML('beforeend', mrEdHtml(msp.dataset.mrsplit, {name: msp.dataset.mrbase, ex: msp.dataset.mrxw})); return; }
    if(t.closest('[data-mrex]') && t.closest('.mr-ed')){ t.closest('.mr-ed').remove(); return; }
    const fk = t.closest('[data-mrfk]'); if(fk){ const ed = fk.closest('.mr-ed'); ed.querySelectorAll('[data-mrq]').forEach(x => x.classList.remove('on')); fk.classList.toggle('on'); return; }
    const fq = t.closest('[data-mrq]'); if(fq){ const ed = fq.closest('.mr-ed'), on = !fq.classList.contains('on'); ed.querySelectorAll('[data-mrq], [data-mrfk]').forEach(x => x.classList.remove('on')); if(on) fq.classList.add('on'); return; }
    const ms = t.closest('[data-mresave]'); if(ms){
      const ed = ms.closest('.mr-ed'), raw = ed.dataset.mre, nm = ed.querySelector('[data-mren]').value.replace(/\s+/g, ' ').trim();
      const q = (ed.querySelector('[data-mrq].on') || {}).dataset; const fs2 = Array.from(ed.querySelectorAll('[data-mrfk].on')).map(x => x.dataset.mrfk);
      const mode = q ? q.mrq : '';
      if(!mode && !fs2.length && zmKey(nm) === zmKey(raw)){ showDialog('warn', 'چیزی تعیین نشده', 'یک طبقه یا یکی از گزینه‌ها را بزنید، یا نام را اصلاح کنید.'); return; }
      ms.disabled = true; ms.textContent = '…';
      try{
        if(mode === 'out' || mode === 'none'){
          const to = mode === 'out' && (!nm || zmKey(nm) === zmKey(raw)) ? nm || 'محوطه' : nm;
          if(to && zmKey(to) !== zmKey(raw)) await mrAlias(raw, to);
          await listsPut(Array.from(new Set([zmKey(raw)].concat(to ? [zmKey(to)] : []))).map(v => ({kind: ZM_NOFL_KIND, value: v})), 'merge'); zmLocAdd(ZM_NOFL_KIND, Array.from(new Set([zmKey(raw)].concat(to ? [zmKey(to)] : []))));
          ZM_NOFL.add(zmKey(raw)); if(to) ZM_NOFL.add(zmKey(to));
          await zmSaveAlias();
        }else if(mode === '*'){
          if(nm && zmKey(nm) !== zmKey(raw)) await mrAlias(raw, nm);
          const tgt = nm || raw; zmFloorPairs = zmFloorPairs.filter(x => zmKey(x.z) !== zmKey(tgt) && zmKey(x.z) !== zmKey(raw)).concat([{z: tgt, f: spFloors().map(x => x.key).join(',')}]);
          await zmSaveAlias(); await zmSaveFloor();
        }else{
          const to = fs2.length ? slCompose(fs2, nm) : nm;
          if(!to){ ms.disabled = false; ms.textContent = 'ثبت'; return; }
          await mrAlias(raw, to); await zmSaveAlias();
        }
        try{ clearNetCache(); }catch(e){}
        const box = ed.closest('.mr-p, .mr-ur'); if(box) box.classList.add('done'); ed.remove(); setTimeout(() => spRender(), 260);
      }catch(err){ ms.disabled = false; ms.textContent = 'ثبت'; showDialog('err', 'ثبت نشد', friendlyErr(err)); }
      return;
    }
    const ma = t.closest('[data-mrapply]'); if(ma){
      const to = slCompose(ma.dataset.f ? [ma.dataset.f] : [], ma.dataset.l); if(!to) return;
      try{ await mrAlias(ma.dataset.mrapply, to); await zmSaveAlias(); const r = ma.closest('.mr-ur'); if(r) r.classList.add('done'); setTimeout(() => spRender(), 240); }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); }
      return;
    }
    const fs = t.closest('[data-mrfset]'); if(fs){
      const r = fs.closest('.mr-ur'), z = r.dataset.mrz, f = r.querySelector('.mr-fsel').value; if(!f) return;
      const ks = f === 'ALL' ? spFloors().map(x => x.key).join(',') : f;
      zmFloorPairs = zmFloorPairs.filter(x => zmKey(x.z) !== zmKey(z)).concat([{z, f: ks}]);
      try{ await zmSaveFloor(); r.classList.add('done'); setTimeout(() => spRender(), 220); }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); }
      return;
    }
    const pk = t.closest('[data-mtpick]'); if(pk){ const r = pk.closest('.mt-r'), f = r.querySelector('.mt-f'), l = r.querySelector('.mt-l'); f.value = pk.dataset.mtpick; l.value = /^\d+$/.test(pk.dataset.mtpl) ? toFa(pk.dataset.mtpl) : pk.dataset.mtpl; l.setAttribute('data-list', slL1List([f.value || 'ALL'])); r.querySelectorAll('.mt-alt').forEach(x => x.classList.toggle('on', x === pk)); return; }
    const bk = t.closest('[data-mtbulk]'); if(bk){
      const L = (mt.rows || []).filter(x => x.n > 0 && !mtMatchOf(x.z).ok).map(x => [x.z, mtSuggest(x.z)]).filter(([, g]) => g && g.sc >= 0.85);
      if(!L.length) return;
      if(!(await askConfirm('تأیید پیشنهادها', toFa(L.length) + ' محل به جای پیشنهادی وصل می‌شود. گزارش‌های قبلی دست نمی‌خورند؛ فقط همه‌جا با نام درست خوانده می‌شوند.', 'تأیید همه'))) return;
      bk.disabled = true; bk.textContent = '…';
      const K = new Set(L.map(([z]) => zmKey(z)));
      zmAliasPairs = zmAliasPairs.filter(x => !K.has(zmKey(x.a))).concat(L.map(([z, g]) => ({a: z, b: slCompose(g.f ? [g.f] : [], g.l1)})).filter(x => x.b));
      try{ await zmSaveAlias(); spRender(); showDialog('ok', 'ثبت شد', toFa(L.length) + ' محل تطبیق داده شد.'); }catch(err){ bk.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(err)); }
      return;
    }
    if(t.closest('[data-mtsklink]')){ try{ window.openSkillsDir && window.openSkillsDir(); }catch(err){} return; }
    const sv = t.closest('[data-mtsave]'); if(sv){
      const r = sv.closest('.mt-r'), z = r.dataset.mtz, fk = r.querySelector('.mt-f').value, l1 = r.querySelector('.mt-l').value.trim();
      if(!fk){ showDialog('warn', 'طبقه', 'اول طبقه را انتخاب کنید؛ محل بدون طبقه ثبت نمی‌شود.'); return; }
      const to = slCompose([fk], /^[\d۰-۹]+$/.test(l1) ? toEn(l1) : l1);
      if(!to){ return; }
      sv.disabled = true; sv.textContent = '…';
      try{ zmAliasPairs = zmAliasPairs.filter(x => zmKey(x.a) !== zmKey(z)).concat([{a: z, b: to}]); await zmSaveAlias();
        r.classList.add('done'); r.innerHTML = '<span class="mt-z"><b>' + esc(z) + '</b></span><i class="mt-arw">←</i><b class="mt-tob">' + esc(to) + '</b><span class="mt-chk">✓</span>'; }
      catch(err){ sv.disabled = false; sv.textContent = 'وصل کن'; showDialog('err', 'ثبت نشد', friendlyErr(err)); }
      return;
    }
    const dl = t.closest('[data-mtdel]'); if(dl){
      const z = dl.dataset.mtdel; zmAliasPairs = zmAliasPairs.filter(x => zmKey(x.a) !== zmKey(z));
      try{ await zmSaveAlias(); spRender(); }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); }
      return;
    }
    const sk = t.closest('[data-mtskok]'); if(sk){
      const r = sk.closest('.mt-r'), from = r.dataset.mtsk, to = r.querySelector('.mt-l').value.replace(/\s+/g, ' ').trim();
      if(!to || normName(to) === normName(from)) return;
      if(!(await askConfirm('ادغام تخصص', '«' + from + '» همه‌جا (گزارش‌ها و پرونده‌ها) با «' + to + '» جایگزین می‌شود.', 'ادغام'))) return;
      sk.disabled = true; sk.textContent = '…';
      try{ const ok = await skRename(from, to, true); if(ok === false) throw new Error(lastServerError || 'انجام نشد');
        mt.sk = (mt.sk || []).filter(x => x.n !== from); r.classList.add('done'); r.innerHTML = '<span class="mt-z"><b>' + esc(from) + '</b></span><i class="mt-arw">←</i><b class="mt-tob">' + esc(to) + '</b><span class="mt-chk">✓</span>'; }
      catch(err){ sk.disabled = false; sk.textContent = 'ادغام'; showDialog('err', 'انجام نشد', friendlyErr(err)); }
    }
  });
