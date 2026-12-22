  /* ====== انتخاب‌گر نوع سند و رشته ======
     رشته: کارت رشته‌های اصلی با کد نقش؛ رشته‌ای که زیرشاخه دارد با انتخاب، زیرشاخه‌هایش را باز می‌کند (چندانتخابی).
     نوع سند: گروه‌بندی (نقشه و مدل، محاسبات و مشخصات، برنامه و فهرست‌ها، سایر) با کد ISO هر نوع؛ تک‌انتخابی.
     مقدارها همان قبلی‌اند (select مخفی a-dType و a-dDisc) تا ذخیره، فیلتر و کدینگ بی‌تغییر کار کنند. */
  /* کاتالوگ واحد رشته‌ها (اسناد طراحی، کدینگ، سرفصل‌های چارت، گروه‌بندی): رشتهٔ اصلی و زیررشته‌ها.
     رشته‌های کدینگ همان پروژه و سرفصل‌های ساخته‌شده در چارت هم به آن اضافه می‌شوند (discCatalog) */
  const DS_TREE = [['معماری', ['معماری داخلی', 'شهرسازی و طراحی شهری']], ['طراحی داخلی', ['دکوراسیون و مبلمان']], ['نما', ['نمای شیشه‌ای و کرتین‌وال']], ['محوطه', ['منظر و فضای سبز']],
    ['سازه', ['سازه‌های ویژه']], ['ژئوتکنیک', ['گودبرداری و نگهبان', 'نقشه‌برداری']],
    ['تأسیسات مکانیکی', ['لوله‌کشی و بهداشتی', 'تهویهٔ مطبوع (HVAC)', 'اطفای حریق', 'گاز', 'استخر و سونا']], ['تأسیسات الکتریکال', ['برق قدرت', 'روشنایی', 'جریان ضعیف', 'اعلام حریق']],
    ['آسانسور و پله‌برقی', []], ['هوشمندسازی (BMS)', []], ['ایمنی و حریق', ['مهندسی حریق', 'پدافند غیرعامل']], ['ترافیک و پارکینگ', ['حمل‌ونقل و دسترسی']],
    ['هتلینگ', ['آشپزخانهٔ صنعتی', 'لاندری', 'تجهیزات هتلی']], ['آکوستیک', []], ['نورپردازی', []], ['انرژی و پایداری', ['بهینه‌سازی انرژی (مبحث ۱۹)', 'ساختمان سبز']],
    ['عمران و ابنیه', ['زهکشی و راه']], ['BIM و هماهنگی', ['مدل تجمیعی', 'کنترل تداخلات']], ['متره و برآورد', []], ['برنامه‌ریزی و کنترل پروژه', []]];
  window.DS_TREE = DS_TREE;
  /* همهٔ رشته‌ها: کاتالوگ + رشته‌هایی که در چارت همین پروژه ساخته شده (بی‌تکرار) */
  window.discCatalog = () => { const out = DS_TREE.map(([m, s]) => [m, s.slice()]), have = new Set(); out.forEach(([m, s]) => { have.add(m); s.forEach(x => have.add(x)); });
    const extra = []; const add = v => { v = String(v || '').trim(); if(v && !have.has(v)){ have.add(v); extra.push(v); } };
    try{ (window.ogDiscHeads ? window.ogDiscHeads() : []).forEach(add); }catch(e){}
    if(extra.length) out.push(['سایر رشته‌های این پروژه', extra]); return out; };
  const DS_TYPE_G = [['نقشه و مدل', ['نقشه', 'شاپ‌دراوینگ', 'دیتیل اجرایی', 'مدل‌سازی (BIM)', 'مدل دوبعدی', 'مدل تجمیعی', 'رندر', 'انیمیشن']],
    ['محاسبات و مشخصات', ['محاسبات', 'مشخصات فنی', 'گزارش فنی', 'دستورالعمل', 'متره و برآورد', 'برآورد هزینه', 'گزارش تداخلات', 'نقشه‌برداری']],
    ['برنامه و فهرست‌ها', ['برنامهٔ زمانی', 'فهرست نقشه‌ها', 'جدول فضاها', 'شناسنامهٔ فضا', 'فهرست نواقص']]];
  const DS_TYPE_SKIP = new Set(['استعلام فنی (RFI)', 'صورتجلسه', 'مکاتبات', 'تبادل اطلاعات']);
  window.dsDiscParent = lb => { const s = String(lb || '').trim(); const t = DS_TREE.find(x => x[1].indexOf(s) !== -1); return t ? t[0] : ''; };
  const dspCode = (tk, lb) => { try{ return window.dcCodeOfLb ? window.dcCodeOfLb(tk, lb) : ''; }catch(e){ return ''; } };
  function dspTypeHtml(cur){
    const all = dcOptsUnion(DOC_TYPES, 'typ').filter(x => !DS_TYPE_SKIP.has(x)), used = new Set();
    const G = DS_TYPE_G.map(([g, L]) => [g, L.filter(x => all.indexOf(x) !== -1 || x === cur)]).filter(x => x[1].length);
    G.forEach(x => x[1].forEach(v => used.add(v)));
    const rest = all.filter(x => !used.has(x)); if(cur && !used.has(cur) && rest.indexOf(cur) === -1) rest.push(cur); if(rest.length) G.push(['سایر', rest]);
    const opts = [''].concat(G.reduce((a, x) => a.concat(x[1]), []));
    return '<div class="field dsp dsp-t"><label>نوع سند' + (all.length > 12 ? '<span class="dsp-tq"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg><input type="search" data-dsptq="1" placeholder="جست‌وجوی نوع…" autocomplete="off" aria-label="جست‌وجوی نوع سند"></span>' : '') + '</label>'
      + '<select class="a-dType" hidden>' + opts.map(v => '<option value="' + esc(v) + '"' + (v === cur ? ' selected' : '') + '>' + esc(v) + '</option>').join('') + '</select>'
      + '<div class="dsp-gs">' + G.map(([g, L]) => '<div class="dsp-g"><u>' + esc(g) + '</u><div class="dsp-cs">' + L.map(v => { const c = dspCode('typ', v);
          return '<button type="button" class="dsp-c' + (v === cur ? ' on' : '') + '" data-dspt="' + esc(v) + '" aria-pressed="' + (v === cur) + '">' + esc(v) + (c ? '<i dir="ltr">' + esc(c) + '</i>' : '') + '</button>'; }).join('') + '</div></div>').join('') + '</div></div>';
  }
  function dspDiscHtml(cur, extra){
    const on = new Set(cur), tree = DS_TREE.map(x => [x[0], x[1].slice()]);
    const inTree = new Set(tree.reduce((a, x) => a.concat([x[0]], x[1]), []));
    const other = Array.from(new Set((extra || []).concat(cur))).filter(x => x && !inTree.has(x));
    if(other.length) tree.push(['سایر', other.filter(x => x !== 'سایر')]);
    const card = ([m, subs]) => { const subOn = subs.filter(s => on.has(s)).length, isOn = on.has(m), open = isOn || subOn > 0, c = m === 'سایر' ? '' : dspCode('dsc', m);
      return '<button type="button" class="dsp-m' + (isOn ? ' on' : '') + (open && subs.length ? ' open' : '') + (subOn && !isOn ? ' part' : '') + '" data-dspm="' + esc(m) + '"' + (subs.length ? ' data-subs="1"' : '') + ' aria-pressed="' + isOn + '">'
        + '<b>' + esc(m) + '</b>' + (c ? '<i dir="ltr">' + esc(c) + '</i>' : '') + (subs.length ? '<small>' + (subOn ? toFa(subOn) + ' زیرشاخه' : toFa(subs.length) + ' زیرشاخه') + '</small>' : '') + '</button>'; };
    const subRow = ([m, subs]) => subs.length ? '<div class="dsp-sub" data-dspp="' + esc(m) + '"' + (on.has(m) || subs.some(s => on.has(s)) ? '' : ' hidden') + '><u>' + esc(m) + ' ›</u><div class="dsp-cs">'
      + subs.map(s => { const c = dspCode('dsc', s); return '<button type="button" class="dsp-c' + (on.has(s) ? ' on' : '') + '" data-dsps="' + esc(s) + '" aria-pressed="' + on.has(s) + '">' + esc(s) + (c ? '<i dir="ltr">' + esc(c) + '</i>' : '') + '</button>'; }).join('') + '</div></div>' : '';
    const joined = cur.join('، ');
    return '<div class="field dsp dsp-d"><label>رشته <small>یک یا چند؛ زیرشاخه‌ها با انتخاب رشتهٔ اصلی باز می‌شوند</small></label>'
      + '<select class="a-dDisc" hidden><option value=""></option>' + (joined ? '<option value="' + esc(joined) + '" selected>' + esc(joined) + '</option>' : '') + '</select>'
      + '<div class="dsp-ms">' + tree.map(card).join('') + '</div>' + tree.map(subRow).join('') + '</div>';
  }
  window.dspTypeHtml = dspTypeHtml; window.dspDiscHtml = dspDiscHtml;
  /* تراشهٔ یک‌انتخابی با کد، روی select مخفی (برای فیلدهای ساده مثل نوع صورت وضعیت) */
  function dspSelChips(cls, label, opts, cur, tk){
    return '<div class="field dsp dsp-1"><label>' + label + '</label><select class="' + cls + '" hidden><option value=""></option>' + opts.map(v => '<option value="' + esc(v) + '"' + (v === cur ? ' selected' : '') + '>' + esc(v) + '</option>').join('') + '</select>'
      + '<div class="dsp-cs">' + opts.map(v => { const c = tk ? dspCode(tk, v) : ''; return '<button type="button" class="dsp-c' + (v === cur ? ' on' : '') + '" data-dsp1="' + esc(v) + '">' + esc(v) + (c ? '<i dir="ltr">' + esc(c) + '</i>' : '') + '</button>'; }).join('') + '</div></div>';
  }
  window.dspSelChips = dspSelChips;
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-dsp1]'); if(!t) return; e.preventDefault(); const box = t.closest('.dsp-1'), sel = box.querySelector('select'), v = t.classList.contains('on') ? '' : t.dataset.dsp1;
    box.querySelectorAll('[data-dsp1]').forEach(b => b.classList.toggle('on', b === t && !!v)); sel.value = v; sel.dispatchEvent(new Event('change', {bubbles: true})); });
  function dspSetDisc(box, list){
    const sel = box.querySelector('.a-dDisc'), v = list.join('، ');
    sel.innerHTML = '<option value=""></option>' + (v ? '<option selected>' + esc(v) + '</option>' : ''); sel.value = v;
    sel.dispatchEvent(new Event('change', {bubbles: true}));
  }
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('[data-dspt], [data-dspm], [data-dsps]'); if(!t) return; e.preventDefault();
    const box = t.closest('.dsp');
    if(t.dataset.dspt != null){ const sel = box.querySelector('.a-dType'), v = t.classList.contains('on') ? '' : t.dataset.dspt;
      box.querySelectorAll('[data-dspt]').forEach(b => { const o = b === t && !!v; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o); });
      sel.value = v; sel.dispatchEvent(new Event('change', {bubbles: true})); return; }
    const cur = new Set(Array.from(box.querySelectorAll('.dsp-m.on, .dsp-c.on[data-dsps]')).map(b => b.dataset.dspm || b.dataset.dsps));
    if(t.dataset.dspm != null){ const m = t.dataset.dspm, subRow = box.querySelector('[data-dspp="' + CSS.escape(m) + '"]');
      if(t.dataset.subs && !t.classList.contains('on') && subRow && subRow.hidden && !Array.from(subRow.querySelectorAll('.dsp-c.on')).length){ /* اول باز می‌شود و رشتهٔ اصلی انتخاب می‌شود */ }
      if(cur.has(m)){ cur.delete(m); if(subRow && !subRow.querySelector('.dsp-c.on')) subRow.hidden = true; t.classList.remove('on', 'open'); }
      else { cur.add(m); t.classList.add('on'); if(subRow){ subRow.hidden = false; t.classList.add('open'); } }
      t.setAttribute('aria-pressed', cur.has(m)); t.classList.toggle('part', !cur.has(m) && !!(subRow && subRow.querySelector('.dsp-c.on'))); }
    else { const s = t.dataset.dsps; if(cur.has(s)) cur.delete(s); else cur.add(s); t.classList.toggle('on', cur.has(s)); t.setAttribute('aria-pressed', cur.has(s));
      const p = t.closest('[data-dspp]'), m = p && box.querySelector('[data-dspm="' + CSS.escape(p.dataset.dspp) + '"]');
      if(m){ const n = p.querySelectorAll('.dsp-c.on').length; m.classList.toggle('part', n > 0 && !m.classList.contains('on')); const sm = m.querySelector('small'); if(sm) sm.textContent = toFa(n || p.querySelectorAll('.dsp-c').length) + ' زیرشاخه'; } }
    const order = Array.from(box.querySelectorAll('[data-dspm], [data-dsps]')).map(b => b.dataset.dspm || b.dataset.dsps);
    dspSetDisc(box, order.filter(x => cur.has(x)));
  });
  /* ====== سیستم کدینگ اسناد (۳۱۴، بازنویسی ۳۱۷ بر پایهٔ ISO 19650) ======
     استاندارد جهانی نام‌گذاری اطلاعات پروژه (BS EN ISO 19650-2، پیوست ملی بریتانیا):
       شناسهٔ سند (Container ID) = پروژه-پدیدآورنده-حجم/زون-تراز-نوع اطلاعات-نقش (دیسیپلین)-شماره      مثال: SBM-ISA-ZZ-03-DR-S-0100
       وضعیت (Suitability) و ویرایش جزء شناسه نیستند؛ کنار آن می‌آیند:                           S3 · P02   یا   A1 · C01
     ـ ZZ = چند/همه، XX = هیچ (هر بخشی که خالی بماند XX می‌شود). ویرایش: P01، P02… پیش از تأیید، C01، C02… پس از تأیید (A/B/CR).
     ـ مراحل: RIBA Plan of Work 2020 (۰ تا ۷).
     ـ شناسه در «شمارهٔ مدرک» ذخیره می‌شود و در همهٔ ویرایش‌ها ثابت است؛ نام فایل = شناسه-وضعیت-ویرایش.
     ـ الگوی دوم («نمونهٔ پروژه») همان کدینگ نمونهٔ ISATIS است. هر دو کاملاً قابل ویرایش‌اند (قالب، جدول‌ها، نشانهٔ خالی). */
  const DC_K = 'کدینگ اسناد', DC_REC_K = 'کد سند';
  const DC_KINDS = [['design', 'سند طراحی'], ['contract', 'قرارداد'], ['statement', 'صورت وضعیت'], ['letter', 'نامه'], ['minute', 'صورتجلسه'], ['trn', 'ترنسمیتال'], ['sub', 'سابمیتال'], ['rfi', 'استعلام فنی (RFI)']];
  /* نظام مراحل: RIBA یا فازهای رایج ایران؛ مرحلهٔ هر سند از مرحلهٔ پروژه (طراحی فاز ۱/۲) پیشنهاد می‌شود */
  const DC_STG_SETS = {
    riba: [['0', 'راهبرد (RIBA 0)'], ['1', 'آماده‌سازی و بریف (RIBA 1)'], ['2', 'طراحی مفهومی (RIBA 2)'], ['3', 'هماهنگی فضایی (RIBA 3)'], ['4', 'طراحی فنی (RIBA 4)'], ['5', 'ساخت (RIBA 5)'], ['6', 'تحویل (RIBA 6)'], ['7', 'بهره‌برداری (RIBA 7)']],
    iran: [['F0', 'فاز صفر — مطالعات و امکان‌سنجی'], ['F1', 'فاز یک — طراحی مقدماتی'], ['F2', 'فاز دو — طراحی تفصیلی و اجرایی'], ['F3', 'فاز سه — نظارت و اجرا'], ['AB', 'چون‌ساخت (ازبیلت)']]
  };
  window.DC_STG_SETS = DC_STG_SETS;
  /* مرحلهٔ پیش‌فرض سند از مرحلهٔ پروژه: طراحی فاز ۱ ← F1 / RIBA 2، طراحی فاز ۲ ← F2 / RIBA 4، اجرا ← F3 / RIBA 5 */
  function dcStgOfProject(){ let ph = ''; try{ ph = window.__pjPhase || ''; }catch(e){} const L = dcTab('stg').map(x => String(x[0]));
    const C = {design1: ['F1', '2', 'R2', 'R1', 'P0'], design2: ['F2', '4', 'R4', 'R3'], build: ['F3', '5', 'R5'], finish: ['F3', '5', 'R5'], handover: ['AB', '6', 'R6', 'R5']}[ph] || [];
    return C.find(x => L.indexOf(x) !== -1) || ''; }
  /* نام بین‌المللی بخش‌های کد (اصطلاحات ISO 19650)؛ یک جا برای ترانسمیتال و فرم اسناد طراحی */
  window.DC_EN = {P: 'Project', BLD: 'Building', ORG: 'Originator', STG: 'Stage', Z: 'Volume / Zone', LVL: 'Level', TYP: 'Type', DSC: 'Role / Discipline', SH: 'Sheet No.', L: 'Sheet', SUIT: 'Suitability', REV: 'Revision'};
  const DC_TOK = {STY: 'نوع صورت وضعیت', P: 'پروژه', BLD: 'ساختمان', L: 'شمارهٔ برگ', ORG: 'پدیدآورنده', Z: 'حجم / زون', LVL: 'تراز', TYP: 'نوع اطلاعات', DSC: 'نقش / دیسیپلین', SH: 'شماره', STG: 'مرحله', SUIT: 'وضعیت', REV: 'ویرایش', NO: 'شمارهٔ سند', CNO: 'شمارهٔ قرارداد', ADD: 'الحاقیه', DATE: 'تاریخ'};
  const DC_PRESETS = {
    iso: {nm: 'ISO 19650 (استاندارد جهانی)', prj: '', org: '', sep: '-', na: 'XX', multi: 'ZZ', multiDsc: 'Z', rev: 'ISO', shW: 4,
      pat: {design: '{P}-{ORG}-{Z}-{LVL}-{TYP}-{DSC}-{SH}', contract: '{P}-{ORG}-ZZ-XX-CT-K-{NO}', statement: '{P}-{ORG}-ZZ-XX-VA-Q-{CNO}.{STY}{NO}-{REV}', letter: '{P}-{ORG}-ZZ-XX-CO-Z-{NO}',
        minute: '{P}-{ORG}-ZZ-XX-MI-Z-{NO}', trn: '{P}-{ORG}-ZZ-XX-IE-Z-{NO}', sub: '{P}-{ORG}-ZZ-XX-SU-{DSC}-{NO}', rfi: '{P}-{ORG}-ZZ-XX-RI-{DSC}-{NO}'},
      tail: '{SUIT}-{REV}',
      t: {
        org: [],
        sty: [['IP', 'موقت'], ['IN', 'مستقل'], ['FA', 'قطعی']],
        zn: [['ZZ', 'همهٔ بخش‌ها']],
        lvl: [],
        dsc: [['A', 'معماری'], ['S', 'سازه'], ['M', 'تأسیسات مکانیکی'], ['E', 'تأسیسات الکتریکال'], ['P', 'لوله‌کشی و بهداشتی'], ['H', 'تهویهٔ مطبوع (HVAC)'], ['Y', 'اطفای حریق'], ['I', 'طراحی داخلی'],
          ['Y', 'نما'], ['L', 'محوطه'], ['C', 'عمران و ابنیه'], ['C', 'ژئوتکنیک'], ['D', 'زهکشی و راه'], ['G', 'نقشه‌برداری'], ['Q', 'متره و برآورد'], ['K', 'کارفرما'], ['W', 'پیمانکار'], ['X', 'پیمانکار جزء'],
          ['F', 'بهره‌برداری و نگهداری'], ['T', 'شهرسازی'], ['B', 'بازرسی ساختمان'], ['Z', 'مدیریت پروژه'], ['Z', 'ایمنی'], ['Z', 'سایر']],
        typ: [['DR', 'نقشه'], ['DR', 'شاپ‌دراوینگ'], ['DR', 'دیتیل اجرایی'], ['M3', 'مدل‌سازی (BIM)'], ['M2', 'مدل دوبعدی'], ['CM', 'مدل تجمیعی'], ['VS', 'رندر'], ['AF', 'انیمیشن'], ['CA', 'محاسبات'],
          ['SP', 'مشخصات فنی'], ['RP', 'گزارش فنی'], ['MS', 'دستورالعمل'], ['PR', 'برنامهٔ زمانی'], ['SH', 'فهرست نقشه‌ها'], ['SA', 'جدول فضاها'], ['RD', 'شناسنامهٔ فضا'], ['BQ', 'متره و برآورد'], ['CP', 'برآورد هزینه'],
          ['CR', 'گزارش تداخلات'], ['SU', 'نقشه‌برداری'], ['HS', 'ایمنی و بهداشت'], ['PP', 'ارائه'], ['SN', 'فهرست نواقص'], ['FN', 'یادداشت فنی'], ['DB', 'پایگاه داده'], ['IE', 'تبادل اطلاعات'], ['RI', 'استعلام فنی (RFI)'], ['MI', 'صورتجلسه'], ['CO', 'مکاتبات']],
        stg: [['0', 'راهبرد (RIBA 0)'], ['1', 'آماده‌سازی و بریف (RIBA 1)'], ['2', 'طراحی مفهومی (RIBA 2)'], ['3', 'هماهنگی فضایی (RIBA 3)'], ['4', 'طراحی فنی (RIBA 4)'], ['5', 'ساخت (RIBA 5)'], ['6', 'تحویل (RIBA 6)'], ['7', 'بهره‌برداری (RIBA 7)']],
        suit: [['S0', 'رد شده'], ['S3', 'در حال بررسی'], ['S4', 'نزد مشاور/کارفرما'], ['S3', 'نیاز به اصلاح'], ['B1', 'تأیید مشروط'], ['A1', 'تأیید شده'], ['A1', 'برای اجرا'], ['CR', 'چون‌ساخت (ازبیلت)']],
        sh: ''
      }},
    /* دقیقاً طبق فرم کدینگ ISATIS (SB-R3-PMO-CD-R00): پروژه-ساختمان-مرحلهٔ RIBA-استون-تراز-رشته-نوع سند-شمارهٔ شیت (نوع نقشه از جدول رشته)-شمارهٔ برگ-ویرایش
       نمونه: SB-MRT-R4-S1-FND-STR-DRW-0100-01-R01؛ (x) در تراز = شمارهٔ طبقه/برش */
    isatis: {nm: 'ISATIS (فرم کدینگ پروژه)', prj: '', org: '', sep: '-', na: 'NA', multi: 'TFL', multiDsc: 'PMO', rev: 'R00', shW: 4,
      pat: {design: '{P}-{BLD}-{STG}-{Z}-{LVL}-{DSC}-{TYP}-{SH}-{L}-{REV}', contract: '{P}-CTR-{NO}-{ADD}', statement: '{P}-STM-{CNO}-{STY}-{NO}-{REV}', letter: '{P}-LTR-{NO}',
        minute: '{P}-MOM-{DATE}-{NO}', trn: '{P}-TRN-{NO}', sub: '{P}-SUB-{DSC}-{NO}-{REV}', rfi: '{P}-RFI-{DSC}-{NO}'},
      tail: '',
      t: {
        org: [], bld: [], sty: [['TMP', 'موقت'], ['IND', 'مستقل'], ['FIN', 'قطعی']],
        stg: [['R1', 'Riba 1'], ['R2', 'Riba 2'], ['R3', 'Riba 3'], ['R4', 'Riba 4'], ['R5', 'Riba 5']],
        zn: [],
        lvl: [['PLE', 'Pile — شمع'], ['FND', 'Foundation — فونداسیون'], ['BSM', 'Basement — زیرزمین'], ['GRD', 'Ground — همکف'], ['MEZ(x)', 'Mezzanine — نیم‌طبقه'], ['FLR(x)', 'Floor — طبقه'], ['TFL(x)', 'Typical Floor — طبقات تیپ'], ['RF', 'Roof — بام'], ['EL', 'Elevation — نما'], ['SEC(x)', 'Section — برش'], ['SP', 'Site Plan — سایت پلان']],
        dsc: [['ARC', 'Architectural — معماری'], ['MEP', 'Mechanical & Electrical & Plumbing — تأسیسات (MEP)'], ['MEC', 'Mechanical — تأسیسات مکانیکی'], ['ELE', 'Electrical — تأسیسات الکتریکال'], ['PLM', 'Plumbing — لوله‌کشی و بهداشتی'], ['STR', 'Structural — سازه'], ['ID', 'Interior Design — طراحی داخلی'], ['PMO', 'Project Management — مدیریت پروژه']],
        typ: [['DRW', 'Drawing — نقشه'], ['RD', 'Rendering & Moodboard — رندر و مودبورد'], ['SCH', 'Time Schedule — برنامهٔ زمانی'], ['RPT', 'Report — گزارش'], ['CNT', 'Calculation Note — دفترچهٔ محاسبات'], ['SPC', 'Specification — مشخصات فنی'], ['CD', 'Coding — کدینگ'], ['COV', 'Cover — جلد'], ['DLST', 'Drawing List — فهرست نقشه‌ها'], ['GEN', 'General Note — یادداشت‌های عمومی'], ['SIG', 'Sign — علائم'], ['LAN', 'Landscape — محوطه'], ['LAY', 'Layout — لی‌آوت'], ['DT', 'Detail — جزئیات']],
        suit: [],
        sh: 'ARC 0000 = Cover — جلد' + '\n' + 'ARC 0001 = Index — فهرست' + '\n' + 'ARC 0020 = General Note — یادداشت‌های عمومی' + '\n' + 'ARC 0050 = General Symbol — علائم عمومی' + '\n' + 'ARC 0100 = Plans & Area — پلان‌ها و مساحت' + '\n' + 'ARC 0200 = Site Plan — سایت پلان' + '\n' + 'ARC 0300 = Site Plan Detail — جزئیات سایت پلان' + '\n' + 'ARC 0400 = Foundation Formwork — قالب‌بندی فونداسیون' + '\n' + 'ARC 0500 = Formwork Plan — پلان قالب‌بندی' + '\n' + 'ARC 0600 = Formwork Wall — قالب‌بندی دیوار' + '\n' + 'ARC 0700 = Formwork Stairs — قالب‌بندی پله' + '\n' + 'ARC 1000 = General Plan-Dimension Plan — پلان ابعادی' + '\n' + 'ARC 1200 = Roof Plan, Helipad & Roof Garden — پلان بام، هلی‌پد و روف‌گاردن' + '\n' + 'ARC 1300 = Base Course Wall Plan — پلان دیوارچینی' + '\n' + 'ARC 1400 = Furniture Plan — پلان مبلمان' + '\n' + 'ARC 1500 = Flooring Plan — پلان کفسازی' + '\n' + 'ARC 2000 = Elevation — نما' + '\n' + 'ARC 2100 = Elevation Detail — جزئیات نما' + '\n' + 'ARC 2200 = Elevation Door & Window Type — نمای تیپ در و پنجره' + '\n' + 'ARC 3000 = Section — برش' + '\n' + 'ARC 3100 = Wall Section — برش دیوار' + '\n' + 'ARC 4000 = Enlarged Room — پلان بزرگ‌نمایی اتاق' + '\n' + 'ARC 4100 = Enlarged Kitchen — بزرگ‌نمایی آشپزخانه' + '\n' + 'ARC 4200 = Enlarged Service — بزرگ‌نمایی سرویس‌ها' + '\n' + 'ARC 4300 = Enlarged General — بزرگ‌نمایی عمومی' + '\n' + 'ARC 5000 = Enlarged Stairs — بزرگ‌نمایی پله' + '\n' + 'ARC 5100 = Enlarged Lift Lobby — بزرگ‌نمایی لابی آسانسور' + '\n' + 'ARC 5200 = Enlarged Escalator — بزرگ‌نمایی پله‌برقی' + '\n' + 'ARC 5300 = Enlarged General Stair — بزرگ‌نمایی پله عمومی' + '\n' + 'ARC 6000 = Ceiling Plan — پلان سقف' + '\n' + 'ARC 7000 = Door & Window Type Table — جدول تیپ در و پنجره' + '\n' + 'ARC 7200 = Door Type Elevation & Detailing — نما و جزئیات تیپ درها' + '\n' + 'ARC 8000 = Finishing Table — جدول نازک‌کاری' + '\n' + 'ARC 9000 = Base Course Detail — جزئیات دیوارچینی' + '\n' + 'ARC 9050 = WallPost Detail — جزئیات وال‌پست' + '\n' + 'ARC 9100 = Lintel Detail — جزئیات نعل‌درگاه' + '\n' + 'ARC 9150 = Masonry Wall Detail — جزئیات دیوار بنایی' + '\n' + 'ARC 9200 = Flooring Detail — جزئیات کفسازی' + '\n' + 'ARC 9250 = Ceiling Detail — جزئیات سقف' + '\n' + 'ARC 9300 = General Detail — جزئیات عمومی' + '\n' + 'STR 0000 = Cover — جلد' + '\n' + 'STR 0001 = Index — فهرست' + '\n' + 'STR 0020 = General Note — یادداشت‌های عمومی' + '\n' + 'STR 0100 = Pile Design — طراحی شمع' + '\n' + 'STR 0200 = Foundation — فونداسیون' + '\n' + 'STR 0300 = Column Type — تیپ ستون‌ها' + '\n' + 'STR 0400 = Section Column — مقطع ستون' + '\n' + 'STR 0500 = Base Plate Column — صفحه‌ستون' + '\n' + 'STR 0600 = Slab — دال' + '\n' + 'STR 0700 = Framing — قاب‌بندی' + '\n' + 'STR 0800 = Connection — اتصالات' + '\n' + 'STR 0900 = Retaining Wall — دیوار حائل' + '\n' + 'STR 1000 = Shear Wall — دیوار برشی' + '\n' + 'STR 1100 = Stairs Structural Design — طراحی سازهٔ پله' + '\n' + 'STR 1200 = Detail — جزئیات' + '\n' + 'ELE 0000 = Cover — جلد' + '\n' + 'ELE 0001 = Index — فهرست' + '\n' + 'ELE 0100 = General Note — یادداشت‌های عمومی' + '\n' + 'ELE 0200 = Legend — راهنما' + '\n' + 'ELE 1000 = Lighting System — سیستم روشنایی' + '\n' + 'ELE 1100 = Floor Lighting System — روشنایی کف' + '\n' + 'ELE 1200 = Safety Lighting System — روشنایی اضطراری' + '\n' + 'ELE 1300 = Façade Lighting System — روشنایی نما' + '\n' + 'ELE 2000 = Socket Outlet System — پریزها' + '\n' + 'ELE 2100 = Mechanical Outlet System — پریزهای تأسیساتی' + '\n' + 'ELE 3000 = BMS — مدیریت هوشمند ساختمان' + '\n' + 'ELE 3100 = Access Control System — کنترل تردد' + '\n' + 'ELE 3200 = PMS — PMS' + '\n' + 'ELE 4000 = GPON — GPON' + '\n' + 'ELE 4100 = LAN & Data Network — شبکهٔ داده' + '\n' + 'ELE 4200 = Telephone System — تلفن' + '\n' + 'ELE 4300 = MATV — آنتن مرکزی' + '\n' + 'ELE 4400 = Sound System — صوت' + '\n' + 'ELE 4500 = CCTV System — دوربین مداربسته' + '\n' + 'ELE 4600 = Intercom System — آیفون و اینترکام' + '\n' + 'ELE 5000 = Cable Tray — سینی کابل' + '\n' + 'ELE 5100 = Busduct System — باس‌داکت' + '\n' + 'ELE 5200 = Trunking System — ترانکینگ' + '\n' + 'ELE 6000 = Fire Alarm System — اعلام حریق' + '\n' + 'ELE 6100 = Fire Alarm Top of False Ceiling — اعلام حریق بالای سقف کاذب' + '\n' + 'ELE 6200 = ECS & SOS — ECS و SOS' + '\n' + 'ELE 6400 = GRMS — GRMS' + '\n' + 'ELE 7000 = Riser Diagram — رایزر دیاگرام' + '\n' + 'ELE 7100 = Electrical Panel SLD — تابلوها (SLD)' + '\n' + 'ELE 8000 = Earthing System — ارتینگ' + '\n' + 'ELE 8100 = Bonding System — همبندی' + '\n' + 'ELE 8200 = Earthing Lighting Systems — ارت روشنایی' + '\n' + 'ELE 9000 = Detail — جزئیات' + '\n' + 'ID 0000 = Cover — جلد' + '\n' + 'ID 0001 = Index — فهرست' + '\n' + 'ID 0100 = General Info — اطلاعات عمومی' + '\n' + 'ID 0200 = Furniture & Equipment — مبلمان و تجهیزات' + '\n' + 'ID 0300 = Ceiling — سقف' + '\n' + 'ID 0400 = Flooring — کفسازی' + '\n' + 'ID 0500 = Interior View — نمای داخلی' + '\n' + 'ID 0600 = Lighting — نورپردازی' + '\n' + 'ID 0700 = LV Equipment (Keys & Sockets) — کلید و پریز' + '\n' + 'ID 0800 = Material Layout — چیدمان متریال' + '\n' + 'MEC 0000 = Cover — جلد' + '\n' + 'MEC 0001 = Drawing List — فهرست نقشه‌ها' + '\n' + 'MEC 0020 = General Notes — یادداشت‌های عمومی' + '\n' + 'MEC 1000 = Sewage System — فاضلاب' + '\n' + 'MEC 1100 = Rain Water System — آب باران' + '\n' + 'MEC 2000 = Domestic Water System — آب مصرفی' + '\n' + 'MEC 3000 = Exhaust Air System — تخلیهٔ هوا' + '\n' + 'MEC 3100 = HVAC Ducting Fresh Air — کانال هوای تازه' + '\n' + 'MEC 3200 = HVAC Ducting SU & RE — کانال رفت و برگشت' + '\n' + 'MEC 4000 = AHU & Fancoil Piping — لوله‌کشی هواساز و فن‌کویل' + '\n' + 'MEC 4100 = DX Piping System — لوله‌کشی DX' + '\n' + 'MEC 5000 = Firebox — جعبه آتش‌نشانی' + '\n' + 'MEC 5100 = Sprinkler — اسپرینکلر' + '\n' + 'MEC 6000 = Smoke Management System — مدیریت دود' + '\n' + 'MEC 7000 = Flow Diagram — فلو دیاگرام' + '\n' + 'MEC 7100 = Equipment Layout — چیدمان تجهیزات' + '\n' + 'MEC 7200 = Equipment Schedule — جدول تجهیزات' + '\n' + 'MEC 7300 = Equipment Weight — وزن تجهیزات' + '\n' + 'MEC 8000 = Detail — جزئیات' + '\n' + 'PLM 0000 = Cover — جلد' + '\n' + 'PLM 0001 = Drawing List — فهرست نقشه‌ها' + '\n' + 'PLM 0020 = General Notes — یادداشت‌های عمومی' + '\n' + 'PLM 1000 = Sewage System — فاضلاب' + '\n' + 'PLM 1100 = Rain Water System — آب باران' + '\n' + 'PLM 2000 = Domestic Water System — آب مصرفی' + '\n' + 'PLM 3000 = Exhaust Air System — تخلیهٔ هوا' + '\n' + 'PLM 3100 = HVAC Ducting Fresh Air — کانال هوای تازه' + '\n' + 'PLM 3200 = HVAC Ducting SU & RE — کانال رفت و برگشت' + '\n' + 'PLM 4000 = AHU & Fancoil Piping — لوله‌کشی هواساز و فن‌کویل' + '\n' + 'PLM 4100 = DX Piping System — لوله‌کشی DX' + '\n' + 'PLM 5000 = Firebox — جعبه آتش‌نشانی' + '\n' + 'PLM 5100 = Sprinkler — اسپرینکلر' + '\n' + 'PLM 6000 = Smoke Management System — مدیریت دود' + '\n' + 'PLM 7000 = Flow Diagram — فلو دیاگرام' + '\n' + 'PLM 7100 = Equipment Layout — چیدمان تجهیزات' + '\n' + 'PLM 7200 = Equipment Schedule — جدول تجهیزات' + '\n' + 'PLM 7300 = Equipment Weight — وزن تجهیزات' + '\n' + 'PLM 8000 = Detail — جزئیات' + '\n' + 'MEP 0000 = Cover — جلد' + '\n' + 'MEP 0001 = Drawing List — فهرست نقشه‌ها' + '\n' + 'MEP 0020 = General Notes — یادداشت‌های عمومی' + '\n' + 'MEP 1000 = Sewage System — فاضلاب' + '\n' + 'MEP 1100 = Rain Water System — آب باران' + '\n' + 'MEP 2000 = Domestic Water System — آب مصرفی' + '\n' + 'MEP 3000 = Exhaust Air System — تخلیهٔ هوا' + '\n' + 'MEP 3100 = HVAC Ducting Fresh Air — کانال هوای تازه' + '\n' + 'MEP 3200 = HVAC Ducting SU & RE — کانال رفت و برگشت' + '\n' + 'MEP 4000 = AHU & Fancoil Piping — لوله‌کشی هواساز و فن‌کویل' + '\n' + 'MEP 4100 = DX Piping System — لوله‌کشی DX' + '\n' + 'MEP 5000 = Firebox — جعبه آتش‌نشانی' + '\n' + 'MEP 5100 = Sprinkler — اسپرینکلر' + '\n' + 'MEP 6000 = Smoke Management System — مدیریت دود' + '\n' + 'MEP 7000 = Flow Diagram — فلو دیاگرام' + '\n' + 'MEP 7100 = Equipment Layout — چیدمان تجهیزات' + '\n' + 'MEP 7200 = Equipment Schedule — جدول تجهیزات' + '\n' + 'MEP 7300 = Equipment Weight — وزن تجهیزات' + '\n' + 'MEP 8000 = Detail — جزئیات'
      }}
  };
  window.__dcCfg = null;
  /* ISATIS: جدول‌های فرم کدینگ + هرچه پروژه افزوده (اجتماع؛ برچسب ذخیره‌شده مقدم) */
  /* «مرحله» مجموعهٔ جایگزین است (RIBA یا فازهای ایران یا فهرست خود پروژه)، نه افزودنی: اگر جدول ذخیره‌شده هیچ‌کدام از کدهای پیش‌فرض را ندارد، همان جدول ذخیره‌شده ملاک است */
  const dcStgPick = (D, S) => { const d = new Set((D || []).map(x => String(x[0]))); return Array.isArray(S) && S.length && !S.some(x => d.has(String(x[0]))) ? S.slice() : null; };
  const dcUnion = (A, B) => { const M = new Map(); (A || []).forEach(x => M.set(String(x[0]), x)); (B || []).forEach(x => M.set(String(x[0]), x)); return Array.from(M.values()); };
  const dcShUnion = (a, b) => { const M = new Map(); String(a || '').split('\n').concat(String(b || '').split('\n')).forEach(l => { const m = /^\s*([A-Za-z]+\s+\d{2,6})\s*=/.exec(l); if(m) M.set(m[1].toUpperCase().replace(/\s+/, ' '), l.trim()); }); return Array.from(M.values()).join('\n'); };
  /* تنظیم کدینگ فقط وقتی window.__dcCfg عوض شود دوباره ساخته می‌شود */
  let dcMemo = {src: undefined, pj: '', v: null};
  function dcCfg(){ const src = window.__dcCfg || null; let pj = ''; try{ pj = localStorage.getItem('siteLogM.project.v1') || ''; }catch(e){}
    if(dcMemo.v && dcMemo.src === src && dcMemo.pj === pj) return dcMemo.v; const v = dcCfgBuild(); v.ver = ++dcVerN; dcMemo = {src, pj, v}; return v; }
  let dcVerN = 0;
  function dcCfgBuild(){ const r = dcCfg0(), c = window.__dcCfg || {};
    if(r.preset === 'isatis' && c.t){ const d = DC_PRESETS.isatis.t; ['bld', 'stg', 'zn', 'lvl', 'dsc', 'typ'].forEach(k => { r.t[k] = (k === 'stg' && dcStgPick(d.stg, c.t.stg)) || dcUnion(d[k], c.t[k]); }); r.t.sh = dcShUnion(d.sh, c.t.sh);
      if(c.pat && c.pat.design && c.pat.design.indexOf('{L}') === -1 && /\{SH\}/.test(c.pat.design)) r.pat.design = c.pat.design.replace('{SH}', '{SH}' + r.sep + '{L}'); }
    /* کاربرد کدینگ در هر بخش سایت (مدیریت سامانه ← کدینگ اسناد): main = استاندارد پایه، iso/isatis = الگوی همان استاندارد، off = بدون کد */
    const U = r.use || {}; Object.keys(U).forEach(k => { const u = U[k]; if(u === 'off'){ r.pat[k] = ''; if(k === 'design') r.tail = ''; } else if(u && u !== 'main' && DC_PRESETS[u]){ r.pat[k] = DC_PRESETS[u].pat[k] || r.pat[k]; if(k === 'design') r.tail = DC_PRESETS[u].tail || ''; } });
    /* هر استاندارد جدول کدهای خودش را دارد (T)؛ فرم‌ها و کدها از جدول همان استانداردی می‌خوانند که «اسناد طراحی» به کار می‌برد (tp) */
    r.T = {}; Object.keys(DC_PRESETS).forEach(pk => { r.T[pk] = pk === r.preset ? r.t : dcTablesFor(pk, (c.tx || {})[pk]); });
    const ud = U.design; r.tp = ud && ud !== 'main' && ud !== 'off' && DC_PRESETS[ud] ? ud : r.preset; r.t = r.T[r.tp];
    return r; }
  function dcTablesFor(pk, saved){ const d = (DC_PRESETS[pk] || {}).t || {}, o = Object.assign({}, d); if(!saved) return o;
    if(pk === 'isatis'){ Object.keys(saved).forEach(k => { o[k] = k === 'sh' ? dcShUnion(d.sh, saved.sh) : (k === 'stg' && dcStgPick(d.stg, saved.stg)) || (Array.isArray(d[k]) ? dcUnion(d[k], saved[k]) : saved[k]); }); return o; }
    return Object.assign(o, saved); }
  /* فقط تفاوت با جدول پیش‌فرض همان استاندارد ذخیره می‌شود (ISATIS)، تا ردیف ذخیره از سقف سرور بزرگ‌تر نشود */
  function dcSlimT(pk, t){ const d = (DC_PRESETS[pk] || {}).t; if(!d || pk !== 'isatis' || !t) return t; const o = Object.assign({}, t);
    ['bld', 'stg', 'zn', 'lvl', 'dsc', 'typ', 'org', 'suit', 'sty'].forEach(k => { if(!Array.isArray(o[k])) return; if(k === 'stg' && !o.stg.some(x => (d.stg || []).some(y => String(y[0]) === String(x[0])))) return; const D = new Map((d[k] || []).map(x => [String(x[0]), String(x[1])])); o[k] = o[k].filter(x => D.get(String(x[0])) !== String(x[1])); if(!o[k].length) delete o[k]; });
    if(typeof o.sh === 'string'){ const D = new Set(String(d.sh || '').split('\n').map(l => l.trim())); o.sh = o.sh.split('\n').map(l => l.trim()).filter(l => l && !D.has(l)).join('\n'); if(!o.sh) delete o.sh; } return o; }
  function dcCfg0(){
    const c = window.__dcCfg || {}, d = DC_PRESETS[c.preset] || DC_PRESETS.iso;
    return {preset: DC_PRESETS[c.preset] ? c.preset : 'iso', prj: c.prj || dcPrjAuto(), org: c.org || '', sep: c.sep || d.sep, na: c.na != null && c.na !== '' ? c.na : d.na, multi: c.multi || d.multi, multiDsc: c.multiDsc || d.multiDsc,
      rev: c.rev || d.rev, shW: +c.shW || d.shW, rvw: Object.assign({}, c.rvw || {}), fin: c.fin === 'emp' ? 'emp' : 'int', cx: Array.isArray(c.cx) ? c.cx.filter(x => x && /^[A-Z]{1,5}$/.test(x.k)) : [], tord: Array.isArray(c.tord) ? c.tord.slice() : [], use: Object.assign({}, c.use || {}), dtCal: c.dtCal === 'en' ? 'en' : 'fa', dtFmt: ['YYMMDD', 'YY-MM-DD', 'YYYYMMDD', 'YYYY-MM-DD'].indexOf(c.dtFmt) !== -1 ? c.dtFmt : 'YYMMDD', dtPre: Object.assign({}, c.dtPre || {}), pat: Object.assign({}, d.pat, c.pat || {}), tail: c.tail != null ? c.tail : d.tail, t: Object.assign({}, d.t, c.t || {}), on: c.on !== false, saved: !!window.__dcCfg};
  }
  function dcPrjAuto(){ try{ const n = String((window.pjCur && window.pjCur().name) || ''); const lat = toEn(n).replace(/[^A-Za-z0-9 ]/g, ' ').trim().split(/\s+/).filter(Boolean); return lat.length ? lat.map(w => w[0]).join('').toUpperCase().slice(0, 6) : 'PRJ'; }catch(e){ return 'PRJ'; } }
  async function dcgLoad(force){ try{ const L = await fxList(DC_K, force); const x = (L || []).find(r => r.id === 'cfg'); if(force && !x && window.__dcCfg && !(L || []).length) return dcCfg(); /* خطای شبکه (فهرست خالی): تنظیم قبلی بماند */ window.__dcCfg = (x && x.o && x.o.v) || null; window.__dcLoaded = true; window.__dcAt = Date.now(); }catch(e){} const r = dcCfg(); try{ dcRefreshForms(); }catch(e){} return r; }
  window.dcgLoad = dcgLoad;
  setTimeout(() => { try{ dcgLoad(); }catch(e){} }, 3500);
  const dcSan = v => toEn(String(v == null ? '' : v)).trim().replace(/[\/\\\s]+/g, '.').replace(/[^A-Za-z0-9._()]/g, '').replace(/^\.+|\.+$/g, '').toUpperCase();
  /* ویرایش: ISO → P01… پیش از تأیید و C01… پس از تأیید (وضعیت A، B یا CR)؛ بقیه طبق قالب (R00، REV00…) */
  function dcRev(v, suit){ const c = dcCfg(), n = parseInt(toEn(String(v == null ? '' : v)).replace(/[^0-9]/g, ''), 10); if(isNaN(n)) return '';
    if(c.rev === 'ISO') return (/^(A|B|CR)/.test(String(suit || '')) ? 'C' : 'P') + String(n + 1).padStart(2, '0');
    const m = /^(\D*)(0+)$/.exec(c.rev) || ['', 'R', '00']; return m[1] + String(n).padStart(m[2].length, '0'); }
  /* تاریخ کد: شمسی یا میلادی، با یا بی جداکننده (۰۵۰۸۲۲ / ۰۵-۰۸-۲۲ / ۱۴۰۵۰۸۲۲ …)؛ ورودی تاریخ شمسی سند */
  function dcDateTok(fa){ const c = dcCfg(); const m = /^(\d{4})\D(\d{1,2})\D(\d{1,2})/.exec(toEn(String(fa || '')).trim()); if(!m) return '';
    let y = +m[1], mo = +m[2], d = +m[3]; if(c.dtCal === 'en'){ try{ const g = j2g(y, mo, d); y = g[0]; mo = g[1]; d = g[2]; }catch(e){ return ''; } }
    const p2 = n => String(n).padStart(2, '0'), Y = /^YYYY/.test(c.dtFmt) ? String(y) : String(y).slice(-2), sp = /-/.test(c.dtFmt) ? '-' : '';
    return Y + sp + p2(mo) + sp + p2(d); }
  window.dcDateTok = dcDateTok;
  function dcTokVal(k, V){ const c = dcCfg();
    if(k === 'P') return dcSan(c.prj); if(k === 'ORG') return dcSan(V.ORG || c.org); if(k === 'REV') return V.__revR ? (function(){ const n = parseInt(toEn(String(V.REV == null ? '' : V.REV)).replace(/[^0-9]/g, ''), 10); return isNaN(n) ? '' : 'R' + String(n).padStart(2, '0'); })() : dcRev(V.REV, V.SUIT);
    if(k === 'SH') return V.SH ? String(dcSan(V.SH)).padStart(c.shW, '0') : '';
    if(k === 'L') return V.L ? String(dcSan(V.L)).padStart(2, '0') : '';
    if(k === 'NO'){ const v = dcSan(V.NO); return /^\d+$/.test(v) && c.preset === 'iso' ? v.padStart(V.__noW || 4, '0') : v; }
    if(k === 'DATE'){ const v = String(V.DATE || ''); return /\d{4}\D\d{1,2}\D\d{1,2}/.test(toEn(v)) ? dcDateTok(v) : dcSan(v); }
    return dcSan(V[k] || ''); }
  /* ساختن کد از الگو. بخش خالی = نشانهٔ «خالی» (ISO: XX). stop: فقط بخش‌های پیش از آن توکن */
  const dcHasBld = () => { try{ return dcTab('bld').length > 0; }catch(e){ return false; } };
  function dcBuild(kind, V, stop, patOverride){
    const c = dcCfg(), pat = String(patOverride != null ? patOverride : (kind in c.pat ? c.pat[kind] : '{P}-{NO}')), out = []; if(!pat) return '';
    for(const seg of pat.split(c.sep)){ if(!seg) continue; if(seg === '{BLD}' && !dcHasBld()) continue;
      if(stop && seg.indexOf('{' + stop + '}') !== -1) break;
      out.push(seg.replace(/\{([A-Z]+)\}/g, (m, k) => dcTokVal(k, V || {}) || c.na)); }
    /* تاریخ در ابتدای کد (اختیاری؛ برای اسناد طراحی نه — شماره‌گذاری شیت‌ها از روی پیشوند کد است) */
    if(patOverride == null && kind !== 'design' && c.dtPre && c.dtPre[kind] && pat.indexOf('{DATE}') === -1){ const dv = dcTokVal('DATE', V || {}); if(dv) out.unshift(dv); }
    return out.join(c.sep);
  }
  window.dcBuild = dcBuild;
  /* نام کامل فایل = شناسه + وضعیت و ویرایش (ISO) */
  function dcFull(kind, V, id){ const c = dcCfg(), base = id || dcBuild(kind, V); if(!c.tail || kind !== 'design') return base; const t = dcBuild(kind, V, null, c.tail); return t ? base + c.sep + t : base; }
  window.dcFull = dcFull;
  window.dcPieces = function(kind, V){ const c = dcCfg(), L = [], pat = String(c.pat[kind] || '') + (kind === 'design' && c.tail ? c.sep + c.tail : '');
    pat.split(c.sep).filter(Boolean).forEach(seg => { const ks = Array.from(seg.matchAll(/\{([A-Z]+)\}/g)).map(m => m[1]); const k = ks[0] || ''; const v = dcBuild(kind, V, null, seg); const ISO_POS = ['پروژه', 'پدیدآورنده', 'حجم / زون', 'تراز', 'نوع اطلاعات', 'نقش', 'شماره']; L.push({k, t: ks.length ? ks.map(x => DC_TOK[x] || x).join(' · ') : (c.preset === 'iso' && ISO_POS[L.length] ? ISO_POS[L.length] : 'ثابت'), v, tail: kind === 'design' && c.tail && c.tail.indexOf(seg) !== -1}); }); return L; };
  /* زون‌ها: جدول تنظیم‌شده + ساختمان‌ها/بلوک‌های پروژه (کد بلوک = کد زون)، بی‌تکرار */
  const dcTab = k => { const L = (dcCfg().t[k] || []); if(k !== 'zn') return L; if((dcCfg().tp || dcCfg().preset) === 'isatis'){ let B0 = []; try{ B0 = window.pjBlocks ? window.pjBlocks() : []; }catch(e){} return B0.length ? B0.map(b => [String(b.c).toUpperCase(), b.n || b.c]) : L; } let B = []; try{ B = window.pjBlocks ? window.pjBlocks() : []; }catch(e){} if(!B.length) return L;
    const have = new Set(L.map(x => String(x[0]).toUpperCase())); return L.concat(B.filter(b => !have.has(String(b.c).toUpperCase())).map(b => [String(b.c).toUpperCase(), b.n || b.c])); };
  /* کد هر عنوان فارسی (دیسیپلین، نوع، وضعیت…) */
  function dcCodeOf(tk, label){ const L = dcTab(tk), s = String(label || '').trim(); if(!s) return ''; const hit = L.find(x => x[1] === s || x[0] === s.toUpperCase() || String(x[1]).split(' — ').some(q => q.trim() === s)) || L.find(x => s && (x[1].indexOf(s) === 0 || s.indexOf(x[1]) === 0)); return hit ? hit[0] : (/^[A-Za-z0-9]+$/.test(s) ? s.toUpperCase() : ''); }
  window.dcCodeOfLb = (tk, lb) => dcCodeOf(tk, lb);
  /* گزینه‌های فرم = گزینه‌های قدیمی + عنوان‌های جدول کدینگ (بی‌تکرار)؛ انتخاب هرکدام همان بخش کد را عوض می‌کند */
  const DC_NONDESIGN = new Set(['K', 'W', 'X', 'Q', 'F', 'T', 'B', 'Z', 'PMO']);
  function dcOptsUnion(old, tk){ const out = (old || []).slice(), seen = new Set(out.map(x => String(x).trim())); (dcTab(tk) || []).forEach(x => { if(tk === 'dsc' && DC_NONDESIGN.has(x[0])) return; const lb = String(x[1] || '').trim(); if(lb && !seen.has(lb)){ seen.add(lb); out.push(lb); } }); return out; }
  window.dcOptsUnion = dcOptsUnion;
  /* تراز: جدول دستی، وگرنه از طبقات پروژه (ISO: ۲ نویسه: 00 همکف، 01…، B1…، RF بام، ZZ چند تراز) */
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
    if(L.length){ let nf = 0; try{ nf = BUILDING.filter(f => f.kind !== 'blk' && parseInt(toEn(String(f.key).split(':').pop()), 10) > 0).length; }catch(e){}
      const N = {FLR: Math.max(nf, 10), TFL: 3, MEZ: 2, SEC: 6}, out = [];
      L.forEach(x => { const m = /^([A-Z]+)\(x\)$/i.exec(String(x[0])); if(!m){ out.push(x); return; } const b = m[1].toUpperCase(), n = N[b] || 5; for(let i = 1; i <= n; i++) out.push([b + i, String(x[1]) + ' ' + toFa(i)]); });
      return out; } const iso = dcCfg().preset === 'iso', out = [];
    try{ BUILDING.forEach(f => { if(f.kind === 'blk') return; const k = f.blk && String(f.key).indexOf(':') !== -1 ? String(f.key).split(':')[1] : String(f.key), n = parseInt(toEn(k), 10), lb = f.blk ? String(f.label || k).replace(/^.*?·\s*/, '') : (f.label || k); let code = '';
      if(/بام|roof/i.test(lb) || f.kind === 'roof') code = iso ? 'RF' : 'RF'; else if(!isNaN(n) && n < 0) code = 'B' + Math.abs(n); else if(n === 0 || /همکف/.test(lb)) code = iso ? '00' : 'GRD'; else if(!isNaN(n)) code = iso ? String(n).padStart(2, '0') : 'FL' + String(n).padStart(2, '0'); else code = dcSan(k).slice(0, iso ? 2 : 5);
      if(code && !out.some(x => x[0] === code)) out.push([code, lb, k]); }); }catch(e){}
    return out.concat(iso ? [['FD', 'فونداسیون'], ['ZZ', 'چند تراز / کل ساختمان']] : [['FND', 'فونداسیون'], ['SIT', 'سایت و محوطه'], ['TFL', 'طبقات تیپ / چند طبقه'], ['ALL', 'کل ساختمان']]); }
  function dcLvlOfFloor(fv){ const c = dcCfg(), s = String(fv || '').trim(); if(!s) return ''; const ks = s === 'ALL' ? ['', ''] : s.split(/[,،]/).map(x => x.trim()).filter(Boolean); if(ks.length > 1) return c.multi; for(let i = 0; i < ks.length; i++){ if(ks[i].indexOf(':') !== -1) ks[i] = ks[i].split(':')[1]; } if(ks[0] === '*') return c.multi; const L = dcLvlList(); const hit = L.find(x => x[2] === ks[0] || x[1] === ks[0] || x[0] === ks[0]); return hit ? hit[0] : ''; }
  function dcShIdx(dsc){ const out = []; String(dcCfg().t.sh || '').split('\n').forEach(l => { const m = /^\s*([A-Za-z]+)\s+(\d{2,6})\s*=\s*(.+)$/.exec(l); if(m && (!dsc || m[1].toUpperCase() === dsc)) out.push([m[2], m[3].trim(), m[1].toUpperCase()]); }); return out; }
  /* کد اسناد غیرطراحی: مستقیم از فیلدهای خود سند */
  function dcVals(kind, r){
    const d = String(toEn(pick(r, AD.date) || pick(r, AD.lDate) || pick(r, AD.mMeet) || pick(r, AD.sDate) || pick(r, AD.cDate) || '')).replace(/[^0-9]/g, '').slice(2, 8);
    const dFull = String(pick(r, AD.date) || pick(r, AD.lDate) || pick(r, AD.mMeet) || pick(r, AD.sDate) || pick(r, AD.cDate) || '');
    if(kind === 'contract') return {NO: pick(r, AD.cNo), ADD: pick(r, AD.cAdd) ? 'A' + dcSan(pick(r, AD.cAdd)) : '', DATE: dFull || d};
    if(kind === 'statement') return {NO: pick(r, AD.sNo), CNO: pick(r, AD.sCno), STY: dcCodeOf('sty', pick(r, AD.sType)), REV: pick(r, AD.sRev) || '0', DATE: dFull || d, __noW: 2, __revR: dcCfg().rev === 'ISO'};
    if(kind === 'letter') return {NO: pick(r, AD.lNo) || d, DATE: dFull || d};
    if(kind === 'minute') return {NO: pick(r, AD.mId) || pick(r, AD.mIdx), DATE: dFull || d};
    return {};
  }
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
    const P = (rec && rec.p) || {};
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
            if(k === 'L') return '<label class="dc-s" data-tk="L"><u>شمارهٔ برگ<em class="en" dir="ltr">Sheet</em></u><span class="dc-sh"><input type="text" data-dcp="L" dir="ltr" inputmode="numeric" value="' + esc(P.L || '') + '" placeholder="خودکار" autocomplete="off"><button type="button" class="trc-nx" data-dcnextl title="برگ بعدی همین نقشه (Next sheet)" aria-label="برگ بعدی">↻</button></span></label>';
            if(k === 'SH') return '<label class="dc-s dc-ser" hidden><u>نوع نقشه در رشته<em class="en" dir="ltr">Sheet series</em></u><select data-dcser></select></label>'
              + '<label class="dc-s" data-tk="SH"><u>شماره<em class="en" dir="ltr">Number</em></u><span class="dc-sh"><input type="text" data-dcp="SH" dir="ltr" inputmode="numeric" value="' + esc(P.SH || '') + '" list="' + dlId + '" placeholder="خودکار" autocomplete="off"><button type="button" class="trc-nx" data-dcnext title="اولین شمارهٔ آزاد همین دسته (Next available number)" aria-label="شمارهٔ بعدی">↻</button></span></label>';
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
  /* ردیف‌ها ← textarea پنهان (منبع read) */
  const dcRowsSync = tb => { const ta = tb.querySelector('textarea'); ta.value = Array.from(tb.querySelectorAll('.dc-r')).map(r => [r.querySelector('.dc-rc').value.trim(), r.querySelector('.dc-rt').value.trim()]).filter(x => x[0] && x[1]).map(x => x[0] + ' = ' + x[1]).join('\n');
    const n = tb.querySelector('.dc-tbh em'); if(n) n.textContent = toFa(dcRowsOf(ta.value).length); };
  /* textarea ← ردیف‌ها (پس از RIBA، ساختن تراز یا ورود اکسل) */
  const dcRowsPaint = (ta, adm) => { const tb = ta.closest('.dc-tb'); if(!tb) return; const R = dcRowsOf(ta.value); tb.querySelector('.dc-rows').innerHTML = R.map(r => dcRowHtml(r, adm)).join(''); const n = tb.querySelector('.dc-tbh em'); if(n) n.textContent = toFa(R.length); };
  window.dcgOpen = function(){
    let adm = false; try{ adm = isAdminUser(); }catch(e){}
    const ro = adm ? '' : ' readonly', dis = adm ? '' : ' disabled';
    const paint = c => {
      const TT = c.T || {[c.preset]: c.t};
      const tbP = pk => { const T = TT[pk] || {}, at = pk === c.preset ? 'data-dct="' : 'data-dctx="' + pk + ':';
        return ([k, lb, hIso, hAll, cxk]) => { const txt = k === 'sh' ? (T.sh || '') : dcTxt(T[k]), R = dcRowsOf(txt);
          return '<div class="dc-tb' + (cxk ? ' cx' : '') + '" data-dctb="' + k + '"><div class="dc-tbh">' + (adm ? '<span class="dc-tdg" draggable="true" title="جابه‌جایی جدول">⠿</span>' : '') + '<b>' + lb + (cxk ? ' <code dir="ltr">{' + cxk + '}</code>' : '') + '</b><em>' + toFa(R.length) + '</em>' + (cxk && adm ? '<button type="button" class="dc-cxdel" data-cxdel="' + cxk + '" title="حذف این بخش">حذف بخش</button>' : '') + '</div><small>' + (pk === 'iso' ? hIso : hAll) + '</small>'
            + dcAutoHtml(k, adm) + '<textarea ' + at + k + '" hidden>' + esc(txt) + '</textarea>' + (k === 'zn' || k === 'lvl' ? '<u class="dc-man">کدهای دستی (اضافه بر خودکار)</u>' : '') + '<div class="dc-rows">' + R.map(r => dcRowHtml(r, adm)).join('') + '</div>'
            + (adm ? '<button type="button" class="dc-radd" data-dcradd="1">+ افزودن کد</button>' : '') + '</div>'; }; };
      const tbs = pk => { const tb = tbP(pk), O = c.tord || [], ix = k => { const i = O.indexOf(k); return i === -1 ? 999 : i; }; return dcTblAll(c.cx).map((x, i) => [x, i]).sort((a, b) => (ix(a[0][0]) - ix(b[0][0])) || (a[1] - b[1])).map(a => tb(a[0])).join(''); };
      const tpNow = c.tp || c.preset, tpShow = dcTpShow && TT[dcTpShow] ? dcTpShow : tpNow;
      const NAV = [['std', 'استاندارد و پایه'], ['use', 'کاربرد در بخش‌ها'], ['pat', 'قالب کدها'], ['tab', 'جدول کدها'], ['prj', 'مراحل و بلوک‌ها']];
      return '<div class="dc-set"><div class="dc-top"><nav class="dc-nav" role="tablist">' + NAV.map(x => '<button type="button" role="tab" data-dcnav="' + x[0] + '"' + (x[0] === dcPane ? ' class="on" aria-selected="true"' : '') + '>' + x[1] + '</button>').join('') + '</nav>'
      + '<div class="dc-live"><small>نمونهٔ کد نقشه</small><code dir="ltr" data-dcex="design">' + esc(dcFull('design', DC_EX.design)) + '</code></div></div>'
      + '<section class="dc-p" data-dcp="std"><h4>استاندارد پایه</h4><div class="dc-pre">' + Object.keys(DC_PRESETS).map(k => '<button type="button" class="dc-pb' + (c.preset === k ? ' on' : '') + '" data-dcpre="' + k + '"' + dis + '><b>' + esc(DC_PRESETS[k].nm) + '</b><small dir="ltr">' + esc(dcBuild('design', DC_EX.design, null, DC_PRESETS[k].pat.design).replace(/^[^-]+/, 'PRJ')) + '</small></button>').join('') + '</div>'
      + '<p class="dc-tk">' + (c.preset === 'iso' ? 'ISO 19650: شناسه = پروژه-پدیدآورنده-حجم-تراز-نوع-نقش-شماره. وضعیت (S0 کار در جریان، S1 هماهنگی، S2 اطلاع، S3 بررسی و نظر، S4 تأیید مرحله، A تأییدشده، B تأیید با نظر، CR چون‌ساخت) و ویرایش (P01 پیش از تأیید، C01 پس از تأیید) کنار شناسه می‌آیند. ZZ = چند/همه، XX = هیچ.' : 'کدینگ نمونهٔ پروژه: همهٔ بخش‌ها و ویرایش در خود کد.') + '</p></section>'
      + (function(){ const K = [['design', 'اسناد و نقشه‌های طراحی'], ['trn', 'ترانسمیتال'], ['letter', 'نامه‌ها'], ['statement', 'صورت وضعیت'], ['contract', 'قراردادها'], ['minute', 'صورتجلسه'], ['sub', 'سابمیتال (تأیید مصالح)'], ['rfi', 'استعلام فنی (RFI)']], U = c.use || {};
          const O = [['main', 'استاندارد پایهٔ پروژه']].concat(Object.keys(DC_PRESETS).map(k => [k, DC_PRESETS[k].nm])).concat([['off', 'بدون کدینگ (شمارهٔ دستی)']]);
          return '<section class="dc-p" data-dcp="use"><label class="dc-fn"><span><b>تغییر نام فایل‌های پیوست به کد سند</b><small>روشن: فایل‌هایی که در فرم هر سند بارگذاری می‌شوند نام همان کد را می‌گیرند (کد، کد-۰۲ …). خاموش: نام اصلی فایل می‌ماند.</small></span><span class="rl-sw"><input type="checkbox" data-dcc="on"' + (c.on && c.saved ? ' checked' : '') + dis + '><i></i></span></label>'
            + '<h4>کاربرد کدینگ در بخش‌های سایت</h4><p class="dc-tk">برای هر بخش مشخص کنید از کدام کدینگ استفاده شود؛ همهٔ فرم‌ها، ترانسمیتال، فهرست‌ها و نام فایل‌ها از همین تنظیم پیروی می‌کنند.</p><div class="dc-use">'
            + K.map(([k, t]) => { const u = U[k] || 'main', pat = u === 'off' ? '' : (u === 'main' ? String((c.pat || {})[k] || '') : String((DC_PRESETS[u].pat || {})[k] || ''));
                return '<label class="dc-ur"><b>' + t + '</b><select data-dcuse="' + k + '"' + dis + '>' + O.map(x => '<option value="' + x[0] + '"' + (x[0] === u ? ' selected' : '') + '>' + esc(x[1]) + '</option>').join('') + '</select><code dir="ltr">' + esc(pat || '—') + '</code></label>'; }).join('') + '</div></section>'; })()
      + '<section class="dc-p" data-dcp="std"><h4>پایه</h4><div class="dc-row">'
      + '<label><u>کد پروژه</u><input type="text" data-dcc="prj" dir="ltr" value="' + esc(c.prj) + '" placeholder="۲ تا ۶ نویسه، مثلاً SBM"' + ro + '></label>'
      + '<label><u>پدیدآورندهٔ پیش‌فرض (سازمان ما)</u><input type="text" data-dcc="org" dir="ltr" value="' + esc(c.org) + '" placeholder="۳ تا ۶ نویسه"' + ro + '></label>'
      + '<label><u>جداکننده</u><select data-dcc="sep"' + dis + '>' + ['-', '_', '.'].map(x => '<option' + (x === c.sep ? ' selected' : '') + '>' + x + '</option>').join('') + '</select></label>'
      + '<label><u>نشانهٔ بخش خالی</u><select data-dcc="na"' + dis + '>' + ['XX', 'NA', '00', '-'].map(x => '<option' + (x === c.na ? ' selected' : '') + '>' + x + '</option>').join('') + '</select></label>'
      + '<label><u>چند تراز / همه</u><input type="text" data-dcc="multi" dir="ltr" value="' + esc(c.multi) + '"' + ro + '></label>'
      + '<label><u>چند رشته</u><input type="text" data-dcc="multiDsc" dir="ltr" value="' + esc(c.multiDsc) + '"' + ro + '></label>'
      + '<label><u>قالب ویرایش</u><select data-dcc="rev"' + dis + '>' + [['ISO', 'P01 / C01 (ISO)'], ['R00', 'R00'], ['R0', 'R0'], ['REV00', 'REV00'], ['00', '00']].map(x => '<option value="' + x[0] + '"' + (x[0] === c.rev ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select></label>'
      + '<label><u>رقم شماره</u><select data-dcc="shW"' + dis + '>' + [3, 4, 5, 6].map(x => '<option' + (x === c.shW ? ' selected' : '') + '>' + x + '</option>').join('') + '</select></label>'
      + '</div></section>'
      + (function(){ const L = (c.t.stg || []).map(x => String(x[0])), iran = L.some(x => /^F\d$/.test(x)), riba = !iran && L.some(x => /^\d$/.test(x));
          let ph = ''; try{ ph = window.__pjPhase || ''; }catch(e){} const PH = {design1: 'طراحی فاز ۱', design2: 'طراحی فاز ۲', build: 'اجرا', finish: 'نازک‌کاری و تکمیل', handover: 'تحویل'};
          const keep = window.__dcCfg; window.__dcCfg = c; let auto = ''; try{ auto = dcStgOfProject(); }catch(e){} window.__dcCfg = keep;
          let B = []; try{ B = window.pjBlocks ? window.pjBlocks() : []; }catch(e){}
          const zn = (c.t.zn || []).filter(x => x[0] !== c.multi);
          return '<section class="dc-p" data-dcp="prj"><h4>مرحله و فاز طراحی</h4><div class="dc-pre dc-stgs">'
            + '<button type="button" class="dc-pb' + (iran ? ' on' : '') + '" data-dcstg="iran"' + dis + '><b>فازهای ایران</b><small>فاز ۰ مطالعات · فاز ۱ مقدماتی · فاز ۲ تفصیلی و اجرایی · فاز ۳ نظارت · چون‌ساخت</small></button>'
            + '<button type="button" class="dc-pb' + (riba ? ' on' : '') + '" data-dcstg="riba"' + dis + '><b>RIBA Plan of Work</b><small>۰ راهبرد تا ۷ بهره‌برداری (استاندارد بریتانیا)</small></button></div>'
            + '<p class="dc-tk">مرحلهٔ پروژه: <b>' + esc(PH[ph] || 'تعیین نشده') + '</b>' + (auto ? ' ← کد مرحلهٔ سندهای تازه: <code dir="ltr">' + esc(auto) + '</code> (در فرم سند قابل تغییر است)' : '') + '. کد مرحله با <code>{STG}</code> در قالب می‌آید؛ اگر قالب شما مرحله ندارد، آن را به قالب «سند طراحی» اضافه کنید.</p></section>'
            + '<section class="dc-p" data-dcp="prj"><h4>ساختمان‌ها و بلوک‌ها (حجم / زون)</h4>'
            + (B.length ? '<div class="dc-blks">' + B.map(b => '<span><code dir="ltr">' + esc(String(b.c).toUpperCase()) + '</code>' + esc(b.n || b.c) + (b.use ? '<small>' + esc(b.use) + '</small>' : '') + '</span>').join('') + '</div>' : '<p class="dc-tk">پروژه تک‌ساختمان است؛ در کد، حجم/زون <code dir="ltr">' + esc(c.multi) + '</code> (همه) می‌آید.</p>')
            + (zn.length ? '<p class="dc-tk">زون‌های دستی جدول کدها: ' + zn.map(x => '<code dir="ltr">' + esc(x[0]) + '</code> ' + esc(x[1])).join(' · ') + '</p>' : '')
            + '<p class="dc-tk">کد هر بلوک با <code>{Z}</code> در کد سند می‌آید و با انتخاب طبقه/محل در فرم سند خودکار پر می‌شود (مثلاً <code dir="ltr">' + esc((c.prj || 'PRJ') + c.sep + 'ISA' + c.sep + (B[0] ? String(B[0].c).toUpperCase() : 'RB') + c.sep + '03' + c.sep + 'DR') + '…</code>).</p>'
            + (adm ? '<div class="dc-save" style="justify-content:flex-start"><button type="button" class="pj-sec" data-spblkmgr="1">' + (B.length ? 'ویرایش ساختمان‌ها و بلوک‌ها' : '+ تعریف ساختمان‌ها و بلوک‌ها') + '</button></div>' : '') + '</section>'; })()
      + '<section class="dc-p" data-dcp="pat"><h4>قالب کد هر نوع سند</h4><p class="dc-tk">روی هر بخش بزنید تا در قالبی که مکان‌نما در آن است اضافه شود؛ نمونهٔ کد کنار هر قالب زنده به‌روز می‌شود.</p>'
      + (adm ? '<div class="dc-xl"><button type="button" class="mini" data-dcpout="1">خروجی اکسل قالب‌ها</button><label class="mini dc-xin">ورود از اکسل<input type="file" accept=".xlsx,.xls,.csv" data-dcpin="1" hidden></label><small>ستون‌ها: کلید، نوع سند، قالب</small></div>' : '')
      + '<div class="dc-toks">' + (function(){ const TK = dcTokAll(c.cx); return Object.keys(TK).map(k => '<button type="button" data-dctok="' + k + '"' + dis + '><code dir="ltr">{' + k + '}</code>' + esc(TK[k]) + '</button>').join(''); })() + '</div>'
      + (adm ? '<div class="dc-cxadd dc-cxp"><b>بخش دلخواه</b><input type="text" data-cxk dir="ltr" maxlength="5" placeholder="کلید لاتین، مثلاً PH"><input type="text" data-cxt placeholder="عنوان، مثلاً فاز اجرا"><button type="button" class="mini go" data-cxadd="1">افزودن بخش</button><small>بعد از افزودن، کدهای آن را در «جدول کدها» بنویسید و {کلید} را در هر قالب بگذارید. متن ثابت را هم می‌شود مستقیم در قالب نوشت.</small></div>' : '')
      + '<div class="dc-dt"><div class="dc-dth"><b>تاریخ در ابتدای کد</b><small>اختیاری؛ مثل <code dir="ltr">' + esc(dcDateTok('1405/08/22')) + c.sep + '…</code> از تاریخ خود سند. برای اسناد طراحی نیست: شماره‌گذاری خودکار شیت‌ها از ابتدای کد است و در ISO 19650 تاریخ جزو ویرایش است، نه شناسه.</small></div>'
      +   '<div class="dc-dtr"><label><u>تقویم</u><select data-dcc="dtCal"' + dis + '><option value="fa"' + (c.dtCal !== 'en' ? ' selected' : '') + '>شمسی</option><option value="en"' + (c.dtCal === 'en' ? ' selected' : '') + '>میلادی</option></select></label>'
      +   '<label><u>شکل</u><select data-dcc="dtFmt"' + dis + '>' + [['YYMMDD', '050822'], ['YY-MM-DD', '05-08-22'], ['YYYYMMDD', '14050822'], ['YYYY-MM-DD', '1405-08-22']].map(x => '<option value="' + x[0] + '"' + (c.dtFmt === x[0] ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select></label></div>'
      +   '<div class="dc-dtk">' + DC_KINDS.filter(([k]) => k !== 'design').map(([k, t]) => '<label class="dc-dtc"><input type="checkbox" data-dcdt="' + k + '"' + (c.dtPre && c.dtPre[k] ? ' checked' : '') + dis + '><span>' + t + '</span></label>').join('') + '<label class="dc-dtc off" title="برای اسناد طراحی نیست"><input type="checkbox" disabled><span>سند طراحی</span></label></div></div>'
      + '<div class="dc-pt"><div class="dc-pth"><span>نوع سند</span><span>قالب</span><span>نمونه</span></div>'
      + DC_KINDS.map(([k, t]) => '<div class="dc-pr"><b>' + t + '</b><input type="text" dir="ltr" data-dcpat="' + k + '" value="' + esc(c.pat[k] || '') + '"' + ro + '><code class="dc-ex" data-dcex="' + k + '" dir="ltr">' + esc(dcFull(k, DC_EX[k] || {})) + '</code></div>').join('')
      + '<div class="dc-pr"><b>وضعیت و ویرایش<small>کنار شناسهٔ سند طراحی</small></b><input type="text" dir="ltr" data-dcc="tail" value="' + esc(c.tail || '') + '" placeholder="خالی = ندارد"' + ro + '><code class="dc-ex" dir="ltr">' + esc(c.tail ? dcBuild('design', DC_EX.design, null, c.tail) : '—') + '</code></div></div></section>'
      + '<section class="dc-p" data-dcp="tab"><h4>جدول کدها</h4><p class="dc-tk">هر خط: <code>کد = عنوان</code>. عنوان‌ها همان گزینه‌های فرم‌اند (نوع سند، رشته، وضعیت، طراح) و با انتخاب هرکدام کد همان بخش عوض می‌شود. چند عنوان می‌توانند یک کد داشته باشند.</p></p>'
      + (adm ? '<div class="dc-xl"><button type="button" class="mini" data-dcxout="1">خروجی اکسل جدول‌ها</button><label class="mini dc-xin">ورود از اکسل<input type="file" accept=".xlsx,.xls,.csv" data-dcxin="1" hidden></label><small>هر جدول یک برگه با ستون‌های «کد» و «عنوان»</small></div>' : '')
      + '<div class="dc-tpsw" role="tablist">' + Object.keys(DC_PRESETS).map(pk => '<button type="button" data-dctp="' + pk + '"' + (pk === tpShow ? ' class="on"' : '') + '><b>' + esc(DC_PRESETS[pk].nm) + '</b><small>' + (pk === tpNow ? 'فرم‌های طراحی از این جدول' : pk === c.preset ? 'استاندارد پایه' : 'برای بخش‌هایی که این استاندارد را دارند') + '</small></button>').join('') + '</div>'
      + Object.keys(DC_PRESETS).map(pk => '<div class="dc-tbs" data-tp="' + pk + '"' + (pk === tpShow ? '' : ' hidden') + '>' + tbs(pk) + '</div>').join('')
      + '<p class="dc-tk">بخش دلخواه تازه از «قالب کدها ← بخش دلخواه» اضافه می‌شود و جدولش همین‌جا می‌آید.</p>'
      + '</section>'
      + (adm ? '<div class="dc-save dc-foot"><button type="button" class="pj-pri" data-dcsave>ذخیرهٔ کدینگ</button></div>' : '<p class="dc-tk dc-foot">فقط مدیر سامانه کدینگ را تغییر می‌دهد.</p>')
      + '</div>'; };
    let dcCxCur = (dcCfg().cx || []).slice();
    const repaint = () => { const cur = read(), keep = window.__dcCfg; window.__dcCfg = Object.assign({}, keep || {}, cur); body().innerHTML = paint(dcCfg()); window.__dcCfg = keep; pane(dcPane); };
    const m = fxModal('dcM', 'سیستم کدینگ اسناد', 'شناسهٔ یکتای هر سند و نام فایل‌ها؛ همهٔ فرم‌ها، ترانسمیتال و نام فایل‌ها از همین‌جا پیروی می‌کنند', paint(dcCfg()), true);
    const pane = k => { dcPane = k; m.querySelectorAll('[data-dcnav]').forEach(b => { const on = b.dataset.dcnav === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); }); m.querySelector('.dc-set').dataset.pane = k; };
    pane(dcPane);
    const body = () => m.querySelector('.dc-set').parentElement;
    /* ISATIS: فقط افزوده‌ها/تغییرهای پروژه ذخیره می‌شود (جدول‌های فرم در کد است) تا ردیف ذخیره از سقف سرور بزرگ‌تر نشود */
    const slim = o => { try{ if(o.tx) Object.keys(o.tx).forEach(pk => { o.tx[pk] = dcSlimT(pk, o.tx[pk]); }); }catch(e){} try{ const d = (DC_PRESETS[o.preset] || {}).t; if(!d || o.preset !== 'isatis') return o; ['bld', 'stg', 'zn', 'lvl', 'dsc', 'typ', 'org', 'suit', 'sty'].forEach(k => { if(!Array.isArray(o.t[k])) return; const D = new Map((d[k] || []).map(x => [String(x[0]), String(x[1])])); o.t[k] = o.t[k].filter(x => D.get(String(x[0])) !== String(x[1])); if(!o.t[k].length) delete o.t[k]; });
        if(typeof o.t.sh === 'string'){ const D = new Set(String(d.sh || '').split('\n').map(l => l.trim())); o.t.sh = o.t.sh.split('\n').map(l => l.trim()).filter(l => l && !D.has(l)).join('\n'); if(!o.t.sh) delete o.t.sh; } }catch(e){} return o; };
    const read = () => { const o = {preset: (m.querySelector('.dc-pb.on') || {dataset: {}}).dataset.dcpre || 'iso'}; m.querySelectorAll('[data-dcc]').forEach(e => { o[e.dataset.dcc] = e.type === 'checkbox' ? e.checked : e.value.trim(); }); o.shW = +o.shW || 4; o.cx = dcCxCur.slice(); o.dtPre = {}; m.querySelectorAll('[data-dcdt]').forEach(e => { if(e.checked) o.dtPre[e.dataset.dcdt] = 1; }); o.tord = Array.from((m.querySelector('.dc-tbs:not([hidden])') || m).querySelectorAll('.dc-tb[data-dctb]')).map(x => x.dataset.dctb); const old = window.__dcCfg || {}; if(old.rvw) o.rvw = old.rvw; if(old.fin) o.fin = old.fin; o.use = {}; m.querySelectorAll('[data-dcuse]').forEach(e => { if(e.value && e.value !== 'main') o.use[e.dataset.dcuse] = e.value; }); o.pat = {}; m.querySelectorAll('[data-dcpat]').forEach(e => { o.pat[e.dataset.dcpat] = e.value.trim(); }); o.t = {}; m.querySelectorAll('[data-dct]').forEach(e => { o.t[e.dataset.dct] = e.dataset.dct === 'sh' ? e.value : dcParse(e.value); });
      o.tx = {}; m.querySelectorAll('[data-dctx]').forEach(e => { const [pk, k] = e.dataset.dctx.split(':'); (o.tx[pk] = o.tx[pk] || {})[k] = k === 'sh' ? e.value : dcParse(e.value); }); return o; };
    const exUpd = () => { const keep = window.__dcCfg; window.__dcCfg = read(); m.querySelectorAll('[data-dcex]').forEach(e => { e.textContent = dcFull(e.dataset.dcex, DC_EX[e.dataset.dcex] || {}); }); window.__dcCfg = keep; };
    m.addEventListener('input', e => { const tb = e.target.closest && e.target.closest('.dc-tb'); if(tb && e.target.closest('.dc-r')) dcRowsSync(tb); }, true);
    m.addEventListener('input', exUpd); m.addEventListener('change', exUpd);
    const visTbs = () => m.querySelector('.dc-tbs:not([hidden])');
    /* جابه‌جایی ردیف با کشیدن: در همان جدول، به جدول دیگر، یا روی استاندارد دیگر (کپی) */
    /* جابه‌جایی خود جدول‌ها با کشیدن دستهٔ ⠿؛ ترتیب برای همهٔ استانداردها یکی است و با کدینگ ذخیره می‌شود */
    let drgT = null;
    m.addEventListener('dragstart', e => { const h = e.target.closest && e.target.closest('.dc-tdg'); if(!h) return; e.stopPropagation(); drgT = h.closest('.dc-tb'); drgT.classList.add('drg'); try{ e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', 'dct'); }catch(er){} }, true);
    m.addEventListener('dragover', e => { if(!drgT) return; const t = e.target.closest && e.target.closest('.dc-tb'); if(!t || t === drgT || t.parentNode !== drgT.parentNode) { if(t === drgT) e.preventDefault(); return; } e.preventDefault(); e.stopPropagation();
      const r = t.getBoundingClientRect(), before = (e.clientY < r.top + r.height / 2 && Math.abs(e.clientY - (r.top + r.height / 2)) > r.height / 4) || (e.clientX > r.left + r.width / 2); t.parentNode.insertBefore(drgT, before ? t : t.nextSibling); }, true);
    m.addEventListener('drop', e => { if(!drgT) return; e.preventDefault(); e.stopPropagation(); }, true);
    m.addEventListener('dragend', () => { if(!drgT) return; drgT.classList.remove('drg'); const O = Array.from(drgT.parentNode.querySelectorAll(':scope > .dc-tb')).map(x => x.dataset.dctb);
      m.querySelectorAll('.dc-tbs[data-tp]').forEach(G => { if(G === drgT.parentNode) return; O.forEach(k => { const el = G.querySelector(':scope > [data-dctb="' + k + '"]'); if(el) G.appendChild(el); }); }); drgT = null; exUpd(); }, true);
    let drg = null;
    m.addEventListener('dragstart', e => { const h = e.target.closest && e.target.closest('.dc-dg'); if(!h) return; drg = h.closest('.dc-r'); drg.classList.add('drg'); try{ e.dataTransfer.effectAllowed = 'copyMove'; e.dataTransfer.setData('text/plain', 'dc'); e.dataTransfer.setDragImage(drg, 20, 16); }catch(er){} });
    m.addEventListener('dragend', () => { if(drg) drg.classList.remove('drg'); drg = null; m.querySelectorAll('.dc-ov').forEach(x => x.classList.remove('dc-ov')); });
    m.addEventListener('dragover', e => { if(!drg) return; const sw = e.target.closest('[data-dctp]'), rw = e.target.closest('.dc-r'), box = e.target.closest('.dc-tb');
      if(!(sw && !sw.classList.contains('on')) && !rw && !box) return; e.preventDefault(); m.querySelectorAll('.dc-ov').forEach(x => x.classList.remove('dc-ov')); (sw || box).classList.add('dc-ov');
      if(rw && rw !== drg && !sw){ const r = rw.getBoundingClientRect(); rw.parentNode.insertBefore(drg, e.clientY > r.top + r.height / 2 ? rw.nextSibling : rw); } else if(box && !rw && !sw){ const L = box.querySelector('.dc-rows'); if(drg.parentNode !== L) L.appendChild(drg); } });
    m.addEventListener('drop', e => { if(!drg) return; e.preventDefault(); const sw = e.target.closest('[data-dctp]');
      if(sw && !sw.classList.contains('on')){ const k = drg.closest('.dc-tb').dataset.dctb, G = m.querySelector('.dc-tbs[data-tp="' + sw.dataset.dctp + '"]'), tb = G && G.querySelector('[data-dctb="' + k + '"]');
        const code = drg.querySelector('.dc-rc').value.trim(), title = drg.querySelector('.dc-rt').value.trim(); if(!tb || !code) return;
        const ex = Array.from(tb.querySelectorAll('.dc-r')).find(r => r.querySelector('.dc-rc').value.trim() === code); if(ex) ex.querySelector('.dc-rt').value = title; else tb.querySelector('.dc-rows').insertAdjacentHTML('beforeend', dcRowHtml([code, title], adm));
        dcRowsSync(tb); shrToast('«' + code + '» در ' + DC_PRESETS[sw.dataset.dctp].nm + ' کپی شد'); return; }
      m.querySelectorAll('.dc-tbs .dc-tb').forEach(dcRowsSync); exUpd(); });
    m.addEventListener('focusin', e => { if(e.target.matches && e.target.matches('[data-dcpat], [data-dcc="tail"]')) dcPatLast = e.target; });
    m.addEventListener('change', async e => { const fp = e.target.closest && e.target.closest('[data-dcpin]'); if(!fp || !fp.files || !fp.files[0]) return;
      try{ await window.dcXlsxReady(); const wb = XLSX.read(await fp.files[0].arrayBuffer(), {type: 'array'}), ws = wb.Sheets[wb.SheetNames[0]]; let n = 0;
        XLSX.utils.sheet_to_json(ws, {header: 1, defval: ''}).slice(1).forEach(r => { const k = String(r[0] || '').trim(), v = String(r[2] || '').trim(); const inp = k === 'tail' ? m.querySelector('[data-dcc="tail"]') : (DC_KINDS.some(x => x[0] === k) ? m.querySelector('[data-dcpat="' + k + '"]') : null); if(inp){ inp.value = v; n++; } });
        exUpd(); shrToast(n ? toFa(n) + ' قالب از اکسل آمد؛ برای ثبت «ذخیرهٔ کدینگ» را بزنید' : 'ردیفی با کلید نوع سند پیدا نشد'); }catch(er){ showDialog('err', 'اکسل خوانده نشد', friendlyErr(er)); } finally{ fp.value = ''; } });
    m.addEventListener('change', async e => { const fi = e.target.closest && e.target.closest('[data-dcxin]'); if(!fi || !fi.files || !fi.files[0]) return;
      try{ await window.dcXlsxReady(); const wb = XLSX.read(await fi.files[0].arrayBuffer(), {type: 'array'}); let n = 0; const G = visTbs();
        wb.SheetNames.forEach(sn => { const def = dcTblAll(dcCxCur).find(x => x[1] === sn.trim() || x[0] === sn.trim().toLowerCase()); if(!def) return; const ta = G.querySelector('[data-dctb="' + def[0] + '"] textarea'); if(!ta) return;
          const rows = XLSX.utils.sheet_to_json(wb.Sheets[sn], {header: 1, defval: ''}).slice(1).map(r => [String(r[0] || '').trim(), String(r[1] || '').trim()]).filter(r => r[0] && r[1]);
          ta.value = rows.map(r => r[0] + ' = ' + r[1]).join('\n'); dcRowsPaint(ta, adm); n++; });
        exUpd(); shrToast(n ? toFa(n) + ' جدول از اکسل آمد؛ برای ثبت «ذخیرهٔ کدینگ» را بزنید' : 'برگه‌ای با نام جدول‌ها پیدا نشد'); }
      catch(er){ showDialog('err', 'اکسل خوانده نشد', friendlyErr(er)); } finally{ fi.value = ''; } });
    m.addEventListener('click', async e => {
      const nv = e.target.closest('[data-dcnav]'); if(nv){ pane(nv.dataset.dcnav); return; }
      const tk = e.target.closest('[data-dctok]'); if(tk){ const inp = dcPatLast && m.contains(dcPatLast) ? dcPatLast : m.querySelector('[data-dcpat="design"]'); if(!inp || inp.readOnly) return; const v = '{' + tk.dataset.dctok + '}', a = inp.selectionStart != null ? inp.selectionStart : inp.value.length, z = inp.selectionEnd != null ? inp.selectionEnd : a;
        const sep = (m.querySelector('[data-dcc="sep"]') || {}).value || '-', pre = inp.value.slice(0, a), post = inp.value.slice(z), ins = (pre && !pre.endsWith(sep) ? sep : '') + v + (post && !post.startsWith(sep) ? sep : '');
        inp.value = pre + ins + post; inp.focus(); const q = (pre + ins).length; try{ inp.setSelectionRange(q, q); }catch(er){} exUpd(); return; }
      if(e.target.closest('[data-dcpout]')){ try{ await window.dcXlsxReady(); const wb = XLSX.utils.book_new(), rows = [['کلید', 'نوع سند', 'قالب']].concat(DC_KINDS.map(([k, t]) => [k, t, (m.querySelector('[data-dcpat="' + k + '"]') || {}).value || ''])).concat([['tail', 'وضعیت و ویرایش', (m.querySelector('[data-dcc="tail"]') || {}).value || '']]);
          const ws = XLSX.utils.aoa_to_sheet(rows); ws['!cols'] = [{wch: 10}, {wch: 26}, {wch: 50}]; XLSX.utils.book_append_sheet(wb, ws, 'قالب‌ها'); XLSX.writeFile(wb, 'coding-patterns.xlsx'); }catch(er){ showDialog('err', 'خروجی ساخته نشد', friendlyErr(er)); } return; }
      if(e.target.closest('[data-cxadd]')){ const k = String((m.querySelector('[data-cxk]') || {}).value || '').trim().toUpperCase(), t = String((m.querySelector('[data-cxt]') || {}).value || '').trim();
        if(!/^[A-Z]{1,5}$/.test(k)){ showDialog('warn', 'کلید بخش', 'کلید ۱ تا ۵ حرف لاتین باشد، مثلاً PH.'); return; } if(!t){ showDialog('warn', 'عنوان بخش', 'عنوان بخش را بنویسید.'); return; }
        if(DC_TOK[k] || dcCxCur.some(x => x.k === k)){ showDialog('warn', 'کلید تکراری', '{' + k + '} از قبل هست؛ کلید دیگری بگذارید.'); return; }
        dcCxCur.push({k, t}); repaint(); shrToast('بخش {' + k + '} اضافه شد؛ آن را در «قالب کدها» در قالب بگذارید و ذخیره کنید'); return; }
      const cxd = e.target.closest('[data-cxdel]'); if(cxd){ const k = cxd.dataset.cxdel; if(!await askConfirm('حذف بخش {' + k + '}', 'جدول این بخش پاک و از فرم‌ها برداشته می‌شود. اگر در قالبی هست، آن را هم از قالب بردارید.', 'حذف')) return; dcCxCur = dcCxCur.filter(x => x.k !== k); repaint(); return; }
      const ra = e.target.closest('[data-dcradd]'); if(ra){ const tb = ra.closest('.dc-tb'), box = tb.querySelector('.dc-rows'); box.insertAdjacentHTML('beforeend', dcRowHtml(['', ''], adm)); box.lastElementChild.querySelector('.dc-rc').focus(); box.scrollTop = box.scrollHeight; return; }
      const rd = e.target.closest('[data-dcrdel]'); if(rd){ const tb = rd.closest('.dc-tb'); rd.closest('.dc-r').remove(); dcRowsSync(tb); exUpd(); return; }
      if(e.target.closest('[data-dcxout]')){ try{ await window.dcXlsxReady(); const G = visTbs(), wb = XLSX.utils.book_new();
          dcTblAll(dcCxCur).forEach(([k, lb]) => { const ta = G.querySelector('[data-dctb="' + k + '"] textarea'); const ws = XLSX.utils.aoa_to_sheet([['کد', 'عنوان']].concat(dcRowsOf(ta ? ta.value : ''))); ws['!cols'] = [{wch: 14}, {wch: 48}]; XLSX.utils.book_append_sheet(wb, ws, lb.replace(/[\\\/?*\[\]:]/g, ' ').slice(0, 31)); });
          XLSX.writeFile(wb, 'coding-tables-' + (G.dataset.tp || 'base') + '.xlsx'); }catch(er){ showDialog('err', 'خروجی ساخته نشد', friendlyErr(er)); } return; }
      const tpb = e.target.closest('[data-dctp]'); if(tpb){ dcTpShow = tpb.dataset.dctp; m.querySelectorAll('[data-dctp]').forEach(b => b.classList.toggle('on', b === tpb)); m.querySelectorAll('.dc-tbs[data-tp]').forEach(g => { g.hidden = g.dataset.tp !== dcTpShow; }); return; }
      const pb = e.target.closest('[data-dcpre]'); if(pb){ const cur = read(), keep = window.__dcCfg; /* بخش‌هایی که صریحاً روی استاندارد قبلی بودند با استاندارد تازه هم‌راه می‌شوند */ const U2 = {}; Object.keys(cur.use || {}).forEach(k => { U2[k] = cur.use[k] === cur.preset ? 'main' : cur.use[k]; }); window.__dcCfg = {preset: pb.dataset.dcpre, prj: cur.prj, org: cur.org, use: U2, tx: cur.tx}; body().innerHTML = paint(dcCfg()); window.__dcCfg = keep; pane(dcPane); return; }
      const sg = e.target.closest('[data-dcstg]'); if(sg){ e.preventDefault(); const ta = (sg.closest('.dc-tbs') || m).querySelector('[data-dct="stg"], [data-dctx$=":stg"]'); if(ta && !ta.readOnly){ ta.value = dcTxt(DC_STG_SETS[sg.dataset.dcstg]); dcRowsPaint(ta, adm); ta.dispatchEvent(new Event('input', {bubbles: true})); m.querySelectorAll('.dc-stgs [data-dcstg]').forEach(x => x.classList.toggle('on', x === sg)); try{ shrToast('نظام مراحل عوض شد؛ برای ثبت «ذخیرهٔ کدینگ» را بزنید'); }catch(er){} } return; }
      const sv = e.target.closest('[data-dcsave]'); if(!sv) return; sv.disabled = true;
      try{ const o = slim(read()); await fxPut(DC_K, 'cfg', {v: o, by: activeUserName(), at: Date.now()}); window.__dcCfg = o; try{ dcRefreshForms(); }catch(e){} shrToast('کدینگ اسناد ذخیره شد'); }catch(er){ showDialog('err', 'ذخیره نشد', friendlyErr(er)); } finally{ sv.disabled = false; } });
  };
  /* ویرایشگر درصدهای پیشرفت */
  window.pctOpen = function(){ let adm = false; try{ adm = isAdminUser(); }catch(e){}
    const K = [['statement', 'صورت وضعیت', Object.assign({}, window.PCT_ADM().party)], ['contract', 'قرارداد', Object.assign({}, window.PCT_ADM().party)], ['design', 'اسناد طراحی', Object.assign({}, window.PCT_BASE().design)]];
    const EN = Object.assign({}, window.ST_EN || {}, {'در حال تنظیم': 'Draft', 'بررسی داخلی': 'Internal Review', 'رد داخلی': 'Internal Rejection', 'تأیید داخلی': 'Internal Approval', 'بررسی پیمانکار': 'Contractor Review', 'رد پیمانکار': 'Contractor Rejection', 'تأیید پیمانکار': 'Contractor Approval', 'بررسی کارفرما': 'Client Review', 'رد کارفرما': 'Client Rejection', 'تایید شده': 'Approved', 'پرداخت شده': 'Paid', '': 'Received'});
    const tab = k => { const base = K.find(x => x[0] === k)[2], M = window.pctOv(base, k), sk = window.pctSkip(k);
      return '<div class="pct-t" data-pctk="' + k + '">' + Object.keys(base).map(st => '<label class="pct-r' + (sk.has(st) ? ' off' : '') + '"><span class="pct-n"><b>' + esc(st || 'دریافت (بدون وضعیت)') + '</b><em class="en" dir="ltr">' + esc(EN[st] || '') + '</em></span>'
        + '<span class="pct-v"><input type="number" min="0" max="100" step="5" data-pcts="' + esc(st) + '" value="' + esc(String(M[st])) + '"' + (adm ? '' : ' disabled') + '><u>٪</u></span>'
        + '<span class="pct-u"><input type="checkbox" data-pctu="' + esc(st) + '"' + (sk.has(st) ? '' : ' checked') + (adm ? '' : ' disabled') + '><small>در این پروژه</small></span></label>').join('') + '</div>'; };
    const m = fxModal('pctM', 'درصدهای پیشرفت (WBS)', 'وزن هر مرحله در درصد پیشرفت و نمودارها؛ مرحله‌ای که در این فاز پروژه کاربرد ندارد را خاموش کنید', '<div class="pct-w"><nav class="pct-tabs">' + K.map((x, i) => '<button type="button" class="' + (i ? '' : 'on') + '" data-pcttab="' + x[0] + '">' + x[1] + '</button>').join('') + '</nav><div class="pct-b">' + tab('statement') + '</div>'
      + (adm ? '<div class="pct-f"><button type="button" class="mini" data-pctreset="1">پیش‌فرض سامانه</button><button type="button" class="mini go" data-pctsave="1">ذخیره برای این پروژه</button></div>' : '<p class="pct-ro">فقط مدیر سامانه تغییر می‌دهد.</p>') + '</div>', false), B = m.querySelector('.fx-bd'); let cur = 'statement';
    B.addEventListener('click', async e => { const tb = e.target.closest('[data-pcttab]'); if(tb){ cur = tb.dataset.pcttab; B.querySelectorAll('[data-pcttab]').forEach(x => x.classList.toggle('on', x === tb)); B.querySelector('.pct-b').innerHTML = tab(cur); return; }
      if(e.target.closest('[data-pctreset]')){ try{ await window.coRuleSet({['pct.' + cur]: null, ['pct.skip.' + cur]: null}); B.querySelector('.pct-b').innerHTML = tab(cur); shrToast('پیش‌فرض سامانه برگشت'); }catch(er){ showDialog('err', 'ذخیره نشد', friendlyErr(er)); } return; }
      const sv = e.target.closest('[data-pctsave]'); if(sv){ const o = {}, off = []; B.querySelectorAll('[data-pcts]').forEach(i => { const v = Math.max(0, Math.min(100, parseInt(toEn(i.value), 10) || 0)); o[i.dataset.pcts] = v; }); B.querySelectorAll('[data-pctu]').forEach(c => { if(!c.checked) off.push(c.dataset.pctu); });
        sv.disabled = true; try{ await window.coRuleSet({['pct.' + cur]: JSON.stringify(o), ['pct.skip.' + cur]: off.join('|') || null}); shrToast('درصدهای «' + K.find(x => x[0] === cur)[1] + '» ذخیره شد'); try{ if(typeof invalidateAdmin === 'function') invalidateAdmin(); }catch(er){} }catch(er){ showDialog('err', 'ذخیره نشد', friendlyErr(er)); } finally{ sv.disabled = false; } } });
    B.addEventListener('change', e => { const c = e.target.closest('[data-pctu]'); if(c) c.closest('.pct-r').classList.toggle('off', !c.checked); }); };
