  /* ---------- خروجی ---------- */
  window.dcXlsxReady = () => rcXlsxReady();
  function rcXlsxReady(){
    if(window.XLSX) return Promise.resolve();
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'lib/xlsx-0.18.5.full.min.js'; s.onload = () => res(); s.onerror = () => rej(new Error('کتابخانهٔ اکسل بارگذاری نشد')); document.head.appendChild(s); });
  }
  function rcSheet(t){
    const money = new Set(t.money || []);
    const head = t.head.map((h, i) => money.has(i) ? h + ' (تومان)' : h);
    const body = t.rows.map(r => r.map((v, i) => money.has(i) ? rcToman(v) : (typeof v === 'string' ? toEn(v).match(/^-?\d+(\.\d+)?$/) && !/^0\d/.test(toEn(v)) ? +toEn(v) : v : v)));
    const aoa = [[t.t], [], head].concat(body);
    if(t.sum && body.length){ const s = head.map((h, i) => money.has(i) ? body.reduce((a, r) => a + (+r[i] || 0), 0) : ''); s[0] = 'جمع'; aoa.push(s); }
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws['!cols'] = head.map((h, i) => ({wch: Math.min(48, Math.max(10, String(h).length + 2, ...t.rows.slice(0, 200).map(r => String(r[i] == null ? '' : r[i]).length + 2)))}));
    ws['!merges'] = [{s: {r: 0, c: 0}, e: {r: 0, c: Math.max(0, head.length - 1)}}];
    return ws;
  }
  async function rcXls(m){
    if(!xlOk()){ xlNo(); return; }
    await rcXlsxReady();
    const wb = XLSX.utils.book_new(); wb.Workbook = {Views: [{RTL: true}]};
    const pj = (function(){ try{ return pjCur() || {}; }catch(e){ return {}; } })();
    const sumA = [[m.title], [pj.name ? 'پروژه: ' + pj.name : ''], ['تاریخ تهیه: ' + toFa(todayShamsi()) + ' · تهیه: ' + (activeUserName() || '')], [m.sub || ''], [], ['شاخص', 'مقدار']].concat(m.kpi.map(k => [k[0], k[1]]));
    const s0 = XLSX.utils.aoa_to_sheet(sumA); s0['!cols'] = [{wch: 44}, {wch: 26}]; XLSX.utils.book_append_sheet(wb, s0, 'خلاصه');
    const used = new Set(['خلاصه']);
    m.tables.forEach(t => { let n = String(t.t).replace(/[\\\/\?\*\[\]:]/g, ' ').slice(0, 28).trim() || 'برگه'; let k = 2; while(used.has(n)) n = n.slice(0, 25) + ' ' + toFa(k++); used.add(n); XLSX.utils.book_append_sheet(wb, rcSheet(t), n); });
    const g = XLSX.utils.aoa_to_sheet([['راهنما'], ['این فایل از «مرکز گزارش» سامانهٔ پروژه ساخته شده است.'], ['مبالغ به تومان و به صورت عدد هستند تا بشود جمع و فیلتر کرد.'], ['برگهٔ «خلاصه» شاخص‌های اصلی را دارد؛ هر برگهٔ دیگر یک جدول است و ردیف آخرش جمع مبالغ است.'], ['بازهٔ زمانی: ' + rcPerT()]]); g['!cols'] = [{wch: 90}];
    XLSX.utils.book_append_sheet(wb, g, 'راهنما');
    XLSX.writeFile(wb, m.title.replace(/[\\\/:*?"<>|]/g, ' ') + ' - ' + toEn(todayShamsi()).replace(/\//g, '-') + '.xlsx');
  }
  function rcTableHtml(t){
    const money = new Set(t.money || []);
    if(!t.rows.length) return '<h3>' + esc(t.t) + '</h3><p class="rcp-e">موردی نیست.</p>';
    const sum = t.sum ? '<tr class="sum">' + t.head.map((h, i) => '<td>' + (i === 0 ? 'جمع' : money.has(i) ? rcMoney(t.rows.reduce((a, r) => a + (+r[i] || 0), 0)) : '') + '</td>').join('') + '</tr>' : '';
    return '<h3>' + esc(t.t) + ' <small>' + toFa(t.rows.length) + ' ردیف</small></h3><table class="rcp-t"><thead><tr>' + t.head.map(h => '<th>' + esc(h) + '</th>').join('') + '</tr></thead><tbody>'
      + t.rows.map((r, ri) => '<tr>' + r.map((v, i) => '<td' + (money.has(i) ? ' class="m"' : '') + (t.heat && i ? (function(){ const sc = (5 - ri) * i; return ' style="text-align:center;font-weight:800;background:' + (sc >= 15 ? '#f3c4bd' : sc >= 8 ? '#f8e2b8' : '#d9eedf') + '"'; })() : '') + '>' + (money.has(i) ? rcMoney(v) : esc(typeof v === 'number' ? toFa(v) : String(v == null ? '' : v))) + '</td>').join('') + '</tr>').join('') + sum + '</tbody></table>';
  }
  function rcPdfHtml(m){
    const pj = (function(){ try{ return pjCur() || {}; }catch(e){ return {}; } })();
    return '<section class="rcp"><header class="rcp-h"><div><small>' + esc(pj.name || 'سامانهٔ پروژه') + '</small><h1>' + esc(m.title) + '</h1><p>' + esc(m.sub || '') + '</p></div>'
      + '<div class="rcp-by"><span>تاریخ: ' + esc(toFa(todayShamsi())) + '</span><span>تهیه: ' + esc(activeUserName() || '') + '</span></div></header>'
      + '<div class="rcp-ks">' + m.kpi.map(k => '<div class="rcp-k"><b>' + esc(String(k[1])) + '</b><span>' + esc(k[0]) + '</span></div>').join('') + '</div>'
      + m.tables.map(rcTableHtml).join('') + '<footer class="rcp-f">این گزارش خودکار از سامانهٔ پروژه تهیه شده است.</footer></section>';
  }
  function rcPdf(m){
    const html = rcPdfHtml(m);
    let w = document.getElementById('rcPv'); if(w) w.remove();
    w = document.createElement('div'); w.id = 'rcPv'; w.className = 'modal-bg rc-pv';
    w.innerHTML = '<div class="modal rc-pvm"><div class="rc-pvb"><b>' + esc(m.title) + '</b><span>پیش‌نمایش؛ «چاپ / PDF» را بزنید و در پنجرهٔ چاپ «ذخیره به PDF» را انتخاب کنید</span>'
      + '<button type="button" class="xlh-b pri" data-rcprint>' + RC_I.pdf + 'چاپ / PDF</button><button type="button" class="x" data-rcpvx aria-label="بستن">×</button></div><div class="rc-pvbody">' + html + '</div></div>';
    document.body.appendChild(w);
    w.addEventListener('click', e => {
      if(e.target === w || e.target.closest('[data-rcpvx]')){ w.remove(); return; }
      if(e.target.closest('[data-rcprint]')){ const area = document.getElementById('printArea'); if(!area) return; area.innerHTML = html; const old = document.title; document.title = m.title + ' - ' + toFa(todayShamsi());
        window.addEventListener('afterprint', () => { document.title = old; area.innerHTML = ''; }, {once: true}); window.print(); }
    });
  }
  async function rcRun(k, how, btn){
    const R = RC_LIST.find(x => x.k === k); if(!R || RC.busy) return;
    RC.busy = true; const lab = btn ? btn.innerHTML : ''; if(btn){ btn.disabled = true; btn.innerHTML = '<i class="rc-sp"></i>در حال آماده‌سازی'; }
    try{ await rcEnsure(R.need || {}); if(R.pre) await R.pre(); if(R.reg) await Promise.all(R.reg.map(k => fxList(REGS[k].kind, true))); if(R.wx) await fxList(WXD_K, true).catch(() => null); const m = R.f(); if(!m) throw new Error('هنوز موردی در این بخش ثبت نشده است');
      if(how === 'xls') await rcXls(m); else rcPdf(m); }
    catch(e){ showDialog('err', 'گزارش ساخته نشد', friendlyErr ? friendlyErr(e) : String(e && e.message || e)); }
    finally{ RC.busy = false; if(btn){ btn.disabled = false; btn.innerHTML = lab; } }
  }
  function rcPaint(){
    const m = document.getElementById('rcModal'); if(!m) return;
    const L = RC_LIST.filter(x => rcCan(x.k)), xo = xlOk();
    m.querySelector('.rc-per').innerHTML = RC_PER.map(([v, t]) => '<button type="button" data-rcper="' + v + '" class="' + (RC.per === v ? 'on' : '') + '">' + t + '</button>').join('');
    m.querySelector('.rc-grid').innerHTML = L.length ? L.map(x => '<div class="rc-c' + (x.k === 'debt' || x.k === 'all' ? ' big' : '') + '" style="--c:' + x.c + '"><span class="rc-ic">' + RC_I[x.ic] + '</span><span class="rc-tx"><b>' + x.t + '</b><small>' + x.d + '</small></span>'
      + '<span class="rc-bt"><button type="button" class="rc-b pdf" data-rcgo="' + x.k + '|pdf">' + RC_I.pdf + 'PDF</button>'
      + '<button type="button" class="rc-b xls' + (xo ? '' : ' off') + '" data-rcgo="' + x.k + '|xls" title="' + (xo ? 'اکسل با چند برگه و راهنما' : 'اکسل فقط با اجازهٔ مدیر') + '">' + RC_I.xls + 'اکسل</button></span></div>').join('')
      : '<div class="empty">گزارشی برای دسترسی شما تعریف نشده است.</div>';
    m.querySelector('.rc-note').innerHTML = (function(){ try{ return can('tab.view') ? '<button type="button" class="rc-wk" data-wkrep="1">' + RC_I.pdf + 'گزارش هفتگی آمادهٔ کارفرما (هفتهٔ گذشته)</button>' : ''; }catch(e){ return ''; } })() + (xo ? '' : '<span>خروجی اکسل فعلاً فقط با اجازهٔ مدیر سامانه است؛ PDF برای همه آزاد است.</span>');
  }
  function rcOpen(){
    let m = document.getElementById('rcModal');
    if(!m){ m = document.createElement('div'); m.id = 'rcModal'; m.className = 'modal-bg rc-bg'; m.hidden = true;
      m.innerHTML = '<div class="modal rc-m" role="dialog" aria-modal="true" aria-label="مرکز گزارش"><div class="modal-head rc-h"><span class="rc-hic">' + RC_I.all + '</span><span class="rc-ht"><b>مرکز گزارش و خروجی</b><small>هر گزارش را PDF یا اکسل بگیرید</small></span><button type="button" class="x" data-rcx aria-label="بستن">×</button></div>'
        + '<div class="modal-body rc-body"><div class="rc-bar"><span class="rc-pl">بازهٔ زمانی</span><span class="rc-per" role="radiogroup"></span></div><div class="rc-grid"></div><p class="rc-note"></p></div></div>';
      document.body.appendChild(m);
      m.addEventListener('click', e => {
        if(e.target === m || e.target.closest('[data-rcx]')){ m.hidden = true; return; }
        const p = e.target.closest('[data-rcper]'); if(p){ RC.per = p.dataset.rcper; rcPaint(); return; }
        const g = e.target.closest('[data-rcgo]'); if(g){ const [k, how] = g.dataset.rcgo.split('|'); rcRun(k, how, g); }
      });
    }
    rcPaint(); m.hidden = false;
  }
  window.rcOpen = rcOpen;
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-rcopen]'); if(!b) return; e.preventDefault(); e.stopPropagation(); rcOpen(); }, true);
  /* کاشی «مرکز گزارش» فقط برای کسی که دست‌کم یک گزارش برایش باز است */
  uiSync(() => { try{ const ok = rcCanAny(); document.querySelectorAll('.kcap[data-rcopen]').forEach(b => { if(b.hidden === ok) b.hidden = !ok; }); }catch(e){} }, 4000);
  /* ستون کناری دسکتاپ: دکمهٔ تعویض پروژه کنار نام پروژه، و پای ستون (پروفایل، حالت روز/شب، میان‌برها) */
  (function(){
    const bar = document.getElementById('tabBar'), nb = document.getElementById('navBrand'); if(!bar || !nb) return;
    if(!nb.querySelector('.nb-sw')){ const b = document.createElement('button'); b.type = 'button'; b.className = 'nb-sw'; b.dataset.pjsw = '1'; b.title = 'انتخاب پروژه'; b.setAttribute('aria-label', 'انتخاب پروژه');
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 15 5 5 5-5M7 9l5-5 5 5"/></svg>'; nb.appendChild(b); }
    let ft = bar.querySelector('.sb-foot');
    if(!ft){ ft = document.createElement('div'); ft.className = 'sb-foot';
      ft.innerHTML = '<button type="button" class="sbf-me" title="پروفایل و تنظیمات"><span class="sbf-av"></span><span class="sbf-tx"><b></b><small></small></span></button>'
        + '<div class="sbf-keys"><span><kbd>Ctrl</kbd><kbd>K</kbd> جست‌وجو</span><span><kbd>Ctrl</kbd><kbd>↵</kbd> ثبت</span><span><kbd>Alt</kbd><kbd>۱–۴</kbd> بخش‌ها</span></div>';
      bar.appendChild(ft);
      /* انتخاب تم (خودکار / روز / شب) و برای مدیر، پالت رنگ */
      try{ const th = document.createElement('div'); th.className = 'sbf-th'; th.innerHTML = window.thPickHtml ? window.thPickHtml() : ''; ft.insertBefore(th, ft.firstChild); }catch(e){}
      ft.querySelector('.sbf-me').addEventListener('click', e => { e.stopPropagation(); const w = document.getElementById('whoChip'); if(w) w.click(); });
    }
    /* پای ستون: کارت کاربر + تنظیمات + جمع کردن ستون، همه در یک نوار */
    if(!ft.querySelector('.sbf-set')){ const g = document.createElement('button'); g.type = 'button'; g.className = 'sbf-set'; g.title = 'تنظیمات و پروفایل'; g.setAttribute('aria-label', 'تنظیمات');
      g.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/></svg>';
      g.addEventListener('click', e => { e.stopPropagation(); const w = document.getElementById('whoChip'); if(w) w.click(); });
      ft.appendChild(g); }
    const sync = () => { try{ const me = activeUserName(); const av = ft.querySelector('.sbf-av'); const h = avatarHtml(me, 'sm', true);
        if(av.__h !== h){ av.__h = h; av.innerHTML = h; }
        ft.querySelector('.sbf-tx b').textContent = me;
        /* عکس پروژه به‌جای نشان سامانه در کارت بالای ستون */
        try{ const p = pjCur(), lg = nb.querySelector('.nb-logo'); if(p && lg){ const h2 = pjCoverHtml(p, 'nb-pjc');
          if(/ has"/.test(h2)){ if(lg.__h !== h2){ lg.__h = h2; if(!lg.__orig) lg.__orig = lg.innerHTML; lg.innerHTML = h2; lg.classList.add('has-pj'); } }
          else if(lg.__orig && lg.classList.contains('has-pj')){ lg.innerHTML = lg.__orig; lg.__h = ''; lg.classList.remove('has-pj'); } } }catch(e){}
        let rl = ''; try{ rl = roleOf(me) || ''; }catch(e){} ft.querySelector('.sbf-tx small').textContent = rl || 'پروفایل و تنظیمات'; }catch(e){} };
    sync(); setTimeout(sync, 1500); uiSync(sync, 30000, {lazy: true});
  })();

  /* ستون کناری: «برو به…» (جست‌وجوی بخش‌ها)، جمع کردن به نوار آیکون (Ctrl+B)، شمارهٔ موارد فوری روی بخش اصلی */
  (function(){
    const bar = document.getElementById('tabBar'); if(!bar) return;
    const mq = window.matchMedia ? window.matchMedia('(min-width:1180px)') : {matches: false};
    const add = document.getElementById('tabWrite');
    if(add && !bar.querySelector('.sb-find')){
      const f = document.createElement('label'); f.className = 'sb-find';
      f.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/></svg><input type="text" placeholder="برو به بخش…" autocomplete="off" aria-label="برو به بخش">';
      add.after(f);
      const inp = f.querySelector('input');
      const items = () => Array.from(bar.querySelectorAll('.sb-it'));
      const run = () => { const q = inp.value.trim(); bar.classList.toggle('sb-q', !!q);
        let first = null;
        items().forEach(b => { const hit = !q || b.textContent.indexOf(q) !== -1; b.classList.toggle('sb-hit', !!q && hit); b.hidden = !!q && !hit; if(q && hit && !first) first = b; });
        bar.querySelectorAll('.sb-gh').forEach(g => { g.hidden = !!q; }); bar.classList.toggle('sb-qing', !!q);
        bar.querySelectorAll('.sb-sub').forEach(d => { d.classList.toggle('sb-qopen', !!q && !!d.querySelector('.sb-it:not([hidden])')); });
        bar.__first = first;
        /* بخشی پیدا نشد: همان متن در جست‌وجوی کل سامانه (اسناد، اشخاص، پیمانکاران، فایل‌ها) */
        let all = bar.querySelector('.sb-all');
        if(q && !first && window.spOpenQ){ if(!all){ all = document.createElement('button'); all.type = 'button'; all.className = 'sb-all'; f.after(all);
            all.addEventListener('click', () => { const v = inp.value.trim(); inp.value = ''; run(); inp.blur(); window.spOpenQ(v); }); }
          all.hidden = false; all.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/></svg><span>جست‌وجوی «' + esc(q) + '» در همهٔ سامانه</span><kbd>Enter</kbd>'; }
        else if(all) all.hidden = true; };
      inp.addEventListener('input', run);
      inp.addEventListener('keydown', e => {
        if(e.key === 'Escape'){ inp.value = ''; run(); inp.blur(); }
        if(e.key === 'Enter' && bar.__first){ e.preventDefault(); const b = bar.__first; inp.value = ''; run(); inp.blur(); b.click(); }
        else if(e.key === 'Enter' && inp.value.trim() && window.spOpenQ){ e.preventDefault(); const v = inp.value.trim(); inp.value = ''; run(); inp.blur(); window.spOpenQ(v); }
        if(e.key === 'ArrowDown'){ e.preventDefault(); const L = items().filter(b => !b.hidden); if(L[0]) L[0].focus(); } });
    }
    /* جمع کردن */
    const KEY = 'siteLogM.sbMini';
    const setMini = on => { document.documentElement.classList.toggle('sb-mini', on); try{ localStorage.setItem(KEY, on ? '1' : '0'); }catch(e){} };
    try{ if(localStorage.getItem(KEY) === '1') document.documentElement.classList.add('sb-mini'); }catch(e){}
    const ft = bar.querySelector('.sb-foot');
    if(ft && !ft.querySelector('.sbf-min')){ const b = document.createElement('button'); b.type = 'button'; b.className = 'sbf-min'; b.title = 'جمع/باز کردن ستون (Ctrl+B)'; b.setAttribute('aria-label', 'جمع یا باز کردن ستون کناری');
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4" width="17" height="16" rx="3"/><path d="M15 4v16"/></svg>';
      b.addEventListener('click', e => { e.stopPropagation(); setMini(!document.documentElement.classList.contains('sb-mini')); }); ft.insertBefore(b, ft.firstChild); }
    document.addEventListener('keydown', e => { if((e.ctrlKey || e.metaKey) && (e.key === 'b' || e.key === 'B' || e.key === 'ذ') && mq.matches){ e.preventDefault(); setMini(!document.documentElement.classList.contains('sb-mini')); } });
    /* شمارهٔ فوری روی بخش اصلی: جمع شماره‌های قرمز زیرمنو */
    const badge = () => { ['tabTasks', 'tabAdmin', 'tabView'].forEach(id => { const t = document.getElementById(id), d = bar.querySelector('.sb-sub[data-for="' + id + '"]'); if(!t) return;
      let n = 0; if(d) d.querySelectorAll('.sb-it > em.hot').forEach(x => { n += +toEn(x.textContent) || 0; });
      let e = t.querySelector('.sb-bdg'); if(!n){ if(e) e.remove(); return; } if(!e){ e = document.createElement('em'); e.className = 'sb-bdg'; t.appendChild(e); } const tx = toFa(n); if(e.textContent !== tx) e.textContent = tx; }); };
    new MutationObserver(() => { clearTimeout(bar.__bt); bar.__bt = setTimeout(badge, 120); }).observe(bar, {childList: true, subtree: true, characterData: true});
    setTimeout(badge, 1500);
  })();

