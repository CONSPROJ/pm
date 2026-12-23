  /* ====== همهٔ پروژه‌ها ======
     هر پروژه یک کارت؛ آن‌که مشکل بیشتری دارد اول. عددها از یک فراخوانی سرور (pm_portfolio در scale.sql) است؛
     اگر سرور آن را ندارد، همان وضعیت و پیشرفتی که در «اطلاعات پروژه» ثبت شده دیده می‌شود. */
  const pfN0 = v => +v || 0, pfWait = x => pfN0(x.rfi_open) + pfN0(x.sub_wait) + pfN0(x.itp_wait) + pfN0(x.ptw_wait), pfBud = x => pfN0(x.budget) ? Math.round(pfN0(x.actual) / pfN0(x.budget) * 100) : null;
  function pfCard(x, cur){
    const p = x.pj || {}, pr = x.sch_pct != null ? pfN0(x.sch_pct) : p.progress ? pfN0(toEn(String(p.progress)).replace(/[^\d.]/g, '')) : null, b = pfBud(x), w = pfWait(x), on = x.id === cur, n = v => toFa(Math.round(v).toLocaleString('en-US')),
      C = [[pfN0(x.risk_hi), n(pfN0(x.risk_hi)) + ' ریسک بالا', 'bad'], [pfN0(x.delay_days), n(pfN0(x.delay_days)) + ' روز تأخیر', 'warn'], [w, n(w) + ' مورد منتظر پاسخ', ''], [b != null, toFa(b) + '٪ بودجه خرج شده', b > 100 ? 'bad' : b > 90 ? 'warn' : '']].filter(y => y[0]);
    return '<article class="rv-c pfc"><header>' + pjCoverHtml(Object.assign({name: x.name}, p), 'pj-av') + '<div><b>' + esc(x.name || p.name || x.id) + '</b><small>' + esc([p.status, p.type, p.city].filter(Boolean).join(' · ')) + '</small></div>' + (on ? '<em>پروژهٔ فعلی</em>' : '<button type="button" class="mini" data-pfgo="' + esc(x.id) + '">باز کردن</button>') + '</header>'
      + (pr == null ? '<p class="rv-hd">پیشرفتی ثبت نشده</p>' : '<div class="pfc-p"><span class="pg-bar"><i style="width:' + Math.min(100, pr) + '%"></i></span><b>' + toFa(Math.round(pr)) + '٪</b></div>')
      + (C.length ? '<ul>' + C.map(y => '<li class="' + y[2] + '">' + y[1] + '</li>').join('') + '</ul>' : '') + '</article>';
  }
  async function pfOpen(host){
    const m = host || fxModal('pfM', 'همهٔ پروژه‌ها', 'پیشرفت، ریسک، تأخیر و بودجهٔ هر پروژه', '<div class="fx-wait">در حال دریافت…</div>', true), B = host || m.querySelector('.fx-bd'); if(!host) m.classList.add('rv-m');
    let r = null; try{ r = await supaFetch('rpc/pm_portfolio', {method: 'POST', prefer: 'return=representation', body: {}}); }catch(e){}
    if(r && r.reason === 'denied'){ uiView(B, '<div class="rv-e"><b>این صفحه برای مدیر سامانه است</b></div>'); return; }
    const full = !!(r && r.ok), A = window.pjAllList ? window.pjAllList() : [], cur = localStorage.getItem('siteLogM.project.v1') || 'p1';
    const P = (full ? r.projects || [] : A.map(x => ({id: x.id, name: x.name}))).map(x => Object.assign({pj: A.find(y => y.id === x.id)}, x)), bad = x => pfN0(x.risk_hi) * 3 + (pfBud(x) > 100 ? 5 : 0) + Math.min(pfN0(x.delay_days), 60) / 10 + Math.min(pfWait(x), 50) / 25;
    P.sort((a, b) => bad(b) - bad(a) || String(a.name || '').localeCompare(String(b.name || ''), 'fa')); const T = f => P.reduce((t, x) => t + f(x), 0), n = v => toFa(Math.round(v).toLocaleString('en-US'));
    uiView(B, '<div class="pfw rv-m"><section class="rv-c">' + rgFacts([[toFa(P.length), 'پروژه'], [toFa(A.filter(x => /اجرا/.test(x.status || '')).length), 'در حال اجرا']].concat(full ? [[n(T(x => pfN0(x.risk_hi))), 'ریسک بالا', T(x => pfN0(x.risk_hi)) ? 'bad' : ''], [n(T(x => pfN0(x.delay_days))), 'روز تأخیر'], [n(T(pfWait)), 'منتظر پاسخ']] : []))
      + '</section><div class="pfw-g">' + P.map(x => pfCard(x, cur)).join('') + '</div>' + (full ? '' : '<p class="rv-hd">ریسک، تأخیر و بودجهٔ همهٔ پروژه‌ها هنوز روی سرور جمع زده نمی‌شود' + (isRootUser() ? '؛ از «مدیریت سامانه ← امنیت و نگهداری» روشن می‌شود.' : '.') + '</p>') + '</div>');
    B.querySelectorAll('[data-pfgo]').forEach(b => b.addEventListener('click', () => pjSwitch(b.dataset.pfgo)));
  }
  window.pfOpen = pfOpen;
