  /* ====== افراد و سمت‌های هر طرف (بخش «هویت و نام» در میز تکمیل پرونده) ======
     هر نفر یک ردیف جمع‌شده است: عکس، نام، سمت و چیزهایی که تأیید می‌کند؛ با زدن ردیف همان‌جا باز و کامل می‌شود.
     سمت از فهرست سمت‌های همان طرف در «دسترسی‌ها» می‌آید، پس پرونده، چارت و دسترسی یکی می‌ماند. ذخیره: c.r (ctcRead در contracts-file.js).
     تأییدکننده: org/approvers.js · ظاهر: css/715-people.css */
  const ppsAv = n => n ? avatarHtml(n, '', true) : '<span class="ava">' + icon('user') + '</span>';
  const ppsSum = ap => { const t = aprTx(ap); return t ? '<em>' + icon('check') + esc(t) + '</em>' : ''; };
  /* چیزهایی که این شخص تأیید می‌کند */
  const ppsApr = (attr, ap) => { const ok = aprCan(); return '<div class="pps-k" role="group" aria-label="تأیید می‌کند"><input type="hidden" ' + attr + '="ap" value="' + esc(ap || '') + '">' + APR_K.map(([k, n]) => '<button type="button" data-ppsk="' + k + '" aria-pressed="' + aprHas(ap, k) + '"' + (ok ? '' : ' disabled') + '><i>' + icon('check') + '</i>' + n + '</button>').join('') + '</div>'; };
  function ctcRepRowHtml(x, on){
    x = x || {}; const f = (k, l, v, a) => '<label class="fdk-f' + (k === 'sh' ? ' ctc-rsh' : '') + '"><span>' + l + '</span><input type="' + (k === 'p' ? 'tel' : 'text') + '" data-ctr="' + k + '" value="' + esc(v || '') + '" autocomplete="off"' + (a || '') + '></label>', no = can('ctr.contact') ? '' : ' disabled';
    return '<div class="ctc-rep pps-r" data-on="' + (on ? 1 : 0) + '"><div class="pps-h"><button type="button" class="pps-av" data-ctava="' + esc(x.n || '') + '" aria-label="عکس"' + (x.n ? '' : ' disabled') + '>' + ppsAv(x.n) + '</button><button type="button" class="pps-t" data-ppst="1" aria-expanded="' + !!on + '"><span><b>' + esc(x.n || 'نفر تازه') + '</b><small>' + esc(x.r || 'بدون سمت') + '</small></span>' + ppsSum(x.ap) + icon('caret-down', 'pps-c') + '</button></div>'
      + '<div class="pps-b"' + (on ? '' : ' hidden') + '><div class="fdk-g">' + f('n', 'نام', x.n, no) + f('r', 'سمت', x.r, ' data-list="ppsRoleList"' + no) + f('p', 'تلفن', x.p, ' dir="ltr" inputmode="tel" placeholder="09xxxxxxxxx"' + no) + f('sh', 'سهم ٪', x.sh ? toFa(x.sh) : '', ' inputmode="decimal"' + no)
      + '<div class="fdk-f w"><span>تأیید می‌کند</span>' + ppsApr('data-ctr', x.ap) + '</div></div><div class="pps-f">' + ctcRepAccHtml(x) + (no ? '' : '<button type="button" class="pps-x" data-ctcrepx="1">حذف از پرونده</button>') + '</div></div></div>';
  }
  function ppsHtml(c, t){
    let adm = false; try{ adm = isAdminUser(); }catch(e){} ppsRoles(t);
    return '<div class="pps"><h4 class="fdk-gt">افراد و سمت‌ها' + (adm ? '<button type="button" class="ctx-lk" data-axpgo="' + esc({emp: 'emp', cons: 'cons', own: 'own'}[t] || 'ctr') + '">دسترسی این طرف</button>' : '') + '</h4><div class="ctc-reps idn-l">' + ctrRepsOf(c).map(x => ctcRepRowHtml(x)).join('') + '</div>'
      + (can('ctr.contact') ? '<button type="button" class="ctc-add" data-ctcrep="1">' + icon('plus') + 'افزودن نفر</button>' : '') + '</div>';
  }
  /* سمت‌های پیشنهادی هر ردیف؛ عنوان رایجی که نام طرف دیگری را دارد نمی‌آید */
  function ppsRoles(t){ const sd = !t || t === 'sup' ? 'ctr' : t, L = CTC_ROLES.filter(n => (sd === 'emp' || !/کارفرما/.test(n)) && (sd === 'ctr' || !/پیمانکار/.test(n)));
    ctrContacts.forEach(c => { if(c && (c.t || 'ctr') === (t || 'ctr')) (Array.isArray(c.r) ? c.r : []).forEach(x => x && x.r && L.push(x.r)); }); ctrRoleFill('ppsRoleList', sd, L); }
  /* ردیف بسته همیشه همان چیزی را می‌گوید که در خانه‌های باز نوشته شده */
  function ppsSync(r){ const v = k => String((r.querySelector('[data-ctr="' + k + '"]') || {}).value || '').trim(), n = v('n'), a = r.querySelector('.pps-av'), t = r.querySelector('.pps-t'), em = t.querySelector('em');
    t.querySelector('b').textContent = n || 'نفر تازه'; t.querySelector('small').textContent = v('r') || 'بدون سمت'; if(em) em.remove(); t.querySelector('span').insertAdjacentHTML('afterend', ppsSum(v('ap')));
    if(a.dataset.ctava !== n){ a.dataset.ctava = n; a.disabled = !n; a.innerHTML = ppsAv(n); } }
  function ppsOpen(r, on){ const b = r.querySelector('.pps-b'); r.dataset.on = on ? 1 : 0; r.querySelector('.pps-t').setAttribute('aria-expanded', !!on); b.hidden = !on; if(on) moIn(b, 'down'); }
  document.addEventListener('input', e => { const i = e.target; if(i.matches && i.matches('.pps-r [data-ctr]')) ppsSync(i.closest('.pps-r')); });
  document.addEventListener('change', e => { const i = e.target; if(i.matches && i.matches('.pps-r [data-ctr]')) ppsSync(i.closest('.pps-r')); });
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-ppst], [data-ppsk]'); if(!t) return;
    if(t.dataset.ppst){ const r = t.closest('.pps-r'); ppsOpen(r, r.dataset.on !== '1'); return; }
    const g = t.closest('.pps-k'), h = g.querySelector('input'), on = t.getAttribute('aria-pressed') !== 'true'; t.setAttribute('aria-pressed', on);
    h.value = [...g.querySelectorAll('[data-ppsk][aria-pressed="true"]')].map(x => x.dataset.ppsk).join(','); h.dispatchEvent(new Event('input', {bubbles: true})); });
  document.addEventListener('pm:ava', e => document.querySelectorAll('.pps-av').forEach(a => { if(a.dataset.ctava && nameKey(a.dataset.ctava) === nameKey(e.detail)) a.innerHTML = ppsAv(a.dataset.ctava); }));
