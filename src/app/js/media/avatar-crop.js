  /* ====== بارگذاری و برش عکس ======
     خواندن عکس با createImageBitmap (چرخش درست عکس گوشی) و در صورت نبود، با URL محلی.
     پنجرهٔ برش: کشیدن برای جابه‌جایی و نوار برای بزرگ‌نمایی؛ خروجی با نسبت خواسته‌شده. */
  async function imgDecode(file){
    if(window.createImageBitmap){ try{ return await createImageBitmap(file, {imageOrientation: 'from-image'}); }catch(e){} try{ return await createImageBitmap(file); }catch(e){} }
    return await new Promise((res, rej) => { const u = URL.createObjectURL(file), im = new Image();
      im.onload = () => { res(im); setTimeout(() => URL.revokeObjectURL(u), 1000); };
      im.onerror = () => { URL.revokeObjectURL(u); rej(new Error(/hei[cf]/i.test(file.type + file.name) ? 'heic' : 'decode')); }; im.src = u; });
  }
  function imgEncode(c, max){
    let out = '';
    for(const q of [0.85, 0.72, 0.6, 0.48]){
      try{ out = c.toDataURL('image/webp', q); }catch(e){ out = ''; }
      if(!out || out.indexOf('image/webp') === -1) out = c.toDataURL('image/jpeg', q);
      if(!max || out.length < max) break;
    }
    return out;
  }
  /* aspect = پهنا/ارتفاع، outW = پهنای خروجی؛ با انصراف null برمی‌گرداند */
  async function imgCrop(file, aspect, outW, title, maxLen){
    const im = await imgDecode(file);
    const iw = im.width, ih = im.height;
    return await new Promise(resolve => {
      const bg = document.createElement('div'); bg.className = 'icp-bg';
      bg.innerHTML = '<div class="icp" role="dialog" aria-modal="true"><div class="icp-h"><b>' + esc(title || 'برش عکس') + '</b><small>عکس را بکشید و با نوار بزرگ کنید</small></div>'
        + '<div class="icp-st"><canvas class="icp-c"></canvas><i class="icp-fr' + (aspect === 1 ? ' rd' : '') + '"></i></div>'
        + '<input type="range" dir="ltr" class="icp-z" min="1" max="4" step="0.01" value="1" aria-label="بزرگ‌نمایی">'
        + '<div class="icp-f"><button type="button" class="mini" data-icp="no">انصراف</button><button type="button" class="mini go" data-icp="ok">ثبت عکس</button></div></div>';
      document.body.appendChild(bg);
      const st = bg.querySelector('.icp-st'), cv = bg.querySelector('.icp-c'), zr = bg.querySelector('.icp-z');
      const SW = Math.min(360, window.innerWidth - 48), SH = Math.round(SW / aspect);
      st.style.width = SW + 'px'; st.style.height = SH + 'px'; cv.width = SW * 2; cv.height = SH * 2; cv.style.width = SW + 'px'; cv.style.height = SH + 'px';
      const base = Math.max(SW / iw, SH / ih); let z = 1, cx = iw / 2, cy = ih / 2;
      const clamp = () => { const sc = base * z, hw = SW / sc / 2, hh = SH / sc / 2; cx = Math.min(Math.max(cx, hw), iw - hw); cy = Math.min(Math.max(cy, hh), ih - hh); };
      const draw = () => { clamp(); const sc = base * z, ctx = cv.getContext('2d'); ctx.clearRect(0, 0, cv.width, cv.height);
        ctx.drawImage(im, cx - SW / sc / 2, cy - SH / sc / 2, SW / sc, SH / sc, 0, 0, cv.width, cv.height); };
      draw();
      let drag = null;
      st.addEventListener('pointerdown', e => { drag = {x: e.clientX, y: e.clientY, cx, cy}; st.setPointerCapture(e.pointerId); });
      st.addEventListener('pointermove', e => { if(!drag) return; const sc = base * z; cx = drag.cx - (e.clientX - drag.x) / sc; cy = drag.cy - (e.clientY - drag.y) / sc; draw(); });
      st.addEventListener('pointerup', () => { drag = null; }); st.addEventListener('pointercancel', () => { drag = null; });
      st.addEventListener('wheel', e => { e.preventDefault(); z = Math.min(4, Math.max(1, z * (e.deltaY < 0 ? 1.08 : .92))); zr.value = z; draw(); }, {passive: false});
      zr.addEventListener('input', () => { z = +zr.value; draw(); });
      const done = v => { bg.remove(); resolve(v); };
      bg.addEventListener('click', e => { const b = e.target.closest('[data-icp]'); if(!b) return;
        if(b.dataset.icp === 'no') return done(null);
        const sc = base * z, w = SW / sc, h = SH / sc, OW = Math.min(outW, Math.round(w)) || outW, OH = Math.round(OW / aspect);
        const c = document.createElement('canvas'); c.width = OW; c.height = OH;
        c.getContext('2d').drawImage(im, cx - w / 2, cy - h / 2, w, h, 0, 0, OW, OH);
        done(imgEncode(c, maxLen)); });
    });
  }
  window.imgCrop = imgCrop;
  const imgErrText = err => String(err && err.message) === 'heic'
    ? 'این عکس با فرمت HEIC است و مرورگر آن را نمی‌خواند. از گالری «اشتراک‌گذاری ← ذخیره به‌صورت JPEG» یا در تنظیمات دوربین آیفون گزینهٔ «Most Compatible» را انتخاب کنید.'
    : 'این فایل عکس قابل خواندن نیست؛ عکس دیگری (JPG یا PNG) امتحان کنید.';
  // فشرده‌سازی در مرورگر: مربع ۱۲۸ پیکسل و حجم چند کیلوبایت

  let avatarTarget = '';   // نامی که عکسش انتخاب می‌شود
  let avatarParty = false;
  function pickAvatarFor(name, party){
    avatarTarget = name || '';
    /* اگر نام کاربر سامانه نیست، عکس به پروندهٔ طرف (پیمانکار، کارفرما، مالک…) می‌رود */
    let user = false; try{ user = listNames().some(n => nameKey(n) === nameKey(name)); }catch(e){}
    avatarParty = !!party && !user;
    document.getElementById('avaFile').click();
  }

  document.getElementById('avaFile').addEventListener('change', async e => {
    const file = e.target.files && e.target.files[0];
    const st = null;
    const name = avatarTarget || activeUserName(), party = avatarParty;
    avatarTarget = ''; avatarParty = false;
    if(!file || !name) return;
    if(st) st.textContent = 'در حال آماده‌سازی...';
    let dataUri = '';
    try{ dataUri = await imgCrop(file, 1, party ? 200 : 256, 'برش عکس پروفایل', party ? 24000 : 60000); }
    catch(err){ showDialog('err', 'عکس خوانده نشد', imgErrText(err)); e.target.value = ''; return; }
    if(!dataUri){ e.target.value = ''; return; }
    try{
      if(st) st.textContent = 'در حال ارسال...';
      if(party){
        await ptyAvaSave(name, dataUri);
        avaPaint(name, dataUri);
        showDialog('ok', 'عکس ثبت شد', 'عکس ' + name + ' به‌روزرسانی شد.');
        return;
      }
      /* عکس کاربر هم به فضای ابری؛ در جدول افراد فقط نشانی‌اش (اگر فضای ابری در دسترس نبود، مثل قبل خود عکس) */
      let img = dataUri; try{ img = await avaUpS3(dataUri); }catch(er){ img = dataUri; }
      const r = await post({action:'avatar', name, image: img});
      if(r.state === 'failed'){
        if(st) st.textContent = r.detail || 'ثبت نشد';
        showDialog('err','ثبت عکس انجام نشد', r.detail || 'دوباره تلاش کنید.');
        return;
      }
      avatars[name] = img;
      try{ localStorage.setItem(AVA_KEY, JSON.stringify(avatars)); }catch(err){}
      if(st) st.textContent = 'ثبت شد ✓';
      refreshWhoChip();
      document.querySelectorAll('.ava[data-person]').forEach(a => { if(nameKey(a.dataset.person) === nameKey(name)) a.innerHTML = '<img src="' + esc(dataUri) + '" alt="">'; });
      showDialog('ok','عکس ثبت شد','عکس پروفایل ' + name + ' به‌روزرسانی شد.');
    }catch(err){
      if(st) st.textContent = 'ثبت نشد';
      showDialog('err','ثبت عکس انجام نشد', (typeof friendlyErr === 'function' ? friendlyErr(err) : '') || 'اتصال را بررسی کنید و دوباره تلاش کنید.');
    }finally{
      e.target.value = '';
    }
  });

  document.getElementById('engineerName').addEventListener('change', refreshWhoChip);
  document.getElementById('engineerName').addEventListener('input', refreshWhoChip);
  document.getElementById('admOwner').addEventListener('change', refreshWhoChip);
  document.getElementById('admOwner').addEventListener('input', refreshWhoChip);
  setTimeout(async () => {
    await loadAvatars();
    refreshWhoChip();
    // اگر در پایگاه‌دادهٔ تازه عکسی نیست، یک بار از گوگل‌شیت منتقل می‌شود
    try{
      const done = localStorage.getItem('siteLogM.avaMigrated.v1');
      if(BACKEND === 'supabase' && !done && Object.keys(avatars).length === 0){
        await migrateAvatars();
        localStorage.setItem('siteLogM.avaMigrated.v1', '1');
      }
    }catch(e){}
  }, 400);
  setTimeout(() => { loadNotif(); loadMessages(); }, 2500);
  // تازه‌سازی شمارنده‌ها با refreshBadges انجام می‌شود (هر ۹۰ ثانیه)
  // خلاصهٔ روزانهٔ موارد بحرانی، یک بار در هر روز
  setTimeout(() => { try{ showDailyDigest(); }catch(e){} }, 2500);
  // یادآوری گزارش‌های ثبت‌نشده
  setTimeout(() => { try{ checkMissingReports(); }catch(e){} }, 1500);

  /* بررسی «چه کسی گزارش نفرستاده» باید روزانه انجام شود، نه فقط یک بار.
     هر نیم‌ساعت و هر بار برگشتن به برنامه دوباره چک می‌شود، و چون
     تا هفت روز عقب را می‌بیند، روزهای جاافتاده هم گرفته می‌شوند. */
  let lastMissCheck = 0;
  function scheduleMissCheck(force){
    const now = Date.now();
    if(!force && now - lastMissCheck < 25 * 60 * 1000) return;
    lastMissCheck = now;
    try{ checkMissingReports(); }catch(e){}
  }
  setInterval(() => { if(!document.hidden) scheduleMissCheck(false); }, 30 * 60 * 1000);
  document.addEventListener('visibilitychange', () => {
    if(!document.hidden) scheduleMissCheck(false);
  });
  document.getElementById('whoChip').addEventListener('click', () => {
    const me = activeUserName();
    if(me) openProfile(me); else openUserModal();
  });

