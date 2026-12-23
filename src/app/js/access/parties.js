  /* ====== طرف‌های پروژه (زبانهٔ «طرف‌ها» در صفحهٔ «دسترسی‌ها») ======
     کارفرما، مشاور، پیمانکار و مالک در هر پروژه یک «نقش» دارند: راهبر، شریک مدیریت، ناظر، همکار یا محدود. نقش همان قانون‌های پروژه را
     پر می‌کند (lib/party.mjs) و هر بخش یا سند بعداً جدا هم تغییر می‌کند. دسترسی تیم اصلی (مدیریت پیمان) از سمت‌هاست.
     این تنها جای تنظیم دسترسی و دید اسناد تیم‌های بیرونی است؛ از جاهای دیگر با data-axpgo="نوع" به همین‌جا می‌رسند. */
  const AXP_T = {emp: 'کارفرما', cons: 'مشاور و طراح', ctr: 'پیمانکار', own: 'مالک و سرمایه‌گذار'};
  /* دادهٔ این بخش‌ها به تفکیک تیم جدا نمی‌شود: با «فقط سهم تیم خودش» خالی می‌ماند */
  const AXP_WHOLE = ['site', 'crew', 'wh', 'mc', 'pc'];
  const axpKnown = () => PERM_CAPS.map(c => c.k), axpStd = () => axpKnown().filter(k => CO_OK.test(k));
  const axpDef = k => { const [a, b, c] = k.split('.'); return a === 'coCaps' ? axpStd().join(',') : a === 'coScope' || a === 'docVis' ? 'own' : a === 'coDraft' ? (CO_DRAFT_DEF[b] ? '1' : '0') : (DN_DEF[c] || {})[b] ? '1' : '0'; };
  const axpSys = k => (window.__pmSysRules || {})[k] || '', axpRule = k => String(window.pmRule(k, '') || '');
  const axpVal = k => axpRule(k) || axpDef(k), axpDocs = () => DV_KINDS.map(x => x[0]);
  const axpPatch = (r, t, sys) => partyPatch(r, t, partyCaps(r, ACC_CAP, ACC_M, axpKnown(), axpStd().filter(k => ACC_CAP[k] === 'base')), axpDocs(), axpDef, sys || axpSys);
  const axpRoleOf = t => partyMatch(axpRule, axpDef, r => axpPatch(r, t));
  const axpPut = (k, v) => coRuleSet({[k]: ruleOrNull(v, axpDef(k), axpSys(k))});
  const axpCapsPut = (t, S) => axpPut('coCaps.' + t, axpKnown().filter(k => S.has(k)).join(','));
  function axpState(t, m){ const L = new Set(axpVal('coCaps.' + t).split(',')), caps = AXS_CAPS(m), dir = new Set(caps.map(c => c[0]).filter(k => L.has(k))), D = secDegree(caps, k => dir.has(k)); return {L, caps, dir, eff: dir, from: [], D, E: D}; }
  /* تیم‌ها و اعضای وصل‌شدهٔ یک نوع طرف: Map تیم → [نام‌ها] */
  function axpTeams(t){ const NM = window.listNamesAll ? window.listNamesAll() : [], M = new Map(); extParty.forEach((co, u) => { if(coTypeOf(co) !== t) return; if(!M.has(co)) M.set(co, []); M.get(co).push(NM.find(a => nameKey(a) === u) || u); }); return M; }
  function axpCur(){ if(!AXP_T[axs.pty] && axs.pty !== 'pm') axs.pty = Object.keys(AXP_T).find(t => axpTeams(t).size) || 'emp'; return axs.pty; }
  const axpOn = (attr, on, t, cls) => '<button type="button" class="' + (cls || '') + (on ? ' on' : '') + '" aria-pressed="' + !!on + '" ' + attr + '>' + t + '</button>';
  const axpH = (t, d) => '<h3 class="axp-h">' + t + (d ? '<small>' + d + '</small>' : '') + '</h3>';
  function axpDocsHtml(t){ const all = axpVal('coScope.' + t) === 'all';
    return axpH('اسناد', all ? 'چون کل پروژه را می‌بیند، همهٔ اسناد را هم می‌بیند.' : 'از هر نوع سند چه ببیند و چه بفرستد. فرستاده‌ها اول به صف بررسی تیم اصلی می‌رود.')
      + (all ? '' : '<div class="axs-rows">' + DV_KINDS.map(([k, n]) => { const v = axpVal('docVis.' + k + '.' + t), nw = axpVal('docNew.' + k + '.' + t) === '1';
        return '<div class="axp-dr"><b>' + n + '</b><span class="axs-seg s3" role="group" aria-label="' + esc('دید ' + n) + '">' + [['none', 'نمی‌بیند'], ['own', 'سهم خودش'], ['all', 'همه']].map(([a, b]) => axpOn('data-axpvis="' + k + '" data-v="' + a + '"', a === v, b)).join('') + '</span>'
          + '<label class="axs-ck"><input type="checkbox" data-axpnew="' + k + '"' + (nw ? ' checked' : '') + '>می‌تواند بفرستد</label></div>'; }).join('')
        + '<label class="axs-ck"><input type="checkbox" data-axpdraft' + (axpVal('coDraft.' + t) === '1' ? ' checked' : '') + '>نقشه‌های در حال بررسی تیم‌های دیگر را هم ببیند (خاموش: فقط نقشه‌های خودش و تأییدشده‌ها)</label></div>'); }
  function axpTeamsHtml(t, M){ let root = false; try{ root = isRootUser(); }catch(e){}
    return axpH('تیم‌ها و اعضا', 'سرپرست، کارهای تیم خودش را در فضای تیم هدایت می‌کند.')
      + '<div class="axs-rows">' + (Array.from(M.entries()).sort((a, b) => b[1].length - a[1].length).map(([co, L]) => '<div class="axp-co"><div><b>' + esc(co) + '</b>'
          + (org.list.has(co) ? axsBtn('data-orgopen="' + esc(co) + '"', 'فضای سازمان') : axsBtn('data-orgmake="' + esc(co) + '"', 'ساخت سازمان')) + '</div>'
        + L.map(n => '<div class="axp-p">' + avatarHtml(n, 'xs', true) + '<span>' + esc(n) + '</span><label class="axs-ck"><input type="checkbox" data-axpmgr="' + esc(n) + '"' + (window.coIsMgr(n) ? ' checked' : '') + '>سرپرست</label>'
            + (root ? axsBtn('data-axsva="' + esc(n) + '"', 'دیدن با چشم او') : '') + axsBtn('data-axpunl="' + esc(n) + '"', 'برداشتن اتصال') + '</div>').join('') + '</div>').join('')
        || '<p class="axs-e">هنوز کسی به این طرف وصل نیست. از «دعوت و افزودن عضو» نماینده‌اش را دعوت کنید.</p>') + '</div>'; }
  function axpInHtml(t){ const IN = PERM_CAPS.filter(c => /^(tab\.tasks|task\.|deck\.|alert\.|remind\.|write\.editOwn|leave\.|org\.team|mgr\.|notif\.)/.test(c.k)), box = (r, k) => '<input type="checkbox" data-axpin="' + r + '" data-k="' + k + '" aria-label="' + (r === 'mgr' ? 'سرپرست' : 'عضو') + '"' + (window.coSpOn(r, t, k) ? ' checked' : '') + '>';
    return '<div class="axp-in">' + axsBtn('data-axpinopen aria-expanded="' + !!axs.pin + '"', (axs.pin ? 'بستن' : 'نمایش') + ' کارهای مجاز در فضای داخلی تیم')
      + (axs.pin ? '<table class="axp-t"><thead><tr><th>در فضای داخلی تیم خودش</th><th>سرپرست</th><th>عضو</th></tr></thead><tbody>' + IN.map(c => '<tr><td>' + esc(c.t) + '</td><td>' + box('mgr', c.k) + '</td><td>' + box('mem', c.k) + '</td></tr>').join('') + '</tbody></table>' : '') + '</div>'; }
  window.accTeamsHtml = function(){
    const t = axpCur(), chips = '<div class="axs-chips">' + axpOn('data-axpt="pm"', t === 'pm', 'تیم اصلی (مدیریت پیمان)') + Object.keys(AXP_T).map(k => { const n = Array.from(axpTeams(k).values()).reduce((a, L) => a + L.length, 0); return axpOn('data-axpt="' + k + '"', k === t, AXP_T[k] + (n ? ' · ' + toFa(n) : '')); }).join('') + '</div>';
    if(t === 'pm') return chips + '<section class="axs-d"><div class="axs-dh"><span><b>تیم اصلی (مدیریت پیمان)</b><small>تیمی که پروژه را در سامانه پیش می‌برد. دسترسی هر عضو از سمتش می‌آید؛ برای کم یا زیاد کردنش سمت او را تنظیم کنید.</small></span></div><div class="axs-acts">' + axsBtn('data-axstab="pos"', 'تنظیم سمت‌ها') + axsBtn('data-axstab="ppl"', 'تنظیم یک نفر') + '</div></section>';
    const M = axpTeams(t), r = axpRoleOf(t), all = axpVal('coScope.' + t) === 'all', std = axpVal('coCaps.' + t) === axpDef('coCaps.' + t), dt = !r || !!axs.pdt; let root = false; try{ root = isRootUser(); }catch(e){}
    return chips + '<section class="axs-d" data-axp="' + t + '"><div class="axs-dh"><span><b>' + AXP_T[t] + '</b><small>' + (M.size ? toFa(M.size) + ' تیم، ' + toFa(Array.from(M.values()).reduce((a, L) => a + L.length, 0)) + ' نفر' : 'هنوز تیمی وصل نشده') + '</small></span>'
        + (root ? axsBtn('data-axpsys title="پروژه‌هایی که خودشان تنظیم جدا دارند تغییر نمی‌کنند"', 'پیش‌فرض همهٔ پروژه‌ها شود') : '') + '</div>'
      + axpH('نقش در این پروژه', r ? '' : 'سفارشی: از هیچ نقش آماده‌ای پیروی نمی‌کند.')
      + '<div class="axp-roles">' + PARTY_ROLES.map(x => axpOn('data-axprole="' + x.k + '"', x.k === r, '<b>' + x.t + '</b><small>' + x.d + '</small>')).join('') + '</div>'
      + '<label class="axs-ck"><input type="checkbox" data-axpcap="doc.secret" data-m="docs"' + (axpState(t, 'docs').dir.has('doc.secret') ? ' checked' : '') + '>اسناد محرمانه را هم ببیند (پیش‌فرض: نه، حتی راهبر پروژه)</label>'
      + axpTeamsHtml(t, M)
      + axpH('تنظیم دقیق', 'فقط وقتی لازم است که هیچ نقشی دقیقاً مناسب نباشد.') + (r ? axsBtn('data-axpdt aria-expanded="' + dt + '"', dt ? 'بستن' : 'نمایش بخش‌ها و اسناد') : '')
      + (dt ? axpH('چه بخشی از داده را می‌بیند؟') + '<span class="axs-seg s2">' + axpOn('data-axpscope="own"', !all, 'فقط سهم تیم خودش') + axpOn('data-axpscope="all"', all, 'کل پروژه') + '</span>'
      + (all && root ? '<p class="axs-td">برای «کل پروژه» باید فایل party_access.sql یک بار روی سرور اجرا شده باشد.</p>' : '')
      + axpH('بخش‌ها') + '<div class="axs-rows">' + ACC_MODULES.map(([m, mt, ds]) => { const S = axpState(t, m), op = axs.popen === t + '|' + m, nt = [S.D.x ? (std ? 'پیش‌فرض: ' : 'سفارشی: ') + toFa(S.D.on) + ' از ' + toFa(S.D.of) + ' اجازه' : '', S.dir.size && !all && AXP_WHOLE.indexOf(m) !== -1 ? 'با «فقط سهم تیم خودش» خالی می‌ماند' : ''].filter(Boolean).join(' · ');
          return '<div class="axs-r p"><span class="axs-rt"><b>' + esc(mt) + '</b><small>' + esc(ds) + '</small>' + (nt ? '<small class="axs-nt">' + nt + '</small>' : '') + '</span>' + axsSeg(t, m, S, 'data-axpd', m === 'admin' ? 2 : 3)
            + '<button type="button" class="axs-x" data-axpopen="' + m + '" aria-expanded="' + op + '" title="ریز اجازه‌ها" aria-label="ریز اجازه‌های ' + esc(mt) + '">' + svgIcA2('<path d="M6 9l6 6 6-6"/>') + '</button>' + (op ? axsCapsHtml(t, m, S, false, 'data-axpcap') : '') + '</div>'; }).join('') + '</div>'
      + axpDocsHtml(t) + axpH('فضای داخلی تیم خودش') + axpInHtml(t) : '') + '</section>';
  };
  document.addEventListener('click', async e => { if(!e.target.closest) return;
    const go = e.target.closest('[data-axpgo]'); if(go){ e.preventDefault(); const m = go.closest('.fx-bg'); if(m) m.remove(); window.accOpenAt({ext: go.dataset.axpgo}); return; }
    if(!e.target.closest('#acM [data-axs]')) return; let x; const g = s => (x = e.target.closest(s));
    if(g('[data-axpt]')){ axs.pty = x.dataset.axpt; axs.popen = ''; axsPaint(); return; }
    const P = e.target.closest('[data-axp]'); if(!P) return; const t = P.dataset.axp, T = AXP_T[t];
    if(g('[data-axpopen]')){ const k = t + '|' + x.dataset.axpopen; axs.popen = axs.popen === k ? '' : k; axsPaint(); return; }
    if(g('[data-axpdt]')){ axs.pdt = !axs.pdt; axsPaint(); return; }
    if(g('[data-axpinopen]')){ axs.pin = !axs.pin; axsPaint(); return; }
    if(g('[data-axprole]')){ const r = partyRoleOf(x.dataset.axprole), cur = axpRoleOf(t); if(r.k === cur) return;
      if(!(await askConfirm(T + ': ' + r.t, r.d + '.' + (r.k === 'std' ? '' : ' این انتخاب برای همهٔ اعضای این طرف در همین پروژه است.') + (cur ? '' : ' تنظیم سفارشی فعلی پاک می‌شود.'), 'ثبت'))) return;
      axsRun(() => coRuleSet(axpPatch(r, t)), 'نقش «' + T + '» در پروژه: ' + r.t); return; }
    if(g('[data-axpscope]')){ const v = x.dataset.axpscope; if(axpVal('coScope.' + t) !== v) axsRun(() => axpPut('coScope.' + t, v), '«' + T + '»: ' + (v === 'all' ? 'کل پروژه را ببیند' : 'فقط سهم تیم خودش')); return; }
    if(g('[data-axpvis]')){ const k = x.dataset.axpvis, v = x.dataset.v; if(axpVal('docVis.' + k + '.' + t) !== v) axsRun(() => axpPut('docVis.' + k + '.' + t, v), '«' + T + '»، دید ' + DV_KINDS.find(d => d[0] === k)[1] + ': ' + x.textContent); return; }
    if(g('[data-axpd]')){ const m = x.dataset.m, d = +x.dataset.axpd, S = axpState(t, m); if(!S.D.x && S.D.d === d) return; S.caps.forEach(([k]) => S.L.delete(k)); capsAt(S.caps, d, k => S.dir.has(k)).forEach(k => S.L.add(k));
      axsRun(() => axpCapsPut(t, S.L), '«' + T + '» در «' + axsModT(m) + '»: ' + ACC_LV_T[d]); return; }
    if(g('[data-axpunl]')){ const n = x.dataset.axpunl; if(await askConfirm('برداشتن اتصال', n + ' دیگر عضو این طرف نیست و مثل تیم اصلی، از روی سمتش دسترسی می‌گیرد.', 'برداشتن')) axsRun(() => window.extSaveParty(n, ''), 'اتصال «' + n + '» برداشته شد'); return; }
    if(g('[data-axpsys]')){ if(!(await askConfirm('پیش‌فرض همهٔ پروژه‌ها', 'تنظیم فعلی «' + T + '» پیش‌فرض همهٔ پروژه‌هایی می‌شود که خودشان تنظیم جدا ندارند.', 'ثبت'))) return;
      const o = {}; Object.keys(axpPatch(partyRoleOf('std'), t)).forEach(k => { o[k] = ruleOrNull(axpVal(k), axpDef(k), ''); }); ['coSpMgr.', 'coSpMem.'].forEach(k => { o[k + t] = axpRule(k + t) || null; }); axsRun(() => sysRuleSet(o), 'تنظیم «' + T + '» پیش‌فرض همهٔ پروژه‌ها شد'); }
  });
  document.addEventListener('change', e => { const x = e.target, P = x.closest && x.closest('#acM [data-axp]'); if(!P) return; const t = P.dataset.axp, T = AXP_T[t], D = x.dataset, on = x.checked;
    if('axpcap' in D){ const S = axpState(t, D.m); on ? S.L.add(D.axpcap) : S.L.delete(D.axpcap); axsRun(() => axpCapsPut(t, S.L), '«' + T + '»: «' + axsCapT(D.axpcap) + '» ' + (on ? 'داده شد' : 'گرفته شد')); }
    else if('axpnew' in D) axsRun(() => axpPut('docNew.' + D.axpnew + '.' + t, on ? '1' : '0'), '«' + T + '»، فرستادن ' + DV_KINDS.find(d => d[0] === D.axpnew)[1] + ': ' + (on ? 'دارد' : 'ندارد'));
    else if('axpdraft' in D) axsRun(() => axpPut('coDraft.' + t, on ? '1' : '0'), '«' + T + '»، نقشه‌های در حال بررسی دیگران: ' + (on ? 'می‌بیند' : 'نمی‌بیند'));
    else if('axpmgr' in D) axsRun(() => window.coMgrSet(D.axpmgr, on), '«' + D.axpmgr + '» ' + (on ? 'سرپرست تیم شد' : 'دیگر سرپرست تیم نیست'));
    else if('axpin' in D){ const r = D.axpin, L = Array.from(P.querySelectorAll('[data-axpin="' + r + '"]:checked')).map(b => b.dataset.k); axsRun(() => coRuleSet({[(r === 'mgr' ? 'coSpMgr.' : 'coSpMem.') + t]: L.join(',') || 'remind.use'}), '«' + T + '»، فضای داخلی، ' + (r === 'mgr' ? 'سرپرست' : 'عضو') + ': «' + axsCapT(D.k) + '» ' + (on ? 'داده شد' : 'گرفته شد')); }
  });
