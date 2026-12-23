  /* ====== مبلغ قرارداد و بودجهٔ پروژه: چه کسی می‌بیند ======
     پیش‌فرض: مثل بقیهٔ مشخصات، همهٔ اعضا. با «فقط مدیر و مالی» (p.mny = 'fin') مبلغ‌ها و تاریخچه‌شان از مشخصات پروژه بیرون می‌آید و در
     lists «مبلغ پروژه» همان پروژه می‌نشیند؛ سرور (project_money.sql) آن ردیف را فقط به مدیر و دارندهٔ «بودجه و جریان نقدی» می‌دهد. */
  const PJ_MNY_K = 'مبلغ پروژه', PJ_MNY_F = ['amount', 'budget'];
  const pjMnyOn = p => !!p && p.mny === 'fin', pjMnySee = () => { try{ return isAdminUser() || canAny('rep.cf'); }catch(e){ return false; } };
  function pjMnyLoad(lists){ PJ.mny = ((lists && lists[PJ_MNY_K]) || []).map(pjParse).find(o => o && o.id === 'cfg') || null; }
  /* مبلغ‌های یک پروژه برای همین کاربر؛ null یعنی نباید ببیند (یا پروژهٔ دیگری است و این‌جا در دست نیست) */
  const pjMnyOf = p => !pjMnyOn(p) ? p : p.id === PJ.cur && pjMnySee() ? PJ.mny || {} : null;
  const pjMnyPick = m => { const o = {}; PJ_MNY_F.forEach(k => { if(m && m[k]) o[k] = m[k]; }); return o; };
  const pjMnyHist = (a, b) => (a || []).concat(b || []).sort((x, y) => y.t - x.t).slice(0, 20);
  /* تاریخچه‌ای که این کاربر می‌بیند: مشخصات، به‌علاوهٔ مبلغ‌ها اگر اجازه دارد */
  const pjHistOf = p => { const m = pjMnyOn(p) && pjMnyOf(p); return m ? pjMnyHist(p.hist, m.hist) : p.hist || []; };
  const pjMnyDraft = p => Object.assign(JSON.parse(JSON.stringify(p)), pjMnyOn(p) ? pjMnyPick(pjMnyOf(p)) : {});
  /* ذخیرهٔ فرم: مبلغ‌ها از پیش‌نویس برداشته و در ردیف خودشان ثبت می‌شود */
  async function pjMnySave(d){
    if(!pjMnyOn(d)) return; const nw = pjMnyPick(d), old = pjMnyOf(d); PJ_MNY_F.forEach(k => { delete d[k]; });
    if(!old || JSON.stringify(nw) === JSON.stringify(pjMnyPick(old))) return;
    nw.hist = logChange(old, nw, PJ_MNY_F, activeUserName(), Date.now()); await recSave(PJ_MNY_K, 'cfg', nw); PJ.mny = nw;
  }
  async function pjMnySet(fin){
    const cur = PJ.all.get(PJ.cur), m = PJ.mny || {}, isM = c => PJ_MNY_F.indexOf(c[0]) !== -1, H = cur.hist || [], was = Object.assign({}, cur);
    if(fin){ const row = Object.assign(pjMnyPick(cur), {hist: H.map(x => Object.assign({}, x, {c: x.c.filter(isM)})).filter(x => x.c.length)});
      PJ_MNY_F.forEach(k => { delete was[k]; }); was.hist = H.filter(x => !x.c.length || !x.c.every(isM)).map(x => Object.assign({}, x, {c: x.c.filter(c => !isM(c))}));
      await recSave(PJ_MNY_K, 'cfg', row); PJ.mny = row; await pjSaveReg(Object.assign({}, was, {mny: 'fin'}), was); }
    else{ Object.assign(was, pjMnyPick(m)); was.hist = pjMnyHist(H, m.hist); const o = Object.assign({}, was); delete o.mny; await pjSaveReg(o, was); await recSave(PJ_MNY_K, 'cfg', null); PJ.mny = null; }
  }
  /* زیر گروه «قرارداد و مالی» در فرم اطلاعات پروژه */
  function pjMnyHtml(p){
    const on = pjMnyOn(p), adm = p.id === PJ.cur && (() => { try{ return isAdminUser(); }catch(e){ return false; } })();
    if(adm) return '<div class="pj-lgr pj-mny"><span>مبلغ‌ها را چه کسی می‌بیند؟</span><div class="pj-lga"><div class="pj-lgs">' + [['', 'همهٔ اعضا'], ['fin', 'فقط مدیر و مالی']].map(([v, t]) => '<button type="button" class="' + ((v === 'fin') === on ? 'on' : '') + '" aria-pressed="' + ((v === 'fin') === on) + '" data-pjmny="' + v + '">' + t + '</button>').join('') + '</div><small>مالی یعنی هر کس اجازهٔ «بودجه و جریان نقدی» دارد.</small></div></div>';
    return on && !pjMnyOf(p) ? '<p class="pj-hint">' + (p.id === PJ.cur ? 'مبلغ قرارداد و بودجه را فقط مدیر پروژه و بخش مالی می‌بیند.' : 'مبلغ قرارداد و بودجهٔ این پروژه فقط داخل خود پروژه دیده و ویرایش می‌شود.') + '</p>' : '';
  }
  document.addEventListener('click', async e => { const b = e.target.closest && e.target.closest('[data-pjmny]'); if(!b || b.classList.contains('on')) return; e.preventDefault(); const fin = b.dataset.pjmny === 'fin', d = pjSt.draft; pjReadForm(d); pjFlRead(d);
    b.parentElement.querySelectorAll('button').forEach(x => { x.disabled = true; });
    try{ await pjMnySet(fin); if(fin) d.mny = 'fin'; else delete d.mny; shrToast(fin ? 'ثبت شد: مبلغ‌ها برای مدیر پروژه و بخش مالی' : 'ثبت شد: مبلغ‌ها برای همهٔ اعضا'); }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); }
    pjPaint(); });
