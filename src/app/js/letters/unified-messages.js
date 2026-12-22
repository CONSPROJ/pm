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
