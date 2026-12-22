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
