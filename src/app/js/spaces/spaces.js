  /* ====== فضاهای پروژه: طبقه ← محل (سطح ۱) ← محل جزء (سطح ۲) ======
     محل اصلی همه‌جا طبقه است. در طبقهٔ مسکونی محل سطح ۱ همان واحد است و
     محل جزء اجزای واحد (پذیرایی، سرویس…)؛ طبقه‌های دیگر محل‌های خودشان را
     دارند (لابی، موتورخانه…). هر واحد کارت خودش را دارد: وضعیت فروش، مالک،
     متراژ و نوع.
       «فضای طبقه»   کد طبقه¦محل۱،محل۲…
       «اجزای واحد»  *¦پیش‌فرض  یا  کد واحد¦اجزای همان واحد
       «کارت واحد»   کد واحد¦JSON {st, own, area, ty, note} */
  const SP_ZONE_KIND = 'فضای طبقه', SP_PART_KIND = 'اجزای واحد', SP_UNIT_KIND = 'کارت واحد';
  /* شناسنامهٔ هر جزء: «واحد/جزء¦{"a":مساحت,"u":کاربری,"n":یادداشت}» (برای فضای طبقه: «F کد طبقه/فضا») */
  const SP_PP_KIND = 'شناسنامهٔ فضا';
  const SP_USE = ['مسکونی', 'پذیرایی و نشیمن', 'خواب', 'سرویس و حمام', 'آشپزخانه', 'تراس و بالکن', 'تجاری', 'اداری', 'مشاعات', 'تأسیسات', 'انبار', 'پارکینگ', 'فضای سبز'];
  const spPP = k => (sp.pp && sp.pp.get(k)) || {};
  async function spPPSave(k, o){
    const v = {}; if(o.a) v.a = o.a; if(o.u) v.u = o.u; if(o.n) v.n = o.n;
    /* از نقشه: مساحت سقف، محیط، نام فایل نقشه و داشتن تصویر — فرم مساحت آن‌ها را پاک نمی‌کند */
    const prev = spPP(k); ['c', 'pr', 'f', 'im', 'w', 'cn'].forEach(x => { const val = o[x] != null ? o[x] : prev[x]; if(val) v[x] = val; });
    await recSave(SP_PP_KIND, k, Object.keys(v).length ? v : null);
    if(!sp.pp) sp.pp = new Map();
    if(Object.keys(v).length) sp.pp.set(k, v); else sp.pp.delete(k);
    try{ clearNetCache(); }catch(e){}
  }
  /* ====== پیوند نقشه به فضاها ======
     در نقشه‌خوان هر محدوده (کشیده‌شده یا هاشور خود نقشه) به یک فضا وصل می‌شود: مساحت کف/سقف و محیط
     در شناسنامهٔ همان فضا، و تصویر کوچک همان بخش نقشه در «تصویر فضا» (کلید¦data:image/jpeg…). */
  const SP_IMG_KIND = 'تصویر فضا', spImgC = new Map();
  /* تصویر در فضای ابری سایت (نه در جدول فهرست‌ها: هر ردیف آنجا حداکثر حدود ۲٫۷ کیلوبایت جا دارد و تصویر خطای سرور می‌داد)؛
     در شناسنامهٔ فضا فقط پیوند «s3:کلید#نام» می‌ماند */
  async function spImgSave(k, url){
    const bin = atob(String(url).split(',')[1] || ''), u8 = new Uint8Array(bin.length); for(let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const f = new File([u8], 'space-' + String(k).replace(/[^\w\u0600-\u06FF-]+/g, '_').slice(0, 40) + '.jpg', {type: 'image/jpeg'});
    const link = await s3UpMain(f, null, 'space');
    spImgC.set(k, Promise.resolve(url));
    return link;
  }
  function spImgGet(k){
    const q = spPP(k);
    if(typeof q.im === 'string' && /^s3b?:/.test(q.im)){
      if(!spImgC.has(k)){ const m = q.im.match(/^(s3b?):([^#,]+)[^#]*#?(.*)$/);
        spImgC.set(k, m ? s3Url(m[2], decodeURIComponent(m[3] || ''), false, m[1] === 's3b' ? 2 : 1).catch(() => '') : Promise.resolve('')); }
      return spImgC.get(k);
    }
    if(!spImgC.has(k)) spImgC.set(k, supaFetch('lists?select=value&kind=eq.' + encodeURIComponent(SP_IMG_KIND) + '&value=like.' + encodeURIComponent(k.replace(/[*%]/g, '') + '¦*'), {prefer: 'return=representation'})
      .then(r => { const v = r && r[0] && String(r[0].value || ''); const i = v ? v.indexOf('¦') : -1; return i > 0 ? v.slice(i + 1) : ''; }).catch(() => ''));
    return spImgC.get(k);
  }
  window.spCadLocs = () => { const out = []; try{ if(!spCanE()) return out;
    spFloors().forEach(f => { const fk = f.key, fl = f.label || fk; out.push({k: 'F ' + fk, t: fl + ' — کل طبقه'});
      spL1(fk).forEach(o => { if(o.unit){ const tp = String(((sp.units.get(o.v) || {}).tp) || '').trim(); out.push({k: 'U ' + o.v, t: fl + ' › ' + o.t, tp, f: fk}); spPartsOf(o.v).forEach(x => out.push({k: o.v + '/' + x, t: fl + ' › ' + o.t + ' › ' + x, tp, pt: x, f: fk})); }
        else out.push({k: 'F ' + fk + '/' + o.v, t: fl + ' › ' + o.t, pt: o.t, f: fk}); }); }); }catch(e){} return out; };
  window.spPPOf = k => { try{ return (sp.pp && sp.pp.get(k)) || null; }catch(e){ return null; } };
  window.spCadLink = async L => {
    const q = Object.assign({}, spPP(L.k));
    if(L.kind !== 'c') q.a = L.a; if(L.kind !== 'f') q.c = L.a;
    q.pr = L.p; q.f = L.file || q.f;
    /* از نقشه‌خوان: خلاصهٔ دیوارهای کدگذاری‌شده و آیتم‌های شمرده‌شدهٔ همین فضا (برای متره) */
    if(L.w) q.w = {n: +L.w.n || 0, l: +L.w.l || 0, h: L.w.h || '', c: String(L.w.c || '').slice(0, 40)};
    if(L.cn && typeof L.cn === 'object'){ const C = {}; Object.keys(L.cn).slice(0, 12).forEach(k => { C[String(k).slice(0, 30)] = +L.cn[k] || 0; }); q.cn = C; }
    /* اول عددها ثبت می‌شوند؛ تصویر جدا، تا اگر فضای ابری در دسترس نبود مساحت از دست نرود */
    let imgErr = '';
    if(L.img){ try{ q.im = await spImgSave(L.k, L.img); }catch(e){ imgErr = (e && e.message) || 'تصویر ذخیره نشد'; } }
    await spPPSave(L.k, q);
    if(imgErr) try{ shrToast('مساحت ثبت شد؛ تصویر ذخیره نشد (' + imgErr + ')'); }catch(e){}
    try{ spwRepaint(); }catch(e){}
    const o = window.spCadLocs().find(x => x.k === L.k); return o ? o.t : L.k;
  };
  /* تصویر کوچک ریز محل در کارت فضا: بعد از رندر، از سرور (یک بار) پر می‌شود */
  /* عکس‌ها فقط وقتی نزدیک دید آمدند (۳۰۰px جلوتر) نشانی و دانلود می‌شوند؛ در چاپ و پنجره‌های پنهان، فوری */
  const LZ = {io: null, fn: new WeakMap()};
  function lazyImg(im, fn){
    if(typeof IntersectionObserver !== 'function' || im.closest('#printArea, .rcp, .wkr')){ fn(im); return; }
    if(!LZ.io) LZ.io = new IntersectionObserver(es => es.forEach(e => { if(!e.isIntersecting) return; const f = LZ.fn.get(e.target); LZ.io.unobserve(e.target); LZ.fn.delete(e.target); if(f) f(e.target); }), {rootMargin: '300px'});
    if(LZ.fn.has(im)) return; LZ.fn.set(im, fn); LZ.io.observe(im);
  }
  window.lazyImg = lazyImg;
  function spImgFill(root){ (root || document).querySelectorAll('img[data-spimg]:not([src])').forEach(im0 => lazyImg(im0, im => { im.decoding = 'async'; spImgGet(im.dataset.spimg).then(u => { if(u){ im.src = u; im.closest('.spf-im') && im.closest('.spf-im').classList.add('has'); } else { const w = im.closest('.spf-im'); if(w) w.remove(); } }); })); }
  window.spImgFill = spImgFill;
  const SP_PART0 = ['پذیرایی', 'آشپزخانه', 'اتاق خواب', 'سرویس بهداشتی', 'حمام', 'بالکن', 'راهرو'];
  const SP_ST = [['free', 'آزاد', 'mu'], ['res', 'رزرو', 'warn'], ['pre', 'پیش‌فروش', 'run'], ['sold', 'فروخته‌شده', 'ok']];
  const spStOf = k => SP_ST.find(x => x[0] === k) || SP_ST[0];
  const sp = {zones: new Map(), parts: new Map(), units: new Map(), tab: 'fl', open: '', unit: '', f: '', q: '', saving: false};
  const spSplit = v => String(v || '').split(/[،,\n]+/).map(x => x.trim()).filter(Boolean);
  function spLoad(lists){
    const kv = v => { const s = String(v), i = s.indexOf('¦'); return i < 1 ? null : [s.slice(0, i).trim(), s.slice(i + 1)]; };
    sp.zones.clear(); sp.parts.clear(); sp.units.clear(); sp.leg = {};
    /* «همهٔ طبقات» در پایگاه‌داده با کلید ALL ذخیره می‌شود؛ ردیف‌های قدیمیِ «*» هم خوانده و
       در ذخیرهٔ بعدی پاک می‌شوند */
    const gk = (kind, p, raw) => { if(p[0] === '*'){ (sp.leg[kind] = sp.leg[kind] || []).push(raw); return '*'; } return p[0] === SP_ALL_K ? '*' : p[0]; };
    ((lists && lists[SP_ZONE_KIND]) || []).forEach(v => { const p = kv(v); if(!p) return; const k = gk(SP_ZONE_KIND, p, v); const L = spSplit(p[1]); sp.zones.set(k, k === '*' ? Array.from(new Set((sp.zones.get('*') || []).concat(L))) : L); });
    ((lists && lists[SP_PART_KIND]) || []).forEach(v => { const p = kv(v); if(!p) return; const k = gk(SP_PART_KIND, p, v); if(k === '*' && p[0] === '*' && sp.parts.has('*')) return; sp.parts.set(k, spSplit(p[1])); });
    ((lists && lists[SP_UNIT_KIND]) || []).forEach(v => { const p = kv(v); if(!p) return; try{ sp.units.set(p[0], JSON.parse(p[1]) || {}); }catch(e){} });
    sp.pp = new Map(); ((lists && lists[SP_PP_KIND]) || []).forEach(v => { const p = kv(v); if(!p) return; try{ sp.pp.set(p[0], JSON.parse(p[1]) || {}); }catch(e){} });
    try{ zmDictSync(); }catch(e){}
    try{ spLists(); }catch(e){}
    try{ window.pgLoad && window.pgLoad(lists); }catch(e){}
    try{ window.qtLoad && window.qtLoad(lists); }catch(e){}
    try{ spwLoad(lists); }catch(e){}
    try{ window.ibLoad && window.ibLoad(lists); }catch(e){}
    try{ spTypeLoad(lists); }catch(e){}
  }
  window.spLoad = spLoad;
  const spCanE = () => { try{ return canAny('sp.edit'); }catch(e){ return false; } };
  const spCanS = () => { try{ return canAny('sp.sale'); }catch(e){ return false; } };
  /* فضاها و واحدها: فقط طبقه‌ها (نه ردیف «کل بلوک»)؛ با انتخاب بلوک فقط همان بلوک */
  const spFloors = () => { const B = BUILDING.filter(f => f.kind !== 'blk'); const k = window.__spCtx ? (window.__spBlk || '') : ''; return k ? B.filter(f => f.blk === k) : B; };
  window.spBlkBar = () => { const L = window.pjBlocks ? window.pjBlocks() : []; const ed = (function(){ try{ return spCanE(); }catch(e){ return false; } })();
    const mg = ed ? '<button type="button" class="sp-blkm" data-spblkmgr="1" title="کد، نام، کاربری و تعداد طبقات هر ساختمان">' + (L.length ? 'ویرایش بلوک‌ها' : '+ تعریف ساختمان‌ها و بلوک‌ها') + '</button>' : '';
    if(!L.length) return ed ? '<div class="sp-blkb sp-blk0"><span class="sp-blkt">ساختمان‌ها و بلوک‌ها</span><small>تک‌ساختمان — اگر پروژه چند بلوک، برج، ویلا یا هتل دارد، هر کدام را تعریف کنید تا طبقات و فضاهایش جدا باشد و کدش در کدینگ اسناد بیاید.</small>' + mg + '</div>' : '';
    const k = window.__spBlk || (L.length === 1 ? L[0].c : '');
    if(L.length === 1) return ed ? '<div class="sp-blkb"><span class="sp-blkt">ساختمان</span><button type="button" class="on" data-spblk="' + esc(L[0].c) + '"><i>' + esc(L[0].c) + '</i>' + esc(L[0].n || L[0].c) + '</button><button type="button" class="sp-blked" data-spblked="' + esc(L[0].c) + '">طبقات و واحدها</button>' + mg + '</div>' : '';
    return '<div class="sp-blkb"><span class="sp-blkt">بلوک‌ها</span><button type="button" class="' + (k ? '' : 'on') + '" data-spblk="">همه <u>' + toFa(L.length) + '</u></button>' + L.map(b => '<button type="button" class="' + (k === b.c ? 'on' : '') + '" data-spblk="' + esc(b.c) + '" title="' + esc([b.use, b.desc].filter(Boolean).join(' · ')) + '"><i>' + esc(b.c) + '</i>' + esc(b.n || b.c) + (b.use ? '<small>' + esc(b.use) + '</small>' : '') + '</button>').join('')
      + (k && ed ? '<button type="button" class="sp-blked" data-spblked="' + esc(k) + '">طبقات «' + esc((L.find(b => b.c === k) || {}).n || k) + '»</button>' : '') + mg + '</div>'; };

  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-spblk]'); if(!b) return; e.preventDefault(); window.__spBlk = b.dataset.spblk; try{ window.spRender && window.spRender(); }catch(er){} });
  /* ویرایشگر طبقات هر بلوک */
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-spblked]'); if(!b) return; e.preventDefault(); const c = b.dataset.spblked, B = (window.pjBlocks() || []).find(x => x.c === c) || {};
    let F = window.pjBlockFloorsOf(c);
    const KN = {'': 'طبقه', base: 'زیرزمین', gf: 'همکف', tech: 'فنی / پنت‌هاوس', top: 'بام'};
    const m = fxModal('spBlkM', 'طبقات و واحدهای «' + (B.n || c) + '»', 'نام، نوع و واحدهای هر طبقه؛ از بالا به پایین. با ذخیره، در همهٔ فرم‌ها، گزارش‌ها و اسناد (طبقه/محل) همین می‌آید.', '', true);
    const Bd = m.querySelector('.fx-bd');
    const read = () => { Bd.querySelectorAll('[data-bfi]').forEach(r => { const f = F[+r.dataset.bfi]; if(!f) return; f.label = r.querySelector('[data-bfl]').value.trim() || f.label; f.kind = r.querySelector('[data-bfk]').value; f.key = toEn(r.querySelector('[data-bfc]').value.trim()) || f.key; f.units = toEn(r.querySelector('[data-bfu]').value).split(/[،,\s]+/).map(x => x.trim()).filter(Boolean); }); };
    const paint = () => { Bd.innerHTML = '<div class="bfl-gen"><label>روی زمین<input data-bgu inputmode="numeric" value="' + toFa(B.up || '') + '"></label><label>زیرزمین<input data-bgd inputmode="numeric" value="' + toFa(B.dn || '') + '"></label><label>واحد در طبقه<input data-bgp inputmode="numeric" value="' + toFa(B.per || '') + '"></label><button type="button" class="mini" data-bgo="1">ساختن دوباره از تعداد</button></div>'
      + '<div class="bfl">' + F.map((f, i) => '<div class="bfl-r" data-bfi="' + i + '"><input data-bfl value="' + esc(f.label) + '" placeholder="نام طبقه"><select data-bfk>' + Object.keys(KN).map(k => '<option value="' + k + '"' + ((f.kind || '') === k ? ' selected' : '') + '>' + KN[k] + '</option>').join('') + '</select>'
        + '<input data-bfc dir="ltr" value="' + esc(f.key) + '" placeholder="کد" class="c"><input data-bfu dir="ltr" value="' + esc(toFa((f.units || []).join('، '))) + '" placeholder="واحدها: 101، 102…" class="u">'
        + '<span class="bfl-a"><button type="button" data-bmv="-1" title="بالا">▲</button><button type="button" data-bmv="1" title="پایین">▼</button><button type="button" data-brm="1" title="حذف">×</button></span></div>').join('') + '</div>'
      + '<div class="bfl-add"><button type="button" class="mini" data-badd="top">+ طبقهٔ بالاتر</button><button type="button" class="mini" data-badd="bot">+ زیرزمین</button><span></span><button type="button" class="mini go" data-bsave="1">ذخیرهٔ طبقات</button></div>'; };
    paint();
    Bd.onclick = async e2 => { const t = e2.target;
      if(t.closest('[data-bgo]')){ read(); const n = sel => parseInt(toEn((Bd.querySelector(sel) || {}).value || ''), 10) || 0; const up = n('[data-bgu]'), dn = n('[data-bgd]'), per = n('[data-bgp]'); if(!up && !dn){ shrToast('تعداد طبقات را بنویسید'); return; }
        F = []; F.push({key: 'R', label: 'بام', units: [], kind: 'top'}); for(let i = up; i >= 1; i--){ const u = []; for(let j = 1; j <= per; j++) u.push(String(i * 100 + j)); F.push({key: String(i), label: 'طبقهٔ ' + toFa(i), units: u}); } F.push({key: 'GF', label: 'همکف', units: [], kind: 'gf'}); for(let i = 1; i <= dn; i++) F.push({key: 'B' + i, label: 'B' + i, units: [], kind: 'base'}); paint(); return; }
      const r = t.closest('[data-bfi]');
      if(t.closest('[data-brm]') && r){ read(); F.splice(+r.dataset.bfi, 1); paint(); return; }
      const mv = t.closest('[data-bmv]'); if(mv && r){ read(); const i = +r.dataset.bfi, j = i + (+mv.dataset.bmv); if(j < 0 || j >= F.length) return; const x = F[i]; F[i] = F[j]; F[j] = x; paint(); return; }
      const ad = t.closest('[data-badd]'); if(ad){ read(); if(ad.dataset.badd === 'top'){ const mx = Math.max(0, ...F.map(f => parseInt(f.key, 10)).filter(n => !isNaN(n))); const i = F.findIndex(f => f.kind !== 'top'); F.splice(Math.max(0, i), 0, {key: String(mx + 1), label: 'طبقهٔ ' + toFa(mx + 1), units: []}); } else { const nb = F.filter(f => /^B\d+$/.test(f.key)).length + 1; F.push({key: 'B' + nb, label: 'B' + nb, units: [], kind: 'base'}); } paint(); return; }
      const sv = t.closest('[data-bsave]'); if(sv){ read(); const keys = F.map(f => f.key); if(new Set(keys).size !== keys.length){ showDialog('warn', 'کد تکراری', 'کد هر طبقه باید یکتا باشد.'); return; }
        sv.disabled = true; try{ await window.pjBlockFloorsSave(c, F); m.remove(); try{ shrToast('طبقات «' + (B.n || c) + '» ذخیره شد'); }catch(er){} try{ window.spRender && window.spRender(); }catch(er){} }catch(er){ sv.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(er)); } return; } };
  });
  const spFloorOf = u => spFloors().find(f => (f.units || []).indexOf(u) !== -1) || null;
  const spUnitLb = u => 'واحد ' + toFa(u);
  const spPartsOf = u => { if(sp.parts.has(u)) return sp.parts.get(u); try{ const o = sp.units.get(u); const T = o && o.tp && spTypes.get(o.tp); if(T && T.parts && T.parts.length) return T.parts; }catch(e){} return sp.parts.get('*') || SP_PART0; };
  /* فضاهای یک طبقه: فضاهای خود طبقه + فضاهای عمومیِ همهٔ طبقات («*») */
  const spZonesOwn = fk => sp.zones.get(fk) || [];
  const spZonesOf = fk => fk === '*' ? spZonesOwn('*') : Array.from(new Set(spZonesOwn(fk).concat(spZonesOwn('*'))));
  /* همهٔ محل‌های سطح ۱ یک طبقه: واحدها و محل‌های ثبت‌شده */
  function spL1(fk){
    const f = spFloors().find(x => x.key === fk); if(!f) return [];
    return (f.units || []).map(u => ({v: u, t: spUnitLb(u), unit: true})).concat(spZonesOf(fk).map(z => ({v: z, t: z})));
  }
  /* فهرست‌های پیشنهادی فرم‌ها: محل‌ها و محل‌های جزء همهٔ فضاها */
  function spLists(){
    const put = (id, vals) => { let dl = document.getElementById(id); if(!dl){ dl = document.createElement('datalist'); dl.id = id; document.body.appendChild(dl); }
      dl.innerHTML = Array.from(new Set(vals)).map(v => '<option value="' + esc(v) + '">').join(''); };
    const L1 = [], L2 = [];
    spFloors().forEach(f => { (f.units || []).forEach(u => L1.push(u)); spZonesOf(f.key).forEach(z => L1.push(f.label + ' · ' + z)); });
    (sp.parts.get('*') || SP_PART0).forEach(p => L2.push(p)); sp.parts.forEach(a => a.forEach(p => L2.push(p)));
    put('spZoneList', L1); put('spSubList', L2);
    try{ mergeIntoList('zoneList', L1); mergeIntoList('subList', L2); }catch(e){}
  }
  function unitsOfOwner(n){
    const k = normName(n || ''); if(!k) return [];
    const out = []; sp.units.forEach((o, u) => { if(o && o.own && spSplit(o.own).some(x => normName(x) === k)) out.push(u); });
    return out;
  }
  window.unitsOfOwner = unitsOfOwner;
  const SP_ALL_K = 'ALL';
  async function spSaveRow(kind, key, val){
    const leg = key === '*' ? (sp.leg && sp.leg[kind]) || [] : []; if(key === '*') key = SP_ALL_K;
    await listsSwap(kind, key + '¦', val != null ? [key + '¦' + val] : []);
    for(const raw of leg) await listsDel(kind, {eq: raw}).catch(() => {});
    if(leg.length) sp.leg[kind] = [];
    try{ clearNetCache(); }catch(e){}
  }
  /* ---- نمایش ---- */
  function spKpis(){
    let n = 0, a = 0; const c = {free: 0, res: 0, pre: 0, sold: 0}; let aS = 0;
    spFloors().forEach(f => (f.units || []).forEach(u => { n++; const o = sp.units.get(u) || {}; const st = o.st || 'free'; c[st] = (c[st] || 0) + 1;
      const ar = +o.area || 0; a += ar; if(st === 'sold' || st === 'pre') aS += ar; }));
    const k = (v, l, s, cl) => '<div class="wh-k ' + (cl || '') + '"><b>' + v + '</b><u>' + l + '</u>' + (s ? '<small>' + s + '</small>' : '') + '</div>';
    return '<div class="wh-kpis">' + k(toFa(spFloors().length), 'طبقه', toFa(spFloors().reduce((s, f) => s + spZonesOwn(f.key).length, 0) + spZonesOwn('*').length) + ' فضای غیر واحد')
      + k(toFa(n), 'واحد', a ? toFa(Math.round(a).toLocaleString('en-US')) + ' m²' : '')
      + k(toFa(c.sold + c.pre), 'فروخته و پیش‌فروش', aS ? toFa(Math.round(aS).toLocaleString('en-US')) + ' m²' : '', c.sold + c.pre ? 'ok' : '')
      + k(toFa(c.free + c.res), 'آزاد و رزرو', c.res ? toFa(c.res) + ' رزرو' : '', '') + '</div>';
  }
  function spChip(u){
    const o = sp.units.get(u) || {}, st = spStOf(o.st);
    return '<button type="button" class="sp-u st-' + st[0] + (sp.unit === u ? ' on' : '') + '" data-spu="' + esc(u) + '"><b>' + esc(toFa(u)) + '</b>'
      + '<small>' + esc(o.own ? spSplit(o.own)[0] : st[1]) + '</small>' + (o.area ? '<i>' + esc(toFa(o.area)) + ' م.م</i>' : '') + '</button>';
  }
  function spFloorHtml(f){
    const units = f.units || [], zs = spZonesOwn(f.key), op = sp.open === f.key;
    const sold = units.filter(u => { const s = (sp.units.get(u) || {}).st; return s === 'sold' || s === 'pre'; }).length;
    const KN = {base:'زیرزمین', gf:'همکف', tech:'فنی', top:'بام'};
    let h = '<div class="sp-fl' + (op ? ' op' : '') + '"><button type="button" class="sp-fh" data-spfl="' + esc(f.key) + '">'
      + '<span class="sp-fk" dir="ltr">' + esc(/^\d+$/.test(f.key) ? toFa(f.key) : f.key) + '</span><span class="sp-ft"><b>' + esc(f.label) + '</b><small>'
      + [units.length ? toFa(units.length) + ' واحد' + (sold ? ' · ' + toFa(sold) + ' فروخته' : '') : (KN[f.kind] || ''), zs.length ? toFa(zs.length) + ' محل' : ''].filter(Boolean).join(' · ')
      + '</small></span>' + (units.length ? '<span class="sp-bar">' + units.map(u => '<i class="st-' + ((sp.units.get(u) || {}).st || 'free') + '"></i>').join('') + '</span>' : '')
      + '<span class="sp-ar"></span></button>';
    if(op) h += spFloorBody(f);
    return h + '</div>';
  }
  /* بدنهٔ طبقه (واحدها، فرم واحد، محل‌ها) — در فهرست گوشی زیر سرطبقه، در دسکتاپ در ستون جزئیات */
  /* مساحت‌های طبقه: هر واحد، اجزای واحد و محل‌های طبقه — از شناسنامهٔ فضا (نقشه‌خوان یا دستی)، اگر نبود از کارت واحد؛
     همین‌جا ویرایش می‌شود و همه‌جا (کارت واحد، کارت طبقه، متره، گزارش) همان عدد خوانده می‌شود */
  function spAreasHtml(f){
    const P = k => spPP(k) || {}, ed = spCanE(), U = f.units || [], Z = spZonesOwn(f.key);
    if(!U.length && !Z.length) return '';
    let tot = 0;
    const src = q => q.f ? '<em class="spa-src cad" title="' + esc(q.f) + '">نقشه</em>' : (q.a ? '<em class="spa-src">دستی</em>' : '');
    const inp = (k, v, ph) => ed ? '<input type="text" inputmode="decimal" class="spa-in" data-sparea="' + esc(k) + '" value="' + esc(v ? toFa(v) : '') + '" placeholder="' + esc(ph || '—') + '">' : '<b>' + (v ? toFa(v) : '—') + '</b>';
    const rows = [];
    U.forEach(u => { const q = P('U ' + u), card = +((sp.units.get(u) || {}).area) || 0; let parts = [];
      try{ parts = spPartsOf(u).map(pt => ({pt, q: P(u + '/' + pt)})); }catch(e){}
      const psum = parts.reduce((t, x) => t + (+x.q.a || 0), 0), a = +q.a || card || 0; tot += a || psum;
      rows.push('<div class="spa-r u"><button type="button" class="spa-n" data-spu="' + esc(u) + '" title="کارت واحد">' + esc(spUnitLb(u)) + '</button>' + src(q) + (!q.a && card ? '<em class="spa-src">کارت واحد</em>' : '') + '<span class="spa-v">' + inp('U ' + u, q.a || '', card ? toFa(card) : (psum ? toFa(Math.round(psum * 10) / 10) : '')) + '<small>m²</small></span></div>');
      parts.forEach(x => rows.push('<div class="spa-r p"><span class="spa-n">' + esc(x.pt) + '</span>' + src(x.q) + '<span class="spa-v">' + inp(u + '/' + x.pt, x.q.a || '') + '<small>m²</small></span></div>'));
      if(parts.length && psum) rows.push('<div class="spa-r s"><span class="spa-n">جمع اجزای ' + esc(spUnitLb(u)) + '</span><span class="spa-v"><b>' + toFa(Math.round(psum * 10) / 10) + '</b><small>m²</small></span></div>'); });
    Z.forEach(z => { const q = P('F ' + f.key + '/' + z); tot += +q.a || 0; rows.push('<div class="spa-r z"><span class="spa-n">' + esc(z) + '</span>' + src(q) + '<span class="spa-v">' + inp('F ' + f.key + '/' + z, q.a || '') + '<small>m²</small></span></div>'); });
    return '<details class="spa"' + (window.innerWidth >= 1180 ? ' open' : '') + '><summary><b>مساحت‌ها</b><span>' + (tot ? 'جمع ' + toFa(Math.round(tot * 10) / 10) + ' m²' : 'هنوز مساحتی ثبت نشده') + '</span></summary>'
      + '<div class="spa-l">' + rows.join('') + '</div>' + (ed ? '<small class="spa-h">عدد را بنویسید؛ همان لحظه ثبت می‌شود. مساحت‌های «نقشه» از نقشه‌خوان آمده‌اند و با ثبت دوباره از نقشه به‌روز می‌شوند.</small>' : '') + '</details>';
  }
  document.addEventListener('change', async e => { const i = e.target; if(!i || !i.matches || !i.matches('input[data-sparea]')) return;
    const k = i.dataset.sparea, v = parseFloat(toEn(i.value).replace(/[^\d.]/g, '')) || 0, q = spPP(k) || {};
    i.classList.add('busy');
    try{ await spPPSave(k, {a: v ? Math.round(v * 100) / 100 : 0, u: q.u || '', n: q.n || ''}); i.classList.remove('busy'); i.classList.add('ok'); setTimeout(() => { i.classList.remove('ok'); try{ spRender(); }catch(er){} }, 700); }
    catch(err){ i.classList.remove('busy'); showDialog('err', 'ثبت نشد', friendlyErr(err)); } });
  function spFloorBody(f){
    const units = f.units || [], zs = spZonesOwn(f.key);
    let h = window.innerWidth < 1180 ? '<div class="spq-row"><button type="button" class="spd-qr" data-fxgo="pin:' + esc(f.key) + '">نقشهٔ تعاملی</button><button type="button" class="spd-qr" data-spqr="' + esc(f.key) + '">کد QR</button></div>' : '';
    {
      h += '<div class="sp-fb">';
      if(units.length) h += '<div class="sp-sh">واحدها <em>محل سطح ۱؛ اجزای هر واحد محل جزء</em></div><div class="sp-us">' + units.map(spChip).join('') + '</div>';
      if(sp.unit && units.indexOf(sp.unit) !== -1) h += spUnitForm(sp.unit);
      const rs = spResi(), sg = spSugByType();
      h += '<div class="sp-sh">' + (units.length ? (rs ? 'محل‌های دیگر این طبقه' : 'فضاهای دیگر این طبقه') : (rs ? 'محل‌های این طبقه' : 'فضاهای این طبقه')) + ' <em>' + esc(rs || !sg.length ? 'راهرو، لابی، موتورخانه…' : sg.slice(0, 4).join('، ') + '…') + '</em></div>'
        + '<div class="sp-zs">' + zs.map(z => '<span class="sp-z">' + esc(z) + (spCanE() ? '<button type="button" data-spzrm="' + esc(f.key) + '¦' + esc(z) + '" aria-label="حذف">×</button>' : '') + '</span>').join('')
        + (spCanE() ? '<span class="sp-zadd"><input type="text" data-spzin="' + esc(f.key) + '" placeholder="' + (rs ? 'محل تازه' : 'فضای تازه') + '" list="spZoneSug"><button type="button" data-spzadd="' + esc(f.key) + '">افزودن</button></span>' : (zs.length ? '' : '<span class="sp-none">محلی ثبت نشده</span>'))
        + '</div></div>';
    }
    h += spAreasHtml(f);
    return h;
  }
  /* ====== کد QR طبقه و واحد ======
     هر طبقه/واحد یک کد که روی دیوار کارگاه نصب می‌شود؛ اسکن ← همین سامانه، بخش فضاها، همان طبقه و کارت واحد.
     کتابخانهٔ QR (MIT) فقط وقتی لازم شد بارگذاری می‌شود. */
  let qrLib = null;
  function qrLoad(){ if(window.qrcode) return Promise.resolve(); if(qrLib) return qrLib;
    qrLib = new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'lib/qrcode-1.4.4.js'; sc.onload = ok; sc.onerror = () => { qrLib = null; no(new Error('کتابخانهٔ QR بارگذاری نشد')); }; document.head.appendChild(sc); }); return qrLib; }
  const spLink = (fk, u) => location.origin + location.pathname + '?sp=' + encodeURIComponent(fk) + (u ? '&u=' + encodeURIComponent(u) : '');
  function qrSvg(txt){ const q = window.qrcode(0, 'M'); q.addData(txt); q.make(); return q.createSvgTag({cellSize: 4, margin: 2, scalable: true}); }
  async function spQrSheet(list){
    try{ await qrLoad(); }catch(e){ showDialog('err', 'QR', friendlyErr(e)); return; }
    const pj = (function(){ try{ return pjCur(); }catch(e){ return {}; } })();
    const html = '<section class="qrs"><header><b>' + esc(pj.name || 'پروژه') + '</b><small>کد QR فضاها — اسکن کنید تا کارت همین فضا در سامانه باز شود</small></header><div class="qrs-g">'
      + list.map(x => '<div class="qrs-c"><div class="qrs-q">' + qrSvg(spLink(x.f, x.u)) + '</div><b>' + esc(x.t) + '</b><small>' + esc(x.s || '') + '</small></div>').join('') + '</div></section>';
    let m = document.getElementById('qrM'); if(m) m.remove();
    m = document.createElement('div'); m.id = 'qrM'; m.className = 'modal-bg';
    m.innerHTML = '<div class="modal wkr-m"><div class="wkr-bar"><b>کد QR فضاها</b><span>' + toFa(list.length) + ' برچسب · چاپ کنید و در کارگاه نصب کنید</span><button type="button" class="xlh-b pri" data-qrp="1">چاپ</button><button type="button" class="ico-btn" data-qrx="1" aria-label="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div><div class="wkr-body">' + html + '</div></div>';
    document.body.appendChild(m);
    m.addEventListener('click', e => { if(e.target === m || e.target.closest('[data-qrx]')){ m.remove(); return; }
      if(e.target.closest('[data-qrp]')) prPrint(html, 'QR فضاها - ' + (pj.name || '')); });
  }
  function spQrList(fk){ const out = []; spFloors().forEach(f => { if(fk && f.key !== fk) return; out.push({f: f.key, t: f.label, s: (f.units || []).length ? toFa(f.units.length) + ' واحد' : 'طبقه'});
    (f.units || []).forEach(u => { const o = sp.units.get(u) || {}; out.push({f: f.key, u, t: spUnitLb(u), s: f.label + (o.tp ? ' · تیپ ' + o.tp : '')}); }); }); return out; }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-spqr]'); if(!b) return; e.preventDefault(); e.stopPropagation();
    const v = b.dataset.spqr; if(v === '*') spQrSheet(spQrList('')); else if(v.indexOf('u:') === 0){ const u = v.slice(2), f = spFloorOf(u); spQrSheet([{f: f ? f.key : '', u, t: spUnitLb(u), s: f ? f.label : ''}]); } else spQrSheet(spQrList(v)); }, true);
  /* باز شدن از QR: ?sp=طبقه&u=واحد */
  (function(){ let qs; try{ qs = new URLSearchParams(location.search); }catch(e){ return; } const fk = qs.get('sp'); if(!fk) return; const u = qs.get('u') || '';
    let n = 0; const go = () => { n++; try{ if(!activeUserName() || !spFloors().length){ if(n < 40) setTimeout(go, 500); return; }
      switchTab('tasks'); window.wsSet && window.wsSet('sp'); sp.tab = 'fl'; sp.open = fk; sp.unit = u; spRender();
      try{ history.replaceState(null, '', location.pathname); }catch(e){} }catch(e){ if(n < 40) setTimeout(go, 500); } };
    setTimeout(go, 1500); })();
  /* ====== دسکتاپ: نمای ساختمان (طبقه‌ها روی هم، هر واحد یک خانه به رنگ وضعیت فروش) + جزئیات طبقهٔ انتخابی ====== */
  function spBldHtml(){
    const F = spFloors(); if(!F.length) return '';
    if(!sp.open || !F.some(f => f.key === sp.open)) sp.open = (F.find(f => (f.units || []).length) || F[0]).key;
    const cur = F.find(f => f.key === sp.open);
    const P = k => (window.spPPOf ? window.spPPOf(k) : null);
    const KN = {base:'زیرزمین', gf:'همکف', tech:'فنی', top:'بام'};
    const mx = Math.max(1, ...F.map(f => (f.units || []).length));
    const rows = F.map(f => { const U = f.units || [], zs = spZonesOwn(f.key), q = P('F ' + f.key), on = f.key === sp.open;
      const sold = U.filter(u => { const t = (sp.units.get(u) || {}).st; return t === 'sold' || t === 'pre'; }).length;
      return '<button type="button" class="spb-r' + (on ? ' on' : '') + (U.length ? '' : ' nu') + '" data-spfl="' + esc(f.key) + '">'
        + '<span class="spb-k" dir="ltr">' + esc(/^\d+$/.test(f.key) ? toFa(f.key) : f.key) + '</span>'
        + '<span class="spb-t"><b>' + esc(f.label) + '</b><small>' + esc([U.length ? toFa(U.length) + ' واحد' + (sold ? ' · ' + toFa(sold) + ' فروخته' : '') : (KN[f.kind] || ''), zs.length ? toFa(zs.length) + ' محل' : ''].filter(Boolean).join(' · ') || '—') + '</small></span>'
        + '<span class="spb-u" style="--n:' + mx + '">' + (U.length ? U.map(u => { const o = sp.units.get(u) || {}; return '<i class="st-' + (o.st || 'free') + '" title="' + esc(spUnitLb(u) + ' · ' + spStOf(o.st || 'free')[1] + (o.own ? ' · ' + o.own : '')) + '">' + esc(toFa(String(u).slice(-2))) + '</i>'; }).join('') : '<em>' + (zs.length ? esc(zs.slice(0, 3).join('، ')) + (zs.length > 3 ? '…' : '') : 'فضای مشترک') + '</em>') + '</span>'
        + '<span class="spb-a">' + (q && q.a ? toFa(Math.round(q.a)) + '<small>m²</small>' : '') + '</span></button>'; }).join('');
    const U = cur.units || [], q = P('F ' + cur.key);
    const cnt = k => U.filter(u => ((sp.units.get(u) || {}).st || 'free') === k).length;
    const det = '<div class="spd-h"><button type="button" class="spd-qr" data-fxgo="pin:' + esc(cur.key) + '" title="نقشهٔ تعاملی این طبقه: ایراد، ایمنی و پیشرفت">نقشهٔ تعاملی</button><button type="button" class="spd-qr" data-spqr="' + esc(cur.key) + '" title="کد QR این طبقه و واحدهایش برای نصب در کارگاه">QR</button><span class="spb-k lg" dir="ltr">' + esc(/^\d+$/.test(cur.key) ? toFa(cur.key) : cur.key) + '</span><div><b>' + esc(cur.label) + '</b><small>'
        + esc([U.length ? toFa(U.length) + ' واحد' : '', spZonesOwn(cur.key).length ? toFa(spZonesOwn(cur.key).length) + ' محل' : '', q && q.a ? 'کف ' + toFa(Math.round(q.a)) + ' m² (از نقشه)' : ''].filter(Boolean).join(' · ')) + '</small></div></div>'
      + (U.length ? '<div class="spd-st">' + SP_ST.map(([k, t, tn]) => '<span class="st-' + k + '"><i></i>' + t + ' <b>' + toFa(cnt(k)) + '</b></span>').join('') + '</div>' : '')
      + spFloorBody(cur);
    return '<div class="sp-split"><div class="sp-bld"><div class="spb-hd"><b>نمای ساختمان</b><button type="button" class="spd-qr" data-spqr="*" title="کد QR همهٔ طبقه‌ها و واحدها">QR همه</button><span class="spb-lg">' + SP_ST.map(([k, t]) => '<span class="st-' + k + '"><i></i>' + t + '</span>').join('') + '</span></div>' + rows + '</div><div class="sp-det">' + det + '</div></div>';
  }
  /* تگ‌ها (همان شکل اعضای پروژه): هر مقدار یک برچسب، حذف با ×، افزودن با Enter */
  function spTagsHtml(key, vals, ed, list, ph, person){
    return '<div class="pj-tags sp-tags" data-pjtags="' + key + '"' + (person ? ' data-pname="1"' : '') + '>' + vals.map(n => '<span class="pj-tag" data-v="' + esc(n) + '"><b>' + esc(n) + '</b>' + (ed ? '<button type="button" data-pjtagrm="1" aria-label="برداشتن">×</button>' : '') + '</span>').join('')
      + (ed ? '<input type="text" class="pj-tagin" data-list="' + list + '" placeholder="' + esc(vals.length ? 'مورد دیگر…' : ph) + '" autocomplete="off">' : '') + '</div>';
  }
  function spTagsRead(box){
    if(!box) return [];
    const L = Array.from(box.querySelectorAll('.pj-tag')).map(t => t.dataset.v);
    const i = box.querySelector('.pj-tagin'), pend = i ? i.value.trim() : '';
    if(pend) spSplit(pend).forEach(n => { if(L.indexOf(n) === -1) L.push(n); });
    return L;
  }
  function spUnitForm(u){
    const o = sp.units.get(u) || {}, f = spFloorOf(u), ed = spCanS(), pe = spCanE();
    const own = spSplit(o.own);
    const st = o.st || 'free';
    return '<div class="sp-card"><div class="sp-ch"><span class="sp-ck" dir="ltr">' + esc(toFa(u)) + '</span><span><b>' + esc(spUnitLb(u)) + '</b><small>' + esc(f ? f.label : '') + '</small></span>'
      + (function(){ const n = window.fxSnagCount ? window.fxSnagCount(u) : null; return '<button type="button" class="spd-qr' + (n ? ' hot' : '') + '" data-fxgo="snag:' + esc(u) + '" title="چک‌لیست تحویل و ایرادهای واحد">تحویل' + (n ? ' · ' + toFa(n) + ' ایراد' : '') + '</button>'; })()
      + '<button type="button" class="spd-qr" data-spqr="u:' + esc(u) + '" title="کد QR این واحد">QR</button><button type="button" class="sp-x" data-spu="' + esc(u) + '" aria-label="بستن">×</button></div>'
      + '<div class="sp-g"><div class="te-f"><u>وضعیت فروش</u><div class="wh-seg sm">' + SP_ST.map(([k, t]) => '<button type="button" data-spst="' + k + '" class="' + (st === k ? 'on' : '') + '"' + (ed ? '' : ' disabled') + '>' + t + '</button>').join('') + '</div></div>'
      + '<div class="te-f"><u>مالک <em>یک یا چند نفر؛ نام و نام خانوادگی</em></u>' + spTagsHtml('own', own, ed, 'spOwnList', 'از فهرست مالکان یا نام و نام خانوادگی تازه', true) + '</div>'
      + '<label class="te-f"><u>متراژ (m²)</u><input type="text" data-spf="area" inputmode="decimal" value="' + esc(o.area ? toFa(o.area) : '') + '"' + (ed || pe ? '' : ' readonly') + '></label>'
      + '<label class="te-f"><u>تیپ</u><select data-spf="tp"' + (pe ? '' : ' disabled') + '><option value="">بدون تیپ</option>' + Array.from(spTypes.keys()).map(k => '<option' + (k === o.tp ? ' selected' : '') + '>' + esc(k) + '</option>').join('') + '</select></label>'
      + '<label class="te-f"><u>نوع واحد</u><input type="text" data-spf="ty" list="spTyList" value="' + esc(o.ty || '') + '"' + (ed || pe ? '' : ' readonly') + ' placeholder="مثلاً دو خوابه"></label></div>'
      + '<div class="te-f"><u>اجزای واحد <em>محل‌های جزء این واحد</em></u>' + spTagsHtml('parts', spPartsOf(u), pe, 'spSubList', 'مثلاً سرویس بهداشتی') + '</div>'
      + '<label class="te-f"><u>یادداشت</u><input type="text" data-spf="note" value="' + esc(o.note || '') + '"' + (ed ? '' : ' readonly') + '></label>'
      + (ed || pe ? '<div class="wh-foot"><button type="button" class="mini" data-spu="' + esc(u) + '">بستن</button><button type="button" class="send rf-go" data-spsave="' + esc(u) + '"' + (sp.saving ? ' disabled' : '') + '>' + (sp.saving ? 'در حال ثبت…' : 'ثبت کارت واحد') + '</button></div>' : '')
      + '</div>';
  }
  function spSaleHtml(){
    const q = arcNorm(sp.q), rows = [];
    spFloors().forEach(f => (f.units || []).forEach(u => { const o = sp.units.get(u) || {}; const st = o.st || 'free';
      if(sp.f && st !== sp.f) return;
      if(q && arcNorm([u, toFa(u), o.own, o.ty, f.label].join(' ')).indexOf(q) === -1) return;
      rows.push({u, o, st, f}); }));
    return '<div class="wh-bar"><label class="arc-q">' + CTX_I.search + '<input type="search" data-spq placeholder="شمارهٔ واحد، مالک، نوع…" value="' + esc(sp.q) + '"></label></div>'
      + '<div class="arc-chips">' + [['', 'همه']].concat(SP_ST.map(x => [x[0], x[1]])).map(([k, t]) => '<button type="button" data-spfl2="' + k + '" class="' + (sp.f === k ? 'on' : '') + '">' + t + '</button>').join('') + '</div>'
      + (rows.length ? '<div class="sp-rows">' + rows.map(({u, o, st, f}) => '<button type="button" class="sp-row" data-spgo="' + esc(u) + '"><span class="sp-ck" dir="ltr">' + esc(toFa(u)) + '</span>'
          + '<span class="sp-rx"><b>' + esc(o.own ? spSplit(o.own).join('، ') : 'بدون مالک') + '</b><small>' + esc([f.label, o.ty, o.area ? toFa(o.area) + ' m²' : ''].filter(Boolean).join(' · ')) + '</small></span>'
          + '<span class="wh-chip ' + spStOf(st)[2] + '">' + spStOf(st)[1] + '</span></button>').join('') + '</div>'
        : '<div class="arc-none"><b>واحدی نیست</b><small>واحدها از «پروژه‌ها ← طبقات و واحدها» ساخته می‌شوند.</small></div>');
  }
  function spSetHtml(){
    return '<div class="wh-form"><div class="wh-fh"><b>اجزای پیش‌فرض واحد</b></div>'
      + '<p class="sp-hint">محل‌های جزء هر واحد مسکونی؛ در کارت هر واحد می‌شود جدا تغییرش داد. در گزارش روزانه بعد از انتخاب واحد پیشنهاد می‌شوند.</p>'
      + '<div class="te-f"><u>اجزا</u>' + spTagsHtml('part0', sp.parts.get('*') || SP_PART0, true, 'spSubList', 'مثلاً اتاق خواب') + '</div>'
      + '<div class="wh-foot"><button type="button" class="send rf-go" data-sppartsave="1">ثبت</button></div>'
      + '<p class="sp-hint">طبقات و واحدها (شماره و تعداد) از «پروژه‌ها ← اطلاعات پروژه ← طبقات و واحدها» تنظیم می‌شوند.</p></div>';
  }
  function spDLs(){
    /* فهرست افراد برای مالک: مالکان، کاربران سامانه و همهٔ پرونده‌های نیروی انسانی */
    const own = new Set();
    /* فقط مالکان — پروندهٔ «مالک / سرمایه‌گذار»، هر طرفی که «مالک هم هست» و مالکانِ ثبت‌شدهٔ واحدها */
    try{ ctrContacts.forEach(o => { if(o && o.name && (o.t === 'own' || o.ow)) own.add(o.name); }); }catch(e){}
    try{ pjPartyPeople().forEach(o => { if(o && o.n && (o.t === 'own' || o.side === 'own')) own.add(o.n); }); }catch(e){}
    sp.units.forEach(o => spSplit(o && o.own).forEach(n => own.add(n)));
    const ty = new Set(['یک خوابه', 'دو خوابه', 'سه خوابه', 'چهار خوابه', 'پنت‌هاوس', 'دوبلکس', 'تجاری', 'اداری']); sp.units.forEach(o => { if(o && o.ty) ty.add(o.ty); });
    return '<datalist id="spOwnList">' + Array.from(own).map(n => '<option value="' + esc(n) + '">').join('') + '</datalist>'
      + '<datalist id="spTyList">' + Array.from(ty).map(n => '<option value="' + esc(n) + '">').join('') + '</datalist>'
      + '<datalist id="spZoneSug">' + ['راهرو', 'لابی', 'راه‌پله', 'آسانسور', 'شفت', 'موتورخانه', 'پارکینگ', 'انباری', 'سالن اجتماعات', 'استخر', 'بام', 'نما', 'حیاط'].concat(spSugByType()).map(n => '<option value="' + n + '">').join('') + '</datalist>';
  }
  /* پروژهٔ غیرمسکونی (اداری، تجاری، درمانی، هتل، صنعتی…): فضاها جای واحدها را می‌گیرند */
  const spResi = () => { try{ const t = String((pjCur() || {}).type || ''); return !t || /مسکونی/.test(t); }catch(e){ return true; } };
  function spSugByType(){
    let t = ''; try{ t = String((pjCur() || {}).type || ''); }catch(e){}
    if(/اداری/.test(t)) return ['اتاق کار', 'اتاق جلسات', 'اتاق مدیریت', 'فضای باز کاری', 'پذیرش', 'آبدارخانه', 'سرویس بهداشتی', 'اتاق سرور', 'بایگانی', 'نمازخانه'];
    if(/تجاری/.test(t)) return ['مغازه', 'فودکورت', 'هایپرمارکت', 'سینما', 'راهروی تجاری', 'سرویس بهداشتی', 'انبار', 'نمازخانه', 'اتاق مدیریت ساختمان'];
    if(/درمان|بیمارستان/.test(t)) return ['اتاق عمل', 'ICU', 'CCU', 'اورژانس', 'بستری', 'درمانگاه', 'رادیولوژی', 'آزمایشگاه', 'داروخانه', 'ایستگاه پرستاری', 'استریلیزاسیون', 'آشپزخانه'];
    if(/هتل|اقامت/.test(t)) return ['اتاق', 'سوئیت', 'رستوران', 'لابی', 'سالن همایش', 'اسپا', 'استخر', 'خشکشویی', 'آشپزخانه مرکزی'];
    if(/صنعت|کارخانه|انبار/.test(t)) return ['سالن تولید', 'انبار مواد اولیه', 'انبار محصول', 'آزمایشگاه کنترل کیفیت', 'تأسیسات', 'اتاق برق', 'دفتر کارگاه', 'رختکن'];
    if(/آموزش|مدرسه|دانشگاه/.test(t)) return ['کلاس', 'آزمایشگاه', 'کتابخانه', 'سالن اجتماعات', 'دفتر اساتید', 'سلف', 'سالن ورزش'];
    return [];
  }
  window.spResi = spResi;
  /* فضاهای عمومی: یک بار تعریف، در همهٔ طبقات (کنار واحدها) */
  function spGlobalHtml(){
    const zs = spZonesOwn('*'), ed = spCanE();
    return '<div class="sp-glob"><div class="sp-sh">فضاهای عمومی همهٔ طبقات <em>در گزارش روزانه کنار واحدهای هر طبقه می‌آیند؛ یک‌سطحی‌اند</em></div><div class="sp-zs">'
      + zs.map(z => '<span class="sp-z">' + esc(z) + (ed ? '<button type="button" data-spzrm="*\u00a6' + esc(z) + '" aria-label="حذف">×</button>' : '') + '</span>').join('')
      + (ed ? '<span class="sp-zadd"><input type="text" data-spzin="*" placeholder="مثلاً لابی، لیفت، راهرو" list="spZoneSug"><button type="button" data-spzadd="*">افزودن</button></span>' : (zs.length ? '' : '<span class="sp-none">هنوز تعریف نشده</span>'))
      + '</div></div>';
  }
  /* جست‌وجوی سریع واحد: شماره، طبقه یا نام مالک → کارت واحد */
  function spFindHtml(){
    const U = []; try{ spFloors().forEach(f => (f.units || []).forEach(u => { let own = ''; try{ const o = (window.spPPOf && spPPOf(u)) || {}; own = o.own || o.owner || ''; }catch(e){} U.push([u, spUnitLb(u) + ' · ' + floorLabel(f.key) + (own ? ' · ' + own : '')]); })); }catch(e){}
    if(!U.length) return '';
    return '<div class="sp-find"><label class="la-q"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/></svg><input type="search" list="spFindList" data-spfind placeholder="برو به واحد: شماره، طبقه یا مالک…" autocomplete="off"></label>'
      + '<datalist id="spFindList">' + U.map(([u, l]) => '<option value="' + esc(l) + '"></option>').join('') + '</datalist></div>';
  }
  document.addEventListener('change', e => { const i = e.target; if(!i.matches || !i.matches('[data-spfind]')) return; const v = String(i.value || '').trim(); if(!v) return;
    let hit = null; try{ spFloors().forEach(f => (f.units || []).forEach(u => { if(hit) return; const l = spUnitLb(u) + ' · ' + floorLabel(f.key); if(v.indexOf(l) === 0 || toEn(v) === toEn(String(u))) hit = u; })); }catch(er){}
    if(hit != null){ i.value = ''; try{ spUnitOpen(hit); }catch(er){} } });
  /* تطبیق محل‌ها در «مرکز داده و تطبیق» هم هست؛ هر بار که فضاها از نو کشیده می‌شوند، آن هم */
  function spRender(){ let r; window.__spCtx = true; try{ r = spRender0(); }finally{ window.__spCtx = false; try{ window.phLocRefresh && window.phLocRefresh(); }catch(e){} }
    try{ const d = document.querySelector('#dataCenter .dc-loc'); if(d && d.offsetParent && dcState.tab === 'loc') renderDataCenter(); }catch(e){} return r; }
  /* تطبیق محل‌ها داخل «مرکز پرونده‌ها ← تطبیق و اصلاح داده‌ها» هم تازه شود */
  window.phLocRefresh = () => { document.querySelectorAll('.phb [data-phloc]').forEach(h => { try{ h.innerHTML = window.gmHtml ? window.gmHtml('loc') : mtHtml(); }catch(e){} }); };
  function spRender0(){
    const body = document.getElementById('spBody'); if(!body) return;
    const side = document.getElementById('spSide');
    let n = 0, s = 0; spFloors().forEach(f => (f.units || []).forEach(u => { n++; const t = (sp.units.get(u) || {}).st; if(t === 'sold' || t === 'pre') s++; }));
    if(side) side.textContent = toFa(spFloors().length) + ' طبقه · ' + toFa(n) + ' واحد';
    const tabs = document.getElementById('spTabs');
    /* «پیشرفت تخصص‌ها» و «تطبیق محل‌ها» دیگر در فضاها نیست (تطبیق فقط در مرکز پرونده‌ها ← تطبیق و اصلاح داده‌ها) */
    if(sp.tab === 'pg' || sp.tab === 'mt') sp.tab = 'fl';
    if(sp.tab === 'set' && !spCanE()) sp.tab = 'fl';
    const resi = spResi(); if(!resi && !n && sp.tab === 'sale') sp.tab = 'fl';
    if(tabs) uiPaint(tabs, [['fl', resi ? 'طبقات و محل‌ها' : 'طبقات و فضاها']].concat(resi || n ? [['sale', (resi ? 'واحدها و فروش' : 'واحدها') + (n ? '<i class="wh-n">' + toFa(s) + '/' + toFa(n) + '</i>' : '')]] : []).concat(spCanE() ? [['set', 'تیپ‌ها و اجزا']] : [])
      .map(([k, t]) => '<button type="button" class="kcap sm' + (sp.tab === k ? ' on' : '') + '" data-sptab="' + k + '">' + t + '</button>').join(''));
    uiView(body, '<div class="wh-in">' + spDLs() + (window.spBlkBar ? window.spBlkBar() : '') + spFindHtml() + (sp.tab === 'mt' ? lfHtml() : sp.tab === 'set' ? spTypesHtml() + spSetHtml() : sp.tab === 'pg' ? pgHtml() : sp.tab === 'sale' ? spKpis() + spSaleHtml()
      : spKpis() + spGlobalHtml() + '<p class="sp-hint">' + (resi ? 'محل اصلی همه‌جا طبقه است؛ در طبقهٔ مسکونی محل سطح ۱ واحد و محل جزء اجزای واحد است. روی هر طبقه بزنید.'
          : 'پروژهٔ ' + esc((pjCur() || {}).type || 'غیرمسکونی') + ': روی هر طبقه بزنید و فضاهایش (مثلاً ' + esc(spSugByType().slice(0, 3).join('، ') || 'اتاق‌ها و سالن‌ها') + ') را اضافه کنید؛ همین فضاها در گزارش روزانه، متره و پیشرفت می‌آیند.') + '</p>' + (window.innerWidth >= 1180 ? spBldHtml() : '<div class="sp-fls">' + spFloors().map(spFloorHtml).join('') + '</div>')) + '</div>');
  }
  window.spRender = spRender;
  window.spVisible = () => { try{ return spCanE() || spCanS() || can('sp.prog') || can('sp.view'); }catch(e){ return false; } };
  function spRead(u){
    const card = document.querySelector('#spBody .sp-card'); if(!card) return null;
    const v = k => { const i = card.querySelector('[data-spf="' + k + '"]'); return i ? i.value.trim() : ''; };
    const o = Object.assign({}, sp.units.get(u) || {});
    const stb = card.querySelector('[data-spst].on'); if(stb) o.st = stb.dataset.spst;
    const ownL = spTagsRead(card.querySelector('[data-pjtags="own"]'));
    const badO = ownL.filter(n => window.personNameIssue && window.personNameIssue(n));
    if(badO.length){ showDialog('warn', 'نام و نام خانوادگی', 'نام مالک «' + badO[0] + '» کامل نیست. نام و نام خانوادگی را با هم بنویسید یا از فهرست انتخاب کنید.'); return null; }
    o.own = ownL.join('، '); o.ty = v('ty'); o.note = v('note'); o.tp = v('tp');
    const ar = parseFloat(toEn(v('area')).replace(/[,٬\s]/g, '')); o.area = isFinite(ar) && ar > 0 ? ar : '';
    Object.keys(o).forEach(k => { if(o[k] === '' || o[k] == null || (k === 'st' && o[k] === 'free')) delete o[k]; });
    return {o, parts: spTagsRead(card.querySelector('[data-pjtags="parts"]'))};
  }
  document.addEventListener('click', async e => {
    const host = document.getElementById('spArea'); if(!host || !host.contains(e.target)) return;
    const t = e.target;
    const tb = t.closest('[data-sptab]'); if(tb){ sp.tab = tb.dataset.sptab; spRender(); return; }
    const fl = t.closest('[data-spfl]'); if(fl){ const dsk = !!fl.closest('.sp-bld'); sp.open = dsk ? fl.dataset.spfl : (sp.open === fl.dataset.spfl ? '' : fl.dataset.spfl); sp.unit = ''; spRender(); return; }
    const f2 = t.closest('[data-spfl2]'); if(f2){ sp.f = f2.dataset.spfl2; spRender(); return; }
    const go = t.closest('[data-spgo]'); if(go){ const f = spFloorOf(go.dataset.spgo); sp.tab = 'fl'; sp.open = f ? f.key : ''; sp.unit = go.dataset.spgo; spRender();
      try{ host.querySelector('.sp-card').scrollIntoView({block: 'center', behavior: 'smooth'}); }catch(err){} return; }
    const st = t.closest('[data-spst]'); if(st){ st.parentElement.querySelectorAll('[data-spst]').forEach(b => b.classList.toggle('on', b === st)); return; }
    const uu = t.closest('[data-spu]'); if(uu){ sp.unit = sp.unit === uu.dataset.spu ? '' : uu.dataset.spu; spRender(); return; }
    const zr = t.closest('[data-spzrm]'); if(zr){
      const [fk, z] = zr.dataset.spzrm.split('¦'); const L = spZonesOwn(fk).filter(x => x !== z);
      try{ await spSaveRow(SP_ZONE_KIND, fk, L.length ? L.join('،') : null); if(L.length) sp.zones.set(fk, L); else sp.zones.delete(fk); spLists(); spRender(); }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); }
      return;
    }
    const za = t.closest('[data-spzadd]'); if(za){
      const fk = za.dataset.spzadd, inp = host.querySelector('[data-spzin="' + CSS.escape(fk) + '"]');
      const add = spSplit(inp && inp.value); if(!add.length) return;
      const L = Array.from(new Set(spZonesOwn(fk).concat(add)));
      try{ await spSaveRow(SP_ZONE_KIND, fk, L.join('،')); sp.zones.set(fk, L); spLists(); spRender(); }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); }
      return;
    }
    const ps = t.closest('[data-sppartsave]'); if(ps){
      const L = spTagsRead(host.querySelector('[data-pjtags="part0"]'));
      try{ await spSaveRow(SP_PART_KIND, '*', L.length ? L.join('،') : null); if(L.length) sp.parts.set('*', L); else sp.parts.delete('*'); spLists(); spRender(); showDialog('ok', 'ثبت شد', 'اجزای پیش‌فرض واحد ثبت شد.'); }
      catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); }
      return;
    }
    const sv = t.closest('[data-spsave]'); if(sv){
      const u = sv.dataset.spsave, r = spRead(u); if(!r || sp.saving) return;
      sp.saving = true; sv.disabled = true; sv.textContent = 'در حال ثبت…';
      try{
        if(spCanS() || spCanE()){
          await spSaveRow(SP_UNIT_KIND, u, Object.keys(r.o).length ? JSON.stringify(r.o) : null);
          if(Object.keys(r.o).length) sp.units.set(u, r.o); else sp.units.delete(u);
        }
        if(spCanE()){
          const def = (sp.parts.get('*') || SP_PART0).join('،');
          const own = r.parts.join('،');
          if(own !== spPartsOf(u).join('،')){ await spSaveRow(SP_PART_KIND, u, own && own !== def ? own : null); if(own && own !== def) sp.parts.set(u, r.parts); else sp.parts.delete(u); }
        }
        /* مالک تازه: در پروندهٔ نیروی انسانی با نوع «مالک» ثبت می‌شود */
        for(const n of spSplit(r.o.own)){
          let c = null; try{ c = ctrContactOf(n); }catch(err){}
          if(!c){ try{ await ctrContactSave(n, {t: 'own', ro: 'مالک واحد'}); }catch(err){} }
        }
        spLists();
        sp.saving = false; spRender();
      }catch(err){ sp.saving = false; spRender(); showDialog('err', 'ثبت نشد', friendlyErr(err)); }
    }
  });
  document.addEventListener('input', e => {
    if(!e.target.matches || !e.target.matches('#spArea [data-spq]')) return;
    sp.q = e.target.value; const pos = e.target.selectionStart; spRender();
    const i = document.querySelector('#spArea [data-spq]'); if(i){ i.focus(); try{ i.setSelectionRange(pos, pos); }catch(err){} }
  });
  /* واحدهای یک مالک، روی کارتش در پروندهٔ نیروی انسانی */
  function spOwnerHtml(n){
    const L = unitsOfOwner(n);
    let c = {}; try{ c = ctrContactOf(n) || {}; }catch(e){}
    const sh = +c.sh || 0, sa = +c.sa || 0;
    if(!L.length && !sh && !sa) return '';
    const R = 15.9155, v = Math.max(0, Math.min(100, sh));
    const stake = (sh || sa) ? '<div class="sh-card">' + (sh ? '<span class="sh-ring"><svg viewBox="0 0 36 36" aria-hidden="true"><circle r="' + R + '" cx="18" cy="18" class="bg"></circle><circle r="' + R + '" cx="18" cy="18" class="fg" stroke-dasharray="' + v + ' ' + (100 - v) + '" stroke-dashoffset="25"></circle></svg><b>' + toFa(sh) + '٪</b></span>' : '')
      + '<span class="sh-tx"><small>سهم در پروژه</small><b>' + (sh ? toFa(sh) + ' درصد' : '') + (sh && sa ? ' · ' : '') + (sa ? esc(shTmn(sa)) : '') + '</b>' + (c.sn ? '<em>' + esc(c.sn) + '</em>' : '') + '</span></div>' : '';
    return '<div class="sp-oc">' + stake + (L.length ? '<div class="sp-sh">واحدهای این مالک</div><div class="sp-us">' + L.map(u => spChip(u).replace('data-spu=', 'data-spgou=')).join('') + '</div>' : '') + '</div>';
  }
  window.spOwnerHtml = spOwnerHtml;
  window.spGoUnit = u => { const f = spFloorOf(u); sp.tab = 'fl'; sp.open = f ? f.key : ''; sp.unit = u; try{ window.homeWrite && window.homeWrite('sp'); }catch(e){} };
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-spgou]'); if(!b) return;
    e.preventDefault(); e.stopPropagation();
    try{ document.querySelectorAll('.modal-bg, .ct-modal').forEach(m => { if(m.contains(b)) m.remove(); }); }catch(err){}
    window.spGoUnit(b.dataset.spgou);
  }, true);
