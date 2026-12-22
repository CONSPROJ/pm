  /* ====== حضور و غیبت پیمانکاران در بازه ======
     برای هر پیمانکار: چند روز از بازه حاضر بوده، چند روز نبوده،
     جمع نفر-روز و میانگین روزانه. */
  function attendanceStats(rows){
    const by = new Map();
    (rows || []).forEach(r => {
      const c = String(pick(r,F.contractor) || '').trim();
      if(!c || !isContractorName(c)) return;
      const d = String(pick(r,F.date) || '');
      const men = num(pick(r,F.ostad)) + num(pick(r,F.shagerd));
      if(!by.has(c)) by.set(c, {days:new Set(), men:0});
      const o = by.get(c);
      if(d) o.days.add(d);
      o.men += men;
    });
    return by;
  }
  /* بازهٔ قبلی: همان تعداد روز، درست پیش از روز اولِ بازهٔ فعلی */
  function prevRangeEnd(dates){
    if(!dates || !dates.length) return '';
    return faAddDays(toFa(dates[0]), -1);
  }
  let attPrev = null;              // {key, by}
  async function loadAttendancePrev(dates, mode){
    const end = prevRangeEnd(dates);
    if(!end) return;
    const key = mode + '|' + end;
    if(attPrev && attPrev.key === key) return;
    let rc = null;
    try{ rc = await fetchRange(end, mode); }catch(e){ return; }
    if(!rc) return;
    attPrev = {key: key, by: attendanceStats(rc.rows || [])};
    const box = document.getElementById('attBox');
    if(box && lastRangeRows)
      box.innerHTML = attendanceHtml(lastRangeRows, lastRangeDates, true, lastRangeOnly);
  }
  let lastRangeRows = null, lastRangeDates = null, lastRangeOnly = '';

  function attendanceHtml(rows, dates, withPrev, only){
    const days = (dates || []).length;
    if(!days) return '<div class="empty">بازه‌ای انتخاب نشده است.</div>';
    lastRangeRows = rows; lastRangeDates = dates; lastRangeOnly = only || '';
    const by = new Map();
    (rows || []).forEach(r => {
      const c = String(pick(r,F.contractor) || '').trim();
      if(!c || !isContractorName(c)) return;
      const d = String(pick(r,F.date) || '');
      const men = num(pick(r,F.ostad)) + num(pick(r,F.shagerd));
      if(!by.has(c)) by.set(c, {days:new Set(), men:0, skills:new Map()});
      const o = by.get(c);
      if(d) o.days.add(d);
      o.men += men;
      const sk = String(pick(r,F.skill) || '').trim();
      if(sk) o.skills.set(sk, (o.skills.get(sk) || 0) + 1);
    });
    if(!by.size) return '<div class="empty">حضوری ثبت نشده است.</div>';
    /* اگر پیمانکاری انتخاب شده، فقط کارت خودش */
    const list0 = Array.from(by.entries())
      .filter(([c]) => !only || sameEntity(c, only));
    /* مقیاس نوارها باید بین دو بازه مشترک باشد؛ وگرنه هر بازه با
       بیشینهٔ خودش سنجیده می‌شد و بازهٔ کمتر هم نوار پر می‌گرفت. */
    const prev0 = (attPrev && attPrev.by) ? attPrev.by : null;   // برای مقیاس مشترک
    const maxNow = Math.max.apply(null, [1].concat(list0.map(([, o]) => o.men)));
    const maxOld = prev0
      ? Math.max.apply(null, [1].concat(list0.map(([c]) => {
          const p2 = prev0.get(c); return p2 ? p2.men : 0;
        })))
      : 1;
    const maxMen = Math.max(maxNow, maxOld);
    const prev = (attPrev && attPrev.by) ? attPrev.by : null;
    const list = list0
      .map(([c, o]) => {
        const avg = o.days.size ? (o.men / o.days.size) : 0;
        const p = prev ? prev.get(c) : null;
        const pAvg = (p && p.days.size) ? (p.men / p.days.size) : 0;
        const sk = Array.from((o.skills || new Map()).entries())
          .sort((m, n2) => n2[1] - m[1]).slice(0, 2).map(m => m[0]);
        return {c: c, p: o.days.size, a: Math.max(0, days - o.days.size), men: o.men,
                avg: avg, pDays: p ? p.days.size : null, pAvg: pAvg, pMen: p ? p.men : null,
                dAvg: (p ? (avg - pAvg) : null), sk: sk};
      })
      .sort((x, y) => y.p - x.p || y.men - x.men);
    const label = ({week:'هفتهٔ قبل', month:'ماه قبل', quarter:'سه ماه قبل', year:'سال قبل'})[rangeMode] || 'بازهٔ قبل';
    
    return '<div class="att-list">'
      + list.map(x => {
          /* نوار، «نسبت نفرات» را می‌سنجد (نفر-روز این پیمانکار به
             بیشترین نفر-روز بازه)، نه تعداد روز حضور. تعداد روز فقط
             به‌شکل کپسول می‌آید. */
          const pct = Math.round(x.men / maxMen * 100);
          const pPct = (x.pMen != null && x.pMen > 0)
            ? Math.round(Math.min(100, x.pMen / maxMen * 100)) : null;
          return '<div class="att-card">'
            + '<div class="att-top">'
            +   '<button type="button" class="att-name" data-hrprof="' + esc(x.c) + '">'
            +     esc(x.c) + '</button>'
            +   (x.sk.length
                  ? '<span class="att-sk" title="' + esc(x.sk.join('، ')) + '">'
                    + esc(x.sk.join(' · ')) + '</span>' : '')
            +   '<span class="att-avg"><u>میانگین</u>' + toFa(Math.round(x.avg * 10) / 10) + '</span>'
            +   (x.dAvg == null ? ''
                : (Math.abs(x.dAvg) < 0.05
                    ? '<span class="att-chip dim">بدون تغییر</span>'
                    : '<span class="att-chip ' + (x.dAvg > 0 ? 'up' : 'down') + '">'
                      + (x.dAvg > 0 ? '▲ ' : '▼ ') + toFa(Math.abs(Math.round(x.dAvg * 10) / 10))
                      + '</span>'))
            + '</div>'
            + '<div class="att-bars">'
            +   '<div class="att-row"><u>نفرات</u>'
            +     '<div class="att-bar"><i style="width:' + pct + '%"></i></div>'
            +     '<b>' + toFa(x.men) + '</b></div>'
            +   (pPct == null ? ''
                : '<div class="att-row prev"><u>' + label + '</u>'
                  + '<div class="att-bar"><i style="width:' + pPct + '%"></i></div>'
                  + '<b>' + toFa(x.pMen) + '</b></div>')
            + '</div>'
            + '<div class="att-meta">'
            +   '<span class="att-chip ok">' + toFa(x.p) + ' روز حاضر</span>'
            +   '<span class="att-chip no">' + toFa(x.a) + ' روز غایب</span>'
            +   '<span class="att-chip">' + toFa(x.men) + ' نفر-روز</span>'
            +   (x.pDays == null
                  ? '<span class="att-chip dim">' + label + ': …</span>'
                  : '<span class="att-chip dim">' + label + ': میانگین '
                    + toFa(Math.round(x.pAvg * 10) / 10) + '</span>')
            + '</div>'
            + '</div>';
        }).join('')
      + '</div>'
      + '<div class="att-note">از ' + toFa(days) + ' روز این بازه · میانگین = نفر در هر روزِ حضور</div>';
  }

  /* بعد از رسم نمودار بازه، آمار بازهٔ قبل در پس‌زمینه می‌آید */
  function kickAttendancePrev(dates){
    if(rangeMode === 'day') return;
    setTimeout(() => { try{ loadAttendancePrev(dates, rangeMode); }catch(e){} }, 300);
  }

  let rcQuery = '';
  document.addEventListener('click', e => {
    const t = e.target.closest ? e.target.closest('#rcToggle') : null;
    if(!t) return;
    const box = document.getElementById('rcBox');
    if(box){
      box.hidden = !box.hidden;
      const ar = t.querySelector('i');
      if(ar) ar.textContent = box.hidden ? '▾' : '▴';
    }
  });
  document.addEventListener('input', e => {
    const f = e.target.closest ? e.target.closest('#rcFind') : null;
    if(!f) return;
    rcQuery = f.value.trim();
    /* پنهان‌کردن با صفت hidden کار نمی‌کرد، چون قاعدهٔ display برای این
       سطرها !important بود؛ حالا با کلاس انجام می‌شود. جست‌وجو هم
       نرمال‌شده است تا «ی/ک» و نیم‌فاصله مانع پیدا شدن نشوند. */
    const box = f.closest('.rc-box') || f.closest('.tcal-body');
    if(!box) return;
    const norm = v => String(v || '')
      .replace(/[\u200c\u200f\u200e]/g, ' ')
      .replace(/ي/g, 'ی').replace(/ك/g, 'ک')
      .replace(/\s+/g, ' ').trim();
    const q = norm(rcQuery);
    box.querySelectorAll('.rc-item:not(.all)').forEach(b => {
      const n = norm((b.querySelector('.rci-n') || {}).textContent || b.textContent);
      const hit = !q || n.indexOf(q) !== -1;
      b.classList.toggle('rc-hide', !hit);
      b.hidden = false;
    });
  });

