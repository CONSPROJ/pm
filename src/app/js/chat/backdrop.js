  /* ====== پس‌زمینهٔ گفت‌وگو ======
     زیر پیام‌ها یک لایهٔ جدا و ثابت است (#chtWp) که رنگش را از پالت می‌گیرد. هر کس برای هر گفت‌وگو یا برای همه انتخاب می‌کند؛ روی همین دستگاه می‌ماند.
     نقش‌ها در css/710-messages.css با همان کلیدها: .w-<کلید> */
  const CHT_WP = [['facade', 'نما'], ['calm', 'آرام'], ['plan', 'نقشه'], ['photo', 'عکس پروژه'], ['plain', 'ساده']];
  const chtWpMap = () => { const v = cm4Get('Wp', {}); return v && typeof v === 'object' ? v : {}; };
  const chtWpOf = p => { const M = chtWpMap(), k = M[chtId(p)] || M['*'] || 'facade'; return CHT_WP.some(x => x[0] === k) ? k : 'facade'; };
  const chtWpPic = () => hmtSf(() => { const x = hmtPics(1)[0]; return x ? wsImgFull(x.a) : ''; }, '');
  /* عکس‌های کارگاه شاید هنوز خوانده نشده باشند؛ یک بار می‌خواند و بعد دوباره می‌کشد */
  let chtWpT = 0; const chtWpLoad = fn => { if(Date.now() - chtWpT < 60000) return; chtWpT = Date.now(); window.glHeroLoad().then(() => { if(chtWpPic()) fn(); }).catch(() => {}); };
  function chtWpPaint(){ const b = chtEl('chtWp'), k = CHT.to ? chtWpOf(CHT.to) : 'facade', h = k === 'photo' ? chtWpPic() : ''; if(k === 'photo' && !h) chtWpLoad(chtWpPaint); const s = k + h; if(b.__k === s) return; b.__k = s; b.className = 'cht-wp w-' + (k === 'photo' && !h ? 'calm' : k); b.innerHTML = h; }
  function chtWpAsk(at){
    const cur = chtWpOf(CHT.to), pic = chtWpPic(); if(!pic) chtWpLoad(() => { if(document.querySelector('#chtPop.wp')) chtWpAsk(at); });
    chtPop(at, '<small>پس‌زمینهٔ گفت‌وگو</small><div class="wl">' + CHT_WP.filter(x => x[0] !== 'photo' || pic).map(([k, t]) => '<button type="button" class="' + (k === cur ? 'on' : '') + '" data-chtwp="' + k + '" data-keep="1" aria-pressed="' + (k === cur) + '"><span class="cht-wp w-' + k + '">' + (k === 'photo' ? pic : '') + '</span><i></i><i></i>' + t + '</button>').join('') + '</div><label class="al"><input type="checkbox" id="chtWpA"' + (chtWpMap()[chtId(CHT.to)] ? '' : ' checked') + '> برای همهٔ گفت‌وگوها</label>', 'wp');
  }
  chtBox.addEventListener('click', e => {
    let b; if((b = e.target.closest('[data-chtwpo]'))){ setTimeout(() => chtWpAsk(b), 0); return; } if(!(b = e.target.closest('[data-chtwp]'))) return;
    const k = b.dataset.chtwp, all = chtEl('chtWpA').checked, M = all ? {'*': k} : Object.assign(chtWpMap(), {[chtId(CHT.to)]: k}); cm4Set('Wp', M);
    b.parentNode.querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); chtWpPaint(); chtRun1(chtEl('chtWp'), [{opacity: 0}, {opacity: 1}], {duration: 380});
  });
