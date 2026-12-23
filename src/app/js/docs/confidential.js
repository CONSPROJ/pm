  /* ====== سند محرمانه ======
     سند محرمانه را فقط این‌ها می‌بینند: مسئول، تهیه‌کننده، پیگیر و بررسی‌کنندهٔ همان سند؛ کسانی که نامشان برای همین سند انتخاب شده؛ و هر کس اجازهٔ «دیدن اسناد محرمانه» (doc.secret) دارد.
     ذخیره: lists «سند محرمانه» → «نوع:شناسه¦{see:[نام‌ها], by, at}»؛ صورتجلسه یک‌جا برای همهٔ بندهای همان جلسه. همین قاعده روی سرور: confidential_docs.sql */
  const SCD_K = 'سند محرمانه', SCD = new Map();
  const SCD_MY = new Map();
  window.scdLoad = lists => { SCD.clear(); ((lists && lists[SCD_K]) || []).forEach(v => { const s = String(v), i = s.indexOf('¦'); if(i < 1) return; try{ SCD.set(s.slice(0, i), JSON.parse(s.slice(i + 1)) || {}); }catch(e){} });
    /* بسته‌ای که پیش از ثبت همین کاربر درخواست شده و دیر رسیده، ثبت تازهٔ او را برنمی‌گرداند */
    SCD_MY.forEach((v, k) => { if(Date.now() - v.at > 20000) SCD_MY.delete(k); else v.o ? SCD.set(k, v.o) : SCD.delete(k); }); };
  const scdKey = (kind, r) => { const id = String((kind === 'minute' && pick(r, AD.mId)) || pick(r, AD.id) || ''); return id ? kind + ':' + id : ''; };
  const scdOf = (kind, r) => SCD.size && r ? SCD.get(scdKey(kind, r)) || null : null;
  /* کسانی که کارشان با خود این سند است */
  const scdOwn = r => [pick(r, AD.mOwner), pick(r, AD.eng), pick(r, AD.mFollow)].concat(reviewersOf(r)).flatMap(v => String(v || '').split(/[|،,]/)).map(x => x.trim()).filter(Boolean);
  function scdOk(kind, r, who){ const s = scdOf(kind, r); if(!s) return true; const n = who || activeUserName(), k = nameKey(n || ''); if(!k) return false;
    return (s.see || []).concat(scdOwn(r)).some(x => nameKey(x) === k) || (who ? canUser(n, 'doc.secret') : can('doc.secret')); }
  window.scdOk = scdOk;
  /* بستهٔ داده پیش از هر صفحه و گزارش از سندی که این کاربر نباید ببیند پاک می‌شود */
  const scdBundle = b => { const A = b && b.admin; if(A && SCD.size) DOC_LISTS.forEach(([l, kind]) => { if(Array.isArray(A[l])) A[l] = A[l].filter(r => scdOk(kind, r)); }); return b; };
  /* بخش «قابل مشاهده برای» در جزئیات سند محرمانه */
  function scdHtml(kind, r){ const s = scdOf(kind, r), own = new Set(scdOwn(r).map(nameKey)), L = Array.from(new Map(scdOwn(r).concat(s.see || []).map(n => [nameKey(n), n])).values()), all = accPeople().filter(n => canUser(n, 'doc.secret') && !L.some(x => nameKey(x) === nameKey(n)));
    return '<div class="dsh-h"><b class="scd-t">' + SCD_I + 'محرمانه، فقط برای</b>' + (can('doc.secret') ? '<button type="button" class="dsh-b" data-scd="' + esc(kind + ':' + pick(r, AD.id)) + '">تغییر</button>' : '') + '</div>'
      + '<div class="dsh-l">' + L.map(n => '<span class="dsh-c ' + (own.has(nameKey(n)) ? 'own' : 'shr') + '"><i></i>' + esc(n) + '</span>').join('') + '<span class="dsh-c main" title="' + esc(['مدیر سامانه'].concat(all).join('، ')) + '"><i></i>مدیر سامانه' + (all.length ? ' و ' + toFa(all.length) + ' نفر با اجازهٔ اسناد محرمانه' : '') + '</span>' + '</div>'; }
  const SCD_I = '<svg class="xi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  document.addEventListener('click', async e => { const b = e.target.closest && e.target.closest('[data-scd]'); if(!b) return; e.preventDefault(); e.stopPropagation(); if(!can('doc.secret')) return;
    const [kind, id] = b.dataset.scd.split(':'), r = rowMap.get(id, kind); if(!r) return;
    const key = scdKey(kind, r), s = SCD.get(key), own = new Set(scdOwn(r).map(nameKey)), pre = new Set((s ? s.see || [] : kind === 'minute' ? mnAttOf(r) : []).map(nameKey));
    /* انتخاب فقط از کسانی که خود این نوع سند را می‌بینند؛ محرمانه کردن دسترسی تازه نمی‌دهد */
    const P = accPeople().filter(n => own.has(nameKey(n)) || canUser(n, 'doc.' + kind)).map(n => { const o = own.has(nameKey(n)), a = !o && canUser(n, 'doc.secret'); return {n, o, a, on: o || a || pre.has(nameKey(n))}; }).sort((x, y) => y.on - x.on || x.n.localeCompare(y.n, 'fa'));
    const srv = await colProbe('rpc/pm_secret_ok');
    const m = fxModal('scdM', s ? 'سند محرمانه' : 'محرمانه کردن سند', 'فقط کسانی که انتخاب می‌کنید این سند، فایل‌ها و نظرهایش را می‌بینند', '<div class="dsh-m">' + (srv ? '' : '<p class="scd-w">فعلاً سند فقط در صفحه‌های برنامه پنهان می‌شود. برای محافظت روی سرور، فایل confidential_docs.sql باید یک بار اجرا شود.</p>')
      + '<div class="scd-l">' + P.map(x => '<label class="dsh-o' + (x.o || x.a ? ' isr' : '') + '"><input type="checkbox" value="' + esc(x.n) + '"' + (x.on ? ' checked' : '') + (x.o || x.a ? ' disabled' : '') + '><span><b>' + esc(x.n) + '</b><small>' + (x.o ? 'مسئول یا بررسی‌کنندهٔ همین سند' : x.a ? 'اجازهٔ «دیدن اسناد محرمانه» دارد' : esc(roleOf(x.n) || '')) + '</small></span></label>').join('') + '</div><small>کسی که این‌جا نیست، به این نوع سند دسترسی ندارد.</small>'
      + '<div class="dsh-f">' + (s ? '<button type="button" class="mini" data-scdoff="1">برداشتن محرمانه</button>' : '') + '<button type="button" class="mini go" data-scdsave="1">' + (s ? 'ذخیره' : 'محرمانه شود') + '</button></div></div>', false);
    m.addEventListener('click', async ev => { const x = ev.target.closest('[data-scdsave],[data-scdoff]'); if(!x) return; const off = 'scdoff' in x.dataset;
      if(off && !(await askConfirm('برداشتن محرمانه', 'این سند دوباره برای همهٔ کسانی که به این نوع سند دسترسی دارند دیده می‌شود.', 'برداشتن'))) return; x.disabled = true;
      const o = off ? null : {see: Array.from(m.querySelectorAll('input:checked:not(:disabled)')).map(i => i.value), by: activeUserName(), at: Date.now()};
      try{ await fxPut(SCD_K, key, o); }catch(er){ x.disabled = false; showDialog('err', 'ذخیره نشد', friendlyErr(er)); return; }
      SCD_MY.set(key, {o, at: Date.now()}); o ? SCD.set(key, o) : SCD.delete(key); m.remove(); clearNetCache(); shrToast(off ? 'سند دیگر محرمانه نیست' : 'سند محرمانه شد');
      if(o) o.see.filter(n => !pre.has(nameKey(n)) || !s).forEach(n => { try{ nudgeTo(n, kind, 'سندی محرمانه برای شما باز شد', (KIND_LABEL[kind] || 'سند') + ' در «اسناد» پروژه برای شما دیده می‌شود.', id); }catch(er){} });
      docShareRepaint(kind, r); applyAdminFilters(); }); }, true);
