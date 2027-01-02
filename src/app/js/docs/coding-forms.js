  /* بخش «کد سند» در فرم اسناد غیرطراحی: فقط نمایش، خودکار از فیلدهای همان فرم */
  function dcLiveHtml(kind){ return '<div class="field dc-f dc-live" data-dckind="' + kind + '"><div class="dc-h"><code class="dc-code" dir="ltr">—</code></div><div class="dc-pcs" aria-label="بخش‌های کد"></div></div>'; }
  window.dcLiveHtml = dcLiveHtml;
  function dcLiveSync(box){ try{ const kind = box.dataset.dckind, host = box.closest('.nf-body, .modal, .af, form'); if(!host) return; const V = dcVals(kind, admValues(kind, host)), code = dcBuild(kind, V), na = dcK(kind).na;
    box.querySelector('.dc-code').textContent = code || '—';
    box.querySelector('.dc-pcs').innerHTML = window.dcPieces(kind, V).map(x => '<span class="' + (x.v === na ? 'na' : '') + '"><u>' + esc(x.t) + '</u><b dir="ltr">' + esc(x.v) + '</b></span>').join(''); }catch(e){} }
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
    const opt = (tk, v, L) => '<option value="">—</option>' + (L || dcTab(tk)).filter((x, i, A) => A.findIndex(y => y[0] === x[0]) === i || tk === 'lvl').map(x => '<option value="' + esc(x[0]) + '" data-lb="' + esc(x[1]) + '"' + (x[2] ? ' data-fk="' + esc(x[2]) + '"' : '') + (x[0] === v ? ' selected' : '') + '>' + esc(x[0] + ' · ' + x[1]) + '</option>').join('');
    const all = (c.pat.design || '') + (c.tail || ''), has = k => all.indexOf('{' + k + '}') !== -1;
    const sel = (k, lb, tk, L, req) => has(k) ? '<label class="dc-s" data-tk="' + k + '"><u>' + lb + (req ? ' <i class="ib-req">*</i>' : '') + '<em class="en" dir="ltr">' + (window.DC_EN[k] || '') + '</em></u><select data-dcp="' + k + '"' + (P[k] ? ' data-dcman="1"' : '') + '>' + opt(tk, P[k] || '', L) + '</select></label>' : '';
    /* سند موجود با کد ساخته‌شده: بخش‌های کد جمع می‌مانند تا فرم خلوت باشد؛ «ویرایش بخش‌ها» بازشان می‌کند */
    const col = !own && !!cur && !manual;
    return '<div class="field dc-f' + (own ? ' trc' : '') + (manual ? ' man' : '') + (col ? ' dc-col' : '') + '" data-dckind="design" data-dcv="' + c.ver + '">'
      + '<div class="dc-h"><code class="dc-code" dir="ltr">' + esc(cur || '—') + '</code><span class="dc-tail" dir="ltr"></span>'
      + '<span class="dc-std" title="سیستم کدینگ مدارک طراحی">' + esc(c.nm) + '</span>'
      + (col ? '<button type="button" class="mini" data-dcparts>ویرایش بخش‌ها</button>' : '')
      + '<button type="button" class="mini" data-dcman>' + (manual ? 'ساختن با کدینگ' : 'نوشتن دستی') + '</button></div>'
      /* بخش‌های کد به ترتیب الگوی کدینگ مرکزی؛ بخش‌هایی که از خود فرم می‌آیند (رشته، نوع، وضعیت، ویرایش) نشان داده و خودکار پر می‌شوند */
      + '<div class="dc-g dc-ord" dir="ltr">' + (function(){ const SL = {P: 'پروژه', TYP: 'نوع سند', DSC: 'رشته', SUIT: 'وضعیت', REV: 'ویرایش'}, SRC = {TYP: 'از «نوع سند»', DSC: 'از «رشته»', SUIT: 'از «وضعیت»', REV: 'از «ویرایش»'};
          const one = k => { if(k === 'ORG') return sel('ORG', 'پدیدآورنده', 'org', dcTab('org').length ? null : [[dcSan(c.org) || '', c.org ? 'سازمان پروژه' : 'در «کدینگ مدارک» تعریف کنید']].filter(x => x[0]));
            if(k === 'BLD') return dcHasBld() ? sel('BLD', 'ساختمان', 'bld') : '';
            if(k === 'STG') return sel('STG', 'مرحله', 'stg'); if(k === 'Z') return sel('Z', 'بلوک / زون', 'zn'); if(k === 'LVL') return sel('LVL', 'طبقه / تراز', 'lvl', dcLvlList());
            if(own && (k === 'TYP' || k === 'DSC' || k === 'SUIT')) return k === 'TYP' ? sel('TYP', 'نوع سند / نقشه', 'typ', null, 1) : k === 'DSC' ? sel('DSC', 'رشته', 'dsc', dcTab('dsc').filter(x => !dcNd(x[0])), 1) : sel('SUIT', 'وضعیت', 'suit');
            if(own && k === 'REV') return '<label class="dc-s" data-tk="REV"><u>ویرایش<em class="en" dir="ltr">Revision</em></u><input type="text" class="a-dRev" dir="ltr" inputmode="numeric" value="' + esc(O.rev != null ? String(O.rev) : '0') + '"></label>';
            /* «نوع نقشه در رشته» = سری شماره از جدول شماره‌گذاری همان رشته (مثلاً STR 0100 = طراحی شمع)؛ شماره = اولین شمارهٔ آزاد همان سری */
            /* با «شمارهٔ برگ» در الگو (ISATIS): شمارهٔ شیت = نوع نقشه از جدول همان رشته؛ شمارهٔ برگ پشت سر هم */
            if(k === 'SH' && has('L')) return '<label class="dc-s dc-shsel" data-tk="SH"><u>نوع نقشه / شمارهٔ شیت<em class="en" dir="ltr">Sheet No.</em></u><select data-dcp="SH"' + (P.SH ? ' data-dcman="1" data-cur="' + esc(P.SH) + '"' : '') + '><option value="">—</option>' + (P.SH ? '<option value="' + esc(P.SH) + '" selected>' + esc(P.SH) + '</option>' : '') + '</select></label>';
            if(k === 'L') return '<label class="dc-s" data-tk="L"><u>شمارهٔ برگ<em class="en" dir="ltr">Sheet</em></u><span class="dc-sh"><input type="text" data-dcp="L" dir="ltr" inputmode="numeric" value="' + esc(P.L || '') + '" placeholder="خودکار" autocomplete="off"><button type="button" class="trc-nx" data-dcnextl title="برگ بعدی همین نقشه (Next sheet)" aria-label="برگ بعدی">' + icon('arrow-clockwise') + '</button></span></label>';
            if(k === 'SH') return '<label class="dc-s dc-ser" hidden><u>نوع نقشه در رشته<em class="en" dir="ltr">Sheet series</em></u><select data-dcser></select></label>'
              + '<label class="dc-s" data-tk="SH"><u>شماره<em class="en" dir="ltr">Number</em></u><span class="dc-sh"><input type="text" data-dcp="SH" dir="ltr" inputmode="numeric" value="' + esc(P.SH || '') + '" list="' + dlId + '" placeholder="خودکار" autocomplete="off"><button type="button" class="trc-nx" data-dcnext title="اولین شمارهٔ آزاد همین دسته (Next available number)" aria-label="شمارهٔ بعدی">' + icon('arrow-clockwise') + '</button></span></label>';
            if(k === 'P') return '<span class="dc-s dc-ac"><u>' + SL.P + '<em class="en" dir="ltr">Project</em></u><b>' + esc(dcSan(c.prj) || c.na) + '</b></span>';
            const cx = (c.cx || []).find(x => x.k === k); if(cx) return sel(k, esc(cx.t), k.toLowerCase());
            if(SL[k]) return '<span class="dc-s dc-ac" data-dcac="' + k + '"><u>' + SL[k] + '<em class="en" dir="ltr">' + (window.DC_EN[k] || '') + '</em></u><b>' + esc(c.na) + '</b><small>' + SRC[k] + '</small></span>';
            return ''; };
          const full = String(c.pat.design || '') + (c.tail ? c.sep + c.tail : '');
          return full.split(c.sep).filter(Boolean).filter(seg => seg !== '{BLD}' || dcHasBld()).map(seg => { const ks = Array.from(seg.matchAll(/\{([A-Z]+)\}/g)).map(m => m[1]); return ks.length ? ks.map(one).join('') : '<span class="dc-s dc-ac lit"><b>' + esc(seg) + '</b></span>'; }).join('<i class="dc-sep">' + esc(c.sep) + '</i>'); })()
      + (own ? '' : '<input type="hidden" data-dcp="DSC"><input type="hidden" data-dcp="TYP"><input type="hidden" data-dcp="SUIT">')
      + '</div><div class="dc-pcs" aria-label="بخش‌های کد"></div><datalist id="' + dlId + '"></datalist>'
      + '<input type="text" class="a-dNo dc-man" dir="ltr" value="' + esc(cur) + '" placeholder="شمارهٔ سند">'
      + '</div>';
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
      if(sh.tagName === 'SELECT' && sh.dataset.k !== (V.DSC || '')){ sh.dataset.k = V.DSC || ''; const cv = sh.value || sh.dataset.cur || ''; sh.innerHTML = '<option value="">—</option>' + I.map(x => '<option value="' + esc(x[0]) + '">' + esc(x[0] + ' · ' + x[1]) + '</option>').join('') + (cv && !I.some(x => x[0] === cv) ? '<option value="' + esc(cv) + '">' + esc(cv) + '</option>' : ''); sh.value = cv; V.SH = cv; }
      const se = box.querySelector('[data-dcser]'); if(se && se.dataset.k !== (V.DSC || '')){ se.dataset.k = V.DSC || ''; const cv = se.value; se.innerHTML = '<option value="">—</option>' + I.map(x => '<option value="' + esc(x[0]) + '">' + esc(x[0] + ' · ' + x[1]) + '</option>').join(''); se.value = I.some(x => x[0] === cv) ? cv : ''; const w = se.closest('.dc-ser'); if(w) w.hidden = !I.length; } }
    const li = box.querySelector('[data-dcp="L"]'); if(li && !li.value){ const nl = dcNextL(V); li.placeholder = 'بعدی: ' + nl; V.__L = nl; }
    const VV = Object.assign({}, V, {SH: V.SH || (sh && sh.tagName === 'SELECT' ? '' : dcNextSheet(V)), L: V.L || V.__L || ''}), code = dcBuild('design', VV);
    box.querySelector('.dc-code').textContent = code || '—';
    const tl = box.querySelector('.dc-tail'); if(tl){ const t = c.tail ? dcBuild('design', VV, c.tail) : ''; tl.textContent = t || ''; tl.hidden = !t; }
    const inp = box.querySelector('.a-dNo'); if(inp) inp.value = code;
    try{ const pc = box.querySelector('.dc-pcs'); if(pc) pc.innerHTML = window.dcPieces('design', VV).map(x => '<span class="' + (x.v === c.na ? 'na' : '') + (x.tail ? ' tl' : '') + '"><u>' + esc(x.t) + '</u><b dir="ltr">' + esc(x.v) + '</b></span>').join(''); }catch(e){}
    box.__parts = V;
    box.querySelectorAll('[data-dcac]').forEach(ch => { const k = ch.dataset.dcac, v = k === 'REV' ? dcTokVal('REV', VV) : dcTokVal(k, VV); const b = ch.querySelector('b'); if(b) b.textContent = v || c.na; ch.classList.toggle('na', !v); });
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
  document.addEventListener('change', e => { const t = e.target; if(!t.closest) return; const b = t.closest('.dc-f:not(button)'); if(b && t.matches('[data-dcp]')){ if(t.tagName === 'SELECT') t.dataset.dcman = t.value ? '1' : ''; dcSync(b); return; }
    const host = t.closest('.nf-body, .modal, .af, form'); const box = host && host.querySelector('.dc-f:not(button)'); if(box) dcSync(box); }, true);
  document.addEventListener('input', e => { const t = e.target; if(!t.closest) return; if(t.tagName === 'SELECT' && t.matches('.dc-f:not(button) [data-dcp]')) t.dataset.dcman = t.value ? '1' : ''; const host = t.closest('.nf-body, .modal, .af, form'); const box = host && host.querySelector('.dc-f:not(button)'); if(box && (box.classList.contains('dc-live') || t.matches('[data-dcp], .a-dRev, .a-dType, .a-dParty, .a-dStatus'))) dcSync(box); }, true);
  document.addEventListener('click', e => { const t = e.target; if(!t.closest) return;
    const af = t.closest('.af-c, [data-afv], .sl-chip, [data-slk], .af-chips button'); if(af){ setTimeout(() => { const host = af.closest('.nf-body, .modal, .af, form'); const box = host && host.querySelector('.dc-f:not(button)'); if(box) dcSync(box); }, 30); }
    const ob = t.closest('[data-dcparts]'); if(ob){ const b = ob.closest('.dc-f:not(button)'); if(b) b.classList.remove('dc-col'); ob.remove(); return; }
    const mb = t.closest('[data-dcman]'); if(mb && mb.tagName === 'BUTTON'){ const b0 = mb.closest('.dc-f:not(button)'); if(b0){ b0.classList.remove('dc-col'); const o0 = b0.querySelector('[data-dcparts]'); if(o0) o0.remove(); } const b = mb.closest('.dc-f:not(button)'); b.classList.toggle('man'); mb.textContent = b.classList.contains('man') ? 'ساختن با کدینگ' : 'نوشتن دستی'; if(!b.classList.contains('man')) dcSync(b); return; }
    const nx = t.closest('[data-dcnext]'); if(nx){ const b = nx.closest('.dc-f:not(button)'); const i = b.querySelector('[data-dcp="SH"]'); i.value = ''; dcSync(b); i.value = dcNextSheet(b.__parts || {}); dcSync(b); } });
  onAdded('.dc-f:not(button)', b => { if(!b.__dcInit){ b.__dcInit = 1; setTimeout(() => dcSync(b), 60); } }, {now: true});
  /* بعد از ذخیرهٔ سند طراحی: بخش‌های دستیِ کد برای ویرایش بعدی */
  window.dcRemember = async function(host){ try{ const b = host && host.querySelector('.dc-f'); if(!b || b.classList.contains('man') || !b.__parts) return; const code = (b.querySelector('.a-dNo') || {}).value; if(!code) return; const P = {}; b.querySelectorAll('select[data-dcp][data-dcman="1"], input[data-dcp="SH"], input[data-dcp="L"]').forEach(e => { if(e.value) P[e.dataset.dcp] = e.value; }); await fxPut(DC_REC_K, code, {p: P, at: Date.now()}); }catch(e){} };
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
