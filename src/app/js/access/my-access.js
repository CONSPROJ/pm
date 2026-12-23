  /* ====== دسترسی من و درخواست دسترسی ======
     هر کس می‌بیند در هر بخش همین پروژه چه کاری می‌تواند بکند و این دسترسی از کجا آمده؛ اگر کم است همان‌جا درخواست می‌دهد.
     درخواست در «دعوت‌ها و درخواست‌ها ← منتظر تأیید» می‌آید. تأیید یعنی «ویژگی جداگانه» برای همان شخص؛ سمتش و دیگران عوض نمی‌شوند.
     ذخیره: lists «درخواست دسترسی»: نام¦{"q": {"بخش": {"d": درجه, "w": "دلیل", "at": "تاریخ"}}}. سرور: membership.sql */
  const ASK_K = 'درخواست دسترسی', ASK = new Map(), mya = {m: '', d: 0};
  window.askLoad = lists => { ASK.clear(); ((lists && lists[ASK_K]) || []).forEach(v => { v = String(v); const i = v.indexOf('¦'); if(i < 1) return; try{ ASK.set(nameKey(v.slice(0, i)), {n: v.slice(0, i), q: JSON.parse(v.slice(i + 1)).q || {}}); }catch(e){} }); };
  const askOf = n => (ASK.get(nameKey(n)) || {}).q || {};
  async function askPut(n, m, r){ const q = Object.assign({}, askOf(n)); if(r) q[m] = r; else delete q[m];
    const o = Object.keys(q).length ? {q} : null; await recSave(ASK_K, n, o); if(o) ASK.set(nameKey(n), {n, q}); else ASK.delete(nameKey(n)); }
  /* وضعیت یک نفر در یک بخش: اجازه‌های روشن در این پروژه، درجهٔ فعلی و درجه‌هایی که می‌شود خواست؛ «فقط مشاهده» چیزی بالاتر از دیدن نمی‌گیرد */
  function myaState(n, m){ const C = AXS_CAPS(m).filter(([k, d]) => d <= 3 && !(PJ_OFF && PJ_OFF.has(k))), has = k => canUser(n, k), top = window.accKindOf(levelOf(n)) === 4 ? 1 : 3;
    return {C, E: secDegree(C, has), up: m === 'admin' ? [] : [1, 2, 3].filter(d => d <= top && C.some(c => c[1] === d) && C.some(([k, x]) => x <= d && !has(k)))}; }
  const myaT = E => !E.on ? ACC_LV_T[0] : E.x ? toFa(E.on) + ' کار از ' + toFa(E.of) : ACC_LV_T[E.d];
  function myaHtml(){ const me = activeUserName(), rl = ogRoleOf(me), co = window.extPartyOf ? window.extPartyOf(me) : '', Q = askOf(me), full = (() => { try{ return isAdminName(me); }catch(e){ return false; } })();
    if(full) return '<p class="axs-td">شما مدیر سامانه هستید و به همهٔ بخش‌ها دسترسی دارید.</p>';
    return '<p class="axs-td">' + (co ? 'شما عضو تیم «' + esc(co) + '» هستید؛ دسترسی‌تان از نقش همین تیم در پروژه می‌آید.' : rl ? 'دسترسی شما از سمت «' + esc(rl) + '» می‌آید.' : 'هنوز سمتی برایتان ثبت نشده است؛ مدیر پروژه سمت شما را تعیین می‌کند.') + '</p><div class="axs-rows">'
      + ACC_MODULES.map(([m, t, ds]) => { const S = myaState(me, m), q = Q[m]; if(!S.C.length) return '';
        return '<div class="axs-r mya-r"><span class="axs-rt"><b>' + esc(t) + '</b><small>' + esc(ds) + '</small>' + (q ? '<small class="axs-nt">درخواست «' + ACC_LV_T[q.d] + '» منتظر تأیید است</small>' : '') + '</span><i class="mya-l l' + (S.E.on ? Math.max(1, S.E.d) : 0) + '">' + myaT(S.E) + '</i>'
          + (q ? axsBtn('data-myax="' + m + '"', 'پس گرفتن') : S.up.length && mya.m !== m ? axsBtn('data-myao="' + m + '"', 'درخواست') : '<span></span>')
          + (mya.m === m && !q ? '<div class="mya-f"><span class="axs-seg">' + S.up.map(d => '<button type="button" class="l' + d + (mya.d === d ? ' on' : '') + '" aria-pressed="' + (mya.d === d) + '" data-myad="' + d + '">' + ACC_LV_T[d] + '</button>').join('') + '</span><input data-myaw maxlength="160" placeholder="برای چه کاری؟ (اختیاری)" value="' + esc(mya.w || '') + '">' + '<button type="button" class="mini go" data-myas="' + m + '">ارسال</button></div>' : '') + '</div>'; }).join('') + '</div>'; }
  window.myAccOpen = m => { mya.m = m || ''; mya.w = ''; mya.d = m ? myaState(activeUserName(), m).up[0] || 0 : 0; const x = fxModal('myaM', 'دسترسی من', esc((pjCur() || {}).name || ''), '<div class="mya">' + myaHtml() + '</div>', true); const r = x.querySelector('.mya-f'); if(r) r.scrollIntoView({block: 'center'}); };
  const myaPaint = () => { const b = document.querySelector('#myaM .mya'); if(b) uiView(b, myaHtml()); };
  document.addEventListener('click', async e => { const t = e.target; if(!t.closest) return; let x; const g = s => (x = t.closest(s)), me = activeUserName();
    if(g('#pfAcc, [data-myacc]')){ e.preventDefault(); const d = document.getElementById('msgModal'); if(d && d.contains(x)) d.hidden = true; window.myAccOpen(x.dataset.myacc || ''); return; }
    if(!t.closest('#myaM')) return;
    if(g('[data-myao]')){ mya.m = x.dataset.myao; mya.w = ''; mya.d = myaState(me, mya.m).up[0]; myaPaint(); return; }
    if(g('[data-myad]')){ mya.d = +x.dataset.myad; mya.w = document.querySelector('#myaM [data-myaw]').value; myaPaint(); return; }
    if(!g('[data-myas], [data-myax]')) return; const m = x.dataset.myas || x.dataset.myax, on = !!x.dataset.myas; x.disabled = true;
    try{ await askPut(me, m, on ? {d: mya.d, w: document.querySelector('#myaM [data-myaw]').value.trim(), at: todayShamsi()} : null); mya.m = '';
      if(on) for(const a of (window.pjAdminsCur ? window.pjAdminsCur() : [])) if(nameKey(a) !== nameKey(me)) await nudgeTo(a, 'تلنگر', 'درخواست دسترسی', me + ' برای «' + axsModT(m) + '» درخواست دسترسی داده است.', '', {from: me}).catch(() => {});
      shrToast(on ? 'درخواست فرستاده شد' : 'درخواست پس گرفته شد'); myaPaint(); }catch(er){ x.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(er)); } });
  /* ---- مدیر: بررسی درخواست‌ها (در پنجرهٔ دعوت‌ها و درخواست‌ها) ---- */
  const askAll = () => Array.from(ASK.values()).flatMap(o => Object.keys(o.q).filter(m => ACC_MODULES.some(x => x[0] === m)).map(m => Object.assign({n: o.n, m}, o.q[m]))).filter(q => axFeatEd(q.n));
  window.askCount = () => askAll().length;
  window.askListHtml = () => { const L = askAll(); return !L.length ? '' : '<div class="ogq"><div class="ogq-h"><b>درخواست دسترسی</b><span>' + toFa(L.length) + '</span><small>با تأیید، فقط همین شخص این دسترسی را می‌گیرد؛ سمتش عوض نمی‌شود.</small></div>'
    + L.map(q => '<div class="ogq-r">' + avatarHtml(q.n, 'sm', true) + '<span><b>' + esc(q.n) + '</b><small>' + esc(axsModT(q.m) + ': از «' + myaT(myaState(q.n, q.m).E) + '» به «' + ACC_LV_T[q.d] + '»' + (q.w ? ' · ' + q.w : '') + ' · ' + toFa(q.at || '')) + '</small></span>'
      + '<button type="button" class="dz-b pri" data-askok="1" data-n="' + esc(q.n) + '" data-m="' + q.m + '">تأیید</button><button type="button" class="dz-b" data-askno="1" data-n="' + esc(q.n) + '" data-m="' + q.m + '">رد</button></div>').join('') + '</div>'; };
  window.askAnswer = async (n, m, ok) => { const q = askOf(n)[m]; if(!q || !axFeatEd(n)) return;
    if(ok){ const S = myaState(n, m); for(const k of capsUpTo(S.C, q.d).filter(k => !canUser(n, k))) await permUserSave(n, k, true); accTouch(); accLog('درخواست «' + n + '» تأیید شد: «' + axsModT(m) + '» تا «' + ACC_LV_T[q.d] + '»'); }
    await askPut(n, m, null); await nudgeTo(n, 'تلنگر', ok ? 'دسترسی شما باز شد' : 'درخواست دسترسی پذیرفته نشد', '«' + axsModT(m) + '»: ' + ACC_LV_T[q.d], '').catch(() => {}); };
