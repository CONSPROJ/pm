  /* بخش «کد سند» در فرم اسناد غیرطراحی: فقط نمایش، خودکار از فیلدهای همان فرم */
  function dcLiveHtml(kind){ return '<div class="field dc-f dc-live" data-dckind="' + kind + '"><div class="dc-h"><code class="dc-code" dir="ltr">—</code></div><div class="dc-pcs" aria-label="بخش‌های کد"></div>'
    + '<small class="dc-hint">کد خودکار از ' + ({statement: 'شمارهٔ قرارداد، نوع، شماره و ویرایش صورت وضعیت', contract: 'شمارهٔ قرارداد و الحاقیه', letter: 'شمارهٔ نامه', minute: 'شمارهٔ جلسه و تاریخ'}[kind] || 'فیلدهای سند') + ' ساخته می‌شود؛ نام فایل‌های پیوست هم همین کد می‌شود.</small></div>'; }
  window.dcLiveHtml = dcLiveHtml;
  function dcLiveSync(box){ try{ const kind = box.dataset.dckind, host = box.closest('.nf-body, .modal, .af, form'); if(!host) return; const V = dcVals(kind, admValues(kind, host)), code = dcBuild(kind, V), na = dcCfg().na;
    box.querySelector('.dc-code').textContent = code || '—';
    box.querySelector('.dc-pcs').innerHTML = window.dcPieces(kind, V).map(x => '<span class="' + (x.v === na ? 'na' : '') + '"><u>' + esc(x.t) + '</u><b dir="ltr">' + esc(x.v) + '</b></span>').join(''); }catch(e){} }
  function dcOfRow(kind, r){
    if(kind !== 'design'){ try{ const V = dcVals(kind, r); return Object.keys(V).length ? dcBuild(kind, V) : ''; }catch(e){ return ''; } }
    try{
      const d = String(toEn(pick(r, AD.date) || pick(r, AD.lDate) || pick(r, AD.mMeet) || '')).replace(/[^0-9]/g, '').slice(2, 8);
      if(kind === 'design'){ const no = String(pick(r, AD.dNo) || '').trim(); return dcSan(no) ? no : ''; }
      if(kind === 'contract') return dcBuild('contract', {NO: pick(r, AD.cNo), ADD: pick(r, AD.cAdd) ? 'A' + dcSan(pick(r, AD.cAdd)) : '', DATE: d});
      if(kind === 'statement'){ const cno = dcSan(pick(r, AD.sCno)), no = dcSan(pick(r, AD.sNo)); return dcBuild('statement', {NO: dcCfg().preset === 'iso' ? [cno, no].filter(Boolean).join('.') : no, CNO: cno, REV: pick(r, AD.sRev), DATE: d}); }
      if(kind === 'letter') return dcBuild('letter', {NO: pick(r, AD.lNo) || d, DATE: d});
      if(kind === 'minute') return dcBuild('minute', {NO: pick(r, AD.mId) || pick(r, AD.mIdx), DATE: d});
    }catch(e){}
    return '';
  }
  window.dcOfRow = dcOfRow;
  /* ---- سازندهٔ کد در فرم سند طراحی ---- */
  function dcRecOf(code){ try{ const L = fxC.get(DC_REC_K) || []; const x = L.find(y => y.id === code); return x ? x.o : null; }catch(e){ return null; } }
  let dcDlN = 0;
  /* کد موجود را به بخش‌هایش برمی‌گرداند (با الگوی فعلی، یا الگوی قبلی که زیرشیت داشت) تا فرم قفل «شمارهٔ قدیمی» نشود */
  function dcParseCode(code){ try{ const c = dcCfg(), parts = String(code || '').split(c.sep);
      for(const pat of [c.pat.design, dcCfg0().pat.design, String(c.pat.design || '').replace(c.sep + '{L}', ''), String(c.pat.design || '').replace(c.sep + '{REV}', c.sep + '{L}' + c.sep + '{REV}')]){ const segs = String(pat || '').split(c.sep).filter(Boolean).filter(x => x !== '{BLD}' || dcHasBld()); if(segs.length !== parts.length) continue; const P = {}; let ok = true;
        segs.forEach((seg, i) => { const m = /^\{([A-Z]+)\}$/.exec(seg); if(m){ if(parts[i] && parts[i] !== c.na && m[1] !== 'P' && m[1] !== 'REV') P[m[1]] = parts[i]; } else if(seg.indexOf('{') === -1 && seg !== parts[i]) ok = false; });
        if(ok) return P; } }catch(e){} return null; }
  window.dcParseCode = dcParseCode;
  /* تأیید نهایی نقشه‌ها با کارفرماست؟ (مدیریت سامانه ← کدینگ ← تأییدکنندهٔ نقشه‌ها) */
  window.dcRevLbl = (rev, suit) => { try{ return dcRev(rev, suit) || String(rev == null ? '0' : rev); }catch(e){ return String(rev || '0'); } };
  /* یک مؤلفهٔ کدینگ برای همه‌جا: فرم اسناد طراحی (بخش‌های رشته/نوع/وضعیت از فیلدهای فرم) و ترانسمیتال (own: همهٔ بخش‌ها همین‌جا انتخاب می‌شوند) */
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
      + '<span class="dc-std" title="استاندارد کدینگ این بخش؛ تغییر در مدیریت سامانه ← کدینگ اسناد">' + esc(((DC_PRESETS[c.tp || c.preset] || {}).nm || '').replace(/\s*\(.*\)\s*$/, '')) + '</span>'
      + (col ? '<button type="button" class="mini" data-dcparts>ویرایش بخش‌ها</button>' : '')
      + '<button type="button" class="mini" data-dcman>' + (manual ? 'ساختن با کدینگ' : 'نوشتن دستی') + '</button></div>'
      /* بخش‌های کد به ترتیب الگوی کدینگ مرکزی؛ بخش‌هایی که از خود فرم می‌آیند (رشته، نوع، وضعیت، ویرایش) نشان داده و خودکار پر می‌شوند */
      + '<div class="dc-g dc-ord" dir="ltr">' + (function(){ const SL = {P: 'پروژه', TYP: 'نوع سند', DSC: 'رشته', SUIT: 'وضعیت', REV: 'ویرایش'}, SRC = {TYP: 'از «نوع سند»', DSC: 'از «رشته»', SUIT: 'از «وضعیت»', REV: 'از «ویرایش»'};
          const one = k => { if(k === 'ORG') return sel('ORG', 'پدیدآورنده', 'org', dcTab('org').length ? null : [[dcSan(c.org) || '', c.org ? 'سازمان پروژه' : 'در «کدینگ اسناد» تعریف کنید']].filter(x => x[0]));
            if(k === 'BLD') return dcHasBld() ? sel('BLD', 'ساختمان', 'bld') : '';
            if(k === 'STG') return sel('STG', 'مرحله', 'stg'); if(k === 'Z') return sel('Z', 'بلوک / زون', 'zn'); if(k === 'LVL') return sel('LVL', 'طبقه / تراز', 'lvl', dcLvlList());
            if(own && (k === 'TYP' || k === 'DSC' || k === 'SUIT')) return k === 'TYP' ? sel('TYP', 'نوع سند / نقشه', 'typ', null, 1) : k === 'DSC' ? sel('DSC', 'رشته', 'dsc', dcTab('dsc').filter(x => !DC_NONDESIGN.has(x[0])), 1) : sel('SUIT', 'وضعیت', 'suit');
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
      + '<input type="text" class="a-dNo dc-man" dir="ltr" value="' + esc(cur) + '" placeholder="شمارهٔ دستی سند / نقشه">'
      + '<small class="dc-hint">' + (manual ? 'این سند شمارهٔ قدیمی دارد. برای شناسهٔ استاندارد «ساختن با کدینگ» را بزنید.'
          : (c.preset === 'iso' ? 'شناسه طبق ISO 19650 از نوع سند، رشته (نقش) و طبقه ساخته می‌شود و در همهٔ ویرایش‌ها ثابت است؛ وضعیت (S/A/B) از وضعیت سند و ویرایش (P/C) از شمارهٔ ویرایش. نام فایل‌ها = شناسه-وضعیت-ویرایش.'
            : 'کد از بخش‌های فرم ساخته می‌شود؛ نام فایل‌های پیوست هم همین کد می‌شود.')) + '</small></div>';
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
    const disc = String((q('.a-dDisc') || {}).value || '').split(/[،,]/).map(x => x.trim()).filter(Boolean);
    const par = new Set(disc.map(x => window.dsDiscParent ? window.dsDiscParent(x) : '').filter(Boolean)), disc2 = disc.filter(x => !par.has(x));
    const dcs = Array.from(new Set(disc2.map(x => dcCodeOf('dsc', x) || dcCodeOf('dsc', window.dsDiscParent ? window.dsDiscParent(x) : '')).filter(Boolean)));
    if(q('.a-dDisc')) setAuto('DSC', dcs.length > 1 ? c.multiDsc : (dcs[0] || ''));
    if(q('.a-dFloor')) setAuto('LVL', dcLvlOfFloor(q('.a-dFloor').value));
    setAuto('SUIT', dcCodeOf('suit', (q('.a-dStatus') || {}).value));
    { const zn = dcTab('zn'); if(zn.length === 1) setAuto('Z', zn[0][0]);
      /* پروژهٔ چندبلوکی: زون = کد بلوکِ طبقه‌های انتخاب‌شده؛ چند بلوک = «چندگانه» */
      else{ const fv = String((q('.a-dFloor') || {}).value || '').trim(); if(fv && fv !== 'ALL'){ const bs = Array.from(new Set(fv.split(/[,،]/).map(x => x.trim()).map(k => (BUILDING.find(f => f.key === k) || {}).blk).filter(Boolean)));
          if(bs.length === 1) setAuto('Z', String(bs[0]).toUpperCase()); else if(bs.length > 1) setAuto('Z', dcCfg().multi || 'ZZ'); } } }
    { const pty = String((q('.a-dParty') || {}).value || '').trim(); const oc = pty ? dcCodeOf('org', pty) : ''; setAuto('ORG', oc || dcSan(c.org) || ''); }
    const V = {}; box.querySelectorAll('[data-dcp]').forEach(e => { V[e.dataset.dcp] = e.value; });
    V.REV = (q('.a-dRev') || {}).value;
    const sh = box.querySelector('[data-dcp="SH"]'); if(sh && !sh.value){ const nx = dcNextSheet(V); if(nx) sh.placeholder = 'بعدی: ' + nx; }
    if(sh){ const dl = box.querySelector('datalist'), I = dcShIdx(V.DSC); if(dl && dl.dataset.k !== V.DSC){ dl.dataset.k = V.DSC || ''; dl.innerHTML = I.map(x => '<option value="' + x[0] + '">' + esc(x[1]) + '</option>').join(''); }
      if(sh.tagName === 'SELECT' && sh.dataset.k !== (V.DSC || '')){ sh.dataset.k = V.DSC || ''; const cv = sh.value || sh.dataset.cur || ''; sh.innerHTML = '<option value="">—</option>' + I.map(x => '<option value="' + esc(x[0]) + '">' + esc(x[0] + ' · ' + x[1]) + '</option>').join('') + (cv && !I.some(x => x[0] === cv) ? '<option value="' + esc(cv) + '">' + esc(cv) + '</option>' : ''); sh.value = cv; V.SH = cv; }
      const se = box.querySelector('[data-dcser]'); if(se && se.dataset.k !== (V.DSC || '')){ se.dataset.k = V.DSC || ''; const cv = se.value; se.innerHTML = '<option value="">—</option>' + I.map(x => '<option value="' + esc(x[0]) + '">' + esc(x[0] + ' · ' + x[1]) + '</option>').join(''); se.value = I.some(x => x[0] === cv) ? cv : ''; const w = se.closest('.dc-ser'); if(w) w.hidden = !I.length; } }
    const li = box.querySelector('[data-dcp="L"]'); if(li && !li.value){ const nl = dcNextL(V); li.placeholder = 'بعدی: ' + nl; V.__L = nl; }
    const VV = Object.assign({}, V, {SH: V.SH || (sh && sh.tagName === 'SELECT' ? '' : dcNextSheet(V)), L: V.L || V.__L || ''}), code = dcBuild('design', VV);
    box.querySelector('.dc-code').textContent = code || '—';
    const tl = box.querySelector('.dc-tail'); if(tl){ const t = c.tail ? dcBuild('design', VV, null, c.tail) : ''; tl.textContent = t || ''; tl.hidden = !t; }
    const inp = box.querySelector('.a-dNo'); if(inp) inp.value = code;
    try{ const pc = box.querySelector('.dc-pcs'); if(pc) pc.innerHTML = window.dcPieces('design', VV).map(x => '<span class="' + (x.v === c.na ? 'na' : '') + (x.tail ? ' tl' : '') + '"><u>' + esc(x.t) + '</u><b dir="ltr">' + esc(x.v) + '</b></span>').join(''); }catch(e){}
    box.__parts = V;
    box.querySelectorAll('[data-dcac]').forEach(ch => { const k = ch.dataset.dcac, v = k === 'REV' ? dcTokVal('REV', VV) : dcTokVal(k, VV); const b = ch.querySelector('b'); if(b) b.textContent = v || c.na; ch.classList.toggle('na', !v); });
  }
  /* شمارهٔ بعدی: بزرگ‌ترین شمارهٔ شناسه‌های هم‌پیشوند + ۱؛ وگرنه اولین شمارهٔ ≥۰۱۰۰ فهرست شیت همان دیسیپلین؛ وگرنه ۰۰۰۱ */
  function dcNextSheet(V){
    const c = dcCfg(), pre = dcBuild('design', V, 'SH');
    let mx = -1; try{ (adminAll || []).filter(x => x && x.kind === 'design').map(x => x.row).forEach(r => { const no = String(pick(r, AD.dNo) || ''); if(!no || no.indexOf(pre + c.sep) !== 0) return; const rest = no.slice(pre.length + 1).split(c.sep)[0]; const n = parseInt(rest, 10); if(!isNaN(n) && n > mx) mx = n; }); }catch(e){}
    if(mx >= 0) return String(mx + 1).padStart(c.shW, '0');
    /* شمارنده از ۱ (۰۰۰۱) و برای هر سند یکی بالا؛ سری نوع نقشه فقط وقتی کاربر انتخاب کند */
    return '1'.padStart(c.shW, '0');
  }
  window.dcNextSh = dcNextSheet;
  /* اولین شمارهٔ آزاد یک سری (از شمارهٔ سری تا پیش از سری بعدی همان رشته) */
  function dcNextSer(V, ser){ const c = dcCfg(), pre = dcBuild('design', Object.assign({}, V, {SH: ''}), 'SH'), s0 = parseInt(ser, 10); if(isNaN(s0)) return dcNextSheet(V);
    const I = dcShIdx(V.DSC).map(x => parseInt(x[0], 10)).filter(n => !isNaN(n)).sort((a, b) => a - b), e = I.find(n => n > s0) || Infinity; let mx = -1;
    try{ (adminAll || []).filter(x => x && x.kind === 'design').forEach(x => { const no = String(pick(x.row, AD.dNo) || ''); if(no.indexOf(pre + c.sep) !== 0) return; const n = parseInt(no.slice(pre.length + 1).split(c.sep)[0], 10); if(!isNaN(n) && n >= s0 && n < e && n > mx) mx = n; }); }catch(e2){}
    return String(mx >= 0 ? mx + 1 : s0).padStart(c.shW, '0'); }
  window.dcNextSer = dcNextSer;
  /* برگ بعدی: بیشترین برگ کدهای هم‌پیشوند (تا شمارهٔ شیت) + ۱ */
  function dcNextL(V){ const c = dcCfg(), pre = dcBuild('design', Object.assign({}, V, {L: ''}), 'L'); let mx = 0;
    try{ (adminAll || []).filter(x => x && x.kind === 'design').forEach(x => { const no = String(pick(x.row, AD.dNo) || ''); if(no.indexOf(pre + c.sep) !== 0) return; const n = parseInt(no.slice(pre.length + 1).split(c.sep)[0], 10); if(!isNaN(n) && n > mx) mx = n; }); }catch(e){}
    return String(mx + 1).padStart(2, '0'); }
  window.dcNextL = dcNextL;
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-dcnextl]'); if(!b) return; const box = b.closest('.dc-f'), li = box && box.querySelector('[data-dcp="L"]'); if(!li) return; li.value = ''; li.dispatchEvent(new Event('input', {bubbles: true})); setTimeout(() => { li.value = dcNextL(box.__parts || {}); li.dataset.auto = '1'; li.dispatchEvent(new Event('input', {bubbles: true})); }, 30); });
  document.addEventListener('change', e => { const se = e.target.closest && e.target.closest('[data-dcser]'); if(!se) return; const b = se.closest('.dc-f'), sh = b && b.querySelector('[data-dcp="SH"]'); if(!sh) return;
    if(se.value){ sh.dataset.ser = se.value; sh.dataset.auto = '1'; sh.value = dcNextSer(b.__parts || {}, se.value); } else { delete sh.dataset.ser; sh.value = ''; }
    sh.dispatchEvent(new Event('input', {bubbles: true})); }, true);
  window.dcApi = {cfg: dcCfg, tab: dcTab, lvl: dcLvlList, san: dcSan, codeOf: dcCodeOf, nonDesign: DC_NONDESIGN};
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
  /* ---- صفحهٔ تنظیم کدینگ (ادمین) ---- */
  const dcTxt = L => (L || []).map(x => x[0] + ' = ' + x[1]).join('\n');
  const dcParse = s => String(s || '').split('\n').map(l => { const i = l.indexOf('='); if(i < 1) return null; const k = dcSan(l.slice(0, i)), v = l.slice(i + 1).trim(); return k && v ? [k, v] : null; }).filter(Boolean);
  const DC_EX = {design: {ORG: 'ISA', STG: '4', Z: 'ZZ', LVL: '03', DSC: 'S', TYP: 'DR', SH: '0100', SUIT: 'S3', REV: 1}, contract: {NO: '1403/12', DATE: '1405/08/22'}, statement: {NO: '1403.12.4', CNO: '1403/12', REV: 0, DATE: '1405/08/22'}, letter: {NO: '1250', DATE: '1405/08/22'}, minute: {NO: '18', DATE: '1405/08/22'}, trn: {NO: '31', DATE: '1405/08/22'}, sub: {DSC: 'A', NO: '12', REV: 0, DATE: '1405/08/22'}, rfi: {DSC: 'M', NO: '7', DATE: '1405/08/22'}};
  let dcPane = 'std', dcTpShow = '', dcPatLast = null;
  /* جدول‌های کد — یک فهرست برای ویرایشگر، خروجی و ورود اکسل */
  const DC_TBL = [['typ', 'نوع اطلاعات', 'ISO: DR نقشه، M3 مدل، SP مشخصات…', 'کد نوع سند یا نقشه'], ['dsc', 'نقش / دیسیپلین', 'ISO: A معماری، S سازه، M مکانیک، E برق…', 'کد رشته'],
    ['suit', 'وضعیت (Suitability)', 'عنوان = وضعیت سند در سامانه', 'عنوان = وضعیت سند در سامانه'], ['org', 'پدیدآورنده‌ها', 'کد = نام شرکت یا تیم طراح (همان نام «طراح» در فرم)', 'کد = نام شرکت یا تیم طراح'],
    ['zn', 'حجم / زون / بلوک', 'ZZ = همه؛ بلوک‌های پروژه خودکار می‌آیند', 'بلوک‌های پروژه خودکار می‌آیند'], ['lvl', 'تراز', 'خالی = خودکار از طبقات پروژه', 'خالی = خودکار از طبقات پروژه'],
    ['stg', 'مرحله', 'RIBA یا فازهای ایران — <button type="button" class="lnk" data-dcstg="riba">RIBA</button> · <button type="button" class="lnk" data-dcstg="iran">فازهای ایران</button>', 'RIBA یا فازهای ایران — <button type="button" class="lnk" data-dcstg="riba">RIBA</button> · <button type="button" class="lnk" data-dcstg="iran">فازهای ایران</button>'],
    ['sh', 'فهرست شیت‌ها', 'کد = رشته و شماره، مثلاً A 0100', 'کد = رشته و شماره، مثلاً ARC 0100']];
  /* بلوک‌ها و ترازها خودکار از اطلاعات پروژه (فقط‌خواندنی این‌جا؛ ویرایش در «فضاها و بلوک‌ها») */
  const dcAutoHtml = (k, adm) => { if(k !== 'zn' && k !== 'lvl') return ''; let A = [];
    try{ A = k === 'zn' ? (window.pjBlocks ? window.pjBlocks() : []).map(b => [String(b.c).toUpperCase(), b.n || b.c]) : dcLvlList().filter(x => x[2]).map(x => [x[0], x[1]]); }catch(e){}
    return '<div class="dc-auto"><div class="dc-auh"><u>' + (k === 'zn' ? 'خودکار از بلوک‌های پروژه' : 'خودکار از طبقات پروژه') + '</u>' + (adm ? '<button type="button" class="lnk" data-spblkmgr="1">' + (A.length ? 'ویرایش' : 'تعریف') + ' ' + (k === 'zn' ? 'بلوک‌ها' : 'طبقات') + '</button>' : '') + '</div>'
      + (A.length ? '<div class="dc-auc">' + A.map(x => '<span><code dir="ltr">' + esc(x[0]) + '</code>' + esc(x[1]) + '</span>').join('') + '</div>' : '<small>' + (k === 'zn' ? 'پروژه بلوک تعریف‌شده ندارد؛ در کد «همه» می‌آید.' : 'طبقه‌ای برای پروژه تعریف نشده است.') + '</small>') + '</div>'; };
  /* بخش‌های سفارشی کد (cfg.cx = [{k: 'PH', t: 'فاز'}]): توکن {PH} در قالب، جدول خودش، و فیلد خودکار در فرم سند */
  const dcTblAll = cx => DC_TBL.concat((cx || []).map(x => [x.k.toLowerCase(), esc(x.t), 'بخش سفارشی؛ در قالب با {' + x.k + '}', 'بخش سفارشی؛ در قالب با {' + x.k + '}', x.k]));
  const dcTokAll = cx => Object.assign({}, DC_TOK, ...(cx || []).map(x => ({[x.k]: x.t})));
  const dcRowsOf = txt => String(txt || '').split('\n').map(l => { const i = l.indexOf('='); return i > 0 ? [l.slice(0, i).trim(), l.slice(i + 1).trim()] : null; }).filter(r => r && r[0]);
  const dcRowHtml = (r, adm) => '<div class="dc-r">' + (adm ? '<span class="dc-dg" draggable="true" title="جابه‌جایی؛ روی استاندارد دیگر رها کنید تا کپی شود" aria-label="جابه‌جایی">⋮⋮</span>' : '') + '<input type="text" class="dc-rc" dir="ltr" value="' + esc(r[0]) + '" placeholder="کد"' + (adm ? '' : ' readonly') + '><input type="text" class="dc-rt" dir="auto" value="' + esc(r[1]) + '" placeholder="عنوان"' + (adm ? '' : ' readonly') + '>'
    + (adm ? '<button type="button" class="dc-rx" data-dcrdel="1" aria-label="حذف">×</button>' : '') + '</div>';
