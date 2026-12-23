  /* ====== اطلاعات پروژه: چه کسی می‌تواند عوض کند و چه عوض شده ======
     یک خط بسته بالای فرم («آخرین تغییر: …»)؛ باز که شود: دارندگان اجازه، قفل مرحله (فقط مدیر) و ۲۰ تغییر آخر. تاریخچه داخل خود پروژه است (hist، در pjSaveReg) */
  const pjLogT = t => { try{ return toFa(new Date(t).toLocaleString('fa-IR', {month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'})); }catch(e){ return ''; } };
  const pjLogV = (k, v) => { if(!v) return '<i>خالی</i>'; const f = PJ_F.reduce((a, g) => a || g.f.find(x => x.k === k), null) || {}; return esc(f.money ? toFa(Number(toEn(v)).toLocaleString('en')) : toFa(v)); };
  function pjLogHtml(p){ if(!p) return ''; const H = p.hist || [], x = H[0];
    const last = x ? '<b>' + esc(x.w || '') + '</b>، ' + esc(pjLogT(x.t)) + (x.c.length ? '، ' + esc(x.c.slice(0, 2).map(c => PJ_LOG_T[c[0]] || c[0]).join(' و ')) + (x.c.length > 2 ? ' و ' + toFa(x.c.length - 2) + ' مورد دیگر' : '') : '، ساخت پروژه')
      : p.updatedBy ? '<b>' + esc(p.updatedBy) + '</b>، ' + esc(toFa(p.updated || '')) : 'هنوز ثبت نشده';
    return '<details class="pj-log"' + (pjSt.log ? ' open' : '') + ' data-pjlog="' + esc(p.id) + '"><summary>' + PJ_I.log + '<span>آخرین تغییر: ' + last + '</span><em>تاریخچه و اجازه‌ها</em></summary><div class="pj-lgw">' + (pjSt.log ? pjLogBody(p) : '') + '</div></details>'; }
  function pjLogBody(p){
    const adm = (() => { try{ return isAdminUser(); }catch(e){ return false; } })(), lk = window.pmRule('pjPhaseBy', '') === 'adm'; let h = '';
    /* اجازه‌ها برای پروژهٔ باز سنجیده می‌شود */
    if(p.id === PJ.cur){ const A = listNames().filter(n => { try{ return isAdminName(n) || window.canUser(n, 'pj.edit'); }catch(e){ return false; } });
      const seg = [['', 'همان افراد'], ['adm', 'فقط مدیر پروژه']].map(([v, t]) => '<button type="button" class="' + ((v === 'adm') === lk ? 'on' : '') + '" aria-pressed="' + ((v === 'adm') === lk) + '" data-pjphby="' + v + '">' + t + '</button>').join('');
      h += '<div class="pj-lgr"><span>مشخصات را عوض می‌کند</span><div class="pj-lga">' + A.slice(0, 6).map(n => '<span>' + avatarHtml(n, 'xs', true) + esc(n) + '</span>').join('') + (A.length > 6 ? '<span>و ' + toFa(A.length - 6) + ' نفر دیگر</span>' : '') + (adm ? '<button type="button" class="mini" data-pjlogacc="1">تغییر در دسترسی‌ها</button>' : '') + '</div></div>'
        + '<div class="pj-lgr"><span>مرحله را عوض می‌کند</span><div class="pj-lga">' + (adm ? '<div class="pj-lgs">' + seg + '</div>' : '<span>' + (lk ? 'فقط مدیر پروژه' : 'همان افراد') + '</span>') + '</div></div>'; }
    const H = p.hist || [];
    return h + (H.length ? '<ol class="pj-lgl">' + H.map(x => '<li><u><b>' + esc(x.w || '') + '</b> ' + esc(pjLogT(x.t)) + '</u>' + (x.c.length ? x.c.map(c => '<div><span>' + esc(PJ_LOG_T[c[0]] || c[0]) + '</span><s>' + pjLogV(c[0], c[1]) + '</s><b>' + pjLogV(c[0], c[2]) + '</b></div>').join('') : '<div><span>پروژه ساخته شد</span></div>') + '</li>').join('') + '</ol>'
      : '<p class="pj-lge">از این پس هر تغییر با نام و زمان این‌جا می‌آید.</p>'); }
  document.addEventListener('toggle', e => { const d = e.target; if(!d.matches || !d.matches('details[data-pjlog]')) return; pjSt.log = d.open; const w = d.querySelector('.pj-lgw'); if(d.open && !w.firstChild) w.innerHTML = pjLogBody(PJ.all.get(d.dataset.pjlog)); }, true);
  document.addEventListener('click', async e => { const t = e.target.closest && e.target.closest('[data-pjphby], [data-pjlogacc]'); if(!t) return; e.preventDefault();
    if(t.dataset.pjlogacc){ document.getElementById('pjModal').hidden = true; window.accOpenAt({}); return; }
    if(t.classList.contains('on')) return; const w = t.closest('.pj-lgw'); w.querySelectorAll('[data-pjphby]').forEach(b => { b.disabled = true; });
    try{ await window.coRuleSet({pjPhaseBy: t.dataset.pjphby || null}); shrToast(t.dataset.pjphby ? 'مرحله را فقط مدیر پروژه عوض می‌کند' : 'هر کس مشخصات را ویرایش می‌کند، مرحله را هم عوض می‌کند'); }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); }
    w.innerHTML = pjLogBody(PJ.all.get(w.parentElement.dataset.pjlog)); });
