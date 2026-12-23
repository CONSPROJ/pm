  /* ====== تب‌ها ====== */
  /* ترتیب همان ترتیب نوار است (برای جهت انیمیشن): خانه، کارها، ثبت، اسناد، گزارش‌ها */
  const TABS = {
    home:  {btn:'tabHome',  panel:'panelHome'},
    tasks: {btn:'tabTasks', panel:'panelTasks'},
    write: {btn:'tabWrite', panel:'panelWrite'},
    admin: {btn:'tabAdmin', panel:'panelAdmin'},
    view:  {btn:'tabView',  panel:'panelView'}
  };
  /* ====== کنترل تکه‌ای با نشانگر لغزان ======
     یک عنصر نشانگر زیر گزینهٔ فعال می‌نشیند و با هر تغییر به جای تازه
     می‌لغزد. خودش با MutationObserver می‌فهمد کدام فعال شده، پس لازم
     نیست هیچ‌جای دیگر برنامه از آن خبر داشته باشد. */
  function segInit(box, itemSel, isOn){
    if(!box || box.dataset.segReady) return;
    box.dataset.segReady = '1';
    box.classList.add('seg');
    const ind = document.createElement('span');
    ind.className = 'seg-ind';
    ind.setAttribute('aria-hidden', 'true');
    box.insertBefore(ind, box.firstChild);
    let raf = 0, first = true;
    const place = () => {
      raf = 0;
      /* نوارهایی مثل نوار پرش با innerHTML از نو ساخته می‌شوند و نشانگر
         هم با آن پاک می‌شود؛ اینجا دوباره سر جایش می‌نشیند، بی‌پرش. */
      if(!box.contains(ind)){
        box.insertBefore(ind, box.firstChild);
        first = true;
        box.classList.remove('seg-ready');
      }
      /* سرعت: نوار پنهان (بخش دیگر) کاری ندارد؛ با دیده‌شدن، ResizeObserver دوباره صدا می‌زند */
      if(!box.isConnected || box.closest('[hidden]')) return;
      const on = Array.from(box.querySelectorAll(itemSel))
        .find(el => isOn(el) && !el.hidden && el.offsetParent !== null);
      if(!on){ ind.style.opacity = '0'; return; }
      if(first){ box.classList.add('seg-still'); }
      ind.style.opacity = '';
      const nx = on.offsetLeft, ny = on.offsetTop, nw = on.offsetWidth, nh = on.offsetHeight;
      const L0 = ind.__last;
      /* همان مقصد و کشش در جریان است (تغییر style خود نشانگر دوباره صدا زده): دست نزن */
      if(L0 && L0.x === nx && L0.w === nw && ind.__st) return;
      ind.__last = {x: nx, w: nw};
      clearTimeout(ind.__st); ind.__st = 0;
      /* نوار پرش: نشانگر اول کش می‌آید تا هر دو کپسول را بپوشاند، بعد روی کپسول تازه جمع می‌شود */
      {
        ind.style.width = nw + 'px';
        ind.style.height = nh + 'px';
        ind.style.transform = 'translate(' + nx + 'px,' + ny + 'px)';
      }
      if(first){
        first = false;
        requestAnimationFrame(() => requestAnimationFrame(() => {
          box.classList.remove('seg-still'); box.classList.add('seg-ready');
        }));
      }
    };
    const soon = () => { if(!raf) raf = requestAnimationFrame(place); };
    try{
      new MutationObserver(soon).observe(box, {subtree:true, attributes:true,
        attributeFilter:['class', 'aria-selected', 'hidden', 'style']});
      new MutationObserver(soon).observe(box, {childList:true});
    }catch(e){}
    try{ new ResizeObserver(soon).observe(box); }catch(e){}
    window.addEventListener('resize', soon, {passive:true});
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(soon);
    soon();
    box.__segPlace = soon;
  }

