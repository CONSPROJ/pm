  /* ====== حفظ جای کاربر بعد از هر ثبت ======
     هر ثبتی در دفتر فنی یا لیست فعالیت، فهرست را از داده‌های تازه از نو
     می‌سازد. اینجا پیش از بارگذاری:
       ۱) وضعیت باز/بسته‌ی همهٔ پنجره‌ها، کارت‌ها و گروه‌ها با کلیدی پایدار
          (شناسه، یا عنوانِ بدون عدد، یا ترتیب) برداشته می‌شود؛
       ۲) آخرین موردی که کاربر لمس کرده (یا بالاترین مورد دیده‌شده) با
          فاصله‌اش از بالای صفحه نگه داشته می‌شود؛
     و بعد از ساخت دوباره، همه برمی‌گردد و همان مورد دقیقاً سر جای قبلی‌اش
     می‌نشیند و لحظه‌ای برجسته می‌شود. */
  const KP_TOGGLE = '.tcal, .foldable, .subsec, .adm-grp, .adm-sec, .nf, .tk-cat, .rv[data-id], [data-afr], .tfr-item';
  const KP_ARROWS = ':scope > button .tt-arrow, :scope > button .tg-ar, :scope > button .nf-ar, '
    + ':scope > button .eng-ar, :scope > button .ss-ar, :scope > .eng-head .eng-ar, :scope > .subsec-head .ss-ar';
  const KP_VOLATILE = /^(open|on|flash|kp-.+|hot|warm|late|done|has-alert|st-.+|cat-in|open-cat|show|busy|fold-anim)$/;
  const KP_ITEM = '[data-id], [data-task-id]';
  const kpIdOf = el => (el && el.dataset) ? (el.dataset.id || el.dataset.taskId || '') : '';
  let kpLastEl = null, kpLastAt = 0, kpCancelAt = 0;
  document.addEventListener('pointerdown', e => {
    const it = e.target.closest && e.target.closest('#adminView [data-id], #adminView [data-task-id], #panelTasks [data-id], #panelTasks [data-task-id]');
    if(it){ kpLastEl = it; kpLastAt = Date.now(); }
  }, true);

  function kpSig(el){
    return el.tagName + '.' + Array.from(el.classList).filter(c => !KP_VOLATILE.test(c)).sort().join('.');
  }
  function kpLabel(el){
    /* بی querySelector با :scope (در فهرست‌های بزرگ کند بود): فقط فرزندان مستقیم */
    let h = null; for(const c of el.children){ if(c.tagName === 'BUTTON' || c.classList.contains('eng-head') || c.classList.contains('subsec-head') || c.classList.contains('tcal-toggle')){ h = c; break; } }
    return h ? String(h.textContent || '').replace(/[0-9۰-۹٫,،\s▴▾]+/g, '').slice(0, 40) : '';
  }
  /* در هر دور ذخیره/بازگردانی، کلید هر عنصر و جایگاهش میان هم‌شکل‌ها یک بار حساب می‌شود */
  let kpMemo = null, kpSibMemo = null;
  function kpSibIdx(cur, sig){
    const par = cur.parentElement; if(!par) return 0;
    if(!kpSibMemo) return Array.from(par.children).filter(x => kpSig(x) === sig).indexOf(cur);
    let m = kpSibMemo.get(par);
    if(!m){ m = new Map(); const cnt = {}; for(const x of par.children){ const g = kpSig(x); cnt[g] = (cnt[g] || 0); m.set(x, cnt[g]); cnt[g]++; } kpSibMemo.set(par, m); }
    const v = m.get(cur); return v == null ? -1 : v;
  }
  function kpPass(fn){ kpMemo = new Map(); kpSibMemo = new Map(); try{ return fn(); } finally { kpMemo = null; kpSibMemo = null; } }
  function kpOwn(el){
    if(el.id) return '#' + el.id;
    const d = el.dataset || {};
    const v = d.id || d.taskId || d.afr || d.afrbody || d.admcat || d.who || d.person || d.k || d.key || d.grp || d.sec || d.newKind;
    if(v) return kpSig(el) + '=' + v;
    const lb = kpLabel(el);
    if(lb) return kpSig(el) + '~' + lb;
    return '';
  }
  function kpPart(cur){
    if(kpMemo && kpMemo.has(cur)) return kpMemo.get(cur);
    let k = kpOwn(cur);
    if(!k){ const sig = kpSig(cur); k = sig + ':' + kpSibIdx(cur, sig); }
    if(kpMemo) kpMemo.set(cur, k);
    return k;
  }
  function kpKey(el, root){
    const parts = [];
    let cur = el;
    while(cur && cur !== root){
      const k = kpPart(cur);
      parts.unshift(k);
      if(k[0] === '#') break;
      cur = cur.parentElement;
    }
    return parts.join('>');
  }
  const kpVisible = el => !!(el && el.isConnected && el.offsetParent !== null && el.getClientRects().length);

  function kpSnap(rootSel){ return kpPass(() => kpSnap0(rootSel)); }
  function kpSnap0(rootSel){
    const root = document.querySelector(rootSel);
    if(!root || root.closest('[hidden]') || !root.querySelector(KP_ITEM + ', .open')) return null;
    const state = new Map();
    root.querySelectorAll(KP_TOGGLE).forEach(el => state.set(kpKey(el, root), el.classList.contains('open')));
    root.querySelectorAll('.open').forEach(el => state.set(kpKey(el, root), true));
    return Object.assign({at: Date.now(), state}, kpAnchorOf(root));
  }
  /* فاصله از بالای صفحه بدون پویانمایی: سطری که دارد سر می‌خورد جای نهایی‌اش ملاک است */
  const kpTop = el => { let y = -window.scrollY; for(let n = el; n; n = n.offsetParent) y += n.offsetTop; return y; };
  /* نقطهٔ اتکا: موردی که همین حالا لمس شده، وگرنه بالاترین مورد دیده‌شده */
  function kpAnchorOf(root){
    let a = (kpVisible(kpLastEl) && root.contains(kpLastEl) && Date.now() - kpLastAt < 10 * 60 * 1000) ? kpLastEl : null;
    const touched = !!a;
    if(!a){
      a = Array.from(root.querySelectorAll(KP_ITEM)).find(el => {
        if(!kpVisible(el)) return false;
        const r = el.getBoundingClientRect();
        return r.bottom > 70 && r.top < innerHeight;
      }) || null;
    }
    return {touched, y: window.scrollY,
      aId: kpIdOf(a), aSig: a ? kpSig(a) : '',
      aTop: a ? kpTop(a) : 0};
  }
  function kpApplyState(rootSel, snap){ return kpPass(() => kpApplyState0(rootSel, snap)); }
  function kpApplyState0(rootSel, snap){
    const root = document.querySelector(rootSel);
    if(!root || !snap) return;
    root.querySelectorAll(KP_TOGGLE + ', .open').forEach(el => {
      const want = snap.state.get(kpKey(el, root));
      if(want == null || el.classList.contains('open') === want) return;
      // سطر فهرستی و کارت فعالیت، محتوای بازشان را خودشان می‌سازند
      if(el.dataset.afr != null){ try{ if(want) wrkOpenFastRow(el, true); else wrkOpenFastRow(el); }catch(e){} return; }
      if(el.dataset.afrbody != null) return;
      if(el.classList.contains('tfr-item')){ try{ tfrToggle(el, want); }catch(e){} return; }
      el.classList.toggle('open', want);
      el.querySelectorAll(KP_ARROWS).forEach(ar => { ar.textContent = want ? '▴' : '▾'; });
    });
  }
  function kpFind(rootSel, snap){
    const root = document.querySelector(rootSel);
    if(!root || !snap || !snap.aId) return null;
    const all = Array.from(root.querySelectorAll(KP_ITEM)).filter(el => kpIdOf(el) === snap.aId && kpVisible(el));
    return all.find(el => kpSig(el) === snap.aSig) || all[0] || null;
  }
  function kpAnchor(rootSel, snap){
    if(!snap || kpCancelAt > snap.at) return;       // «رفتن به مورد» خودش جای صفحه را تعیین می‌کند
    const el = kpFind(rootSel, snap);
    if(!el){
      if(Math.abs(window.scrollY - snap.y) > 2) window.scrollTo(0, snap.y);
      return;
    }
    const d = kpTop(el) - snap.aTop;
    if(Math.abs(d) > 2) window.scrollBy(0, d);
  }
  /* بارگذاری‌های در راه: اگر کاربر وسط بارگذاری چیزی را باز کند یا صفحه را بکشد، حالت تازهٔ خودش برمی‌گردد نه حالت پیش از بارگذاری.
     (اینترنت یا گوشی کند: گروهی که تازه باز کرده بود بسته می‌شد و صفحه به جای قبل برمی‌گشت) */
  const kpLive = new Map(); let kpUserAt = 0, kpRaf = 0;
  const kpRenew = f => kpLive.forEach((sel, snap) => { const root = document.querySelector(sel); if(root && !root.closest('[hidden]')) Object.assign(snap, f(root, sel)); });
  ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(t => window.addEventListener(t, () => { kpUserAt = Date.now(); }, {capture: true, passive: true}));
  window.addEventListener('scroll', () => { if(!kpLive.size || kpRaf || Date.now() - kpUserAt > 3000) return; kpRaf = requestAnimationFrame(() => { kpRaf = 0; kpRenew(kpAnchorOf); }); }, {passive: true});
  /* کلیک: حالت تازه پس از کار خود دکمه برداشته می‌شود؛ اگر نوبت بازگرداندن زودتر رسید، اول همین */
  let kpClicked = false;
  const kpSettle = () => { if(!kpClicked) return; kpClicked = false; kpRenew((root, sel) => { const n = kpSnap(sel); if(n) delete n.at; return n || {}; }); };
  document.addEventListener('click', () => { if(kpLive.size){ kpClicked = true; setTimeout(kpSettle, 0); } }, true);

  function keepPlace(rootSel, fn){
    return async function(){
      const snap = kpSnap(rootSel);
      const root = document.querySelector(rootSel);
      if(snap){ root.classList.add('kp-busy'); kpLive.set(snap, rootSel); }
      let r;
      try{ r = await fn.apply(this, arguments); }
      catch(e){ kpLive.delete(snap); throw e; }
      finally{ if(root) root.classList.remove('kp-busy'); }
      if(snap){
        kpApplyState(rootSel, snap);
        kpAnchor(rootSel, snap);
        // بعضی بخش‌ها با کمی تأخیر کشیده می‌شوند؛ دوباره هم بررسی می‌شود
        /* دورهای بعدی فقط اگر صفحه واقعاً عوض شده باشد (وگرنه کار تکراری و جابه‌جایی بی‌دلیل) */
        const all0 = root ? root.getElementsByTagName('*') : null; let n0 = all0 ? all0.length : 0;
        [60, 220, 520].forEach(ms => setTimeout(() => {
          kpSettle(); if(kpCancelAt > snap.at) return;
          if(all0 && all0.length === n0) return;
          n0 = all0 ? all0.length : 0;
          kpApplyState(rootSel, snap); kpAnchor(rootSel, snap);
        }, ms));
        setTimeout(() => kpLive.delete(snap), 560);
        if(snap.touched) setTimeout(() => {
          const el = kpFind(rootSel, snap);
          if(el && kpCancelAt <= snap.at){ el.classList.add('kp-flash'); setTimeout(() => el.classList.remove('kp-flash'), 1600); }
        }, 80);
      }
      return r;
    };
  }

  /* ====== بخش‌های باز اسناد، برای پس از تازه شدن کل صفحه ======
     کلیدشان در مرورگر می‌ماند (admPlacePersist در reports/pdf-and-text.js) و بار اول همان‌ها باز می‌شوند. */
  const ADM_OPEN_SEL = '#adminView .rv[data-id], #adminView .tcal, #adminView .nf';
  const admKeyOf = el => el.id || el.dataset.id || el.dataset.newKind || '';
  const admOpenKeys = () => Array.from(document.querySelectorAll(ADM_OPEN_SEL)).filter(el => el.classList.contains('open')).map(admKeyOf).filter(Boolean);
  function admReopen(keys){
    const set = new Set(keys);
    document.querySelectorAll(ADM_OPEN_SEL).forEach(el => {
      const k = admKeyOf(el);
      if(!k || !set.has(k)) return;
      el.classList.add('open');
      const ar = el.querySelector(':scope > button .tt-arrow, :scope > button .tg-ar, :scope > button .nf-ar');
      if(ar) ar.textContent = '▴';
    });
  }
