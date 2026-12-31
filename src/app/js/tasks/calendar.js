  // ---------- کمک‌های مشترک تقویم و فهرست فعالیت‌ها ----------
  /* پیمانکارِ هر مورد (طرف عملیات، پیمانکار مانع، طرف قرارداد سند…) با نام اصلی پرونده */
  const CAL_CTR_F = ['طرف عملیات','طرف','پیمانکار','پیمانکار مربوطه','طرف قرارداد','طرف مقابل','contractor','party'];
  function calCtrsOf(r){
    const out = [];
    CAL_CTR_F.forEach(k => { const v = r && r[k]; if(!v) return; String(v).split(/\s*[،,|]\s*/).forEach(x => { x = String(x || '').trim(); if(!x) return;
      let c = x; try{ c = ctrCanon(canonicalName(x)); }catch(e){} if(c && out.indexOf(c) === -1) out.push(c); }); });
    return out;
  }
  /* نزدیک‌ترین عنصر اسکرول‌شونده — برای نگه داشتن موقعیت هنگام بازسازی */
  function scrollParentOf(el){
    let n = el && el.parentElement;
    while(n && n !== document.body){
      const st = getComputedStyle(n);
      if(/(auto|scroll)/.test(st.overflowY) && n.scrollHeight > n.clientHeight + 4) return n;
      n = n.parentElement;
    }
    return window;
  }

  // فعالیت‌های یک نفر:
  //  اداری → زیر تیتر شاخهٔ اصلی (صورت وضعیت، قرارداد، صورتجلسه، نامه)
  //  اجرایی → زیر تیتر طبقه/موقعیت
  function tasksByPosHtml(items){
    const admItems = items.filter(r => r.__adm);
    if(admItems.length && admItems.length === items.length){
      const byKind = new Map();
      admItems.forEach(r => {
        const k = pick(r,T.side) || 'سایر';
        if(!byKind.has(k)) byKind.set(k, []);
        byKind.get(k).push(r);
      });
      const order = ['صورت وضعیت','قرارداد','صورتجلسه','نامه'];
      return Array.from(byKind.entries())
        .sort((a,b) => {
          const ia = order.indexOf(a[0]), ib = order.indexOf(b[0]);
          return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
        })
        .map(([k, list]) =>
          '<div class="zone-head sm"><b>' + esc(k) + '</b>'
          + '<span class="n">' + toFa(list.length) + ' مورد باز</span></div>'
          + list.map(r => taskLineHtml(r)).join('')).join('');
    }

    const groups = groupByZone(items, r => pick(r,T.pos), 'بدون موقعیت');
    if(groups.length === 1 && groups[0][0] === 'بدون موقعیت')
      return items.map(r => taskLineHtml(r)).join('');
    return groups.map(([z, list]) => {
      let done = 0;
      list.forEach(r => { if(taskStatus(r).cls === 'done') done++; });
      return '<div class="zone-head sm"><b>' + esc(z) + '</b>'
        + '<span class="n">' + toFa(list.length) + ' فعالیت'
        +   (done ? '، ' + toFa(done) + ' انجام‌شده' : '') + '</span></div>'
        + list.map(r => taskLineHtml(r)).join('');
    }).join('');
  }

