  /* ====== پیام‌ها و مکاتبات یکپارچه ======
     پنجرهٔ پیام‌ها سه زبانه دارد: گفت‌وگوها، دریافتی، ارسالی (دو زبانهٔ آخر همان صندوق مکاتبات است).
     هر سند دفتر فنی، فعالیت یا مورد دریافتی را می‌شود در پیام پیوست کرد؛ در متن پیام یک خط
     «⟦ref:نوع:شناسه:عنوان⟧» می‌نشیند و در حباب به شکل کارت دیده می‌شود. متن پیام هیچ‌وقت در
     اعلان گوشی نمی‌آید. */
  const um = {pre: null, t: 0, vis: null};
  function UM_KL(k){ return k === 'task' ? 'فعالیت' : k === 'ib' ? 'دریافتی' : (KIND_LABEL[k] ? KIND_ONE(k) : 'مورد'); }
  function umTok(r){ return  '⟦ref:' + r.k + ':' + String(r.id).replace(/[:⟧\n]/g, '') + ':' + String(r.t || '').replace(/[⟦⟧\n]/g, ' ').slice(0, 120) + '⟧'; }
  function umLive(k, id){
    try{
      if(k === 'ib'){ if(typeof window.ibRender !== 'function') return ''; const o = ib.list.find(x => x.id === id); return o ? (o.ti || IB_T[o.t]) : ''; }
      if(k === 'task'){ const r = (tasksAll || []).find(x => String(pick(x,T.id)) === id); return r ? pick(r,T.title) : ''; }
      const a = (adminAll || []).find(x => x.kind === k && String(pick(x.row,AD.id)) === id); return a ? dtTitle(k, a.row) : '';
    }catch(e){ return ''; }
  }
  function umCardHtml(r){
    const t = umLive(r.k, r.id) || r.t || UM_KL(r.k);
    return '<button type="button" class="um-ref k-' + esc(r.k) + '" data-umgo="' + esc(r.k + '|' + r.id) + '"><span class="um-ri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/></svg></span>'
      + '<span class="um-rt"><i>' + esc(UM_KL(r.k)) + '</i><b>' + esc(t) + '</b>' + (function(){ const st = cmDocSt(r.k, r.id); return st ? '<em class="um-st">' + esc(st) + '</em>' : ''; })() + '</span><span class="um-ra">‹</span></button>';
  }
  window.umCardHtml = umCardHtml;
  /* متن پیام یا نظر بدون خط‌های پیوست، و فهرست پیوست‌ها */
  function umSplit(msg){ const refs = []; const text = String(msg || '').replace(/^⟦ref:([a-z]+):([^:⟧]+):([^⟧]*)⟧$/gm, (m0, k, id, t) => { refs.push({k, id, t}); return ''; }).replace(/\n+$/, '').trim(); return {text, refs}; }
  function umSearch(q, have){
    const v = normName(q); if(!v) return [];
    const out = [];
    (adminAll || []).forEach(a => { const id = String(pick(a.row,AD.id)); if(!id) return; const t = dtTitle(a.kind, a.row);
      if(normName([t, admParty(a.kind, a.row), KIND_ONE(a.kind)].join(' ')).indexOf(v) !== -1) out.push({k: a.kind, id, t}); });
    try{ (tasksAll || []).forEach(r => { if(r.__adm) return; const id = String(pick(r,T.id) || ''), t = String(pick(r,T.title) || ''); if(id && t && normName(t + ' فعالیت').indexOf(v) !== -1) out.push({k: 'task', id, t}); }); }catch(e){}
    try{ ib.list.filter(o => ibMine(o) || ibIn(o) || ibCanR()).forEach(o => { if(normName([o.ti, o.party, o.by, 'دریافتی'].join(' ')).indexOf(v) !== -1) out.push({k: 'ib', id: o.id, t: o.ti || IB_T[o.t]}); }); }catch(e){}
    return out.filter(r => !have.has(r.k + ':' + r.id)).slice(0, 10);
  }
  /* بدون جست‌وجو: تازه‌ترین اسناد ثبت‌شده */
  function umRecent(have){
    const L = (adminAll || []).map(a => ({a, t: String(pick(a.row,AD.time) || pick(a.row,AD.date) || '')})).sort((x, y) => y.t.localeCompare(x.t))
      .map(x => ({k: x.a.kind, id: String(pick(x.a.row,AD.id)), t: dtTitle(x.a.kind, x.a.row)})).filter(r => r.id && !have.has(r.k + ':' + r.id));
    return L.slice(0, 8);
  }
  function umResRow(r){ return '<button type="button" data-umadd="' + esc(JSON.stringify(r)) + '"><em class="um-kb k-' + esc(r.k) + '">' + esc(UM_KL(r.k)) + '</em><span>' + esc(r.t) + '</span><b class="um-plus">+</b></button>'; }
  function umChip(r){ return '<span class="um-chip" data-umk="' + esc(r.k) + '" data-umid="' + esc(r.id) + '" data-umt="' + esc(r.t || '') + '"><i>' + esc(UM_KL(r.k)) + '</i><b>' + esc(umLive(r.k, r.id) || r.t || '') + '</b><button type="button" class="sp-x" data-umrm="1" aria-label="حذف">×</button></span>'; }
  /* اسناد هنوز خوانده نشده‌اند (دفتر فنی باز نشده): همین‌جا خوانده می‌شوند و فهرست‌های باز پر می‌شوند */
  function umPrime(){
    if((adminAll || []).length || um.ld) return; um.ld = 1;
    (async () => { try{ await deckPrime(); }catch(e){} um.ld = 0;
      document.querySelectorAll('.um-box').forEach(box => { const r2 = box.querySelector('.um-res'); if(!r2 || String((box.querySelector('.um-q') || {}).value || '').trim()) return;
        const have = new Set(Array.from(box.querySelectorAll('.um-chip')).map(c => c.dataset.umk + ':' + c.dataset.umid)), rc = umRecent(have);
        r2.innerHTML = rc.length ? '<small class="um-rl">تازه‌ترین اسناد</small>' + rc.map(umResRow).join('') : '<small class="um-rl">سندی پیدا نشد؛ نام را جست‌وجو کنید</small>'; }); })();
  }
  function umBoxHtml(refs){
    const have = new Set((refs || []).map(r => r.k + ':' + r.id)), rc = umRecent(have);
    if(!(adminAll || []).length){ setTimeout(umPrime, 0); return '<div class="um-box"><div class="um-chips">' + (refs || []).map(umChip).join('') + '</div>'
      + '<label class="um-ql"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="text" class="um-q" placeholder="جست‌وجو: نامه، صورت وضعیت، قرارداد، نقشه، فعالیت…" autocomplete="off"></label>'
      + '<div class="um-res"><small class="um-rl">در حال خواندن اسناد…</small></div></div>'; }
    return '<div class="um-box"><div class="um-chips">' + (refs || []).map(umChip).join('') + '</div>'
      + '<label class="um-ql"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="text" class="um-q" placeholder="جست‌وجو: نامه، صورت وضعیت، قرارداد، نقشه، فعالیت…" autocomplete="off"></label>'
      + '<div class="um-res">' + (rc.length ? '<small class="um-rl">تازه‌ترین اسناد</small>' + rc.map(umResRow).join('') : '') + '</div></div>';
  }
  function umBoxRead(box){ return Array.from(box.querySelectorAll('.um-chip')).map(c => ({k: c.dataset.umk, id: c.dataset.umid, t: umLive(c.dataset.umk, c.dataset.umid) || c.dataset.umt})); }
  /* پنجرهٔ پیوست در گفت‌وگو */
  function umPickShow(on, refs){
    const p = document.getElementById('umPick'); if(!p) return;
    if(refs || !p.querySelector('.um-box')) p.innerHTML = '<div class="um-ph"><span class="um-phi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.4"/></svg></span><div><b>پیوست سند یا فعالیت</b><small>با پیام به شکل کارت می‌رود و با یک لمس باز می‌شود</small></div><button type="button" class="um-phx" data-umclose="1" aria-label="بستن">×</button></div>' + umBoxHtml(refs || []);
    if(p.hidden !== !on) p.hidden = !on; const b = document.getElementById('cmRef'); if(b) b.classList.toggle('on', on);
    /* گوشی: بدون فوکوس خودکار، تا صفحه‌کلید فهرست را نپوشاند */
    if(on){ const i = p.querySelector('.um-q'); if(i && !refs && !matchMedia('(pointer:coarse)').matches) setTimeout(() => i.focus(), 30); try{ p.scrollIntoView({block:'nearest'}); }catch(e){} }
  }
  function umTabsPaint(){
    const h = document.getElementById('umTabs'); if(!h || !ib) return;
    const R = ibCanR(), cur = um.mode === 'ib' ? ib.tab : 'chat';
    const nIn = ib.list.filter(o => ibIn(o) && o.st === 'q' && !ibReadSet().has(o.id)).length, nQ = R ? ib.list.filter(o => o.st === 'q' && !o.to && !ibReadSet().has(o.id)).length : 0;
    /* پوشه‌های مکاتبات با آیکن، شمار و نوار یکپارچه؛ «ارسال تازه» دکمهٔ اصلی جدا */
    const tb = (k, t, n, cls) => '<button type="button" role="tab" aria-selected="' + (cur === k) + '" class="' + (cur === k ? 'on' : '') + (cls ? ' ' + cls : '') + '" data-umtab="' + k + '">' + (k === 'new' ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>' : (IB_FI[k] || '')) + '<span>' + t + '</span>' + (n ? '<i>' + toFa(n) + '</i>' : '') + '</button>';
    /* دو بخش جدا: گفت‌وگوها (پیام شخصی) و مکاتبات (دریافتی/ارسالی مدارک)؛ زیربخش‌ها فقط داخل مکاتبات */
    let nChat = 0; try{ const me = activeUserName(), mk = chatKey(me); nChat = (allMessages || []).filter(r => pick(r,N.kind) === MSG_KIND && pick(r,N.to) !== PUBLIC_ROOM && chatKey(pick(r,N.to)) === mk && chatKey(pick(r,N.from)) !== mk && pick(r,N.state) !== 'خوانده‌شده').length; }catch(e){}
    const isIb = um.mode === 'ib';
    const IC_CH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z"/><path d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1"/></svg>';
    const IC_IB = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z"/></svg>';
    h.innerHTML = '<div class="um-seg" role="tablist">'
      + '<button type="button" role="tab" class="' + (isIb ? '' : 'on') + '" data-umtab="chat">' + IC_CH + '<span>گفت‌وگوها</span>' + (nChat ? '<i>' + toFa(nChat) + '</i>' : '') + '</button>'
      + '<button type="button" role="tab" class="' + (isIb ? 'on' : '') + '" data-umtab="ib">' + IC_IB + '<span>مکاتبات</span>' + ((nIn + nQ) ? '<i>' + toFa(nIn + nQ) + '</i>' : '') + '</button></div>'
      + (isIb ? '<div class="um-sub"><div class="um-fold" role="tablist">' + tb('in', 'دریافتی', nIn) + (R ? tb('q', 'صف بررسی', nQ) : '') + tb('mine', 'ارسالی') + (R ? tb('arc', 'بایگانی') : '') + '</div>'
      + tb('new', 'ارسال تازه', 0, 'um-new') + '</div>' : '')
      + (um.pre && um.pre.length ? '<p class="um-hint">🏷 «' + esc(um.pre[0].t || '') + '» پیوست شد — گفت‌وگو را انتخاب کنید.</p>' : '');
    try{ const on = h.querySelector('.um-sub button.on'); if(on) requestAnimationFrame(() => { const r = on.getBoundingClientRect(), hr = h.getBoundingClientRect(); if(r.left < hr.left || r.right > hr.right) on.scrollIntoView({inline: 'center', block: 'nearest'}); }); }catch(e){}
  }
  window.umTabsPaint = umTabsPaint;
  /* دریافتی و ارسالی داخل همان پنجرهٔ پیام‌ها: بخش مکاتبات به این پنجره منتقل می‌شود */
  function umIbEnter(tab, openId){
    const bg = document.getElementById('chatModal'), area = document.getElementById('ibArea'), pane = document.getElementById('umIbPane'); if(!bg || !area || !pane) return;
    if(document.getElementById('msgTo').value.trim()) showChatWith('');
    if(um.mode !== 'ib'){ if(!um.ph){ um.ph = document.createComment('ib-home'); area.parentNode.insertBefore(um.ph, area); } um.wasHidden = area.hidden; pane.appendChild(area); }
    area.hidden = false; um.mode = 'ib'; bg.classList.add('ib-mode');
    ib.tab = tab || 'in'; ib.open = openId || ''; try{ ibRender(); }catch(e){} umTabsPaint(); try{ window.ibFresh && window.ibFresh(); }catch(e){}
    pane.scrollTop = 0;
  }
  function umIbExit(){
    const bg = document.getElementById('chatModal'), area = document.getElementById('ibArea');
    if(um.mode !== 'ib') return; um.mode = '';
    if(bg) bg.classList.remove('ib-mode');
    if(area && um.ph && um.ph.parentNode){ um.ph.parentNode.insertBefore(area, um.ph); area.hidden = um.wasHidden !== false; }
    umTabsPaint();
  }
  function umOpenIb(tab, openId){
    const bg = document.getElementById('chatModal'); if(!bg) return;
    if(bg.hidden){ try{ openMessages(''); }catch(e){ bg.hidden = false; } }
    setTimeout(() => umIbEnter(tab, openId), 0);
  }
  window.umOpenIb = umOpenIb;
  /* «گفت‌وگو دربارهٔ این مورد» از هر کارت */
  /* «گفت‌وگو دربارهٔ این سند» گفت‌وگو را با مسئول سند (یا اگر خودم مسئولم، با بررسی‌کننده یا ثبت‌کننده) باز می‌کند و سند پیوست می‌شود */
  window.umDiscuss = (k, id, t) => { um.pre = [{k, id: String(id), t: t || umLive(k, String(id))}];
    let who = ''; try{ const a = (adminAll || []).find(x => x.kind === k && String(pick(x.row,AD.id)) === String(id)); const me = nameKey(activeUserName());
      if(a){ const C = [pick(a.row, AD_OWNER[k] || ['مسئول'])].concat(typeof reviewersOf === 'function' ? reviewersOf(a.row) : []).concat([pick(a.row, AD.eng)]).map(x => String(x || '').trim()).filter(x => x && nameKey(x) !== me);
        who = C.find(n => (typeof listNames === 'function' ? listNames() : []).some(m => nameKey(m) === nameKey(n))) || ''; } }catch(e){}
    openMessages(who);
    if(!who) try{ shrToast('مخاطب را انتخاب کنید؛ سند به پیام پیوست می‌شود'); }catch(e){} };
  function umDiscussHtml(kind, r){ const id = pick(r,AD.id); return id ? '<button type="button" class="um-disc" data-umdisc="' + esc(kind + '|' + id) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5a2 2 0 01-2 2H8.5L4 20V6a2 2 0 012-2h12a2 2 0 012 2z"/></svg>گفت‌وگو دربارهٔ این سند</button>' : ''; }
  window.umDiscussHtml = umDiscussHtml;
  /* پیوستِ منتظر (سند) همین که گفت‌وگویی باز شد در کادر پیوست می‌نشیند */
  function umPreFlush(){ const inChat = !!(document.getElementById('msgTo') || {value: ''}).value.trim(); if(inChat && um.pre){ const L = um.pre; um.pre = null; umPickShow(true, L); umTabsPaint(); } }
  window.umPreFlush = umPreFlush;
  new MutationObserver(() => {
    const bg = document.getElementById('chatModal'); if(!bg) return;
    /* فقط تغییر نمایش خود پنجره */
    if(bg.hidden === um.vis) return; um.vis = bg.hidden;
    if(!bg.hidden){ umTabsPaint(); umPreFlush(); }
    else{ const p = document.getElementById('umPick'); if(p && !p.hidden) umPickShow(false); umIbExit(); }
  }).observe(document.documentElement, {attributes: true, subtree: true, attributeFilter: ['hidden']});
  document.addEventListener('input', e => {
    const q = e.target; if(!q || !q.classList || !q.classList.contains('um-q')) return;
    clearTimeout(um.t); um.t = setTimeout(() => {
      const box = q.closest('.um-box'), res = box.querySelector('.um-res');
      const have = new Set(umBoxRead(box).map(r => r.k + ':' + r.id));
      const L = q.value.trim() ? umSearch(q.value, have) : umRecent(have);
      res.innerHTML = L.length ? (q.value.trim() ? '' : '<small class="um-rl">تازه‌ترین اسناد</small>') + L.map(umResRow).join('') : '<p>موردی پیدا نشد.</p>';
    }, 160);
  });
  document.addEventListener('click', e => {
    const t = e.target; if(!t.closest) return;
    if(t.closest('#cmRef')){ e.preventDefault(); const p = document.getElementById('umPick'); umPickShow(p.hidden); return; }
    if(t.closest('[data-umclose]')){ e.preventDefault(); umPickShow(false); return; }
    const ad = t.closest('[data-umadd]'); if(ad){ e.preventDefault(); e.stopPropagation(); let r = null; try{ r = JSON.parse(ad.dataset.umadd); }catch(err){} if(!r) return; const box = ad.closest('.um-box'); box.querySelector('.um-chips').insertAdjacentHTML('beforeend', umChip(r)); box.querySelector('.um-q').value = ''; ad.remove(); return; }
    const rm = t.closest('[data-umrm]'); if(rm){ e.preventDefault(); e.stopPropagation(); rm.closest('.um-chip').remove(); return; }
    const ds = t.closest('[data-umdisc]'); if(ds){ e.preventDefault(); e.stopPropagation(); const [k, id] = ds.dataset.umdisc.split('|'); window.umDiscuss(k, id); return; }
    const tb = t.closest('[data-umtab]'); if(tb){
      e.preventDefault(); const k = tb.dataset.umtab;
      if(k === 'chat'){ umIbExit(); return; }
      if(k === 'ib'){ if(um.mode !== 'ib') umIbEnter((ib && ib.tab && ib.tab !== 'new') ? ib.tab : 'in', ''); return; }
      if(k === 'new' && um.pre){ ib.preRefs = um.pre; um.pre = null; }
      umIbEnter(k, '');
      return;
    }
    const go = t.closest('[data-umgo]'); if(go){
      e.preventDefault(); e.stopPropagation();
      const i = go.dataset.umgo.indexOf('|'), k = go.dataset.umgo.slice(0, i), id = go.dataset.umgo.slice(i + 1);
      if(k === 'ib'){ const o = ib.list.find(x => x.id === id); umOpenIb(o && ibMine(o) ? 'mine' : o && ibIn(o) ? 'in' : (ibCanR() ? (o && o.st !== 'q' ? 'arc' : 'q') : 'in'), id); return; }
      const cm0 = document.getElementById('chatModal'); if(cm0) cm0.hidden = true;
      try{ gotoAdminItem(k, id); }catch(err){}
      return;
    }
    /* نظرها: پیوست سند */
    const cr = t.closest('.cm3 .cm-ref'); if(cr){ e.preventDefault(); const bx = cr.closest('.cm3').querySelector('.cm-refbox'); if(bx.hidden && !bx.querySelector('.um-box')) bx.innerHTML = '<div class="um-ph"><span class="um-phi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.4"/></svg></span><div><b>اشاره به سند یا نامه</b><small>زیر نظر شما به شکل کارت می‌آید</small></div><button type="button" class="um-phx" data-cmrefx="1" aria-label="بستن">×</button></div>' + umBoxHtml([]); bx.hidden = !bx.hidden; cr.classList.toggle('on', !bx.hidden); if(!bx.hidden){ const i = bx.querySelector('.um-q'); if(i) setTimeout(() => i.focus(), 30); } return; }
    if(t.closest('[data-cmrefx]')){ e.preventDefault(); const bx = t.closest('.cm-refbox'); bx.hidden = true; return; }
    const cs = t.closest('.cm3 .cm-send'); if(cs){ const c3 = cs.closest('.cm3'), bx = c3.querySelector('.cm-refbox .um-box'); if(bx){ const L = umBoxRead(bx); if(L.length){ const ta = c3.querySelector('.cm-input'); ta.value = (ta.value.trim() ? ta.value.trim() + '\n' : '') + L.map(umTok).join('\n'); c3.querySelector('.cm-refbox').innerHTML = ''; c3.querySelector('.cm-refbox').hidden = true; } } }
    /* ارسال پیام: پیوست‌ها به ته متن اضافه می‌شوند */
    if(t.closest('#msgSend')){
      const p = document.getElementById('umPick'), box = p && p.querySelector('.um-box'); if(!box) return;
      const L = umBoxRead(box); if(!L.length) return;
      const ta = document.getElementById('msgText');
      ta.value = (ta.value.trim() ? ta.value.trim() + '\n' : '') + L.map(umTok).join('\n');
      umPickShow(false, []);
    }
  }, true);
  /* ====== دریافتی‌ها ======
     پیمانکار (یا هر کس) صورت وضعیت، نامه، قرارداد یا فایل را با توضیح می‌فرستد؛ مورد
     در صف بررسی می‌نشیند. بررسی‌کننده همان‌جا اصلاح می‌کند (هر تغییر با نام و تاریخ ثبت
     می‌شود)، و با «تأیید و ثبت» مورد در بخش خودش (صورت وضعیت، نامه، قرارداد) ساخته می‌شود.
     ذخیره در lists: «شناسه¦JSON» */
  const IB_KIND = 'صندوق ورودی';
  const IB_T = {design: 'مدارک و نقشه‌ها', statement: 'صورت وضعیت', letter: 'نامه', contract: 'قرارداد', file: 'فایل و مدرک'};
  /* هدف ارسال (Purpose of Issue) مثل ترانسمیتال‌های استاندارد */
  const IB_POI = ['برای بررسی و اظهارنظر', 'برای تأیید', 'برای اطلاع', 'برای اجرا (IFC)', 'چون‌ساخت (As-built)'];
  const ibDiscOpts = () => { const L = []; try{ window.discCatalog().forEach(([m, sub]) => { L.push(m); sub.forEach(x => L.push(x)); }); }catch(e){} return L; };
  const ibTypeOpts = () => { const L = []; try{ DS_TYPE_G.forEach(([g, A]) => A.forEach(x => L.push(x))); }catch(e){} return L; };
  const IB_ST = {q: ['در صف بررسی', 'run'], ok: ['تأیید و ثبت شد', 'ok'], no: ['رد شد', 'bad'], seen: ['دیده شد', 'ok']};
  const IB_ST_EMP = ['تأیید داخلی · منتظر کارفرما', 'run'];
  const ibStOf = o => (o && o.st === 'ok' && o.t === 'design' && window.dcFinEmp && window.dcFinEmp()) ? IB_ST_EMP : (IB_ST[o && o.st] || IB_ST.q);
  const IB_F = [['ti', 'عنوان / موضوع', 'text'], ['disc', 'رشته', 'sel', ['design'], ibDiscOpts], ['dtype', 'نوع مدرک', 'sel', ['design'], ibTypeOpts], ['party', 'از طرف', 'text'], ['no', 'شماره / کد مدرک', 'text'], ['rev', 'ویرایش (Rev)', 'text', ['design']], ['poi', 'هدف ارسال', 'sel', ['design'], () => IB_POI], ['d', 'تاریخ', 'date'], ['due', 'مهلت پاسخ', 'date', ['design', 'letter']], ['amt', 'مبلغ (ریال)', 'money', ['statement', 'contract']], ['cn', 'نام قرارداد', 'text', ['statement']], ['to', 'گیرنده (اختیاری؛ خالی = صف بررسی دفتر فنی)', 'text'], ['desc', 'توضیحات', 'area']];
  const ib = {list: [], tab: '', open: '', kind: 'letter', busy: false};
  function ibLoad(lists){
    ib.list = [];
    ((lists && lists[IB_KIND]) || []).forEach(v => { const s = String(v), i = s.indexOf('¦'); if(i < 1) return; try{ const o = JSON.parse(s.slice(i + 1)) || {}; o.id = s.slice(0, i); ib.list.push(o); }catch(e){} });
    ib.list.sort((a, b) => String(b.at || '').localeCompare(String(a.at || '')));
    try{ ibBadge(); }catch(e){}
    try{ window.trnCount && window.trnCount(); }catch(e){}
  }
  window.ibLoad = ibLoad;
  /* مکاتبات تازه بی‌نیاز به بارگذاری دوبارهٔ صفحه: با باز شدن مکاتبات، با رسیدن اعلان مکاتبه و هر دو دقیقه از سرور خوانده می‌شود */
  async function ibFresh(){ if(ibFresh.busy || !activeUserName()) return; ibFresh.busy = true;
    try{ const L = await supaFetchRaw('lists?select=value&kind=eq.' + encodeURIComponent(IB_KIND) + '&limit=5000&_=' + Date.now()); if(Array.isArray(L)){ const sig = () => ib.list.map(o => o.id + ':' + o.st + ':' + (o.log || []).length).join('|'), s0 = sig();
        ibLoad({[IB_KIND]: L.map(r => r.value)}); if(sig() !== s0){ try{ if(typeof um !== 'undefined' && um.mode === 'ib') ibRender(); }catch(e){} } } }catch(e){}
    ibFresh.busy = false; }
  window.ibFresh = ibFresh;
  setInterval(() => { if(!document.hidden) ibFresh(); }, 120000);
  document.addEventListener('visibilitychange', () => { if(!document.hidden) ibFresh(); });
  window.ibTrPending = () => { try{ return ibCanR() ? ib.list.filter(o => o.t === 'design' && o.st === 'q') : ib.list.filter(o => o.t === 'design' && o.st === 'q' && ibIn(o)); }catch(e){ return []; } };
  document.addEventListener('click', e => { if(e.target.closest && e.target.closest('[data-ibtrq]')){ e.preventDefault(); try{ ib.tf = 'design'; window.umOpenIb(ibCanR() ? 'q' : 'in', ''); }catch(er){} } });
  const ibCanR = () => { try{ return canAny('inbox.review'); }catch(e){ return false; } };
  window.ibVisible = () => !!activeUserName();
  /* ترنسمیتال‌ها برای بخش اسناد (کنار فرم‌ها): بررسی‌کننده همه را می‌بیند، بقیه ارسالی خودشان و آنچه به آن‌ها رسیده */
  /* صف بررسی هر نوع سند (دریافتی‌های منتظر اقدامِ من) برای بخش‌های اسناد */
  window.ibQueueOf = t => { try{ const R = ibCanR(); return ib.list.filter(o => o && o.t === t && o.st === 'q' && ((R && !o.to) || ibIn(o))); }catch(e){ return []; } };
  window.ibTrAll = () => { try{ const R = ibCanR(); return ib.list.filter(o => o && o.t === 'design' && Array.isArray(o.docs) && (R || ibMine(o) || ibIn(o))); }catch(e){ return []; } };
  window.ibTrSt = o => ibStOf(o);
  window.ibTrWaitMe = o => { try{ return !!o && o.st === 'q' && (ibIn(o) || (ibCanR() && !o.to)); }catch(e){ return false; } };
  window.ibTrOpen = id => { const o = ib.list.find(x => x.id === id); if(!o) return; let R = false; try{ R = ibCanR(); }catch(e){}
    umOpenIb(ibIn(o) ? 'in' : (R && o.st === 'q' && !o.to) ? 'q' : ibMine(o) ? 'mine' : R ? 'arc' : 'in', id); };
  const ibMine = o => nameKey(o.by) === nameKey(activeUserName());
  /* شمار ارسالی‌های من و نتیجه‌های تازه، برای نوار «اسناد من» */
  /* صف کارهای امروز خانه: مکاتبات منتظر من و ارسالی‌های خودم که هنوز در صف بررسی‌اند (ساختاری، نه HTML) */
  window.ibTqRows = () => { try{ const R = ibCanR(), rd = ibReadSet(), now = Date.now();
      /* چند روز در صف: از تاریخ شمسی ثبت (o.d)؛ اگر نبود، از زمان ثبت میلادی */
      const ag = o => { try{ if(o.d){ const d = daysSince(o.d); if(d != null) return Math.max(0, d); } }catch(e){}
        const s0 = String(o.at || ''); if(/^1[34]\d\d[\/-]/.test(toEn(s0))) return 0; const t = Date.parse(s0); return isFinite(t) ? Math.max(0, Math.floor((now - t) / 864e5)) : 0; };
      const mp = o => ({id: o.id, t: o.t === 'design' ? 'ترنسمیتال' + (o.no ? ' ' + toFa(o.no) : '') + (o.ti ? ' — ' + o.ti : '') : (o.ti || o.no || IB_T[o.t] || 'مکاتبه'), k: IB_T[o.t] || 'مکاتبه', by: o.by || '', to: o.to || '', party: o.party || '', d: ag(o)});
      return {inn: ib.list.filter(o => o.st === 'q' && !ibMine(o) && ((R && !o.to) || (ibIn(o) && (o.t === 'design' || !rd.has(o.id))))).map(mp),
              mine: ib.list.filter(o => o.st === 'q' && ibMine(o)).map(mp)}; }catch(e){ return {inn: [], mine: []}; } };
  window.ibMineStat = () => { try{ const M = ib.list.filter(ibMine); return {all: M.length, q: M.filter(o => o.st === 'q').length, news: ibNews().length}; }catch(e){ return {all: 0, q: 0, news: 0}; } };
  /* مورد مستقیم: فرستنده گیرنده را تعیین کرده؛ در صف عمومی بررسی نمی‌آید */
  const ibIn = o => !!o.to && nameKey(o.to) === nameKey(activeUserName());
  /* مکاتبات (غیر نقشه) منتظر من، برای نوار صف بررسی روی خانه */
  window.ibCorPending = () => { try{ return ib.list.filter(o => o.t !== 'design' && o.st === 'q' && ((ibCanR() && !o.to) || (ibIn(o) && !ibReadSet().has(o.id)))); }catch(e){ return []; } };
  document.addEventListener('click', e => { if(e.target.closest && e.target.closest('[data-ibcorq]')){ e.preventDefault(); try{ ib.tf = ''; window.umOpenIb(ibCanR() ? 'q' : 'in', ''); }catch(er){} } });
  window.ibPending = () => (ibCanR() ? ib.list.filter(o => o.st === 'q' && !o.to).length : 0) + ib.list.filter(o => ibIn(o) && o.st === 'q' && !ibReadSet().has(o.id)).length;
  /* نشان روی دکمهٔ بالای صفحه: برای بررسی‌کننده موارد صف، برای فرستنده نتیجه‌های تازه‌ای که هنوز ندیده */
  const IB_SEEN = 'siteLogM.ibSeen.v1';
  const ibSeen = () => { try{ return new Set(JSON.parse(localStorage.getItem(IB_SEEN) || '[]')); }catch(e){ return new Set(); } };
  const ibNews = () => { const S = ibSeen(); return ib.list.filter(o => ibMine(o) && o.st !== 'q' && !S.has(o.id + ':' + o.st)); };
  function ibBadge(){
    const b = document.getElementById('ibCount'); if(!b) return;
    const n = (window.ibPending ? window.ibPending() : 0) + ibNews().length;
    b.hidden = !n; b.textContent = toFa(n > 99 ? 99 : n);
    const bt = document.getElementById('ibBtn'); if(bt) bt.classList.toggle('has-new', !!n);
    const md = document.getElementById('msgIbDot'); if(md) md.hidden = !n;
    try{ umTabsPaint(); }catch(e){}
  }
  function ibMarkSeen(){ try{ const S = ibSeen(); ib.list.filter(o => ibMine(o) && o.st !== 'q').forEach(o => S.add(o.id + ':' + o.st)); localStorage.setItem(IB_SEEN, JSON.stringify(Array.from(S).slice(-400))); }catch(e){} }
  document.addEventListener('click', e => {
    if(!(e.target.closest && e.target.closest('#ibBtn'))) return;
    umOpenIb(ibNews().length && !window.ibPending() ? 'mine' : 'in', '');
  });
  /* حذف مکاتبه/ترانسمیتال فقط برای مدیر؛ سندی که از آن در «اسناد» ثبت شده سر جایش می‌ماند */
  const ibAdm = () => { try{ return can('tab.admin') && !coScopeMe(); }catch(e){ return false; } };
  document.addEventListener('click', async e => { const b = e.target.closest && e.target.closest('[data-ibdel]'); if(!b) return; e.preventDefault(); if(!ibAdm()) return;
    const o = ib.list.find(x => x.id === b.dataset.ibdel); if(!o) return;
    if(!await askConfirm('حذف «' + (o.ti || o.no || 'این مورد') + '»؟', 'از مکاتبات همهٔ کاربران حذف می‌شود و برنمی‌گردد.' + (o.made ? ' سندی که از آن در «اسناد» ثبت شده حذف نمی‌شود.' : ''), 'حذف')) return;
    b.disabled = true;
    try{ await listsDel(IB_KIND, {like: o.id + '¦*'});
      ib.list = ib.list.filter(x => x.id !== o.id);
      for(const x of ib.list.filter(y => y.next === o.id || y.prev === o.id)){ const y = Object.assign({}, x); if(y.next === o.id) delete y.next; if(y.prev === o.id) delete y.prev; await ibSave(y).catch(() => {}); }
      try{ clearNetCache(); }catch(er){} try{ ibBadge(); }catch(er){} ib.open = ''; ibRender(); try{ shrToast('حذف شد'); }catch(er){} }
    catch(err){ b.disabled = false; showDialog('err', 'حذف نشد', friendlyErr(err)); } });
  async function ibSave(o){
    const v = Object.assign({}, o); delete v.id;
    await listsDel(IB_KIND, {like: o.id + '¦*'}).catch(() => {});
    await recPut(IB_KIND, o.id, v, 'merge');
    const k = ib.list.findIndex(x => x.id === o.id); if(k === -1) ib.list.unshift(o); else ib.list[k] = o;
    try{ ibBadge(); }catch(e){}
    try{ clearNetCache(); }catch(e){}
  }
  /* ارسال یک مورد به دریافتی‌ها از بخش‌های دیگر (مثلاً برداشت متره) */
  window.ibSubmit = async o => {
    const me = activeUserName(), now = todayShamsi() + ' ' + new Date().toTimeString().slice(0, 5);
    const n = Object.assign({id: 'ib' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), st: 'q', by: me, at: now, log: [{by: me, at: now, note: 'ارسال شد'}]}, o);
    if(!n.to) delete n.to;
    await ibSave(n);
    if(n.to) ibNotify(n.to, 'دریافتی: ' + (IB_T[n.t] || ''), 'یک مورد تازه برای شما در «دریافتی» رسید.', n.id);
    else ibReviewers().forEach(r => ibNotify(r, 'دریافتی‌ها: ' + (IB_T[n.t] || ''), 'یک مورد تازه برای بررسی در «دریافتی‌ها» رسید.', n.id));
    ntCc('notif.ib', 'رونوشت: ' + (IB_T[n.t] || 'مکاتبه'), (n.party || n.by || '') + ' — ' + (IB_T[n.t] || 'مکاتبه') + ' تازه ارسال کرد.', n.to ? [n.to] : ibReviewers());
    return n;
  };
  const ibMoney = v => { const n = parseFloat(toEn(String(v || '')).replace(/[,٬\s]/g, '')); return isFinite(n) && n > 0 ? n : 0; };
  const ibVal = (o, k) => k === 'poi' ? window.poiFull(o.poi) : k === 'no' ? window.noFa(String(o.no || '')) : k === 'amt' ? (ibMoney(o.amt) ? toFa(ibMoney(o.amt).toLocaleString('en-US')) + ' ریال' : '') : k === 'd' ? toFa(o.d || '') : String(o[k] || '');
  function ibFieldsHtml(o, ed, only){
    return IB_F.filter(f => (!only || only.indexOf(f[0]) !== -1) && (!f[3] || f[3].indexOf(o.t) !== -1) && !(o.docs && ['disc', 'dtype', 'rev'].indexOf(f[0]) !== -1)).map(([k, lb, ty, kk, opts]) => {
      if(ty === 'sel'){ const v0 = String(o[k] || (k === 'poi' ? IB_POI[0] : ''));
        if(!ed) return v0 ? '<div class="ib-kv"><span>' + lb + '</span><b>' + esc(k === 'poi' ? window.poiFull(v0) : v0) + '</b></div>' : '';
        const L = (opts ? opts() : []).slice(); if(v0 && L.indexOf(v0) === -1) L.unshift(v0);
        return '<label class="te-f"><u>' + lb + (o.t === 'design' && k === 'disc' ? ' <i class="ib-req">*</i>' : '') + '</u><select data-ibk="' + k + '"><option value="">—</option>' + L.map(x => '<option' + (x === v0 ? ' selected' : '') + '>' + esc(x) + '</option>').join('') + '</select></label>'; }
      if(!ed) return ibVal(o, k) ? '<div class="ib-kv' + (ty === 'area' ? ' wide' : '') + '"><span>' + lb + '</span><b>' + esc(ibVal(o, k)) + '</b></div>' : '';
      const v = k === 'amt' ? (ibMoney(o.amt) ? toFa(ibMoney(o.amt).toLocaleString('en-US')) : '') : (k === 'd' || k === 'due') ? toFa(o[k] || '') : String(o[k] || '');
      return '<label class="te-f' + (ty === 'area' ? ' wide' : '') + '"><u>' + lb + '</u>' + (ty === 'area'
        ? '<textarea data-ibk="' + k + '" rows="3">' + esc(v) + '</textarea>'
        : '<input type="text" data-ibk="' + k + '" value="' + esc(v) + '"' + (ty === 'date' ? ' class="date-in"' : '') + (ty === 'money' ? ' inputmode="decimal"' : '') + (k === 'party' ? ' data-list="contractPartyList"' : k === 'to' ? ' data-list="engineerList"' : '') + ' autocomplete="off">') + '</label>';
    }).join('');
  }
  function ibRead(box){
    const o = {};
    box.querySelectorAll('[data-ibk]').forEach(i => { let v = i.value.trim(); if(i.dataset.ibk === 'amt') v = ibMoney(v) ? String(ibMoney(v)) : ''; if(i.dataset.ibk === 'd' || i.dataset.ibk === 'due') v = v ? (normDate(v) || toEn(v)) : ''; o[i.dataset.ibk] = v; });
    const fl = box.querySelector('.up-field .a-link'); if(fl && !box.querySelector('form.trd')) o.files = fl.value;
    const ub = box.querySelector('.um-box'); if(ub) o.refs = umBoxRead(ub);
    return o;
  }
  function ibFilesHtml(v){ let L = []; try{ L = attachList(v || ''); }catch(e){} return L.length ? '<div class="ib-files">' + L.map(a => attachItemHtml(a, false)).join('') + '</div>' : ''; }
  /* ---- نمای صندوق: پوشه‌ها، فهرست با جست‌وجو و فیلتر نوع، و پنجرهٔ خواندن ---- */
  const IB_RD = 'siteLogM.ibRead.v1';
  const ibReadSet = () => { try{ return new Set(JSON.parse(localStorage.getItem(IB_RD) || '[]')); }catch(e){ return new Set(); } };
  const ibMarkRead = id => { try{ const S = ibReadSet(); if(S.has(id)) return; S.add(id); localStorage.setItem(IB_RD, JSON.stringify(Array.from(S).slice(-600))); }catch(e){} };
  const IB_TI = {
    design: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 9v11M12 13h5M12 16h3"/></svg>',
    statement: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/></svg>',
    letter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5 12 13l8.5-6.5"/></svg>',
    contract: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l3 3v15H6z"/><path d="M9 9h6M9 13h6M9 17l2-1 2 1 2-1"/></svg>',
    file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12.5 12.6 20a5 5 0 01-7-7l8-8a3.4 3.4 0 014.8 4.8l-8 8a1.7 1.7 0 01-2.4-2.4l7.3-7.3"/></svg>'};
  const IB_FI = {
    in: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2"/></svg>',
    q: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 13.5l2.6-7.2A2 2 0 018 5h8a2 2 0 011.9 1.3l2.6 7.2V18a1.5 1.5 0 01-1.5 1.5H5A1.5 1.5 0 013.5 18z"/><path d="M3.5 13.5H8l1.5 2.5h5l1.5-2.5h4.5"/></svg>',
    mine: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/></svg>',
    arc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11h14V8M10 12h4"/></svg>'};
  const ibAt = o => toFa(String(o.at || o.d || '').replace(/:\d\d$/, m => m));
  const ibDay = o => { const a = String(o.at || '').split(' '); const d = a[0] || o.d || ''; return d === todayShamsi() ? 'امروز ' + toFa(a[1] || '') : toFa(d); };
  /* ====== ترانسمیتال: یک فرم برای همهٔ نقشه‌ها و مدارک — چند مدرک در یک ارسال، هر مدرک با کد ISO خودکار
     (همان موتور کدینگ dcDesignFieldHtml/dcSync؛ هر ردیف یک form تا کد و نام فایل‌ها از همان ردیف ساخته شود)،
     فایل اصلی (PDF) و فایل منبع (DWG/RVT/IFC…) جدا، و ثبت یکجا در اسناد طراحی ====== */
  const IB_KC = ['letter', 'statement', 'contract', 'design'];
  /* نام بین‌المللی هدف ارسال و وضعیت‌ها همه‌جا کنار نام فارسی */
  window.POI_EN = {'برای بررسی و اظهارنظر': 'For Review & Comment', 'برای تأیید': 'For Approval', 'برای اطلاع': 'For Information', 'برای اجرا (IFC)': 'Issued for Construction', 'چون‌ساخت (As-built)': 'As-built Record'};
  window.poiFull = x => { x = String(x || ''); const e = window.POI_EN[x]; return e && x.indexOf(e) === -1 ? x.replace(/\s*\(.*\)$/, '') + ' (' + e + ')' : x; };
  const TR_POI = {'برای بررسی و اظهارنظر': 'در حال بررسی', 'برای تأیید': 'نزد مشاور/کارفرما', 'برای اطلاع': 'در حال بررسی', 'برای اجرا (IFC)': 'برای اجرا', 'چون‌ساخت (As-built)': 'چون‌ساخت (ازبیلت)'};
  const trNo = () => { try{ return window.dcBuild ? window.dcBuild('trn', {NO: String(trNoN())}) : ''; }catch(e){ return ''; } };
  const TR_EN = window.DC_EN, POI_EN = {'برای بررسی و اظهارنظر': 'For Review & Comment', 'برای تأیید': 'For Approval', 'برای اطلاع': 'For Information', 'برای اجرا (IFC)': 'Issued for Construction', 'چون‌ساخت (As-built)': 'As-built Record'};
  const enL = (fa, en) => esc(fa) + (en ? '<em class="en" dir="ltr">' + esc(en) + '</em>' : '');
  function trCodeHtml(d){ return window.dcDesignFieldHtml ? window.dcDesignFieldHtml(d && d.code ? {'شماره مدرک': d.code} : {}, {own: 1, rev: d && d.rev}) : ''; }
  function trDocHtml(i, party, poi, d){ d = d || {};
    return '<form class="trd" data-trd="' + i + '" onsubmit="return false"><div class="trd-h"><span class="trd-n">' + toFa(i + 1) + '</span><label class="trd-ti"><u>' + enL('عنوان مدرک', 'Document Title') + ' <i class="ib-req">*</i></u><input type="text" class="a-dTitle" value="' + esc(d.ti || '') + '" placeholder="مثلاً پلان معماری طبقهٔ سوم" autocomplete="off"></label>'
      + '<button type="button" class="trd-x" data-trdx title="حذف این مدرک" aria-label="حذف">✕</button></div>'
      + '<input type="hidden" class="a-dParty" value="' + esc(party || '') + '"><input type="hidden" class="a-dStatus" value="' + esc(TR_POI[poi] || '') + '">'
      + trCodeHtml(d)
      + '<div class="trd-f"><div class="ib-up"><u>' + enL('فایل اصلی', 'Issue file · PDF') + '</u>' + attachFieldHtml(d.files || '', 'design') + '</div>'
      + '<div class="ib-up trd-src"><u>' + enL('فایل منبع', 'Native file · DWG / RVT / IFC') + ' <small>اختیاری</small></u>' + attachFieldHtml(d.src || '', 'design') + '</div></div>'
      + (d.did ? '<input type="hidden" class="a-did" value="' + esc(d.did) + '">' : '') + '</form>';
  }
  /* شمارهٔ ترانسمیتال: بیشترین شمارهٔ ثبت‌شده در یادداشت اسناد طراحی + ۱، با الگوی trn کدینگ مرکزی */
  const trNoN = () => { let mx = 0; try{ (adminAll || []).filter(x => x && x.kind === 'design').forEach(x => { const m = /ترانسمیتال\s+(\S+)/.exec(String(pick(x.row, AD.dNote) || '')); if(m){ const n = parseInt(String(m[1]).replace(/^.*?(\d+)\D*$/, '$1'), 10); if(n > mx) mx = n; } }); }catch(e){} return mx + 1; };
  function trHtml(){
    const party = ibMyParty(), R = ibRoute('design'), PF = ib.trPrefill || null;
    const poi = IB_POI[0];
    return '<div class="trx">' + (PF && PF.cd ? '<div class="trx-pf cdz"><b>ارسال اسناد تأییدشدهٔ داخلی «' + esc(party) + '»</b><small>مدارک، کد و فایل‌ها از «سازمان من» آمده‌اند. هدف ارسال و گیرنده را بررسی کنید و «ارسال ترانسمیتال» را بزنید؛ وضعیت بررسی پروژه همان‌جا کنار هر سند دیده می‌شود.</small></div>' : '') + (PF && !PF.cd ? '<div class="trx-pf"><b>اصلاحیهٔ ترانسمیتال <span dir="ltr">' + esc(PF.prevNo || '') + '</span></b><small>مدارکی که «نیاز به اصلاح» یا «رد» شده‌اند با ویرایش بعدی آمده‌اند؛ فایل‌های اصلاح‌شده را پیوست کنید. ارسال قبلی و نظرهایش در تاریخچه می‌ماند.</small></div>' : '') + '<div class="trx-top"><span class="ibx-tr"><u>شمارهٔ ترانسمیتال</u><b dir="ltr">' + esc(trNo() || 'TR') + '</b></span>'
      + '<p>هر مدرک کد خودش را دارد؛ بخش‌های کد به ترتیب کدینگ مرکزی پروژه‌اند و نام فایل‌ها همان کد می‌شود. پس از ارسال، ترانسمیتال در صف بررسی تیم اصلی می‌نشیند و پس از بررسی و تأیید، هر مدرک با نتیجه و نظر بررسی در «اسناد طراحی» ثبت می‌شود.</p></div>'
      + '<div class="ibx-card trx-m"><div class="ib-form">'
      +   '<label class="te-f wide"><u>' + enL('موضوع ترانسمیتال', 'Transmittal Subject') + '</u><input type="text" data-ibk="ti" value="' + esc(PF ? PF.ti : '') + '" placeholder="مثلاً ارسال نقشه‌های معماری فاز ۲ — ویرایش ۱" autocomplete="off"></label>'
      +   '<label class="te-f"><u>' + enL('از طرف', 'From / Originator') + '</u><input type="text" data-ibk="party" value="' + esc(party) + '" data-list="contractPartyList" autocomplete="off"></label>'
      +   '<label class="te-f"><u>' + enL('گیرنده', 'To') + (R ? ' <small>' + esc(R.pos) + '</small>' : '') + '</u><input type="text" data-ibk="to" data-list="engineerList" value="' + esc(R ? R.to : '') + '" placeholder="خالی = صف بررسی دفتر فنی" autocomplete="off"></label>'
      +   '<label class="te-f"><u>' + enL('مهلت پاسخ', 'Response Due') + '</u><input type="text" class="date-in" data-ibk="due" autocomplete="off"></label>'
      +   '<input type="hidden" data-ibk="d" value="' + esc(todayShamsi()) + '"><input type="hidden" data-ibk="poi" value="' + esc(poi) + '">'
      + '</div><div class="trx-poi" role="radiogroup" aria-label="هدف ارسال"><u>' + enL('هدف ارسال', 'Purpose of Issue') + '</u>' + IB_POI.map(x => '<button type="button" role="radio" aria-checked="' + (x === poi) + '" class="' + (x === poi ? 'on' : '') + '" data-trpoi="' + esc(x) + '"><b>' + esc(x.replace(/\s*\(.*\)$/, '')) + '</b><em dir="ltr">' + esc(POI_EN[x] || '') + '</em></button>').join('') + '</div></div>'
      + '<div class="trx-docs"><div class="trx-dh"><b>' + enL('فهرست مدارک', 'Document Register') + '</b><small class="trx-cnt"></small><button type="button" class="ib-sv" data-tradd>+ مدرک دیگر</button></div>' + (PF && PF.docs.length ? PF.docs.map((d, i) => trDocHtml(i, party, poi, d)).join('') : trDocHtml(0, party, poi)) + '</div>'
      + '<div class="ibx-card"><div class="ib-form"><label class="te-f wide"><u>توضیحات (اختیاری)</u><textarea data-ibk="desc" rows="2"></textarea></label></div></div>'
      + '<div class="trx-bar"><div class="trx-sum"><b class="trx-sn">۱ مدرک · ۰ فایل</b><small>ثبت با وضعیت <i class="trx-st">' + esc(TR_POI[poi] || '') + '</i> در اسناد طراحی و اعلان به بررسی‌کنندگان</small></div>'
      + '<button type="button" class="trx-go" data-trsend="1"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 3 10 14"/><path d="M21 3l-7 18-4-7-7-4z"/></svg><span>ارسال ترانسمیتال</span><em dir="ltr">Issue Transmittal</em></button></div></div>';
  }
  /* ارسال نقشه همیشه در همان مکاتبات (یک جا) */
  window.trOpen = function(){ try{ ib.kind = 'design'; window.umOpenIb('new', ''); setTimeout(() => { const b = document.querySelector('#ibArea .trx'); if(b) trSeq(b); }, 250); }catch(e){} };
  window.trOpenPage = function(){ try{ window.fxPageWatch && window.fxPageWatch('tr'); }catch(e){} const m = fxModal('trM', 'ارسال مدارک و نقشه‌ها', 'ترانسمیتال طراحی — جدا از مکاتبات، با کدینگ مرکزی پروژه', trHtml(), true); m.classList.add('tr-page'); setTimeout(() => trSeq(m.querySelector('.trx')), 200); return m; };
  document.addEventListener('click', e => { if(e.target.closest && e.target.closest('[data-tropen]')){ e.preventDefault(); try{ if(typeof um !== 'undefined' && um.mode === 'ib') umIbExit(); }catch(er){} try{ const cm = document.getElementById('chatModal'); if(cm && !cm.hidden && cm.querySelector('[data-tropen]')){  } }catch(er){} window.trOpen(); } });
  /* ردیف‌های هم‌پیشوند در یک ترانسمیتال شمارهٔ تکراری نگیرند: شمارهٔ خودکار پشت سر هم */
  function trSeq(box){ if(!box || !window.dcNextSh) return; const used = new Map();
    box.querySelectorAll('form.trd').forEach(f => { const b = f.querySelector('.dc-f'), Li = b && b.querySelector('[data-dcp="L"]');
      if(b && Li && b.__parts && !b.classList.contains('man')){ const P = Object.assign({}, b.__parts, {L: ''}), pre = window.dcBuild('design', P, 'L');
        if(Li.value && Li.dataset.auto !== '1'){ const n = parseInt(toEn(Li.value), 10); if(!isNaN(n)) used.set(pre, Math.max(used.get(pre) || 0, n)); return; }
        const n = Math.max(parseInt(window.dcNextL(P), 10) || 1, (used.get(pre) || 0) + 1), v = String(n).padStart(2, '0'); used.set(pre, n); if(Li.value !== v){ Li.value = v; Li.dataset.auto = '1'; Li.dispatchEvent(new Event('input', {bubbles: true})); } return; }
      const sh = b && b.querySelector('[data-dcp="SH"]'); if(!b || !sh || !b.__parts || b.classList.contains('man') || sh.tagName === 'SELECT') return;
      const P = Object.assign({}, b.__parts, {SH: ''}), pre = window.dcBuild('design', P, 'SH');
      if(sh.value && sh.dataset.auto !== '1'){ const n = parseInt(toEn(sh.value), 10); if(!isNaN(n)) used.set(pre, Math.max(used.get(pre) == null ? -1 : used.get(pre), n)); return; }
      const n0 = parseInt(sh.dataset.ser ? window.dcNextSer(P, sh.dataset.ser) : window.dcNextSh(P), 10) || 1, n = Math.max(n0, (used.get(pre) == null ? -1 : used.get(pre)) + 1), w = window.dcApi.cfg().shW || 4, v = String(n).padStart(w, '0');
      used.set(pre, n); if(sh.value !== v){ sh.value = v; sh.dataset.auto = '1'; sh.dispatchEvent(new Event('input', {bubbles: true})); } });
    let nf = 0; box.querySelectorAll('form.trd').forEach(f => { const c = (f.querySelector('.a-dNo') || {}).value || ''; const h = f.querySelector('.trd-code'); if(h) h.textContent = c || '—'; f.querySelectorAll('.up-field .a-link').forEach(l => { nf += String(l.value || '').split('\n').filter(Boolean).length; }); });
    const ct = box.querySelector('.trx-cnt'); const sm = toFa(box.querySelectorAll('form.trd').length) + ' مدرک · ' + toFa(nf) + ' فایل'; if(ct) ct.textContent = sm; const sn = box.querySelector('.trx-sn'); if(sn) sn.textContent = sm; }
  const trSeqLater = box => { clearTimeout(trSeqLater.t); trSeqLater.t = setTimeout(() => trSeq(box), 140); };
  function trRead(box){
    const o = {}; box.querySelectorAll('[data-ibk]').forEach(x => { let v = x.value.trim(); if(x.dataset.ibk === 'due' || x.dataset.ibk === 'd') v = v ? (normDate(v) || toEn(v)) : ''; o[x.dataset.ibk] = v; });
    const lb = (f, k) => { const s0 = f.querySelector('select[data-dcp="' + k + '"]'); const op = s0 && s0.selectedOptions[0]; return op && op.value ? String(op.dataset.lb || '').split(' — ').pop().trim() : ''; };
    o.docs = Array.from(box.querySelectorAll('form.trd')).map(f => { const b = f.querySelector('.dc-f'), L = f.querySelectorAll('.up-field .a-link'), code = ((f.querySelector('.a-dNo') || {}).value || '').trim();
      let full = code; try{ if(b && b.__parts) full = window.dcFull('design', Object.assign({}, b.__parts), code); }catch(e){}
      const lv = f.querySelector('select[data-dcp="LVL"]'), lop = lv && lv.selectedOptions[0];
      return {ti: f.querySelector('.a-dTitle').value.trim(), disc: lb(f, 'DSC'), dtype: lb(f, 'TYP'), zone: lb(f, 'Z'), lvl: lb(f, 'LVL'), floor: lop && lop.value ? (lop.dataset.fk || '') : '', rev: toEn((f.querySelector('.a-dRev') || {}).value || '').trim() || '0', code, full, files: (L[0] || {}).value || '', src: (L[1] || {}).value || '', did: (f.querySelector('.a-did') || {}).value || ''}; });
    o.docs.forEach(d => { if(!d.did) delete d.did; });
    o.no = trNo(); return o; }
  async function trSubmit(box, btn){
    trSeq(box); const o = trRead(box), F = box.querySelectorAll('form.trd');
    for(let i = 0; i < o.docs.length; i++){ const d = o.docs[i], f = F[i];
      if(!d.ti){ try{ needField(f.querySelector('.a-dTitle'), 'عنوان مدرک ' + toFa(i + 1) + ' را بنویسید'); }catch(er){} return; }
      if(!d.disc){ try{ needField(f.querySelector('select[data-dcp="DSC"]'), 'رشتهٔ مدرک ' + toFa(i + 1) + ' را انتخاب کنید'); }catch(er){} return; }
      if(!d.dtype){ try{ needField(f.querySelector('select[data-dcp="TYP"]'), 'نوع سند مدرک ' + toFa(i + 1) + ' را انتخاب کنید'); }catch(er){} return; }
      if(!d.files && !d.src){ showDialog('warn', 'فایل مدرک ' + toFa(i + 1), 'فایل اصلی (PDF) یا فایل منبع «' + d.ti + '» را پیوست کنید.'); return; } }
    const cs = o.docs.map(d => d.code).filter(Boolean), dup = cs.find((c, i) => cs.indexOf(c) !== i); if(dup){ showDialog('warn', 'کد تکراری', 'دو مدرک کد یکسان ' + dup + ' دارند؛ شمارهٔ یکی را عوض کنید.'); return; }
    try{ const ex = new Set((adminAll || []).filter(x => x && x.kind === 'design').map(x => String(pick(x.row, AD.dNo) || '').trim()).filter(Boolean)); const hit = o.docs.find(d => d.code && ex.has(d.code) && !/^0$/.test(d.rev) === false);
      if(hit && !(await askConfirm('این کد قبلاً ثبت شده', 'مدرک ' + hit.code + ' در اسناد طراحی هست. اگر ویرایش تازهٔ همان مدرک است، شمارهٔ ویرایش را بالا ببرید. با همین مشخصات ثبت شود؟', 'ثبت شود'))) return; }catch(er){}
    if(box.querySelector('.up-it.busy')){ showDialog('warn', 'آپلود تمام نشده', 'تا پایان آپلود فایل‌ها صبر کنید.'); return; }
    const me = activeUserName(), now = todayShamsi() + ' ' + new Date().toTimeString().slice(0, 5);
    if(o.to && nameKey(o.to) === nameKey(me)) o.to = '';
    const n = Object.assign({id: 'ib' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), t: 'design', st: 'q', by: me, at: now, log: [{by: me, at: now, note: 'ترانسمیتال ' + o.no + ' ارسال شد'}]}, o, {party: o.party || ibMyParty()});
    /* گیرندهٔ خودکار از تأییدکنندهٔ رشتهٔ مدرک اول (مگر کاربر خودش گیرنده را عوض کرده باشد) */
    try{ const R0 = ibRoute('design'), auto = !n.to || (R0 && nameKey(n.to) === nameKey(R0.to)); const dd = box.querySelector('form.trd select[data-dcp="DSC"]'), pos = dd && dd.value ? (window.drvCfg().rvw || {})[dd.value] : '';
      if(auto && pos){ const hit = (peopleRows || []).find(p => p && p.name && !p.pending && nameKey(p.name) !== nameKey(me) && String(roleOf(p.name) || '') === pos); if(hit){ n.to = hit.name; n.rv = hit.name; } } }catch(er){}
    const PF = ib.trPrefill; if(PF && PF.prev){ n.prev = PF.prev; n.log[0].note += ' — اصلاحیهٔ ' + (PF.prevNo || ''); }
    if(!n.to) delete n.to; if(!n.ti) n.ti = n.docs.length === 1 ? n.docs[0].ti : 'ارسال ' + toFa(n.docs.length) + ' مدرک — ' + (n.docs[0].disc || '');
    n.files = n.docs.map(d => [d.files, d.src].filter(Boolean).join('\n')).filter(Boolean).join('\n');
    btn.disabled = true; const t0 = btn.innerHTML; btn.querySelector('span').textContent = 'در حال ارسال…';
    try{ await ibSave(n); ib.trPrefill = null;
      if(PF && PF.cd){ try{ await window.cdSent(n); }catch(er){ console.error(er); } }
      if(n.prev){ const o0 = ib.list.find(x => x.id === n.prev); if(o0){ await ibSave(Object.assign({}, o0, {next: n.id, log: (o0.log || []).concat([{by: me, at: now, note: 'اصلاحیه ارسال شد: ' + o.no}]).slice(-80)})).catch(() => {}); } }
      if(n.to) ibNotify(n.to, 'ترانسمیتال ' + o.no, toFa(n.docs.length) + ' مدرک طراحی از ' + n.party + ' برای بررسی و تأیید رسید.', n.id);
      else ibReviewers().forEach(rv => ibNotify(rv, 'ترانسمیتال ' + o.no, toFa(n.docs.length) + ' مدرک طراحی از ' + n.party + ' برای بررسی و تأیید رسید.', n.id));
      ntCc('notif.tr', 'رونوشت ترانسمیتال ' + o.no, toFa(n.docs.length) + ' مدرک طراحی از ' + n.party + ' ارسال شد.', n.to ? [n.to] : ibReviewers());
      if(box.closest('#ibArea')){ ib.tab = 'mine'; ib.open = n.id; ibRender(); } else { const m = box.closest('.modal-bg, .fx-bg'); if(m) m.remove(); }
      showDialog('ok', 'ترانسمیتال ' + o.no + ' ارسال شد', toFa(n.docs.length) + ' مدرک برای ' + (n.to || 'صف بررسی دفتر فنی') + ' فرستاده شد. پس از تأیید تیم اصلی، هر مدرک با کد خودش در «اسناد طراحی» ثبت می‌شود؛ وضعیت را در «مکاتبات ← ارسالی» می‌بینید.'); }
    catch(err){ showDialog('err', 'ارسال نشد', friendlyErr(err)); btn.disabled = false; btn.innerHTML = t0; }
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-trsend]'); if(!b) return; const box = b.closest('.trx'); if(box) trSubmit(box, b); });
  window.trSeq = trSeq;
  /* ====== اسناد داخلی تیم — «سازمان من» برای طراح و مشاور ======
     چرخه: پیش‌نویس ← بازبینی داخلی (سرپرست تیم) ← تأیید داخلی ← ارسال به پروژه (ترانسمیتال پیش‌پر) ← نتیجهٔ بررسی پروژه.
     ذخیره: همان جدول اسناد طراحی با co_space = نام تیم (co_docs.sql: روی سرور فقط اعضای همان تیم می‌بینند؛ در بستهٔ پروژه هیچ‌وقت نمی‌آید).
     co_log: {L: [رویدادها], src: فایل منبع}. نتیجهٔ پروژه از خود ترانسمیتال (مکاتبات) خوانده می‌شود، پس سند پروژه همان مسیر قبلی را دارد. */
  const CD_S = {draft: 'پیش‌نویس', rev: 'بازبینی داخلی', back: 'برگشت داخلی', ok: 'تأیید داخلی', sent: 'ارسال‌شده به پروژه'};
  const CD = {rows: [], col: null, ext: false, at: 0, busy: null, f: 'me', q: '', open: '', sel: new Set()};
  const cdCo = () => { try{ return window.coScopeMe ? window.coScopeMe() || '' : ''; }catch(e){ return ''; } };
  const cdNow = () => todayShamsi() + ' ' + new Date().toTimeString().slice(0, 5);
  const cdMe = () => { try{ return activeUserName() || ''; }catch(e){ return ''; } };
  const cdIsMe = n => !!n && nameKey(n) === nameKey(cdMe());
  async function cdProbe(){ if(CD.col !== null) return CD.col;
    CD.col = await colProbe('designs?select=co_space,co_log&limit=1', supaFetchRaw);
    if(CD.col) CD.ext = await colProbe('designs?select=doc_type,floor,zone&limit=1', supaFetchRaw);
    return CD.col; }
  async function cdLoad(force){ const co = cdCo(); if(!co) return []; if(!force && CD.at && Date.now() - CD.at < 45000) return CD.rows; if(CD.busy) return CD.busy;
    CD.busy = (async () => { try{ if(await cdProbe()){ const r = await supaFetchRaw('designs?select=*&co_space=eq.' + encodeURIComponent(co) + '&order=created_at.desc&limit=3000&_=' + Date.now());
          CD.rows = (Array.isArray(r) ? r : []).filter(x => x && x.co_space === co); CD.at = Date.now(); } else CD.rows = []; }catch(e){ console.error('cdLoad', e); } finally{ CD.busy = null; } return CD.rows; })();
    return CD.busy; }
  window.cdLoad = cdLoad;
  const cdMeta = r => { try{ const v = JSON.parse((r && r.co_log) || '{}'); if(Array.isArray(v)) return {L: v, src: ''}; return {L: Array.isArray(v && v.L) ? v.L : [], src: String((v && v.src) || '')}; }catch(e){ return {L: [], src: ''}; } };
  const cdMetaStr = m => JSON.stringify({L: (m.L || []).slice(-80), src: m.src || ''});
  const cdSt = r => { const s0 = String((r && r.status) || ''); return Object.keys(CD_S).find(k => CD_S[k] === s0) || 'draft'; };
  /* اعضا و سرپرستان تیم؛ تیمی که سرپرست تعیین‌شده ندارد: هر عضو بازبینی و ارسال می‌کند (کار گیر نکند) */
  const cdMembers = co => { const A = window.listNamesAll ? window.listNamesAll() : []; return A.filter(n => { try{ return nameKey(window.extPartyOf(n) || '') === nameKey(co); }catch(e){ return false; } }); };
  const cdMgrs = co => cdMembers(co).filter(n => { try{ return window.coIsMgr(n); }catch(e){ return false; } });
  const cdLead = () => { const M = cdMgrs(cdCo()); return !M.length || M.some(cdIsMe); };
  const cdCanSend = () => { if(cdLead()) return true; let v = ''; try{ v = window.pmRule ? String(window.pmRule('coSend.' + (window.coTypeOf ? window.coTypeOf(cdCo()) : 'cons'), '')) : ''; }catch(e){} return v === 'all'; };
  /* نتیجهٔ پروژه: آخرین ترانسمیتال (و اصلاحیه‌های بعدی‌اش) */
  function cdRes(r){ const L = cdMeta(r).L; let ev = null; for(let i = L.length - 1; i >= 0; i--){ if(L[i] && L[i].a === 'sent' && L[i].tr){ ev = L[i]; break; } } if(!ev) return null;
    let o = ib.list.find(x => x.id === ev.tr), g = 0; while(o && o.next && g++ < 20){ const nx = ib.list.find(x => x.id === o.next); if(!nx) break; o = nx; }
    if(!o) return {k: 'q', t: 'در بررسی پروژه', no: ev.no || ''};
    const d = (o.docs || []).find(x => String(x.did || '') === String(r.id)) || (o.docs || []).find(x => String(x.code || '') === String(r.number || ''));
    if(o.st === 'q') return {k: 'q', t: 'در بررسی پروژه', no: o.no || ev.no || '', o};
    if(o.st === 'no') return {k: 'D', t: 'رد شد', cm: (d && d.cm) || '', no: o.no || '', o};
    const R = d && d.rv ? trRvOf(d.rv) : null; return {k: (d && d.rv) || 'A', t: R ? R[1] : 'تأیید و ثبت شد', cm: (d && d.cm) || '', no: o.no || '', o}; }
  function cdView(r){ const s0 = cdSt(r);
    if(s0 === 'sent'){ const x = cdRes(r) || {k: 'q', t: 'در بررسی پروژه'}, bad = x.k === 'C' || x.k === 'D', nx = bad && cdNextOf(r);
      return {s: s0, k: x.k, x, t: x.k === 'q' ? 'در بررسی پروژه' : 'پروژه: ' + x.t + (nx ? ' · ویرایش بعدی در جریان' : ''), c: x.k === 'q' ? 'run' : (x.k === 'A' || x.k === 'B') ? 'ok' : nx ? 'mut' : 'bad'}; }
    const M = {draft: ['پیش‌نویس', 'mut'], rev: ['منتظر بازبینی' + (r.owner ? ' · ' + r.owner : ''), 'run'], back: ['برگشت داخلی · اصلاح شود', 'bad'], ok: ['تأیید داخلی · آمادهٔ ارسال', 'ok']};
    return {s: s0, t: M[s0][0], c: M[s0][1]}; }
  /* «منتظر من»: بازبینی‌هایی که به من سپرده شده، پیش‌نویس و برگشتی‌های خودم، آمادهٔ ارسال (برای سرپرست) و برگشتی‌های پروژه */
  function cdForMe(r){ const v = cdView(r), mine = cdIsMe(r.engineer);
    if(v.s === 'rev') return cdIsMe(r.owner) || (!r.owner && cdLead());
    if(v.s === 'draft' || v.s === 'back') return mine;
    if(v.s === 'ok') return cdCanSend();
    if(v.s === 'sent') return (v.k === 'C' || v.k === 'D') && (mine || cdLead()) && !cdNextOf(r);
    return false; }
  /* سندی که ویرایش بعدی‌اش (برای ارسال دوباره) ساخته شده */
  const cdNextOf = r => CD.rows.find(x => cdMeta(x).L.some(e => e && e.a === 'new' && String(e.prev || '') === String(r.id)));
  window.cdMineCount = () => { try{ return cdCo() ? CD.rows.filter(cdForMe).length : 0; }catch(e){ return 0; } };
  const CD_F = [['me', 'منتظر من'], ['run', 'در جریان'], ['ok', 'آمادهٔ ارسال'], ['sent', 'ارسال‌شده'], ['all', 'همه']];
  const cdFilt = (r, f) => { const v = cdView(r); return f === 'me' ? cdForMe(r) : f === 'run' ? (v.s === 'draft' || v.s === 'rev' || v.s === 'back') : f === 'ok' ? v.s === 'ok' : f === 'sent' ? v.s === 'sent' : true; };
  const CD_I = d => svgIc(d, '1.9');
  const CD_IC = {plus: CD_I('<path d="M12 5v14M5 12h14"/>'), send: CD_I('<path d="M21 3 10 14"/><path d="M21 3l-7 18-4-7-7-4z"/>'), back: CD_I('<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 010 10h-3"/>'), ok: CD_I('<path d="M20 6 9 17l-5-5"/>'),
    rev: CD_I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'), edit: CD_I('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/>'), del: CD_I('<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>'), redo: CD_I('<path d="M3 12a9 9 0 0115-6.7L21 8"/><path d="M21 3v5h-5"/>'), doc: CD_I('<path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z"/><path d="M14 3v6h6"/>')};
  function cdRowHtml(r){ const v = cdView(r), id = String(r.id), canS = v.s === 'ok' && cdCanSend();
    return '<div class="cdz-r' + (CD.open === id ? ' on' : '') + (cdForMe(r) ? ' me' : '') + '" data-cdopen="' + esc(id) + '" role="button" tabindex="0">'
      + (canS ? '<label class="cdz-ck" data-cdck="' + esc(id) + '" title="انتخاب برای ارسال"><input type="checkbox"' + (CD.sel.has(id) ? ' checked' : '') + ' tabindex="-1"><i></i></label>' : '<span class="cdz-ck0"></span>')
      + '<span class="cdz-code" dir="ltr">' + esc(r.number || '—') + '</span>'
      + '<span class="cdz-ti"><b>' + esc(r.title || 'بدون عنوان') + '</b><small>' + esc([r.discipline, r.doc_type, 'ویرایش ' + toFa(r.revision || '0')].filter(Boolean).join(' · ')) + '</small></span>'
      + '<span class="cdz-who">' + avatarHtml(r.engineer || '', 'xs', true) + '<small>' + esc(r.engineer || '') + '</small></span>'
      + '<span class="cdz-st ' + v.c + '">' + esc(v.t) + '</span></div>'; }
  const CD_EV = {new: 'ساخته شد', edit: 'ویرایش شد', rev: 'برای بازبینی فرستاده شد', back: 'برگشت داخلی', ok: 'تأیید داخلی', sent: 'به پروژه فرستاده شد'};
  function cdReadHtml(r){ const v = cdView(r), m = cdMeta(r), id = String(r.id), mine = cdIsMe(r.engineer), lead = cdLead();
    const fl = val => { let L = []; try{ L = attachList(val || ''); }catch(e){} return L.map(a => attachItemHtml(a, false)).join(''); };
    const A = [];
    if((v.s === 'draft' || v.s === 'back') && (mine || lead)){ A.push('<button type="button" class="cdz-a" data-cdact="edit">' + CD_IC.edit + 'ویرایش</button>'); A.push('<button type="button" class="cdz-a pri" data-cdact="review">' + CD_IC.rev + 'فرستادن برای بازبینی</button>'); }
    if(v.s === 'rev' && (cdIsMe(r.owner) || lead)){ A.push('<button type="button" class="cdz-a ok" data-cdact="approve">' + CD_IC.ok + 'تأیید داخلی</button>'); A.push('<button type="button" class="cdz-a bad" data-cdact="back">' + CD_IC.back + 'برگشت با نظر</button>'); }
    if(v.s === 'rev' && mine && !cdIsMe(r.owner)) A.push('<button type="button" class="cdz-a" data-cdact="pull">' + CD_IC.back + 'پس گرفتن برای ویرایش</button>');
    if(v.s === 'ok' && cdCanSend()) A.push('<button type="button" class="cdz-a pri" data-cdact="send">' + CD_IC.send + 'ارسال به پروژه</button>');
    if(v.s === 'ok' && (mine || lead)) A.push('<button type="button" class="cdz-a" data-cdact="reopen">' + CD_IC.edit + 'باز کردن برای ویرایش</button>');
    if(v.s === 'sent' && (v.k === 'C' || v.k === 'D') && (mine || lead) && !cdNextOf(r)) A.push('<button type="button" class="cdz-a pri" data-cdact="redo">' + CD_IC.redo + 'ویرایش تازه برای ارسال دوباره</button>');
    if((v.s === 'draft' || v.s === 'back') && (mine || lead)) A.push('<button type="button" class="cdz-a del" data-cdact="del">' + CD_IC.del + 'حذف</button>');
    const nx = v.s === 'sent' ? cdNextOf(r) : null;
    const res = v.s === 'sent' && v.x ? '<div class="cdz-res ' + v.c + '"><b>' + esc(v.x.k === 'q' ? 'در بررسی پروژه' : 'نتیجهٔ بررسی پروژه: ' + v.x.t) + (v.x.no ? ' <small dir="ltr">' + esc(v.x.no) + '</small>' : '') + '</b>'
      + (v.x.cm ? '<p>' + esc(v.x.cm) + '</p>' : '') + (nx ? '<small>ویرایش بعدی ساخته شده: ' + esc(nx.number || '') + ' — ' + esc(cdView(nx).t) + '</small>' : '') + '</div>' : '';
    const lastBack = m.L.slice().reverse().find(e => e && e.a === 'back');
    const backNote = v.s === 'back' && lastBack && lastBack.note ? '<div class="cdz-res bad"><b>نظر بازبین (' + esc(lastBack.by || '') + ')</b><p>' + esc(lastBack.note) + '</p></div>' : '';
    const KV = [['کد', '<span dir="ltr">' + esc(r.number || '—') + '</span>'], ['ویرایش', esc(toFa(r.revision || '0'))], ['رشته', esc(r.discipline || '—')], ['نوع', esc(r.doc_type || '—')], ['تهیه‌کننده', esc(r.engineer || '—')], ['بازبین', esc(r.owner || '—')]];
    return '<div class="cdz-rd"><div class="cdz-rh"><span class="cdz-st ' + v.c + '">' + esc(v.t) + '</span><h4>' + esc(r.title || 'بدون عنوان') + '</h4><button type="button" class="cdz-x" data-cdclose="1" aria-label="بستن">✕</button></div>'
      + res + backNote
      + '<dl class="cdz-kv">' + KV.map(([k, x]) => '<div><dt>' + k + '</dt><dd>' + x + '</dd></div>').join('') + '</dl>'
      + '<div class="cdz-fl"><h5>فایل اصلی</h5>' + (fl(r.link) || '<p class="cdz-e">هنوز فایلی پیوست نشده</p>') + (m.src ? '<h5>فایل منبع</h5>' + fl(m.src) : '') + '</div>'
      + (r.note ? '<div class="cdz-nt"><h5>یادداشت</h5><p>' + esc(r.note) + '</p></div>' : '')
      + (A.length ? '<div class="cdz-acts" data-cdid="' + esc(id) + '">' + A.join('') + '</div>' : '')
      + '<div class="cdz-tl"><h5>تاریخچه</h5>' + m.L.slice().reverse().map(e => '<div class="cdz-ev"><i class="' + esc(e.a || '') + '"></i><span><b>' + esc(CD_EV[e.a] || e.a || '') + (e.to ? ' ← ' + esc(e.to) : '') + (e.no ? ' · <span dir="ltr">' + esc(e.no) + '</span>' : '') + '</b><small>' + esc(e.by || '') + ' · ' + esc(toFa(e.at || '')) + '</small>' + (e.note ? '<em>' + esc(e.note) + '</em>' : '') + '</span></div>').join('') + '</div></div>'; }
  function cdPageHtml(){ const R = CD.rows, q = CD.q.trim();
    if(CD.col === false) return '<div class="cdz-off"><b>اسناد داخلی هنوز روی سرور فعال نشده</b><p>مدیر سامانه باید یک بار فایل <code dir="ltr">co_docs.sql</code> را در Supabase اجرا کند. تا آن موقع می‌توانید مستقیم از «ارسال نقشه» در فضای پروژه ترانسمیتال بفرستید.</p></div>';
    const n = k => R.filter(r => cdFilt(r, k)).length;
    const steps = [['run', 'پیش‌نویس و بازبینی', R.filter(r => ['draft', 'rev', 'back'].indexOf(cdSt(r)) !== -1).length], ['ok', 'تأیید داخلی', n('ok')], ['sent', 'در بررسی پروژه', R.filter(r => cdView(r).k === 'q' && cdSt(r) === 'sent').length], ['sent', 'نتیجه گرفته', R.filter(r => cdSt(r) === 'sent' && cdView(r).k !== 'q').length]];
    let L = R.filter(r => cdFilt(r, CD.f)); if(q){ const k = toEn(q).toLowerCase(); L = L.filter(r => toEn([r.title, r.number, r.discipline, r.engineer, r.doc_type].join(' ')).toLowerCase().indexOf(k) !== -1); }
    const cur = CD.open ? R.find(r => String(r.id) === CD.open) : null;
    const sel = Array.from(CD.sel).filter(id => R.some(r => String(r.id) === id && cdSt(r) === 'ok'));
    return '<div class="cdz' + (cur ? ' reading' : '') + '">'
      + '<div class="cdz-flow">' + steps.map(([f, t, c], i) => '<button type="button" data-cdf="' + f + '"><b>' + toFa(c) + '</b><span>' + t + '</span></button>' + (i < steps.length - 1 ? '<i>←</i>' : '')).join('') + '</div>'
      + '<div class="cdz-bar"><button type="button" class="cdz-new" data-cdnew="1">' + CD_IC.plus + 'سند داخلی تازه</button>'
      + '<div class="cdz-tabs">' + CD_F.map(([k, t]) => '<button type="button" class="' + (CD.f === k ? 'on' : '') + '" data-cdf="' + k + '">' + t + ' <u>' + toFa(n(k)) + '</u></button>').join('') + '</div>'
      + '<input type="search" class="cdz-q" data-cdq="1" value="' + esc(CD.q) + '" placeholder="جست‌وجوی عنوان، کد یا رشته" autocomplete="off"></div>'
      + '<div class="cdz-main"><div class="cdz-list">' + (L.length ? L.map(cdRowHtml).join('') : '<div class="cdz-empty">' + CD_IC.doc + '<b>' + (q ? 'موردی با این جست‌وجو نیست' : CD.f === 'me' ? 'کاری منتظر شما نیست' : 'سندی این‌جا نیست') + '</b><small>' + (R.length ? 'از زبانه‌های بالا بقیهٔ اسناد را ببینید.' : 'اولین سند داخلی تیم را با «سند داخلی تازه» ثبت کنید؛ پس از تأیید داخلی، با یک کلیک برای پروژه فرستاده می‌شود.') + '</small></div>') + '</div>'
      + (cur ? cdReadHtml(cur) : '') + '</div>'
      + (sel.length ? '<div class="cdz-sendbar"><b>' + toFa(sel.length) + ' سند تأییدشده انتخاب شد</b><button type="button" data-cdclr="1">لغو انتخاب</button><button type="button" class="pri" data-cdsendsel="1">' + CD_IC.send + 'ارسال به پروژه</button></div>' : '')
      + '</div>'; }
  function cdPaint(){ const b = document.querySelector('#cdM .cdz-host'); if(!b) return; const qf = document.activeElement && document.activeElement.matches && document.activeElement.matches('[data-cdq]');
    b.innerHTML = cdPageHtml(); if(qf){ const i = b.querySelector('[data-cdq]'); if(i){ i.focus(); try{ i.setSelectionRange(i.value.length, i.value.length); }catch(e){} } } }
  window.cdOpen = async function(f){ const co = cdCo(); if(!co) return; if(f) CD.f = f;
    const m = fxModal('cdM', 'اسناد داخلی «' + esc(co) + '»', 'فقط اعضای تیم شما این اسناد را می‌بینند؛ تیم پروژه و کارفرما نه. هر سند پس از تأیید داخلی، با «ارسال به پروژه» در قالب ترانسمیتال برای پروژه فرستاده می‌شود و نتیجهٔ بررسی همین‌جا برمی‌گردد.', '<div class="cdz-host"><div class="cdz-load">در حال خواندن اسناد داخلی…</div></div>', true);
    m.classList.add('cdz-page'); try{ window.ibFresh && window.ibFresh(); }catch(e){}
    await cdLoad(true); if(!CD.rows.some(r => cdFilt(r, CD.f)) && CD.f === 'me' && CD.rows.length) CD.f = 'all';
    if(CD.open && !CD.rows.some(r => String(r.id) === CD.open && cdFilt(r, CD.f))) CD.open = ''; cdPaint(); };
  async function cdRefresh(){ CD.at = 0; await cdLoad(true); cdPaint(); try{ cdHomeFill(true); }catch(e){} }
  /* فرم یک یا چند سند داخلی: همان ردیف‌های کددار ترانسمیتال (کدینگ مرکزی، فایل اصلی و منبع) */
  function cdCompose(docs, opt){ opt = opt || {}; const co = cdCo(), poi = IB_POI[0];
    const RV = cdMgrs(co).filter(n => !cdIsMe(n)), OT = cdMembers(co).filter(n => !cdIsMe(n) && !RV.some(x => nameKey(x) === nameKey(n)));
    const rvOpts = (RV.length ? '<optgroup label="سرپرست تیم">' + RV.map(n => '<option>' + esc(n) + '</option>').join('') + '</optgroup>' : '') + (OT.length ? '<optgroup label="اعضای تیم">' + OT.map(n => '<option>' + esc(n) + '</option>').join('') + '</optgroup>' : '');
    const D = docs && docs.length ? docs : [null];
    const html = '<div class="trx trx-int" data-cdbox="' + esc(opt.id || '') + '" data-cdprev="' + esc(opt.prev || '') + '"><input type="hidden" data-ibk="party" value="' + esc(co) + '"><input type="hidden" data-ibk="poi" value="' + esc(poi) + '">'
      + '<p>' + (opt.prev ? 'ویرایش تازهٔ سندی که پروژه برگردانده؛ فایل اصلاح‌شده را پیوست کنید. ' : '') + 'کد هر مدرک از کدینگ مرکزی پروژه ساخته می‌شود. این سند فقط در «سازمان من» دیده می‌شود تا وقتی که آن را برای پروژه بفرستید.</p>'
      + '<div class="trx-docs"><div class="trx-dh"><b>مدارک</b><small class="trx-cnt"></small>' + (opt.id || opt.prev ? '' : '<button type="button" class="ib-sv" data-tradd>+ مدرک دیگر</button>') + '</div>' + D.map((d, i) => trDocHtml(i, co, poi, d || {})).join('') + '</div>'
      + '<div class="ibx-card"><div class="ib-form"><label class="te-f"><u>بازبین داخلی</u><select data-cdrv>' + (rvOpts || '<option value="">(عضو دیگری در تیم نیست)</option>') + '</select></label>'
      + '<label class="te-f wide"><u>یادداشت (اختیاری)</u><textarea data-cdnote rows="2">' + esc(opt.note || '') + '</textarea></label></div></div>'
      + '<div class="trx-bar cdz-eb"><div class="trx-sum"><b class="trx-sn">۱ مدرک · ۰ فایل</b><small>' + (RV.length || OT.length ? 'پس از تأیید بازبین، سند «آمادهٔ ارسال» می‌شود' : 'تیم شما بازبین دیگری ندارد؛ می‌توانید مستقیم تأیید داخلی کنید') + '</small></div>'
      + '<button type="button" class="cdz-b2" data-cdsave="draft">ذخیرهٔ پیش‌نویس</button>'
      + (RV.length || OT.length ? '<button type="button" class="trx-go" data-cdsave="rev">' + CD_IC.rev + '<span>ذخیره و فرستادن برای بازبینی</span></button>' : '<button type="button" class="trx-go" data-cdsave="ok">' + CD_IC.ok + '<span>ذخیره و تأیید داخلی</span></button>') + '</div></div>';
    const m = fxModal('cdEd', opt.id ? 'ویرایش سند داخلی' : opt.prev ? 'ویرایش تازه برای ارسال دوباره' : 'سند داخلی تازه', 'فقط اعضای «' + esc(co) + '» این سند را می‌بینند تا وقتی که برای پروژه فرستاده شود.', html, true);
    m.classList.add('cdz-edm', 'tr-page'); setTimeout(() => { const b = m.querySelector('.trx'); if(b) trSeq(b); const t = m.querySelector('.a-dTitle'); if(t && !t.value) t.focus(); }, 220); }
  async function cdSaveBox(box, mode, btn){ const co = cdCo(), me = cdMe(); if(!co) return; trSeq(box);
    const o = trRead(box), F = box.querySelectorAll('form.trd'), id = box.dataset.cdbox || '', prev = box.dataset.cdprev || '';
    for(let i = 0; i < o.docs.length; i++){ const d = o.docs[i], f = F[i];
      if(!d.ti){ try{ needField(f.querySelector('.a-dTitle'), 'عنوان مدرک ' + toFa(i + 1) + ' را بنویسید'); }catch(er){} return; }
      if(!d.disc){ try{ needField(f.querySelector('select[data-dcp="DSC"]'), 'رشتهٔ مدرک ' + toFa(i + 1) + ' را انتخاب کنید'); }catch(er){} return; }
      if(!d.dtype){ try{ needField(f.querySelector('select[data-dcp="TYP"]'), 'نوع سند مدرک ' + toFa(i + 1) + ' را انتخاب کنید'); }catch(er){} return; }
      if(mode !== 'draft' && !d.files && !d.src){ showDialog('warn', 'فایل مدرک ' + toFa(i + 1), 'برای بازبینی، فایل اصلی (PDF) یا فایل منبع «' + d.ti + '» را پیوست کنید. بدون فایل فقط «ذخیرهٔ پیش‌نویس» ممکن است.'); return; } }
    if(box.querySelector('.up-it.busy')){ showDialog('warn', 'آپلود تمام نشده', 'تا پایان آپلود فایل‌ها صبر کنید.'); return; }
    const cs = o.docs.map(d => d.code).filter(Boolean), dup = cs.find((c, i) => cs.indexOf(c) !== i); if(dup){ showDialog('warn', 'کد تکراری', 'دو مدرک کد یکسان ' + dup + ' دارند؛ شمارهٔ یکی را عوض کنید.'); return; }
    const hit = o.docs.find(d => d.code && CD.rows.some(r => String(r.id) !== id && String(r.number || '') === d.code && cdSt(r) !== 'sent'));
    if(hit && !(await askConfirm('کد تکراری در اسناد داخلی', 'سند داخلی دیگری با کد ' + hit.code + ' هست. اگر نسخهٔ دیگری از همان مدرک است، شمارهٔ ویرایش را عوض کنید. با همین کد ذخیره شود؟', 'ذخیره شود'))) return;
    const rv = mode === 'rev' ? String((box.querySelector('[data-cdrv]') || {}).value || '').trim() : '', note = String((box.querySelector('[data-cdnote]') || {}).value || '').trim(), now = cdNow();
    if(mode === 'rev' && !rv){ showDialog('warn', 'بازبین', 'بازبین داخلی را انتخاب کنید.'); return; }
    const st = mode === 'rev' ? CD_S.rev : mode === 'ok' ? CD_S.ok : CD_S.draft;
    const ev = mode === 'rev' ? [{a: 'rev', by: me, at: now, to: rv, note}] : mode === 'ok' ? [{a: 'ok', by: me, at: now, note}] : [];
    const base = d => Object.assign({title: d.ti, number: d.code || null, discipline: d.disc, revision: d.rev || '0', party: co, link: d.files || '', status: st, owner: rv || null, note: note || null},
      CD.ext ? {doc_type: d.dtype || null, floor: d.floor || null, zone: d.zone || null} : {});
    btn.disabled = true; const t0 = btn.innerHTML; const sp = btn.querySelector('span'); if(sp) sp.textContent = 'در حال ذخیره…'; else btn.textContent = 'در حال ذخیره…';
    try{ if(id){ const r0 = CD.rows.find(x => String(x.id) === id) || {}, m0 = cdMeta(r0), d = o.docs[0]; m0.src = d.src || ''; m0.L = m0.L.concat([{a: 'edit', by: me, at: now}]).concat(ev);
        await supaFetchRaw('designs?id=eq.' + encodeURIComponent(id), {method: 'PATCH', body: Object.assign(base(d), {co_log: cdMetaStr(m0)})}); }
      else { const rows = o.docs.map(d => Object.assign(base(d), {date_fa: todayShamsi(), project: ((document.getElementById('projectName') || {}).value || '').trim(), engineer: me, co_space: co,
          co_log: cdMetaStr({src: d.src || '', L: [{a: 'new', by: me, at: now, prev: prev || undefined}].concat(ev)})}));
        await supaFetchRaw('designs', {method: 'POST', body: rows, prefer: 'return=representation'}); }
      if(rv && !cdIsMe(rv)){ try{ await nudgeTo(rv, 'پیام', 'بازبینی داخلی «' + co + '»', toFa(o.docs.length) + ' سند از ' + me + ' منتظر بازبینی شماست: ' + o.docs.map(d => d.ti).join('، ').slice(0, 140), '', {from: me}); }catch(er){} }
      const mm = box.closest('.modal-bg, .fx-bg'); if(mm) mm.remove(); CD.f = mode === 'ok' ? 'ok' : mode === 'rev' ? 'run' : 'run';
      shrToast(mode === 'rev' ? 'برای بازبینی ' + rv + ' فرستاده شد' : mode === 'ok' ? 'تأیید داخلی شد؛ آمادهٔ ارسال به پروژه' : 'پیش‌نویس ذخیره شد');
      if(document.getElementById('cdM')) await cdRefresh(); else window.cdOpen(CD.f); }
    catch(er){ btn.disabled = false; btn.innerHTML = t0; showDialog('err', 'ذخیره نشد', friendlyErr(er) + (/co_space|co_log|column/.test(String(er && er.message)) ? ' — مدیر سامانه باید co_docs.sql را اجرا کند.' : '')); } }
  /* پنجرهٔ کوچک نظر/بازبین */
  function cdAsk(title, sub, opt){ opt = opt || {}; return new Promise(res => { const m = fxModal('cdAskM', title, '', '<div class="cdz-ask"><p>' + esc(sub || '') + '</p>' + (opt.sel ? '<label><u>' + esc(opt.selL || 'بازبین') + '</u><select data-cdas>' + opt.sel.map(n => '<option>' + esc(n) + '</option>').join('') + '</select></label>' : '')
      + '<label><u>' + esc(opt.noteL || 'نظر') + (opt.need ? ' <i class="ib-req">*</i>' : ' (اختیاری)') + '</u><textarea data-cdan rows="4" placeholder="' + esc(opt.ph || '') + '"></textarea></label><div class="cdz-askb"><button type="button" data-cdano="1">انصراف</button><button type="button" class="pri" data-cdaok="1">' + esc(opt.ok || 'ثبت') + '</button></div></div>', false);
    m.classList.add('cdz-askm'); let done = false; const fin = v => { if(done) return; done = true; m.remove(); res(v); };
    m.addEventListener('click', e => { if(e.target === m || e.target.closest('[data-fxx]') || e.target.closest('[data-cdano]')) fin(null);
      if(e.target.closest('[data-cdaok]')){ const n = String(m.querySelector('[data-cdan]').value || '').trim(); if(opt.need && !n){ try{ needField(m.querySelector('[data-cdan]'), 'نظر را بنویسید تا تهیه‌کننده بداند چه چیزی اصلاح شود'); }catch(er){} return; } fin({note: n, sel: (m.querySelector('[data-cdas]') || {}).value || ''}); } });
    setTimeout(() => { const t = m.querySelector(opt.sel ? '[data-cdas]' : '[data-cdan]'); if(t) t.focus(); }, 60); }); }
  async function cdPatch(r, patch, ev){ const m = cdMeta(r); m.L = m.L.concat(ev ? [Object.assign({by: cdMe(), at: cdNow()}, ev)] : []);
    await supaFetchRaw('designs?id=eq.' + encodeURIComponent(r.id), {method: 'PATCH', body: Object.assign({}, patch, {co_log: cdMetaStr(m)})}); }
  const cdNudge = (to, title, msg) => { if(!to || cdIsMe(to)) return; try{ nudgeTo(to, 'پیام', title, msg, '', {from: cdMe()}); }catch(e){} };
  /* ارسال به پروژه: ترانسمیتال با مدارک، کدها و فایل‌های همین اسناد پیش‌پر می‌شود */
  function cdSend(rows){ if(!cdCanSend()){ showDialog('warn', 'ارسال به پروژه', 'ارسال رسمی به پروژه با سرپرست تیم است؛ از او بخواهید.'); return; }
    rows = rows.filter(r => cdSt(r) === 'ok'); if(!rows.length){ showDialog('warn', 'ارسال به پروژه', 'فقط اسنادی که «تأیید داخلی» شده‌اند فرستاده می‌شوند.'); return; }
    const noF = rows.find(r => !r.link && !cdMeta(r).src); if(noF){ showDialog('warn', 'فایل ندارد', '«' + (noF.title || '') + '» فایل پیوست ندارد؛ اول ویرایش و فایل را پیوست کنید.'); return; }
    const ds = Array.from(new Set(rows.map(r => r.discipline).filter(Boolean)));
    ib.trPrefill = {cd: 1, ti: rows.length === 1 ? (rows[0].title || '') : 'ارسال ' + toFa(rows.length) + ' مدرک' + (ds.length ? ' — ' + ds.join('، ') : ''),
      docs: rows.map(r => ({ti: r.title || '', code: r.number || '', rev: String(r.revision || '0'), files: r.link || '', src: cdMeta(r).src || '', did: String(r.id)}))};
    { const cm = document.getElementById('cdM'); if(cm) cm.remove(); }
    try{ window.trOpenPage(); }catch(er){ console.error(er); }
    setTimeout(() => { const ti = document.querySelector('#trM [data-ibk="ti"]'); if(ti && !ti.value) ti.value = ib.trPrefill ? ib.trPrefill.ti : ''; }, 300); }
  window.cdSent = async function(n){ const co = cdCo(); if(!co) return; await cdLoad(true); const me = cdMe(), now = cdNow();
    for(const d of (n.docs || [])){ if(!d.did) continue; const r = CD.rows.find(x => String(x.id) === String(d.did)); if(!r) continue;
      try{ await cdPatch(r, {status: CD_S.sent, number: d.code || r.number, revision: d.rev || r.revision}, {a: 'sent', tr: n.id, no: n.no || ''}); }catch(er){ console.error(er); } }
    CD.sel.clear(); CD.open = ''; CD.f = 'sent'; CD.at = 0; try{ cdHomeFill(true); }catch(e){} void me; void now;
    /* پس از ارسال، اسناد داخلی دوباره روی «ارسال‌شده» باز می‌شود تا وضعیت بررسی پروژه دیده شود */
    setTimeout(() => { try{ window.cdOpen('sent'); }catch(e){} }, 350); };
  async function cdAct(a, r){ const co = cdCo(), me = cdMe(), v = cdView(r);
    try{
      if(a === 'edit'){ const m = cdMeta(r); cdCompose([{ti: r.title, code: r.number, rev: r.revision, files: r.link, src: m.src}], {id: String(r.id), note: r.note || ''}); return; }
      if(a === 'review'){ const RV = cdMgrs(co).filter(n => !cdIsMe(n)).concat(cdMembers(co).filter(n => !cdIsMe(n) && !cdMgrs(co).some(x => nameKey(x) === nameKey(n))));
        if(!r.link && !cdMeta(r).src){ showDialog('warn', 'فایل ندارد', 'برای بازبینی اول فایل سند را پیوست کنید (ویرایش).'); return; }
        if(!RV.length){ if(!(await askConfirm('تأیید داخلی', 'تیم شما بازبین دیگری ندارد. همین حالا تأیید داخلی شود؟', 'تأیید داخلی'))) return; await cdPatch(r, {status: CD_S.ok, owner: null}, {a: 'ok'}); shrToast('تأیید داخلی شد'); return cdRefresh(); }
        const x = await cdAsk('فرستادن برای بازبینی', '«' + (r.title || '') + '» برای کدام بازبین فرستاده شود؟', {sel: RV, selL: 'بازبین داخلی', noteL: 'یادداشت برای بازبین', ok: 'فرستادن'}); if(!x) return;
        await cdPatch(r, {status: CD_S.rev, owner: x.sel}, {a: 'rev', to: x.sel, note: x.note}); cdNudge(x.sel, 'بازبینی داخلی «' + co + '»', '«' + (r.title || '') + '» از ' + me + ' منتظر بازبینی شماست.'); shrToast('برای بازبینی ' + x.sel + ' فرستاده شد'); return cdRefresh(); }
      if(a === 'approve'){ const x = await cdAsk('تأیید داخلی', '«' + (r.title || '') + '» تأیید شود؟ پس از تأیید، سرپرست تیم آن را برای پروژه می‌فرستد.', {noteL: 'نظر', ok: 'تأیید داخلی'}); if(!x) return;
        await cdPatch(r, {status: CD_S.ok}, {a: 'ok', note: x.note}); cdNudge(r.engineer, 'تأیید داخلی «' + co + '»', '«' + (r.title || '') + '» تأیید داخلی شد.'); shrToast('تأیید داخلی شد'); return cdRefresh(); }
      if(a === 'back'){ const x = await cdAsk('برگشت با نظر', '«' + (r.title || '') + '» برای اصلاح به ' + (r.engineer || 'تهیه‌کننده') + ' برگردد.', {need: 1, noteL: 'چه چیزی اصلاح شود؟', ph: 'مثلاً ابعاد محور ۳ با پلان سازه هماهنگ نیست', ok: 'برگشت'}); if(!x) return;
        await cdPatch(r, {status: CD_S.back}, {a: 'back', note: x.note}); cdNudge(r.engineer, 'برگشت داخلی «' + co + '»', '«' + (r.title || '') + '» برای اصلاح برگشت خورد.'); shrToast('برگشت داده شد'); return cdRefresh(); }
      if(a === 'pull'){ await cdPatch(r, {status: CD_S.draft, owner: null}, {a: 'edit', note: 'پس گرفته شد'}); return cdRefresh(); }
      if(a === 'reopen'){ if(!(await askConfirm('باز کردن برای ویرایش', 'تأیید داخلی برداشته می‌شود و سند دوباره پیش‌نویس می‌شود.', 'باز کن'))) return; await cdPatch(r, {status: CD_S.draft}, {a: 'edit', note: 'تأیید داخلی برداشته شد'}); return cdRefresh(); }
      if(a === 'send') return cdSend([r]);
      if(a === 'redo'){ const rev = String((parseInt(toEn(String(r.revision || '0')), 10) || 0) + 1); let code = r.number || ''; try{ const P = window.dcParseCode(code); if(P) code = window.dcBuild('design', Object.assign({}, P, {REV: rev})); }catch(e){}
        cdCompose([{ti: r.title, code, rev}], {prev: String(r.id), note: v.x && v.x.cm ? 'پاسخ به نظر پروژه: ' : ''}); return; }
      if(a === 'del'){ if(!(await askConfirm('حذف سند داخلی', '«' + (r.title || '') + '» حذف شود؟ برنمی‌گردد.', 'حذف'))) return; await supaFetchRaw('designs?id=eq.' + encodeURIComponent(r.id), {method: 'DELETE'}); CD.open = ''; shrToast('حذف شد'); return cdRefresh(); }
    }catch(er){ showDialog('err', 'انجام نشد', friendlyErr(er)); } }
  document.addEventListener('click', e => { const t = e.target; if(!t.closest) return;
    const sv = t.closest('[data-cdsave]'); if(sv){ const box = sv.closest('.trx-int'); if(box && !sv.disabled) cdSaveBox(box, sv.dataset.cdsave, sv); return; }
    if(t.closest('[data-cdnew]')){ e.preventDefault(); cdCompose(null, {}); return; }
    if(t.closest('[data-cdopenpg]')){ e.preventDefault(); window.cdOpen(t.closest('[data-cdopenpg]').dataset.cdopenpg || ''); return; }
    const host = t.closest('#cdM'); if(!host) return;
    const ck = t.closest('[data-cdck]'); if(ck){ e.preventDefault(); e.stopPropagation(); const id = ck.dataset.cdck; CD.sel.has(id) ? CD.sel.delete(id) : CD.sel.add(id); cdPaint(); return; }
    const f = t.closest('[data-cdf]'); if(f){ CD.f = f.dataset.cdf; CD.open = ''; cdPaint(); return; }
    if(t.closest('[data-cdclose]')){ CD.open = ''; cdPaint(); return; }
    if(t.closest('[data-cdclr]')){ CD.sel.clear(); cdPaint(); return; }
    if(t.closest('[data-cdsendsel]')){ cdSend(CD.rows.filter(r => CD.sel.has(String(r.id)))); return; }
    const ac = t.closest('[data-cdact]'); if(ac){ const r = CD.rows.find(x => String(x.id) === ac.closest('[data-cdid]').dataset.cdid); if(r) cdAct(ac.dataset.cdact, r); return; }
    if(t.closest('a, .up-it, button')) return;
    const op = t.closest('[data-cdopen]'); if(op){ CD.open = CD.open === op.dataset.cdopen ? '' : op.dataset.cdopen; cdPaint(); } });
  document.addEventListener('keydown', e => { if(e.key !== 'Enter' && e.key !== ' ') return; const op = e.target.closest && e.target.closest('#cdM [data-cdopen]'); if(!op || e.target !== op) return; e.preventDefault(); CD.open = op.dataset.cdopen; cdPaint(); });
  document.addEventListener('input', e => { if(!(e.target && e.target.matches && e.target.matches('#cdM [data-cdq]'))) return; CD.q = e.target.value; clearTimeout(cdPaint.__t); cdPaint.__t = setTimeout(cdPaint, 160); });
  /* کارت «اسناد داخلی» روی خانهٔ «سازمان من» */
  window.cdHomeHtml = co => co ? '<section class="h3-sec cdz-hm h3-a" style="--i:3" data-cdhome="1"><div class="cdz-hh"><span class="cdz-hi">' + CD_IC.doc + '</span><span><b>اسناد داخلی تیم</b><small>پیش‌نویس ← بازبینی داخلی ← ارسال به پروژه</small></span>'
    + '<button type="button" class="cdz-new sm" data-cdnew="1">' + CD_IC.plus + 'سند داخلی تازه</button></div><div class="cdz-hk"><span class="cdz-load">…</span></div></section>' : '';
  function cdHomeFill(force){ const B = document.querySelectorAll('[data-cdhome]'); if(!B.length) return; const go = () => { B.forEach(b => { const k = b.querySelector('.cdz-hk'); if(!k) return;
      if(CD.col === false){ k.innerHTML = '<p class="cdz-off sm">برای فعال شدن، مدیر سامانه باید <code dir="ltr">co_docs.sql</code> را اجرا کند.</p>'; return; }
      const R = CD.rows, c = f => R.filter(r => cdFilt(r, f)).length, q = R.filter(r => cdSt(r) === 'sent' && cdView(r).k === 'q').length, bk = R.filter(r => cdSt(r) === 'sent' && (cdView(r).k === 'C' || cdView(r).k === 'D') && !cdNextOf(r)).length;
      const h = [['me', 'منتظر من', c('me'), 'hot'], ['run', 'در جریان', c('run'), ''], ['ok', 'آمادهٔ ارسال', c('ok'), 'ok'], ['sent', 'در بررسی پروژه', q, ''], ['sent', 'برگشتی پروژه', bk, bk ? 'bad' : '']]
        .map(([f, t, n, cl]) => '<button type="button" class="' + cl + '" data-cdopenpg="' + f + '"><b>' + toFa(n) + '</b><u>' + t + '</u></button>').join('');
      if(k.__h !== h){ k.innerHTML = h; k.__h = h; } b.dataset.cdok = '1'; }); };
    if(force || !CD.at) cdLoad(!!force).then(go); else go(); }
  uiSync(() => { try{ if([...document.getElementsByClassName('cdz-hm')].some(b => b.hasAttribute('data-cdhome') && !b.hasAttribute('data-cdok'))) cdHomeFill(); }catch(e){} }, 2000);
  /* از فضای پروژه: «اسناد داخلی» به «سازمان من» می‌برد و همان‌جا باز می‌شود */
  setTimeout(() => { try{ if(sessionStorage.getItem('siteLogM.cdOpen') === '1' && window.coSpaceCur && window.coSpaceCur()){ sessionStorage.removeItem('siteLogM.cdOpen'); window.cdOpen('me'); } }catch(e){} }, 2600);
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-cdgo]'); if(!b) return; e.preventDefault(); if(window.coSpaceCur && window.coSpaceCur()) return window.cdOpen('me');
    try{ sessionStorage.setItem('siteLogM.cdOpen', '1'); }catch(er){} window.coSpaceSet(true); });
  setTimeout(() => { if(cdCo()) cdLoad(); }, 5000); setInterval(() => { if(cdCo() && !document.hidden) cdLoad(true).then(() => { try{ cdHomeFill(); }catch(e){} }); }, 180000);
  /* اصلاحیه در جا: فایل‌های اصلاحی همان‌جا بارگذاری و با ویرایش بعدی برای بررسی دوباره فرستاده می‌شوند؛ چرخه تا تأیید ادامه دارد */
  const trNextCode = (code, rev) => { try{ const P = window.dcParseCode(code); return P ? window.dcBuild('design', Object.assign({}, P, {REV: rev})) : code; }catch(e){ return code; } };
  document.addEventListener('click', async e => { const b = e.target.closest && e.target.closest('[data-trfix]'); if(!b) return; const o = ib.list.find(x => x.id === b.dataset.trfix); if(!o) return;
    const box = b.closest('[data-ibbox]') || document; if(box.querySelector('.up-it.busy')){ showDialog('warn', 'آپلود تمام نشده', 'تا پایان آپلود فایل‌ها صبر کنید.'); return; }
    const L = []; o.docs.forEach((d, i) => { const w = box.querySelector('.trr-fix[data-trfi="' + i + '"] .a-link'), f = w ? String(w.value || '').trim() : ''; if(!f) return;
      const rev = String((parseInt(toEn(String(d.rev || '0')), 10) || 0) + 1), code = trNextCode(d.code, rev); L.push(Object.assign({}, d, {rev, code, full: code, files: f, src: '', rv: '', cm: ''})); });
    if(!L.length){ showDialog('warn', 'فایل اصلاحی', 'برای دست‌کم یک مدرک' + (o.st === 'no' ? '' : ' «نیاز به اصلاح» یا «رد»') + ' فایل اصلاحی بارگذاری کنید.'); return; }
    const me = activeUserName(), now = todayShamsi() + ' ' + new Date().toTimeString().slice(0, 5), no = trNo();
    const n = {id: 'ib' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), t: 'design', st: 'q', by: me, at: now, ti: 'اصلاحیهٔ ' + (o.no || '') + (o.ti ? ' — ' + o.ti : ''), party: o.party, poi: o.poi, d: todayShamsi(), due: o.due || '', no, prev: o.id, docs: L,
      files: L.map(d => d.files).join('\n'), log: [{by: me, at: now, note: 'ترانسمیتال ' + no + ' ارسال شد — اصلاحیهٔ ' + (o.no || '')}]}; if(o.to) n.to = o.to; else if(o.rv) n.to = o.rv;
    b.disabled = true; const t0 = b.textContent; b.textContent = 'در حال ارسال…';
    try{ await ibSave(n); await ibSave(Object.assign({}, o, {next: n.id, log: (o.log || []).concat([{by: me, at: now, note: 'اصلاحیه ارسال شد: ' + no}]).slice(-80)}));
      if(n.to && nameKey(n.to) !== nameKey(me)) ibNotify(n.to, 'اصلاحیهٔ ' + (o.no || ''), toFa(L.length) + ' مدرک اصلاح‌شده برای بررسی دوباره رسید.', n.id); else ibReviewers().forEach(r => ibNotify(r, 'اصلاحیهٔ ' + (o.no || ''), toFa(L.length) + ' مدرک اصلاح‌شده برای بررسی دوباره رسید.')); ntCc('notif.tr', 'رونوشت اصلاحیهٔ ' + (o.no || ''), toFa(L.length) + ' مدرک اصلاح‌شده از ' + (o.party || '') + ' ارسال شد.', n.to ? [n.to] : ibReviewers());
      ib.tab = 'mine'; ib.open = n.id; ibRender(); try{ shrToast('اصلاحیه برای بررسی دوباره فرستاده شد'); }catch(er){} }
    catch(err){ showDialog('err', 'ارسال نشد', friendlyErr(err)); b.disabled = false; b.textContent = t0; } });
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-trresub]'); if(!b) return; const o = ib.list.find(x => x.id === b.dataset.trresub); if(!o) return;
    const L = (o.st === 'no' ? o.docs : o.docs.filter(d => d.rv === 'C' || d.rv === 'D')).map(d => Object.assign({}, d, {rev: String((parseInt(toEn(String(d.rev || '0')), 10) || 0) + 1), files: '', src: '', rv: '', cm: ''}));
    ib.trPrefill = {prev: o.id, prevNo: o.no || '', ti: 'اصلاحیهٔ ' + (o.no || '') + (o.ti ? ' — ' + o.ti : ''), docs: L}; ib.kind = 'design'; ib.tab = 'new'; ib.open = ''; ibRender(); });
  document.addEventListener('input', e => { const t = e.target; if(!t.closest) return; const box = t.closest('.trx'); if(!box) return; if(e.isTrusted && t.matches('[data-dcp="SH"], [data-dcp="L"]')) delete t.dataset.auto;
    if(t.matches('[data-ibk="party"]')) box.querySelectorAll('form.trd .a-dParty').forEach(h => { h.value = t.value; h.dispatchEvent(new Event('input', {bubbles: true})); });
    trSeqLater(box); });
  document.addEventListener('change', e => { const t = e.target; if(t.closest && t.closest('.trx')) trSeqLater(t.closest('.trx')); });
  document.addEventListener('click', e => { const t = e.target; if(!t.closest) return; const box = t.closest('.trx'); if(!box) return;
    const pb = t.closest('[data-trpoi]'); if(pb){ const v = pb.dataset.trpoi; box.querySelectorAll('[data-trpoi]').forEach(b => { const on = b === pb; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); box.querySelector('[data-ibk="poi"]').value = v;
      box.querySelectorAll('form.trd .a-dStatus').forEach(h => { h.value = TR_POI[v] || ''; h.dispatchEvent(new Event('input', {bubbles: true})); }); const hs = box.querySelector('.trx-st'); if(hs) hs.textContent = TR_POI[v] || ''; trSeqLater(box); return; }
    if(t.closest('[data-tradd]')){ const F = box.querySelectorAll('form.trd'), last = F[F.length - 1], wrap = box.querySelector('.trx-docs');
      wrap.insertAdjacentHTML('beforeend', trDocHtml(F.length, (box.querySelector('[data-ibk="party"]') || {}).value || '', (box.querySelector('[data-ibk="poi"]') || {}).value || ''));
      const nw = wrap.lastElementChild; if(last){ last.querySelectorAll('.dc-f select[data-dcman="1"], .dc-f select[data-dcp="SH"]').forEach(s0 => { const s1 = nw.querySelector('select[data-dcp="' + s0.dataset.dcp + '"]'); if(s1 && s0.value){ if(!Array.from(s1.options).some(o => o.value === s0.value)) s1.insertAdjacentHTML('beforeend', '<option value="' + esc(s0.value) + '">' + esc(s0.value) + '</option>'); s1.value = s0.value; s1.dataset.cur = s0.value; s1.dataset.dcman = '1'; } }); const r0 = last.querySelector('.a-dRev'), r1 = nw.querySelector('.a-dRev'); if(r0 && r1) r1.value = r0.value; }
      setTimeout(() => { trSeq(box); const i = nw.querySelector('.a-dTitle'); if(i) i.focus(); }, 120); return; }
    const x = t.closest('[data-trdx]'); if(x){ const F = box.querySelectorAll('form.trd'); if(F.length < 2){ showDialog('warn', 'دست‌کم یک مدرک', 'ترانسمیتال بدون مدرک فرستاده نمی‌شود.'); return; }
      x.closest('form.trd').remove(); box.querySelectorAll('form.trd').forEach((f, i) => { f.dataset.trd = i; f.querySelector('.trd-n').textContent = toFa(i + 1); }); trSeqLater(box); } });
  /* ====== مکاتبات: نویسندهٔ نامه به سبک ایمیل‌های حرفه‌ای — نوع با یک سوییچ، به/از، موضوع، مشخصات فشرده، متن، پیوست؛
     کد سند زنده از کدینگ مرکزی (dcBuild همان نوع) ====== */
  const IB_META = ['no', 'd', 'due', 'cn', 'amt'];
  /* مسیر خودکار هر نوع: سمت‌های مسئول به ترتیب اولویت (قانون ibRoute.نوع = سمت‌ها با ویرگول؛ پیش‌فرض زیر) */
  const IB_ROUTE0 = {letter: ['مسئول دبیرخانه', 'مسئول کنترل اسناد (DCC)', 'مسئول دفتر فنی', 'دفتر فنی پروژه'], statement: [] /* صورت وضعیت بی‌گیرنده حدسی به سمت مالی نمی‌رود؛ صف بررسی دفتر فنی (مگر قانون ibRoute.statement تعیین شده باشد) */,
    contract: ['امور قراردادی', 'کارشناس قراردادها', 'امور مالی'], design: ['مدیر طراحی / هماهنگ‌کنندهٔ طراحی', 'هماهنگ‌کنندهٔ طراحی', 'مسئول کنترل اسناد (DCC)', 'مسئول طراحی', 'مسئول دفتر فنی', 'دفتر فنی پروژه']};
  function ibRoute(kind){ let L = null; try{ const v = window.pmRule && window.pmRule('ibRoute.' + kind, ''); if(v) L = String(v).split(/[،,]/).map(x => x.trim()).filter(Boolean); }catch(e){}
    L = L || IB_ROUTE0[kind] || []; const me = nameKey(activeUserName() || ''); const P = (peopleRows || []).filter(p => p && p.name && !p.pending && p.active !== false && nameKey(p.name) !== me);
    for(const pos of L){ const hit = P.filter(p => { try{ return String(roleOf(p.name) || '') === pos; }catch(e){ return false; } }); if(hit.length) return {to: hit[0].name, pos, all: hit.map(p => p.name)}; } return null; }
  window.ibRoute = ibRoute;
  /* از طرف: تیم/شرکت بیرونی، پیمانکار، سازمان، وگرنه «تیم مدیریت پروژه» */
  /* کاربر بیرونی (پیمانکار، مشاور، کارفرما، تیم طراح شرکتی)؛ سندش را مستقیم ثبت نمی‌کند، از مکاتبات می‌فرستد */
  window.ibIsExt = () => { const me = activeUserName(); try{ if(window.coScopeMe && coScopeMe()) return true; }catch(e){} try{ if(window.extPartyOf && window.extPartyOf(me)) return true; }catch(e){} try{ if(window.ctrOfRep && window.ctrOfRep(me)) return true; }catch(e){} try{ const c = ctrContactOf(me); if(c && c.co) return true; }catch(e){} return false; };
  window.ibNewOf = k => { try{ if(k === 'design'){ window.trOpen(); return; } ib.kind = k; window.umOpenIb('new', ''); }catch(e){} };
  function ibMyParty(){ const me = activeUserName(); let v = ''; try{ v = (window.extPartyOf && window.extPartyOf(me)) || (window.ctrOfRep && window.ctrOfRep(me)) || ''; if(!v){ const c = ctrContactOf(me); v = (c && c.co) || ''; }
      if(!v && window.orgAll){ const o = window.orgAll().find(o => o.m.some(x => nameKey(x.u) === nameKey(me))); if(o) v = o.n; } }catch(e){}
    if(!v){ let pn = ''; try{ pn = (window.pjCur && window.pjCur().name) || ''; }catch(e){} v = 'تیم مدیریت پروژه' + (pn ? ' — ' + pn : ''); } return v; }
  const ibRouteRow = kind => { const R = ibRoute(kind); return '<label class="ibm-row"><u>به</u><input type="text" data-ibk="to" data-list="engineerList" value="' + esc(R ? R.to : '') + '" placeholder="گیرنده (خالی = صف بررسی دفتر فنی)" autocomplete="off">'
    + (R ? '<small class="ibm-rt0" title="مسیر خودکار از سمت‌ها">' + esc(R.pos) + '</small>' : '') + '</label>'; };
  const ibCodeOf = (t, o) => { try{ if(!window.dcBuild || !o.no) return ''; return window.dcBuild(t, {NO: String(o.no || ''), CNO: String(o.cn || ''), REV: '0', __noW: 2}); }catch(e){ return ''; } };
  function ibNewHtml(){
    if(IB_KC.indexOf(ib.kind) === -1) ib.kind = IB_KC[0];
    if(ib.kind === 'design') return '<div class="ib-new ibx-pane ibm"><div class="ibm-top"><button type="button" class="ibx-back" data-ibback="1" aria-label="بازگشت">›</button><b class="ibm-h">ارسال مدارک و نقشه‌ها</b>'
      + '<div class="ibm-seg" role="tablist">' + IB_KC.map(k => '<button type="button" role="tab" aria-selected="' + (ib.kind === k) + '" class="k-' + k + (ib.kind === k ? ' on' : '') + '" data-ibkind="' + k + '">' + IB_TI[k] + '<span>' + IB_T[k] + '</span></button>').join('') + '</div></div>' + trHtml() + '</div>';
    
    const party = ibMyParty();
    const o = {t: ib.kind, party, d: todayShamsi()}, K = {letter: 'نامهٔ تازه', statement: 'صورت وضعیت تازه', contract: 'قرارداد تازه'};
    return '<div class="ib-new ibx-pane ibm"><div class="ibm-top"><button type="button" class="ibx-back" data-ibback="1" aria-label="بازگشت">›</button><b class="ibm-h">' + esc(K[ib.kind] || 'مکاتبهٔ تازه') + '</b>'
      +   '<div class="ibm-seg" role="tablist">' + IB_KC.map(k => '<button type="button" role="tab" aria-selected="' + (ib.kind === k) + '" class="k-' + k + (ib.kind === k ? ' on' : '') + '" data-ibkind="' + k + '">' + IB_TI[k] + '<span>' + IB_T[k] + '</span></button>').join('') + '</div></div>'
      + '<div class="ibm-sheet">'
      +   ibRouteRow(ib.kind)
      +   '<label class="ibm-row"><u>از طرف</u><input type="text" data-ibk="party" value="' + esc(party) + '" data-list="contractPartyList" placeholder="شرکت یا تیم فرستنده" autocomplete="off"></label>'
      +   '<input type="text" class="ibm-subj" data-ibk="ti" placeholder="' + (ib.kind === 'statement' ? 'عنوان صورت وضعیت — مثلاً صورت وضعیت موقت شمارهٔ ۴' : ib.kind === 'contract' ? 'عنوان قرارداد' : 'موضوع نامه') + '" autocomplete="off">'
      +   '<div class="ib-form ibm-meta">' + ibFieldsHtml(o, true, IB_META) + '<div class="ibm-code" hidden><u>کد سند</u><code dir="ltr"></code></div></div>'
      +   '<textarea class="ibm-body" data-ibk="desc" rows="7" placeholder="' + (ib.kind === 'letter' ? 'متن نامه…' : 'توضیحات…') + '"></textarea>'
      +   '<div class="ibm-att">' + attachFieldHtml('', 'inbox') + '</div>'
      +   '<details class="ibm-refs"' + ((ib.preRefs || []).length ? ' open' : '') + '><summary>پیوند به اسناد و موارد سامانه</summary>' + umBoxHtml(ib.preRefs || []) + '</details>'
      + '</div>'
      + '<div class="ib-act ibx-bar ibm-bar"><button type="button" class="ib-go" data-ibsend="1">ارسال</button><small>نتیجهٔ بررسی به شما اعلان می‌شود.</small>'
      + '</div></div>';
  }
  document.addEventListener('input', e => { const t = e.target; if(!t.closest) return; const b = t.closest('.ibm'); if(!b || !t.matches('[data-ibk="no"], [data-ibk="cn"]')) return;
    const c = ibCodeOf(ib.kind, {no: (b.querySelector('[data-ibk="no"]') || {}).value, cn: (b.querySelector('[data-ibk="cn"]') || {}).value}), box = b.querySelector('.ibm-code'); if(box){ box.hidden = !c; box.querySelector('code').textContent = c; } });
  function ibSteps(o){
    const st = o.st || 'q', L = o.log || [], fin = L.slice().reverse().find(e => /تأیید|رد شد/.test(e.note || ''));
    const S = [['ارسال', 'done', ibAt(L[0] || o)], ['بررسی', st === 'q' ? 'cur' : 'done', st === 'q' ? 'در انتظار' : (o.rv || '')], [st === 'no' ? 'رد شد' : 'ثبت در سامانه', st === 'q' ? '' : (st === 'no' ? 'bad' : 'done'), fin ? toFa(fin.at || '') : '']];
    return '<ol class="ibx-steps">' + S.map(x => '<li class="' + x[1] + '"><i></i><b>' + x[0] + '</b>' + (x[2] ? '<small>' + esc(x[2]) + '</small>' : '') + '</li>').join('') + '</ol>';
  }
  function ibRowHtml(o){
    const st = ibStOf(o), on = ib.open === o.id, R = ibCanR();
    const unread = (R && o.st === 'q' && !ibReadSet().has(o.id)) || (ibMine(o) && o.st !== 'q' && !ibSeen().has(o.id + ':' + o.st));
    let nf = 0; try{ nf = attachList(o.files || '').length; }catch(e){}
    return '<button type="button" class="ibx-row' + (on ? ' on' : '') + (unread ? ' new' : '') + '" data-ibopen="' + esc(o.id) + '">'
      + '<span class="ibx-av">' + rvAva(o.by || '?') + '</span>'
      + '<span class="ibx-rm"><span class="ibx-r1"><b>' + esc(o.by || '—') + '</b><time>' + esc(ibDay(o)) + '</time></span>'
      + '<span class="ibx-r2">' + esc(o.ti || '(بدون عنوان)') + '</span>'
      + '<span class="ibx-r3"><i class="ibx-kd k-' + esc(o.t) + '">' + esc(IB_T[o.t] || o.t) + (o.docs ? ' · ' + toFa(o.docs.length) + ' مدرک' : '') + '</i>'
      + '<em class="ibx-r3t">' + esc([o.party && o.party !== o.by ? o.party : '', ib.tab === 'mine' && o.to ? 'به ' + o.to : '', nf ? toFa(nf) + ' پیوست' : ''].filter(Boolean).join(' · ')) + '</em>'
      + '<span class="ib-st t-' + st[1] + '">' + st[0] + '</span></span></span></button>';
  }
  function ibReadHtml(o){
    const rv = ibCanR() && o.st === 'q' && (!o.to || ibIn(o)), ed = rv || (ibMine(o) && o.st === 'q'), seenOk = ibIn(o) && !ibCanR() && o.st === 'q';
    const refsV = (o.refs || []).length ? '<div class="ibm-sec"><u>اسناد و موارد سامانه</u><div class="um-cards">' + o.refs.map(umCardHtml).join('') + '</div></div>' : '';
    const log = (o.log || []).slice().reverse().map(e => '<li><span class="ibx-la">' + rvAva(e.by || '?') + '</span><div><b>' + esc(e.by || '') + '</b> <small>' + esc(toFa(e.at || '')) + '</small>'
      + (e.note ? '<p>' + esc(e.note) + '</p>' : '')
      + (e.ch ? '<p class="ch">' + Object.keys(e.ch).map(k => { const f = IB_F.find(x => x[0] === k); const [a, b] = e.ch[k]; return esc((f ? f[1] : k === 'files' ? 'پیوست‌ها' : k)) + ': <s>' + esc(toFa(a || '—').slice(0, 60)) + '</s> ← <ins>' + esc(toFa(b || '—').slice(0, 60)) + '</ins>'; }).join('<br>') + '</p>' : '') + '</div></li>').join('');
    const code = o.t !== 'design' ? ibCodeOf(o.t, o) : '', st = ibStOf(o);
    /* فقط مشخصاتی که بالا (عنوان، شماره، فرستنده، تاریخ، گیرنده) نیامده‌اند؛ یک ردیف سبک */
    const kv = ibFieldsHtml(o, false, ['poi', 'due', 'cn', 'amt'].concat(o.t === 'design' && !o.docs ? ['disc', 'dtype', 'rev'] : []));
    return '<div class="ibx-pane ibm-read" data-ibbox="' + esc(o.id) + '">'
      + '<div class="ibm-rh"><button type="button" class="ibx-back" data-ibback="1" aria-label="بازگشت">›</button><span class="ibx-ki k-' + esc(o.t) + '">' + (IB_TI[o.t] || '') + '</span>'
      +   '<div class="ibm-rt"><b>' + esc(o.ti || '(بدون عنوان)') + '</b><small><i class="ib-k k-' + esc(o.t) + '">' + esc(IB_T[o.t] || '') + '</i>' + (code ? '<code dir="ltr">' + esc(code) + '</code>' : o.no ? '<span dir="ltr">' + esc(window.noFa(o.no)) + '</span>' : '') + '<span class="ib-st t-' + st[1] + '">' + st[0] + '</span></small></div></div>'
      + '<div class="ibx-from">' + rvAva(o.by || '?') + '<div><b>' + esc(o.by || '—') + '</b><small>' + esc([o.party && o.party !== o.by ? o.party : '', o.to ? 'به ' + o.to : 'به صف بررسی دفتر فنی', ibAt(o)].filter(Boolean).join(' · ')) + '</small></div>'
      +   (ibMoney(o.amt) ? '<span class="ibx-amt"><u>مبلغ</u><b>' + esc(toFa(ibMoney(o.amt).toLocaleString('en-US'))) + '</b><small>ریال</small></span>' : '') + '</div>'
      + ibSteps(o)
      + (o.st === 'no' && o.why ? '<p class="ib-why"><b>دلیل رد:</b> ' + esc(o.why) + '</p>' : '')
      + (o.st === 'ok' && o.made ? '<p class="ib-made">ثبت شد در «' + esc(IB_T[o.made.kind] || o.made.kind || '') + '» <button type="button" class="ib-lk" data-ibgo="' + esc(o.made.kind + '|' + o.made.id) + '">دیدن سند ‹</button></p>' : '')
      + (o.desc ? '<div class="ibm-letter">' + esc(o.desc).replace(/\n/g, '<br>') + '</div>' : '')
      + (kv ? '<div class="ib-view ibm-kv">' + kv + '</div>' : '')
      + (o.prev || o.next ? '<div class="trx-chain">' + (o.prev ? '<button type="button" data-ibopen="' + esc(o.prev) + '">‹ ارسال قبلی (پیش از اصلاح)</button>' : '') + (o.next ? '<button type="button" data-ibopen="' + esc(o.next) + '">اصلاحیهٔ بعدی ›</button>' : '') + '</div>' : '')
      + (o.docs && o.docs.length ? trRegHtml(o) : '')
      + (!o.docs && ibFilesHtml(o.files) ? '<div class="ibm-sec"><u>پیوست‌ها</u>' + ibFilesHtml(o.files) + '</div>' : '')
      + refsV
      + (ed ? '<details class="ibm-edit"><summary>' + (rv ? 'اصلاح مشخصات پیش از تأیید' : 'اصلاح ارسال') + '<small>هر تغییر با نام شما در تاریخچه ثبت می‌شود</small></summary>'
          + '<div class="ib-form">' + ibFieldsHtml(o, true) + '</div>' + (o.docs ? '' : '<div class="ib-up"><u>پیوست‌ها</u>' + attachFieldHtml(o.files || '', 'inbox') + '</div>') + '<div class="ib-up"><u>اسناد و موارد سامانه</u>' + umBoxHtml(o.refs || []) + '</div>'
          + '<div class="ib-act"><button type="button" class="ib-sv" data-ibsave="' + esc(o.id) + '">ذخیرهٔ اصلاحات</button></div></details>' : '')
      + ((rv || seenOk || o.by) ? '<div class="ib-act ibx-bar ibm-bar">'
        + (rv && o.t !== 'file' ? '<button type="button" class="ib-go" data-ibok="' + esc(o.id) + '">' + (o.t === 'design' && o.docs ? 'ثبت نتیجهٔ بررسی و ثبت در اسناد طراحی' : 'تأیید و ثبت در ' + esc(IB_T[o.t])) + '</button>' : '')
        + (rv && o.t === 'file' ? '<button type="button" class="ib-go" data-ibok="' + esc(o.id) + '">تأیید و بایگانی</button>' : '')
        + (seenOk ? '<button type="button" class="ib-go" data-ibseen="' + esc(o.id) + '">دیدم</button>' : '')
        + (rv ? '<button type="button" class="ib-no" data-ibno="' + esc(o.id) + '">رد با دلیل</button>' : '')
        + (o.by && !ibMine(o) ? '<button type="button" class="ib-sv" data-umreply="' + esc(o.id) + '">پاسخ</button>' : '')
        + (ibMine(o) && o.to ? '<button type="button" class="ib-sv" data-umreply="' + esc(o.id) + '">گفت‌وگو با ' + esc(o.to) + '</button>' : '')
        + (ibAdm() ? '<button type="button" class="ib-del" data-ibdel="' + esc(o.id) + '" title="فقط مدیر سامانه">حذف</button>' : '')
        + '</div>' : (ibAdm() ? '<div class="ib-act ibx-bar ibm-bar"><button type="button" class="ib-del" data-ibdel="' + esc(o.id) + '">حذف</button></div>' : ''))
      + (log ? '<details class="ibx-log ibm-log"><summary>تاریخچه <small>' + toFa((o.log || []).length) + ' رویداد</small></summary><ul>' + log + '</ul></details>' : '')
      + '</div>';
  }
  /* فهرست مدارک ترانسمیتال در نمای خواندن: کد، عنوان، رشته، ویرایش و فایل‌ها */
  /* بررسی هر مدرک در صف: نتیجه (A تأیید، B تأیید مشروط، C اصلاح و ارسال دوباره، D رد) و نظر بررسی (CRS) همان‌جا؛ با «ثبت نتیجهٔ بررسی» هر مدرک با همان وضعیت و نظر در اسناد طراحی ثبت می‌شود */
  const TR_RV = [['A', 'تأیید شده', 'Approved'], ['B', 'تأیید مشروط', 'Approved with comments'], ['C', 'نیاز به اصلاح', 'Revise & resubmit'], ['D', 'رد شده', 'Rejected']];
  const trRvOf = c => TR_RV.find(x => x[0] === c);
  function trRegHtml(o){
    const fl = v => { let L = []; try{ L = attachList(v || ''); }catch(e){} return L.map(a => attachItemHtml(a, false)).join(''); };
    const rv = ibCanR() && o.st === 'q' && (!o.to || ibIn(o)) || (ibIn(o) && o.st === 'q');
    const fixOk = ibMine(o) && !o.next && (o.st === 'no' || (o.st === 'ok' && o.docs.some(d => d.rv === 'C' || d.rv === 'D')));
    return '<div class="ibx-card trr"><div class="ibx-sh">فهرست مدارک <small>' + toFa(o.docs.length) + ' مدرک' + (rv ? ' · برای هر مدرک نتیجه و نظر بررسی را ثبت کنید' : '') + '</small></div>'
      + o.docs.map((d, i) => { const R = trRvOf(d.rv);
        return '<div class="trr-r' + (R ? ' rv-' + R[0] : '') + '"><span class="trd-n">' + toFa(i + 1) + '</span><div class="trr-m"><code dir="ltr">' + esc(d.full || d.code || '—') + '</code><b>' + esc(d.ti || '') + '</b>'
        + '<small>' + esc([d.disc, d.dtype, 'ویرایش ' + window.dcRevLbl(d.rev || '0', d.suit || '')].filter(Boolean).join(' · ')) + '</small>'
        + (rv ? '<div class="trr-rv"><div class="trr-rb" role="radiogroup">' + TR_RV.map(x => '<button type="button" class="c-' + x[0] + (d.rv === x[0] ? ' on' : '') + '" data-trrvb="' + i + ':' + x[0] + '" title="' + esc(x[2]) + '"><b>' + x[0] + '</b>' + esc(x[1]) + '</button>').join('') + '<input type="hidden" data-trrv="' + i + '" value="' + esc(d.rv || '') + '"></div>'
              + '<textarea data-trcm="' + i + '" rows="2" placeholder="نظر بررسی (CRS) برای این مدرک — هر بند در یک خط">' + esc(d.cm || '') + '</textarea></div>'
            : (R ? '<div class="trr-res c-' + R[0] + '"><b>' + R[0] + ' · ' + esc(R[1]) + ' <em class="en" dir="ltr">' + esc(R[2]) + '</em></b>' + (d.cm ? '<p>' + esc(d.cm).replace(/\n/g, '<br>') + '</p>' : '') + '</div>' : '')
              + (fixOk && (o.st === 'no' || d.rv === 'C' || d.rv === 'D') ? '<div class="trr-fix" data-trfi="' + i + '"><u>بارگذاری نسخهٔ اصلاحی — ویرایش <code dir="ltr">' + esc(window.dcRevLbl((parseInt(toEn(String(d.rev || '0')), 10) || 0) + 1, d.suit || '')) + '</code> <em class="en" dir="ltr">Revised issue</em></u>' + attachFieldHtml('', 'design') + '</div>' : ''))
        + '</div><div class="trr-f">' + (d.files ? '<div class="ib-files">' + fl(d.files) + '</div>' : '') + (d.src ? '<div class="ib-files trr-src"><u>فایل منبع</u>' + fl(d.src) + '</div>' : '') + '</div></div>'; }).join('')
      + (fixOk ? '<div class="trr-fixbar"><button type="button" class="ib-go" data-trfix="' + esc(o.id) + '">ارسال نسخه‌های اصلاحی برای بررسی دوباره</button><small>هر مدرک با ویرایش بعدی و همان کد می‌رود؛ این ارسال و نظرهایش در تاریخچه می‌ماند.</small></div>' : '') + '</div>';
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-trrvb]'); if(!b) return; const c = b.dataset.trrvb.split(':')[1], w = b.closest('.trr-rb');
    w.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); w.querySelector('[data-trrv]').value = c; const row = b.closest('.trr-r'); row.className = row.className.replace(/\s*rv-[A-D]/g, '') + ' rv-' + c; });
  function ibRender(){
    const body = document.getElementById('ibBody'); if(!body) return;
    const R = ibCanR(), mine = ib.list.filter(ibMine), q = ib.list.filter(o => o.st === 'q' && !o.to), arc = ib.list.filter(o => o.st !== 'q' && (!o.to || ibIn(o) || R)), inb = ib.list.filter(ibIn);
    if(!ib.tab) ib.tab = R && q.length ? 'q' : inb.length ? 'in' : (mine.length ? 'mine' : 'new');
    if(!R && (ib.tab === 'q' || ib.tab === 'arc')) ib.tab = inb.length ? 'in' : 'mine';
    const tb = document.getElementById('ibTabs'); if(tb){ tb.innerHTML = ''; tb.hidden = true; }
    if(ib.tab === 'mine'){ ibMarkSeen(); }
    if(ib.open) ibMarkRead(ib.open);
    try{ ibBadge(); }catch(e){}
    const unreadQ = q.filter(o => !ibReadSet().has(o.id)).length;
    const unreadIn = inb.filter(o => o.st === 'q' && !ibReadSet().has(o.id)).length;
    const F = [['in', 'دریافتی', inb.length, unreadIn]].concat(R ? [['q', 'صف بررسی', q.length, unreadQ]] : []).concat([['mine', 'ارسالی', mine.length, ibNews().length]]).concat(R ? [['arc', 'بایگانی', arc.length, 0]] : []);
    const base = ib.tab === 'q' ? q : ib.tab === 'arc' ? arc : ib.tab === 'mine' ? mine : ib.tab === 'in' ? inb : (R ? q : mine);
    const qq = toEn(String(ib.q || '')).trim().toLowerCase();
    const L = base.filter(o => (!ib.tf || o.t === ib.tf) && (!ib.sf || o.st === ib.sf) && (!qq || toEn([o.ti, o.party, o.by, o.no, o.desc, o.cn].join(' ')).toLowerCase().indexOf(qq) !== -1));
    const cur = ib.open ? ib.list.find(o => o.id === ib.open) : null;
    const tc = t => base.filter(o => o.t === t).length;
    const side = '<aside class="ibx-side"><button type="button" class="ibx-new" data-ibtab="new"><span>+</span>ارسال تازه</button>'
      + '<button type="button" class="um-tochat" data-umchat="1"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5a2 2 0 01-2 2H8.5L4 20V6a2 2 0 012-2h12a2 2 0 012 2z"/></svg><b>گفت‌وگوها</b></button>'
      + '<nav class="ibx-fold">' + F.map(([k, t, n, u]) => '<button type="button" class="' + (ib.tab === k ? 'on' : '') + '" data-ibtab="' + k + '">' + IB_FI[k] + '<b>' + t + '</b>' + (u ? '<i class="u">' + toFa(u) + '</i>' : n ? '<i>' + toFa(n) + '</i>' : '') + '</button>').join('') + '</nav>'
      + '<div class="ibx-stat"><div><b>' + toFa(q.length) + '</b><small>در صف</small></div><div class="ok"><b>' + toFa(ib.list.filter(o => o.st === 'ok').length) + '</b><small>ثبت‌شده</small></div><div class="bad"><b>' + toFa(ib.list.filter(o => o.st === 'no').length) + '</b><small>رد شده</small></div></div></aside>';
    const listHtml = '<section class="ibx-list"><div class="ibx-lh"><label class="ibx-q"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" data-ibq placeholder="جست‌وجو: عنوان، فرستنده، شماره…" value="' + esc(ib.q || '') + '" autocomplete="off"></label>'
      + '<div class="ibx-tf"><button type="button" class="' + (!ib.tf ? 'on' : '') + '" data-ibtf="">همه <i>' + toFa(base.length) + '</i></button>' + Object.keys(IB_T).filter(k => tc(k)).map(k => '<button type="button" class="k-' + k + (ib.tf === k ? ' on' : '') + '" data-ibtf="' + k + '">' + IB_T[k] + ' <i>' + toFa(tc(k)) + '</i></button>').join('')
      + (ib.tab === 'arc' || ib.tab === 'mine' ? '<span class="ibx-sep"></span>' + [['', 'هر وضعیت'], ['q', 'در صف'], ['ok', 'ثبت‌شده'], ['no', 'رد شده']].filter(x => ib.tab === 'mine' || x[0] !== 'q').map(([k, t]) => '<button type="button" class="' + ((ib.sf || '') === k ? 'on' : '') + '" data-ibsf="' + k + '">' + t + '</button>').join('') : '') + '</div></div>'
      + (L.length ? '<div class="ibx-rows">' + L.map(ibRowHtml).join('') + '</div>'
         : '<div class="ibx-empty">' + IB_FI[ib.tab === 'mine' ? 'mine' : 'q'] + '<b>' + (qq || ib.tf ? 'موردی با این جست‌وجو نیست' : ib.tab === 'q' ? 'صف بررسی خالی است' : ib.tab === 'mine' ? 'هنوز چیزی نفرستاده‌اید' : 'موردی نیست') + '</b><small>' + (ib.tab === 'mine' ? 'با «ارسال تازه» صورت وضعیت، نامه، قرارداد یا فایل بفرستید.' : 'هر چه پیمانکاران و همکاران بفرستند اینجا می‌آید.') + '</small></div>') + '</section>';
    const reader = '<section class="ibx-read">' + (ib.tab === 'new' ? ibNewHtml() : cur ? ibReadHtml(cur)
      : '<div class="ibx-empty big">' + IB_FI.q + '<b>موردی را برای دیدن انتخاب کنید</b><small>مشخصات، پیوست‌ها، مراحل بررسی و تاریخچهٔ تغییرات اینجا نمایش داده می‌شود.</small></div>') + '</section>';
    const reading = ib.tab === 'new' || !!cur;
    const qf = document.activeElement && document.activeElement.matches && document.activeElement.matches('[data-ibq]');
    body.innerHTML = '<div class="ibx' + (reading ? ' reading' : '') + (ib.tab === 'new' ? ' composing' : '') + '">' + side + listHtml + reader + '</div>';
    if(qf){ const i = body.querySelector('[data-ibq]'); if(i){ i.focus(); try{ i.setSelectionRange(i.value.length, i.value.length); }catch(e){} } }
  }
  document.addEventListener('input', e => { if(!(e.target && e.target.matches && e.target.matches('[data-ibq]'))) return; ib.q = e.target.value; clearTimeout(ibRender.__t); ibRender.__t = setTimeout(ibRender, 180); });
  window.ibRender = ibRender;
  document.addEventListener('input', e => { const q = e.target.closest && e.target.closest('[data-ntq]'); if(!q) return; const v = q.value.trim(), b = q.closest('.nt2-s');
    b.querySelectorAll('.nt2-sd').forEach(g => { let n = 0; g.querySelectorAll('.pc-chip').forEach(c => { const ok = !v || c.textContent.indexOf(v) !== -1; c.hidden = !ok; if(ok) n++; }); g.hidden = !n; if(v && n) g.open = true; }); });
  /* رونوشت برای همهٔ کسانی که اعلان cap را دارند (از دسترسی‌ها ← اعلان‌ها)، بجز فرستنده و گیرندگان اصلی */
  function ntCc(cap, title, msg, skip){ try{ const me = activeUserName(), S = new Set([me].concat(skip || []).filter(Boolean).map(nameKey));
      (peopleRows || []).filter(p => p && p.name && !p.pending && p.active !== false && !S.has(nameKey(p.name))).forEach(p => { let ok = false; try{ ok = canUser(p.name, cap); }catch(e){} if(ok) ibNotify(p.name, title, msg); }); }catch(e){} }
  window.ntCc = ntCc;
  /* اعلان مکاتبه با شناسهٔ خودِ مورد، تا زدنش همان مورد را باز کند */
  function ibNotify(to, title, msg, id){
    try{ return nudgeTo(to, IB_KIND, title, msg, id || ''); }catch(e){}
  }
  window.ibOpenAny = id => { const o = id ? ib.list.find(x => x.id === id) : null; let R = false; try{ R = ibCanR(); }catch(e){}
    if(!o){ try{ window.ibFresh && window.ibFresh().then(() => { const o2 = ib.list.find(x => x.id === id); umOpenIb(o2 ? (ibIn(o2) ? 'in' : ibMine(o2) ? 'mine' : R && o2.st === 'q' && !o2.to ? 'q' : R ? 'arc' : 'in') : (R ? 'q' : 'in'), o2 ? id : ''); }); }catch(e){ umOpenIb(R ? 'q' : 'in', ''); } return; }
    umOpenIb(ibIn(o) ? 'in' : ibMine(o) ? 'mine' : (R && o.st === 'q' && !o.to) ? 'q' : R ? 'arc' : 'in', id); };
  function ibReviewers(){ let L = []; try{ L = (peopleRows || []).filter(p => p.name && !p.pending && p.active !== false && canUser(p.name, 'ib.review')).map(p => p.name); }catch(e){} return L.filter(n => nameKey(n) !== nameKey(activeUserName())); }
  function ibDiff(a, b){ const ch = {}; IB_F.map(f => f[0]).concat(['files']).forEach(k => { const x = String(a[k] || ''), y = String(b[k] || ''); if(x !== y) ch[k] = [x, y]; });
    const ra = (a.refs || []).map(r => r.t).join('، '), rb = (b.refs || []).map(r => r.t).join('، '); if(b.refs && ra !== rb) ch.refs = [ra, rb]; return ch; }
  async function ibApprove(o){
    const p = {type: 'admin', date: todayShamsi(), project: (document.getElementById('projectName') || {}).value || '', engineer: activeUserName()};
    const note = [o.desc, 'از «دریافتی‌ها» — فرستنده: ' + (o.by || '')].filter(Boolean).join('\n');
    if(o.t === 'statement') p.statements = [{contractName: o.cn || '', party: o.party || o.by, number: o.no || '', amount: o.amt || '', sentDate: o.d || todayShamsi(), notify: '', review: 'بررسی داخلی', owner: activeUserName(), link: o.files || '', note}];
    else if(o.t === 'contract') p.contracts = [{title: o.ti || '', number: o.no || '', party: o.party || o.by, subject: o.desc || '', amount: o.amt || '', sentDate: o.d || todayShamsi(), notify: '', review: 'بررسی داخلی', owner: activeUserName(), link: o.files || ''}];
    else if(o.t === 'design' && o.docs && o.docs.length) p.designs = o.docs.map(d => ({title: d.ti || '', number: d.code || '', discipline: d.disc || '', revision: d.rev || '0', party: o.party || o.by, sentDate: o.d || todayShamsi(), status: ((d.rv === 'A' || d.rv === 'B') && window.dcFinEmp && window.dcFinEmp()) ? 'نزد مشاور/کارفرما' : ((trRvOf(d.rv) || [])[1] || TR_POI[o.poi] || 'در حال بررسی'), notify: '', dueDate: o.due || '', owner: activeUserName(), floor: d.floor || '', zone: d.zone || '',
      link: [d.files, d.src].filter(Boolean).join('\n'), note: [o.no ? 'ترانسمیتال ' + o.no : '', o.poi ? 'هدف ارسال (Purpose of Issue): ' + window.poiFull(o.poi) : '', d.rv ? 'نتیجهٔ بررسی' + ((d.rv === 'A' || d.rv === 'B') && window.dcFinEmp && window.dcFinEmp() ? ' داخلی (تأیید نهایی با کارفرما)' : '') + ': ' + d.rv + ' — ' + ((trRvOf(d.rv) || [])[1] || '') : '', d.cm ? 'نظر بررسی (CRS):\n' + d.cm : '', d.src ? 'فایل منبع پیوست است' : '', note].filter(Boolean).join('\n'), docType: d.dtype || ''}));
    else if(o.t === 'design') p.designs = [{title: o.ti || '', number: o.no || '', discipline: o.disc || '', revision: o.rev || '0', party: o.party || o.by, sentDate: o.d || todayShamsi(), status: 'دریافت', notify: '', dueDate: o.due || '', owner: activeUserName(), link: o.files || '', note: [o.poi ? 'هدف ارسال (Purpose of Issue): ' + window.poiFull(o.poi) : '', note].filter(Boolean).join('\n'), docType: o.dtype || ''}];
    else if(o.t === 'letter') p.letters = [{subject: o.ti || '', number: o.no || '', party: o.party || o.by, sentDate: o.d || todayShamsi(), notify: '', owner: activeUserName(), link: o.files || '', direction: 'دریافتی', note}];
    else return {};
    /* هشدار قرارداد یا نامهٔ تکراری پیش از ثبت در اسناد */
    if(window.admDupAsk && (p.contracts || p.letters)){ const k0 = p.contracts ? 'contract' : 'letter'; if(!(await window.admDupAsk(k0, (p.contracts || p.letters)[0]))) throw new Error('ثبت لغو شد: ' + (k0 === 'contract' ? 'قرارداد' : 'نامه') + ' تکراری'); }
    const r = await post(p);
    if(!r || r.state === 'failed') throw new Error(lastServerError || 'ثبت نشد');
    const c = (r.created || [])[0];
    return c ? {kind: c.kind, id: c.id} : {kind: o.t, id: ''};
  }
  document.addEventListener('click', async e => {
    const host = document.getElementById('ibArea'); if(!host || !host.contains(e.target)) return;
    const t = e.target;
    const tb = t.closest('[data-ibtab]'); if(tb){ ib.tab = tb.dataset.ibtab; ib.open = ''; ibRender(); return; }
    if(t.closest('[data-ibback]')){ ib.open = ''; if(ib.tab === 'new') ib.tab = ''; ibRender(); return; }
    const tf = t.closest('[data-ibtf]'); if(tf){ ib.tf = tf.dataset.ibtf; ibRender(); return; }
    const sf = t.closest('[data-ibsf]'); if(sf){ ib.sf = sf.dataset.ibsf; ibRender(); return; }
    const kd = t.closest('[data-ibkind]'); if(kd){ if(kd.dataset.ibkind !== 'design') ib.trPrefill = null; const box = host.querySelector('.ib-new'); const keep = box && !box.querySelector('.trx') && kd.dataset.ibkind !== 'design' ? ibRead(box) : {}; ib.kind = kd.dataset.ibkind; ibRender(); const nb = host.querySelector('.ib-new');
      if(nb) nb.querySelectorAll('[data-ibk]').forEach(i => { const v = keep[i.dataset.ibk]; if(v && i.dataset.ibk !== 'to') i.value = i.dataset.ibk === 'amt' ? toFa(ibMoney(v).toLocaleString('en-US')) : i.dataset.ibk === 'd' ? toFa(v) : v; }); return; }
    const op = t.closest('[data-ibopen]'); if(op){ ib.open = op.dataset.ibopen; ibRender(); try{ const r = document.querySelector('#ibBody .ibx-read'); if(r && r.parentElement && r.parentElement.offsetWidth < 760) window.scrollTo({top: Math.max(0, r.getBoundingClientRect().top + scrollY - 70)}); }catch(err){} return; }
    const go = t.closest('[data-ibgo]'); if(go){ const [k, id] = go.dataset.ibgo.split('|'); try{ if(!(window.deckOpenAt && window.deckOpenAt(k, id))) gotoAdminItem(k, id); }catch(err){} return; }
    if(t.closest('[data-umchat]')){ if(um.mode === 'ib') umIbExit(); else openMessages(''); return; }
    const rp = t.closest('[data-umreply]'); if(rp){ const o = ib.list.find(x => x.id === rp.dataset.umreply); if(!o) return; um.pre = [{k: 'ib', id: o.id, t: o.ti || IB_T[o.t] || 'مورد دریافتی'}]; umIbExit(); openMessages(ibMine(o) ? (o.to || '') : (o.by || '')); return; }
    if(ib.busy) return;
    const sn = t.closest('[data-ibseen]'); if(sn){
      const o = ib.list.find(x => x.id === sn.dataset.ibseen); if(!o) return;
      const me = activeUserName(), now = todayShamsi() + ' ' + new Date().toTimeString().slice(0, 5);
      ib.busy = true; sn.disabled = true;
      try{ await ibSave(Object.assign({}, o, {st: 'seen', rv: me, log: (o.log || []).concat([{by: me, at: now, note: 'دیده شد'}]).slice(-80)}));
        if(o.by && nameKey(o.by) !== nameKey(me)) ibNotify(o.by, 'دریافتی: دیده شد', 'موردی که فرستاده بودید دیده شد.', o.id); ibRender(); }
      catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); sn.disabled = false; }
      finally{ ib.busy = false; }
      return;
    }
    const sd = t.closest('[data-ibsend]'); if(sd){
      const box = host.querySelector('.ib-new'); if(ib.kind === 'design') trSeq(box); const o = ib.kind === 'design' ? trRead(box) : ibRead(box);
      if(ib.kind === 'design'){ const F = box.querySelectorAll('form.trd');
        for(let i = 0; i < o.docs.length; i++){ const d = o.docs[i], f = F[i];
          if(!d.ti){ try{ needField(f.querySelector('.a-dTitle'), 'عنوان مدرک ' + toFa(i + 1) + ' را بنویسید'); }catch(er){} return; }
          if(!d.disc){ try{ needField(f.querySelector('.a-dDisc'), 'رشتهٔ مدرک ' + toFa(i + 1) + ' را انتخاب کنید'); }catch(er){} return; }
          if(!d.files && !d.src){ showDialog('warn', 'فایل مدرک ' + toFa(i + 1), 'فایل اصلی (PDF) یا فایل منبع «' + d.ti + '» را پیوست کنید.'); return; } }
        const cs = o.docs.map(d => d.code).filter(Boolean), dup = cs.find((c, i) => cs.indexOf(c) !== i); if(dup){ showDialog('warn', 'کد تکراری', 'دو مدرک کد یکسان ' + dup + ' دارند؛ شمارهٔ یکی را عوض کنید.'); return; }
        if(!o.ti) o.ti = o.docs.length === 1 ? o.docs[0].ti : 'ارسال ' + toFa(o.docs.length) + ' مدرک — ' + (o.docs[0].disc || ''); }
      if(!o.ti && !o.files && !(o.refs || []).length){ showDialog('warn', 'چیزی برای ارسال نیست', 'عنوان را بنویسید، فایلی پیوست کنید یا سندی از سامانه انتخاب کنید.'); return; }
      if(o.to && nameKey(o.to) === nameKey(activeUserName())){ showDialog('warn', 'گیرنده خودتان هستید', 'نام شخص دیگری را بنویسید یا گیرنده را خالی بگذارید.'); return; }
      if(box.querySelector('.up-it.busy')){ showDialog('warn', 'آپلود تمام نشده', 'تا پایان آپلود فایل‌ها صبر کنید.'); return; }
      const me = activeUserName(), now = todayShamsi() + ' ' + new Date().toTimeString().slice(0, 5);
      const n = Object.assign({id: 'ib' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), t: ib.kind, st: 'q', by: me, at: now, log: [{by: me, at: now, note: 'ارسال شد'}]}, o);
      ib.busy = true; sd.disabled = true; sd.textContent = '…';
      try{ await ibSave(n); ib.preRefs = null;
        if(n.to) ibNotify(n.to, 'دریافتی: ' + (IB_T[n.t] || ''), 'یک مورد تازه برای شما در «دریافتی» رسید.', n.id);
        else ibReviewers().forEach(r => ibNotify(r, 'دریافتی‌ها: ' + (IB_T[n.t] || ''), 'یک مورد تازه برای بررسی در «دریافتی‌ها» رسید.', n.id));
        ntCc('notif.ib', 'رونوشت: ' + (IB_T[n.t] || 'مکاتبه'), (n.party || n.by || '') + ' — ' + (IB_T[n.t] || 'مکاتبه') + ' تازه ارسال کرد.', n.to ? [n.to] : ibReviewers());
        ib.trDraft = null; ib.tab = 'mine'; ib.open = n.id; ibRender(); showDialog('ok', 'ارسال شد', n.to ? 'برای ' + n.to + ' فرستاده شد؛ وضعیتش را در «ارسالی» می‌بینید.' : 'مورد در صف بررسی است؛ نتیجه را از «ارسالی» یا اعلان‌ها می‌بینید.'); }
      catch(err){ showDialog('err', 'ارسال نشد', friendlyErr(err)); sd.disabled = false; sd.textContent = ib.kind === 'design' ? 'ارسال ترانسمیتال' : 'ارسال'; }
      finally{ ib.busy = false; }
      return;
    }
    const sv = t.closest('[data-ibsave]'); if(sv){
      const o = ib.list.find(x => x.id === sv.dataset.ibsave); if(!o) return;
      const box = host.querySelector('[data-ibbox="' + CSS.escape(o.id) + '"]'), nv = ibRead(box), ch = ibDiff(o, nv);
      if(!Object.keys(ch).length){ showDialog('ok', 'تغییری نیست', 'چیزی عوض نشده است.'); return; }
      const me = activeUserName(), now = todayShamsi() + ' ' + new Date().toTimeString().slice(0, 5);
      const n = Object.assign({}, o, nv, {log: (o.log || []).concat([{by: me, at: now, ch}]).slice(-80)});
      ib.busy = true; sv.disabled = true;
      try{ await ibSave(n); ibRender(); }catch(err){ showDialog('err', 'ذخیره نشد', friendlyErr(err)); }
      finally{ ib.busy = false; }
      return;
    }
    const ok = t.closest('[data-ibok]'); if(ok){
      const o0 = ib.list.find(x => x.id === ok.dataset.ibok); if(!o0) return;
      const box = host.querySelector('[data-ibbox="' + CSS.escape(o0.id) + '"]'), nv = box ? ibRead(box) : {}, ch = ibDiff(o0, Object.assign({}, o0, nv));
      const o = Object.assign({}, o0, nv);
      if(o.t === 'design' && o.docs && box){ o.docs = o.docs.map((d, i) => { const a = box.querySelector('[data-trrv="' + i + '"]'), c = box.querySelector('[data-trcm="' + i + '"]'); return Object.assign({}, d, {rv: a ? a.value : (d.rv || ''), cm: c ? c.value.trim() : (d.cm || '')}); });
        const miss = o.docs.findIndex(d => !d.rv); if(miss !== -1){ showDialog('warn', 'نتیجهٔ بررسی', 'برای مدرک ' + toFa(miss + 1) + ' («' + (o.docs[miss].ti || '') + '») یکی از A، B، C یا D را انتخاب کنید.'); return; } }
      if(!(await askConfirm('تأیید و ثبت', o.t === 'file' ? 'این مورد تأیید و بایگانی می‌شود.' : o.t === 'design' && o.docs && o.docs.length > 1 ? toFa(o.docs.length) + ' مدرک این ترانسمیتال هر کدام با کد خودش در «اسناد طراحی» ثبت می‌شوند و گردش بررسی فنی از همان‌جا ادامه می‌یابد.' : o.t === 'design' ? 'این مدرک در «اسناد طراحی» ثبت می‌شود و گردش بررسی فنی‌اش (تأیید، تأیید مشروط، اصلاح) از همان‌جا ادامه می‌یابد.' : 'این مورد به‌عنوان ' + IB_T[o.t] + ' تازه در دفتر فنی ثبت می‌شود و گردش بررسی‌اش شروع می‌شود.', 'تأیید و ثبت'))) return;
      ib.busy = true; ok.disabled = true; ok.textContent = '…';
      try{
        const made = await ibApprove(o);
        const me = activeUserName(), now = todayShamsi() + ' ' + new Date().toTimeString().slice(0, 5);
        const n = Object.assign(o, {st: 'ok', made, rv: me, log: (o.log || []).concat(Object.keys(ch).length ? [{by: me, at: now, ch}] : []).concat([{by: me, at: now, note: 'تأیید و ثبت شد'}]).slice(-80)});
        await ibSave(n);
        if(o.by && nameKey(o.by) !== nameKey(me)) ibNotify(o.by, 'دریافتی‌ها: تأیید شد', 'موردی که فرستاده بودید تأیید و ثبت شد.', o.id);
        ntCc('notif.ibres', 'تأیید شد: ' + (o.no || IB_T[o.t] || ''), (o.party || o.by || '') + ' — ' + (o.ti || IB_T[o.t] || '') + ' تأیید شد.', [o.by]);
        try{ if(typeof invalidateAdmin === 'function') invalidateAdmin(); }catch(err){}
        ibRender();
      }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); ok.disabled = false; }
      finally{ ib.busy = false; }
      return;
    }
    const no = t.closest('[data-ibno]'); if(no){
      const o = ib.list.find(x => x.id === no.dataset.ibno); if(!o) return;
      const why = (window.prompt('دلیل رد (برای فرستنده نوشته می‌شود):', '') || '').trim(); if(!why) return;
      const me = activeUserName(), now = todayShamsi() + ' ' + new Date().toTimeString().slice(0, 5);
      ib.busy = true;
      try{ await ibSave(Object.assign({}, o, {st: 'no', why, rv: me, log: (o.log || []).concat([{by: me, at: now, note: 'رد شد: ' + why}]).slice(-80)}));
        if(o.by && nameKey(o.by) !== nameKey(me)) ibNotify(o.by, 'دریافتی‌ها: رد شد', 'موردی که فرستاده بودید رد شد؛ دلیلش را در «ارسال‌های من» ببینید.', o.id);
        ntCc('notif.ibres', 'رد شد: ' + (o.no || IB_T[o.t] || ''), (o.party || o.by || '') + ' — ' + (o.ti || IB_T[o.t] || '') + ' رد شد.', [o.by]);
        ibRender(); }
      catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); }
      finally{ ib.busy = false; }
    }
  });
