  /* ====== نقاشی ====== */
  const MQ_TABS = [['est', 'متره و برآورد'], ['base', 'داده پایه'], ['list', 'تخصص‌ها و ردیف‌ها'], ['stm', 'صورت وضعیت'], ['mat', 'مصالح و سفارش']];
  function qtRender(){
    const tabs = document.getElementById('qtTabs'), body = document.getElementById('qtBody'); if(!body) return;
    if(!mq.ld){ body.innerHTML = mqEmpty('در حال خواندن…', ''); mqEnsure().then(() => qtRender()); return; }
    if(tabs) uiPaint(tabs, MQ_TABS.map(([k, t]) => '<button type="button" class="kcap sm' + (mq.tab === k ? ' on' : '') + '" data-mqtab="' + k + '">' + t + '</button>').join(''));
    if(mq.busy){ clearTimeout(mq.reT); mq.reT = setTimeout(qtRender, 0); return; }
    const ae = document.activeElement, keep = ae && body.contains(ae) ? {sel: mqSelOf(ae), s: ae.selectionStart, e: ae.selectionEnd} : null;
    mq.busy = true;
    try{ body.innerHTML = '<div class="mq">' + (mq.tab === 'base' ? mqBaseHtml() : mq.tab === 'list' ? mqListHtml() : mq.tab === 'stm' ? (mq.ws ? mqStmHtml() : mqStmList()) : mq.tab === 'mat' ? mqMatHtml() : mq.tab === 'steel' ? mqSteelHtml() : mqEstHtml())
      + '<datalist id="mqStL">' + (mq.tab === 'est' ? Array.from(QT_STEEL.keys()).map(k => '<option value="' + esc(k) + '">').join('') : '') + '</datalist>'
      + '<datalist id="mqDirL">' + MQ_DIRS.map(k => '<option value="' + esc(k) + '">').join('') + '</datalist></div>'; } finally { mq.busy = false; }
    if(keep && keep.sel){ const el = body.querySelector(keep.sel); if(el){ el.focus({preventScroll: true}); try{ if(keep.s != null && el.setSelectionRange) el.setSelectionRange(keep.s, keep.e); }catch(e){} } }
  }
  window.qtRender = qtRender;
  function mqSelOf(el){
    const host = el.closest('[data-mqel], [data-mqrec] [data-mql], [data-mqit], [data-mqot], [data-mqwr], [data-mqo]');
    const attr = Array.from(el.attributes).map(a => a.name).find(n => /^data-mq/.test(n) && n !== 'data-nons');
    if(!attr) return el.id ? '#' + el.id : null;
    const sel = '[' + attr + '="' + el.getAttribute(attr) + '"]';
    if(!host) return sel;
    const hk = Array.from(host.attributes).map(a => a.name).find(n => /^data-mq/.test(n));
    const rec = el.closest('[data-mqrec]'), ops = el.closest('[data-mqops]');
    return (rec ? '[data-mqrec="' + rec.dataset.mqrec + '"] ' : '') + (ops ? '[data-mqops="' + ops.dataset.mqops + '"] ' : '') + '[' + hk + '="' + host.getAttribute(hk) + '"] ' + sel;
  }
  const mqRecOf = el => { const s = el.closest && el.closest('[data-mqrec]'); return s ? {id: s.dataset.mqrec, r: mq.e.get(s.dataset.mqrec)} : null; };
  const mqLineOf = el => { const o = mqRecOf(el), w = el.closest('[data-mql]'); if(!o || !o.r || !w) return null; const i = +w.dataset.mql; return o.r.ln && o.r.ln[i] ? Object.assign(o, {i, x: o.r.ln[i]}) : null; };
  /* بازنویسی اعداد بی بازسازی (تایپ قطع نمی‌شود) */
  function mqPatchRec(id){
    const r = mq.e.get(id), box = document.querySelector('#qtArea [data-mqrec="' + id + '"]'); if(!r || !box) return;
    const u = mqRecU(r), q = mqRecQ(r), p = mqPrice(r.d, r.i, '');
    box.querySelectorAll('[data-mql]').forEach(w => { const x = r.ln[+w.dataset.mql]; if(!x) return; const v = mqLineQ(x, u), c = w.querySelector('.mq-q'); if(c) c.innerHTML = v ? qtFmt(v) : '<i>—</i>'; w.classList.toggle('bad', mqLineBad(x, u)); });
    const a = box.querySelector('[data-mqrq]'); if(a) a.textContent = qtFmt(q); const b = box.querySelector('[data-mqra]'); if(b) b.textContent = p && q ? qtMoney(q * p) : '—';
  }
  function mqPatchEl(id){
    const e = mq.b.get(id), row = document.querySelector('#qtArea [data-mqel="' + id + '"]'); if(!e || !row) return;
    const g = mqGeo(e); row.querySelectorAll('[data-mqg]').forEach(c => { const v = g[c.dataset.mqg]; c.innerHTML = v ? qtFmt(v) : '<i>—</i>'; });
    const ob = row.querySelector('[data-mqop]'); if(ob && (e.op || []).length) ob.textContent = toFa(e.op.length) + ' بازشو · −' + qtFmt(g.d);
    const ops = document.querySelector('#qtArea [data-mqops="' + id + '"]'); if(ops) ops.querySelectorAll('[data-mqo]').forEach(w => { const o = e.op[+w.dataset.mqo]; const c = w.querySelector('[data-mqoa]'); if(o && c) c.textContent = '−' + qtFmt(mqOpA(o)) + ' m²'; });
  }
  function mqPatchW(){
    const w = mq.w.get(mq.ws); if(!w) return;
    document.querySelectorAll('#qtArea [data-mqwr]').forEach(row => { const r = mq.e.get(row.dataset.mqwr); if(!r) return; const est = mqRecQ(r), pv = mqPrev(w, row.dataset.mqwr), cur = qtNum((w.q || {})[row.dataset.mqwr]), p = mqPrice(w.d, r.i, w.ct);
      const set = (k, v) => { const c = row.querySelector('[' + k + ']'); if(c) c.innerHTML = v; };
      set('data-mqwtd', qtFmt(pv + cur)); set('data-mqwpc', toFa(est ? Math.round((pv + cur) / est * 100) : 0) + '٪'); set('data-mqwa', cur && p ? qtMoney(cur * p) : '<i>—</i>'); row.classList.toggle('over', pv + cur > est + 1e-6); });
    const T = mqWTot(w), a = document.getElementById('mqWa'), c = document.getElementById('mqWc'); if(a) a.textContent = T.a ? qtMoney(T.a) : '—'; if(c) c.textContent = T.c ? qtMoney(T.c) : '—';
  }
  const mqNumV = v => { v = String(v || '').trim(); return v === '' ? '' : qtNum(v); };
  async function mqAddEl(d, focus){
    const L = mq.loc, t = d.t || 'wall';
    if(!(qtNum(d.l) > 0)){ showDialog('warn', 'طول را بنویسید', 'هر ردیف داده پایه دست‌کم طول دارد.'); return false; }
    const id = mqNid('b'), o = {t, c: toEn(String(d.c || '')).trim() || mqNextCode(t, L.f), f: L.f, q: qtNum(d.q) || 1};
    const z = L.z || d.z || '', s = L.s || d.s || ''; if(z) o.z = z; if(s) o.s = s; if(d.n) o.n = d.n; ['l', 'w', 'h'].forEach(k => { if(mqHas(d[k])) o[k] = qtNum(d[k]); });
    mq.b.set(id, o); mq.dr = {t, z: d.z, s: d.s, q: 1, w: d.w, h: d.h};
    qtRender(); mqSoon(MQ_B, id);
    if(focus){ const f = document.querySelector('#qtArea [data-mqnew] [data-mqnf="' + focus + '"]'); if(f) f.focus({preventScroll: false}); }
    return true;
  }

