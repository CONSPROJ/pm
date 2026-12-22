  /* ====== کاور پروفایل ======
     هر کس روی پروفایل خودش (و ادمین برای همه) یک عکس کاور می‌گذارد. عکس در
     مرورگر به ۱۲۰۰×۴۰۰ بریده و فشرده می‌شود و در ستون cover_url جدول people
     می‌نشیند؛ فقط وقتی پروفایلی باز است خوانده می‌شود تا بار صفحه سبک بماند. */
  const PF_COVER_LS = 'siteLogM.covers.v1';
  let pfCovers = {}; try{ pfCovers = JSON.parse(localStorage.getItem(PF_COVER_LS) || '{}') || {}; }catch(e){ pfCovers = {}; }
  let pfCoverCol = true;
  const pfCoverOk = u => /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(String(u || '')) || /^https:\/\/[^\s"'()<>\\]+$/.test(String(u || ''));
  /* جای عمودی کاور (۰ بالا تا ۱۰۰ پایین) با «#y=.» در انتهای همان مقدار ذخیره می‌شود */
  const pfCoverSplit = u => { const m = String(u || '').match(/#y=(\d{1,3})$/); return {url: m ? String(u).slice(0, m.index) : String(u || ''), y: m ? Math.max(0, Math.min(100, +m[1])) : 50}; };
  const pfCoverOf = n => { const u = pfCovers[nameKey(n || '')]; return u && pfCoverOk(pfCoverSplit(u).url) ? u : ''; };
  const pfCoverStyle = u => { if(!u) return ''; const p = pfCoverSplit(u); return ' style="background-image:url(&quot;' + esc(p.url) + '&quot;);background-position:50% ' + p.y + '%"'; };
  const pfCanAdmin = () => { try{ return isAdminUser(); }catch(e){ return false; } };
  function pfCoverKeep(){
    /* فقط چند کاور آخر در حافظهٔ دستگاه */
    const ks = Object.keys(pfCovers); while(ks.length > 12){ delete pfCovers[ks.shift()]; }
    try{ localStorage.setItem(PF_COVER_LS, JSON.stringify(pfCovers)); }catch(e){ try{ localStorage.removeItem(PF_COVER_LS); }catch(e2){} }
  }
  function pfCoverPaint(name){
    const u = pfCoverOf(name);
    document.querySelectorAll('.pf2-cover[data-cover-for]').forEach(el => {
      if(nameKey(el.dataset.coverFor) !== nameKey(name)) return;
      el.classList.toggle('has-img', !!u);
      const p = pfCoverSplit(u);
      el.style.backgroundImage = u ? 'url("' + p.url + '")' : '';
      el.style.backgroundPosition = u ? '50% ' + p.y + '%' : '';
      const mv = el.querySelector('[data-pf-cover-move]');
      if(!u && mv) mv.remove();
      if(u && !mv){ const acts = el.querySelector('.pf2-cv-acts'); if(acts) acts.insertAdjacentHTML('afterbegin', '<button type="button" class="pf2-cv-b" data-pf-cover-move="' + esc(name) + '" title="جابه‌جایی کاور">' + PF_COVER_MV + '<span>جابه‌جایی</span></button>'); }
      const del = el.querySelector('[data-pf-cover-del]');
      if(!u && del) del.remove();
      
    });
  }
  /* اگر ستون cover_url هنوز ساخته نشده، کاور در nudges با نوع «کاور پروفایل»
     می‌نشیند تا بدون SQL هم کار کند */
  const PF_COVER_KIND = 'کاور پروفایل';
  const pfColErr = e => /cover_url|42703|column|schema cache/i.test(String(e && (e.message || e)));
  async function pfCoverNudgeGet(name){
    const r = await supaFetch('nudges?select=message&kind=eq.' + encodeURIComponent(PF_COVER_KIND) + '&item_id=eq.' + encodeURIComponent(nameKey(name)) + '&order=created_at.desc&limit=1');
    return (r && r[0] && r[0].message) || '';
  }
  async function pfCoverNudgeSet(name, u){
    await supaFetch('nudges?kind=eq.' + encodeURIComponent(PF_COVER_KIND) + '&item_id=eq.' + encodeURIComponent(nameKey(name)), {method:'DELETE'});
    if(u) await supaFetch('nudges', {method:'POST', body:[{date_fa: todayShamsi(), from_name: activeUserName(), to_name: 'پروفایل', kind: PF_COVER_KIND, item_id: nameKey(name), title: name, message: u, seen: true}]});
  }
  async function pfCoverLoad(name){
    if(!name) return;
    let u = '';
    try{
      if(pfCoverCol){
        const r = await supaFetch('people?select=cover_url&name=eq.' + encodeURIComponent(name), {prefer:'return=representation'});
        u = (r && r[0] && r[0].cover_url) || '';
      }
    }catch(e){ if(pfColErr(e)) pfCoverCol = false; }
    if(!u){ try{ u = await pfCoverNudgeGet(name); }catch(e){} }
    const k = nameKey(name);
    if((pfCovers[k] || '') === u) return;
    if(u) pfCovers[k] = u; else delete pfCovers[k];
    pfCoverKeep(); pfCoverPaint(name);
  }
  async function pfCoverSave(name, u){
    let viaCol = pfCoverCol;
    if(viaCol){
      try{
        const rows = await supaFetch('people?name=eq.' + encodeURIComponent(name), {method:'PATCH', body:{cover_url: u || null}, prefer:'return=representation'});
        if(!rows || !rows.length) await supaFetch('people?on_conflict=name', {method:'POST', headers:{'Prefer':'resolution=merge-duplicates'}, body:[{name, cover_url: u || null, role: roleOf(name) || null}]});
      }catch(e){ if(!pfColErr(e)) throw e; pfCoverCol = false; viaCol = false; }
    }
    if(!viaCol) await pfCoverNudgeSet(name, u);
    else { try{ await pfCoverNudgeSet(name, ''); }catch(e){} }
    const k = nameKey(name);
    if(u) pfCovers[k] = u; else delete pfCovers[k];
    pfCoverKeep(); pfCoverPaint(name);
  }
  document.addEventListener('click', async e => {
    const b = e.target.closest && e.target.closest('[data-pf-cover], [data-pf-cover-del]'); if(!b) return;
    e.preventDefault(); e.stopPropagation();
    const del = b.hasAttribute('data-pf-cover-del'), name = del ? b.dataset.pfCoverDel : b.dataset.pfCover;
    if(!(nameKey(name) === nameKey(activeUserName()) || pfCanAdmin())) return;
    if(del){
      if(!(await askConfirm('برداشتن کاور', 'کاور پروفایل برداشته شود؟', 'برداشتن'))) return;
      try{ await pfCoverSave(name, ''); }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); }
      return;
    }
    /* در iPhone فایل‌گزین باید داخل صفحه باشد وگرنه change نمی‌آید */
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
    inp.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0;';
    document.body.appendChild(inp);
    inp.onchange = async () => {
      const f = inp.files && inp.files[0]; setTimeout(() => { try{ inp.remove(); }catch(err){} }, 0); if(!f) return;
      const cv = document.querySelector('.pf2-cover[data-cover-for="' + CSS.escape(name) + '"]');
      if(cv) cv.classList.add('busy');
      try{
        let u = '';
        try{ u = await imgCrop(f, 2.6, 1500, 'برش عکس کاور', 520000); }catch(err){ if(cv) cv.classList.remove('busy'); showDialog('err', 'عکس خوانده نشد', imgErrText(err)); return; }
        if(cv) cv.classList.remove('busy');
        if(!u) return;
        pfCoverAdjust(name, u, 50);
      }catch(err){
        showDialog('err', 'کاور ثبت نشد', friendlyErr(err));
      }
      if(cv) cv.classList.remove('busy');
    };
    inp.click();
  }, true);
  const PF_COVER_MV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/></svg>';
  /* حالت جابه‌جایی: عکس را بالا و پایین بکشید، بعد «ذخیره» */
  function pfCoverAdjust(name, url, y0){
    const cv = document.querySelector('.pf2-cover[data-cover-for="' + CSS.escape(name) + '"]'); if(!cv) return;
    const prev = {bi: cv.style.backgroundImage, bp: cv.style.backgroundPosition, has: cv.classList.contains('has-img')};
    let y = y0 == null ? 50 : y0;
    cv.classList.add('has-img', 'adj'); cv.style.backgroundImage = 'url("' + url + '")'; cv.style.backgroundPosition = '50% ' + y + '%';
    const bar = document.createElement('div'); bar.className = 'pf2-adj';
    bar.innerHTML = '<span class="pf2-adj-h">' + PF_COVER_MV + 'عکس را بالا یا پایین بکشید</span><span class="pf2-adj-b"><button type="button" class="pf2-cv-b" data-pf-cover-del="' + esc(name) + '">برداشتن کاور</button><button type="button" class="pf2-cv-b" data-adj="0">انصراف</button><button type="button" class="pf2-cv-b ok" data-adj="1">ذخیرهٔ کاور</button></span>';
    cv.appendChild(bar);
    let sy = null, y1 = y;
    const down = e => { if(e.target.closest('.pf2-adj-b, .pf2-cv-acts')) return; sy = e.clientY; y1 = y; cv.setPointerCapture && cv.setPointerCapture(e.pointerId); e.preventDefault(); };
    const move = e => { if(sy == null) return; const h = cv.offsetHeight || 160; y = Math.max(0, Math.min(100, y1 - (e.clientY - sy) * 100 / (h * 1.6))); cv.style.backgroundPosition = '50% ' + y.toFixed(1) + '%'; };
    const up = () => { sy = null; };
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    const done = () => { cv.removeEventListener('pointerdown', down); cv.removeEventListener('pointermove', move); cv.removeEventListener('pointerup', up); cv.removeEventListener('pointercancel', up); bar.remove(); cv.classList.remove('adj'); };
    bar.addEventListener('click', async e => {
      const b = e.target.closest('[data-adj]'); if(!b) return; e.stopPropagation();
      if(b.dataset.adj === '0'){ done(); cv.style.backgroundImage = prev.bi; cv.style.backgroundPosition = prev.bp; cv.classList.toggle('has-img', prev.has); return; }
      b.disabled = true; b.textContent = 'در حال ذخیره…'; cv.classList.add('busy');
      try{ await pfCoverSave(name, url + '#y=' + Math.round(y)); done(); try{ shrToast('کاور ثبت شد'); }catch(err){} }
      catch(err){ b.disabled = false; b.textContent = 'ذخیرهٔ کاور'; showDialog('err', 'کاور ثبت نشد', friendlyErr(err)); }
      cv.classList.remove('busy');
    });
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-pf-cover-move]'); if(!b) return;
    e.preventDefault(); e.stopPropagation();
    const name = b.dataset.pfCoverMove; if(!(nameKey(name) === nameKey(activeUserName()) || pfCanAdmin())) return;
    const p = pfCoverSplit(pfCoverOf(name)); if(!p.url) return;
    pfCoverAdjust(name, p.url, p.y);
  }, true);
  function profileHeader(name, st){
    const me = (nameKey(name) === nameKey(activeUserName()));
    const L = (typeof levelOf === 'function') ? levelOf(name) : 3;
    /* برای خودِ شخص فقط دو زبانه: «کارتابل» (پنل من، پنل مدیریتی، گزارش‌ها
       و مرخصی یک‌جا) و «تنظیمات» */
    const tabs = (me
          ? []
          : []);
    const k = st ? [
        ['ردیف گزارش', st.rows, ''],
        ['نفرات', st.men, ''],
        ['فعالیت باز', st.open, ''],
        ['بحرانی', st.warn, st.warn ? 'bad' : '']
      ] : null;
    return '<div class="pf2-hero lv' + L + '" style="--h:' + (function(){ try{ return pjHue(PJ.cur); }catch(e){ return 205; } })() + '">'
      + '<div class="pf2-cover' + (pfCoverOf(name) ? ' has-img' : '') + '" data-cover-for="' + esc(name) + '"' + pfCoverStyle(pfCoverOf(name)) + '>'
      +   ((me || pfCanAdmin()) ? '<span class="pf2-cv-acts">' + (pfCoverOf(name) ? '<button type="button" class="pf2-cv-b" data-pf-cover-move="' + esc(name) + '" title="جابه‌جایی کاور">' + PF_COVER_MV + '<span>جابه‌جایی</span></button>' : '') + '<button type="button" class="pf2-cv-b" data-pf-cover="' + esc(name) + '" title="تغییر کاور">' + PF_I.cam + '<span>کاور</span></button>'
      +     '' + '</span>' : '')
      + '</div>'
      + '<div class="pf2-id">'
      +   '<span class="pf2-ava">' + avatarHtml(name, 'lg', true)
      +     ((me || pfCanAdmin()) ? '<button type="button" class="pf2-cam" data-pf-ava="1" title="تغییر عکس" aria-label="تغییر عکس">' + PF_I.cam + '</button>' : '')
      +   '</span>'
      +   '<span class="pf2-nm"><b>' + esc(name) + '</b>'
      /* فقط سمت (و طرفِ سمت) نشان داده می‌شود؛ سطح دسترسی جای پروفایل نیست */
      +     '<small class="pf2-pos">' + (function(){ let sd = ''; try{ const I = ogPersonInfo(name); sd = I && I.side && I.side !== 'pm' ? OG_SIDE_T(I.side) : ''; }catch(e){}
              /* جایگاه در چارت: زیر نظر چه کسی و چند نفر زیر نظر او */
              let bs = '', tm = ''; try{ const B = window.ogBoss && ogBoss(name); if(B) bs = '<i class="pf2-up"' + (B.t === 'p' ? ' data-pfgo="' + esc(B.n) + '"' : B.t === 'e' ? ' data-hrprof="' + esc(B.n) + '"' : '') + '>زیر نظر <b>' + esc(B.n) + '</b></i>';
                const T = window.ogTeam ? ogTeam(name) : []; if(T.length) tm = '<i class="pf2-sd" title="' + esc(T.map(x => x.n).join('، ')) + '">' + toFa(T.length) + ' نفر زیر نظر</i>'; }catch(e){}
              /* سازمان یا تیم بیرونی شخص: نشان کلیک‌خور به فضای سازمان */
              let og2 = ''; try{ const co = window.extPartyOf ? window.extPartyOf(name) : ''; const L = (window.orgAll ? window.orgAll() : []).filter(o => o.m.some(x => nameKey(x.u) === nameKey(name))).map(o => o.n);
                const N = Array.from(new Set(L.concat(co ? [co] : []))); og2 = N.map(o => '<i class="pf2-org"' + ((window.orgHas && window.orgHas(o)) ? ' data-orgopen="' + esc(o) + '"' : '') + ' title="سازمان / تیم">' + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18M5 21V7l7-4 7 4v14"/><path d="M9 21v-5h6v5"/></svg>' + esc(o) + '</i>').join(''); }catch(e){}
              return '<i class="pf2-pc">' + esc(roleOf(name) || 'سمت تعیین نشده') + '</i>' + og2 + (sd ? '<i class="pf2-sd">' + esc(sd) + '</i>' : '') + bs + tm; })()
      +       (me ? '<i class="pf2-me">شما</i>' : '') + '</small></span>'
      +   (!me ? '<button type="button" class="pf2-chat" id="pfChatBtn">' + PF_I.msg + '<span>ارسال پیام</span></button>' : '')
      + '</div>'
      + (me ? '' : k ? '<div class="pf2-kpis">' + k.map(x =>
            '<div class="pf2-k' + (x[2] ? ' ' + x[2] : '') + '"><b>' + toFa(x[1] || 0) + '</b><u>' + x[0] + '</u></div>').join('')
          + '</div>' : '<div class="pf2-kpis sk"><div class="pf2-k"></div><div class="pf2-k"></div><div class="pf2-k"></div><div class="pf2-k"></div></div>')
      + '</div>'
      + (tabs.length ? '<div class="pf-tabs pf2-tabs" role="tablist">' : '<div hidden>')
      + tabs.map(([t, l]) => '<button type="button" class="pf-tab'
            + (profileState.tab === t ? ' on' : '') + '" data-ptab="' + t + '">'
            + '<span class="pf-ico">' + (PF_TAB_ICON[t] || '') + '</span>'
            + '<span class="pf-lbl">' + l + '</span>'
            + ((t === 'tasks' || t === 'kart') && profileState.warnCount
                ? '<span class="pf-tab-warn">' + toFa(profileState.warnCount) + '</span>' : '')
            + '</button>').join('')
      + '</div>';
  }
  /* سرتیتر بخش داخل پروفایل، هم‌شکل بقیهٔ برنامه */
  const pfSh = (ic, t, n, cls) => '<div class="pf2-sh' + (cls ? ' ' + cls : '') + '"><span class="ic">' + ic + '</span><h3>' + t + '</h3>'
    + (n != null && n !== '' ? '<span class="n">' + n + '</span>' : '') + '</div>';

