  /* ۸۵۳: موتور دکمهٔ ثبت یکدست — بدون دست زدن به متن یا رویداد دکمه‌ها؛ فقط برچسب data-sb/data-sbf/data-sbx */
  (function(){
    const SEL = '#submitBtn, [data-amdsave], .wk-save, .af-foot .go, .prf-foot .send, .rf-go, .wh-foot .send, .lv-send, .rf-foot .go, .mx-foot .pri, .modal-foot .go, .org-new, .ch-save, .pe-save, .nd2-send, .rx-save, .ib-go, .ib-sv, .dk-send';
    /* ۸۸۵: «ثبت» هر ردیف جدول اصلاح نام/محل (.lf-sv) دکمهٔ اصلی فرم نیست؛ موتور به آن پهنای ۲۶۰ و جای اول ردیف می‌داد و از جدول بیرون می‌زد */
    const TX = /^\s*(ثبت|ذخیره|ارسال|ابلاغ|فرستادن|اعمال|ساخت|درخواست|تأیید و|بررسی و)/;
    const NO = /^\s*ثبت (تازه|جدید)\s*$/;
    const CANCEL = /^\s*(انصراف|لغو|بستن|پاک کردن|برگشت)\s*$/;
    function sec(b){
      if(b.id === 'submitBtn' || b.closest('#dock')) return 'rep';
      if(b.classList.contains('wk-save') || b.closest('#wrkBody')) return 'wrk';
      if(b.closest('.af, .amd, #amdModal')) return 'doc';
      const f = b.parentElement, has = q => !!(f && f.querySelector(q)) || b.matches(q);
      if(has('[data-qcsave], [data-qccancel]')) return 'qc';
      if(has('[data-whsave], [data-whcancel]')) return 'wh';
      if(has('[data-hsclear]') || b.closest('.hsf')) return 'hse';
      if(has('[data-prclear]')) return 'prc';
      if(b.matches('.org-new, .ch-save') || /ابلاغ/.test(b.textContent)) return 'task';
      return 'gen';
    }
    /* نوار دکمه = والدی که فقط دکمه دارد؛ فرمی که دکمه‌اش کنار خانه‌های ورودی نشسته (مثل مرخصی) نوار نیست */
    function scan(){
      qsLive(SEL).forEach(b => {
        if(b.dataset.sb || b.tagName !== 'BUTTON') return;
        const t = b.textContent || '';
        if(!TX.test(t) || NO.test(t)) return;
        b.dataset.sb = sec(b);
        const f = b.parentElement;
        if(f && f !== document.body && !f.classList.contains('dock-in') && f.children.length <= 5 && !f.querySelector('.field, textarea')){
          f.dataset.sbf = '1';
          Array.from(f.children).forEach(c => { if(c !== b && c.tagName === 'BUTTON' && CANCEL.test(c.textContent || '')) c.dataset.sbx = '1'; });
        }
      });
    }
    let raf = 0; const kick = () => { if(!raf) raf = requestAnimationFrame(() => { raf = 0; try{ scan(); }catch(e){} }); };
    let last = null, lastAt = 0;
    document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-sb]'); if(b){ last = b; lastAt = Date.now(); } }, true);
    const mo = new MutationObserver(L => {
      let add = false;
      for(const m of L){
        if(m.type === 'childList'){ if(m.addedNodes.length) add = true; continue; }
        const b = m.target; if(!b.dataset || !b.dataset.sb) continue;
        if(b.disabled){ if(b === last && Date.now() - lastAt < 2500) b.dataset.sbs = 'busy'; }
        else if(b.dataset.sbs === 'busy') delete b.dataset.sbs;
      }
      if(add) kick();
    });
    const go = () => { scan(); mo.observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['disabled']}); };
    if(document.body) go(); else document.addEventListener('DOMContentLoaded', go);
    /* پیام «ثبت شد» آمد: دکمه‌ای که همین الان زده شده سبز و تیک‌دار می‌شود */
    window.sbDone = function(){
      if(!last || !last.isConnected || Date.now() - lastAt > 30000) return;
      const b = last; b.dataset.sbs = 'done'; clearTimeout(b.__sbt);
      b.__sbt = setTimeout(() => { if(b.dataset.sbs === 'done') delete b.dataset.sbs; }, 1800);
    };
  })();

  (function(){
    const sheet = document.getElementById('shareSheet');
    if(!sheet) return;
    const close = () => { sheet.hidden = true; };
    sheet.addEventListener('click', e => { if(e.target === sheet || e.target.closest('#shareX')) close(); });
    sheet.addEventListener('input', e => {
      if(e.target.id === 'shrText'){ shareCtx.edited = e.target.value; if(!sheet.querySelector('[data-shreset]')){ e.target.insertAdjacentHTML('afterend', '<button type="button" class="shr-reset" data-shreset="1">برگرداندن متن پیش‌فرض</button>'); } }
    });
    const pickTo = v => {
      v = String(v || '').trim(); if(!v) return;
      shareCtx.to = ctrCanon(canonicalName(v)); shareCtx.pi = 0; shareCtx.pickOpen = false; shareCtx.edited = null; shareRender();
    };
    sheet.addEventListener('change', e => { if(e.target.id === 'shrTo') pickTo(e.target.value); });
    sheet.addEventListener('keydown', e => { if(e.target.id === 'shrTo' && e.key === 'Enter'){ e.preventDefault(); pickTo(e.target.value); } });
    document.addEventListener('click', e => {
      const it = e.target.closest ? e.target.closest('.combo-pop .combo-item') : null;
      if(!it || sheet.hidden) return;
      setTimeout(() => { const i = document.getElementById('shrTo'); if(i && i.value) pickTo(i.value); }, 60);
    }, true);
    sheet.addEventListener('click', async e => {
      const w = e.target.closest('[data-shw]');
      if(w){ if(w.disabled) return; shareCtx.mode = w.dataset.shw; shareCtx.edited = null; shareRender(); return; }
      if(e.target.closest('[data-shreset]')){ shareCtx.edited = null; shareRender(); return; }
      if(e.target.closest('[data-shrtxt]')){ const ta = document.getElementById('shrText'); if(ta && ta.value !== shareBuild()) shareCtx.edited = ta.value; shareCtx.noText = !shareCtx.noText; shareRender(); return; }
      const fb = e.target.closest('[data-shf]');
      if(fb && (shareCtx.ready.get(+fb.dataset.shf) || {}).st === 'err' && e.target.closest('small')){ shareCtx.ready.delete(+fb.dataset.shf); shrFilesPaint(); shrPrefetch(); return; }
      if(fb){ const i = +fb.dataset.shf; if(shareCtx.sel.has(i)) shareCtx.sel.delete(i); else shareCtx.sel.add(i); shrFilesPaint();
        if(shareCtx.edited == null){ const ta = document.getElementById('shrText'); if(ta) ta.value = shareBuild(); } return; }
      if(e.target.closest('[data-sh="files"]')){
        const ta = document.getElementById('shrText'); if(ta && shareCtx.edited == null && ta.value !== shareBuild()) shareCtx.edited = ta.value;
        const txt = shareCtx.noText ? '' : shareBuild();
        const idx = Array.from(shareCtx.sel);
        const files = idx.map(i => shareCtx.ready.get(i)).filter(r => r && r.st === 'ok').map(r => r.f);
        if(idx.some(i => (shareCtx.ready.get(i) || {}).st === 'load')){ shrToast('فایل‌ها هنوز آماده نشده‌اند؛ چند لحظه صبر کنید'); return; }
        if(shrCanFiles(files)){
          /* برگهٔ اشتراک دستگاه: واتساپ، تلگرام، ایمیل و هر برنامهٔ دیگر */
          navigator.share(txt ? {files, text: txt, title: shareCtx.title || undefined} : {files}).then(() => { close(); }).catch(err => {
            if(err && err.name === 'AbortError') return;
            navigator.share({files}).then(() => close()).catch(() => {});
          });
          return;
        }
        /* مرورگری که فرستادن فایل را پشتیبانی نمی‌کند (بیشتر رایانه‌ها): فایل دانلود و
           متن کپی می‌شود تا در تلگرام یا واتساپ دسکتاپ پیوست شود */
        try{ fvDownloadAll(idx.map(i => shareCtx.files[i]).filter(Boolean)); }catch(err){}
        if(txt){ try{ await navigator.clipboard.writeText(txt); }catch(err){} }
        shrToast(txt ? 'فایل‌ها دانلود شدند و متن کپی شد؛ در تلگرام یا واتساپ پیوست کنید' : 'فایل‌ها دانلود شدند؛ در تلگرام یا واتساپ پیوست کنید');
        return;
      }
      const spi = e.target.closest('[data-shpi]'); if(spi){ shareCtx.pi = +spi.dataset.shpi; shareRender(); return; }
      if(e.target.closest('[data-shrclear]')){ shareCtx.to = ''; shareCtx.pickOpen = false; shareCtx.edited = null; shareRender(); return; }
      if(e.target.closest('[data-shrpick]')){ shareCtx.pickOpen = !shareCtx.pickOpen; shareRender(); if(shareCtx.pickOpen){ const i = document.getElementById('shrTo'); if(i) setTimeout(() => i.focus(), 30); } return; }
      const u = e.target.closest('[data-shu]');
      if(u){
        const who = u.dataset.shu, txt = shareBuild();
        u.disabled = true;
        const ok = await nudgeTo(who, MSG_KIND, '', txt);
        u.disabled = false;
        if(ok){ u.classList.add('sent'); shrToast('برای ' + who + ' در پیام‌های سامانه فرستاده شد ✓'); }
        else showDialog('err','ارسال نشد', lastServerError || 'دوباره تلاش کنید.');
        return;
      }
      const d = e.target.closest('[data-shd]');
      const b = e.target.closest('[data-sh]');
      if(!d && !b) return;
      const txt = shareCtx.noText ? '' : shareBuild(), t = encodeURIComponent(txt), url = shareUrl();
      /* واتساپ و تلگرام با فایل: لینک‌های wa.me و t.me فقط متن می‌گیرند؛ برای خودِ
         فایل، برگهٔ اشتراک دستگاه باز می‌شود و همان‌جا واتساپ یا تلگرام انتخاب می‌شود */
      const how0 = d ? d.dataset.shd : b.dataset.sh;
      if((how0 === 'wa' || how0 === 'tg') && (shareCtx.files || []).length && shareCtx.sel.size){
        const idx = Array.from(shareCtx.sel);
        if(idx.some(i => (shareCtx.ready.get(i) || {}).st === 'load')){ shrToast('فایل‌ها هنوز آماده نشده‌اند؛ چند لحظه صبر کنید'); return; }
        const files = idx.map(i => shareCtx.ready.get(i)).filter(r => r && r.st === 'ok').map(r => r.f);
        if(shrCanFiles(files)){
          shrToast('در برگهٔ اشتراک، ' + (how0 === 'wa' ? 'واتساپ' : 'تلگرام') + ' را انتخاب کنید');
          navigator.share(txt ? {files, text: txt} : {files}).then(() => close()).catch(err => { if(!err || err.name !== 'AbortError') navigator.share({files}).then(() => close()).catch(() => {}); });
          return;
        }
        /* رایانه: فایل دانلود و متن کپی می‌شود، بعد گفت‌وگو باز می‌شود تا فایل را بکشید داخلش */
        try{ fvDownloadAll(idx.map(i => shareCtx.files[i]).filter(Boolean)); }catch(err){}
        if(txt){ try{ await navigator.clipboard.writeText(txt); }catch(err){} }
        shrToast('فایل‌ها دانلود شد' + (txt ? ' و متن کپی شد' : '') + '؛ در ' + (how0 === 'wa' ? 'واتساپ' : 'تلگرام') + ' پیوست کنید');
      }
      const rc = ctrContactOf(shareCtx.to || shareCtx.party);
      if(d){
        const P0 = ctcPeople(rc)[shareCtx.pi || 0] || ctcPeople(rc)[0] || {}, how = d.dataset.shd, ph = P0.p, wph = P0.w || ph;
        if(how === 'wa') window.open(shrMobile() ? 'https://wa.me/' + waOf(wph) + '?text=' + t : 'https://web.whatsapp.com/send?phone=' + waOf(wph) + '&text=' + t, '_blank', 'noopener');
        else if(how === 'sms') window.location.href = 'sms:' + telOf(ph) + '?&body=' + t;
        else if(how === 'mail') window.location.href = 'mailto:' + encodeURIComponent(rc.e) + '?subject=' + encodeURIComponent(shareCtx.title || 'گزارش پروژه') + '&body=' + t;
        close(); return;
      }
      const how = b.dataset.sh;
      /* مثل دکمهٔ تماس: اگر گیرنده شماره دارد، گفت‌وگوی خودِ او باز می‌شود */
      const P1 = ctcPeople(rc)[shareCtx.pi || 0] || ctcPeople(rc)[0] || {}, ph1 = P1.p || '', wa1 = P1.w || ph1;
      if(how === 'wa') window.open(wa1 ? (shrMobile() ? 'https://wa.me/' + waOf(wa1) + '?text=' + t : 'https://web.whatsapp.com/send?phone=' + waOf(wa1) + '&text=' + t) : (shrMobile() ? 'https://wa.me/?text=' + t : 'https://web.whatsapp.com/send?text=' + t), '_blank', 'noopener');
      else if(how === 'tg'){
        /* اول باز کردن (تا لمس کاربر از دست نرود و آیفون جلویش را نگیرد)، بعد کپی متن */
        if(ph1){ window.open('https://t.me/+' + waOf(ph1), '_blank', 'noopener'); if(txt){ try{ navigator.clipboard.writeText(txt).then(() => shrToast('متن کپی شد؛ در گفت‌وگوی تلگرام بچسبانید')).catch(() => {}); }catch(err){} } }
        else window.open('https://t.me/share/url?url=' + encodeURIComponent(url || location.href) + '&text=' + t, '_blank', 'noopener');
      }
      else if(how === 'mail') window.location.href = 'mailto:' + (rc && rc.e ? encodeURIComponent(rc.e) : '') + '?subject=' + encodeURIComponent(shareCtx.title || 'گزارش پروژه') + '&body=' + t;
      else if(how === 'sms') window.location.href = 'sms:' + (ph1 ? telOf(ph1) : '') + '?&body=' + t;
      else if(how === 'copy'){ try{ await navigator.clipboard.writeText(txt); shrToast('متن کپی شد ✓'); }catch(err){ shrToast('کپی انجام نشد'); } }
      else if(how === 'link' && shareCtx.link) window.open(shareCtx.link, '_blank', 'noopener');
      else if(how === 'native' && navigator.share){ try{ await navigator.share({title: shareCtx.title, text: txt, url: url || undefined}); }catch(err){} }
      close();
    });
    /* بعد از ثبت اطلاعات تماس از داخل پنجره، گیرنده تازه نشان داده می‌شود */
    document.addEventListener('click', e => { if(e.target.closest && e.target.closest('#ctcModal [data-ctcsave]') && !sheet.hidden) setTimeout(shareRender, 700); }, true);
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-share-title]');
      if(!b) return;
      e.preventDefault(); e.stopPropagation();
      openShare(b.dataset.shareTitle, b.dataset.shareBody, b.dataset.shareLink, b.dataset.shareParty, b.dataset.shareFiles);
    });
  })();

