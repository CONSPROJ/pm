  /* ====== تیپ سامانه (پالت رنگ) ======
     مدیر اصلی برای همهٔ پروژه‌ها (پیش‌فرض سامانه) یا مدیر پروژه برای همان پروژه یکی را برمی‌گزیند؛
     قاعدهٔ «pal» در «قوانین سامانه». ساختار سربرگ‌ها همان می‌ماند؛ رنگ سربرگ‌ها، جلد گروه‌ها، پس‌زمینه، دکمهٔ اصلی و نمودارها عوض می‌شود. */
  /* [کلید، نام، نام انگلیسی]؛ رنگ‌های هر پالت در css/006-themes.css و نمونه‌ها با data-pal همان را می‌گیرند */
  const PAL_DEFS = [['', 'کلاسیک', 'Classic'], ['A', 'زمرد و برنج', 'Emerald & Brass'], ['B', 'سرمه‌ای و شامپاینی', 'Midnight & Champagne'], ['C', 'گرافیت و مس', 'Graphite & Copper'], ['D', 'نفتی و عاج', 'Petrol & Ivory'], ['E', 'آلو و رزگلد', 'Plum & Rose Gold'], ['F', 'سنگ و زیتون', 'Stone & Olive'], ['G', 'اقیانوس و مروارید', 'Ocean & Pearl'], ['H', 'قهوه و کرم', 'Espresso & Cream'], ['I', 'یاقوت و دود', 'Garnet & Smoke'], ['J', 'نیلی و نقره', 'Indigo & Silver'], ['K', 'آجری و شنی', 'Terracotta & Sand'], ['L', 'مریمی و کتان', 'Sage & Linen'], ['M', 'زغالی و کهربا', 'Charcoal & Amber'], ['N', 'خاکستری و کاغذی', 'Slate & Paper'], ['O', 'گردویی و شیری', 'Walnut & Oat'], ['P', 'مه و فولاد', 'Fog & Steel'], ['Q', 'طاووسی و طلایی', 'Peacock & Gold'], ['R', 'بادمجانی و لیمویی', 'Aubergine & Citron'], ['S', 'شفق', 'Dusk & Coral'], ['T', 'جنگل و مس', 'Forest & Copper'], ['U', 'لاجورد و فیروزه', 'Lapis & Turquoise']];
  window.PAL_NAMES = Object.fromEntries(PAL_DEFS.map(p => [p[0], p[2]]));
  const PAL_ME = 'siteLogM.pal.me';
  const palMine = () => { try{ return localStorage.getItem(PAL_ME) || ''; }catch(e){ return ''; } };
  const palProj = () => { try{ return String(window.pmRule('pal', '') || ''); }catch(e){ return ''; } };
  /* پالتی که الان روی این دستگاه دیده می‌شود: انتخاب شخصی، وگرنه پالت پروژه */
  const palEff = () => { const m = palMine(); return m ? (m === '0' ? '' : m) : palProj(); };
  window.palEff = palEff;
  function palApply(){ let k = palEff(); if(!PAL_DEFS.some(p => p[0] === k)) k = '';
    if(k) document.documentElement.setAttribute('data-pal', k); else document.documentElement.removeAttribute('data-pal'); }
  window.palApply = palApply;
  /* نمونه‌های پالت در تنظیمات (بخش ظاهر) */
  window.palSwHtml = () => { const cur = palEff() || '';
    return '<span class="pal-sw" role="radiogroup" aria-label="پالت رنگ">' + PAL_DEFS.map(p => { const on = (p[0] || '') === cur;
      return '<button type="button" role="radio" aria-checked="' + on + '" class="' + (on ? 'on' : '') + '" data-palq="' + (p[0] || '0') + '" title="' + esc(p[1] + ' — ' + p[2]) + '" aria-label="' + esc(p[1]) + '">'
        + '<i data-pal="' + (p[0] || '0') + '"><b></b></i></button>'; }).join('') + '</span>'; };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button[data-palq]'); if(!b) return; e.preventDefault();
    const k = b.dataset.palq; try{ localStorage.setItem(PAL_ME, k); }catch(er){}
    palApply(); const box = b.closest('.pal-sw'); if(box) box.querySelectorAll('[data-palq]').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });
    try{ document.querySelectorAll('[data-palnm]').forEach(x => x.textContent = palName(palEff())); }catch(er){} });
  const palName = k => { const p = PAL_DEFS.find(x => x[0] === k); return p ? p[2] : 'Classic'; };
  /* هر کاربر پالت خودش را روی همین دستگاه برمی‌گزیند؛ مدیر در زبانهٔ «برای همه» پالت پیش‌فرض پروژه (یا همهٔ پروژه‌ها) را تعیین می‌کند */
  window.palOpen = function(md0){
    let isA = false; try{ isA = isAdminUser(); }catch(e){}
    const root = isA && isRootUser();
    let mode = isA && md0 === 'all' ? 'all' : 'me';
    const cur = () => mode === 'me' ? (palMine() || 'def') : palProj();
    const sw = (p, t) => '<span class="pal-hv"><i></i>' + (t ? '<b>' + t + '<small dir="ltr">' + esc(p[2]) + '</small></b>' : '<b>' + esc(p[1]) + '<small dir="ltr">' + esc(p[2]) + '</small></b>') + '</span>'
      + '<span class="pal-gs">' + ['clay', 'amber', 'gold', 'green', 'teal', 'blue', 'indigo', 'violet', 'rose'].map(c => '<i style="background:' + icS(c) + '"></i>').join('') + '</span>';
    const card = (k, p, t) => { const on = k === cur(); return '<button type="button" class="pal-c' + (on ? ' on' : '') + '" data-palk="' + k + '" data-pal="' + (p[0] || '0') + '" aria-pressed="' + on + '">' + sw(p, t) + '<span class="pal-ok">' + (on ? (mode === 'me' ? 'انتخاب من' : 'پالت فعلی') : 'انتخاب') + '</span></button>'; };
    const grid = () => { let h = '';
      if(mode === 'me'){ const pj = PAL_DEFS.find(x => x[0] === palProj()) || PAL_DEFS[0]; h += card('def', pj, 'پیش‌فرض پروژه'); }
      h += PAL_DEFS.map(p => card(mode === 'me' ? (p[0] || '0') : p[0], p)).join(''); return h; };
    const subs = {me: 'فقط برای خودت و روی همین دستگاه. اگر «پیش‌فرض پروژه» را بزنی، پالتی که مدیر برای پروژه گذاشته دیده می‌شود.',
      all: root ? 'پیش‌فرض همهٔ پروژه‌ها و همهٔ کاربرانی که خودشان پالتی انتخاب نکرده‌اند.' : 'پیش‌فرض همهٔ کاربران این پروژه که خودشان پالتی انتخاب نکرده‌اند.'};
    const tabs = isA ? '<div class="pal-md" role="tablist"><button type="button" role="tab" data-palmd="me" class="on" aria-selected="true">برای خودم</button><button type="button" role="tab" data-palmd="all" aria-selected="false">برای همه (پیش‌فرض پروژه)</button></div>' : '';
    const m = fxModal('palM', 'رنگ سایت', subs[mode], tabs + '<div class="pal-g">' + grid() + '</div>', true);
    const B = m.querySelector('.fx-bd') || m;
    const redraw = () => { B.querySelector('.pal-g').innerHTML = grid(); const sp = m.querySelector('.fx-sub'); if(sp) sp.textContent = subs[mode];
      B.querySelectorAll('[data-palmd]').forEach(b => { const on = b.dataset.palmd === mode; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
      try{ document.querySelectorAll('[data-palnm]').forEach(x => x.textContent = palName(palEff())); }catch(e){}
      try{ document.querySelectorAll('.pal-sw').forEach(x => { x.outerHTML = window.palSwHtml(); }); }catch(e){} };
    if(mode !== 'me') redraw();
    B.addEventListener('click', async e => {
      const md = e.target.closest('[data-palmd]'); if(md){ mode = md.dataset.palmd; redraw(); return; }
      const b = e.target.closest('[data-palk]'); if(!b || b.classList.contains('on') || B.dataset.busy) return;
      const k = b.dataset.palk;
      if(mode === 'me'){ try{ if(k === 'def') localStorage.removeItem(PAL_ME); else localStorage.setItem(PAL_ME, k); }catch(er){}
        palApply(); redraw(); shrToast(k === 'def' ? 'پالت پیش‌فرض پروژه برگشت' : 'پالت «' + palName(k === '0' ? '' : k) + '» برای تو ذخیره شد'); return; }
      B.dataset.busy = '1';
      try{
        if(root){ await sysRuleSet({pal: k || null}); if(window.__pmRules && window.__pmRules.pal) await coRuleSet({pal: null}); }
        else await coRuleSet({pal: k || null});
        palApply(); redraw(); shrToast('پالت پیش‌فرض «' + palName(k) + '» ذخیره شد' + (palMine() ? '؛ خودت پالت شخصی داری' : ''));
      }catch(er){ palApply(); showDialog('err', 'ذخیره نشد', friendlyErr(er)); }
      delete B.dataset.busy; });
  };
  /* انتخاب کاربر برای «مشاهده به‌جای کاربر» (فقط مدیر اصلی) */
  window.viewAsPick = function(){
    let root = false; try{ root = isRootUser(); }catch(e){} if(!root){ showDialog('warn', 'فقط مدیر اصلی', 'این ابزار فقط برای مدیر اصلی سامانه است.'); return; }
    /* فقط اعضای همین پروژه: مشاهده به‌جای کسی که عضو این پروژه نیست معنی ندارد */
    const L = (function(){ try{ return listNames(); }catch(e){ return []; } })().filter(n => !isRootName(n) && (!window.__pjPeopleOk || window.__pjPeopleOk(n)));
    const row = n => { const co = extParty.get(nameKey(n)) || '', rl = (function(){ try{ return roleOf(n) || ''; }catch(e){ return ''; } })(), a = window.accOf ? window.accOf(n) : {t: ''};
      return '<button type="button" class="va-r" data-vago="' + esc(n) + '" data-vaq="' + esc((n + ' ' + rl + ' ' + co + ' ' + a.t).toLowerCase()) + '">' + avatarHtml(n, 'sm', true) + '<span><b>' + esc(n) + '</b><small>' + esc([rl || 'بدون سمت', a.t, co ? 'تیم: ' + co : ''].filter(Boolean).join(' · ')) + '</small></span><em>مشاهده ‹</em></button>'; };
    const m = fxModal('vaM', 'مشاهده به‌جای کاربر', 'سایت با سمت، نوع دسترسی، تیم و پروژهٔ همان شخص باز می‌شود تا ببینید دقیقاً چه می‌بیند و چه می‌تواند. در این حالت هیچ ثبت، ویرایش یا حذفی انجام نمی‌شود. محدودیت‌های سمت سرور را نشان نمی‌دهد (همهٔ داده با نشست شما خوانده می‌شود و سایت همان فیلترهای آن شخص را اعمال می‌کند).',
      '<label class="mx-q"><input type="search" data-vaq="1" placeholder="جست‌وجوی نام، سمت یا تیم…" autocomplete="off"></label><div class="va-l">' + L.map(row).join('') + '</div>', true);
    const B = m.querySelector('.fx-bd');
    B.addEventListener('input', e => { if(!e.target.matches('[data-vaq="1"]')) return; const q = e.target.value.trim().toLowerCase(); B.querySelectorAll('.va-r').forEach(r => { r.hidden = !!q && r.dataset.vaq.indexOf(q) === -1; }); });
    B.addEventListener('click', e => { const b = e.target.closest('[data-vago]'); if(b) window.viewAsStart(b.dataset.vago); });
  };
  /* نوار بالای صفحه در حالت مشاهده */
  if(window.viewAsOn && window.viewAsOn()) setTimeout(function vaBar(){ if(document.getElementById('vaBar')) return; const me = activeUserName(), co = extParty.get(nameKey(me)) || '';
    const b = document.createElement('div'); b.id = 'vaBar'; b.innerHTML = '<span class="va-dot"></span><b>مشاهده به‌عنوان: ' + esc(me) + '</b><small>' + esc([(function(){ try{ return roleOf(me) || 'بدون سمت'; }catch(e){ return ''; } })(), co ? 'تیم: ' + co : 'تیم اصلی'].join(' · ')) + ' — فقط دیدن؛ ثبت و ویرایش غیرفعال است</small><button type="button" data-vapick="1">کاربر دیگر</button><button type="button" data-vastop="1">بازگشت به حساب خودم</button>';
    document.body.appendChild(b); document.documentElement.classList.add('va-on'); }, 1500);
  /* «کاربر دیگر»: برگشت به حساب خودم و باز شدن خودکار انتخاب‌گر */
  document.addEventListener('click', e => { if(e.target.closest && e.target.closest('[data-vastop]')){ window.viewAsStop(); } else if(e.target.closest && e.target.closest('[data-vapick]')){ try{ sessionStorage.setItem('siteLogM.vaPick', '1'); }catch(er){} window.viewAsStop(); } }, true);
  setTimeout(() => { try{ if(sessionStorage.getItem('siteLogM.vaPick') === '1' && !window.viewAsOn()){ sessionStorage.removeItem('siteLogM.vaPick'); window.viewAsPick(); } }catch(e){} }, 4000);

