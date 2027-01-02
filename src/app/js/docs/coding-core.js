  /* ====== سیستم کدینگ اسناد: خواندن تنظیم، ساختن و شناختن کد ======
     تنظیم ذخیره‌شده (f: 2): preset سیستم پروژه، own کدینگ خود پروژه {base, nm, pat, tail, sep, na, …}، use سیستم هر نوع سند،
     tx جدول‌های تغییرکرده {سیستم: {جدول: ردیف‌ها}}، prj کد پروژه، org پدیدآورندهٔ پیش‌فرض، cx بخش‌های دلخواه، old الگوهای قبلی.
     تنظیم قدیمی (بی f) با dcUp به همین شکل درمی‌آید و همان کدهای قبلی را می‌سازد. */
  window.__dcCfg = null;
  /* «مرحله» مجموعهٔ جایگزین است (RIBA یا فازهای ایران یا فهرست خود پروژه)، نه افزودنی: اگر جدول ذخیره‌شده هیچ‌کدام از کدهای پیش‌فرض را ندارد، همان جدول ذخیره‌شده ملاک است */
  const dcStgPick = (D, S) => { const d = new Set((D || []).map(x => String(x[0]))); return Array.isArray(S) && S.length && !S.some(x => d.has(String(x[0]))) ? S.slice() : null; };
  const dcUnion = (A, B) => { const M = new Map(); (A || []).forEach(x => M.set(String(x[0]), x)); (B || []).forEach(x => M.set(String(x[0]), x)); return Array.from(M.values()); };
  const dcShUnion = (a, b) => { const M = new Map(); String(a || '').split('\n').concat(String(b || '').split('\n')).forEach(l => { const m = /^\s*([A-Za-z]+\s+\d{2,6})\s*=/.exec(l); if(m) M.set(m[1].toUpperCase().replace(/\s+/, ' '), l.trim()); }); return Array.from(M.values()).join('\n'); };
  const DC_PAR = ['sep', 'na', 'multi', 'multiDsc', 'rev', 'shW', 'num', 'lv', 'lx'], dcPick = (o, L) => { const r = {}; L.forEach(k => { if(o[k] !== undefined) r[k] = o[k]; }); return r; };
  const dcEq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  /* تنظیم قدیمی ← شکل تازه، بی هیچ تغییری در کدها */
  function dcUp(c){
    if(!c || c.f === 2) return c || {}; const p = DC_PRESETS[c.preset] ? c.preset : 'iso', d = DC_PRESETS[p], I = DC_PRESETS.isatis.t, v = dcPick(c, ['prj', 'org', 'cx', 'dtCal', 'dtFmt', 'dtPre', 'rvw', 'fin', 'on', 'tord']);
    const full = (pk, s) => { const o = Object.assign({}, s); if(pk === 'isatis') Object.keys(s).forEach(k => { if(k === 'sh') o.sh = dcShUnion(I.sh, s.sh); else if(Array.isArray(I[k]) && I[k].length) o[k] = (k === 'stg' && dcStgPick(I.stg, s.stg)) || dcUnion(I[k], s[k]); }); return o; };
    const par = {sep: c.sep || d.sep, na: c.na != null && c.na !== '' ? c.na : d.na, multi: c.multi || d.multi, multiDsc: c.multiDsc || d.multiDsc, rev: c.rev || d.rev, shW: +c.shW || d.shW}, K = Object.keys(par), pat = {}, tail = c.tail != null ? c.tail : d.tail;
    Object.keys(c.pat || {}).forEach(k => { if(c.pat[k] !== d.pat[k]) pat[k] = c.pat[k]; }); if(p === 'isatis' && pat.design && pat.design.indexOf('{L}') === -1) pat.design = pat.design.replace('{SH}', '{SH}' + par.sep + '{L}');
    v.f = 2; v.preset = p; v.tx = {}; v.use = Object.assign({}, c.use || {}); if(c.t) v.tx[p] = full(p, c.t); Object.keys(c.tx || {}).forEach(k => { if(k !== p && DC_PRESETS[k]) v.tx[k] = full(k, c.tx[k]); });
    if(Object.keys(pat).length || tail !== d.tail || !dcEq(par, dcPick(d, K))){ v.preset = 'own'; v.own = Object.assign({base: p, pat, tail}, par); if(v.tx[p]) v.tx.own = v.tx[p]; }
    /* نوع سندی که سیستم دیگری دارد تا امروز جداکننده، نشانهٔ خالی و شکل ویرایش سیستم اصلی را می‌گرفت */
    if(Object.values(v.use).some(u => DC_PRESETS[u] && !dcEq(Object.assign({num: d.num, lv: d.lv}, par), Object.assign({num: DC_PRESETS[u].num, lv: DC_PRESETS[u].lv}, dcPick(DC_PRESETS[u], K))))) v.par = Object.assign({b: p}, par);
    return v; }
  /* سیستم‌های موجود، به‌علاوهٔ کدینگ خود پروژه */
  const dcBase = (c, pk) => pk !== 'own' ? pk : c.own && DC_PRESETS[c.own.base] ? c.own.base : 'iso';
  function dcSys(c){ if(!c.own) return DC_PRESETS; const b = DC_PRESETS[dcBase(c, 'own')], o = c.own; return Object.assign({}, DC_PRESETS, {own: Object.assign({}, b, dcPick(o, DC_PAR), {nm: o.nm || 'کدینگ پروژه', pat: Object.assign({}, b.pat, o.pat || {}), tail: o.tail != null ? o.tail : b.tail})}); }
  /* تنظیم آماده برای کار؛ برای هر تنظیم یک بار ساخته می‌شود */
  const DC_NONE = {}, dcMemo = new WeakMap(); let dcVerN = 0;
  function dcCfg(){ const src = window.__dcCfg || DC_NONE; let pj = ''; try{ pj = (localStorage.getItem('siteLogM.project.v1') || '') + '|' + ((window.pjCur && window.pjCur().name) || ''); }catch(e){}
    const m = dcMemo.get(src); if(m && m.pj === pj) return m.v; const v = dcMake(dcUp(src), src !== DC_NONE); v.ver = ++dcVerN; dcMemo.set(src, {pj, v}); return v; }
  function dcMake(c, saved){
    const S = dcSys(c), pk0 = S[c.preset] ? c.preset : 'iso', U = Object.assign({}, c.use || {}), tx = c.tx || {}, pr = c.par ? Object.assign(dcPick(DC_PRESETS[c.par.b] || {}, ['num', 'lv', 'lx']), dcPick(c.par, DC_PAR)) : {};
    const r = {preset: pk0, S, use: U, prj: c.prj || dcPrjAuto(), org: c.org || '', rvw: Object.assign({}, c.rvw || {}), fin: c.fin === 'emp' ? 'emp' : 'int', cx: Array.isArray(c.cx) ? c.cx.filter(x => x && /^[A-Z]{1,5}$/.test(x.k)) : [], dtCal: c.dtCal === 'en' ? 'en' : 'fa',
      dtFmt: ['YYMMDD', 'YY-MM-DD', 'YYYYMMDD', 'YYYY-MM-DD'].indexOf(c.dtFmt) !== -1 ? c.dtFmt : 'YYMMDD', dtPre: Object.assign({}, c.dtPre || {}), old: c.old || [], on: c.on !== false, saved, T: {}, K: {}, pat: {}};
    Object.keys(S).forEach(pk => { r.T[pk] = Object.assign({}, S[pk].t, tx[pk] || {}); });
    DC_KINDS.forEach(([k]) => { const u = U[k], off = u === 'off', pk = !off && u && S[u] ? u : pk0, d = S[pk]; r.K[k] = Object.assign({num: 0}, dcPick(d, DC_PAR), pr, {pk, base: dcBase(c, pk), nd: d.nd || DC_ND, pat: off ? '' : d.pat[k] || '', tail: k === 'design' && !off ? d.tail || '' : ''}); r.pat[k] = r.K[k].pat; });
    /* فرم‌ها و فهرست‌ها از سیستم «اسناد طراحی» می‌خوانند */
    const D = r.K.design; r.tp = D.pk; r.base = D.base; r.t = r.T[D.pk]; r.nm = S[D.pk].nm; ['sep', 'na', 'multi', 'multiDsc', 'rev', 'shW', 'tail'].forEach(k => { r[k] = D[k]; }); return r; }
  const dcK = kind => { const c = dcCfg(); return c.K[kind] || c.K.design; };
  function dcPrjAuto(){ try{ const n = String((window.pjCur && window.pjCur().name) || ''); const lat = toEn(n).replace(/[^A-Za-z0-9 ]/g, ' ').trim().split(/\s+/).filter(Boolean); return lat.length ? lat.map(w => w[0]).join('').toUpperCase().slice(0, 6) : 'PRJ'; }catch(e){ return 'PRJ'; } }
  /* ---- خواندن و نوشتن ----
     ردیف «cfg» خود تنظیم است و جدول‌های تغییرکرده ردیف‌های «t:سیستم:جدول:شماره» (سقف اندازهٔ ردیف در پایگاه داده)؛ at همهٔ ردیف‌های یک ذخیره یکی است */
  function dcgRead(L){ const x = L.filter(r => r.id === 'cfg' && r.o && r.o.v).sort((a, b) => (b.o.at || 0) - (a.o.at || 0))[0]; if(!x) return null; const v = x.o.v; if(v.f !== 2) return v;
    const o = Object.assign({}, v, {tx: {}}), P = L.filter(r => /^t:/.test(r.id) && r.o.at === x.o.at).map(r => { const s = r.id.split(':'); return [s[1], s[2], +s[3], r.o.r || []]; }).sort((a, b) => a[2] - b[2]);
    P.forEach(([pk, k, , R]) => { const T = o.tx[pk] = o.tx[pk] || {}; T[k] = k === 'sh' ? (T.sh ? T.sh + '\n' : '') + R.join('\n') : (T[k] || []).concat(R); }); return o; }
  async function dcgLoad(force){ try{ const L = (await fxList(DC_K, force)) || []; if(force && window.__dcCfg && !L.length) return dcCfg(); /* خطای شبکه (فهرست خالی): تنظیم قبلی بماند */ const v = dcgRead(L); if(!v || !window.__dcCfg || !dcEq(v, window.__dcCfg)) window.__dcCfg = v; window.__dcLoaded = true; window.__dcAt = Date.now(); }catch(e){} const r = dcCfg(); try{ dcRefreshForms(); }catch(e){} return r; }
  window.dcgLoad = dcgLoad;
  setTimeout(() => { try{ dcgLoad(); }catch(e){} }, 3500);
  async function dcgSave(c){
    const at = Date.now(), o = Object.assign({}, c, {f: 2}), tx = o.tx || {}, V = [], len = s => new TextEncoder().encode(s).length; delete o.tx;
    Object.keys(tx).forEach(pk => Object.keys(tx[pk]).forEach(k => { const val = tx[pk][k]; if(dcEq(val, (DC_PRESETS[dcBase(c, pk)] || {t: {}}).t[k])) return; const R = k === 'sh' ? String(val || '').split('\n').filter(Boolean) : val; let b = [], n = 0, i = 0;
      const out = () => { V.push('t:' + pk + ':' + k + ':' + (i++) + '¦' + JSON.stringify({at, r: b})); b = []; n = 0; }; R.forEach(x => { const q = len(JSON.stringify(x)) + 1; if(n + q > 2000) out(); b.push(x); n += q; }); if(b.length || !i) out(); }));
    await listsSwap(DC_K, null, ['cfg¦' + JSON.stringify({v: o, by: activeUserName(), at})].concat(V)); await dcgLoad(true); }
  const dcSan = v => toEn(String(v == null ? '' : v)).trim().replace(/[\/\\\s]+/g, '.').replace(/[^A-Za-z0-9._()]/g, '').replace(/^\.+|\.+$/g, '').toUpperCase();
  /* ویرایش: ISO → P01… پیش از تأیید و C01… پس از تأیید (وضعیت A، B یا CR)؛ بقیه طبق قالب (R00، REV00…) */
  function dcRev(v, suit, fmt){ const f = fmt || dcCfg().rev, n = parseInt(toEn(String(v == null ? '' : v)).replace(/[^0-9]/g, ''), 10); if(isNaN(n)) return '';
    if(f === 'ISO') return (/^(A|B|CR)/.test(String(suit || '')) ? 'C' : 'P') + String(n + 1).padStart(2, '0');
    const m = /^(\D*)(0+)$/.exec(f) || ['', 'R', '00']; return m[1] + String(n).padStart(m[2].length, '0'); }
  /* تاریخ کد: شمسی یا میلادی، با یا بی جداکننده (۰۵۰۸۲۲ / ۰۵-۰۸-۲۲ / ۱۴۰۵۰۸۲۲ …)؛ ورودی تاریخ شمسی سند */
  function dcDateTok(fa){ const c = dcCfg(); const m = /^(\d{4})\D(\d{1,2})\D(\d{1,2})/.exec(toEn(String(fa || '')).trim()); if(!m) return '';
    let y = +m[1], mo = +m[2], d = +m[3]; if(c.dtCal === 'en'){ try{ const g = j2g(y, mo, d); y = g[0]; mo = g[1]; d = g[2]; }catch(e){ return ''; } }
    const p2 = n => String(n).padStart(2, '0'), Y = /^YYYY/.test(c.dtFmt) ? String(y) : String(y).slice(-2), sp = /-/.test(c.dtFmt) ? '-' : '';
    return Y + sp + p2(mo) + sp + p2(d); }
  window.dcDateTok = dcDateTok;
  function dcTokVal(k, V, kind){ const c = dcCfg(), K = dcK(kind);
    if(k === 'P') return dcSan(c.prj); if(k === 'ORG') return dcSan(V.ORG || c.org); if(k === 'REV') return dcRev(V.REV, V.SUIT, kind === 'statement' && K.rev === 'ISO' ? 'R00' : K.rev);
    if(k === 'SH') return V.SH ? String(dcSan(V.SH)).padStart(K.shW, '0') : '';
    if(k === 'L') return V.L ? String(dcSan(V.L)).padStart(2, '0') : '';
    if(k === 'NO'){ const v = dcSan(V.NO); return /^\d+$/.test(v) && K.num ? v.padStart(V.__noW || 4, '0') : v; }
    if(k === 'DATE'){ const v = String(V.DATE || ''); return /\d{4}\D\d{1,2}\D\d{1,2}/.test(toEn(v)) ? dcDateTok(v) : dcSan(v); }
    return dcSan(V[k] || ''); }
  /* بخش‌های الگوی یک نوع سند؛ «ساختمان» وقتی جدولش خالی است نمی‌آید */
  const dcHasBld = () => { try{ return dcTab('bld').length > 0; }catch(e){ return false; } };
  const dcParts = (kind, pat) => { const K = dcK(kind); return patParts(pat != null ? pat : K.pat, K.sep).filter(x => x.k !== 'BLD' || dcHasBld()).map((x, i) => i ? x : Object.assign({}, x, {g: ''})); };
  const dcJoin = (L, V, kind) => { const na = dcK(kind).na; return L.map(x => x.g + (x.k ? dcTokVal(x.k, V || {}, kind) || na : x.v)).join(''); };
  /* ساختن کد از الگو. بخش خالی = نشانهٔ «خالی» */
  function dcBuild(kind, V, patOverride){
    const c = dcCfg(), L = dcParts(kind, patOverride); if(!L.length) return ''; const s = dcJoin(L, V, kind);
    /* تاریخ در ابتدای کد (اختیاری؛ برای اسناد طراحی نه — شماره‌گذاری از روی پیشوند کد است) */
    if(patOverride == null && kind !== 'design' && c.dtPre[kind] && !L.some(x => x.k === 'DATE')){ const dv = dcTokVal('DATE', V || {}, kind); if(dv) return dv + dcK(kind).sep + s; } return s; }
  window.dcBuild = dcBuild;
  /* آنچه پیش از یک بخش می‌آید (برای شمارهٔ بعدی)؛ null یعنی الگو آن بخش را ندارد */
  window.dcPre = dcPre;
  function dcPre(kind, V, k){ const L = dcParts(kind), i = L.findIndex(x => x.k === k); return i < 0 ? null : dcJoin(L.slice(0, i), V, kind) + L[i].g; }
  /* نام کامل فایل = شناسه + وضعیت و ویرایش */
  function dcFull(kind, V, id){ const K = dcK(kind), base = id || dcBuild(kind, V); if(!K.tail) return base; const t = dcBuild(kind, V, K.tail); return t ? base + K.sep + t : base; }
  window.dcFull = dcFull;
  const dcTokNm = k => DC_TOK[k] || (dcCfg().cx.find(x => x.k === k) || {}).t || k;
  /* بخش‌های کد با مقدار: [{k، t نام، v مقدار، g جداکنندهٔ پیش از آن، tail}] */
  window.dcPieces = function(kind, V){ const K = dcK(kind), POS = K.base === 'iso' ? ['پروژه', 'پدیدآورنده', 'زون', 'تراز', 'نوع مدرک', 'رشته', 'شماره'] : [];
    const f = (pat, tail) => dcParts(kind, pat).map((x, i) => ({k: x.k, t: x.k ? dcTokNm(x.k) : (!tail && POS[i]) || 'متن ثابت', v: x.k ? dcTokVal(x.k, V || {}, kind) || K.na : x.v, g: x.g, tail})); return f(K.pat, false).concat(K.tail ? f(K.tail, true) : []); };
  /* جدول یک بخش. زون‌ها: جدول تنظیم‌شده + بلوک‌های پروژه (کد بلوک = کد زون)، بی‌تکرار */
  const dcTab = (k, pk) => { const c = dcCfg(), L = c.T[pk || c.tp][k] || []; if(k !== 'zn') return L; let B = []; try{ B = window.pjBlocks ? window.pjBlocks() : []; }catch(e){} if(!B.length) return L; B = B.map(b => [String(b.c).toUpperCase(), b.n || b.c]);
    if((pk === 'own' || !pk ? c.base : pk) === 'isatis') return B; const have = new Set(L.map(x => String(x[0]).toUpperCase())); return L.concat(B.filter(b => !have.has(b[0]))); };
  /* کد هر عنوان فارسی (دیسیپلین، نوع، وضعیت…) */
  function dcCodeOf(tk, label, pk){ const L = dcTab(tk, pk), s = String(label || '').trim(); if(!s) return ''; const hit = L.find(x => x[1] === s || x[0] === s.toUpperCase() || String(x[1]).split(' — ').some(q => q.trim() === s)) || L.find(x => s && (x[1].indexOf(s) === 0 || s.indexOf(x[1]) === 0)); return hit ? hit[0] : (/^[A-Za-z0-9]+$/.test(s) ? s.toUpperCase() : ''); }
  window.dcCodeOfLb = (tk, lb) => dcCodeOf(tk, lb);
  const dcNd = code => dcK('design').nd.indexOf(String(code)) !== -1;
  /* گزینه‌های فرم = گزینه‌های قدیمی + عنوان‌های جدول کدینگ (بی‌تکرار)؛ انتخاب هرکدام همان بخش کد را عوض می‌کند */
  function dcOptsUnion(old, tk){ const out = (old || []).slice(), seen = new Set(out.map(x => String(x).trim())); (dcTab(tk) || []).forEach(x => { if(tk === 'dsc' && dcNd(x[0])) return; const lb = String(x[1] || '').trim(); if(lb && !seen.has(lb)){ seen.add(lb); out.push(lb); } }); return out; }
  window.dcOptsUnion = dcOptsUnion;
  /* تراز: از طبقه‌های پروژه با شکل کد انتخاب‌شده؛ ردیف جدول برای همان طبقه کدش را عوض می‌کند و بقیهٔ ردیف‌ها اضافه می‌شوند */
  function dcLvlList(){ const L = dcTab('lvl');
    /* ترازها از جدول کدینگ مرکزی. طبقه‌های ساختمان فقط الگوهای (x) همان جدول را پر می‌کنند (FLR(x) ← FLR3 با نام طبقه)، کدی بیرون از جدول ساخته نمی‌شود و همهٔ ردیف‌های ثابت جدول می‌مانند */
    if(L.length && L.some(x => /\(x\)$/i.test(String(x[0])))){ const out = [], seen = new Set(), add = (c, lb, k) => { if(!c || seen.has(c)) return; seen.add(c); out.push([c, lb, k]); };
      const T = L.filter(x => /\(x\)$/i.test(String(x[0]))), fixed = L.filter(x => !/\(x\)$/i.test(String(x[0])));
      const txt = x => String(x[0]) + ' ' + String(x[1] || '');
      const tOf = re => T.find(x => re.test(txt(x))), fOf = re => fixed.find(x => re.test(txt(x)));
      const tB = tOf(/BSM|BAS|basement|زیرزمین/i), tM = tOf(/MEZ|mezz|نیم/i), tF = T.find(x => /^(FLR|FL|F|L)\(/i.test(String(x[0]))) || T.find(x => !/MEZ|TFL|SEC|BSM|نیم|تیپ|typical|mezz|برش|زیرزمین/i.test(txt(x)) && /floor|طبقه/i.test(txt(x)));
      const fG = fOf(/^GRD$|^GF$|^00$|ground|همکف/i), fR = fOf(/^RF$|^ROF$|roof|بام/i), fB = fOf(/^BSM$|basement|زیرزمین/i);
      let F = []; try{ F = BUILDING.filter(f => f && f.kind !== 'blk'); }catch(e){}
      F.forEach(f => { const kk = String(f.key || ''), k = kk.indexOf(':') !== -1 ? kk.split(':')[1] : kk, n = parseInt(toEn(k), 10), lb = String(f.label || k).replace(/^.*?·\s*/, ''), pre = f.blk ? String(f.blk).toUpperCase() : '';
        const base = x => String(x[0]).replace(/\(x\)$/i, '').toUpperCase(); let c = '';
        if(f.kind === 'roof' || /بام|roof/i.test(lb)){ if(fR) c = String(fR[0]); }
        else if(/نیم|mezz/i.test(lb)){ if(tM) c = base(tM) + (isNaN(n) ? 1 : Math.abs(n) || 1); }
        else if(!isNaN(n) && n < 0){ if(tB) c = base(tB) + Math.abs(n); else if(fB) c = String(fB[0]); }
        else if(n === 0 || /همکف/.test(lb)){ if(fG) c = String(fG[0]); }
        else if(!isNaN(n)){ if(tF) c = base(tF) + n; }
        if(c) add(c, (pre ? pre + ' · ' : '') + lb, kk); });
      fixed.forEach(x => add(String(x[0]), x[1]));
      T.forEach(x => { const b = String(x[0]).replace(/\(x\)$/i, '').toUpperCase(); if(out.some(y => new RegExp('^' + b + '\\d+$').test(String(y[0])))) return; const N = /TFL|typical|تیپ/i.test(txt(x)) ? 3 : /SEC|برش/i.test(txt(x)) ? 6 : /MEZ|mezz|نیم/i.test(txt(x)) ? 2 : 10; for(let i = 1; i <= N; i++) add(b + i, String(x[1]) + ' ' + toFa(i)); });
      return out; }
    const K = dcK('design'), st = K.lv === 'GRD' ? {p: 'FL', w: 2, b: 'B', bw: 1, g: 'GRD', r: 'RF'} : levelStyle(K.lv), out = [], M = new Map(L.map(x => [String(x[1]).trim(), String(x[0])])), put = (c, lb, k) => { if(c && !out.some(x => x[0] === c)) out.push(k ? [c, lb, k] : [c, lb]); };
    try{ BUILDING.forEach(f => { if(f.kind === 'blk') return; const k = f.blk && String(f.key).indexOf(':') !== -1 ? String(f.key).split(':')[1] : String(f.key), n = parseInt(toEn(k), 10), lb = f.blk ? String(f.label || k).replace(/^.*?·\s*/, '') : (f.label || k), own = M.get(String(lb).trim());
      put(own || levelCode(st, {roof: /بام|roof/i.test(lb) || f.kind === 'roof', mez: /نیم.?طبقه|mezz/i.test(lb), n: /همکف/.test(lb) ? 0 : n}) || dcSan(k).slice(0, K.num ? 2 : 5), lb, k); }); }catch(e){}
    L.forEach(x => put(String(x[0]), x[1])); (K.lx || []).forEach(x => put(x[0], x[1])); return out; }
  function dcLvlOfFloor(fv){ const c = dcCfg(), s = String(fv || '').trim(); if(!s) return ''; const ks = s === 'ALL' ? ['', ''] : s.split(/[,،]/).map(x => x.trim()).filter(Boolean); if(ks.length > 1) return c.multi; for(let i = 0; i < ks.length; i++){ if(ks[i].indexOf(':') !== -1) ks[i] = ks[i].split(':')[1]; } if(ks[0] === '*') return c.multi; const L = dcLvlList(); const hit = L.find(x => x[2] === ks[0] || x[1] === ks[0] || x[0] === ks[0]); return hit ? hit[0] : ''; }
  function dcShIdx(dsc){ const out = []; String(dcCfg().t.sh || '').split('\n').forEach(l => { const m = /^\s*([A-Za-z]+)\s+(\d{2,6})\s*=\s*(.+)$/.exec(l); if(m && (!dsc || m[1].toUpperCase() === dsc)) out.push([m[2], m[3].trim(), m[1].toUpperCase()]); }); return out; }
  /* کد اسناد غیرطراحی: مستقیم از فیلدهای خود سند */
  function dcVals(kind, r){
    const d = String(toEn(pick(r, AD.date) || pick(r, AD.lDate) || pick(r, AD.mMeet) || pick(r, AD.sDate) || pick(r, AD.cDate) || '')).replace(/[^0-9]/g, '').slice(2, 8);
    const dFull = String(pick(r, AD.date) || pick(r, AD.lDate) || pick(r, AD.mMeet) || pick(r, AD.sDate) || pick(r, AD.cDate) || '');
    if(kind === 'design') return dcDesVals(r);
    if(kind === 'contract') return {NO: pick(r, AD.cNo), ADD: pick(r, AD.cAdd) ? 'A' + dcSan(pick(r, AD.cAdd)) : '', DATE: dFull || d};
    if(kind === 'statement') return {NO: pick(r, AD.sNo), CNO: pick(r, AD.sCno), STY: dcCodeOf('sty', pick(r, AD.sType), dcK('statement').pk), REV: pick(r, AD.sRev) || '0', DATE: dFull || d, __noW: 2};
    if(kind === 'letter') return {NO: pick(r, AD.lNo) || d, DATE: dFull || d};
    if(kind === 'minute') return {NO: pick(r, AD.mId) || pick(r, AD.mIdx), DATE: dFull || d};
    return {};
  }
  /* مقدار بخش‌های کد یک سند طراحی از فیلدهای خودش؛ شماره و بخش‌هایی که فیلد ندارند از کد فعلی‌اش */
  const dcDscOf = v => { const L = String(v || '').split(/[،,]/).map(x => x.trim()).filter(Boolean), up = x => window.dsDiscParent ? window.dsDiscParent(x) : '', par = new Set(L.map(up).filter(Boolean));
    const C = Array.from(new Set(L.filter(x => !par.has(x)).map(x => dcCodeOf('dsc', x) || dcCodeOf('dsc', up(x))).filter(Boolean))); return C.length > 1 ? dcCfg().multiDsc : C[0] || ''; };
  /* زون: تنها زون جدول، یا کد بلوک طبقه‌های انتخاب‌شده؛ چند بلوک = «چندگانه» */
  const dcZnOf = fv => { const z = dcTab('zn'); if(z.length === 1) return z[0][0]; fv = String(fv || '').trim(); if(!fv || fv === 'ALL') return ''; const B = Array.from(new Set(fv.split(/[,،]/).map(x => (BUILDING.find(f => f.key === x.trim()) || {}).blk).filter(Boolean))); return B.length > 1 ? dcCfg().multi || 'ZZ' : B.length ? String(B[0]).toUpperCase() : ''; };
  const dcOrgOf = v => (String(v || '').trim() && dcCodeOf('org', v)) || dcSan(dcCfg().org) || '';
  function dcDesVals(r){ const no = String(pick(r, AD.dNo) || '').trim(), rec = no && dcRecOf(no), P = (rec && rec.p) || (no && dcParseCode(no)) || {}, V = Object.assign({}, P), put = (k, v) => { if(v) V[k] = v; }, fl = String(pick(r, AD.dFloor) || '');
    put('TYP', dcCodeOf('typ', pick(r, AD.dType))); put('DSC', dcDscOf(pick(r, AD.dDisc))); put('LVL', dcLvlOfFloor(fl)); put('ORG', dcOrgOf(pick(r, AD.dParty))); put('SUIT', dcCodeOf('suit', dsStOf(r)));
    if(!V.Z) put('Z', dcZnOf(fl)); if(!V.STG) put('STG', dcStgOfProject()); V.REV = pick(r, AD.dRev) || '0'; return V; }
