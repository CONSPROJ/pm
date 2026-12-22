  /* ====== تیپ سامانه (پالت رنگ) ======
     مدیر اصلی برای همهٔ پروژه‌ها (پیش‌فرض سامانه) یا مدیر پروژه برای همان پروژه یکی را برمی‌گزیند؛
     قاعدهٔ «pal» در «قوانین سامانه». ساختار سربرگ‌ها همان می‌ماند؛ رنگ سربرگ‌ها، جلد گروه‌ها، پس‌زمینه، دکمهٔ اصلی و نمودارها عوض می‌شود. */
  const PAL_DEFS = [["", "کلاسیک", "Classic", "#173548", "#2f6f8f", "#9fd3ea", "#eef2f7", ["#3d7fb0", "#2f8a5f", "#b07f12", "#6d5bb5", "#c0392b", "#2a8f86", "#7c828c"]], ["A", "زمرد و برنج", "Emerald & Brass", "#0e2f2a", "#1d4b41", "#c9a96a", "#f1f3f1", ["#2f5470", "#2d6a55", "#a07f3f", "#5b4a7a", "#8c3a3a", "#2e6b6a", "#5a6068"]], ["B", "سرمه‌ای و شامپاینی", "Midnight & Champagne", "#111a30", "#26385c", "#dcc6a0", "#f0f2f6", ["#2c4a78", "#3d6b5c", "#a68a55", "#5d4f86", "#8a3b48", "#2f6670", "#5b6270"]], ["C", "گرافیت و مس", "Graphite & Copper", "#1a1d22", "#33383f", "#d08b5b", "#f2f2f1", ["#3f5f78", "#4f6b4f", "#9c7a43", "#67526e", "#9a4632", "#3f6a68", "#5e636b"]], ["D", "نفتی و عاج", "Petrol & Ivory", "#0c2833", "#1e4d61", "#e6d6b4", "#eff3f4", ["#285b78", "#3e6e5a", "#a5864d", "#594a7c", "#8e4040", "#2b6e70", "#59646d"]], ["E", "آلو و رزگلد", "Plum & Rose Gold", "#241928", "#45293f", "#d9a891", "#f4f1f3", ["#3b5273", "#43685a", "#a3814e", "#66466c", "#8d3d4b", "#355f66", "#5f5a63"]], ["F", "سنگ و زیتون", "Stone & Olive", "#20241b", "#3d4530", "#cdbd8c", "#f2f2ee", ["#3f5a6a", "#4f6b45", "#9a7f45", "#5f5170", "#8f4636", "#3d6660", "#5e6158"]], ["G", "اقیانوس و مروارید", "Ocean & Pearl", "#0a2131", "#18435e", "#dde6ea", "#eef3f6", ["#2a5d84", "#2f6e62", "#9a8250", "#4f5b8f", "#8a4150", "#23707a", "#56636e"]], ["H", "قهوه و کرم", "Espresso & Cream", "#22170f", "#46321f", "#e3cba0", "#f5f2ee", ["#3d566b", "#4d6a50", "#a07a3e", "#61506a", "#8e3f36", "#3d6662", "#64594f"]], ["I", "یاقوت و دود", "Garnet & Smoke", "#1c181b", "#3b2a31", "#d08a88", "#f3f1f2", ["#3e566e", "#47665a", "#9a7c4a", "#614b6b", "#8c2f3d", "#3a6266", "#5d5a5e"]], ["J", "نیلی و نقره", "Indigo & Silver", "#14173a", "#2b3172", "#c9cdd8", "#f1f2f7", ["#36509a", "#3a6b62", "#9a8450", "#5e4f94", "#8e3d52", "#2f6b7a", "#5c6070"]], ["K", "آجری و شنی", "Terracotta & Sand", "#2a1610", "#6a3322", "#e3c49c", "#f6f2ee", ["#3f5b78", "#4f6b4c", "#a77c3c", "#6a4f6e", "#9a3b2c", "#3f6966", "#665b54"]], ["L", "مریمی و کتان", "Sage & Linen", "#1d2923", "#3e5a4b", "#dccfb2", "#f2f4f1", ["#3d5d72", "#4b7058", "#a08448", "#5e5577", "#8f4a40", "#3a6b66", "#5b625c"]], ["M", "زغالی و کهربا", "Charcoal & Amber", "#141518", "#2c2e33", "#e2a23a", "#f2f2f2", ["#3d5a78", "#3f6a55", "#b07f22", "#5f5080", "#9a3e34", "#2f6a70", "#5e6168"]], ["N", "خاکستری و کاغذی", "Slate & Paper", "#1e2227", "#3a4048", "#e9e4da", "#f4f4f2", ["#46607a", "#4f6a58", "#9a8458", "#62597a", "#8c4a44", "#466b6a", "#62666c"]], ["O", "گردویی و شیری", "Walnut & Oat", "#2b2520", "#554a40", "#d8cbb8", "#f5f3ef", ["#4a6070", "#56694f", "#a0804a", "#665870", "#8e4a3c", "#48686a", "#6a6258"]], ["P", "مه و فولاد", "Fog & Steel", "#1c232b", "#45525f", "#cfd8e0", "#f1f3f5", ["#3f6488", "#456e5e", "#9a8556", "#5e5a86", "#8a4450", "#3a6c76", "#5f6870"]], ["Q", "طاووسی و طلایی", "Peacock & Gold", "#062a2e", "#0d5c63", "#e0b84f", "#eef4f3", ["#2d5f86", "#2f7058", "#a8821c", "#5a4f8a", "#9a3a3a", "#127078", "#56666a"]], ["R", "بادمجانی و لیمویی", "Aubergine & Citron", "#1f1330", "#4a2d6b", "#d9dc7a", "#f4f2f7", ["#3a5a8a", "#3f7058", "#8e8a2a", "#6a4a92", "#9a3a50", "#2f6a78", "#5e5a68"]], ["S", "شفق", "Dusk & Coral", "#2a1a2e", "#6b3a55", "#f2a48a", "#f7f2f2", ["#3f5a82", "#4a6c5a", "#a87a3e", "#6a4a7a", "#a8443e", "#3a6670", "#665c64"]], ["T", "جنگل و مس", "Forest & Copper", "#10241a", "#22513a", "#d39462", "#f0f4f1", ["#33607e", "#2f6e4a", "#a27a3c", "#5c527e", "#9c4630", "#2e6a66", "#596660"]], ["U", "لاجورد و فیروزه", "Lapis & Turquoise", "#0e1a45", "#1f3a8a", "#7fd6cf", "#eff2f8", ["#2a52a0", "#2f7a6a", "#9e8448", "#5c4c9a", "#9a3e52", "#1f7a82", "#5a6274"]]];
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
        + '<i style="background:linear-gradient(225deg,' + p[4] + ',' + p[3] + ')"><b style="background:' + p[5] + '"></b></i></button>'; }).join('') + '</span>'; };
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
    const sw = (p, t) => '<span class="pal-hv" style="background:radial-gradient(70% 140% at 0% 0%,color-mix(in srgb,' + p[5] + ' 22%,transparent),transparent 60%),linear-gradient(225deg,' + p[4] + ',' + p[3] + ')"><i style="background:' + p[5] + '"></i>' + (t ? '<b>' + t + '<small dir="ltr">' + esc(p[2]) + '</small></b>' : '<b dir="ltr">' + esc(p[2]) + '</b>') + '</span>'
      + '<span class="pal-gs" style="background:' + p[6] + '">' + p[7].map(c => '<i style="background:' + c + '"></i>').join('') + '</span>';
    const card = (k, p, t) => { const on = k === cur(); return '<button type="button" class="pal-c' + (on ? ' on' : '') + '" data-palk="' + k + '" aria-pressed="' + on + '">' + sw(p, t) + '<span class="pal-ok">' + (on ? (mode === 'me' ? 'انتخاب من' : 'پالت فعلی') : 'انتخاب') + '</span></button>'; };
    const grid = () => { let h = '';
      if(mode === 'me'){ const pj = PAL_DEFS.find(x => x[0] === palProj()) || PAL_DEFS[0]; h += card('def', pj, 'پیش‌فرض پروژه'); }
      h += PAL_DEFS.map(p => card(mode === 'me' ? (p[0] || '0') : p[0], p)).join(''); return h; };
    const subs = {me: 'فقط برای خودت و روی همین دستگاه. اگر «پیش‌فرض پروژه» را بزنی، پالتی که مدیر برای پروژه گذاشته دیده می‌شود.',
      all: root ? 'پیش‌فرض همهٔ پروژه‌ها و همهٔ کاربرانی که خودشان پالتی انتخاب نکرده‌اند.' : 'پیش‌فرض همهٔ کاربران این پروژه که خودشان پالتی انتخاب نکرده‌اند.'};
    const tabs = isA ? '<div class="pal-md" role="tablist"><button type="button" role="tab" data-palmd="me" class="on" aria-selected="true">برای خودم</button><button type="button" role="tab" data-palmd="all" aria-selected="false">برای همه (پیش‌فرض پروژه)</button></div>' : '';
    const m = fxModal('palM', 'پالت رنگ', subs[mode], tabs + '<div class="pal-g">' + grid() + '</div>', true);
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
        if(root){ await sysRuleSet({pal: k || null}); if(window.__pmRules && window.__pmRules.pal) await rulesPatch({pal: null}); }
        else await rulesPatch({pal: k || ''});
        palApply(); redraw(); shrToast('پالت پیش‌فرض «' + palName(k) + '» ذخیره شد' + (palMine() ? '؛ خودت پالت شخصی داری' : ''));
      }catch(er){ palApply(); showDialog('err', 'ذخیره نشد', friendlyErr(er)); }
      delete B.dataset.busy; });
  };
  async function coRuleSet(patch){ const L = await fxList('قوانین سامانه', true); const x = (L || []).find(r => r.id === 'cfg'); const cur = Object.assign({}, (x && x.o && x.o.v) || {}, patch);
    Object.keys(cur).forEach(k => { if(cur[k] === null) delete cur[k]; });
    await fxPut('قوانین سامانه', 'cfg', {v: cur, by: activeUserName(), at: Date.now()}); try{ Object.keys(window.__pmRules).forEach(k => delete window.__pmRules[k]); Object.assign(window.__pmRules, cur); localStorage.setItem('siteLogM.rules.' + pjHdrId(), JSON.stringify(cur)); }catch(e){} }
  window.coRuleSet = coRuleSet;
  /* «دسترسی تیم‌های بیرونی» (کنسول ← افراد و دسترسی): برای هر نوع تیم، کارهای مجاز، دید نقشه‌های در حال بررسی و فهرست افراد وصل‌شده */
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
  const corSysBtn = () => { let r = false; try{ r = isRootUser(); }catch(e){} return r ? '<button type="button" class="mini" data-corsys="1" title="این تنظیم پیش‌فرض همهٔ پروژه‌ها می‌شود؛ پروژه‌ای که خودش تنظیم دارد دست نمی‌خورد">پیش‌فرض همهٔ پروژه‌ها</button>' : ''; };
  window.coRulesOpen = function(tab, sec0){
    tab = tab || 'cons'; let sec = sec0 === 'in' ? 'in' : 'out';
    const caps = (typeof PERM_CAPS !== 'undefined' ? PERM_CAPS : []).filter(c => c.g !== 'سامانه');
    const paint = () => {
      const L = coCapsOf(tab), on = k => L ? L.indexOf(k) !== -1 : CO_OK.test(k), G = new Map(); caps.forEach(c => { if(!G.has(c.g)) G.set(c.g, []); G.get(c.g).push(c); });
      const linked = []; extParty.forEach((p, u) => { if(coTypeOf(p) === tab){ const n = (window.listNamesAll ? window.listNamesAll() : []).find(a => nameKey(a) === u) || u; linked.push([n, p]); } });
      return '<div class="cor"><div class="dq-tabs">' + CO_TYPES.map(([k, t]) => '<button type="button" class="' + (k === tab ? 'on' : '') + '" data-cort="' + k + '">' + t + '</button>').join('') + '</div>'
        + '<div class="cor-sec"><button type="button" class="' + (sec === 'out' ? 'on' : '') + '" data-corsec="out"><b>بیرون تیم</b><small>فضای پروژه: کار با تیم اصلی</small></button><button type="button" class="' + (sec === 'in' ? 'on' : '') + '" data-corsec="in"><b>داخل تیم</b><small>فضای تیم: مدیریت اعضای خودش</small></button></div>'
        + (sec === 'in' ? (function(){ const IN = caps.filter(c => /^(tab\.tasks|task\.|deck\.|alert\.|remind\.|write\.editOwn|leave\.|org\.team|mgr\.|notif\.)/.test(c.k));
            return '<p class="cor-h">در «فضای تیم» هر تیم فقط اعضای خودش را می‌بیند. این‌جا تعیین می‌کنید سرپرست تیم و اعضای عادی در فضای تیمشان چه کارهایی بکنند.</p>'
              + '<table class="cor-t"><thead><tr><th>کار</th><th>سرپرست تیم</th><th>عضو تیم</th></tr></thead><tbody>' + IN.map(c => '<tr><td><b>' + esc(c.t) + '</b>' + (c.d ? '<small>' + esc(c.d) + '</small>' : '') + '</td><td><input type="checkbox" data-corin="mgr" data-k="' + esc(c.k) + '"' + (window.coSpOn('mgr', tab, c.k) ? ' checked' : '') + '></td><td><input type="checkbox" data-corin="mem" data-k="' + esc(c.k) + '"' + (window.coSpOn('mem', tab, c.k) ? ' checked' : '') + '></td></tr>').join('') + '</tbody></table>'
              + '<div class="cor-f"><button type="button" class="mini" data-cordef="1">بازگشت به پیش‌فرض</button>' + corSysBtn() + '<button type="button" class="mini go" data-corsave="1">ذخیره</button></div>'; })() : '')
        + (sec === 'in' ? '' : '<p class="cor-h">کسی که به تیمی از این نوع وصل است در فضای پروژه فقط همین کارها را می‌تواند، و فقط روی اسناد تیم خودش. تیم اصلی (بی‌اتصال) دست نمی‌خورد.</p>')
        + (sec === 'in' ? '' : '<label class="cor-d"><input type="checkbox" data-cordraft="1"' + (coDraftOk2(tab) ? ' checked' : '') + '><span><b>نقشه‌های در حال بررسی تیم‌های دیگر را هم ببیند</b><small>خاموش: فقط نقشه‌های خودش و نقشه‌های تأییدشده</small></span></label>'
        + '<div class="cor-g">' + Array.from(G.entries()).map(([g, A]) => '<section><h5>' + esc(g) + '</h5>' + A.map(c => '<label><input type="checkbox" data-corcap="' + esc(c.k) + '"' + (on(c.k) ? ' checked' : '') + '><span>' + esc(c.t) + '</span></label>').join('') + '</section>').join('') + '</div>'
        + '<div class="cor-f"><button type="button" class="mini" data-cordef="1">بازگشت به پیش‌فرض</button>' + corSysBtn() + '<button type="button" class="mini go" data-corsave="1">ذخیره</button></div>')
        + '<section class="cor-l"><h5>افراد وصل‌شده از این نوع <em>' + toFa(linked.length) + '</em></h5>' + (linked.length ? linked.map(([n, p]) => '<div>' + avatarHtml(n, 'xs', true) + '<b>' + esc(n) + '</b><small>' + esc(p) + '</small><label class="cor-m"><input type="checkbox" data-cormgr="' + esc(n) + '"' + (window.coIsMgr(n) ? ' checked' : '') + '> سرپرست تیم</label><button type="button" class="mini" data-corunl="' + esc(n) + '">برداشتن اتصال</button></div>').join('') : '<small>کسی وصل نیست. اتصال از دعوت، «کاربران» یا ✎ روی کارت چارت.</small>') + '</section></div>';
    };
    const m = fxModal('corM', 'دسترسی تیم‌های بیرونی', 'محدودیت‌های طراحان، مشاوران، کارفرما و پیمانکاران بیرونی؛ برای هر پروژه جدا', paint(), true), B = m.querySelector('.fx-bd');
    B.onchange = async e => { const c = e.target.closest('[data-cormgr]'); if(!c) return; c.disabled = true; try{ await window.coMgrSet(c.dataset.cormgr, c.checked); shrToast(c.checked ? c.dataset.cormgr + ' سرپرست تیم شد' : 'برداشته شد'); }catch(er){ c.checked = !c.checked; showDialog('err', 'ثبت نشد', friendlyErr(er)); } finally{ c.disabled = false; } };
    B.onclick = async e => {
      const t = e.target.closest('[data-cort]'); if(t){ tab = t.dataset.cort; B.innerHTML = paint(); return; }
      const sc = e.target.closest('[data-corsec]'); if(sc){ sec = sc.dataset.corsec; B.innerHTML = paint(); return; }
      if(e.target.closest('[data-cordef]')){ await coRuleSet(sec === 'in' ? {['coSpMgr.' + tab]: null, ['coSpMem.' + tab]: null} : {['coCaps.' + tab]: null, ['coDraft.' + tab]: null}); B.innerHTML = paint(); shrToast('به پیش‌فرض برگشت'); return; }
      const u = e.target.closest('[data-corunl]'); if(u){ if(!(await askConfirm('برداشتن اتصال', u.dataset.corunl + ' دیگر محدود به تیم نیست و مثل تیم اصلی دسترسی می‌گیرد.', 'برداشتن'))) return; await window.extSaveParty(u.dataset.corunl, ''); B.innerHTML = paint(); return; }
      const sy = e.target.closest('[data-corsys]'); if(sy){ const g = r => Array.from(B.querySelectorAll('[data-corin="' + r + '"]:checked')).map(x => x.dataset.k).join(',');
        const patch = sec === 'in' ? {['coSpMgr.' + tab]: g('mgr'), ['coSpMem.' + tab]: g('mem')} : {['coCaps.' + tab]: Array.from(B.querySelectorAll('[data-corcap]:checked')).map(x => x.dataset.corcap).join(','), ['coDraft.' + tab]: B.querySelector('[data-cordraft]').checked ? '1' : '0'};
        if(!(await askConfirm('پیش‌فرض همهٔ پروژه‌ها', 'این تنظیم برای همهٔ پروژه‌هایی که خودشان تنظیم جدا ندارند اعمال می‌شود.', 'ثبت'))) return;
        sy.disabled = true; try{ await sysRuleSet(patch); shrToast('پیش‌فرض همهٔ پروژه‌ها ثبت شد'); }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); } finally{ sy.disabled = false; } return; }
      const sv = e.target.closest('[data-corsave]'); if(!sv) return; sv.disabled = true;
      if(sec === 'in'){ const g = r => Array.from(B.querySelectorAll('[data-corin="' + r + '"]:checked')).map(x => x.dataset.k).join(',');
        try{ await coRuleSet({['coSpMgr.' + tab]: g('mgr'), ['coSpMem.' + tab]: g('mem')}); shrToast('دسترسی داخل تیم ذخیره شد'); }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); } finally{ sv.disabled = false; } return; }
      const ks = Array.from(B.querySelectorAll('[data-corcap]:checked')).map(x => x.dataset.corcap), dr = B.querySelector('[data-cordraft]').checked;
      try{ await coRuleSet({['coCaps.' + tab]: ks.join(','), ['coDraft.' + tab]: dr ? '1' : '0'}); shrToast('دسترسی ' + (CO_TYPES.find(x => x[0] === tab) || [])[1] + ' ذخیره شد'); }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); } finally{ sv.disabled = false; } };
  };
  const coDraftOk2 = t => { let v = ''; try{ v = window.pmRule ? window.pmRule('coDraft.' + t, '') : ''; }catch(e){} return v === '' || v == null ? CO_DRAFT_DEF[t] : v === '1'; };

