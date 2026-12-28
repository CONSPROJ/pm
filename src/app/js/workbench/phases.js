  /* ====== سناریوی هر مرحله ======
     PH_SC تنها جدول مرحله‌هاست (مرحله از «وضعیت فعلی» پروژه می‌آید):
     on   بخش‌هایی که با رسیدن به این مرحله لازم می‌شوند · off  بخش‌هایی که هنوز یا دیگر به کار نمی‌آیند
     lead دستهٔ اول میز کار · see  بخشی که فقط در این مرحله به نمای سادهٔ یک گروه اضافه می‌شود
     top  آنچه هر گروه (کلیدهای RX_ROLES) اول می‌بیند؛ «پرکاربردها»، «ثبت تازه» و پیش‌نمایش همه از همین می‌خوانند.
     مرحله هیچ‌وقت دسترسی نمی‌دهد و نمی‌گیرد، بخشی که داده دارد خودبه‌خود خاموش نمی‌شود، و انتخاب مدیر همیشه مقدم است. */
  const PH_SITE = ['pln', 'crew', 'wrk', 'hse', 'prc', 'wh', 'qc', 'mc', 'ptw', 'mrc', 'itp', 'dly', 'mnt', 'vnd', 'rcn', 'hov', 'cut', 'con', 'tmp', 'la', 'leave'];
  const PH_WORK = {pm: ['tasks', 'crew', 'wrk', 'apv', 'prc', 'ctr'], core: ['tasks', 'crew', 'wrk', 'apv', 'qc', 'ib'], site: ['crew', 'wrk', 'tasks', 'apv', 'prc', 'hse'],
    emp: ['apv', 'rc', 'wkr', 'sch', 'ib', 'mtg'], cons: ['tasks', 'apv', 'rfi', 'smt', 'itp', 'ib'], ctr: ['tasks', 'apv', 'ib', 'smt', 'rfi', 'sch']};
  const PH_SC = [
    {k: 'design1', t: 'طراحی فاز ۱', on: ['mtg'], off: PH_SITE.concat(['sp', 'qt', 'cc', 'co']), lead: 'eng', see: {}, top: {
      pm: ['tasks', 'apv', 'mdr', 'mtg', 'sch', 'ctr'], core: ['mdr', 'trn', 'tasks', 'apv', 'sch', 'mtg'], site: ['tasks', 'apv', 'mdr', 'trn', 'sch', 'mtg'],
      emp: ['apv', 'mdr', 'ib', 'sch', 'mtg'], cons: ['mdr', 'trn', 'tasks', 'apv', 'ib', 'mtg'], ctr: ['tasks', 'apv', 'ib', 'sch']}},
    {k: 'design2', t: 'طراحی فاز ۲', on: ['mtg', 'cc'], off: PH_SITE, lead: 'eng', see: {core: ['qt', 'cc']}, top: {
      pm: ['tasks', 'apv', 'mdr', 'qt', 'cc', 'ctr'], core: ['mdr', 'trn', 'tasks', 'apv', 'qt', 'sch'], site: ['tasks', 'apv', 'mdr', 'trn', 'sch', 'mtg'],
      emp: ['apv', 'mdr', 'ib', 'sch', 'mtg'], cons: ['mdr', 'trn', 'tasks', 'apv', 'ib', 'mtg'], ctr: ['tasks', 'apv', 'ib', 'qt', 'sch']}},
    {k: 'build', t: 'اجرا', on: ['rfi', 'smt'], off: ['hov'], see: {}, top: PH_WORK},
    {k: 'finish', t: 'نازک‌کاری و تأسیسات', on: ['rfi', 'smt'], off: [], see: {}, top: Object.assign({}, PH_WORK, {
      core: ['tasks', 'crew', 'iss', 'apv', 'qc', 'ib'], site: ['crew', 'wrk', 'iss', 'tasks', 'apv', 'qc']})},
    {k: 'handover', t: 'تحویل و بهره‌برداری', on: ['hov'], off: ['cut', 'con', 'mrc', 'rcn', 'la', 'ptw'], lead: 'prj', see: {core: ['hov', 'sp'], emp: ['hov', 'sp']}, top: {
      pm: ['hov', 'iss', 'sp', 'apv', 'tasks', 'ctr'], core: ['hov', 'iss', 'sp', 'tasks', 'apv', 'ib'], site: ['iss', 'hov', 'tasks', 'apv', 'qc', 'sp'],
      emp: ['myu', 'hov', 'apv', 'sp', 'ib', 'rc'], cons: ['tasks', 'apv', 'trn', 'ib', 'mtg'], ctr: ['tasks', 'apv', 'ib', 'trn', 'mtg']}}];
  const phOf = k => PH_SC.find(x => x.k === k), phT = k => (phOf(k) || {}).t || '';
  /* مرحلهٔ جاری: آنچه بخش‌ها با آن هماهنگ شده‌اند، وگرنه «وضعیت فعلی» پروژه؛ «متوقف» یا بی‌وضعیت مرحله ندارد */
  const pjPhaseSt = () => { try{ return pjStPhase((pjCur() || {}).status); }catch(e){ return ''; } };
  const phNow = () => window.__pjPhase || pjPhaseSt();
  window.pjPhaseLabel = () => phT(phNow());
  /* وضعیت پروژه جلو رفته ولی بخش‌ها هنوز با مرحلهٔ قبل‌اند (کسی که مدیر نیست وضعیت را عوض کرده) */
  const phLate = () => { const s = pjPhaseSt(); return !!(s && window.__pjPhase && s !== window.__pjPhase); };
  /* بی‌مرحله مثل اجراست. نقش «مدیر سامانه» همان «مدیر پروژه» را می‌بیند */
  const phTop = (r, k) => ((phOf(k || phNow()) || phOf('build')).top)[r === 'admin' ? 'pm' : r] || PH_WORK.pm;
  const phSee = r => ((phOf(phNow()) || {see: {}}).see[r]) || [];
  /* بخش‌های خاموش یک پروژهٔ تازه: آنچه مرحله کنار می‌گذارد و بخش‌های تخصصی که لازم ندارد، مگر سازنده خودش روشن کرده باشد */
  const phInit = (k, mods) => { const P = phOf(k), mine = new Set(Object.keys(mods || {}).filter(m => mods[m]).map(modWsK)); return P ? Array.from(new Set(P.off.concat(MOD_OPT.filter(x => P.on.indexOf(x) === -1)))).filter(x => !mine.has(x)) : []; };

  /* ---- آیا بخش داده دارد؟ هر بخش: نوع رکوردش در lists، یا یک خواندن کامل ---- */
  const phData = () => { const R = k => REGS[k] && REGS[k].kind; return {ptw: R('ptw'), mrc: R('mrc'), rcn: R('mrc'), rfi: R('rfi'), smt: R('smt'), itp: R('itp'), rsk: R('rsk'), dly: R('dly'), cc: R('cc'), vnd: R('vnd'), hov: R('hov'), mnt: R('mnt'), con: R('con'), tmp: R('tmp'),
    hse: HSE_KIND, prc: PR_KIND, wh: WH_MOVE_KIND, qc: [QC_IR_KIND, QC_NCR_KIND], mc: MC_KIND, co: CO_KIND, leave: LEAVE_KIND, qt: [MQ_B, MQ_E], sp: [SP_ZONE_KIND, SP_UNIT_KIND], pln: [FX_PIN, FX_SNAG], crew: 'activities?select=id', wrk: 'worker_daily?select=id'}; };
  const phHas = new Set();     /* بخشی که یک بار داده داشت دوباره پرسیده نمی‌شود */
  /* از میان keys آن‌هایی که در این پروژه داده دارند؛ null یعنی معلوم نشد */
  async function modUsed(keys){ const D = phData(), id = PJ.cur + ':', q = [];
    keys.forEach(k => { if(!phHas.has(id + k)) [].concat(D[k] || []).forEach(d => q.push([k, /\?/.test(d) ? d : 'lists?select=kind&kind=eq.' + encodeURIComponent(d)])); });
    try{ (await Promise.all(q.map(x => supaFetch(x[1] + '&limit=1')))).forEach((r, i) => { if(r && r.length) phHas.add(id + q[i][0]); }); }catch(e){ return null; }
    return new Set(keys.filter(k => phHas.has(id + k))); }

  /* ---- نقشهٔ تغییر: چه روشن می‌شود، چه کنار می‌رود و چه با وجود مرحله روشن می‌ماند (چون داده دارد) ---- */
  async function phPlan(to, from, off){ const B = phOf(to), A = phOf(from) || {off: []}; off = off || modOffAll();
    /* کنار رفتنی‌ها؛ و آنچه مرحلهٔ قبل کنار گذاشته بود: بخش عمومی برمی‌گردد، بخش تخصصی فقط اگر داده دارد */
    const out = B.off.filter(k => !off.has(k)), back = A.off.filter(k => off.has(k) && B.off.indexOf(k) === -1), used = await modUsed(out.concat(back.filter(k => MOD_OPT.indexOf(k) !== -1)));
    return {base: new Set(off), on: Array.from(new Set(B.on.filter(k => off.has(k)).concat(back.filter(k => MOD_OPT.indexOf(k) === -1 || (used && used.has(k)))))), off: out.filter(k => used && !used.has(k)), stay: out.filter(k => !used || used.has(k))}; }
  /* مرحلهٔ to با نقشهٔ P ثبت می‌شود؛ P.on و P.off خالی یعنی فقط مرحله عوض شود و بخش‌ها همان بماند */
  async function phApply(to, P){ const off = new Set(P.base); P.on.forEach(k => off.delete(k)); P.off.forEach(k => off.add(k)); await modPut(off, {phase: to, use: window.__pjUse || ''}); try{ window.homeFollow(); }catch(e){} }

  /* ---- نما ---- */
  const phSec = k => { const x = wsMod(k) || modExtra().find(y => y.k === k); return x && {k, t: x.t, c: x.c, ic: x.ic ? x.ic() : ''}; };
  const phNames = L => L.map(phSec).filter(Boolean).map(x => '«' + x.t + '»').join('، ');
  /* هر گروه در این مرحله اول چه می‌بیند؛ off: بخش‌های خاموش پس از تغییر */
  function phGroupsHtml(k, off, open){
    const row = r => { const ok = rxSees(r, k), L = phTop(r, k).filter(x => !off.has(x) && ok(x)).slice(0, 5).map(phSec).filter(Boolean); return L.length ? '<div><dt>' + esc((RX_ROLES.find(x => x[0] === r) || [])[1]) + '</dt><dd>' + L.map(x => '<span>' + esc(x.t) + '</span>').join('') + '</dd></div>' : ''; };
    return '<details class="phz-g"' + (open ? ' open' : '') + '><summary>هر گروه اول چه می‌بیند؟</summary><dl>' + ['pm', 'site', 'core', 'emp', 'cons', 'ctr'].map(row).join('') + '</dl><p>هر کس از این‌ها فقط بخشی را می‌بیند که دسترسی‌اش را دارد.</p></details>'; }
  /* پیش‌نمایش پیش از عوض شدن مرحله. null یعنی انصراف؛ وگرنه نقشه‌ای که کاربر پذیرفت */
  async function phAsk(to){
    const P = await phPlan(to, phNow()); if(!P.on.length && !P.off.length) return P;
    const chips = (L, a, on) => '<div class="phz-cs">' + L.map(phSec).filter(Boolean).map(x => '<label class="phz-c" style="--c:' + x.c + '"><input type="checkbox" checked data-ph="' + a + '|' + x.k + '"><i>' + x.ic + '</i><span>' + esc(x.t) + '</span><b aria-hidden="true"></b></label>').join('') + '</div>';
    return new Promise(done => {
      const m = fxModal('phM', 'مرحلهٔ پروژه: ' + esc(phT(to)), 'پیش از ذخیره ببینید چه چیزی عوض می‌شود. هر کدام را نمی‌خواهید، تیکش را بردارید.',
        (P.on.length ? '<section class="phz-s on"><h5>روشن می‌شود</h5>' + chips(P.on, 'on') + '</section>' : '')
        + (P.off.length ? '<section class="phz-s"><h5>کنار گذاشته می‌شود <small>از منو و میز کار برداشته می‌شود؛ هر وقت خواستید برمی‌گردد.</small></h5>' + chips(P.off, 'off') + '</section>' : '')
        + (P.stay.length ? '<p class="phz-n">' + phNames(P.stay) + ' در این مرحله لازم نیست، ولی چون در آن چیزی ثبت شده روشن می‌ماند.</p>' : '')
        + '<div class="phz-gh"></div><p class="phz-n">دسترسی و اطلاعات هیچ‌کس عوض نمی‌شود. صفحهٔ اول هر کس که چیدمانش را خودش تغییر نداده با مرحله هماهنگ می‌شود.</p>'
        + '<div class="phz-f"><button type="button" class="mini go" data-phgo="all">مرحله و بخش‌ها عوض شود</button><button type="button" class="mini" data-phgo="ph">فقط مرحله عوض شود</button><button type="button" class="mini" data-phgo="">انصراف</button></div>', false);
      m.classList.add('phz-m'); let out = null; const B = m.querySelector('.fx-bd'), G = B.querySelector('.phz-gh');
      const pick = a => P[a].filter(k => { const c = B.querySelector('[data-ph="' + a + '|' + k + '"]'); return c && c.checked; });
      const paint = () => { const off = new Set(P.base); pick('on').forEach(k => off.delete(k)); pick('off').forEach(k => off.add(k)); const d = G.querySelector('details'); G.innerHTML = phGroupsHtml(to, off, d && d.open); };
      paint(); B.addEventListener('change', paint);
      B.addEventListener('click', e => { const b = e.target.closest('[data-phgo]'); if(!b) return; const v = b.dataset.phgo; out = v ? Object.assign({}, P, v === 'all' ? {on: pick('on'), off: pick('off')} : {on: [], off: []}) : null; m.remove(); });
      /* بسته شدن از هر راه (دکمه، بیرون پنجره، برگشت) یک پاسخ دارد */
      const ob = new MutationObserver(() => { if(!m.isConnected){ ob.disconnect(); done(out); } }); ob.observe(document.body, {childList: true});
    });
  }
