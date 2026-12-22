  /* ====== نوار پرش: نشانگر لغزان، ورود کپسول‌ها، لبهٔ محو، پیشرفت ====== */
  function jumpEnhance(bar){
    if(!bar) return;
    if(!bar.dataset.segReady){
      segInit(bar, 'button', el => el.classList.contains('on'));
      /* هر بار که کپسول‌ها از نو ساخته می‌شوند، پلکانی وارد شوند */
      try{
        let jsr = 0;
        new MutationObserver(() => { if(!jsr) jsr = requestAnimationFrame(() => { jsr = 0; jumpStagger(bar); }); }).observe(bar, {childList:true});
      }catch(e){}
      bar.addEventListener('scroll', () => jumpEdges(bar), {passive:true});
      jumpStagger(bar);
    }
    jumpEdges(bar);
    /* پیشرفتِ خواندن همین پنل */
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const jp = Math.min(1, Math.max(0, scrollY / max)).toFixed(2); if(bar.__jp !== jp){ bar.__jp = jp; bar.style.setProperty('--jp', jp); }
  }
  /* «صورت وضعیت» ← برچسب + نشان شمار؛ فقط یک بار برای هر کپسول */
  function jumpBadges(bar){
    bar.querySelectorAll(':scope > button .jlbl, :scope > button:not(:has(.jlbl))').forEach(l => {
      if(!l.__jbn){ l.__jbn = 1;
        const u = l.querySelector('u');
        if(u) u.className = 'jb-n';
        else if(!l.childElementCount){ const m = l.textContent.match(/^(.*?)\s*\(([۰-۹0-9,٬]+)\)\s*$/); if(m) l.innerHTML = esc(m[1]) + '<i class="jb-n">' + esc(m[2]) + '</i>'; }
      }
      /* بخش خالی (شمار صفر) کم‌رنگ؛ شمار ممکن است بعداً عوض شود، پس هر بار */
      const c = l.querySelector('.jb-n'), b = l.closest('button');
      if(b) b.classList.toggle('is-zero', !!c && /^[۰0]$/.test(c.textContent.trim()));
    });
  }
  function jumpStagger(bar){
    try{ jumpBadges(bar); }catch(e){}
    if(uiReduced() || !bar.offsetParent) return;
    const btns = Array.from(bar.querySelectorAll(':scope > button'));
    if(!btns.length || btns[0].classList.contains('jb-in')) return;
    btns.forEach((b, i) => { b.style.setProperty('--si', String(Math.min(i, 10))); b.classList.add('jb-in'); });
    setTimeout(() => btns.forEach(b => b.classList.remove('jb-in')), 900);
  }
  function jumpEdges(bar){
    const max = bar.scrollWidth - bar.clientWidth;
    if(max <= 2){ bar.classList.remove('more-s', 'more-e'); return; }
    const pos = Math.abs(bar.scrollLeft);         // راست‌به‌چپ: از صفر به منفی
    bar.classList.toggle('more-s', pos > 2);       // چیزی سمت راست پنهان است
    bar.classList.toggle('more-e', pos < max - 2); // چیزی سمت چپ پنهان است
  }

  /* ====== پرده‌برداری ======
     وقتی کاربر تب را باز می‌کند یا «نمایش» را می‌زند، اولین محتوای
     واقعی که می‌رسد با حرکت پلکانی ظاهر می‌شود و نمودارها کشیده
     می‌شوند. ویرایش‌های بعدی بی‌حرکت‌اند، تا با هر تیک صفحه نلرزد. */
  const uiRevealArm = new Set();
  function uiArm(id){ uiRevealArm.add(id); }
  function uiIsLoading(box){
    const kids = box.children;
    if(!kids.length) return true;
    if(kids.length <= 2 && box.querySelector(':scope > .empty.loading, :scope > .skel')) return true;
    return false;
  }
  function uiReveal(box){
    if(uiReduced()) return;
    box.classList.remove('rv-in'); void box.offsetWidth; box.classList.add('rv-in');
    clearTimeout(box.__rvT);
    box.__rvT = setTimeout(() => box.classList.remove('rv-in'), 1600);
  }
  /* هر «در حال دریافت…» یک اسکلتِ درخشان با چرخنده می‌شود */
  function uiMarkLoading(root){
    (root.querySelectorAll ? root.querySelectorAll('.empty') : []).forEach(el => {
      const t = (el.textContent || '').trim();
      el.classList.toggle('loading', /^در حال|^لطفاً صبر|…$|\.\.\.$/.test(t));
    });
    if(root.classList && root.classList.contains('empty')){
      const t = (root.textContent || '').trim();
      root.classList.toggle('loading', /^در حال|^لطفاً صبر|…$|\.\.\.$/.test(t));
    }
  }
  (function uiWatch(){
    ['reportView', 'taskView', 'adminView', 'wrkBody'].forEach(id => {
      const box = document.getElementById(id);
      if(!box) return;
      try{
        new MutationObserver(() => {
          uiMarkLoading(box);
          if(!uiRevealArm.has(id) || uiIsLoading(box)) return;
          uiRevealArm.delete(id);
          uiReveal(box);
        }).observe(box, {childList:true});
      }catch(e){}
      uiMarkLoading(box);
    });
    /* اسکلت در بقیهٔ جاها هم (پنجره‌ها، کارت‌ها) */
    try{
      /* همه‌چیز در یک فریم جمع می‌شود. */
      const pend = new Set(); let raf = 0;
      new MutationObserver(ms => {
        ms.forEach(m => m.addedNodes && m.addedNodes.forEach(n => {
          if(n.nodeType === 1 && (n.classList.contains('empty') || n.getElementsByClassName('empty').length)) pend.add(n);
        }));
        if(pend.size && !raf) raf = requestAnimationFrame(() => {
          raf = 0; pend.forEach(n => { if(n.isConnected) uiMarkLoading(n); }); pend.clear();
        });
      }).observe(document.body, {childList:true, subtree:true});
    }catch(e){}
  })();

  /* سرعت: «display:none» درون‌خطیِ چند عنصر به ویژگی data-dn آینه می‌شود تا قانون‌های :has()
     دیگر [style*=…] نخوانند؛ آن قانون‌ها با هر تغییر style در کل صفحه سبک‌دهی دوباره راه می‌انداختند. */
  (function dnMirror(){
    const SEL = '#taskFilterDrawer, #sheetLink, .ftb > *';
    const fix = el => { const dn = el.style && el.style.display === 'none'; if(dn !== el.hasAttribute('data-dn')) el.toggleAttribute('data-dn', dn); };
    const scan = n => { if(n.nodeType !== 1) return; if(n.matches(SEL)) fix(n); if(n.firstElementChild) n.querySelectorAll(SEL).forEach(fix); };
    try{
      new MutationObserver(ms => ms.forEach(m => {
        if(m.type === 'attributes'){ if(m.target.matches && m.target.matches(SEL)) fix(m.target); }
        else m.addedNodes.forEach(n => { if(n.nodeType === 1 && (n.matches(SEL) || (n.classList.contains('ftb') || n.querySelector('.ftb, #taskFilterDrawer, #sheetLink')))) scan(n); });
      })).observe(document.documentElement, {attributes: true, attributeFilter: ['style'], childList: true, subtree: true});
    }catch(e){}
    document.querySelectorAll(SEL).forEach(fix);
  })();

