  /* =====================================================================
     صفحهٔ «نقش‌ها و دسترسی» — افراد · نقش‌ها · سمت‌ها · سابقه
     یک کنترل چهاردرجه‌ای (ندارد/مشاهده/ثبت/مدیریت) در همه‌جا؛ پیش از فعال‌سازی، بازبینی تفاوت‌ها.
     ===================================================================== */
  const accUi = {tab: 'secs', sel: '', role: '', q: '', review: false, old: false, busy: false};
  const AX_I = {
    ppl: svgIcA19('<circle cx="9" cy="8" r="3.2"/><path d="M3 19c.8-3.2 3.2-5 6-5s5.2 1.8 6 5"/><path d="M16 4.6a3 3 0 010 5.8M18 14.4c1.6.6 2.6 2.2 3 4.6"/>'),
    role: svgIcA19('<rect x="4" y="7" width="16" height="12" rx="2.5"/><path d="M9 7V5.4A1.4 1.4 0 0110.4 4h3.2A1.4 1.4 0 0115 5.4V7M4 12.5h16"/>'),
    pos: svgIcA19('<rect x="9" y="3" width="6" height="5" rx="1.2"/><rect x="3" y="16" width="6" height="5" rx="1.2"/><rect x="15" y="16" width="6" height="5" rx="1.2"/><path d="M12 8v4M6 16v-2h12v2"/>'),
    log: svgIcA19('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
    shield: svgIcA19('<path d="M12 3l7 3v5.5c0 4.3-3 7.9-7 9.5-4-1.6-7-5.2-7-9.5V6z"/><path d="M9 12l2 2 4-4"/>'),
    reset: svgIcA19('<path d="M4 12a8 8 0 108-8 8.3 8.3 0 00-5.7 2.3L4 8.5"/><path d="M4 4v4.5h4.5"/>'),
    plus: svgIcA19('<path d="M12 5v14M5 12h14"/>'), copy: svgIcA19('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5.5A1.5 1.5 0 0014.5 4h-9A1.5 1.5 0 004 5.5v9A1.5 1.5 0 005.5 16H8"/>'),
    del: svgIcA19('<path d="M5 7h14M10 11v6M14 11v6M6.5 7l1 12.5a1.5 1.5 0 001.5 1.5h6a1.5 1.5 0 001.5-1.5l1-12.5M9.5 7V4.5h5V7"/>'),
    srch: svgIcA19('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>'),
    sec: svgIcA19('<rect x="3.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.8"/><circle cx="17" cy="17" r="3.3"/>')
  };
  const axCanEdit = () => { try{ return canAny('users.manage'); }catch(e){ return false; } };
  /* ویژگی جداگانه: مدیر کاربران برای دیگران؛ برای خودش فقط ادمین (تا کسی اجازهٔ خودش را بالا نبرد) */
  const axFeatEd = n => { try{ return axCanEdit() && (isAdminUser() || nameKey(n) !== nameKey(activeUserName())); }catch(e){ return false; } };
  /* بخش «ویژگی‌های جداگانه» در برگهٔ هر نفر — همان استثنای فردیِ هر اجازه که هر دو مدل دسترسی می‌خوانند */
  function axFeatHtml(n){
    const fx = permUserMap[nameKey(n)] || {}, ed = axFeatEd(n);
    const fk = Object.keys(fx).filter(k => PERM_CAPS.some(c => c.k === k)).sort((a, b) => (fx[b] ? 1 : 0) - (fx[a] ? 1 : 0) || axCapT(a).localeCompare(axCapT(b), 'fa'));
    const has = k => { try{ return canUser(n, k); }catch(e){ return false; } };
    const grp = new Map(); PERM_CAPS.forEach(c => { if(fx[c.k] != null) return; if(!grp.has(c.g)) grp.set(c.g, []); grp.get(c.g).push(c); });
    const opts = Array.from(grp.entries()).map(([g, L]) => '<optgroup label="' + esc(g) + '">' + L.map(c => '<option value="' + esc(c.k) + '">' + esc(c.t) + (has(c.k) ? ' (دارد)' : '') + '</option>').join('') + '</optgroup>').join('');
    return '<div class="rla-ft"><div class="rla-fth"><b>ویژگی‌های جداگانه</b><small>یک کار مشخص را بی‌آنکه سمتش عوض شود به همین نفر بدهید یا از او بگیرید</small></div>'
      + (fk.length ? '<div class="rla-fl">' + fk.map(k => '<span class="rla-fc ' + (fx[k] ? 'on' : 'off') + '"><i>' + (fx[k] ? 'داده شده' : 'گرفته شده') + '</i><b>' + esc(axCapT(k)) + '</b>'
          + (ed ? '<button type="button" data-axfdel="' + esc(k) + '" title="برگشت به سمت" aria-label="برگشت به سمت">' + AX_I.reset + '</button>' : '') + '</span>').join('') + '</div>'
        : '<p class="rla-fe">ویژگی جداگانه‌ای ندارد؛ همه‌چیز از سمتش می‌آید.</p>')
      + (ed ? '<div class="rla-fa"><select data-axfk aria-label="ویژگی"><option value="">انتخاب ویژگی…</option>' + opts + '</select>'
          + '<button type="button" class="rla-btn" data-axfset="1">' + AX_I.plus + 'بده</button><button type="button" class="rla-btn bad" data-axfset="0">بگیر</button></div>' : '')
      + '</div>';
  }
  const axModT = sk => { const m = accSkM(sk), t = (ACC_MODULES.find(x => x[0] === m) || [])[1] || m; return accSkO(sk) === 'pm' ? t : t + ' · ' + accOrgT(accSkO(sk)); };
  const axCapT = k => { const c = PERM_CAPS.find(x => x.k === k); return c ? c.t : k; };
  function axSeg(attr, id, cur, base){
    return '<span class="rla-seg" role="radiogroup">' + ACC_LV_T.map((t, i) => '<button type="button" role="radio" aria-checked="' + (cur === i) + '" class="l' + i + (cur === i ? ' on' : '') + (base === i && cur !== i ? ' bs' : '') + '" data-' + attr + '="' + esc(id) + '" data-axv="' + i + '"' + (axCanEdit() ? '' : ' disabled') + '>' + t + '</button>').join('') + '</span>';
  }
  const axLvChip = n => '<i class="rla-lv l' + n + '">' + ACC_LV_T[n] + '</i>';
  function axRoleMembers(k){ return accPeople().filter(n => accProfile(n).role === k); }
  function axLegend(){ return '<div class="rla-legend">' + ACC_LV_T.map((t, i) => '<span><i class="rla-dot l' + i + '"></i>' + t + '<small>' + ['بخش دیده نمی‌شود', 'فقط دیدن', 'ساختن و اصلاح کار خود', 'تأیید، ویرایش همه و تنظیم'][i] + '</small></span>').join('') + '</div>'; }
  /* ---------- افراد ---------- */
  function axPeopleHtml(){
    const P = accPeople(), q = accUi.q.trim(), R = accRoles();
    const L = P.filter(n => { if(!q) return true; const p = accProfile(n); return pcHit(n + ' ' + (p.pos || '') + ' ' + ((p.R && p.R.t) || '') + ' ' + (p.co || ''), q); });
    if(!accUi.sel || !P.some(n => nameKey(n) === nameKey(accUi.sel))) accUi.sel = L[0] || P[0] || '';
    const list = L.map(n => { const p = accProfile(n), u = acc.usr.get(nameKey(n)) || {}, nOv = Object.keys(u.ov || {}).length + Object.keys(permUserMap[nameKey(n)] || {}).length;
      return '<button type="button" class="rla-it' + (nameKey(n) === nameKey(accUi.sel) ? ' on' : '') + '" data-axsel="' + esc(n) + '">' + avatarHtml(n, '', true)
        + '<span class="rla-itt"><b>' + esc(n) + '</b><small>' + esc(p.pos || 'بدون سمت') + (p.co ? ' · ' + esc(p.co) : '') + '</small></span>'
        + '<span class="rla-itb"><em class="rla-rc' + (p.R && p.R.co ? ' co' : '') + '">' + esc((p.R && p.R.t) || '—') + '</em>' + (nOv ? '<i class="rla-bd">' + toFa(nOv) + ' استثنا</i>' : '') + (p.exp ? '<i class="rla-bd bad">منقضی</i>' : '') + '</span></button>'; }).join('');
    return '<div class="rla-split"><aside class="rla-ls"><label class="rla-q">' + AX_I.srch + '<input type="search" data-axq placeholder="نام، سمت، نقش یا تیم…" value="' + esc(accUi.q) + '"></label>'
      + '<div class="rla-lsb">' + (list || '<div class="rla-none">کسی پیدا نشد.</div>') + '</div></aside>'
      + '<section class="rla-dt">' + (accUi.sel ? axPersonHtml(accUi.sel, R) : '<div class="rla-none">عضوی در این پروژه نیست.</div>') + '</section></div>';
  }
  function axPersonHtml(n, R){
    const p = accProfile(n), u = acc.usr.get(nameKey(n)) || {}, ed = axCanEdit();
    const srcT = {user: 'انتخاب‌شده برای همین نفر', pos: 'از سمت «' + (p.pos || '') + '»', tier: 'پیش‌فرضِ سمت «' + (p.pos || '') + '»', co: 'از نوع تیم «' + (p.co || '') + '»', view: 'حساب «فقط مشاهده»', none: 'پیش‌فرض (بدون سمت)'}[p.src] || '';
    const opts = '<option value="">' + esc('خودکار — ' + ((accRole(u.r ? '' : p.role) || p.R || {}).t || '')) + '</option>'
      + R.map(r => '<option value="' + esc(r.k) + '"' + (u.r === r.k ? ' selected' : '') + '>' + esc(r.t) + (r.co ? ' (تیمی)' : '') + '</option>').join('');
    const rows = ACC_MODULES.map(([m, t, d]) => { const base = Math.max(0, Math.min(3, +(p.R.lv[m] || 0))), cur = p.lv[m], ov = u.ov && u.ov[m] != null;
      const capped = !ov && cur < base;
      return '<div class="rla-row' + (ov ? ' ov' : '') + '"><span class="rla-rt"><b>' + esc(t) + (ov ? '<i class="rla-bd">استثنا</i>' : (p.from[m] === 'team' ? '<i class="rla-bd tm">' + esc((accPosOf(n, m) || {}).t || '') + '</i>' : '')) + '</b><small>' + esc(capped ? 'برای نقش تیمی، دادهٔ این بخش به تفکیک تیم جدا نمی‌شود' : d) + '</small></span>'
        + axSeg('axpm', m, cur, base) + (ov && ed ? '<button type="button" class="rla-ib" data-axpmr="' + m + '" title="برگشت به نقش">' + AX_I.reset + '</button>' : '<i class="rla-ib0"></i>') + '</div>'; }).join('');
    const can = ACC_M.filter(m => p.lv[m] >= 1);
    return '<div class="rla-ph">' + avatarHtml(n, '', true) + '<span><b>' + esc(n) + '</b><small>' + esc(p.pos || 'بدون سمت') + (p.co ? ' · تیم ' + esc(p.co) : ' · تیم مدیریت پروژه') + '</small></span>'
      + (p.exp ? '<i class="rla-bd bad">دسترسی پایان یافته</i>' : '') + '</div>'
      + '<div class="rla-f2"><label class="rla-fld"><span>نقش</span><select data-axrole' + (ed ? '' : ' disabled') + '>' + opts + '</select><small>' + esc(srcT) + '</small></label>'
      + '<label class="rla-fld"><span>پایان دسترسی</span><input type="text" class="date-in" inputmode="numeric" data-axexp placeholder="بدون پایان" value="' + esc(u.exp ? toFa(u.exp) : '') + '"' + (ed ? '' : ' disabled') + '><small>برای عضو موقت یا تیم بیرونی</small></label></div>'
      + '<div class="rla-sum">' + (can.length ? '<b>می‌بیند:</b> ' + can.map(m => '<span>' + esc(axModT(m)) + ' ' + axLvChip(p.lv[m]) + '</span>').join('') : '<b>هیچ بخشی</b> جز خانه و پیام‌ها') + '</div>'
      + '<div class="rla-grid">' + rows + '</div>'
      + axFeatHtml(n)
      + '<p class="rla-note">رنگ کم‌رنگ = درجهٔ نقش. تغییر یک ردیف فقط برای همین نفر «استثنا» می‌سازد؛ با ' + AX_I.reset + ' به نقش برمی‌گردد.</p>';
  }
  /* ---------- نقش‌ها ---------- */
  function axRolesHtml(){
    const R = accRoles(); if(!accUi.role || !R.some(r => r.k === accUi.role)) accUi.role = (R[0] || {}).k || '';
    const r = R.find(x => x.k === accUi.role), ed = axCanEdit();
    const list = R.map(x => { const nM = axRoleMembers(x.k).length; return '<button type="button" class="rla-it rl' + (x.k === accUi.role ? ' on' : '') + '" data-axrsel="' + esc(x.k) + '"><span class="rla-ric s-' + esc(x.side || 'pm') + '">' + AX_I.role + '</span>'
      + '<span class="rla-itt"><b>' + esc(x.t) + '</b><small>' + (x.co ? 'تیمی · ' : '') + toFa(nM) + ' نفر</small></span><span class="rla-mini">' + ACC_M.map(m => '<i class="rla-dot l' + (x.lv[m] || 0) + '"></i>').join('') + '</span></button>'; }).join('');
    let det = '';
    if(r){ const M = axRoleMembers(r.k);
      det = '<div class="rla-rh"><label class="rla-fld grow"><span>نام نقش</span><input type="text" data-axrt value="' + esc(r.t) + '"' + (ed ? '' : ' disabled') + '></label>'
        + '<div class="rla-acts">' + (ed ? '<button type="button" class="rla-btn" data-axrdup>' + AX_I.copy + 'رونوشت</button>' + (r.def ? (acc.roles.has(r.k) ? '<button type="button" class="rla-btn" data-axrrst>' + AX_I.reset + 'پیش‌فرض</button>' : '') : '<button type="button" class="rla-btn bad" data-axrdel>' + AX_I.del + 'حذف</button>') : '') + '</div></div>'
        + '<label class="rla-fld"><span>شرح</span><input type="text" data-axrd value="' + esc(r.d || '') + '"' + (ed ? '' : ' disabled') + '></label>'
        + '<label class="rla-chk"><input type="checkbox" data-axrco' + (r.co ? ' checked' : '') + (ed ? '' : ' disabled') + '><span><b>نقش تیمی (بیرونی)</b><small>فقط اسناد و کارهای تیم خودش؛ بخش‌هایی که داده‌شان به تفکیک تیم نیست بسته می‌ماند</small></span></label>'
        + '<div class="rla-grid">' + ACC_MODULES.map(([m, t, d]) => { const v = +(r.lv[m] || 0), off = r.co && !ACC_SCOPED.has(m) && v > 0;
            return '<div class="rla-row' + (off ? ' off' : '') + '"><span class="rla-rt"><b>' + esc(t) + '</b><small>' + esc(off ? 'برای نقش تیمی اعمال نمی‌شود' : d) + '</small></span>' + axSeg('axrm', m, v, -1) + '</div>'; }).join('') + '</div>'
        + '<div class="rla-mem"><b>اعضای این نقش (' + toFa(M.length) + ')</b>' + (M.length ? '<div>' + M.map(n => '<button type="button" class="rla-pill" data-axgo="' + esc(n) + '">' + avatarHtml(n, '', true) + esc(n) + '</button>').join('') + '</div>' : '<small>هنوز کسی این نقش را ندارد.</small>') + '</div>';
    }
    const mx = '<details class="rla-mx"><summary>مقایسهٔ همهٔ نقش‌ها</summary><div class="rla-mxw"><table><thead><tr><th></th>' + R.map(x => '<th>' + esc(x.t) + '</th>').join('') + '</tr></thead><tbody>'
      + ACC_MODULES.map(([m, t]) => '<tr><th>' + esc(t) + '</th>' + R.map(x => '<td>' + (+(x.lv[m] || 0) ? axLvChip(+x.lv[m]) : '<i class="rla-z">—</i>') + '</td>').join('') + '</tr>').join('') + '</tbody></table></div></details>';
    return '<div class="rla-split"><aside class="rla-ls"><div class="rla-lsh"><b>نقش‌ها</b>' + (ed ? '<button type="button" class="rla-btn" data-axrnew>' + AX_I.plus + 'نقش تازه</button>' : '') + '</div><div class="rla-lsb">' + list + '</div></aside>'
      + '<section class="rla-dt">' + det + '</section></div>' + mx;
  }
  /* ---------- سمت‌ها ---------- */
  function axPosHtml(){
    let names = []; try{ names = ogPositions().map(x => x.n).filter(Boolean); }catch(e){}
    accPeople().forEach(n => { const r = String(roleOf(n) || '').trim(); if(r && names.indexOf(r) === -1) names.push(r); });
    const cnt = {}; accPeople().forEach(n => { const r = String(roleOf(n) || '').trim(); if(r) cnt[r] = (cnt[r] || 0) + 1; });
    names.sort((a, b) => (cnt[b] || 0) - (cnt[a] || 0) || a.localeCompare(b, 'fa'));
    const q = accUi.q.trim(), R = accRoles(), ed = axCanEdit();
    const rows = names.filter(n => !q || pcHit(n, q)).map(n => { const x = acc.pos.get(n), def = accPosDefault(n), cur = x && x.r ? x.r : '';
      return '<div class="rla-pr"><span class="rla-rt"><b>' + esc(n) + '</b><small>' + (cnt[n] ? toFa(cnt[n]) + ' نفر' : 'بدون عضو') + '</small></span>'
        + '<select data-axpos="' + esc(n) + '"' + (ed ? '' : ' disabled') + '><option value="">خودکار — ' + esc((accRole(def) || {}).t || '') + '</option>' + R.map(r => '<option value="' + esc(r.k) + '"' + (cur === r.k ? ' selected' : '') + '>' + esc(r.t) + '</option>').join('') + '</select></div>'; }).join('');
    return '<p class="rla-hint">سمت فقط عنوان شغلی است؛ این‌جا تعیین می‌کنید هر سمت چه نقشی بگیرد. «خودکار» از الگوی پایهٔ سمت در چارت می‌آید. عضو تیم بیرونی نقش نوع تیمش را می‌گیرد، مگر سمتش این‌جا نقش داشته باشد.</p>'
      + '<label class="rla-q">' + AX_I.srch + '<input type="search" data-axq placeholder="جست‌وجوی سمت…" value="' + esc(accUi.q) + '"></label><div class="rla-pos">' + (rows || '<div class="rla-none">سمتی نیست.</div>') + '</div>';
  }
  /* ---------- سابقه ---------- */
  function axLogHtml(){ const L = Array.from(acc.log || []).sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, 200);
    if(!L.length) return '<div class="rla-none">هنوز تغییری ثبت نشده.</div>';
    return '<div class="rla-log">' + L.map(x => { let d = ''; try{ const t = new Date(x.at); d = toFa(new Intl.DateTimeFormat('fa-IR-u-nu-latn', {dateStyle: 'short', timeStyle: 'short'}).format(t)); }catch(e){}
      return '<div class="rla-lg">' + avatarHtml(x.by || '', '', true) + '<span><b>' + esc(x.w || '') + '</b><small>' + esc(x.by || '') + ' · ' + esc(d) + '</small></span></div>'; }).join('') + '</div>'; }
  /* ---------- بازبینی و فعال‌سازی ---------- */
  function axReviewHtml(){
    const Q = accPreview(), D = Q.diff, grp = ks => { const g = {}; ks.forEach(k => { const c = ACC_CAP[k] || ''; const m = c.split(':')[0]; (g[m] = g[m] || []).push(k); }); return g; };
    const nLost = D.reduce((a, x) => a + x.lost.length, 0), nGain = D.reduce((a, x) => a + x.gain.length, 0), carry = accWithPlan(Q.plan, () => accCarryOver());
    const pr = Q.plan.roles.length || Q.plan.pos.length ? '<div class="rla-rv-b"><b>آنچه خودکار ساخته می‌شود</b><ul>' + Q.plan.roles.map(([k, o]) => '<li>نقش «' + esc(o.t) + '» از اجازه‌های همان سمت</li>').join('')
      + Q.plan.pos.map(([pz, o]) => '<li>سمت «' + esc(pz) + '» ← نقش «' + esc(((Q.plan.roles.find(r => r[0] === o.r) || [])[1] || accRole(o.r) || {}).t || o.r) + '»</li>').join('') + carry.map(x => '<li>استثنای «' + esc(x.n) + '»: ' + Object.keys(x.ov).map(m => esc(axModT(m)) + ' ' + ACC_LV_T[x.ov[m]]).join('، ') + '</li>').join('') + '</ul></div>' : '';
    const ppl = D.map(x => { const p = accWithPlan(Q.plan, () => accProfile(x.n)); const g = grp(x.gain), l = grp(x.lost);
      const part = (G, cls, ttl) => Object.keys(G).length ? '<div class="rla-rv-g ' + cls + '"><u>' + ttl + '</u>' + Object.keys(G).map(m => '<span><b>' + esc(m === 'base' ? 'همه' : axModT(m)) + ':</b> ' + G[m].map(k => esc(axCapT(k))).join('، ') + '</span>').join('') + '</div>' : '';
      return '<details class="rla-rv-p"' + (x.lost.length ? ' open' : '') + '><summary>' + avatarHtml(x.n, '', true) + '<span><b>' + esc(x.n) + '</b><small>' + esc((p.R && p.R.t) || '') + '</small></span>'
        + (x.lost.length ? '<i class="rla-bd bad">−' + toFa(x.lost.length) + '</i>' : '') + (x.gain.length ? '<i class="rla-bd ok">+' + toFa(x.gain.length) + '</i>' : '') + (!x.lost.length && !x.gain.length ? '<i class="rla-bd">بی‌تغییر</i>' : '') + '</summary>'
        + part(l, 'lost', 'از دست می‌دهد') + part(g, 'gain', 'تازه می‌گیرد') + '</details>'; }).join('');
    return '<div class="rla-rv"><div class="rla-rv-h">' + AX_I.shield + '<span><b>بازبینی پیش از فعال‌سازی</b><small>دسترسی هر نفر در مدل فعلی و مدل تازه مقایسه شده. پس از فعال‌سازی هر وقت بخواهید با یک کلید برمی‌گردید؛ تنظیم‌های قبلی پاک نمی‌شوند.</small></span></div>'
      + '<div class="rla-kp"><span><b>' + toFa(D.length) + '</b><u>نفر</u></span><span class="' + (nLost ? 'bad' : 'ok') + '"><b>' + toFa(nLost) + '</b><u>اجازهٔ از دست‌رفته</u></span><span><b>' + toFa(nGain) + '</b><u>اجازهٔ تازه (از همان بخش‌ها)</u></span></div>'
      + pr + '<div class="rla-rv-l">' + ppl + '</div>'
      + '<div class="rla-rv-f"><button type="button" class="rla-btn" data-axrvx>انصراف</button><button type="button" class="rla-btn pri" data-axon>فعال‌سازی مدل تازه</button></div></div>';
  }
  /* ---------- بخش‌ها: تیم و سمت‌های هر بخش ---------- */
  const axt = {pick: null, pq: '', edit: '', org: 'pm', all: false};
  const AXT_X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>';
  function axtPickList(m, id){
    const P = accTeam(m).find(o => o.id === id), cur = new Set(((P && P.p) || []).map(nameKey)), q = axt.pq.trim(), org = accSkO(m);
    const A = accPeople().filter(n => !cur.has(nameKey(n))), mine = A.filter(n => accSideOf(n) === org), useAll = axt.all || !mine.length;
    const L = (useAll ? A : mine).filter(n => { if(!q) return true; let r = ''; try{ r = String(roleOf(n) || ''); }catch(e){} return pcHit(n + ' ' + r, q); }).slice(0, 40);
    const note = !mine.length ? '<div class="axt-pn">کسی به «' + esc(accOrgT(org)) + '» وصل نیست؛ همهٔ افراد آمده‌اند.</div>'
      : '<button type="button" class="axt-pn" data-axtall>' + (useAll ? 'فقط افراد «' + esc(accOrgT(org)) + '»' : 'نمایش افراد طرف‌های دیگر هم') + '</button>';
    return note + (L.map(n => { const o = accPosIn(n, m), sd = accSideOf(n); let r = ''; try{ r = String(roleOf(n) || ''); }catch(e){}
      return '<button type="button" class="axt-pi" data-axtpi="' + esc(n) + '">' + avatarHtml(n, '', true) + '<span><b>' + esc(n) + '</b><small>' + esc(r || 'بدون سمت') + (sd !== org ? ' · ' + esc(accOrgT(sd)) : '') + (o ? ' · اکنون ' + esc(o.t) : '') + '</small></span></button>'; }).join('')
      || '<div class="rla-none">کسی پیدا نشد.</div>');
  }
  const axtTier = k => '<i class="axt-tr t-' + k + '" title="' + esc((ACC_TIERS.find(x => x[0] === k) || [])[3] || '') + '">' + esc(accTierT(k)) + '</i>';
  function axtLanes(m, ed){
    return accTeam(m).map(o => {
      const pk = axt.pick && axt.pick.m === m && axt.pick.id === o.id;
      const chips = o.p.map(n => '<span class="axt-ch">' + avatarHtml(n, '', true) + '<b>' + esc(n) + '</b>'
        + (ed ? '<button type="button" class="axt-x" data-axtx="' + esc(m + '|' + o.id + '|' + n) + '" aria-label="برداشتن ' + esc(n) + '" title="برداشتن از ' + esc(o.t) + '">' + AXT_X + '</button>' : '') + '</span>').join('');
      return '<div class="axt-ln s-' + o.k + (pk ? ' pk' : '') + '"><div class="axt-lh"><i class="axt-dot"></i><span><b>' + esc(o.t) + '</b>' + axtTier(o.k) + '</span></div>'
        + '<div class="axt-cs">' + chips + (ed ? '<button type="button" class="axt-add' + (o.p.length ? ' ic' : '') + '" data-axtadd="' + esc(m + '|' + o.id) + '" aria-expanded="' + pk + '" title="افزودن ' + esc(o.t) + '">' + AX_I.plus + (o.p.length ? '' : '<span>افزودن</span>') + '</button>' : (o.p.length ? '' : '<i class="axt-0">—</i>')) + '</div>'
        + (pk ? '<div class="axt-pk"><label class="rla-q">' + AX_I.srch + '<input type="search" data-axtpq placeholder="جست‌وجوی نام یا سمت…" value="' + esc(axt.pq) + '" autocomplete="off"></label><div class="axt-pl">' + axtPickList(m, o.id) + '</div></div>' : '')
        + '</div>'; }).join('');
  }
  function axtEditHtml(m){
    const T = accTeam(m), opts = k => ACC_TIERS.map(([v, t]) => '<option value="' + v + '"' + (v === k ? ' selected' : '') + '>' + esc(t) + '</option>').join('');
    return '<div class="axt-ed">' + T.map(o => '<div class="axt-er"><i class="axt-dot t-' + o.k + '"></i><input type="text" data-axtpt="' + esc(m + '|' + o.id) + '" value="' + esc(o.t) + '" aria-label="نام سمت" maxlength="60">'
        + '<select data-axtpk="' + esc(m + '|' + o.id) + '" aria-label="سطح اختیار">' + opts(o.k) + '</select>'
        + '<button type="button" class="axt-x" data-axtpd="' + esc(m + '|' + o.id) + '" aria-label="حذف سمت" title="حذف سمت">' + AXT_X + '</button></div>').join('')
      + '<div class="axt-ef">' + (accSkO(m) !== 'pm' && canAny('users.manage') ? '<button type="button" class="rla-btn ghost axt-rm" data-axtrm="' + m + '">برداشتن این بخش از «' + esc(accOrgT(accSkO(m))) + '»</button>' : '')
      + '<button type="button" class="rla-btn" data-axtpn="' + m + '">' + AX_I.plus + 'سمت تازه</button><button type="button" class="rla-btn ghost" data-axtpr="' + m + '">' + AX_I.reset + 'نام‌های پیش‌فرض</button><button type="button" class="rla-btn pri" data-axte="' + m + '">تمام</button></div></div>';
  }
  function axtCard(m, t, d){
    const T = accTeam(m), ed = accTeamCanEdit(m), seen = new Set(), eding = ed && axt.edit === m, side = accSkO(m) !== 'pm';
    T.forEach(o => o.p.forEach(n => seen.add(nameKey(n))));
    const noMgr = !side && !T.some(o => o.k === 'mgr' && o.p.length);
    if(axt.mine && side) t = t + ' · ' + accOrgT(accSkO(m));
    let viaRole = 0; if(accOn() && !side){ try{ viaRole = accPeople().filter(n => !seen.has(nameKey(n)) && (accProfile(n).lv[m] || 0) >= 1).length; }catch(e){} }
    return '<article class="axt-c' + (noMgr ? ' nomgr' : '') + (eding ? ' eding' : '') + '" data-axtm="' + m + '"><header class="axt-h"><span class="axt-tt"><b>' + esc(t) + '</b><small>' + esc(d) + '</small></span>'
      + '<span class="axt-hb">' + (noMgr ? '<i class="rla-bd">بدون مدیر</i>' : '') + (seen.size ? '<em class="axt-n">' + toFa(seen.size) + ' نفر</em>' : '')
      + (ed && !eding ? '<button type="button" class="axt-eb" data-axte="' + m + '" title="نام سمت‌ها و سطح اختیار هر سمت">سمت‌ها</button>' : '') + '</span></header>'
      + (eding ? axtEditHtml(m) : '<div class="axt-ls">' + axtLanes(m, ed) + '</div>')
      + (viaRole && !eding ? '<footer class="axt-f">' + toFa(viaRole) + ' نفر دیگر از راه نقش به این بخش دسترسی دارند</footer>' : '') + '</article>';
  }
  const axtLegend = () => '<div class="axt-lg">' + ACC_TIERS.map(([k, t, , d]) => '<span class="t-' + k + '" title="' + esc(d) + '"><i class="axt-dot"></i><b>' + esc(t) + '</b><small>' + esc(d) + '</small></span>').join('') + '</div>';
  function axSecsHtml(only){
    const q = accUi.q.trim(), org = axt.org || 'pm', mod = m => ACC_MODULES.find(x => x[0] === m) || [m, m, ''];
    if(only){ axt.mine = true; const h = only.map(sk => { const x = mod(accSkM(sk)); return axtCard(sk, x[1], x[2]); }).join(''); axt.mine = false; return axtLegend() + '<div class="axt-g">' + h + '</div>'; }
    /* طرف‌ها: تیم مدیریت پیمان همهٔ بخش‌ها را دارد؛ هر طرف دیگر فقط بخش‌هایی که برایش ساخته شده */
    const has = o => o === 'pm' ? ACC_M : ACC_M.filter(m => acc.sec.has(accSk(m, o)));
    const cnt = o => { const S = new Set(); has(o).forEach(m => accTeam(accSk(m, o)).forEach(x => x.p.forEach(n => S.add(nameKey(n))))); return S.size; };
    const orgs = '<div class="axt-orgs" role="tablist" aria-label="طرف پروژه">' + accOrgs().map(([o, t]) => { const n = cnt(o), k = has(o).length;
        return '<button type="button" role="tab" aria-selected="' + (o === org) + '" class="' + (o === org ? 'on' : '') + '" data-axtorg="' + o + '"><b>' + esc(t) + '</b><small>' + (o === 'pm' || k ? toFa(k) + ' بخش' + (n ? ' · ' + toFa(n) + ' نفر' : '') : 'بخشی ندارد') + '</small></button>'; }).join('') + '</div>';
    let M = ACC_MODULES.filter(([m]) => has(org).indexOf(m) !== -1);
    if(q) M = M.filter(([m, t, d]) => pcHit(t + ' ' + d + ' ' + accTeam(accSk(m, org)).map(o => o.t + ' ' + o.p.join(' ')).join(' '), q));
    const nNo = org === 'pm' ? ACC_MODULES.filter(([m]) => !accTeam(m).some(o => o.k === 'mgr' && o.p.length)).length : 0;
    const rest = org === 'pm' ? [] : ACC_MODULES.filter(([m]) => has(org).indexOf(m) === -1);
    let adm = false; try{ adm = canAny('users.manage'); }catch(e){}
    const add = rest.length && adm ? '<div class="axt-addm"><u>افزودن بخش برای «' + esc(accOrgT(org)) + '»</u>' + rest.map(([m, t]) => '<button type="button" class="axt-am" data-axtnew="' + accSk(m, org) + '">' + AX_I.plus + esc(t) + '</button>').join('') + '</div>' : '';
    return orgs
      + '<div class="axt-top"><p class="rla-hint">' + (org === 'pm' ? 'هر بخش سمت‌های خودش را دارد و هر سمت یکی از چهار سطح اختیار را می‌گیرد. سمت در بخش بر نقش مقدم است.' + (nNo ? ' <b>' + toFa(nNo) + ' بخش هنوز مدیر ندارد.</b>' : '')
          : 'بخش‌هایی که «' + esc(accOrgT(org)) + '» در آن‌ها نماینده یا تیم دارد؛ هر بخش سمت‌های خود این طرف را دارد و همان سطح‌های اختیار را می‌گیرد.')
      + '</p><label class="rla-q">' + AX_I.srch + '<input type="search" data-axq placeholder="جست‌وجوی بخش، سمت یا نام…" value="' + esc(accUi.q) + '"></label></div>'
      + axtLegend()
      + (M.length ? '<div class="axt-g">' + M.map(([m, t, d]) => axtCard(accSk(m, org), t, d)).join('') + '</div>' : '<div class="rla-none">' + (q ? 'بخشی پیدا نشد.' : 'هنوز بخشی برای «' + esc(accOrgT(org)) + '» ساخته نشده.') + '</div>')
      + add;
  }
  /* پنجرهٔ «تیم بخش‌های من» برای مدیر هر بخش */
  function axtMineHtml(){ const mine = accSecMgrOf(activeUserName());
    return mine.length ? axSecsHtml(mine) : '<div class="rla-none">مدیر هیچ بخشی نیستید.</div>'; }
  window.accTeamModal = function(){ const mine = accSecMgrOf(activeUserName());
    return fxModal('axtModal', 'تیم بخش‌های من', mine.length ? 'مدیر ' + mine.map(x => '«' + axModT(x) + '»').join('، ') + ' هستید؛ افراد هر سمت و نام سمت‌ها را این‌جا تعیین کنید.' : '', '<div class="rla axt-mod">' + axtMineHtml() + '</div>', true); };
  function axtRepaint(){ try{ permRepaint(); }catch(e){} const b = document.querySelector('#axtModal .axt-mod'); if(b){ const sc = b.closest('.fx-bd, .modal'), y = sc ? sc.scrollTop : 0; b.innerHTML = axtMineHtml(); if(sc) sc.scrollTop = y; } }
  function axtFocusPick(){ requestAnimationFrame(() => { const i = document.querySelector('.axt-ln.pk [data-axtpq]'); if(i){ i.focus(); try{ i.setSelectionRange(i.value.length, i.value.length); }catch(e){} } }); }
  let axtBusy = false;
  async function axtSave(m, fn, msg, quiet){ if(axtBusy) return; axtBusy = true;
    try{ const T = accTeam(m), rv = fn(T); if(rv === false) return; await accSaveTeam(m, rv === null ? null : T); accLog('تیم بخش «' + axModT(m) + '»: ' + msg); if(!quiet) shrToast(msg); }
    catch(er){ showDialog('err', 'ذخیره نشد', (er && er.status === 403) || /42501/.test(String(er && er.body || '')) ? 'فقط مدیر سامانه یا مدیر همین بخش می‌تواند تیم آن را تغییر دهد.' : friendlyErr(er)); }
    finally{ axtBusy = false; axtRepaint(); } }
  const axtSplit = v => { const i = v.indexOf('|'); return [v.slice(0, i), v.slice(i + 1)]; };
  document.addEventListener('click', e => { const t = e.target; if(!t.closest) return; let x;
    if((x = t.closest('[data-axtorg]'))){ axt.org = x.dataset.axtorg; axt.edit = ''; axt.pick = null; axtRepaint(); return; }
    if((x = t.closest('[data-axtall]'))){ axt.all = !axt.all; const l = t.closest('.axt-pk') && t.closest('.axt-pk').querySelector('.axt-pl'); if(l && axt.pick) l.innerHTML = axtPickList(axt.pick.m, axt.pick.id); return; }
    if((x = t.closest('[data-axtnew]'))){ const sk = x.dataset.axtnew; if(!accTeamCanEdit(sk)) return; axt.edit = ''; axtSave(sk, () => {}, 'بخش «' + axModT(sk) + '» ساخته شد'); return; }
    if((x = t.closest('[data-axtrm]'))){ const sk = x.dataset.axtrm; if(!canAny('users.manage')) return;
      (async () => { const n = accTeam(sk).reduce((a, o) => a + o.p.length, 0);
        if(!(await askConfirm('برداشتن «' + axModT(sk) + '»', n ? toFa(n) + ' نفر در سمت‌های این بخش هستند و از آن برداشته می‌شوند.' : 'این بخش از فهرست این طرف برداشته می‌شود.', 'بردار'))) return;
        axt.edit = ''; axtSave(sk, () => null, '«' + axModT(sk) + '» برداشته شد'); })(); return; }
    if((x = t.closest('[data-axte]'))){ const m = x.dataset.axte; if(!accTeamCanEdit(m)) return; axt.edit = axt.edit === m ? '' : m; axt.pick = null; axtRepaint(); return; }
    if((x = t.closest('[data-axtadd]'))){ const [m, id] = axtSplit(x.dataset.axtadd); if(!accTeamCanEdit(m)) return; axt.pick = axt.pick && axt.pick.m === m && axt.pick.id === id ? null : {m, id}; axt.pq = ''; axtRepaint(); if(axt.pick) axtFocusPick(); return; }
    if((x = t.closest('[data-axtpi]')) && axt.pick){ const {m, id} = axt.pick, n = x.dataset.axtpi; if(!accTeamCanEdit(m)) return; axt.pick = null;
      axtSave(m, T => { T.forEach(o => { o.p = o.p.filter(v => nameKey(v) !== nameKey(n)); }); const P = T.find(o => o.id === id); if(!P) return false; P.p.push(n); }, n + ' ← ' + ((accTeam(m).find(o => o.id === id) || {}).t || '')); return; }
    if((x = t.closest('[data-axtx]'))){ const v = x.dataset.axtx, i1 = v.indexOf('|'), i2 = v.indexOf('|', i1 + 1), m = v.slice(0, i1), id = v.slice(i1 + 1, i2), n = v.slice(i2 + 1); if(!accTeamCanEdit(m)) return;
      const P = accTeam(m).find(o => o.id === id) || {};
      (async () => { let adm = false; try{ adm = canAny('users.manage'); }catch(er){}
        if(P.k === 'mgr' && !adm && nameKey(n) === nameKey(activeUserName()) && !(await askConfirm('برداشتن خودتان', 'با این کار دیگر مدیر «' + axModT(m) + '» نیستید و تیم آن را نمی‌توانید تغییر دهید.', 'بردار'))) return;
        axtSave(m, T => { const Q = T.find(o => o.id === id); if(!Q) return false; Q.p = Q.p.filter(w => nameKey(w) !== nameKey(n)); }, n + ' از «' + (P.t || '') + '» برداشته شد'); })(); return; }
    if((x = t.closest('[data-axtpn]'))){ const m = x.dataset.axtpn; if(!accTeamCanEdit(m)) return;
      axtSave(m, T => { T.splice(Math.max(0, T.length - 1), 0, {id: 'c' + Date.now().toString(36), t: 'سمت تازه', k: 'exp', p: []}); }, 'سمت تازه اضافه شد', true);
      setTimeout(() => { const L = document.querySelectorAll('.axt-c[data-axtm="' + m + '"] [data-axtpt]'); const i = L[L.length - 2] || L[L.length - 1]; if(i){ i.focus(); i.select(); } }, 350); return; }
    if((x = t.closest('[data-axtpd]'))){ const [m, id] = axtSplit(x.dataset.axtpd); if(!accTeamCanEdit(m)) return; const P = accTeam(m).find(o => o.id === id); if(!P) return;
      (async () => { if(P.p.length && !(await askConfirm('حذف سمت «' + P.t + '»', toFa(P.p.length) + ' نفر در این سمت هستند و از تیم این بخش برداشته می‌شوند.', 'حذف'))) return;
        axtSave(m, T => { const i = T.findIndex(o => o.id === id); if(i === -1) return false; T.splice(i, 1); }, 'سمت «' + P.t + '» حذف شد'); })(); return; }
    if((x = t.closest('[data-axtpr]'))){ const m = x.dataset.axtpr; if(!accTeamCanEdit(m)) return;
      axtSave(m, T => { const D = accPosDef(m); const keep = []; T.forEach(o => o.p.forEach(n => keep.push([o.k, n]))); T.length = 0; D.forEach(o => T.push(o)); keep.forEach(([k, n]) => { const d = D.find(o => o.k === k) || D[D.length - 1]; if(!d.p.some(w => nameKey(w) === nameKey(n))) d.p.push(n); }); }, 'نام سمت‌ها به پیش‌فرض برگشت'); return; }
    if(axt.pick && !t.closest('.axt-pk')){ axt.pick = null; axtRepaint(); }
  });
  document.addEventListener('change', e => { const t = e.target; if(!t.matches) return;
    if(t.matches('[data-axtpt]')){ const [m, id] = axtSplit(t.dataset.axtpt), v = t.value.trim(); if(!accTeamCanEdit(m)) return; if(!v){ axtRepaint(); return; }
      axtSave(m, T => { const P = T.find(o => o.id === id); if(!P || P.t === v) return false; P.t = v; }, 'نام سمت: ' + v, true); return; }
    if(t.matches('[data-axtpk]')){ const [m, id] = axtSplit(t.dataset.axtpk); if(!accTeamCanEdit(m)) return;
      axtSave(m, T => { const P = T.find(o => o.id === id); if(!P) return false; P.k = t.value; }, 'سطح اختیار سمت: ' + accTierT(t.value), true); }
  });
  document.addEventListener('input', e => { const t = e.target; if(!t.matches || !t.matches('[data-axtpq]') || !axt.pick) return; axt.pq = t.value;
    const l = t.closest('.axt-pk') && t.closest('.axt-pk').querySelector('.axt-pl'); if(l) l.innerHTML = axtPickList(axt.pick.m, axt.pick.id); });
  document.addEventListener('keydown', e => { const t = e.target; if(!t.matches) return;
    if(t.matches('[data-axtpq]') && axt.pick){ if(e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); axt.pick = null; axtRepaint(); }
      else if(e.key === 'Enter'){ e.preventDefault(); const b = t.closest('.axt-pk').querySelector('[data-axtpi]'); if(b) b.click(); } return; }
    if(t.matches('[data-axtpt]') && e.key === 'Enter'){ e.preventDefault(); t.blur(); } }, true);
  function accPanelHtml(){
    if(accUi.old) return '<div class="rla-oldbar"><button type="button" class="rla-btn" data-axold="0">' + AX_I.shield + 'برگشت به صفحهٔ تازهٔ دسترسی</button></div>' + permPanelHtml0();
    const on = accOn(), P = accPeople(), nOv = Array.from(acc.usr.values()).filter(u => u.ov && Object.keys(u.ov).length).length;
    const tabs = [['secs', AX_I.sec, 'بخش‌ها'], ['people', AX_I.ppl, 'افراد'], ['roles', AX_I.role, 'نقش‌ها'], ['pos', AX_I.pos, 'سمت‌ها'], ['log', AX_I.log, 'سابقه']];
    let body = '';
    if(accUi.review) body = axReviewHtml();
    else body = accUi.tab === 'secs' ? axSecsHtml() : accUi.tab === 'roles' ? axRolesHtml() : accUi.tab === 'pos' ? axPosHtml() : accUi.tab === 'log' ? axLogHtml() : axPeopleHtml();
    return '<div class="rla" id="accCenter">'
      + '<div class="rla-hd"><span><b>نقش‌ها و دسترسی</b><small>هر بخش سمت‌های خودش را دارد (مثلاً مدیر اجرا، سرپرست کارگاه، کارشناس اجرا) و هر سمت یکی از چهار سطح اختیار. بقیهٔ افراد دسترسی را از نقششان می‌گیرند.</small></span>'
      +   '<div class="rla-kp"><span><b>' + toFa(accRoles().length) + '</b><u>نقش</u></span><span><b>' + toFa(P.length) + '</b><u>عضو</u></span><span><b>' + toFa(nOv) + '</b><u>استثنا</u></span></div></div>'
      + (on ? '<div class="rla-st on">' + AX_I.shield + '<span><b>مدل «نقش × بخش» فعال است</b><small>همهٔ تصمیم‌های دسترسی از همین صفحه می‌آید.</small></span>' + (axCanEdit() ? '<button type="button" class="rla-btn" data-axoff>برگشت به مدل قبلی</button>' : '') + '</div>'
            : (accUi.review ? '' : '<div class="rla-st">' + AX_I.shield + '<span><b>پیش‌نمایش — هنوز فعال نیست</b><small>تا فعال‌سازی، دسترسی‌ها مثل قبل است. تغییرات این صفحه ذخیره می‌شود و بعد از فعال‌سازی اعمال.</small></span>'
              + (axCanEdit() ? '<button type="button" class="rla-btn pri" data-axrv>بازبینی و فعال‌سازی</button>' : '') + '<button type="button" class="rla-btn ghost" data-axold="1">صفحهٔ قبلی</button></div>'))
      + (accUi.review ? '' : '<nav class="rla-tabs" role="tablist">' + tabs.map(([k, ic, t]) => '<button type="button" role="tab" aria-selected="' + (accUi.tab === k) + '" class="' + (accUi.tab === k ? 'on' : '') + '" data-axtab="' + k + '">' + ic + '<span>' + t + '</span></button>').join('') + '</nav>' + (accUi.tab === 'secs' ? '' : axLegend()))
      + '<div class="rla-body">' + body + '</div></div>';
  }
  /* ---------- رویدادها ---------- */
  /* دادن، گرفتن یا برداشتن یک ویژگی جداگانه برای نفر n؛ run(کار، متن سابقه، پیام) */
  function axFeatClick(x, n, run){ if(!axFeatEd(n)) return;
    if(x.matches('[data-axfdel]')){ const k = x.dataset.axfdel; run(async () => { await permUserSave(n, k, null); accTouch(); }, 'ویژگی «' + axCapT(k) + '» برای «' + n + '» به سمتش برگشت', 'به سمتش برگشت'); return; }
    const sl = x.closest('.rla-fa').querySelector('[data-axfk]'), k = sl ? sl.value : '', v = x.dataset.axfset === '1'; if(!k){ shrToast('اول ویژگی را انتخاب کنید'); return; }
    run(async () => { await permUserSave(n, k, v); accTouch(); }, 'ویژگی «' + axCapT(k) + '» ' + (v ? 'به «' + n + '» داده شد' : 'از «' + n + '» گرفته شد'), v ? 'ویژگی داده شد' : 'ویژگی گرفته شد'); }
  function axPaint(){ try{ permRepaint(); }catch(e){} }
  async function axRun(fn, okMsg){ if(accUi.busy) return; accUi.busy = true; try{ await fn(); if(okMsg) shrToast(okMsg); }catch(er){ showDialog('err', 'ذخیره نشد', friendlyErr(er)); }finally{ accUi.busy = false; axPaint(); } }
  const axRoleObj = k => { const s = acc.roles.get(k) || {}; const r = accRole(k) || {}; return Object.assign({}, s, {t: r.t, d: r.d || '', side: r.side || 'pm', co: r.co ? 1 : 0, lv: Object.assign({}, r.lv || {})}); };
  document.addEventListener('click', e => { const t = e.target; if(!t.closest || !t.closest('#accCenter, .rla-oldbar')) return;
    const g = sel => t.closest(sel);
    let x;
    if((x = g('[data-axtab]'))){ accUi.tab = x.dataset.axtab; accUi.q = ''; axPaint(); return; }
    if((x = g('[data-axold]'))){ accUi.old = x.dataset.axold === '1'; axPaint(); return; }
    if((x = g('[data-axsel]'))){ accUi.sel = x.dataset.axsel; axPaint(); return; }
    if((x = g('[data-axgo]'))){ accUi.tab = 'people'; accUi.sel = x.dataset.axgo; accUi.q = ''; axPaint(); return; }
    if((x = g('[data-axrsel]'))){ accUi.role = x.dataset.axrsel; axPaint(); return; }
    if(g('[data-axrv]')){ accUi.review = true; axPaint(); return; }
    if(g('[data-axrvx]')){ accUi.review = false; axPaint(); return; }
    if(!axCanEdit()) return;
    if((x = g('[data-axfdel], [data-axfset]'))){ axFeatClick(x, accUi.sel, (fn, log, msg) => axRun(async () => { await fn(); accLog(log); }, msg)); return; }
    if(g('[data-axon]')){ axRun(async () => { await accActivate(true); accUi.review = false; }, 'مدل تازهٔ دسترسی فعال شد'); return; }
    if(g('[data-axoff]')){ (async () => { if(!(await askConfirm('برگشت به مدل قبلی', 'دسترسی‌ها دوباره از مرکز قبلی (سطح، سمت و استثناها) خوانده می‌شود. تنظیم‌های مدل تازه می‌ماند.', 'برگشت'))) return; axRun(() => accActivate(false), 'مدل قبلی برگشت'); })(); return; }
    if((x = g('[data-axpm]'))){ const n = accUi.sel, m = x.dataset.axpm, v = +x.dataset.axv; const p = accProfile(n), cur = Object.assign({}, acc.usr.get(nameKey(n)) || {}); const ov = Object.assign({}, cur.ov || {});
      if(v === +(p.R.lv[m] || 0) && !(p.R.co && !ACC_SCOPED.has(m))) delete ov[m]; else ov[m] = v; cur.ov = ov; axRun(() => accSaveUser(n, cur)); return; }
    if((x = g('[data-axpmr]'))){ const n = accUi.sel, cur = Object.assign({}, acc.usr.get(nameKey(n)) || {}); const ov = Object.assign({}, cur.ov || {}); delete ov[x.dataset.axpmr]; cur.ov = ov; axRun(() => accSaveUser(n, cur)); return; }
    if((x = g('[data-axrm]'))){ const k = accUi.role, o = axRoleObj(k); o.lv[x.dataset.axrm] = +x.dataset.axv; axRun(() => accSaveRole(k, o)); return; }
    if(g('[data-axrnew]') || g('[data-axrdup]')){ const src = g('[data-axrdup]') ? axRoleObj(accUi.role) : {lv: Object.assign({}, ACC_ROLE_DEF.expert.lv), side: 'pm', co: 0, d: ''};
      const k = 'r' + Date.now().toString(36); src.t = g('[data-axrdup]') ? 'رونوشت ' + src.t : 'نقش تازه'; delete src.del; accUi.role = k; axRun(() => accSaveRole(k, src), 'نقش ساخته شد'); return; }
    if(g('[data-axrrst]')){ const k = accUi.role; axRun(() => accSaveRole(k, null), 'نقش به پیش‌فرض برگشت'); return; }
    if(g('[data-axrdel]')){ const k = accUi.role, M = axRoleMembers(k); (async () => {
      if(!(await askConfirm('حذف نقش', M.length ? toFa(M.length) + ' نفر این نقش را دارند و به نقش خودکارِ سمتشان برمی‌گردند.' : 'این نقش حذف شود؟', 'حذف'))) return;
      axRun(async () => { for(const [pz, o] of Array.from(acc.pos.entries())) if(o.r === k) await accSavePos(pz, ''); for(const [nk, o] of Array.from(acc.usr.entries())) if(o.r === k){ const c = Object.assign({}, o); delete c.r; await accSaveUser(nk, c); }
        await accSaveRole(k, null); accUi.role = ''; }, 'نقش حذف شد'); })(); return; }
  });
  document.addEventListener('change', e => { const t = e.target; if(!t.closest || !t.closest('#accCenter') || !axCanEdit()) return;
    if(t.matches('[data-axrole]')){ const n = accUi.sel, cur = Object.assign({}, acc.usr.get(nameKey(n)) || {}); if(t.value) cur.r = t.value; else delete cur.r; axRun(() => accSaveUser(n, cur), 'نقش ذخیره شد'); return; }
    if(t.matches('[data-axexp]')){ const n = accUi.sel, cur = Object.assign({}, acc.usr.get(nameKey(n)) || {}), v = normDate(t.value || '');
      if(t.value && !v){ showDialog('warn', 'تاریخ نادرست', 'تاریخ را مثل ۱۴۰۵/۱۲/۲۹ بنویسید.'); return; } if(v) cur.exp = v; else delete cur.exp; axRun(() => accSaveUser(n, cur), v ? 'پایان دسترسی ثبت شد' : 'پایان دسترسی برداشته شد'); return; }
    if(t.matches('[data-axpos]')){ axRun(() => accSavePos(t.dataset.axpos, t.value), 'نقش سمت ذخیره شد'); return; }
    if(t.matches('[data-axrt], [data-axrd]')){ const k = accUi.role, o = axRoleObj(k); if(t.matches('[data-axrt]')){ const v = t.value.trim(); if(!v) return; o.t = v; } else o.d = t.value.trim(); axRun(() => accSaveRole(k, o)); return; }
    if(t.matches('[data-axrco]')){ const k = accUi.role, o = axRoleObj(k); o.co = t.checked ? 1 : 0; axRun(() => accSaveRole(k, o)); return; }
  });
  let axQT = null;
  document.addEventListener('input', e => { const t = e.target; if(!t.matches || !t.matches('#accCenter [data-axq]')) return; clearTimeout(axQT);
    axQT = setTimeout(() => { accUi.q = t.value; const pos = t.selectionStart; axPaint(); const q = document.querySelector('#accCenter [data-axq]'); if(q){ q.focus(); try{ q.setSelectionRange(pos, pos); }catch(er){} } }, 180); });

  /* ====== دروازهٔ اکسل: فعلاً فقط مدیر سامانه؛ مدیر می‌تواند «ورود و خروج اکسل» را به سطح، سمت یا شخص بدهد ====== */
  function xlOk(){ try{ return !!currentUser && can('xl.io'); }catch(e){ return false; } }
  window.xlOk = xlOk;
  const XL_SEL = '[data-xlhub], .ws-bxl, .adm-export, .adm-xbtn.xls, .ico-btn.xls, [data-wup], [data-wfup], [data-wfdl], [data-wfpay], [data-wdl], [data-gtexp], [data-ulx="xls"], [data-mqwx], [data-mqmatx], [data-mqbx], #xlsPick, #xlsTpl, [data-whcsv], [data-qccsv], [data-pccsv], [data-mccsv], [data-rpxl], [data-ctdxl], #crewXls, .xls-block, input[type=file][accept*="xls"], input[type=file][accept*="csv"]';
  function xlNo(){ try{ showDialog('warn', 'اکسل فقط با اجازهٔ مدیر', 'دانلود و بارگذاری اکسل فعلاً فقط با مدیر سامانه است. اگر لازم دارید، از مدیر بخواهید «ورود و خروج اکسل» را برایتان باز کند.'); }catch(e){ alert('اکسل فقط با اجازهٔ مدیر سامانه'); } }
  function xlSync(){ const on = xlOk(), de = document.documentElement; if(de.classList.contains('no-xl') === on) de.classList.toggle('no-xl', !on); }
  window.xlSync = xlSync;
  document.addEventListener('click', e => { if(xlOk()) return; const t = e.target && e.target.closest && e.target.closest(XL_SEL); if(!t) return; e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); xlNo(); }, true);
  document.addEventListener('change', e => { if(xlOk()) return; const t = e.target; if(t && t.matches && t.matches('input[type=file][accept*="xls"], input[type=file][accept*="csv"]')){ t.value = ''; e.stopImmediatePropagation(); xlNo(); } }, true);
  /* خود کتابخانه هم: نوشتن و خواندن فایل بدون اجازه انجام نمی‌شود (هر دکمه‌ای که از قلم افتاده باشد) */
  (function(){ const wrap = X => { if(!X || typeof X !== 'object') return X; ['writeFile', 'writeFileXLSX', 'read', 'readFile'].forEach(f => { const o = X[f]; if(typeof o !== 'function' || o.__xlg) return; const w = function(){ if(!xlOk() && !(Date.now() - (window.__xlFree || 0) < 120000)){ xlNo(); throw new Error('اکسل فقط با اجازهٔ مدیر سامانه'); } return o.apply(this, arguments); }; w.__xlg = 1; try{ X[f] = w; }catch(e){} }); return X; };
    let cur = window.XLSX;
    try{ Object.defineProperty(window, 'XLSX', {configurable: true, get(){ return wrap(cur); }, set(v){ cur = v; }}); }catch(e){} })();
  uiSync(xlSync, 5000);
  const PERM_CACHE_KEY = 'siteLogM.permLists.v1';
  /* دسترسی‌ها برای هر پروژه جدا. کلید اجازه در پروژهٔ غیر اصلی با «@شناسهٔ پروژه» ذخیره می‌شود (k@px).
     پروژهٔ اصلی همان ردیف‌های قبلی (بی‌@) را می‌خواند و ردیف‌های پروژه‌های دیگر به هم نمی‌رسند. بی‌تغییر پایگاه‌داده. */
  const permPid = () => { try{ return localStorage.getItem('siteLogM.project.v1') || 'p1'; }catch(e){ return 'p1'; } };
  const permKeyW = k => { const p = permPid(); return p === 'p1' ? k : k + '@' + p; };
  /* حذف گروهی فقط در همین پروژه: اصلی = ردیف‌های بی‌@؛ بقیه = ردیف‌های @پروژه */
  const permScopeQ = () => { const p = permPid(); return p === 'p1' ? '&value=not.like.' + encodeURIComponent('*@*') : '&value=like.' + encodeURIComponent('*@' + p + '=*'); };
  const permKeyR = raw => { const i = raw.indexOf('@'), p = permPid(); if(i < 0) return p === 'p1' ? raw : null; return raw.slice(i + 1) === p ? raw.slice(0, i) : null; };
  function permLoad(lists){
    try{ if(lists && (lists[ACC_K_ROLE] || lists[ACC_K_POS] || lists[ACC_K_USR] || lists[ACC_K_SEC] || lists.__acc)) accLoad(lists); }catch(e){}
    try{
      const rr = (lists && lists[PERM_ROLE_KIND]) || [];
      const m2 = {};
      rr.forEach(v => { const i = String(v).indexOf('='); if(i < 1) return; const k = permKeyR(String(v).slice(0, i)); if(!k) return; m2[k] = String(v).slice(i + 1).split('|').map(x => x.trim()).filter(Boolean); });
      permRoleMap = Object.keys(m2).length ? m2 : null;
      const ur = (lists && lists[PERM_USER_KIND]) || [];
      const m3 = {};
      ur.forEach(v => {
        const [nm, rest] = String(v).split('¦');
        if(!nm || !rest) return;
        const i = rest.indexOf('='); if(i < 1) return;
        const nk = nameKey(nm), k = permKeyR(rest.slice(0, i)); if(!k) return;
        (m3[nk] = m3[nk] || {})[k] = rest.slice(i + 1) === '1';
      });
      permUserMap = m3;
    }catch(e){}
    setTimeout(() => { try{ xlSync(); }catch(e){} try{ afPathHintSync(); }catch(e){} }, 0);
    try{
      const raw = (lists && lists[PERM_KIND]) || [];
      const m = {};
      raw.forEach(v => {
        const i = String(v).indexOf('=');
        if(i < 1) return;
        const k = permKeyR(String(v).slice(0, i)); if(!k) return;
        m[k] = String(v).slice(i + 1).split(',').map(x => parseInt(x, 10))
          .filter(x => (x >= 1 && x <= 9) || (x <= -7 && x >= -9));
      });
      permMap = Object.keys(m).length ? m : null;
    }catch(e){ permMap = null; }
    try{ setTimeout(uiKick, 0); }catch(e){}
  }
  async function permSave(k, levels){
    permMap = permMap || {};
    /* سطوح تازه همیشه صریح ذخیره می‌شوند (روشن: عدد، خاموش: منفی) */
    const pos = levels.filter(L => L > 0);
    permMap[k] = pos.concat(PERM_NEW.filter(L => pos.indexOf(L) === -1).map(L => -L)).sort((a, b) => a - b);
    const v = permKeyW(k) + '=' + permMap[k].join(',');
    try{
      await listsDel(PERM_KIND, {like: permKeyW(k) + '=*'});
    }catch(e){}
    await listsPut([{kind: PERM_KIND, value: v}], 'merge');
    clearNetCache();
  }
  async function permRoleSave(k, roles){
    const row = R => ({kind: PERM_ROLE_KIND, value: permKeyW(k) + '=' + R.join('|')}), old = permRoleMap && permRoleMap[k];
    try{ await listsDel(PERM_ROLE_KIND, {like: permKeyW(k) + '=*'}); }catch(e){}
    /* ثبت نشد: ردیف قبلی برمی‌گردد تا اجازه بی‌صدا به پیش‌فرض نیفتد */
    try{ await listsPut([row(roles)], 'merge'); }catch(e){ if(old) await listsPut([row(old)], 'merge').catch(() => {}); throw e; }
    permRoleMap = permRoleMap || {}; permRoleMap[k] = roles.slice();
    clearNetCache();
  }
  /* استثنای فردی: true مجاز، false ممنوع، null برداشتن استثنا */
  async function permUserSave(name, k, val){
    const nk = nameKey(name);
    permUserMap[nk] = permUserMap[nk] || {};
    try{ await listsDel(PERM_USER_KIND, {like: name + '¦' + permKeyW(k) + '=*'}); }catch(e){}
    if(val == null){ delete permUserMap[nk][k]; }
    else{
      permUserMap[nk][k] = !!val;
      await listsPut([{kind: PERM_USER_KIND, value: name + '¦' + permKeyW(k) + '=' + (val ? '1' : '0')}], 'merge');
    }
    clearNetCache();
  }
  /* جدول دوم «پیش‌فرض پیشنهادی» (PERM_PRESET) حذف شد؛ پیش‌فرض فقط def خود هر اجازه در PERM_CAPS است (یک منبع) */
  async function permReset(){
    try{
      await supaFetch('lists?kind=eq.' + encodeURIComponent(PERM_KIND) + permScopeQ(), {method:'DELETE'});
    }catch(e){}
    permMap = null;
    clearNetCache();
  }

  /* سطح ۵ فقط در بخش کارگری فرق دارد؛ بقیهٔ برنامه با آن مثل سطح ۳
     رفتار می‌کند، وگرنه همهٔ مقایسه‌های «<= ۲» و «=== ۳» می‌شکست. */
  const rawLevel = () => (isAdminUser() ? 1 : levelOf(activeUserName()));

  /* سمتِ ثبت‌شده در پنل مدیریت (جدول people) همیشه مقدم است.؛ برای همین تغییر سمت در پنل،
     در پروفایل، گزارش‌ها و پرینت‌ها دیده نمی‌شد و با هر ورود یا عوض
     کردن عکس، سمت قدیمی دوباره روی پایگاه‌داده نوشته می‌شد. */
  /* «تأسیسات برقی» در همهٔ سامانه «تأسیسات الکتریکال» است؛ داده‌های قدیمی (سمت، رشته) هنگام خواندن همین می‌شوند */
  const elecNorm = v => String(v == null ? '' : v).replace(/ت[أا]سیسات\s*برق[یي]?(?![\u0600-\u06FF])/g, 'تأسیسات الکتریکال');
  window.elecNorm = elecNorm;
  function roleOf(name){ return elecNorm(roleOf0(name)); }
  function roleOf0(name){
    try{ const pr = pjRoleOf(name); if(pr) return pr; }catch(e){}
    /* پروژهٔ غیر اصلی: سمت فقط از عضویت همین پروژه؛ سمتِ پروژهٔ دیگر (مثلاً «مدیر سامانه») به این پروژه نمی‌آید */
    try{ if(window.__pjScoped && window.__pjScoped()) return ''; }catch(e){}
    try{
      const row = (typeof personRow === 'function') ? personRow(name) : null;
      const r = row && String(row.role || '').trim();
      if(r && r !== '—') return r;
      if(row && r === '—') return '';
    }catch(e){}
    return '';
  }

