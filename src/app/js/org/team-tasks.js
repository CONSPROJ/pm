  /* ====== کارهای تیم (زبانهٔ «کارها» در فضای تیم) ======
     کار خود تیم: team_tasks با project_id '*' (داخلی) یا شناسهٔ پروژه‌ای که کار برای آن است؛ فقط هم‌تیمی‌ها می‌بینند.
     کنارش کارهای باز پروژه‌ای اعضا در پروژه‌هایی که خودم هم عضوم، فقط خواندنی (کار اصلی در همان پروژه می‌ماند). */
  const tmDue = t => { try{ const d = faToDate(t.due_date || ''); return !d || isNaN(d) ? null : Math.round((d - new Date(new Date().toDateString())) / 864e5); }catch(e){ return null; } };
  const tmLate = t => { const d = tmDue(t); return !t.done && d != null && d < 0; };
  const tmAllTasks = o => TM.T.filter(t => t.co_space === o).concat(TM.P && TM.P.o === o ? TM.P.L : []);
  const tmOpenTasks = o => tmAllTasks(o).filter(t => !t.done);
  const TK = {f: 'open', ed: ''};
  async function tmPjTasks(){ const o = TM.o, M = tmMembers(o).map(m => m.u); if(tmMine().indexOf(o) === -1 || !M.length || (TM.P && TM.P.o === o && Date.now() - TM.P.at < 120000)) return; const L = [], K = new Set(M.map(nameKey));
    const q = 'tasks?select=id,title,owner1,due_date,start_date,done,doing,co_space&done=is.false&owner1=in.(' + M.map(n => '"' + encodeURIComponent(String(n).replace(/"/g, '')) + '"').join(',') + ')&limit=300';
    await Promise.all(tmMyPjs().map(p => supaFetchRaw(q, {headers: {'x-pm-project': p.id}}).then(r => (r || []).forEach(t => { if(t && !t.co_space && K.has(nameKey(t.owner1))) L.push(Object.assign({}, t, {__pj: p.id, project_id: p.id})); })).catch(() => {})));
    TM.P = {o, L, at: Date.now()}; if(TM.o === o && !document.querySelector('#orgM .org-form')) tmPaint(); }
  const tkCanEdit = t => tmLead(t.co_space) || orgIsMe(t.created_by);
  function tmTaskForm(o, t){ const v = k => esc((t && t[k]) || ''), pj = t ? t.project_id : TM.pj || (tmOwn(o) && TM.ok ? '*' : tmPj()), P = (tmOwn(o) && TM.ok ? [{id: '*', name: 'داخلی تیم'}] : []).concat(tmPjs(o));
    const sel = (k, L, cur) => '<select data-orgt="' + k + '">' + L.map(([a, b]) => '<option value="' + esc(a) + '"' + (a === cur ? ' selected' : '') + '>' + esc(b) + '</option>').join('') + '</select>';
    return '<div class="org-form"><div class="org-fg"><label class="w"><u>عنوان کار *</u><input data-orgt="title" value="' + v('title') + '" placeholder="مثلاً تکمیل نقشه‌های معماری طبقه ۳"></label>'
      + '<label><u>مسئول *</u>' + sel('owner1', [['', '—']].concat(tmMembers(o).map(x => [x.u, x.u])), t ? t.owner1 : tmLead(o) ? '' : activeUserName()) + '</label>'
      + (t ? '<label><u>وضعیت</u>' + sel('st', [['open', 'شروع نشده'], ['doing', 'در حال انجام'], ['done', 'انجام‌شده']], t.done ? 'done' : t.doing ? 'doing' : 'open') + '</label>' : '<label><u>برای</u>' + sel('project_id', P.map(p => [p.id, p.name || p.id]), pj) + '</label>')
      + '<label><u>موعد</u><input data-orgt="due_date" class="date-in" value="' + (t && t.due_date ? esc(toFa(t.due_date)) : '') + '" placeholder="۱۴۰۵/۱۰/۱۵"></label>'
      + '<label class="w"><u>توضیح</u><input data-orgt="note" value="' + v('note') + '" placeholder="اختیاری"></label></div>'
      + '<div class="org-fa">' + (t ? '<button type="button" class="mini del" data-orgrm="' + esc(t.id) + '">حذف کار</button>' : '') + '<button type="button" class="mini" data-orgcancel="1">انصراف</button><button type="button" class="org-new" data-orgsave="' + esc(t ? t.id : '') + '">' + (t ? 'ذخیره' : 'ثبت و ابلاغ') + '</button></div></div>'; }
  function tmTasksHtml(o){ const A = tmAllTasks(o).filter(tmIn), F = [['open', 'باز', t => !t.done], ['mine', 'کارهای من', t => !t.done && orgIsMe(t.owner1)], ['late', 'عقب از موعد', tmLate], ['done', 'انجام‌شده', t => t.done]], k = t => { const d = tmDue(t); return d == null ? 9999 : d; };
    const L = A.filter(F.find(x => x[0] === TK.f)[2]).sort((a, b) => k(a) - k(b));
    const row = t => { const d = tmDue(t), can = !t.__pj && (tkCanEdit(t) || orgIsMe(t.owner1)); if(TK.ed === String(t.id) && !t.__pj) return tmTaskForm(o, t);
      return '<div class="org-t' + (t.done ? ' dn' : '') + '"><span class="org-tc">' + (t.__pj ? '' : '<button type="button" class="org-chk' + (t.done ? ' on' : '') + '" data-orgdone="' + esc(t.id) + '"' + (can ? '' : ' disabled') + ' title="انجام شد" aria-label="انجام شد"></button>') + '</span>'
        + '<span class="org-tt">' + (can ? '<button type="button" class="org-tb" data-orged="' + esc(t.id) + '" title="ویرایش">' + esc(t.title || '—') + '</button>' : '<b>' + esc(t.title || '—') + '</b>') + '<small>' + (t.project_id === '*' ? '<i class="org-pj in">داخلی تیم</i>' : '<i class="org-pj">' + esc(tmPjName(t.project_id)) + '</i>') + (t.__pj ? '<i class="org-src">کار پروژه</i>' : t.doing && !t.done ? '<i class="org-src">در حال انجام</i>' : '') + (t.note ? '<i class="tm-no">' + esc(t.note) + '</i>' : '') + '</small></span>'
        + '<span class="org-to">' + (t.owner1 ? avatarHtml(t.owner1, 'xs', true) + '<em>' + esc(t.owner1) + '</em>' : '<em class="mu">بی‌مسئول</em>') + '</span>'
        + '<span class="org-td' + (tmLate(t) ? ' late' : d != null && d <= 2 && !t.done ? ' soon' : '') + '">' + (t.due_date ? esc(toFa(t.due_date)) + (d != null && !t.done ? '<small>' + (d < 0 ? toFa(-d) + ' روز گذشته' : d === 0 ? 'امروز' : toFa(d) + ' روز مانده') + '</small>' : '') : '<small>بی‌موعد</small>') + '</span></div>'; };
    return tmScopeHtml(tmAllTasks(o).filter(t => !t.done)) + '<div class="cdz-bar"><button type="button" class="org-new" data-orgnew="1">' + OI(OI_PLUS) + 'کار تازه</button><div class="cdz-tabs">' + F.map(([k2, t2, f]) => '<button type="button" class="' + (TK.f === k2 ? 'on' : '') + '" data-orgf="' + k2 + '" aria-pressed="' + (TK.f === k2) + '">' + t2 + ' <u>' + toFa(A.filter(f).length) + '</u></button>').join('') + '</div></div>'
      + (TK.ed === '+' ? tmTaskForm(o, null) : '')
      + (L.length ? '<div class="org-tl"><div class="org-th"><span></span><span>کار</span><span>مسئول</span><span>موعد</span></div>' + L.map(row).join('') + '</div>' : TK.ed === '+' ? '' : tmEmpty('<path d="M9 11l3 3 8-8"/><path d="M20 12v6a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h9"/>', 'کاری این‌جا نیست', TK.f === 'open' ? 'با «کار تازه» به هم‌تیمی‌ها کار بدهید. کارهای باز پروژه‌ای اعضا هم خودکار این‌جا می‌آید.' : 'از دکمه‌های بالا بقیهٔ کارها را ببینید.')); }
  document.addEventListener('click', async e => { const t = e.target; if(!t.closest || !t.closest('#orgM')) return; let x; const g = s => (x = t.closest(s)), o = TM.o, of = id => TM.T.find(y => String(y.id) === id);
    if(g('[data-orgf]')){ TK.f = x.dataset.orgf; TK.ed = ''; tmPaint(); return; }
    if(g('[data-orgnew], [data-orged]')){ TK.ed = x.dataset.orged || '+'; tmPaint(); const i = document.querySelector('#orgM [data-orgt="title"]'); if(i) i.focus(); return; }
    if(g('[data-orgcancel]')){ TK.ed = ''; tmPaint(); return; }
    if(g('[data-orgdone]') && !x.disabled){ const r = of(x.dataset.orgdone); if(!r) return; x.disabled = true; try{ await tmPatch('tasks', r, {done: !r.done, doing: false}); if(r.done) tmNudge(r.created_by, 'کار تیم انجام شد', '«' + r.title + '» را ' + activeUserName() + ' انجام داد.'); }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); } tmPaint(); return; }
    if(g('[data-orgrm]')){ const r = of(x.dataset.orgrm); if(!r || !(await askConfirm('حذف کار', '«' + r.title + '» حذف شود؟ برنمی‌گردد.', 'حذف'))) return; try{ await tmDel('tasks', r); TK.ed = ''; shrToast('حذف شد'); }catch(er){ showDialog('err', 'حذف نشد', friendlyErr(er)); } tmPaint(); return; }
    if(!g('[data-orgsave]')) return; const f = x.closest('.org-form'), el = k => f.querySelector('[data-orgt="' + k + '"]'), v = k => String((el(k) || {}).value || '').trim(), r = x.dataset.orgsave ? of(x.dataset.orgsave) : null;
    if(!v('title')) return needField(el('title'), 'عنوان کار را بنویسید'); if(!v('owner1')) return needField(el('owner1'), 'مسئول را انتخاب کنید');
    const b = {title: v('title'), owner1: v('owner1'), due_date: v('due_date') ? normDate(v('due_date')) || toEn(v('due_date')) : null}; if(TM.ok) b.note = v('note') || null; x.disabled = true;
    try{ const old = r && r.owner1; if(r) await tmPatch('tasks', r, Object.assign(b, {done: v('st') === 'done', doing: v('st') === 'doing'}));
      else await tmAdd('tasks', [Object.assign(b, {start_date: todayShamsi(), co_space: o, project_id: v('project_id') || tmPj(), created_by: activeUserName()})]);
      if(!r || nameKey(old) !== nameKey(b.owner1)) tmNudge(b.owner1, 'کار تازه از تیم ' + o, b.title + (b.due_date ? ' — موعد ' + toFa(b.due_date) : ''));
      TK.ed = ''; shrToast(r ? 'ذخیره شد' : 'کار به ' + b.owner1 + ' ابلاغ شد'); tmPaint(); }
    catch(er){ x.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(er)); } });
