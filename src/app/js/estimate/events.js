  /* ====== رویدادها ====== */
  document.addEventListener('click', async e => {
    const t = e.target; if(!t.closest || !t.closest('#qtArea')) return;
    const tb = t.closest('[data-mqtab]'); if(tb){ mq.tab = tb.dataset.mqtab; mq.pk = null; mq.cp = null; try{ localStorage.setItem('siteLogM.mqTab2', mq.tab); }catch(er){} qtRender(); try{ document.getElementById('qtArea').scrollIntoView({block: 'start'}); }catch(er){} return; }
    const gf = t.closest('[data-mqgof]'); if(gf){ mq.loc = {f: gf.dataset.mqgof, z: '', s: ''}; qtRender(); return; }
    const pd = t.closest('[data-mqpickd]'); if(pd){ mq.dsc = pd.dataset.mqpickd; qtRender(); return; }
    const ed = qtCanE();
    /* متره */
    const la = t.closest('[data-mqladd]'); if(la && ed){ const o = mqRecOf(la); if(!o || !o.r) return; const k = la.dataset.mqladd; o.r.ln = o.r.ln || [];
      if(k === 'b'){ mq.pk = mq.pk && mq.pk.r === o.id ? null : {r: o.id, t: '', m: 'na', x: 1, sel: new Set()}; qtRender(); return; }
      o.r.ln.push(k === 's' ? {k: 's', q: 1} : k === 'sd' ? {k: 's', q: 1, sg: 1} : k === 'd' ? {k: 'm', q: 1, sg: 1} : {k: 'm', q: 1}); mqSoon(MQ_E, o.id); qtRender();
      const f = document.querySelector('#qtArea [data-mqrec="' + o.id + '"] [data-mql="' + (o.r.ln.length - 1) + '"] ' + (k === 's' ? '[data-mqlf="p"]' : '[data-mqlf="n"]')); if(f) f.focus({preventScroll: true}); return; }
    const ls = t.closest('[data-mqlsg]'); if(ls){ const o = mqLineOf(ls); if(!o) return; if(o.x.sg) delete o.x.sg; else o.x.sg = 1; mqSoon(MQ_E, o.id); qtRender(); return; }
    const lr = t.closest('[data-mqlrm]'); if(lr){ const o = mqLineOf(lr); if(!o) return; o.r.ln.splice(o.i, 1); mqSoon(MQ_E, o.id); qtRender(); return; }
    const rr = t.closest('[data-mqrecrm]'); if(rr){ const o = mqRecOf(rr); if(!o || !o.r) return; const it = mqItem(o.r.d, o.r.i);
      const inW = Array.from(mq.w.values()).some(w => qtNum((w.q || {})[o.id]));
      if(!(await askConfirm('حذف متره', '«' + (it ? it.n : '') + '» در ' + mqLocLb(o.r) + (inW ? ' — در صورت وضعیت هم مقدار دارد و از آن‌ها هم حذف می‌شود.' : '') + ' حذف شود؟', 'حذف'))) return;
      mq.e.delete(o.id); qtRender(); try{ await mqSave(MQ_E, o.id, null); }catch(err){ showDialog('err', 'حذف نشد', friendlyErr(err)); } return; }
    const rc = t.closest('[data-mqreccp]'); if(rc){ const o = mqRecOf(rc); mq.cp = mq.cp && mq.cp.id === o.id ? null : {k: 'e', id: o.id, sel: new Set()}; qtRender(); return; }
    if(t.closest('[data-mqpkx]')){ mq.pk = null; qtRender(); return; }
    if(t.closest('[data-mqnewitx]')){ mq.newIt = false; qtRender(); return; }
    if(t.closest('[data-mqnewit]')){ const n = String((document.getElementById('mqNiN') || {}).value || '').trim(), u = (document.getElementById('mqNiU') || {}).value || 'm²';
      if(!n){ document.getElementById('mqNiN').focus(); return; } const d = mq.d.get(mq.dsc); if(!d) return; d.it = d.it || [];
      const c = mqNextItCode(d.it); d.it.push({c, n, u, p: 0}); mqSoon(MQ_D, mq.dsc); mq.newIt = false;
      const L = mq.loc, id = mqNid('e'), o = {d: mq.dsc, i: c, f: L.f, ln: [mqIsW(u) ? {k: 's', q: 1} : {k: 'm', q: 1}]}; if(L.z) o.z = L.z; if(L.s) o.s = L.s; mq.e.set(id, o); mqSoon(MQ_E, id); qtRender();
      const sct = document.querySelector('#qtArea [data-mqrec="' + id + '"]'); if(sct){ sct.scrollIntoView({block: 'center', behavior: 'smooth'}); const f = sct.querySelector('[data-mql] input'); if(f) setTimeout(() => f.focus({preventScroll: true}), 300); } return; }
    if(t.matches('[data-mqpall]') && mq.pk){ const r = mq.e.get(mq.pk.r); mqElsUnder({f: r.f, z: r.z, s: r.s}).filter(x => !mq.pk.t || x.t === mq.pk.t).forEach(x => { if(t.checked) mq.pk.sel.add(x.id); else mq.pk.sel.delete(x.id); }); qtRender(); return; }
    if(t.matches('[data-mqpi]') && mq.pk){ if(t.checked) mq.pk.sel.add(t.dataset.mqpi); else mq.pk.sel.delete(t.dataset.mqpi); const n = document.querySelector('#qtArea [data-mqpkn]'); if(n) n.textContent = toFa(mq.pk.sel.size) + ' انتخاب شده'; const b = document.querySelector('#qtArea [data-mqpkadd]'); if(b) b.disabled = !mq.pk.sel.size; return; }
    if(t.closest('[data-mqpkadd]') && mq.pk){ const r = mq.e.get(mq.pk.r); if(!r) return; r.ln = (r.ln || []).filter(x => x.k !== 'm' || x.n || mqHas(x.l));
      mqSortEls(mqElsUnder({f: r.f, z: r.z, s: r.s})).filter(x => mq.pk.sel.has(x.id)).forEach(x => r.ln.push({k: 'b', id: x.id, m: mq.pk.m, x: qtNum(mq.pk.x) || 1}));
      const id = mq.pk.r; try{ shrToast(toFa(mq.pk.sel.size) + ' سطر اضافه شد'); }catch(er){} mq.pk = null; mqSoon(MQ_E, id); qtRender(); return; }
    if(t.closest('[data-mqcpx]')){ mq.cp = null; qtRender(); return; }
    if(t.matches('[data-mqcpf]') && mq.cp){ if(t.checked) mq.cp.sel.add(t.dataset.mqcpf); else mq.cp.sel.delete(t.dataset.mqcpf); qtRender(); return; }
    const cg = t.closest('[data-mqcpgo]'); if(cg && mq.cp && ed){ cg.disabled = true; await mqDoCopy(); return; }
    /* داده پایه */
    if(t.closest('[data-mqbcp]')){ mq.cp = mq.cp && mq.cp.k === 'b' ? null : {k: 'b', sel: new Set()}; qtRender(); return; }
    if(t.closest('[data-mqbx]')){ mqXls('base'); return; }
    const op = t.closest('[data-mqop]'); if(op){ const id = op.closest('[data-mqel]').dataset.mqel; if(mq.xo.has(id)) mq.xo.delete(id); else { mq.xo.add(id); const e0 = mq.b.get(id); if(ed && e0 && !(e0.op || []).length){ e0.op = [{q: 1}]; mqSoon(MQ_B, id); } } qtRender(); return; }
    const oa = t.closest('[data-mqoadd]'); if(oa){ const id = oa.closest('[data-mqops]').dataset.mqops, e0 = mq.b.get(id); e0.op = (e0.op || []).concat([{q: 1}]); mqSoon(MQ_B, id); qtRender(); return; }
    const orm = t.closest('[data-mqorm]'); if(orm){ const id = orm.closest('[data-mqops]').dataset.mqops, e0 = mq.b.get(id); e0.op.splice(+orm.closest('[data-mqo]').dataset.mqo, 1); if(!e0.op.length) delete e0.op; mqSoon(MQ_B, id); qtRender(); return; }
    const du = t.closest('[data-mqedup]'); if(du){ const e0 = mq.b.get(du.closest('[data-mqel]').dataset.mqel); if(!e0) return; const id = mqNid('b'), o = JSON.parse(JSON.stringify(e0)); o.c = mqNextCode(o.t, o.f); mq.b.set(id, o); mqSoon(MQ_B, id); qtRender(); return; }
    const erm = t.closest('[data-mqerm]'); if(erm){ const id = erm.closest('[data-mqel]').dataset.mqel, e0 = mq.b.get(id); if(!e0) return;
      const used = Array.from(mq.e.values()).some(r => (r.ln || []).some(x => x.k === 'b' && x.id === id));
      if(used && !(await askConfirm('حذف ' + (MQ_T[e0.t] || '') + ' ' + toFa(e0.c || ''), 'این ردیف در متره‌ها استفاده شده و مقدارش آنجا صفر می‌شود. حذف شود؟', 'حذف'))) return;
      mq.b.delete(id); qtRender(); try{ await mqSave(MQ_B, id, null); }catch(err){ showDialog('err', 'حذف نشد', friendlyErr(err)); } return; }
    if(t.closest('[data-mqnadd]')){ const d = mqReadDraft(); await mqAddEl(d, 'l'); return; }
    if(t.closest('[data-mqotadd]')){ const row = t.closest('[data-mqotnew]'), v = k => String((row.querySelector('[data-mqotn="' + k + '"]') || {}).value || '').trim();
      const c = toEn(v('c')).toUpperCase(); if(!c){ row.querySelector('[data-mqotn="c"]').focus(); return; } if(!(qtNum(v('w')) > 0 && qtNum(v('h')) > 0)){ showDialog('warn', 'ابعاد تیپ', 'عرض و ارتفاع (متر) را بنویسید.'); return; }
      mq.o.set(c, {t: v('t') || 'door', n: v('n'), w: qtNum(v('w')), h: qtNum(v('h'))}); mq.ot = true; mqSoon(MQ_O, c); qtRender(); return; }
    const otr = t.closest('[data-mqotrm]'); if(otr){ const c = otr.closest('[data-mqot]').dataset.mqot; let n = 0; mq.b.forEach(x => (x.op || []).forEach(o => { if(o.k === c) n++; }));
      if(n && !(await askConfirm('حذف تیپ ' + toFa(c), toFa(n) + ' بازشو از این تیپ استفاده کرده‌اند و ابعادشان صفر می‌شود. حذف شود؟', 'حذف'))) return; mq.o.delete(c); mqSoon(MQ_O, c); qtRender(); return; }
    /* فهرست بها */
    if(t.closest('[data-mqcatopen]')){ mq.tab = 'list'; mq.cat = true; qtRender(); return; }
    if(t.closest('[data-mqcatx]')){ mq.cat = false; qtRender(); return; }
    const ca = t.closest('[data-mqcatall]'); if(ca){ const g = ca.dataset.mqcatall; document.querySelectorAll('#qtArea [data-mqcat]:not(:disabled)').forEach(c => { if(c.dataset.mqcat.indexOf(g + '¦') === 0) c.checked = true; }); mqCatCount(); return; }
    if(t.matches('[data-mqcat]')){ mqCatCount(); return; }
    if(t.closest('[data-mqcatgo]')){ const K = Array.from(document.querySelectorAll('#qtArea [data-mqcat]:checked:not(:disabled)')).map(c => c.dataset.mqcat); if(!K.length){ showDialog('warn', 'تخصصی انتخاب نشده', 'تخصص‌های لازم را تیک بزنید.'); return; } mqCatAdd(K); return; }
    const dsb = t.closest('[data-mqds]'); if(dsb){ mq.ds = dsb.dataset.mqds; mq.mte = -1; mq.cat = false; qtRender(); return; }
    const dq = t.closest('[data-mqdadd], [data-mqdq]'); if(dq && ed){ const i = document.getElementById('mqDn'), n = (dq.dataset.mqdq || (i && i.value) || '').trim(); if(!n){ if(i) i.focus(); return; }
      if(mqDiscs().some(d => d.n === n)){ showDialog('warn', 'تکراری', 'این تخصص هست.'); return; } const id = mqNid('d'); mq.d.set(id, {n, it: []}); mq.ds = id; mqSoon(MQ_D, id); qtRender();
      const f = document.querySelector('#qtArea [data-mqin="n"]'); if(f) f.focus(); return; }
    if(t.closest('[data-mqdrm]')){ const d = mq.d.get(mq.ds); const n = Array.from(mq.e.values()).filter(r => r.d === mq.ds).length;
      if(!(await askConfirm('حذف تخصص «' + (d.n || '') + '»', (n ? toFa(n) + ' متره به این تخصص وصل است و همه حذف می‌شوند. ' : '') + 'حذف شود؟', 'حذف'))) return;
      const id = mq.ds, R = Array.from(mq.e.entries()).filter(([, r]) => r.d === id).map(([k]) => k); mq.d.delete(id); R.forEach(k => mq.e.delete(k)); mq.ds = ''; qtRender();
      try{ await mqSave(MQ_D, id, null); for(const k of R) await mqSave(MQ_E, k, null); }catch(err){ showDialog('err', 'حذف نشد', friendlyErr(err)); } return; }
    if(t.closest('[data-mqitadd]')){ mqAddItems([mqReadItNew()]); return; }
    const itr = t.closest('[data-mqitrm]'); if(itr){ const d = mq.d.get(mq.ds); d.it.splice(+itr.closest('[data-mqit]').dataset.mqit, 1); mqSoon(MQ_D, mq.ds); qtRender(); return; }
    const mtb = t.closest('[data-mqmt]'); if(mtb){ const i = +mtb.closest('[data-mqit]').dataset.mqit; mq.mte = mq.mte === i ? -1 : i; qtRender(); return; }
    if(t.closest('[data-mqmx]')){ mq.mte = -1; qtRender(); return; }
    if(t.closest('[data-mqmadd]')){ t.closest('.mq-mte').querySelector('.mq-add').insertAdjacentHTML('beforebegin', '<div class="mq-mtr"><label class="mq-f"><span>مصالح</span><input type="text" data-mqmf="n" autocomplete="off"></label><label class="mq-f"><span>واحد</span><input type="text" data-mqmf="u" list="cbhUList" autocomplete="off"></label><label class="mq-f mq-n"><span>مصرف در هر واحد</span><input type="text" inputmode="decimal" class="mq-ni" data-mqmf="r"></label><label class="mq-f mq-n"><span>پرت ٪</span><input type="text" inputmode="decimal" class="mq-ni" data-mqmf="wp" value="۵"></label><button type="button" class="mq-ib dng" data-mqmrm="1">' + MQ_I.x + '</button></div>'); return; }
    const mrm = t.closest('[data-mqmrm]'); if(mrm){ mrm.closest('.mq-mtr').remove(); return; }
    if(t.closest('[data-mqmsave]')){ const d = mq.d.get(mq.ds), it = d && d.it[mq.mte]; if(!it) return;
      it.mt = Array.from(t.closest('.mq-mte').querySelectorAll('.mq-mtr')).map(rw => { const v = k => String((rw.querySelector('[data-mqmf="' + k + '"]') || {}).value || '').trim(); return {n: v('n'), u: v('u'), r: qtNum(v('r')), wp: qtNum(v('wp'))}; }).filter(m => m.n && m.r);
      if(!it.mt.length) delete it.mt; mqSoon(MQ_D, mq.ds); mq.mte = -1; try{ shrToast('ضریب مصرف ثبت شد'); }catch(er){} qtRender(); return; }
    /* صورت وضعیت */
    if(t.closest('[data-mqwnew]')){ const id = mqNid('w'), D = mqDiscs(); const w = {d: mq.dsc || (D[0] || {}).id || '', dt: todayShamsi(), q: {}};
      const same = Array.from(mq.w.values()).filter(x => x.d === w.d); w.no = same.length ? Math.max(...same.map(mqWNo)) + 1 : 1; mq.w.set(id, w); mq.ws = id; mqSoon(MQ_W, id); qtRender(); return; }
    const wo = t.closest('[data-mqwop]'); if(wo){ mq.ws = wo.dataset.mqwop; qtRender(); return; }
    if(t.closest('[data-mqwback]')){ mq.ws = ''; qtRender(); return; }
    const wf = t.closest('[data-mqwfill]'); if(wf){ const w = mq.w.get(mq.ws), rid = wf.closest('[data-mqwr]').dataset.mqwr, r = mq.e.get(rid); w.q = w.q || {}; w.q[rid] = Math.max(0, Math.round((mqRecQ(r) - mqPrev(w, rid)) * 1000) / 1000); mqSoon(MQ_W, mq.ws); qtRender(); return; }
    if(t.closest('[data-mqwdel]')){ if(!(await askConfirm('حذف صورت وضعیت', 'این صورت وضعیت حذف شود؟', 'حذف'))) return; const id = mq.ws; mq.w.delete(id); mq.ws = ''; qtRender(); try{ await mqSave(MQ_W, id, null); }catch(err){ showDialog('err', 'حذف نشد', friendlyErr(err)); } return; }
    if(t.closest('[data-mqwx]')){ mqXls('stm'); return; }
    const snd = t.closest('[data-mqwsend]'); if(snd){ await mqSend(snd); return; }
    if(t.closest('[data-mqmatx]')){ mqXls('mat'); return; }
    /* سفارش: اقلام مصالح لازم (کسری، اگر انبار هست) به فرم درخواست خرید تدارکات */
    if(t.closest('[data-mqorder]')){ const TL = mq.matTL || []; if(!TL.length) return;
      const stk = n => { try{ const it = wh.t && wh.items.find(x => normName(x.n) === normName(n)); return it ? whStock(it.c) : 0; }catch(e){ return 0; } };
      const items = TL.map(o => ({d: o.n, q: String(Math.ceil(Math.max(0, o.q - stk(o.n)) * 100) / 100), u: o.u, cc: '', n: 'متره و برآورد · ' + mqLocLb(mq.loc)})).filter(x => +x.q > 0);
      if(!items.length){ showDialog('ok', 'کسری نیست', 'همهٔ مصالح لازم در انبار موجود است.'); return; }
      try{ prcState.draft = {date: todayShamsi(), unit: 'اجرا', requester: activeUserName(), note: 'بر اساس متره و برآورد — ' + mqLocLb(mq.loc), sig: {}, items}; prcState.tab = 'new'; window.wsSet('prc'); try{ prcRender(); }catch(er){} try{ window.scrollTo({top: 0}); }catch(er){} }
      catch(err){ showDialog('err', 'باز نشد', 'بخش تدارکات در دسترس نیست.'); } return; }
  });
  document.addEventListener('toggle', e => { if(e.target && e.target.matches && e.target.matches('#qtArea details.mq-ot')) mq.ot = e.target.open; }, true);
  function mqCatCount(){ const n = document.querySelectorAll('#qtArea [data-mqcat]:checked:not(:disabled)').length, el = document.querySelector('#qtArea [data-mqcatn]'); if(el) el.textContent = n ? toFa(n) + ' تخصص انتخاب شده' : ''; }
  function mqReadDraft(){ const row = document.querySelector('#qtArea [data-mqnew]'); const d = Object.assign({}, mq.dr); if(row) row.querySelectorAll('[data-mqnf]').forEach(i => { const k = i.dataset.mqnf, v = String(i.value || '').trim(); d[k] = ['q', 'l', 'w', 'h'].indexOf(k) !== -1 ? mqNumV(v) : v; }); mq.dr = d; return d; }
  function mqReadItNew(){ const row = document.querySelector('#qtArea [data-mqitnew]'), o = {}; if(row) row.querySelectorAll('[data-mqin]').forEach(i => { o[i.dataset.mqin] = String(i.value || '').trim(); }); return o; }
  function mqAddItems(A){
    const d = mq.d.get(mq.ds); if(!d) return; d.it = d.it || [];
    let n = 0; A.forEach(o => { if(!o.n) return; const c = toEn(String(o.c || '')).trim() || mqNextItCode(d.it); if(d.it.some(x => String(x.c) === c)){ return; } d.it.push({c, n: o.n, u: qtU(o.u) || 'm²', p: qtNum(o.p) || 0}); n++; });
    if(!n){ const f = document.querySelector('#qtArea [data-mqin="n"]'); if(f) f.focus(); return; }
    mqSoon(MQ_D, mq.ds); qtRender(); const f = document.querySelector('#qtArea [data-mqin="n"]'); if(f) f.focus(); if(A.length > 1){ try{ shrToast(toFa(n) + ' ردیف اضافه شد'); }catch(er){} }
  }
  async function mqDoCopy(){
    const C = mq.cp, F = Array.from(C.sel); let n = 0;
    if(C.k === 'b'){
      const src = mqElsUnder(mq.loc), ids = [];
      F.forEach(fk => src.forEach(e => { const o = JSON.parse(JSON.stringify(e)); delete o.id; o.f = fk; o.c = mqCodeTo(e.c, fk); const id = mqNid('b'); mq.b.set(id, o); ids.push(id); n++; }));
      mq.cp = null; qtRender(); try{ await mqSaveMany(MQ_B, ids); shrToast(toFa(n) + ' ردیف در ' + toFa(F.length) + ' طبقه ساخته شد'); }catch(err){ showDialog('err', 'کپی کامل نشد', friendlyErr(err)); }
    }else{
      const r = mq.e.get(C.id); if(!r) return; const ids = [];
      F.forEach(fk => { const o = JSON.parse(JSON.stringify(r)); o.f = fk;
        o.ln = (o.ln || []).map(x => { if(x.k !== 'b') return x; const e = mq.b.get(x.id); const to = e && Array.from(mq.b.entries()).find(([, y]) => y.f === fk && toEn(String(y.c || '')) === toEn(String(mqCodeTo(e.c, fk))));
          return to ? Object.assign({}, x, {id: to[0]}) : e ? {k: 'm', n: (MQ_T[e.t] || '') + ' ' + mqCodeTo(e.c, fk), q: e.q || 1, l: e.l, h: e.t === 'wall' ? e.h : undefined, w: e.t === 'wall' ? undefined : e.w} : x; });
        const id = mqNid('e'); mq.e.set(id, o); ids.push(id); n++; });
      mq.cp = null; qtRender(); try{ await mqSaveMany(MQ_E, ids); shrToast('متره در ' + toFa(n) + ' طبقه ساخته شد'); }catch(err){ showDialog('err', 'کپی کامل نشد', friendlyErr(err)); }
    }
  }
  document.addEventListener('input', e => {
    const t = e.target; if(!t.closest || !t.closest('#qtArea')) return;
    const v = String(t.value || '').trim();
    if(t.matches('[data-mqsq]')){ mq.sq = t.value; clearTimeout(mq.qT); mq.qT = setTimeout(qtRender, 180); return; }
    if(t.matches('[data-mqpk="x"]') && mq.pk){ mq.pk.x = qtNum(v) || 1; return; }
    if(t.matches('[data-mqlf]')){ const o = mqLineOf(t); if(!o) return; const f = t.dataset.mqlf;
      if(f === 'n') o.x.n = v; else if(f === 'dr'){ if(v) o.x.dr = v; else delete o.x.dr; } else if(f === 'p') o.x.p = toEn(v).replace(/[xX*]/g, '×'); else if(f !== 'm'){ const n = mqNumV(v); if(n === '') delete o.x[f]; else o.x[f] = n; }
      mqSoon(MQ_E, o.id); mqPatchRec(o.id); return; }
    if(t.matches('[data-mqef]')){ const id = t.closest('[data-mqel]').dataset.mqel, e0 = mq.b.get(id), f = t.dataset.mqef; if(!e0 || f === 't') return;
      if(f === 'c') e0.c = toEn(v); else if(f === 'n'){ if(v) e0.n = v; else delete e0.n; } else { const n = mqNumV(v); if(n === '') delete e0[f]; else e0[f] = n; }
      mqSoon(MQ_B, id); mqPatchEl(id); return; }
    if(t.matches('[data-mqof]')){ const id = t.closest('[data-mqops]').dataset.mqops, e0 = mq.b.get(id), o = e0.op[+t.closest('[data-mqo]').dataset.mqo], f = t.dataset.mqof; if(!o || f === 'k') return;
      if(f === 'n') o.n = v; else { const n = mqNumV(v); if(n === '') delete o[f]; else o[f] = n; } mqSoon(MQ_B, id); mqPatchEl(id); return; }
    if(t.matches('[data-mqotf]')){ const c = t.closest('[data-mqot]').dataset.mqot, x = mq.o.get(c), f = t.dataset.mqotf; if(!x || f === 't') return; x[f] = f === 'n' ? v : qtNum(v); mqSoon(MQ_O, c); return; }
    if(t.matches('[data-mqdn]')){ const d = mq.d.get(mq.ds); if(d){ d.n = v; mqSoon(MQ_D, mq.ds); const b = document.querySelector('#qtArea [data-mqds="' + mq.ds + '"] b'); if(b) b.textContent = v || 'بی‌نام'; } return; }
    if(t.matches('[data-mqitf]')){ const d = mq.d.get(mq.ds), it = d && d.it[+t.closest('[data-mqit]').dataset.mqit], f = t.dataset.mqitf; if(!it || f === 'u') return;
      if(f === 'p') it.p = qtNum(v); else if(f === 'c') it.c = toEn(v); else it.n = v; mqSoon(MQ_D, mq.ds); return; }
    if(t.matches('[data-mqwq]')){ const w = mq.w.get(mq.ws); if(!w) return; const rid = t.closest('[data-mqwr]').dataset.mqwr; w.q = w.q || {}; const n = mqNumV(v); if(n === '' || !n) delete w.q[rid]; else w.q[rid] = n; mqSoon(MQ_W, mq.ws); mqPatchW(); return; }
    if(t.matches('[data-mqw]')){ const w = mq.w.get(mq.ws), k = t.dataset.mqw; if(!w || k === 'd' || k === 'ct') return; w[k] = k === 'ti' || k === 'pt' ? v : toEn(v); mqSoon(MQ_W, mq.ws); return; }
  });
  document.addEventListener('change', async e => {
    const t = e.target; if(!t.closest || !t.closest('#qtArea')) return;
    const v = t.value;
    if(t.matches('[data-mqloc]')){ const k = t.dataset.mqloc; mq.loc[k] = v; if(k === 'f'){ mq.loc.z = ''; mq.loc.s = ''; } if(k === 'z') mq.loc.s = ''; mq.pk = null; mq.cp = null; mq.dr = {t: mq.dr.t, q: 1, w: mq.dr.w, h: mq.dr.h}; qtRender(); return; }
    if(t.matches('[data-mqdsc]')){ mq.dsc = v; qtRender(); return; }
    if(t.matches('[data-mqnewrec]') && v === '__new'){ mq.newIt = true; qtRender(); const i = document.getElementById('mqNiN'); if(i) i.focus(); return; }
    if(t.matches('[data-mqaddop]') && v){ const o = mqRecOf(t), T = mq.o.get(v); if(!o || !o.r || !T) return; (o.r.ln = o.r.ln || []).push({k: 'm', sg: 1, n: (T.n || (T.t === 'win' ? 'پنجره' : 'درب')) + ' ' + v, q: 1, l: T.w, h: T.h}); mqSoon(MQ_E, o.id); qtRender(); return; }
    if(t.matches('[data-mqnewrec]')){ if(!v) return; const L = mq.loc; const ex = Array.from(mq.e.entries()).find(([, r]) => r.d === mq.dsc && String(r.i) === String(v) && r.f === L.f && (r.z || '') === (L.z || '') && (r.s || '') === (L.s || ''));
      let id; if(ex) id = ex[0]; else { id = mqNid('e'); const it = mqItem(mq.dsc, v); const o = {d: mq.dsc, i: v, f: L.f, ln: [mqIsW(it && it.u) ? {k: 's', q: 1} : {k: 'm', q: 1}]}; if(L.z) o.z = L.z; if(L.s) o.s = L.s; mq.e.set(id, o); mqSoon(MQ_E, id); }
      qtRender(); const s = document.querySelector('#qtArea [data-mqrec="' + id + '"]'); if(s){ s.scrollIntoView({block: 'center', behavior: 'smooth'}); const f = s.querySelector('[data-mql] input:not([readonly])'); if(f) setTimeout(() => f.focus({preventScroll: true}), 300); } return; }
    if(t.matches('[data-mqlf="m"]')){ const o = mqLineOf(t); if(!o) return; o.x.m = v; mqSoon(MQ_E, o.id); qtRender(); return; }
    if(t.matches('[data-mqlf="p"]')){ qtRender(); return; }
    if(t.matches('[data-mqpk]') && mq.pk && t.dataset.mqpk !== 'x'){ mq.pk[t.dataset.mqpk] = v; qtRender(); return; }
    if(t.matches('[data-mqef="t"]')){ const id = t.closest('[data-mqel]').dataset.mqel, e0 = mq.b.get(id); e0.t = v; if(v !== 'wall') delete e0.op; mqSoon(MQ_B, id); qtRender(); return; }
    if(t.matches('[data-mqnf="t"], [data-mqnf="z"], [data-mqnf="s"]')){ mqReadDraft(); qtRender(); return; }
    if(t.matches('[data-mqof="k"]')){ const id = t.closest('[data-mqops]').dataset.mqops, e0 = mq.b.get(id), o = e0.op[+t.closest('[data-mqo]').dataset.mqo]; if(v){ o.k = v; delete o.w; delete o.h; const T = mq.o.get(v); if(T && !o.n) o.n = T.n || ''; } else delete o.k; mqSoon(MQ_B, id); qtRender(); return; }
    if(t.matches('[data-mqotf="t"]')){ const c = t.closest('[data-mqot]').dataset.mqot; mq.o.get(c).t = v; mqSoon(MQ_O, c); return; }
    if(t.matches('[data-mqitf="u"]')){ const d = mq.d.get(mq.ds), it = d.it[+t.closest('[data-mqit]').dataset.mqit]; it.u = v; mqSoon(MQ_D, mq.ds); return; }
    if(t.matches('[data-mqimp]') && v){ let L = []; try{ L = cbhOf(v) || []; }catch(er){} if(!L.length){ showDialog('warn', 'جدول بها خالی است', 'این قرارداد هنوز جدول بها ندارد.'); t.value = ''; return; }
      mqAddItems(L.map(x => ({c: x.c, n: x.n, u: x.u, p: x.p}))); return; }
    if(t.matches('[data-mqw="d"], [data-mqw="ct"]')){ const w = mq.w.get(mq.ws); w[t.dataset.mqw] = v; if(t.dataset.mqw === 'd') w.q = {}; mqSoon(MQ_W, mq.ws); qtRender(); return; }
    if(t.matches('[data-mqw="no"], [data-mqw="dt"], [data-mqw="pt"]')){ qtRender(); return; }
    if(t.matches('[data-mqms]')){ mq.ms = v; qtRender(); return; }
  });
  /* صفحه‌کلید: Enter خانهٔ بعد؛ آخرین خانهٔ سطر تازه ثبت می‌کند */
  document.addEventListener('keydown', async e => {
    if(e.key !== 'Enter' || !e.target.closest || !e.target.closest('#qtArea') || e.isComposing) return;
    const t = e.target, row = t.closest('.mq-tr, .mq-opr, .mq-mtr'); if(!row || t.tagName === 'BUTTON') return;
    e.preventDefault();
    const L = Array.from(row.querySelectorAll('input:not([readonly]), select:not([disabled])')), i = L.indexOf(t);
    if(row.matches('[data-mqnew]') && (t.dataset.mqnf === 'h' || i === L.length - 1)){ await mqAddEl(mqReadDraft(), 'l'); return; }
    if(row.matches('[data-mqitnew]') && i === L.length - 1){ mqAddItems([mqReadItNew()]); return; }
    if(i < L.length - 1){ L[i + 1].focus(); try{ L[i + 1].select(); }catch(er){} return; }
    if(row.matches('[data-mql]')){ const s = row.closest('[data-mqrec]'), b = s && s.querySelector('[data-mqladd="' + (row.classList.contains('k-s') ? 's' : 'm') + '"]'); if(b) b.click(); return; }
    const nx = row.nextElementSibling && row.nextElementSibling.querySelector('input:not([readonly])'); if(nx) nx.focus();
  });
  /* چسباندن چند سطر متره از اکسل: شرح، جهت، تعداد، طول، عرض، ارتفاع (یا برای آهن: شرح، پروفیل، تعداد، طول) */
  document.addEventListener('paste', e => {
    const t = e.target; if(!t.closest || !t.closest('#qtArea [data-mqrec] [data-mql]')) return;
    const tx = (e.clipboardData && e.clipboardData.getData('text')) || ''; if(tx.indexOf('\t') === -1 && tx.trim().indexOf('\n') === -1) return;
    const o = mqRecOf(t); if(!o || !o.r) return; e.preventDefault();
    const u = mqRecU(o.r), W = mqIsW(u), num = v => /^[\d٠-٩۰-۹.,٬\/\s-]+$/.test(v || '');
    const rows = tx.split(/\r?\n/).map(l => l.split('\t').map(c => c.trim())).filter(c => c.some(Boolean));
    let n = 0; rows.forEach(c => { let ln;
      if(W){ const [d, pf, q, l] = c; ln = {k: 's', n: d || '', p: toEn(pf || '').replace(/[xX*]/g, '×'), q: qtNum(q) || 1, l: qtNum(l) || ''}; }
      else { let d = c[0], dr = '', rest = c.slice(1); if(rest.length && !num(rest[0])){ dr = rest[0]; rest = rest.slice(1); } const [q, l, w, h] = rest;
        ln = {k: 'm', n: d || '', q: qtNum(q) || 1}; if(dr) ln.dr = dr; if(mqHas(l)) ln.l = qtNum(l); if(mqHas(w)) ln.w = qtNum(w); if(mqHas(h)) ln.h = qtNum(h); }
      Object.keys(ln).forEach(k => { if(ln[k] === '') delete ln[k]; }); o.r.ln.push(ln); n++; });
    o.r.ln = o.r.ln.filter(x => x.k !== 'm' || x.n || mqHas(x.l) || mqHas(x.w) || mqHas(x.h) || x.sg);
    mqSoon(MQ_E, o.id); qtRender(); try{ shrToast(toFa(n) + ' سطر از اکسل اضافه شد'); }catch(er){}
  });
  /* چسباندن از اکسل: داده پایه (کد، نوع، شرح، تعداد، طول، عرض، ارتفاع) و فهرست بها (کد، شرح، واحد، بها) */
  document.addEventListener('paste', async e => {
    const t = e.target; if(!t.closest || !t.closest('#qtArea [data-mqnew], #qtArea [data-mqitnew]')) return;
    const tx = (e.clipboardData && e.clipboardData.getData('text')) || ''; if(tx.indexOf('\t') === -1 && tx.trim().indexOf('\n') === -1) return;
    e.preventDefault();
    const rows = tx.split(/\r?\n/).map(l => l.split('\t').map(c => c.trim())).filter(c => c.some(Boolean));
    const num = v => /^[\d٠-٩۰-۹.,٬\/\s-]+$/.test(v || '');
    if(t.closest('[data-mqitnew]')){ mqAddItems(rows.map(c => c.length >= 4 ? {c: c[0], n: c[1], u: c[2], p: c[3]} : c.length === 3 ? (num(c[2]) ? {n: c[0], u: c[1], p: c[2]} : {c: c[0], n: c[1], u: c[2]}) : {n: c[0], p: num(c[1]) ? c[1] : ''})); return; }
    const TY = Object.assign({}, ...Object.keys(MQ_T).map(k => ({[MQ_T[k]]: k, [k]: k})), {'دیوار': 'wall', 'سقف': 'slab', 'کف': 'floor'});
    const L = mq.loc, ids = [];
    rows.forEach(c => { let [cd, ty, n, q, l, w, h] = c; if(num(ty)){ [cd, n, q, l, w, h] = c; ty = ''; } const tt = TY[String(ty || '').trim()] || mq.dr.t || 'wall';
      if(!(qtNum(l) > 0)) return; const o = {t: tt, c: toEn(cd || '') || mqNextCode(tt, L.f), f: L.f, q: qtNum(q) || 1, l: qtNum(l)}; if(L.z) o.z = L.z; if(L.s) o.s = L.s; if(n) o.n = n; if(qtNum(w)) o.w = qtNum(w); if(qtNum(h)) o.h = qtNum(h);
      const id = mqNid('b'); mq.b.set(id, o); ids.push(id); });
    if(!ids.length){ showDialog('warn', 'چیزی خوانده نشد', 'ستون‌ها: کد، نوع، شرح، تعداد، طول، عرض، ارتفاع.'); return; }
    qtRender(); try{ await mqSaveMany(MQ_B, ids); shrToast(toFa(ids.length) + ' ردیف از اکسل اضافه شد'); }catch(err){ showDialog('err', 'ثبت کامل نشد', friendlyErr(err)); }
  });

  /* ====== اکسل و ارسال ====== */
  function mqXls(kind){
    if(typeof XLSX === 'undefined'){ showDialog('warn', 'کمی صبر کنید', 'ابزار اکسل هنوز بارگذاری نشده؛ چند ثانیه بعد دوباره بزنید.'); return; }
    const wb = XLSX.utils.book_new(), stamp = toFa(todayShamsi()).replace(/\//g, '-'); let A, nm, fn;
    if(kind === 'base'){ nm = 'داده پایه'; fn = 'داده پایه متره - ' + mqLocLb(mq.loc);
      A = [['کد', 'نوع', 'طبقه', 'واحد/محل', 'محل جزء', 'شرح', 'تعداد', 'طول', 'عرض/ضخامت', 'ارتفاع', 'سطح', 'کسورات', 'خالص', 'حجم', 'بازشوها']];
      mqSortEls(mqElsUnder(mq.loc)).forEach(e => { const g = mqGeo(e); A.push([e.c || '', MQ_T[e.t] || '', mqFl(e.f), e.z || '', e.s || '', e.n || '', qtNum(e.q) || 1, qtNum(e.l) || '', qtNum(e.w) || '', qtNum(e.h) || '', +g.a.toFixed(2), +g.d.toFixed(2), +g.na.toFixed(2), +g.v.toFixed(3),
        (e.op || []).map(o => { const d = mqOpDim(o); return (o.k || o.n || 'بازشو') + ' ' + d.w + '×' + d.h + ' ×' + (o.q || 1); }).join('، ')]); }); }
    else if(kind === 'stm'){ const w = mq.w.get(mq.ws); if(!w) return; const d = mq.d.get(w.d) || {}; nm = 'صورت وضعیت'; fn = 'صورت وضعیت ' + (w.no || '') + ' ' + (d.n || '');
      A = [['کد', 'شرح ردیف', 'محل', 'واحد', 'برآورد', 'قبلی', 'این دوره', 'تا کنون', 'درصد', 'بهای واحد', 'مبلغ این دوره', 'مبلغ تا کنون']];
      (d.it || []).forEach(it => mqRecs(w.d, {}).filter(r => String(r.i) === String(it.c)).forEach(r => { const est = mqRecQ(r), pv = mqPrev(w, r.id), cur = qtNum((w.q || {})[r.id]), p = mqPrice(w.d, it.c, w.ct);
        A.push([it.c, it.n, mqLocLb(r), qtU(it.u), +est.toFixed(3), +pv.toFixed(3), +cur.toFixed(3), +(pv + cur).toFixed(3), est ? Math.round((pv + cur) / est * 100) : 0, p || '', Math.round(cur * p), Math.round((pv + cur) * p)]); }));
      const T = mqWTot(w); A.push(['', 'جمع', '', '', '', '', '', '', '', '', Math.round(T.a), Math.round(T.c)]); }
    else if(kind === 'mat'){ nm = 'مصالح'; fn = 'مصالح متره'; const T = new Map();
      mqMatRows().forEach(x => { const L = (x.it.mt && x.it.mt.length) ? x.it.mt : mqDefMt(x.it.n, (mq.d.get(x.d) || {}).n) || []; L.forEach(m => { const k = m.n + '¦' + qtU(m.u); const o = T.get(k) || {n: m.n, u: qtU(m.u), q: 0}; o.q += x.q * qtNum(m.r) * (1 + qtNum(m.wp) / 100); T.set(k, o); }); });
      A = [['مصالح', 'مقدار', 'واحد']].concat(Array.from(T.values()).map(o => [o.n, +o.q.toFixed(2), o.u])); }
    const ws = XLSX.utils.aoa_to_sheet(A); ws['!views'] = [{RTL: true}]; XLSX.utils.book_append_sheet(wb, ws, nm); wb.Workbook = {Views: [{RTL: true}]};
    XLSX.writeFile(wb, fn.replace(/[\\\/:*?"<>|]/g, '-') + ' - ' + stamp + '.xlsx');
  }
  async function mqSend(btn){
    const w = mq.w.get(mq.ws); if(!w) return; const d = mq.d.get(w.d) || {};
    if(!window.ibSubmit){ showDialog('err', 'ارسال نشد', 'بخش دریافتی هنوز آماده نیست؛ چند لحظه بعد دوباره بزنید.'); return; }
    const r0 = mqContracts().find(x => String(pick(x, AD.id)) === String(w.ct)), party = w.pt || (r0 ? (function(){ try{ return ctrRawParty(r0); }catch(e){ return pick(r0, AD.cParty); } })() : '');
    const T = mqWTot(w), lines = [];
    (d.it || []).forEach(it => { let q = 0; mqRecs(w.d, {}).filter(r => String(r.i) === String(it.c)).forEach(r => { q += qtNum((w.q || {})[r.id]); }); if(q){ const p = mqPrice(w.d, it.c, w.ct); lines.push('• ' + mqItLb(it) + ': ' + qtFmt(q) + ' ' + qtU(it.u) + (p ? ' × ' + qtMoney(p) + ' = ' + qtMoney(q * p) + ' ریال' : '')); } });
    if(!lines.length){ showDialog('warn', 'مقداری نیست', 'مقدار این دوره را برای ردیف‌ها بنویسید.'); return; }
    btn.disabled = true;
    try{ await window.ibSubmit({t: 'statement', ti: 'صورت وضعیت ' + toFa(w.no || '') + ' — ' + (d.n || '') + (w.ti ? ' — ' + w.ti : ''), party, d: todayShamsi(), amt: String(Math.round(T.a)),
        desc: 'متره و برآورد — ' + (d.n || '') + ' (این دوره):\n' + lines.join('\n') + '\nجمع این دوره: ' + qtMoney(T.a) + ' ریال · تا کنون: ' + qtMoney(T.c) + ' ریال', r: r0 ? [{k: 'contract', id: String(w.ct), t: mqCtLb(r0)}] : []});
      showDialog('ok', 'ارسال شد', 'در «دریافتی» امور قراردادی دیده می‌شود.'); }
    catch(err){ showDialog('err', 'ارسال نشد', friendlyErr(err)); }
    btn.disabled = false;
  }
  /* خلاصهٔ داده پایهٔ یک واحد برای کارت واحد */
  window.mqUnitHtml = (fk, u) => {
    const L = mqElsUnder({f: fk, z: u}); if(!L.length) return '';
    let na = 0, sa = 0, no = 0; L.forEach(e => { const g = mqGeo(e); if(e.t === 'wall'){ na += g.na; no += (e.op || []).length; } else if(e.t === 'slab' || e.t === 'floor') sa += g.a; });
    return '<div class="uc-sec"><div class="uc-sh">متره (داده پایه)<em>' + toFa(L.length) + ' ردیف</em></div><div class="mq-kpi sm">'
      + '<div><span>دیوار خالص</span><b>' + qtFmt(na) + ' m²</b></div><div><span>سقف و کف</span><b>' + qtFmt(sa) + ' m²</b></div><div><span>بازشو</span><b>' + toFa(no) + '</b></div></div></div>';
  };
