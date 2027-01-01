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

