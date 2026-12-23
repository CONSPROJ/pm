  /* ====== داشبورد پورتفولیو (همهٔ پروژه‌ها) — یک فراخوانی سرور (pm_portfolio در scale.sql) ====== */
  async function pfOpen(host){
    const m = host || fxModal('pfM', 'پورتفولیو پروژه‌ها', 'وضعیت همهٔ پروژه‌ها در یک نگاه: پیشرفت برنامه، ریسک، تأخیر، کارهای منتظر و بودجه', '<div class="fx-wait">در حال دریافت…</div>', true);
    let r = null; try{ r = await supaFetch('rpc/pm_portfolio', {method: 'POST', prefer: 'return=representation', body: {}}); }catch(e){ r = {err: e}; }
    const B = host || m.querySelector('.fx-bd');
    if(!r || r.err || !r.ok){
      if(r && r.reason === 'denied'){ B.innerHTML = '<div class="fx-e">فقط مدیر سامانه پورتفولیو را می‌بیند.</div>'; return; }
      /* سرور هنوز جمع‌بندی همهٔ پروژه‌ها را ندارد: دست‌کم فهرست پروژه‌ها با پیشرفت و وضعیت ثبت‌شده */
      let L = []; try{ L = window.pjAllList ? window.pjAllList() : []; }catch(e){} const curId = (function(){ try{ return localStorage.getItem('siteLogM.project.v1') || 'p1'; }catch(e){ return 'p1'; } })();
      B.innerHTML = '<div class="pf-k"><div><u>پروژه‌ها</u><b>' + toFa(L.length) + '</b></div><div><u>در حال اجرا</u><b>' + toFa(L.filter(x => /اجرا/.test(x.status || '')).length) + '</b></div></div>'
        + '<div class="rcn-w"><table class="rcn pf"><thead><tr><th>پروژه</th><th>وضعیت</th><th>کاربری</th><th>شهر</th><th>پیشرفت ثبت‌شده</th></tr></thead><tbody>'
        + L.map(x => { const pr = Math.max(0, Math.min(100, parseFloat(toEn(String(x.progress || ''))) || 0)); return '<tr' + (x.id === curId ? ' class="on"' : '') + '><td><b>' + esc(x.name || x.id) + '</b>' + (x.id === curId ? '<small>پروژهٔ فعلی</small>' : '') + '</td><td>' + esc(x.status || '—') + '</td><td>' + esc(x.type || '—') + '</td><td>' + esc(x.city || '—') + '</td><td><span class="pf-bar"><i style="width:' + pr + '%"></i></span> ' + toFa(pr) + '٪</td></tr>'; }).join('')
        + '</tbody></table></div><small class="rg-h">ریسک، تأخیر، کارهای منتظر و بودجهٔ هر پروژه بعد از فعال شدن جمع‌بندی سرور (scale.sql) این‌جا می‌آید؛ وضعیت آن در «مدیریت سامانه ← امنیت و نگهداری».</small>';
      return; }
    const P = r.projects || [], n = v => toFa(Math.round(+v || 0).toLocaleString('en-US'));
    const cur = (function(){ try{ return localStorage.getItem('siteLogM.project.v1') || 'p1'; }catch(e){ return 'p1'; } })();
    const T = k => P.reduce((t, x) => t + (+x[k] || 0), 0);
    B.innerHTML = '<div class="pf-k"><div><u>پروژه‌ها</u><b>' + toFa(P.length) + '</b></div><div><u>ریسک بالا</u><b class="' + (T('risk_hi') ? 'bad' : '') + '">' + n(T('risk_hi')) + '</b></div><div><u>روز تأخیر ثبت‌شده</u><b>' + n(T('delay_days')) + '</b></div>'
      + '<div><u>منتظر (RFI، مدارک، ITP، مجوز)</u><b>' + n(T('rfi_open') + T('sub_wait') + T('itp_wait') + T('ptw_wait')) + '</b></div><div><u>بودجه / واقعی</u><b>' + (T('budget') ? toFa(Math.round(T('actual') / T('budget') * 100)) + '٪' : '—') + '</b></div></div>'
      + '<div class="rcn-w"><table class="rcn pf"><thead><tr><th>پروژه</th><th>پیشرفت برنامه</th><th>ریسک بالا</th><th>روز تأخیر</th><th>RFI باز</th><th>مدارک منتظر</th><th>ITP منتظر</th><th>مجوز منتظر</th><th>مصرف بودجه</th><th>فعالیت‌ها</th><th>گزارش روزانه</th></tr></thead><tbody>'
      + P.map(x => { const pc = x.sch_pct == null ? null : +x.sch_pct, bu = +x.budget ? Math.round(+x.actual / +x.budget * 100) : null;
          return '<tr' + (x.id === cur ? ' class="on"' : '') + '><td><b>' + esc(x.name || x.id) + '</b>' + (x.id === cur ? '<small>پروژهٔ فعلی</small>' : '') + '</td>'
            + '<td>' + (pc == null ? '<small>برنامه ندارد</small>' : '<span class="pf-bar"><i style="width:' + Math.min(100, pc) + '%"></i></span> ' + toFa(pc.toFixed(1)) + '٪') + '</td>'
            + '<td class="' + (+x.risk_hi ? 'bad' : '') + '">' + n(x.risk_hi) + '</td><td>' + n(x.delay_days) + '</td><td>' + n(x.rfi_open) + '</td><td>' + n(x.sub_wait) + '</td><td>' + n(x.itp_wait) + '</td><td>' + n(x.ptw_wait) + '</td>'
            + '<td class="' + (bu != null && bu > 100 ? 'bad' : '') + '">' + (bu == null ? '—' : toFa(bu) + '٪') + '</td><td>' + n(x.tasks) + '</td><td>' + n(x.activities) + '</td></tr>'; }).join('')
      + '</tbody></table></div><small class="rg-h">پیشرفت از «برنامهٔ زمان‌بندی» (وزنی بر مدت)، مصرف بودجه از «کدهای هزینه و بودجه». همه روی سرور جمع زده می‌شود.</small>';
  }
  window.pfOpen = pfOpen;
