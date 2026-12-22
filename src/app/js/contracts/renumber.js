  /* ====== عوض شدن شمارهٔ قرارداد ======
     داده‌های جانبی قرارداد با شمارهٔ قرارداد کلید خورده‌اند: اتمام و جریمه، جدول بها (اصل و الحاقیه‌ها)، مشخصات الحاقیه‌ها،
     شرایط (حسن انجام کار، پیش‌پرداخت) و مبالغ صورت وضعیت‌ها؛ ردیف‌های الحاقیه و صورت وضعیت‌ها هم شمارهٔ قرارداد را دارند.
     ۱) پیش از ذخیره: اگر شمارهٔ تازه مال قرارداد دیگری است، ذخیره رد می‌شود (وگرنه داده‌های دو قرارداد قاطی می‌شوند).
     ۲) فرم‌ها داده‌های جانبی را با کلید فعلی (شمارهٔ قدیم) ذخیره می‌کنند.
     ۳) بعد از ذخیرهٔ موفق ردیف، همه‌چیز یک‌جا به کلید تازه می‌رود: اول نوشتن در کلید تازه، بعد پاک کردن قدیمی (بی از دست رفتن داده). */
  window.ctNoTaken = (id, oldNo, newNo) => {
    const k = window.cendKeyOfNo(newNo); if(!k || k === window.cendKeyOfNo(oldNo)) return null;
    return cctRows().find(r => cctNoK(r) === k && String(pick(r, AD.id) || '') !== String(id || '')) || null;
  };
  async function ctKeyMove(oldK, newK){
    if(!oldK || !newK || oldK === newK) return;
    try{ await cendLoad(); }catch(e){} try{ await cbhLoad(); }catch(e){} try{ await amdLoad(); }catch(e){}
    const sub = k => k === oldK || k.indexOf(oldK + '#A') === 0, to = k => newK + k.slice(oldK.length);
    if(cendCfg.has(oldK)){ await cendSave(newK, cendCfg.get(oldK)); await cendSave(oldK, null); }
    for(const k of Array.from(cbh.keys()).filter(sub)){ await cbhSave(to(k), cbh.get(k)); await cbhSave(k, []); }
    for(const k of Array.from(amdMeta.keys()).filter(sub)){ await amdSave(to(k), amdMeta.get(k)); await amdSave(k, null); }
  }
  window.ctRenameApply = async (id, o, n) => {
    const main = cctRows().find(r => String(pick(r, AD.id) || '') === String(id)); if(main && cctAddV(main)) return;
    const oK = window.cendKeyOfNo(o.no), nK = window.cendKeyOfNo(n.no);
    const sameNo = oK === nK, sameT = normName(String(o.t || '')) === normName(String(n.t || ''));
    if(sameNo && (oK || sameT)) return;
    await ctKeyMove(oK || ('#' + id), nK || ('#' + id));
    try{ if(window.sfKeyMove) await window.sfKeyMove(sfCKey(o.no, o.t), sfCKey(n.no, n.t)); }catch(e){}
    /* ردیف‌های همان قرارداد: الحاقیه‌ها و صورت وضعیت‌ها */
    const ups = [];
    (adminAll || []).forEach(a => { const r = a.row; if(!r || (a.kind === 'contract' && String(pick(r, AD.id) || '') === String(id))) return;
      if(a.kind === 'contract' && oK && !sameNo && cctNoK(r) === oK) ups.push([a.kind, r, {'شماره قرارداد': n.no}]);
      if(a.kind === 'statement'){ const sk = window.cendKeyOfNo(pick(r, AD.sCno));
        if(oK && !sameNo && sk === oK) ups.push([a.kind, r, {'شماره قرارداد': n.no}]);
        else if(!oK && !sk && !sameT && normName(String(pick(r, AD.sName) || '')) === normName(String(o.t || ''))) ups.push([a.kind, r, {'نام قرارداد': n.t}]); } });
    for(const [kind, r, v] of ups){ try{ if(await sendAction({action: 'update', target: kind, id: pick(r, AD.id), values: v})) Object.keys(v).forEach(k => setCell(r, k, v[k])); }catch(e){} }
    try{ clearNetCache(); }catch(e){}
  };
  function cbhHtml(r){
    /* فرم ثبت تازه (بی شناسه): جدول با کلید موقت و بی دکمهٔ ثبت؛ با ثبت خود قرارداد ذخیره می‌شود */
    const isNew = !!(r && r.__new);
    const isA = !!(r && !r.__k && !isNew && pick(r, AD.id) && cctAddV(r));
    const k = isNew ? '__new' : ((r && r.__k) || (isA ? cendKey(r) + '#A' + cctAddV(r) : cendKey(r))), ed = can('write.adm');
    /* ردیف‌ها به ترتیب گروه: تأمین، اجرا، بدون تفکیک (ردیف‌های قدیمی) — شمارهٔ data-cbhi همان جای ردیف در همین ترتیب است */
    const L = cbhGroup(isNew ? (r.__rows || []) : (cbh.get(k) || []));
    const ro = ed ? '' : ' readonly', fmt = v => v ? toFa(Math.round(v).toLocaleString('en-US')) : '—', amt = x => (cbhMoney(x.p) || 0) * (cbhMoney(x.q) || 0);
    const tot = L.reduce((t, x) => t + amt(x), 0);
    const row = (x, i) => '<div class="cbh-r" data-cbhi="' + i + '" data-cbht="' + (x.t || '') + '"><input type="text" data-cbh="c" value="' + esc(x.c ? toFa(x.c) : '') + '" placeholder="۰۱"' + ro + '>'
      + '<input type="text" data-cbh="n" value="' + esc(x.n || '') + '" placeholder="' + (x.t === 's' ? 'مثلاً رنگ اپوکسی' : 'مثلاً اجرای رنگ اپوکسی') + '" list="qtItList" title="' + esc(x.n || '') + '"' + ro + '>'
      + '<input type="text" data-cbh="u" value="' + esc(x.u || '') + '" placeholder="m²" list="cbhUList"' + ro + '>'
      + '<input type="text" inputmode="numeric" class="money-in" data-cbh="p" value="' + esc(x.p ? toFa(Math.round(cbhMoney(x.p)).toLocaleString('en-US')) : '') + '" placeholder="ریال"' + ro + '>'
      + '<input type="text" inputmode="decimal" data-cbh="q" value="' + esc(x.q !== '' && x.q != null ? toFa(x.q) : '') + '" placeholder="مقدار"' + ro + '>'
      + '<output class="cbh-sum">' + fmt(amt(x)) + '</output>'
      + (ed ? '<span class="cbh-ra"><button type="button" class="cbh-sw" data-cbhsw="' + i + '" title="' + (x.t === 's' ? 'انتقال به جدول اجرا' : 'انتقال به جدول تأمین') + '" aria-label="' + (x.t === 's' ? 'انتقال به جدول اجرا' : 'انتقال به جدول تأمین') + '">' + CBH_IC.sw + '</button><button type="button" class="sp-x" data-cbhrm="' + i + '" aria-label="حذف ردیف">×</button></span>' : '<span></span>') + '</div>';
    let ix = 0;
    const sec = t => { const R = L.filter(x => (x.t || '') === t); if(t === '' && !R.length) return ''; const sub = R.reduce((a, x) => a + amt(x), 0);
      return '<div class="cbh-g' + (t ? '' : ' lg') + '" data-cbhg="' + t + '"><span class="cbh-gt0"><b>' + CBH_TY_T[t] + '</b><small>' + toFa(R.length) + ' ردیف · ' + CBH_TY_S[t] + '</small></span>'
        + (t ? '<output class="cbh-gs" data-cbhgs="' + t + '">' + fmt(sub) + '</output>' : (ed ? '<span class="cbh-mv"><button type="button" data-cbhall="s">همه به تأمین</button><button type="button" data-cbhall="i">همه به اجرا</button></span>' : ''))
        + '</div>'
        + R.map(x => row(x, ix++)).join('')
        + (ed && t ? '<button type="button" class="cbh-add" data-cbhadd="' + t + '">+ ردیف ' + CBH_TY[t] + '</button>' : (!R.length ? '<div class="cbh-emp">ردیفی ثبت نشده</div>' : '')); };
    return '<div class="cbh' + (isNew ? ' cbh-new' : '') + '" data-cbhk="' + esc(k) + '"' + (isNew ? ' data-cbhnew="1"' : '') + '><div class="cbh-h"><b>' + (isA || /#A\d+$/.test(k) ? 'تغییرات جدول بها در این الحاقیه' : 'جدول بهای قرارداد') + '</b>'
      + '<em>دو جدول جدا: تأمین (خرید و تحویل مصالح و تجهیزات) و اجرا (دستمزد و عملیات). متره و صورت وضعیت بها را از همین‌جا می‌گیرند. می‌توانید ستون‌ها را از اکسل کپی و در «شرح» بچسبانید.</em></div>'
      + '<div class="cbh-t"><div class="cbh-r cbh-th"><span>کد</span><span>شرح ردیف</span><span>واحد</span><span>بهای واحد (ریال)</span><span>مقدار برآورد</span><span>جمع (ریال)</span><span></span></div>'
      + sec('') + sec('s') + sec('i')
      + '<div class="cbh-r cbh-tot"><span></span><span>جمع کل برآورد</span><span></span><span></span><span></span><output class="cbh-gt">' + fmt(tot) + '</output><span></span></div></div>'
      + '<datalist id="cbhUList">' + ['m²', 'm', 'm³', 'عدد', 'kg', 'ton', 'دستگاه', 'مجموعه'].map(v => '<option value="' + v + '">').join('') + '</datalist>'
      + (ed ? '<div class="cbh-tl"><button type="button" class="cbh-tb" data-cbhxl="1">' + CBH_IC.dl + 'فرم اکسل</button>'
          + '<label class="cbh-tb">' + CBH_IC.up + 'بارگذاری اکسل<input type="file" accept=".xlsx,.xls,.csv" data-cbhup="1" hidden></label>'
          + '<span class="cbh-adj"><span>تعدیل کلی</span><input type="text" inputmode="decimal" data-cbhpct="1" placeholder="۱۰"><i>٪</i><button type="button" data-cbhadj="1">اعمال</button></span></div>' : '')
      + (ed ? '<div class="cbh-a"><span></span>' + (isNew ? '<small class="cbh-nt">با ثبت قرارداد ذخیره می‌شود</small>' : '<button type="button" class="mx-btn pri" data-cbhsave="1">ثبت جدول بها</button>') + '</div>' : '')
      + '</div>';
  }
  function cbhRead(box){
    return Array.from(box.querySelectorAll('[data-cbhi]')).map(row => { const v = n => String((row.querySelector('[data-cbh="' + n + '"]') || {}).value || '').trim();
      const q = toEn(v('q')).replace(/[,٬\s]/g, '').replace('٫', '.'); return Object.assign({c: toEn(v('c')), n: v('n'), u: v('u'), p: v('p') ? cbhMoney(v('p')) : ''}, q !== '' && isFinite(+q) ? {q: +q} : {}, row.dataset.cbht ? {t: row.dataset.cbht} : {}); }).filter(x => x.n || x.c || x.p);
  }
  function cbhReadAll(box){
    return Array.from(box.querySelectorAll('[data-cbhi]')).map(row => { const v = n => String((row.querySelector('[data-cbh="' + n + '"]') || {}).value || '').trim();
      const q = toEn(v('q')).replace(/[,٬\s]/g, '').replace('٫', '.'); return Object.assign({c: toEn(v('c')), n: v('n'), u: v('u'), p: v('p') ? cbhMoney(v('p')) : ''}, q !== '' && isFinite(+q) ? {q: +q} : {}, row.dataset.cbht ? {t: row.dataset.cbht} : {}); });
  }
  /* جمع هر ردیف، جمع هر جدول و جمع کل، هم‌زمان با تایپ */
  function cbhTotals(box){
    let gt = 0; const G = {s: 0, i: 0}, fmt = v => v ? toFa(Math.round(v).toLocaleString('en-US')) : '—';
    box.querySelectorAll('[data-cbhi]').forEach(row => { const p = cbhMoney((row.querySelector('[data-cbh="p"]') || {}).value), q = cbhMoney((row.querySelector('[data-cbh="q"]') || {}).value), o = row.querySelector('.cbh-sum');
      const v = p && q ? p * q : 0; gt += v; if(G[row.dataset.cbht] != null) G[row.dataset.cbht] += v; if(o) o.textContent = fmt(v); });
    box.querySelectorAll('[data-cbhgs]').forEach(o => { o.textContent = fmt(G[o.dataset.cbhgs]); });
    const g = box.querySelector('.cbh-gt'); if(g) g.textContent = fmt(gt);
    return gt;
  }
  function cbhPaint(box, L){
    const k = box.dataset.cbhk; if(!k) return;
    if(box.dataset.cbhnew){ const tmp = document.createElement('div'); tmp.innerHTML = cbhHtml({__new: 1, __rows: L}); const nb = tmp.firstChild; box.replaceWith(nb); cbhSyncAmt(nb); return; }
    const keep = cbh.get(k); cbh.set(k, L); const tmp = document.createElement('div'); tmp.innerHTML = cbhHtml({__k: k}); if(keep) cbh.set(k, keep); else cbh.delete(k);
    box.replaceWith(tmp.firstChild);
  }
  document.addEventListener('click', async e => {
    const box = e.target.closest && e.target.closest('.cbh'); if(!box) return;
    /* ردیف خالی تازه در همان جدول (تأمین یا اجرا)؛ ردیف خالی در خواندن نادیده گرفته می‌شود، پس جدا نگه داشته و دوباره افزوده می‌شود */
    const ad = e.target.closest('[data-cbhadd]'); if(ad){ const t = ad.dataset.cbhadd, L = cbhRead(box); L.push({t, c: '', n: '', u: '', p: ''}); const k = box.dataset.cbhk; cbhPaint(box, L);
      const nb = Array.from(document.querySelectorAll('.cbh')).find(b => b.dataset.cbhk === k) || document; const N = nb.querySelectorAll('[data-cbht="' + t + '"] [data-cbh="n"]'); if(N.length) N[N.length - 1].focus(); return; }
    const sw = e.target.closest('[data-cbhsw]'); if(sw){ const row = sw.closest('[data-cbhi]'), L = cbhReadAll(box), i = Array.from(box.querySelectorAll('[data-cbhi]')).indexOf(row); if(L[i]){ L[i].t = L[i].t === 's' ? 'i' : 's'; cbhPaint(box, L.filter(x => x.n || x.c || x.p)); } return; }
    const al = e.target.closest('[data-cbhall]'); if(al){ const L = cbhRead(box).map(x => x.t ? x : Object.assign({}, x, {t: al.dataset.cbhall})); cbhPaint(box, L); return; }
    const rm = e.target.closest('[data-cbhrm]'); if(rm){ const row = rm.closest('[data-cbhi]'); if(row) row.remove(); cbhTotals(box); return; }
    const sv = e.target.closest('[data-cbhsave]'); if(sv){
      sv.disabled = true; const L = cbhRead(box);
      try{ await cbhSave(box.dataset.cbhk, L); try{ shrToast('جدول بها ثبت شد · ' + toFa(L.length) + ' ردیف'); }catch(er){} try{ window.qtRender && document.getElementById('qtBody') && qtRender(); }catch(er){} }
      catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); }
      sv.disabled = false; return;
    }
  });
  /* جمع هر ردیف و جمع کل برآورد، هم‌زمان با تایپ */
  document.addEventListener('input', e => { const inp = e.target.closest && e.target.closest('.cbh [data-cbh="p"], .cbh [data-cbh="q"]'); if(!inp) return;
    const box = inp.closest('.cbh'), gt = cbhTotals(box); cbhSyncAmt(box, gt);
    /* پیش‌پرداخت بر یک بخش: پایهٔ درصد همان جمع جدول است */
    try{ const root = box.closest('.af, .ab-admf, form') || document; root.querySelectorAll('.cadv').forEach(b => window.cadvSync && window.cadvSync(b, 'amt')); }catch(er){} });
  /* مبلغ قرارداد از جمع جدول بها (اگر مبلغ را خود کاربر ننوشته باشد) */
  function cbhSyncAmt(box, gt){
    try{
      if(box.dataset.cbhk && /#A\d+$/.test(box.dataset.cbhk)) return;
      if(gt == null) gt = cbhRead(box).reduce((t, x) => t + (cbhMoney(x.p) || 0) * (cbhMoney(x.q) || 0), 0);
      const f = box.closest('.cct-full, .ctdk-form, .cct-ed, form, .modal, .adm-form, .nx-form, #panelAdmin') || document; if(!gt) return;
      const a = f.querySelector('.a-cAmount, [data-cck="amt"]'); if(!a) return;
      if(a.value.trim() && a.dataset.cbhAuto !== '1') return;
      a.value = toFa(Math.round(gt).toLocaleString('en-US')); a.dataset.cbhAuto = '1'; a.title = 'از جمع جدول بها';
      a.dispatchEvent(new Event('input', {bubbles: true})); a.dataset.cbhAuto = '1';
    }catch(e){}
  }
  window.cbhSyncAmt = cbhSyncAmt;
  document.addEventListener('input', e => { const a = e.target; if(a && a.matches && a.matches('.a-cAmount, [data-cck="amt"]') && e.isTrusted) a.dataset.cbhAuto = ''; }, true);
  window.cbhSaveKey = cbhSave;
  /* چسباندن چند ردیف از اکسل: «کد ⇥ شرح ⇥ واحد ⇥ بها» یا «شرح ⇥ واحد ⇥ بها» */
  document.addEventListener('paste', e => {
    const inp = e.target.closest && e.target.closest('.cbh [data-cbh]'); if(!inp) return;
    const tx = (e.clipboardData && e.clipboardData.getData('text')) || ''; if(tx.indexOf('\t') === -1 && tx.trim().indexOf('\n') === -1) return;
    e.preventDefault();
    const box = inp.closest('.cbh'), L = cbhRead(box), ty = (inp.closest('[data-cbht]') || {dataset: {}}).dataset.cbht || '', n0 = L.length;
    tx.split(/\r?\n/).map(l => l.split('\t').map(c => c.trim())).filter(c => c.some(Boolean)).forEach(c => {
      const num = v => /^[\d٠-٩۰-۹,٬.\s]+$/.test(v || '');
      if(c.length >= 4) L.push({c: toEn(c[0]), n: c[1], u: c[2], p: cbhMoney(c[3])});
      else if(c.length === 3) L.push(num(c[2]) ? {c: '', n: c[0], u: c[1], p: cbhMoney(c[2])} : {c: toEn(c[0]), n: c[1], u: c[2], p: ''});
      else L.push({c: '', n: c[0], u: '', p: num(c[1]) ? cbhMoney(c[1]) : ''});
    });
    if(ty) L.slice(n0).forEach(x => { x.t = ty; });
    cbhPaint(box, L);
  });
