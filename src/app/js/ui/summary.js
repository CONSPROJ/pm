  /* ====== خلاصهٔ بالای صفحه: نوشته، نه کاشی ======
     sumBar([[مقدار، نام، توضیح، حال، ویژگی، افزوده]، …], {fig, mix, sw, all, cls, id})
       حال: bad | warn | run | ok یا خالی · ویژگی: مثل 'data-x="…"'؛ اگر باشد دکمه می‌شود و باید فیلتر یا رفتن به جایی باشد · «on» در حال یعنی فیلتر روشن
       افزوده: HTML کوچک زیر عدد (نمودار ریز، تغییر نسبت به قبل)
     بی‌گزینه: یک خط کنار هم برای فهرست‌ها؛ صفر نوشته نمی‌شود، پس بخش خالی خلاصه ندارد.
     fig: عددهای گزارش؛ در دسکتاپ یک ردیف با خط نازک میانشان و روی گوشی هر عدد یک سطر.
     mix: وقتی دکمه‌ها بخش‌های یک کل‌اند؛ نوار نازک سهم هر بخش هم می‌آید و نقطهٔ رنگی هر نوشته همان رنگ نوار است.
     sw: خلاصهٔ بالای فهرست که هر کس از دکمهٔ «نما» روشن یا خاموشش می‌کند (پیش‌فرضش با can('ui.stats')).
     all: صفرها هم بمانند؛ وقتی خود کاربر عددها را انتخاب کرده است. · two (در cls): روی گوشی دو ستون.
     واحد اگر در خود مقدار باشد («۴۱ نفر») خودش ریز می‌شود.
     مقدار و توضیح از قبل esc و toFa شده‌اند. کاشی آمار در هیچ صفحه‌ای ساخته نمی‌شود (docs/FEATURE-RULES.md). */
  function sumBar(L, o){
    o = o || {}; const zero = v => !/[^۰0٠٪—\s]/.test(String(v).replace(/<[^>]*>/g, ''));
    const I = L.filter(x => x && (o.fig || o.all || !zero(x[0]) || /(^|\s)on(\s|$)/.test(x[3] || ''))); if(!I.length) return '';
    /* واحدِ پس از عدد («۹۱٫۵ میلیارد»، «۴۱ نفر») ریز نوشته می‌شود تا خود عدد خوانده شود */
    const val = v => String(v).replace(/^([۰-۹0-9.,٫٬+\-−]+)\s+([^\s<\d][^<]*)$/, '$1<small>$2</small>');
    const num = x => +toEn(String(x[0]).replace(/<[^>]*>/g, '')).replace(/[^0-9.]/g, '') || 0, M = o.mix ? I.filter(x => x[4] && num(x)) : [];
    return '<div class="smy' + (o.fig ? ' fig' : o.mix ? ' mix' : '') + (o.cls ? ' ' + o.cls : '') + '"' + (o.sw ? ' data-ui="stats"' : '') + (o.id ? ' id="' + o.id + '"' : '') + '>'
      + (M.length > 1 ? '<i class="smy-mx" aria-hidden="true">' + M.map(x => '<s class="' + (x[3] || '') + '" style="flex-grow:' + num(x) + '"></s>').join('') + '</i>' : '')
      + I.map(x => { const t = x[4] ? 'button' : 'span', on = /(^|\s)on(\s|$)/.test(x[3] || '');
        return '<' + t + (x[4] ? ' type="button" ' + x[4] + ' aria-pressed="' + on + '"' : '') + ' class="smy-i' + (x[3] ? ' ' + x[3] : '') + (zero(x[0]) ? ' z' : '') + '"><b>' + val(x[0]) + '</b><u>' + x[1] + '</u>' + (x[2] ? '<small>' + x[2] + '</small>' : '') + (x[5] || '') + '</' + t + '>'; }).join('') + '</div>';
  }
  /* ====== زبانه‌های وضعیت بالای فهرست هر بخش (css/705-sections.css) ======
     secTabs([[کلید، نام، شمار، رنگ: bad | warn]، …], نام data-، کلید روشن). شمار صفر نوشته نمی‌شود؛ یک زبانه زبانه نیست و چیزی کشیده نمی‌شود.
     چیدمان بخش: .sec-2 (ستون کناری aside + .sec-m) و داخلش زبانه‌ها و قاب فهرست .sec-bx */
  const secBtns = (L, at, cur, cls) => L.map(([k, t, n, c]) => '<button type="button" data-' + at + '="' + esc(k) + '" class="' + (cls || '') + (k === cur ? ' on' : '') + (c && n ? ' ' + c : '') + '" aria-pressed="' + (k === cur) + '">' + t + (n ? ' <em>' + toFa(n) + '</em>' : '') + '</button>').join('');
  const secTabs = (L, at, cur) => L.length < 2 ? '' : '<nav class="sec-tb" data-ft="1" aria-label="وضعیت">' + secBtns(L, at, cur) + '</nav>';
  /* همان زبانه‌ها در نوار خود بخش (#prcTabs و مانندش)، برای بخشی که فقط یک فهرست دارد. nw: [نام data-، متن، باز است؟] فرم ثبت تازه */
  function secStrip(id, L, at, cur, nw){ const e = document.getElementById(id); if(!e) return; e.classList.add('sec-tb'); uiPaint(e, secBtns(L, at, nw && nw[2] ? null : cur, 'kcap sm') + (nw ? '<button type="button" class="kcap sm' + (nw[2] ? ' on' : '') + '" data-' + nw[0] + '="new">' + nw[1] + '</button>' : '')); }
  /* آغاز پیام «چیزی نیست» در همهٔ بخش‌های میز کار: نشان همان بخش، بعد <b>نام</b><small>راه بعدی</small></div> */
  const secNone = k => '<div class="rv-e"><span class="ict xl">' + secI(k) + '</span>';
