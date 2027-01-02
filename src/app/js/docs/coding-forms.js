  /* بخش «کد سند» در فرم اسناد غیرطراحی: فقط نمایش، خودکار از فیلدهای همان فرم */
  function dcLiveHtml(kind){ return '<div class="field dc-f dc-live" data-dckind="' + kind + '"><code class="dc-code" dir="ltr" hidden>—</code><div class="dc-pcs" dir="ltr" aria-label="بخش‌های کد"></div></div>'; }
  /* کد مدرک، تکه‌تکه با نام هر بخش زیرش؛ در فرم سند طراحی هر تکه دکمه است و خانهٔ همان بخش را باز می‌کند */
  const dcStrip = (kind, V, go) => { const na = dcK(kind).na; let g = null; return window.dcPieces(kind, V).map((x, i) => { const sep = !i || x.tail !== g ? (i ? '<i class="ct"></i>' : '') : '<i>-</i>', no = x.k && x.v === na; g = x.tail; const t = go && x.k && x.k !== 'P' ? 'button' : 'span';
    return sep + '<' + t + (t === 'button' ? ' type="button" data-dcpt="' + x.k + '"' : '') + ' class="p' + (no ? ' na' : '') + (x.tail ? ' tl' : '') + '"><b>' + esc(x.v) + '</b><u>' + esc(x.t) + '</u></' + t + '>'; }).join(''); };
  window.dcLiveHtml = dcLiveHtml;
  function dcLiveSync(box){ try{ const kind = box.dataset.dckind, host = box.closest('.nf-body, .modal, .af, form'); if(!host) return; const V = dcVals(kind, admValues(kind, host)), code = dcBuild(kind, V);
    box.querySelector('.dc-code').textContent = code || '—';
    box.querySelector('.dc-pcs').innerHTML = dcStrip(kind, V); }catch(e){} }
  function dcOfRow(kind, r){ try{ if(kind === 'design'){ const no = String(pick(r, AD.dNo) || '').trim(); return dcSan(no) ? no : ''; } const V = dcVals(kind, r); return Object.keys(V).length ? dcBuild(kind, V) : ''; }catch(e){ return ''; } }
  window.dcOfRow = dcOfRow;
  /* ---- سازندهٔ کد در فرم سند طراحی ---- */
  function dcRecOf(code){ try{ const L = fxC.get(DC_REC_K) || []; const x = L.find(y => y.id === code); return x ? x.o : null; }catch(e){ return null; } }
  let dcDlN = 0;
  /* کد موجود را به بخش‌هایش برمی‌گرداند: با الگوی فعلی، الگوی سیستم اصلی، همان با شمارهٔ برگ یا بی آن، یا الگوهای قبلی پروژه */
  const dcTks = () => { const c = dcCfg(), t = {}; Object.entries({TYP: 'typ', DSC: 'dsc', SUIT: 'suit', ORG: 'org', Z: 'zn', LVL: 'lvl', STG: 'stg', BLD: 'bld'}).concat(c.cx.map(x => [x.k, x.k.toLowerCase()])).forEach(([k, v]) => { t[k] = (v === 'lvl' ? dcLvlList() : dcTab(v)).map(x => x[0]); }); t.DSC = t.DSC.concat(c.multiDsc); t.LVL = t.LVL.concat(c.multi); return t; };
  function dcParseCode(code, tks){ try{ const c = dcCfg(), D = c.K.design, skip = dcHasBld() ? [] : ['BLD'], tab = tks || dcTks(), m = (c.S[c.preset].pat || {}).design || ''; let R = null, f = -99;
      for(const [pat, sep, na] of [[D.pat], [m], [D.pat.replace(D.sep + '{L}', '')], [D.pat.replace(D.sep + '{REV}', D.sep + '{L}' + D.sep + '{REV}')]].concat(c.old || [])){ const P = pat && patRead(code, pat, sep || D.sep, {na: na || D.na, skip, tab}), q = P ? patFit(P, tab) : -99; if(q > f){ R = P; f = q; } } return R; }catch(e){} return null; }
  window.dcParseCode = dcParseCode;
  /* تأیید نهایی نقشه‌ها با کارفرماست؟ (مدیریت سامانه ← کدینگ ← تأییدکنندهٔ نقشه‌ها) */
  window.dcRevLbl = (rev, suit) => { try{ return dcRev(rev, suit) || String(rev == null ? '0' : rev); }catch(e){ return String(rev || '0'); } };
  /* یک مؤلفهٔ کدینگ برای همه‌جا: فرم اسناد طراحی (بخش‌های رشته/نوع/وضعیت از فیلدهای فرم) و ترنسمیتال (own: همهٔ بخش‌ها همین‌جا انتخاب می‌شوند) */
  function dcDesignFieldHtml(r, O){
    O = O || {}; const own = !!O.own, dlId = 'dcShDL' + (++dcDlN);
    const c = dcCfg(), cur = String(pick(r, AD.dNo) || '').trim(), rec0 = cur ? dcRecOf(cur) : null, prs = !rec0 && cur ? dcParseCode(cur) : null, rec = rec0 || (prs ? {p: prs} : null), manual = (!!cur && !rec) || !c.pat.design;
    /* رشته و نوعی که از قبل معلوم است (مدرک فضای تیم) دوباره پرسیده نمی‌شود */
    const P = Object.assign({}, (rec && rec.p) || {}); if(O.disc && !P.DSC) P.DSC = dcCodeOf('dsc', O.disc) || ''; if(O.dtype && !P.TYP) P.TYP = dcCodeOf('typ', O.dtype) || '';
    const opt = (tk, v, L) => '<option value="">انتخاب کنید</option>' + (L || dcTab(tk)).filter((x, i, A) => A.findIndex(y => y[0] === x[0]) === i || tk === 'lvl').map(x => '<option value="' + esc(x[0]) + '" data-cd="' + esc(x[0]) + '" data-lb="' + esc(x[1]) + '"' + (x[2] ? ' data-fk="' + esc(x[2]) + '"' : '') + (x[0] === v ? ' selected' : '') + '>' + esc(x[1]) + '</option>').join('');
    const all = (c.pat.design || '') + (c.tail || ''), has = k => all.indexOf('{' + k + '}') !== -1;
    /* سند موجود با کد ساخته‌شده: خانه‌ها جمع می‌مانند؛ «ویرایش بخش‌ها» بازشان می‌کند */
    const col = !own && !!cur && !manual;
    const F = (k, lb, h, cls) => '<label class="dc-s' + (cls || '') + '" data-tk="' + k + '"><u>' + lb + '</u>' + h + '</label>', rq = ' <i class="ib-req">*</i>';
    const sel = (k, lb, tk, L, req) => has(k) ? F(k, lb + (req ? rq : ''), '<select data-dcp="' + k + '"' + (P[k] ? ' data-dcman="1"' : '') + '>' + opt(tk, P[k] || '', L) + '</select>') : '';
    const num = (k, lb, at, tt) => F(k, lb, '<span class="dc-sh"><input type="text" data-dcp="' + k + '" dir="ltr" inputmode="numeric" value="' + esc(P[k] || '') + '" placeholder="خودکار" autocomplete="off"' + (k === 'SH' ? ' list="' + dlId + '"' : '') + '><button type="button" class="trc-nx" ' + at + ' title="' + tt + '" aria-label="' + tt + '">' + icon('arrow-clockwise') + '</button></span>');
    /* خانهٔ هر بخش کد؛ پروژه و متن ثابت خانه ندارند و فقط در خود کد دیده می‌شوند */
    const one = {
      DSC: () => own ? sel('DSC', 'رشته', 'dsc', dcTab('dsc').filter(x => !dcNd(x[0])), 1) : '', TYP: () => own ? sel('TYP', 'نوع مدرک', 'typ', null, 1) : '',
      LVL: () => sel('LVL', 'طبقه (تراز)', 'lvl', dcLvlList()), Z: () => sel('Z', 'زون (بلوک)', 'zn'), BLD: () => dcHasBld() ? sel('BLD', 'ساختمان', 'bld') : '', STG: () => sel('STG', 'مرحله', 'stg'),
      /* سازمانی در کدینگ تعریف نشده: کد کوتاه همین‌جا نوشته می‌شود */
      ORG: () => !has('ORG') ? '' : dcTab('org').length ? sel('ORG', 'پدیدآورنده', 'org') : F('ORG', 'پدیدآورنده', '<input type="text" data-dcp="ORG" dir="ltr" maxlength="6" value="' + esc(P.ORG || dcSan(c.org) || '') + '"' + (P.ORG ? ' data-dcman="1"' : '') + ' placeholder="TNO" autocomplete="off">'),
      /* «نوع نقشه در رشته» = سری شماره از جدول شماره‌گذاری همان رشته؛ با «شمارهٔ برگ» در الگو، شمارهٔ شیت = نوع نقشه و برگ‌ها پشت سر هم */
      SH: () => !has('SH') ? '' : has('L') ? F('SH', 'نوع نقشه', '<select data-dcp="SH"' + (P.SH ? ' data-dcman="1" data-cur="' + esc(P.SH) + '"' : '') + '><option value="">انتخاب کنید</option>' + (P.SH ? '<option value="' + esc(P.SH) + '" selected>' + esc(P.SH) + '</option>' : '') + '</select>', ' dc-shsel')
        : '<label class="dc-s dc-ser" hidden><u>نوع نقشه</u><select data-dcser></select></label>' + num('SH', 'شماره', 'data-dcnext', 'اولین شمارهٔ آزاد'),
      L: () => has('L') ? num('L', 'شمارهٔ برگ', 'data-dcnextl', 'برگ بعدی') : '',
      REV: () => own ? F('REV', 'ویرایش', '<input type="text" class="a-dRev" dir="ltr" inputmode="numeric" value="' + esc(O.rev != null ? String(O.rev) : '0') + '">') : '',
      SUIT: () => own ? sel('SUIT', 'وضعیت', 'suit', dcTab('suit').filter(x => !/^(رد شده|نیاز به اصلاح)$/.test(x[1]))) : ''};
    const cxF = (c.cx || []).map(x => sel(x.k, esc(x.t), x.k.toLowerCase())).join(''), G = k => one[k]();
    return '<div class="field dc-f' + (own ? ' trc' : '') + (manual ? ' man' : '') + (col ? ' dc-col' : '') + '" data-dckind="design" data-dcv="' + c.ver + '">'
      + '<div class="dc-h">' + (own ? '<b>کد مدرک</b>' : '') + '<small>' + esc(c.nm) + '</small>' + (col ? '<button type="button" class="dc-lk" data-dcparts>ویرایش بخش‌ها</button>' : '')
      + '<button type="button" class="dc-lk" data-dcman>' + (manual ? 'ساختن خودکار' : 'نوشتن دستی') + '</button></div>'
      + '<code class="dc-code" dir="ltr" hidden>' + esc(cur || '—') + '</code><div class="dc-pcs" dir="ltr" aria-label="بخش‌های کد"></div>'
      + '<div class="dc-g">' + ['DSC', 'TYP', 'LVL', 'Z', 'BLD', 'ORG', 'STG'].map(G).join('') + cxF + ['SH', 'L', 'REV', 'SUIT'].map(G).join('') + '</div>'
      + (own ? '' : '<input type="hidden" data-dcp="DSC"><input type="hidden" data-dcp="TYP"><input type="hidden" data-dcp="SUIT">')
      + '<datalist id="' + dlId + '"></datalist><input type="text" class="a-dNo dc-man" dir="ltr" value="' + esc(cur) + '" placeholder="شمارهٔ سند" aria-label="شمارهٔ سند"></div>';
  }
  window.dcDesignFieldHtml = dcDesignFieldHtml;
  /* فرم «ثبت سند طراحی تازه» هنگام بار شدن صفحه ساخته می‌شود، پیش از رسیدن تنظیم کدینگ (ISO پیش‌فرض می‌ماند).
     هر بخش کدِ هنوز خالی که با نسخهٔ قدیمی کدینگ ساخته شده، با کدینگ فعلی از نو ساخته می‌شود (بعد از خواندن/ذخیرهٔ کدینگ و هنگام باز شدن فرم) */
  function dcRefreshForms(){ try{ const v = dcCfg().ver; document.querySelectorAll('.dc-f[data-dckind="design"]').forEach(b => { if(String(b.dataset.dcv) === String(v)) return;
      const no = b.querySelector('.a-dNo'), filled = no && no.value.trim(); if(filled && (b.classList.contains('man') || !b.closest('.nf'))) return; /* کد دستی یا سند موجود دست نمی‌خورد؛ کد خودکار فرم تازه از نو ساخته می‌شود */
      const own = b.classList.contains('trc'), t = document.createElement('div'); t.innerHTML = own ? dcDesignFieldHtml({}, {own: 1}) : dcDesignFieldHtml({}); const nb = t.firstElementChild; if(!nb) return;
      b.replaceWith(nb); try{ dcSync(nb); }catch(e){} }); }catch(e){} }
  window.dcRefreshForms = dcRefreshForms;
  document.addEventListener('click', e => { if(e.target.closest && e.target.closest('#admNewBtn, .nf-toggle, [data-trnew], [data-quick-new]')) setTimeout(dcRefreshForms, 60); }, true);
  /* مقدارهای خودکار از خود فرم (نوع، رشته، طبقه، وضعیت، ویرایش، طراح) وقتی کاربر دستی انتخاب نکرده */
  function dcSync(box){
    if(box && box.classList.contains('dc-live')){ dcLiveSync(box); return; }
    /* تراشه‌های فیلتر مرکز داده هم کلاس dc-f دارند؛ فقط جعبهٔ کد (با .dc-code) */
    if(!box || box.classList.contains('man') || !box.querySelector || !box.querySelector('.dc-code')) return;
    const c = dcCfg(), host = box.closest('.nf-body, .modal, .af, form') || document;
    const q = s => host.querySelector(s), setAuto = (k, v) => { const e = box.querySelector('[data-dcp="' + k + '"]'); if(e && !e.dataset.dcman && v != null && e.value !== v){ if(e.tagName === 'SELECT' && v && !Array.from(e.options).some(o => o.value === v)) return; e.value = v; } };
    if(q('.a-dType')) setAuto('TYP', dcCodeOf('typ', q('.a-dType').value));
    { const sg = dcStgOfProject(); if(sg) setAuto('STG', sg); }
    if(q('.a-dDisc')) setAuto('DSC', dcDscOf(q('.a-dDisc').value));
    if(q('.a-dFloor')) setAuto('LVL', dcLvlOfFloor(q('.a-dFloor').value));
    setAuto('SUIT', dcCodeOf('suit', (q('.a-dStatus') || {}).value));
    { const z = dcZnOf((q('.a-dFloor') || {}).value); if(z) setAuto('Z', z); } setAuto('ORG', dcOrgOf((q('.a-dParty') || {}).value));
    const V = {}; box.querySelectorAll('[data-dcp]').forEach(e => { V[e.dataset.dcp] = e.value; });
    V.REV = (q('.a-dRev') || {}).value;
    const sh = box.querySelector('[data-dcp="SH"]'); if(sh && !sh.value){ const nx = dcNextSheet(V); if(nx) sh.placeholder = 'بعدی: ' + nx; }
    if(sh){ const dl = box.querySelector('datalist'), I = dcShIdx(V.DSC); if(dl && dl.dataset.k !== V.DSC){ dl.dataset.k = V.DSC || ''; dl.innerHTML = I.map(x => '<option value="' + x[0] + '">' + esc(x[1]) + '</option>').join(''); }
      if(sh.tagName === 'SELECT' && sh.dataset.k !== (V.DSC || '')){ sh.dataset.k = V.DSC || ''; const cv = sh.value || sh.dataset.cur || ''; sh.innerHTML = '<option value="">انتخاب کنید</option>' + I.map(x => '<option value="' + esc(x[0]) + '" data-cd="' + esc(x[0]) + '">' + esc(x[1]) + '</option>').join('') + (cv && !I.some(x => x[0] === cv) ? '<option value="' + esc(cv) + '">' + esc(cv) + '</option>' : ''); sh.value = cv; V.SH = cv; }
      const se = box.querySelector('[data-dcser]'); if(se && se.dataset.k !== (V.DSC || '')){ se.dataset.k = V.DSC || ''; const cv = se.value; se.innerHTML = '<option value="">همه</option>' + I.map(x => '<option value="' + esc(x[0]) + '" data-cd="' + esc(x[0]) + '">' + esc(x[1]) + '</option>').join(''); se.value = I.some(x => x[0] === cv) ? cv : ''; const w = se.closest('.dc-ser'); if(w) w.hidden = !I.length; } }
    const li = box.querySelector('[data-dcp="L"]'); if(li && !li.value){ const nl = dcNextL(V); li.placeholder = 'بعدی: ' + nl; V.__L = nl; }
    const VV = Object.assign({}, V, {SH: V.SH || (sh && sh.tagName === 'SELECT' ? '' : dcNextSheet(V)), L: V.L || V.__L || ''}), code = dcBuild('design', VV);
    box.querySelector('.dc-code').textContent = code || '—';
    const inp = box.querySelector('.a-dNo'); if(inp) inp.value = code;
    try{ const pc = box.querySelector('.dc-pcs'), h = dcStrip('design', VV, 1); if(pc.__h !== h){ pc.__h = h; pc.innerHTML = h; } }catch(e){}
    box.__parts = V;
  }
  /* شمارهٔ بعدی: بزرگ‌ترین شمارهٔ کدهای هم‌پیشوند + ۱؛ الگوی بی‌شماره = ''. سری نوع نقشه فقط وقتی کاربر انتخاب کند */
  const dcNos = () => { try{ return (adminAll || []).filter(x => x && x.kind === 'design').map(x => String(pick(x.row, AD.dNo) || '')); }catch(e){ return []; } };
  function dcNextSheet(V){ const pre = dcPre('design', V, 'SH'); return pre == null ? '' : String(Math.max(codeMax(dcNos(), pre), 0) + 1).padStart(dcCfg().shW, '0'); }
  window.dcNextSh = dcNextSheet;
  /* اولین شمارهٔ آزاد یک سری (از شمارهٔ سری تا پیش از سری بعدی همان رشته) */
  function dcNextSer(V, ser){ const pre = dcPre('design', V, 'SH'), s0 = parseInt(ser, 10); if(isNaN(s0) || pre == null) return dcNextSheet(V);
    const e = dcShIdx(V.DSC).map(x => parseInt(x[0], 10)).filter(n => n > s0).sort((a, b) => a - b)[0] || Infinity, mx = codeMax(dcNos(), pre, n => n >= s0 && n < e); return String(mx >= 0 ? mx + 1 : s0).padStart(dcCfg().shW, '0'); }
  window.dcNextSer = dcNextSer;
  /* برگ بعدی همان شیت */
  function dcNextL(V){ const pre = dcPre('design', V, 'L'); return pre == null ? '' : String(Math.max(codeMax(dcNos(), pre), 0) + 1).padStart(2, '0'); }
  window.dcNextL = dcNextL;
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-dcnextl]'); if(!b) return; const box = b.closest('.dc-f'), li = box && box.querySelector('[data-dcp="L"]'); if(!li) return; li.value = ''; li.dispatchEvent(new Event('input', {bubbles: true})); setTimeout(() => { li.value = dcNextL(box.__parts || {}); li.dataset.auto = '1'; li.dispatchEvent(new Event('input', {bubbles: true})); }, 30); });
  document.addEventListener('change', e => { const se = e.target.closest && e.target.closest('[data-dcser]'); if(!se) return; const b = se.closest('.dc-f'), sh = b && b.querySelector('[data-dcp="SH"]'); if(!sh) return;
    if(se.value){ sh.dataset.ser = se.value; sh.dataset.auto = '1'; sh.value = dcNextSer(b.__parts || {}, se.value); } else { delete sh.dataset.ser; sh.value = ''; }
    sh.dispatchEvent(new Event('input', {bubbles: true})); }, true);
  window.dcApi = {cfg: dcCfg, tab: dcTab, lvl: dcLvlList, san: dcSan, codeOf: dcCodeOf, nonDesign: {has: c => dcNd(c)}};
  document.addEventListener('change', e => { const t = e.target; if(!t.closest) return; const b = t.closest('.dc-f:not(button)'); if(b && t.matches('[data-dcp]')){ if(t.tagName === 'SELECT' || t.dataset.dcp === 'ORG') t.dataset.dcman = t.value ? '1' : ''; dcSync(b); return; }
    const host = t.closest('.nf-body, .modal, .af, form'); const box = host && host.querySelector('.dc-f:not(button)'); if(box) dcSync(box); }, true);
  document.addEventListener('input', e => { const t = e.target; if(!t.closest) return; if((t.tagName === 'SELECT' || t.dataset.dcp === 'ORG') && t.matches('.dc-f:not(button) [data-dcp]')) t.dataset.dcman = t.value ? '1' : ''; const host = t.closest('.nf-body, .modal, .af, form'); const box = host && host.querySelector('.dc-f:not(button)'); if(box && (box.classList.contains('dc-live') || t.matches('[data-dcp], .a-dRev, .a-dType, .a-dParty, .a-dStatus'))) dcSync(box); }, true);
  document.addEventListener('click', e => { const t = e.target; if(!t.closest) return;
    const af = t.closest('.af-c, [data-afv], .sl-chip, [data-slk], .af-chips button'); if(af){ setTimeout(() => { const host = af.closest('.nf-body, .modal, .af, form'); const box = host && host.querySelector('.dc-f:not(button)'); if(box) dcSync(box); }, 30); }
    const ob = t.closest('[data-dcparts]'); if(ob){ const b = ob.closest('.dc-f:not(button)'); if(b) b.classList.remove('dc-col'); ob.remove(); return; }
    const mb = t.closest('[data-dcman]'); if(mb && mb.tagName === 'BUTTON'){ const b0 = mb.closest('.dc-f:not(button)'); if(b0){ b0.classList.remove('dc-col'); const o0 = b0.querySelector('[data-dcparts]'); if(o0) o0.remove(); } const b = mb.closest('.dc-f:not(button)'); b.classList.toggle('man'); mb.textContent = b.classList.contains('man') ? 'ساختن خودکار' : 'نوشتن دستی'; if(!b.classList.contains('man')) dcSync(b); return; }
    const g = t.closest('[data-dcpt]'); if(g){ const b = g.closest('.dc-f'), k = g.dataset.dcpt, h = b.closest('.nf-body, .modal, .af, form'), op = b.querySelector('[data-dcparts]'); if(op) op.click();
      const A = [b.querySelector('.dc-ser:not([hidden]) select'), b.querySelector('select[data-dcp="' + k + '"], input[data-dcp="' + k + '"]:not([type="hidden"])'), h && h.querySelector({TYP: '.a-dType', DSC: '.a-dDisc', SUIT: '.a-dStatus', REV: '.a-dRev'}[k] || '#z0')].slice(k === 'SH' ? 0 : 1);
      /* خانه‌ای که در مرحلهٔ دیگر فرم است: اول همان مرحله باز می‌شود */
      const e0 = A.find(Boolean); if(!e0) return; const bx = e0.closest('.field') || e0, F = bx.closest('.frm'), i = F && !bx.offsetParent ? frmPs(F).findIndex(q => q.contains(e0)) : -1; if(i >= 0){ frmBack(F); frmGo(F, i); }
      setTimeout(() => { const el = e0.__nsBtn || e0; if(!el.offsetParent){ bx.scrollIntoView({block: 'center'}); return; } el.scrollIntoView({block: 'nearest'}); el.focus({preventScroll: true}); if(el.matches('.ns-btn')) el.click(); }, i >= 0 ? 260 : 0); return; }
    const nx = t.closest('[data-dcnext]'); if(nx){ const b = nx.closest('.dc-f:not(button)'); const i = b.querySelector('[data-dcp="SH"]'); i.value = ''; dcSync(b); i.value = dcNextSheet(b.__parts || {}); dcSync(b); } });
  onAdded('.dc-f:not(button)', b => { if(!b.__dcInit){ b.__dcInit = 1; setTimeout(() => dcSync(b), 60); } }, {now: true});
  /* بعد از ذخیرهٔ سند طراحی: بخش‌های دستیِ کد برای ویرایش بعدی */
  window.dcRemember = async function(host){ try{ const b = host && host.querySelector('.dc-f'); if(!b || b.classList.contains('man') || !b.__parts) return; const code = (b.querySelector('.a-dNo') || {}).value; if(!code) return; const P = {}; b.querySelectorAll('select[data-dcp][data-dcman="1"], input[data-dcp="SH"], input[data-dcp="L"], input[data-dcp="ORG"][data-dcman="1"]').forEach(e => { if(e.value) P[e.dataset.dcp] = e.value; }); await fxPut(DC_REC_K, code, {p: P, at: Date.now()}); }catch(e){} };
  setTimeout(() => { try{ fxList(DC_REC_K); }catch(e){} }, 4000);
  /* نام پایهٔ فایل پیوست در فرم هر سند (ISO: شناسه-وضعیت-ویرایش) */
  window.dcFileBase = function(field){
    /* فقط وقتی تنظیم ذخیره‌شدهٔ پروژه صریحاً روشن است؛ نبودِ تنظیم یا خطای خواندن یعنی نام اصلی بماند */
    try{ const c = dcCfg(); if(!c.on || !c.saved) return '';
      const kind = field.dataset.kind || '', host = field.closest('.nf-body, .modal, .af, form'); if(!host) return '';
      if(kind === 'design'){ const v = (host.querySelector('.a-dNo') || {}).value || ''; if(!dcSan(v)) return ''; const b = host.querySelector('.dc-f'); return b && !b.classList.contains('man') && b.__parts ? dcFull('design', Object.assign({}, b.__parts, {SH: b.__parts.SH || dcNextSheet(b.__parts)}), String(v).trim()) : String(v).trim(); }
      if(['contract', 'statement', 'letter', 'minute'].indexOf(kind) === -1) return '';
      return dcOfRow(kind, admValues(kind, host));
    }catch(e){ return ''; }
  };
