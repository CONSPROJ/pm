  /* ====== شمارهٔ تماس نیروهای پروژه ======
     هر کس خودش شماره‌اش را ثبت و تأیید می‌کند و خودش تصمیم می‌گیرد همکاران ببینند یا نه.
     مدیر سامانه می‌تواند شماره‌ای پیشنهاد کند، ولی تا خود فرد تأیید نکند جایی نشان داده نمی‌شود.
     جای ذخیره: lists با نوع «پرسنل — تماس» و مقدار «نام¦{p, ok, sh, pend, by}» */
  const SPH_KIND = 'پرسنل — تماس';
  const sph = new Map();
  try{ (JSON.parse(localStorage.getItem('siteLogM.sph.v1') || '[]') || []).forEach(o => { if(o && o.n) sph.set(nameKey(o.n), o); }); }catch(e){}
  function sphLoad(lists){
    sph.clear();
    (lists[SPH_KIND] || []).forEach(v => { const i = String(v).indexOf('¦'); if(i < 1) return;
      try{ const o = JSON.parse(String(v).slice(i + 1)) || {}; o.n = String(v).slice(0, i); sph.set(nameKey(o.n), o); }catch(e){} });
    try{ localStorage.setItem('siteLogM.sph.v1', JSON.stringify(Array.from(sph.values()))); }catch(e){}
  }
  function sphOf(n){ return sph.get(nameKey(n || '')) || null; }
  window.sphOf = sphOf;
  /* شماره‌ای که دیگران می‌بینند: تأییدشده و با اجازهٔ نمایش (مدیر سامانه همهٔ شماره‌های تأییدشده را می‌بیند) */
  function sphShown(n){ const o = sphOf(n); if(!o || !o.ok || !o.p) return ''; let a = false; try{ a = isAdminUser(); }catch(e){}
    return o.sh || a || nameKey(n) === nameKey(activeUserName()) ? o.p : ''; }
  window.sphShown = sphShown;
  async function sphSave(n, o){
    await recDel(SPH_KIND, String(n)).catch(() => {});
    if(o){ const c = {}; ['p','ok','sh','pend','by'].forEach(k => { if(o[k]) c[k] = o[k]; });
      await recPut(SPH_KIND, n, c, 'ignore');
      c.n = n; sph.set(nameKey(n), c); }
    else sph.delete(nameKey(n));
    try{ localStorage.setItem('siteLogM.sph.v1', JSON.stringify(Array.from(sph.values()))); }catch(e){}
    try{ clearNetCache(); }catch(e){}
  }
  const sphValid = p => telOf(p).replace(/^\+/, '').length >= 7;
  /* برگهٔ کوچک ثبت شماره: برای خود فرد (ثبت و تأیید) یا مدیر سامانه (پیشنهاد) */
  function sphSheet(n){
    const o = sphOf(n) || {}, me = nameKey(n) === nameKey(activeUserName());
    let m = document.getElementById('sphModal'); if(m) m.remove();
    m = document.createElement('div'); m.id = 'sphModal'; m.className = 'sph-ov';
    const pv = o.p ? toFa(o.p) : '';
    m.innerHTML = '<div class="sph-box" role="dialog" aria-modal="true" aria-label="شمارهٔ تماس">'
      + '<div class="sph-h"><span class="sph-ic">' + CTC_I.tel + '</span><span><b>' + (me ? 'شمارهٔ تماس من' : 'شمارهٔ تماس ' + esc(n)) + '</b><small>'
      +   (me ? 'فقط با تأیید خودتان ثبت می‌شود' : 'پیشنهاد شما تا تأیید خود ' + esc(n) + ' جایی نشان داده نمی‌شود') + '</small></span>'
      +   '<button type="button" class="sph-x" data-sphx="1" aria-label="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div>'
      + (me && o.pend && !o.ok ? '<div class="sph-pnd"><b>' + esc(o.by || 'مدیر سامانه') + ' این شماره را برای شما ثبت کرده:</b><span dir="ltr">' + pv + '</span><small>اگر درست است تأیید کنید؛ بدون تأیید شما به کسی نشان داده نمی‌شود.</small></div>' : '')
      + (!me && o.ok ? '<div class="sph-pnd ok"><b>شمارهٔ تأییدشده</b><span dir="ltr">' + pv + '</span><small>' + (o.sh ? 'همکاران می‌بینند' : 'فقط مدیر سامانه می‌بیند') + '</small></div>' : '')
      + '<label class="ctc-f"><span>تلفن همراه</span><input type="tel" dir="ltr" inputmode="tel" class="sph-in" value="' + esc(pv) + '" placeholder="۰۹۱۲…" autocomplete="tel"></label>'
      + (me ? '<label class="sph-ck"><input type="checkbox" class="sph-sh"' + (o.ok ? (o.sh ? ' checked' : '') : ' checked') + '><span>همکاران پروژه این شماره را ببینند</span><small>خاموش: فقط مدیر سامانه می‌بیند</small></label>' : '')
      + '<div class="sph-act"><button type="button" class="mx-btn pri" data-sphok="' + esc(n) + '">' + (me ? (o.pend && !o.ok ? 'تأیید و ثبت' : 'ثبت') : 'ثبت پیشنهاد') + '</button>'
      +   (o.p ? '<button type="button" class="mx-btn" data-sphdel="' + esc(n) + '">' + (me ? 'حذف شماره' : 'برداشتن') + '</button>' : '') + '</div></div>';
    document.body.appendChild(m);
    const i = m.querySelector('.sph-in'); if(i) setTimeout(() => i.focus(), 40);
  }
  document.addEventListener('click', async e => {
    const t = e.target; if(!t.closest) return;
    if(t.closest('#pfPhone')){ e.stopPropagation(); sphSheet(activeUserName()); return; }
    if(t.closest('#pfPrf')){ e.stopPropagation(); try{ window.onbLoad(true).then(() => window.onbOpen()); }catch(er){} return; }
    const sp = t.closest('[data-sphedit]'); if(sp){ e.stopPropagation(); sphSheet(sp.dataset.sphedit); return; }
    const m = document.getElementById('sphModal'); if(!m) return;
    if(t === m || t.closest('[data-sphx]')){ m.remove(); return; }
    const ok = t.closest('[data-sphok]'), dl = t.closest('[data-sphdel]');
    if(!ok && !dl) return;
    const n = ok ? ok.dataset.sphok : dl.dataset.sphdel, me = nameKey(n) === nameKey(activeUserName());
    let adm = false; try{ adm = isAdminUser(); }catch(err){}
    if(!me && !adm) return;
    const b = ok || dl; b.disabled = true;
    try{
      if(dl){ await sphSave(n, null); }
      else{
        const p = toEn(String(m.querySelector('.sph-in').value || '')).replace(/[^\d+]/g, '');
        if(!sphValid(p)){ b.disabled = false; showDialog('warn', 'شماره درست نیست', 'یک شمارهٔ تلفن معتبر بنویسید.'); return; }
        const o0 = sphOf(n) || {};
        if(me) await sphSave(n, {p, ok: 1, sh: m.querySelector('.sph-sh').checked ? 1 : 0});
        /* پیشنهاد مدیر: اگر همان شمارهٔ تأییدشده است چیزی عوض نمی‌شود */
        else if(!(o0.ok && telOf(o0.p) === telOf(p))){ await sphSave(n, {p, pend: 1, by: activeUserName()});
          try{ await nudgeTo(n, MSG_KIND, '', 'برای شما یک شمارهٔ تماس پیشنهاد شده؛ از «تنظیمات ← شمارهٔ تماس من» تأیید یا اصلاحش کنید. تا تأیید شما به کسی نشان داده نمی‌شود.'); }catch(err){} }
      }
      m.remove();
      try{ shrToast(dl ? 'شماره برداشته شد' : me ? 'شمارهٔ شما ثبت شد' : 'پیشنهاد ثبت شد؛ منتظر تأیید ' + n); }catch(err){}
      try{ ctcRepaint(); }catch(err){}
      try{ if(document.getElementById('pfPhone')) renderProfile(); }catch(err){}
    }catch(err){ b.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(err)); }
  }, true);
  /* کنترل‌های تنظیمات */
  document.addEventListener('click', async e => {
    const sp = e.target.closest('[data-stp]');
    const st = e.target.closest('[data-stt]');
    const rl = e.target.closest('#stReload');
    if(e.target.closest('#stVer')){ e.preventDefault(); e.stopPropagation(); try{ pmVerOpen(); }catch(err){} return; }
    if(!sp && !st && !rl) return;
    if(rl){ try{ const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))); }catch(err){} location.reload(); return; }
    if(sp){
      const [k, v] = sp.dataset.stp.split('|');
      if(k === 'theme'){ try{ window.__setTheme(v); }catch(err){} }
      else if(k === 'layoutAll'){ layDefSave(v); }
      else uprefSet(k, v);
      sp.parentElement.querySelectorAll('button').forEach(b => { const on = b === sp; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
      return;
    }
    if(st.disabled) return;
    const k = st.dataset.stt;
    let on = !st.classList.contains('on');
    if(k === 'push'){
      if(st.dataset.busy) return;
      st.dataset.busy = '1'; st.classList.add('busy');
      try{ on ? await pushEnable() : await pushDisable(); }
      catch(err){ try{ showDialog('warn', 'اعلان فعال نشد', String(err && err.message || err)); }catch(e2){} }
      delete st.dataset.busy; st.classList.remove('busy');
      pushPaint();
      return;
    }
    if(k === 'sysn' && on){
      try{ const r = await Notification.requestPermission(); on = r === 'granted'; }catch(err){ on = false; }
      if(!on){ try{ shrToast('مرورگر اجازهٔ اعلان نداد'); }catch(err){} }
    }
    uprefSet(k, on);
    st.classList.toggle('on', on); st.setAttribute('aria-checked', on);
    if(k === 'sound' && on) upChime();
  });
