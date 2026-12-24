  /* کارت «راه‌اندازی دسترسی»: دو قدم به ترتیب — قالب سمت‌ها، بعد حالت سمت‌محور. وقتی هر دو انجام شد یک خط وضعیت. */
  /* خروجی دسترسی مؤثر هر نفر برای مقایسه با سرور تازه (backend/src/db/compare-access.ts) */
  window.permExport = function(){
    try{ const P = ogPeople(), caps = PERM_CAPS.map(c => c.k);
      const people = P.map(n => { const o = {}; caps.forEach(k => { try{ o[k] = !!canUser(n, k); }catch(e){ o[k] = false; } });
        let lv = null, rl = ''; try{ lv = levelOf(n); }catch(e){} try{ rl = String(roleOf(n) || ''); }catch(e){} return {name: n, level: lv, role: rl, caps: o}; });
      const data = {project: (window.pjCur && window.pjCur().name) || '', at: new Date().toISOString(), mode: permPosMode() ? 'position' : 'level', people};
      const b = new Blob([JSON.stringify(data, null, 1)], {type: 'application/json'}), a = document.createElement('a');
      a.href = URL.createObjectURL(b); a.download = 'access-' + toEn(todayShamsi()).replace(/\//g, '-') + '.json'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
      shrToast('خروجی دسترسی ' + toFa(people.length) + ' نفر ساخته شد');
    }catch(e){ showDialog('err', 'ساخته نشد', friendlyErr(e)); }
  };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-permexp]'); if(!b) return; e.preventDefault(); window.permExport(); });
  function permSetupHtml(people){ return permSetupHtml0(people) + '<div class="psu-exp"><button type="button" class="pp-btn" data-permexp>خروجی دسترسی‌ها برای انتقال</button><small>فایل دسترسی مؤثر هر نفر، برای مقایسه با سرور تازه پیش از روز انتقال</small></div>'; }
  function permSetupHtml0(people){
    const miss = ogTplMissing(), pos = permPosMode();
    if(!miss.length && pos) return '<div class="psu done"><span class="psu-ok">' + icon('check') + '</span><b>دسترسی‌ها سمت‌محورند</b><small>هر نفر اجازه‌هایش را از سمتش (و زیرمجموعه) می‌گیرد.</small><button type="button" class="pp-btn" data-pmode="">برگشت به «سطح + سمت»</button></div>';
    const st = (n, done, t, d, act) => '<div class="psu-s' + (done ? ' ok' : '') + '"><span class="psu-n">' + (done ? icon('check') : toFa(n)) + '</span><div><b>' + t + '</b><small>' + d + '</small></div>' + (done ? '' : act) + '</div>';
    return '<div class="psu"><div class="psu-h"><b>راه‌اندازی دسترسی‌ها</b><small>روش سامانه‌های بزرگ: منبع اصلی دسترسی «سمت» است</small></div>'
      + st(1, !miss.length, 'قالب اجازهٔ سمت‌ها', miss.length ? toFa(miss.length) + ' سمت قالب کامل ندارند. قالب = کارهای خاص سمت + آنچه اعضایش امروز دارند؛ کسی چیزی از دست نمی‌دهد.' : 'همهٔ سمت‌ها قالب کامل دارند.', '<button type="button" class="pp-btn pri" data-ogtplall="1">روشن کردن قالب‌ها</button>')
      + st(2, pos, 'حالت سمت‌محور', 'الگوی پایه فقط کارهای مشترک را بدهد و بقیه از خود سمت بیاید. قبل از روشن کردن، اثرش را نفربه‌نفر ببینید.', '<button type="button" class="pp-btn" data-pmpv="1">' + (pcState.mpv ? 'بستن پیش‌نمایش' : 'پیش‌نمایش') + '</button>')
      + (pcState.mpv && !pos ? permModePvHtml(people) : '') + '</div>';
  }
  function permModePvHtml(people){
    const I = permModeImpact(people);
    return '<div class="pmode-pv">' + (I.length ? '<p>این افراد اجازه‌هایی را که فقط از «الگوی پایه» داشتند از دست می‌دهند. اگر لازم است، اول قدم ۱ را بزنید یا به سمتشان اضافه کنید:</p>'
        + I.map(x => '<details><summary><b>' + esc(x.n) + '</b> · ' + esc(roleOf(x.n) || '') + ' — ' + toFa(x.lost.length) + ' اجازه</summary><div>' + x.lost.map(c => '<span>' + esc(c.t) + '</span>').join('') + '</div></details>').join('')
        : '<p>هیچ‌کس اجازه‌ای از دست نمی‌دهد.</p>') + '<button type="button" class="pp-btn pri" data-pmode="pos">روشن کردن حالت سمت‌محور</button></div>';
  }
  /* ماتریس سمت × اجازه (مثل سامانه‌های بزرگ): ستون‌ها سمت‌های یک طرف، ردیف‌ها اجازه‌ها؛ کلیک = روشن/خاموش برای آن سمت */
  function permRoleMatrixHtml(capOk, colT){
    /* «تیم طراحی» زبانهٔ جدا: سمت‌های تیم اصلی با بخش «طراحی» یا نام طراح/BIM؛ از زبانهٔ تیم مدیریت برداشته می‌شوند (بی‌تکرار) */
    const isDes = x => (x.side || 'pm') === 'pm' && (x.dept === 'طراحی' || /طراح|BIM/.test(x.n || ''));
    const sideOf = x => isDes(x) ? 'des' : (x.side || 'pm');
    const SIDES = [OG_SIDES[0], ['des', 'تیم طراحی']].concat(OG_SIDES.slice(1));
    const side = pcState.mxs || 'pm', L = ogPositions().filter(x => sideOf(x) === side).sort((a, b) => ogOrd(a) - ogOrd(b));
    const sides = SIDES.filter(([k]) => ogPositions().some(x => sideOf(x) === k));
    const caps = PERM_CAPS.filter(capOk).map(c => colT && c.ng ? Object.assign({}, c, {g: c.ng}) : c).sort((a, b) => colT ? NT_ORD.indexOf(a.ng || '') - NT_ORD.indexOf(b.ng || '') : 0);
    const inh = (x, k) => { if(!ogInhOn(x)) return ''; const R = permRolesOf(k); return ogDescOf(x.n).find(d => R.indexOf(d) !== -1) || ''; };
    const head = '<tr><th class="mx-c">' + (colT || 'اجازه') + '</th>' + L.map(x => { const H = window.ogHoldersOf(x.n); return '<th title="' + esc(x.n + (H.length ? ' — ' + H.join('، ') : ' — هنوز کسی این سمت را ندارد')) + '"' + (H.length ? '' : ' class="mx-emp"') + '><span>' + esc(x.n) + '</span>' + (H.length ? '<i class="mx-hd">' + H.slice(0, 3).map(n => avatarHtml(n, 'xs', true)).join('') + (H.length > 3 ? '<b>+' + toFa(H.length - 3) + '</b>' : '') + '</i>' : '') + '</th>'; }).join('') + '</tr>';
    const rows = pcGroups(caps).map(g => '<tr class="mx-g"><td colspan="' + (L.length + 1) + '">' + esc(g.g) + '</td></tr>'
      + g.items.map(c => { const R = permRolesOf(c.k), bs = !colT && permIsBase(c.k); return '<tr' + (bs ? ' class="mx-bs"' : '') + '><td class="mx-c"><b>' + esc(c.t) + '</b>' + (bs ? '<em>پایه: از سطح</em>' : '') + '</td>' + L.map(x => { const on = R.indexOf(x.n) !== -1, ih = on ? '' : inh(x, c.k);
          return '<td><button type="button" class="mx-b' + (on ? ' on' : ih ? ' ih' : '') + '" data-pcr="' + esc(c.k) + '" data-role="' + esc(x.n) + '" title="' + esc(x.n + ' — ' + c.t + (ih ? ' (از ' + ih + ')' : '')) + '" aria-pressed="' + on + '"></button></td>'; }).join('') + '</tr>'; }).join('')).join('');
    /* هیچ اجازه‌ای با جست‌وجو جور نیست: جدولِ خالیِ بی‌توضیح نه (به‌نظر «خراب» می‌آمد)؛ پیام و پاک کردن جست‌وجو */
    if(!caps.length) return '<div class="mx-sides">' + sides.map(([k, t]) => '<button type="button" class="' + (k === side ? 'on' : '') + '" data-mxs="' + k + '">' + esc(t) + '</button>').join('') + '</div><div class="pc-none mx-none"><b>' + (pcState.q ? 'هیچ ' + (colT || 'اجازه') + 'ای با «' + esc(pcState.q) + '» پیدا نشد' : 'اجازه‌ای تعریف نشده') + '</b>' + (pcState.q ? ' <button type="button" class="pp-btn" data-pcqx="1">پاک کردن جست‌وجو</button>' : '') + '</div>';
    return '<div class="mx-sides">' + sides.map(([k, t]) => '<button type="button" class="' + (k === side ? 'on' : '') + '" data-mxs="' + k + '">' + esc(t) + '</button>').join('') + '</div>'
      + (L.length ? '<div class="mx-w"><table class="mx-t"><thead>' + head + '</thead><tbody>' + rows + '</tbody></table></div><p class="mx-lg"><i class="on"></i> مستقیم <i class="ih"></i> از زیرمجموعه <i></i> ندارد</p>' : '<div class="pc-none">این طرف سمتی ندارد.</div>');
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-mxs]'); if(!b) return; e.stopPropagation(); pcState.mxs = b.dataset.mxs; try{ permRepaint(); }catch(er){} }, true);
  /* کارت «منبع اصلی دسترسی» با پیش‌نمایش اثر تغییر حالت روی تک‌تک افراد */
  function permModeImpact(people){
    if(permPosMode()) return [];
    const out = [];
    people.forEach(n => { if(!permHasCatPos(n)) return; let L = 3; try{ L = levelOf(n); }catch(e){} if(L === 1) return;
      const lost = PERM_CAPS.filter(c => { if(permIsBase(c.k)) return false; const w = permWhy(n, c.k); return w.on && !w.x && !/^از سمت|زیرمجموعه/.test(w.t); });
      if(lost.length) out.push({n, lost}); });
    return out;
  }
  document.addEventListener('click', async e => { const t = e.target; if(!t.closest) return;
    const pv = t.closest('[data-pmpv]'); if(pv){ pcState.mpv = !pcState.mpv; try{ permRepaint(); }catch(er){} return; }
    const md = t.closest('[data-pmode]'); if(!md) return; let a = false; try{ a = isAdminUser(); }catch(er){} if(!a) return;
    const v = md.dataset.pmode; md.disabled = true;
    try{ await coRuleSet({accMode: v || null});
      pcState.mpv = false; shrToast(v ? 'حالت سمت‌محور روشن شد' : 'برگشت به «سطح + سمت»'); permRepaint();
    }catch(er){ md.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(er)); } }, true);
  function permRepaint(){
    const pane = document.querySelector('[data-umpane="perm"]');
    if(!pane) return;
    const sc = pane.closest('.pg-body, .modal, [data-umpane]') || pane, st = sc.scrollTop, ls = pane.querySelector('.pp-ls, .rla-lsb'), lst = ls ? ls.scrollTop : 0, q = pane.querySelector('[data-ppq]'), qv = q ? q.value : '';
    pane.innerHTML = accPanelHtml();
    sc.scrollTop = st; const ls2 = pane.querySelector('.pp-ls, .rla-lsb'); if(ls2){ ls2.scrollTop = lst; const on = ls2.querySelector('.pp-it.on, .rla-it.on'); if(on && !lst) ls2.scrollTop = Math.max(0, on.offsetTop - ls2.offsetTop - 60); }
    const q2 = pane.querySelector('[data-ppq]'); if(q2 && qv){ q2.value = qv; q2.dispatchEvent(new Event('input', {bubbles: true})); }
  }
  let pcQT = null;
  document.addEventListener('input', e => {
    if(e.target.id !== 'pcQ') return;
    const v = e.target.value;
    clearTimeout(pcQT);
    pcQT = setTimeout(() => {
      pcState.q = v; permRepaint();
      const qi = document.getElementById('pcQ'); if(qi){ qi.focus(); qi.setSelectionRange(qi.value.length, qi.value.length); }
    }, 160);
  });
  document.addEventListener('click', async e => {
    const t = e.target;
    if(!t.closest || !t.closest('#permCenter')) return;
    const tb = t.closest('[data-pctab]');
    if(tb){ e.stopPropagation(); pcState.tab = tb.dataset.pctab; permRepaint(); return; }
    if(t.closest('[data-pcqx]')){ e.stopPropagation(); pcState.q = ''; permRepaint(); const qi = document.getElementById('pcQ'); if(qi) qi.focus(); return; }
    const pp = t.closest('[data-pcp]');
    if(pp){ e.stopPropagation(); pcState.who = pp.dataset.pcp; permRepaint(); return; }
    const pf = t.closest('[data-pcf]');
    if(pf){ e.stopPropagation(); pcState.f = pf.dataset.pcf; permRepaint(); return; }
    const rv = t.closest('[data-pcrlv]'); if(rv){ e.stopPropagation(); pcState.rlv = rv.dataset.pcrlv; permRepaint(); return; }
    const pfb = t.closest('[data-pcpf]'); if(pfb){ e.stopPropagation(); pcState.pf = pfb.dataset.pcpf; permRepaint(); return; }
    const nsl = t.closest('[data-ntsel]'); if(nsl && !t.closest('.hlp')){ e.stopPropagation(); pcState.nto = pcState.nto === nsl.dataset.ntsel ? '' : nsl.dataset.ntsel; permRepaint(); return; }
    const nto = t.closest('[data-ntop]'); if(nto){ e.stopPropagation(); pcState.nto = pcState.nto === nto.dataset.ntop ? '' : nto.dataset.ntop; permRepaint(); return; }
    const nxa = t.closest('[data-ntxadd]'), nxr = t.closest('[data-ntxrm]');
    if((nxa || nxr) && isAdminUser()){
      e.stopPropagation();
      const k = (nxa || nxr).dataset.k; let who = '', v = null;
      if(nxr) who = nxr.dataset.ntxrm;
      else{ const sel = t.closest('.nt2-add').querySelector('[data-ntxp]'); who = sel ? sel.value : ''; v = nxa.dataset.v === '1'; if(!who){ showDialog('warn', 'نفر را انتخاب کنید', 'از فهرست، شخصی را برای استثنا انتخاب کنید.'); return; } }
      try{ await permUserSave(who, k, v); permRepaint(); }catch(err){ showDialog('err', 'ذخیره نشد', friendlyErr(err)); }
      return;
    }
    if(!isAdminUser()) return;
    const ga = t.closest('[data-pcga]');
    if(ga){
      e.stopPropagation(); ga.disabled = true; ga.textContent = '…';
      const r = ga.dataset.role, on = ga.dataset.v === '1';
      try{ for(const c of PERM_CAPS.filter(c => c.g === ga.dataset.pcga)){ const cur = permRolesOf(c.k).slice(), i = cur.indexOf(r);
          if(on && i === -1){ cur.push(r); await permRoleSave(c.k, cur); } else if(!on && i !== -1){ cur.splice(i, 1); await permRoleSave(c.k, cur); } }
        permRepaint(); try{ syncTabs(); syncKindCaps(); syncWriteCaps(); }catch(e2){}
      }catch(err){ permRepaint(); showDialog('err', 'ذخیره نشد', friendlyErr(err)); }
      return;
    }
    /* بخش میز کار برای یک نفر: خودکار (برداشتن استثناها)، بده (اجازهٔ پایه)، بگیر (همهٔ اجازه‌های بخش) */
    const md = t.closest('[data-pcmod]');
    if(md){ e.stopPropagation(); const m = (window.wsModCaps ? window.wsModCaps() : []).find(x => x.k === md.dataset.pcmod); if(!m || !pcState.who) return; const v = md.dataset.v;
      md.parentElement.querySelectorAll('button').forEach(b => { b.disabled = true; });
      try{ for(let i = 0; i < m.keys.length; i++){ const k = m.keys[i]; const val = v === 'auto' ? null : v === 'off' ? false : (i === 0 ? true : null); if(permUserOf(pcState.who, k) !== val) await permUserSave(pcState.who, k, val); }
        permRepaint(); try{ syncTabs(); syncKindCaps(); syncWriteCaps(); }catch(e2){} try{ shrToast('«' + m.t + '» برای ' + pcState.who + ': ' + ({auto: 'خودکار', on: 'داده شد', off: 'گرفته شد'})[v]); }catch(e2){} }
      catch(err){ permRepaint(); showDialog('err', 'ذخیره نشد', friendlyErr(err)); }
      return; }
    const ro = t.closest('[data-pcr]');
    const ov = t.closest('[data-pco]');
    const sd = t.closest('[data-ntside]'), nrs = t.closest('[data-ntreset]');
    if(!ro && !ov && !sd && !nrs) return;
    e.stopPropagation();
    try{
      if(nrs){
        const k = nrs.dataset.ntreset; if(!await askConfirm('بازگرداندن به پیش‌فرض', 'سمت‌ها و افراد خاص این اعلان پاک می‌شوند و گیرنده‌ها از پیش‌فرض سامانه می‌آیند.', 'بازگرداندن')) return;
        await permRoleSave(k, []); for(const n of ((peopleRows || []).map(p => p.name).filter(Boolean))) if(permUserOf(n, k) != null) await permUserSave(n, k, null);
      }else if(sd){
        const k = sd.dataset.ntside, side = sd.dataset.side, on = sd.dataset.v === '1';
        let L = []; try{ L = ogPositions().filter(x => (x.side || 'pm') === side).map(x => x.n); }catch(er){}
        const cur = permRolesOf(k).filter(r => L.indexOf(r) === -1).concat(on ? L : []);
        await permRoleSave(k, cur);
      }else if(ro){
        const k = ro.dataset.pcr, r = ro.dataset.role;
        const cur = permRolesOf(k).slice();
        const i = cur.indexOf(r);
        if(i === -1) cur.push(r); else cur.splice(i, 1);
        await permRoleSave(k, cur);
      }else if(ov){
        const v = ov.dataset.v;
        await permUserSave(pcState.who, ov.dataset.pco, v === '' ? null : v === '1');
      }
      permRepaint();
      try{ syncTabs(); syncKindCaps(); syncWriteCaps(); }catch(e2){}
    }catch(err){ showDialog('err','ذخیره نشد', friendlyErr(err)); }
  }, true);

