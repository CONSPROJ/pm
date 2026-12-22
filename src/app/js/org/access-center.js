  /* ====== مرکز دسترسی ======
     ترتیب تصمیم برای هر اجازه: ۱) ادمین سامانه همیشه دارد ۲) استثنای
     فردی (مجاز/ممنوع) ۳) سمت (مثلاً سرپرست کارگاه) ۴) سطح دسترسی. */
  const pcState = {tab:'rl', who:'', q:'', f:'all', open: new Set()};
  /* هر گروه اجازه یک بخش تاشو؛ با جست‌وجو همه باز، وگرنه همان که کاربر باز کرده */
  function pcGroups(caps){
    const groups = [];
    caps.forEach(c => { let g = groups.find(x => x.g === c.g); if(!g){ g = {g: c.g, items: []}; groups.push(g); } g.items.push(c); });
    return groups;
  }
  function pcGrpHtml(tab, g, inner, meta){
    const id = tab + '|' + g.g, open = !!pcState.q || pcState.open.has(id);
    return '<details class="pm-grp" data-pmg="' + esc(id) + '"' + (open ? ' open' : '') + '><summary>'
      + '<b>' + esc(g.g) + '</b><i>' + toFa(g.items.length) + '</i>' + (meta || '') + '<span class="pm-ar" aria-hidden="true"></span></summary>'
      + '<div class="pm-gb">' + inner + '</div></details>';
  }
  document.addEventListener('toggle', e => {
    const d = e.target; if(!d || !d.matches || !d.matches('details.pm-grp')) return;
    if(d.open) pcState.open.add(d.dataset.pmg); else pcState.open.delete(d.dataset.pmg);
  }, true);
  /* جست‌وجو در مرکز دسترسی: عنوان، گروه و توضیح هر اجازه؛ در زبانهٔ افراد، نام و سمت هم */
  const pcNorm = v => toEn(String(v || '')).replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/\u200c/g, ' ').toLowerCase();
  const pcHit = (txt, q) => !q || pcNorm(q).split(/\s+/).filter(Boolean).every(w => pcNorm(txt).indexOf(w) !== -1);
  const PC_I = {
    lv:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/><circle cx="9" cy="7" r="1.6" fill="currentColor"/><circle cx="15" cy="12" r="1.6" fill="currentColor"/><circle cx="7" cy="17" r="1.6" fill="currentColor"/></svg>',
    usr:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="3.6"/><path d="M5 20c1-3.6 3.8-5.4 7-5.4s6 1.8 7 5.4"/></svg>',
    role:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="7" width="16" height="12" rx="2.5"/><path d="M9 7V5h6v2"/></svg>',
    bell:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 10-12 0c0 6-2 7-2 7h16s-2-1-2-7"/><path d="M13.7 20a2 2 0 01-3.4 0"/></svg>'
  };
  const LV_DESC = {}; Object.keys(LEVEL_DEF).forEach(k => { LV_DESC[k] = LEVEL_DEF[k].d; });
  /* هر اجازه یک کارت با چهار دکمهٔ سطح؛ روی گوشی هم کامل دیده و ویرایش می‌شود
     (جدول قبلی روی موبایل از صفحه بیرون می‌زد) */
  /* ستون‌های «الگوی پایهٔ سمت» (نام‌ها از LEVEL_DEF) */
  const PM_LV = LEVEL_SHORT;
  const PM_LV_S = {2:'مدیریت', 7:'مسئول واحد', 5:'سرپرست کارگری', 3:'کارشناس', 4:'فقط مشاهده', 6:'کارفرما/مشاور', 8:'پیمانکار', 9:'مالک'};
  /* دسترسی اعلان‌ها: کارت هر اعلان با سطح‌ها، سمت‌ها، گیرندگان مؤثر و استثناهای فردی قابل ویرایش */
  /* اعلان = اجازه‌ای در گروه «اعلان‌ها» یا با کلید *.notify؛ دسته برای ماتریس: ng */
  const NT_ORD = ['طراحی و نقشه‌ها', 'مکاتبات', 'فعالیت‌ها و مالی', 'کارگاه و گزارش‌ها', 'ایمنی، کیفیت و تدارکات', ''];
  const ntIs = c => c.g === 'اعلان‌ها' || /\.notify$/.test(c.k);
  /* گیرندگان یک اعلان از ماتریس (سمت، استثنای فردی، پیش‌فرض) */
  window.ntHolders = cap => { try{ return (peopleRows || []).filter(p => p && p.name && !p.pending && p.active !== false).map(p => p.name).filter(n => { try{ return canUser(n, cap); }catch(e){ return false; } }); }catch(e){ return []; } };
  function permMatrixHtml(caps, tab){
    if(!caps.length) return '<div class="pc-none">اجازه‌ای با این عبارت پیدا نشد.</div>';
    return '<div class="pm-list2">' + pcGroups(caps).map(g => {
      let nChg = 0;
      const rows = g.items.map(c => {
        const on = permLevelsOf(c.k);
        const dft = permDefault(c.k).join(',') === on.slice().sort().join(',');
        if(!dft) nChg++;
        const roles = permRolesOf(c.k);
        return '<div class="pm-r' + (dft ? '' : ' pm-chg') + '"><div class="pm-t"><b>' + esc(c.t) + '</b>'
          + (c.d ? '<u>' + esc(c.d) + '</u>' : '')
          + (roles.length || !dft ? '<span class="pm-tags">' + (roles.length ? '<em class="pm-rl">+ ' + esc(roles.join('، ')) + '</em>' : '') + (dft ? '' : '<em class="pm-cg">تغییر کرده</em>') + '</span>' : '')
          + '</div>'
          + '<div class="pm-lv2">' + PERM_LEVELS.map(L => '<button type="button" class="pm-tk2' + (on.indexOf(L) !== -1 ? ' on' : '') + '" '
              + 'data-pm-k="' + esc(c.k) + '" data-pm-l="' + L + '" title="' + esc(LEVEL_SHORT[L] || '') + '" aria-pressed="' + (on.indexOf(L) !== -1) + '">'
              + esc(PM_LV_S[L] || PM_LV[L] || L) + '</button>').join('')
          + '</div></div>';
      }).join('');
      return pcGrpHtml(tab || 'lv', g, rows, nChg ? '<em class="pm-gc">' + toFa(nChg) + ' تغییر</em>' : '');
    }).join('') + '</div>';
  }
