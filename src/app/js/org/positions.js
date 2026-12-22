  /* ---- پنل سمت‌ها در مرکز دسترسی ---- */
  /* چرا یک نفر یک اجازه را دارد یا ندارد (همان ترتیب canUser) */
  function permWhy(name, k){
    const r = permTraceUser(name, k), on = r.on;
    const T = {adm: 'ادمین سامانه', off: 'این بخش در این پروژه خاموش است', co: 'الگوی دسترسی تیم «' + r.v + '»', lv1: 'مدیر سامانهٔ پروژه',
      ov: on ? 'ویژگی جداگانه: داده شده' : 'ویژگی جداگانه: گرفته شده', role: 'از سمت «' + r.v + '»', inh: 'از زیرمجموعه: سمت «' + r.v + '»',
      pos: 'حالت سمت‌محور: سمتش این اجازه را ندارد',
      lv: r.v === 4 ? 'فقط مشاهده' : on ? 'از الگوی پایهٔ سمت («' + (LEVEL_SHORT[r.v] || r.v) + '»)' : 'سمتش این اجازه را ندارد'};
    if(r.by === 'acc'){ const t = r.t, P = t.P || {}, rt = (P.R && P.R.t) || '';
      if(t.by === 'exp') return {on: false, t: 'دسترسی این نفر به پایان رسیده'};
      if(t.by === 'base') return {on: true, t: 'برای همهٔ اعضای پروژه'};
      if(t.by === 'unk') return {on: false, t: 'اجازهٔ ناشناخته'};
      if(t.by === 'feat') return {on, t: on ? 'ویژگی جداگانه: داده شده' : 'ویژگی جداگانه: گرفته شده', x: 1};
      const mt = (ACC_MODULES.find(x => x[0] === t.m) || [])[1] || t.m, d = mt + ': ' + ACC_LV_T[t.has] + (on ? '' : ' (لازم: ' + ACC_LV_T[t.need] + ')');
      return t.by === 'ov' ? {on, t: 'استثنای فردی · ' + d, x: 1} : {on, t: 'نقش «' + rt + '» · ' + d}; }
    return r.by === 'ov' ? {on, t: T.ov, x: 1} : {on, t: T[r.by]};
  }
  /* قالب پیشنهادی: اجازه‌هایی از قالب هر سمت که هنوز روشن نشده؛ روشن کردن گروهی با ذخیرهٔ موازی (هر بار ۶ تا) */
  /* قالب کامل هر سمت = اجازه‌های خاص سمت (tpl) + آنچه سطحِ معمول این سمت امروز دارد.
     سطح معمول: سطحِ بیشترِ اعضای فعلی سمت؛ اگر عضوی ندارد، عرف همان سمت (OG_LV) یا طرفش. این‌طوری در حالت سمت‌محور کسی چیزی از دست نمی‌دهد. */
  const OG_LV = {'مدیریت پروژه': 2, 'کنترل پروژه': 7, 'مسئول دفتر فنی': 7, 'سرپرست کارگاه': 7, 'سرپرست اجرا': 7, 'مدیر HSE': 7, 'سرپرست طبقات': 5, 'سرپرست مشاعات': 5, 'مدیریت کارگران': 5};
  function ogTypLv(x){
    const M = ogPeople().filter(n => ogRoleOf(n) === x.n).map(n => { try{ return levelOf(n); }catch(e){ return 0; } }).filter(L => L && L !== 1);
    if(M.length){ const c = {}; M.forEach(L => { c[L] = (c[L] || 0) + 1; }); return +Object.keys(c).sort((a, b) => c[b] - c[a])[0]; }
    if(OG_LV[x.n]) return OG_LV[x.n];
    return {emp: 6, cons: 6, own: 9, ctr: 8}[x.side || 'pm'] || 3;
  }
  function ogTplFull(x){
    const L = ogTypLv(x), set = new Set((x.tpl || []).filter(k => PERM_CAPS.some(c => c.k === k)));
    PERM_CAPS.forEach(c => { if(permIsBase(c.k)) return; try{ if(permLevelsOf(c.k).indexOf(L) !== -1) set.add(c.k); }catch(e){} });
    return Array.from(set);
  }
  function ogTplMissing(){ return ogPositions().filter(x => ogTplFull(x).some(k => permRolesOf(k).indexOf(x.n) === -1)); }
  async function ogApplyTpl(L){
    const add = new Map();
    L.forEach(x => ogTplFull(x).forEach(k => { if(permRolesOf(k).indexOf(x.n) !== -1) return; if(!add.has(k)) add.set(k, []); add.get(k).push(x.n); }));
    const ks = Array.from(add.keys());
    for(let i = 0; i < ks.length; i += 6) await Promise.all(ks.slice(i, i + 6).map(k => permRoleSave(k, permRolesOf(k).concat(add.get(k)))));
    return Array.from(add.values()).reduce((t, a) => t + a.length, 0);
  }

  /* ====== کتابخانهٔ سمت‌ها ======
     سمت‌های رایج پروژه‌های ساختمانی که هنوز در کاتالوگ پروژه نیستند (تیم‌های طراحی، انبار، کارفرما، مشاور، پیمانکار…)،
     هرکدام با قالب اجازهٔ عرفِ همان کار. ادمین با یک کلیک به پروژه اضافه می‌کند؛ بعد مثل هر سمت دیگری قابل ویرایش است. */
  const OG_LIB = [
    ['مدیریت و هماهنگی', [
      ['هماهنگ‌کنندهٔ پروژه', 'pm', 'مدیریت', 'مدیریت پروژه', ['task.general', 'task.add', 'task.edit', 'rep.show', 'rep.pc', 'deck.all', 'mgr.critical', 'inbox.review', 'tab.admin', 'rep.adm', 'doc.letter', 'doc.minute', 'team.progress']],
      ['جانشین مدیر پروژه', 'pm', 'مدیریت', 'مدیریت پروژه', ['deck.all', 'deck.manager', 'mgr.critical', 'alert.all', 'task.general', 'task.approve', 'task.add', 'task.edit', 'leave.approve', 'co.view', 'rep.show', 'rep.pc', 'rep.adm', 'tab.admin', 'team.progress', 'team.all']],
      ['هماهنگ‌کنندهٔ اجرا', 'pm', 'اجرا', 'سرپرست کارگاه', ['write.daily', 'write.crew', 'task.add', 'task.edit', 'rep.time', 'rep.hr', 'qc.request', 'wh.request', 'team.progress']],
      ['هماهنگ‌کنندهٔ پیمانکاران', 'pm', 'اجرا', 'سرپرست کارگاه', ['write.daily', 'ctr.contact', 'rep.hr', 'rep.time', 'task.add', 'co.view']],
      ['هماهنگ‌کنندهٔ BIM و تداخلات', 'pm', 'دفتر فنی', 'مسئول دفتر فنی', ['tab.admin', 'write.adm', 'rep.adm', 'doc.design', 'doc.design.all', 'reg.rfi', 'reg.smt', 'reg.trn']],
      ['دبیرخانه و کنترل مکاتبات', 'pm', 'اداری', 'مسئول دفتر فنی', ['tab.admin', 'write.adm', 'rep.adm', 'doc.letter', 'doc.minute', 'inbox.review', 'reg.trn']]]],
    ['طراحی', [
      ['مدیر طراحی / هماهنگ‌کنندهٔ طراحی', 'cons', 'طراحی', '', ['tab.admin', 'write.adm', 'rep.adm', 'doc.design', 'doc.design.all', 'reg.rfi.ok', 'reg.qc.ok', 'reg.smt', 'inbox.review']],
      ['مدیر طراحی معماری', 'cons', 'طراحی', 'مدیر طراحی / هماهنگ‌کنندهٔ طراحی', ['tab.admin', 'write.adm', 'rep.adm', 'doc.design', 'reg.rfi.ok', 'reg.smt', 'inbox.review', 'team.progress']],
      ['مدیر طراحی سازه', 'cons', 'طراحی', 'مدیر طراحی / هماهنگ‌کنندهٔ طراحی', ['tab.admin', 'write.adm', 'rep.adm', 'doc.design', 'reg.rfi.ok', 'reg.smt', 'inbox.review', 'team.progress']],
      ['مدیر طراحی تأسیسات مکانیکی', 'cons', 'طراحی', 'مدیر طراحی / هماهنگ‌کنندهٔ طراحی', ['tab.admin', 'write.adm', 'rep.adm', 'doc.design', 'reg.rfi.ok', 'reg.smt', 'inbox.review', 'team.progress']],
      ['مدیر طراحی تأسیسات الکتریکال', 'cons', 'طراحی', 'مدیر طراحی / هماهنگ‌کنندهٔ طراحی', ['tab.admin', 'write.adm', 'rep.adm', 'doc.design', 'reg.rfi.ok', 'reg.smt', 'inbox.review', 'team.progress']],
      ['مدیر طراحی داخلی', 'cons', 'طراحی', 'مدیر طراحی / هماهنگ‌کنندهٔ طراحی', ['tab.admin', 'write.adm', 'rep.adm', 'doc.design', 'reg.rfi.ok', 'reg.smt', 'inbox.review', 'team.progress']],
      ['طراح معماری', 'cons', 'طراحی', 'مدیر طراحی معماری', ['tab.admin', 'rep.adm', 'doc.design', 'reg.rfi.ok']],
      ['طراح سازه', 'cons', 'طراحی', 'مدیر طراحی سازه', ['tab.admin', 'rep.adm', 'doc.design', 'reg.rfi.ok']],
      ['طراح تأسیسات مکانیکی', 'cons', 'طراحی', 'مدیر طراحی تأسیسات مکانیکی', ['tab.admin', 'rep.adm', 'doc.design', 'reg.rfi.ok']],
      ['طراح تأسیسات الکتریکال', 'cons', 'طراحی', 'مدیر طراحی تأسیسات الکتریکال', ['tab.admin', 'rep.adm', 'doc.design', 'reg.rfi.ok']],
      ['طراح داخلی', 'cons', 'طراحی', 'مدیر طراحی داخلی', ['tab.admin', 'rep.adm', 'doc.design', 'reg.rfi.ok']],
      ['طراح محوطه و منظر', 'cons', 'طراحی', 'مدیر طراحی / هماهنگ‌کنندهٔ طراحی', ['tab.admin', 'rep.adm', 'doc.design', 'reg.rfi.ok']],
      ['طراح نما', 'cons', 'طراحی', 'مدیر طراحی معماری', ['tab.admin', 'rep.adm', 'doc.design', 'reg.rfi.ok']],
      ['مدل‌ساز BIM', 'cons', 'طراحی', 'مدیر طراحی معماری', ['tab.admin', 'rep.adm', 'doc.design']],
      ['کنترل مدارک طراحی (DCC)', 'pm', 'دفتر فنی', 'مسئول دفتر فنی', ['reg.trn', 'tab.admin', 'write.adm', 'adm.editAny', 'rep.adm', 'doc.design', 'doc.design.all', 'doc.letter', 'doc.minute', 'inbox.review']]]],
    ['مهندسی و برنامه‌ریزی', [
      ['مدیر مهندسی', 'pm', 'دفتر فنی', 'مدیریت پروژه', ['tab.admin', 'write.adm', 'adm.editAny', 'rep.adm', 'qt.edit', 'doc.design', 'doc.design.all', 'reg.rfi', 'reg.smt', 'reg.qc.ok', 'inbox.review']],
      ['برنامه‌ریز و کنترل زمان', 'pm', 'کنترل پروژه', 'کنترل پروژه', ['task.add', 'task.edit', 'task.general', 'task.export', 'rep.pc', 'rep.show', 'mgr.critical', 'deck.all']],
      ['متره و برآورد', 'pm', 'دفتر فنی', 'مسئول دفتر فنی', ['qt.edit', 'qt.view', 'rep.adm', 'co.view', 'reg.rcn']],
      ['نقشه‌بردار', 'pm', 'اجرا', 'سرپرست اجرا', ['write.daily', 'sp.prog', 'rep.time']]]],
    ['انبار، تدارکات و ماشین‌آلات', [
      ['کمک انباردار', 'pm', 'انبار', 'انباردار', ['wh.manage', 'rep.wh', 'reg.mrc']],
      ['کارپرداز / مسئول خرید', 'pm', 'تدارکات', 'مسئول تدارکات', ['write.prc', 'rep.prc', 'proc.notify', 'wh.request']],
      ['مسئول ماشین‌آلات', 'pm', 'ماشین‌آلات', 'سرپرست کارگاه', ['mc.manage', 'mc.log', 'rep.mc', 'reg.mnt']]]],
    ['مالی، اداری و ایمنی', [
      ['حسابدار کارگاه', 'pm', 'مالی', 'امور مالی', ['tab.admin', 'rep.adm', 'rep.cf', 'doc.statement']],
      ['امور اداری و منابع انسانی', 'pm', 'اداری', 'مدیریت پروژه', ['rep.hr', 'crew.manage', 'leave.approve', 'ctr.contact']],
      ['مسئول ایمنی شیفت', 'pm', 'HSE', 'مدیر HSE', ['write.hse', 'reg.ptw.ok']]]],
    ['کارفرما', [
      ['مدیر پروژهٔ کارفرما', 'emp', 'کارفرما', 'نمایندهٔ کارفرما', ['rep.show', 'rep.adm', 'rep.pc', 'rep.cf', 'co.view', 'co.approve', 'reg.dly.ok', 'task.approve']],
      ['ناظر مقیم کارفرما', 'emp', 'کارفرما', 'نمایندهٔ کارفرما', ['qc.inspect', 'rep.qc', 'reg.qc.ok', 'reg.itp']],
      ['قراردادهای کارفرما', 'emp', 'قراردادها', 'نمایندهٔ کارفرما', ['tab.admin', 'rep.adm', 'doc.contract', 'co.view']]]],
    ['مشاور و نظارت', [
      ['ناظر مقیم مشاور', 'cons', 'نظارت', 'مشاور / ناظر', ['tab.admin', 'qc.inspect', 'rep.qc', 'reg.qc.ok', 'reg.rfi.ok']],
      ['ناظر سازه', 'cons', 'نظارت', 'ناظر مقیم مشاور', ['qc.inspect', 'rep.qc', 'reg.qc.ok']],
      ['ناظر تأسیسات', 'cons', 'نظارت', 'ناظر مقیم مشاور', ['qc.inspect', 'rep.qc', 'reg.qc.ok']]]],
    ['پیمانکار و مالک', [
      ['مدیر پروژهٔ پیمانکار', 'ctr', 'پیمانکار', 'نمایندهٔ پیمانکار', ['qc.request', 'reg.rfi', 'reg.smt', 'reg.itp', 'co.write']],
      ['سرپرست پیمانکار', 'ctr', 'پیمانکار', 'مدیر پروژهٔ پیمانکار', ['write.daily', 'qc.request', 'reg.ptw']],
      ['ایمنی پیمانکار', 'ctr', 'HSE', 'مدیر پروژهٔ پیمانکار', ['write.hse', 'reg.ptw']],
      ['نمایندهٔ مالک', 'own', 'مالکیت', 'مالک / سرمایه‌گذار', ['rep.show', 'rep.pc', 'sp.view', 'sp.sale']]]]];
  window.ogLibAll = () => OG_LIB.reduce((a, [g, L]) => a.concat(L.map(x => x[0])), []);
  function ogLibHtml(){
    const have = new Set(ogPositions().map(x => x.n));
    return '<div class="pp-h" style="--sc:' + OG_SC.pm + '"><span class="pp-ic">+</span><div class="pp-ht"><b>کتابخانهٔ سمت‌ها</b><span class="pp-ch"><i>سمت‌های رایج پروژه با قالب اجازهٔ آماده؛ هر کدام را لازم دارید اضافه کنید</i></span></div></div>'
      + OG_LIB.map(([g, L]) => { const nNew = L.filter(x => !have.has(x[0])).length;
        return '<section class="pp-sec oglib"><div class="pp-sh"><b>' + esc(g) + '</b>' + (nNew ? '<button type="button" class="pp-btn" data-oglibg="' + esc(g) + '">افزودن همه (' + toFa(nNew) + ')</button>' : '<small>همه اضافه شده</small>') + '</div>'
          + L.map(([n, side, dept, up, tpl]) => '<div class="oglib-r"><span><b>' + esc(n) + '</b><small>' + esc(OG_SIDE_T(side)) + ' · ' + esc(dept) + (up ? ' · زیر نظر ' + esc(up) : '') + ' · ' + toFa(tpl.length) + ' اجازهٔ خاص</small></span>'
            + (have.has(n) ? '<em>در پروژه</em>' : '<button type="button" class="pp-btn pri" data-oglibadd="' + esc(n) + '">افزودن</button>') + '</div>').join('') + '</section>'; }).join('');
  }
  async function ogLibAdd(names){
    const all = OG_LIB.flatMap(([, L]) => L), have = new Set(ogPositions().map(x => x.n)), added = [];
    for(const n of names){ const d = all.find(x => x[0] === n); if(!d || have.has(n)) continue;
      const [, side, dept, up0, tpl] = d; const up = up0 && (have.has(up0) || names.indexOf(up0) !== -1) ? up0 : '';
      const o = {side, dept, up, tpl: tpl.slice()}; await ogSaveRow(OG_POS_KIND, n, o); og.pos.set(n, o); have.add(n); added.push(n); }
    ogDescC = null;
    if(added.length) await ogApplyTpl(added.map(n => ogPos(n)).filter(Boolean));
    try{ ogLoad({[OG_POS_KIND]: Array.from(og.pos.entries()).map(([k, x]) => k + '¦' + JSON.stringify(x)), [OG_PER_KIND]: Array.from(og.per.values()).map(x => x.n + '¦' + JSON.stringify({side: x.side, up: x.up, fl: x.fl}))}); }catch(e){}
    return added.length;
  }
  document.addEventListener('click', async e => { const t = e.target; if(!t.closest) return;
    if(t.closest('[data-oglib]')){ og.sel = ''; og.ed = ''; og.lib = true; try{ permRepaint(); }catch(er){} return; }
    const a = t.closest('[data-oglibadd], [data-oglibg]'); if(!a) return; let ad = false; try{ ad = isAdminUser(); }catch(er){} if(!ad) return;
    const names = a.dataset.oglibadd ? [a.dataset.oglibadd] : ((OG_LIB.find(x => x[0] === a.dataset.oglibg) || [0, []])[1]).map(x => x[0]);
    a.disabled = true; try{ const n = await ogLibAdd(names); shrToast(toFa(n) + ' سمت با قالب اجازه اضافه شد'); og.lib = true; permRepaint(); }catch(er){ a.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(er)); } }, true);
  /* ---- پنل سمت‌ها: فهرست سمت‌ها کنار جزئیات، اجازه‌ها با کلید روشن/خاموش ---- */
  function ogPosPanelHtml(capOk){
    const L = ogPositions(), P = ogPeople(), cnt = n => P.filter(x => ogRoleOf(x) === n).length;
    if(!og.lib && (!og.sel || !L.some(x => x.n === og.sel))) og.sel = (L[0] || {}).n || '';
    const cur = L.find(x => x.n === og.sel);
    const list = OG_SIDES.map(([k, t]) => { const G = L.filter(x => (x.side || 'pm') === k).sort((a, b) => ogOrd(a) - ogOrd(b)); if(!G.length) return '';
      return '<div class="pp-g" style="--sc:' + OG_SC[k] + '"><u><i></i>' + esc(t) + '<em>' + toFa(G.length) + '</em></u>' + G.map(x => '<button type="button" class="pp-it' + (x.n === og.sel ? ' on' : '') + '" data-ogpos="' + esc(x.n) + '" data-ppn="' + esc(x.n + ' ' + (x.dept || '')) + '"><span class="pp-in"><b>' + esc(x.n) + '</b>' + (x.dept ? '<small>' + esc(x.dept) + '</small>' : '') + '</span>' + (cnt(x.n) ? '<em>' + toFa(cnt(x.n)) + '</em>' : '') + '</button>').join('') + '</div>'; }).join('');
    let det = og.lib ? ogLibHtml() : '<div class="pc-none">یک سمت را انتخاب کنید.</div>';
    if(cur && !og.lib){
      const ppl = P.filter(x => ogRoleOf(x) === cur.n);
      const caps = PERM_CAPS.filter(c => capOk(c)), has = c => permRolesOf(c.k).indexOf(cur.n) !== -1;
      const desc = ogDescOf(cur.n), inhOn = ogInhOn(cur), inhOf = c => { if(!inhOn || has(c)) return ''; const R = permRolesOf(c.k); return desc.find(d => R.indexOf(d) !== -1) || ''; };
      const nInh = inhOn ? PERM_CAPS.filter(c => inhOf(c)).length : 0;
      const tplF = ogTplFull(cur), nOn = PERM_CAPS.filter(has).length, tplMiss = tplF.filter(k => permRolesOf(k).indexOf(cur.n) === -1).length;
      const f = pcState.pf || 'all', shown = caps.filter(c => f === 'all' || (f === 'on' ? has(c) : !has(c)));
      const sc = OG_SC[cur.side || 'pm'];
      det = '<div class="pp-h" style="--sc:' + sc + '"><span class="pp-ic">' + esc(String(cur.n).trim().slice(0, 1)) + '</span><div class="pp-ht"><b>' + esc(cur.n) + '</b><span class="pp-ch"><i class="sd">' + esc(OG_SIDE_T(cur.side)) + '</i>' + (cur.dept ? '<i>' + esc(cur.dept) + '</i>' : '') + (cur.up ? '<i>زیر نظر «' + esc(cur.up) + '»</i>' : '<i>رأس چارت</i>') + '</span></div>'
        + '<button type="button" class="pp-btn" data-ogedit="' + esc(cur.n) + '">' + (og.ed === cur.n ? 'بستن' : 'ویرایش سمت') + '</button></div>'
        + (og.ed === cur.n ? ogPosFormHtml(cur) : '')
        + '<div class="pp-ks"><div><b>' + toFa(ppl.length) + '</b><u>عضو</u></div><div><b>' + toFa(nOn) + '</b><u>اجازهٔ این سمت</u></div>' + (desc.length ? '<div><b>' + toFa(nInh) + '</b><u>' + (inhOn ? 'از ' + toFa(desc.length) + ' سمت زیرمجموعه' : 'وراثت خاموش') + '</u></div>' : '') + '<div' + (tplMiss ? ' class="w"' : '') + '><b>' + toFa(tplMiss) + '</b><u>پیشنهادیِ روشن‌نشده</u></div></div>'
        + '<div class="pp-sec"><div class="pp-sh"><b>اعضا</b><small>سمت هر نفر در «کاربران» و برای هر پروژه جدا تعیین می‌شود</small></div>'
        +   (ppl.length ? '<div class="pp-mem">' + ppl.map(n => '<button type="button" class="pp-m' + (og.pm === n ? ' on' : '') + '" data-ogpm="' + esc(n) + '" title="سرپرست، طرف و طبقات این نفر">' + avatarHtml(n, '', true) + '<b>' + esc(n) + '</b><small>' + esc(LEVEL_SHORT[levelOf(n)] || '') + '</small></button>').join('') + '</div>'
              + (og.pm && ppl.some(x => x === og.pm) ? '<div class="pp-pmf"><small>جایگاه «' + esc(og.pm) + '» در چارت سازمانی</small>' + ogPerFormHtml(og.pm, P) + '</div>' : '<p class="pp-mu">برای تعیین سرپرست مستقیم، طرف و طبقات هر نفر رویش بزنید.</p>') : '<p class="pp-mu">هنوز کسی این سمت را ندارد.</p>') + '</div>'
        + '<div class="pp-sec"><div class="pp-sh"><b>اجازه‌ها</b><small>به همهٔ اعضای این سمت داده می‌شود، علاوه بر الگوی پایهٔ سمت</small></div>'
        +   '<div class="pp-tb"><span class="pp-seg">' + [['all', 'همه', caps.length], ['on', 'روشن', caps.filter(has).length], ['off', 'خاموش', caps.filter(c => !has(c)).length]].map(([k, t, n]) => '<button type="button" data-pcpf="' + k + '" class="' + (f === k ? 'on' : '') + '">' + t + ' <i>' + toFa(n) + '</i></button>').join('') + '</span>'
        +   (tplMiss ? '<button type="button" class="pp-btn pri" data-ogtpl="' + esc(cur.n) + '">روشن کردن قالب پیشنهادی (+' + toFa(tplMiss) + ')</button>' : '') + '</div>'
        +   (shown.length ? '<div class="pp-gs">' + pcGroups(shown).map(g => { const all = caps.filter(c => c.g === g.g), n0 = all.filter(has).length;
              return '<section class="pp-pg"><div class="pp-pgh"><b>' + esc(g.g) + '</b><span>' + toFa(n0) + ' از ' + toFa(all.length) + '</span><button type="button" data-pcga="' + esc(g.g) + '" data-role="' + esc(cur.n) + '" data-v="' + (n0 === all.length ? '0' : '1') + '">' + (n0 === all.length ? 'خاموش کردن همه' : 'روشن کردن همه') + '</button></div>'
                + g.items.map(c => { const ih = inhOf(c); return '<div class="pp-r' + (has(c) ? ' on' : ih ? ' ih' : '') + '"><span class="pp-rt"><b>' + esc(c.t) + (tplF.indexOf(c.k) !== -1 ? '<em>پیشنهادی</em>' : '') + (ih ? '<em class="ih">از «' + esc(ih) + '»</em>' : '') + '</b>' + (c.d ? '<small>' + esc(c.d) + '</small>' : '') + '</span>'
                  + '<button type="button" class="pp-sw' + (has(c) ? ' on' : ih ? ' ih' : '') + '" role="switch" aria-checked="' + has(c) + '" aria-label="' + esc(c.t) + '" data-pcr="' + esc(c.k) + '" data-role="' + esc(cur.n) + '"' + (ih ? ' title="از زیرمجموعه دارد؛ روشن کردن یعنی مستقیم هم داشته باشد"' : '') + '><i></i></button></div>'; }).join('') + '</section>'; }).join('') + '</div>'
            : '<div class="pc-none">موردی نیست.</div>') + '</div>';
    }
    return '<div class="pp"><aside class="pp-l"><div class="pp-lh"><b>سمت‌ها</b><em>' + toFa(L.length) + '</em><button type="button" class="pp-btn" data-oglib="1">کتابخانه</button><button type="button" class="pp-btn" data-ognew="1">+ سمت تازه</button></div>'
      + '<label class="pp-q"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input type="search" data-ppq placeholder="فیلتر سمت‌ها…" autocomplete="off"></label>'
      + '<div class="pp-ls">' + list + '</div></aside><section class="pp-d">' + det + '</section></div>';
  }
  document.addEventListener('input', e => { const q = e.target; if(!q.matches || !q.matches('[data-ppq]')) return; const v = pcNorm(q.value).trim();
    const box = q.closest('.pp-l'); box.querySelectorAll('.pp-it').forEach(b => { b.hidden = !!v && pcNorm(b.dataset.ppn).indexOf(v) === -1; });
    box.querySelectorAll('.pp-g').forEach(g => { g.hidden = !g.querySelector('.pp-it:not([hidden])'); }); });
  function ogPosFormHtml(x){
    const L = ogPositions().filter(y => y.n !== x.n);
    return '<div class="ogp-f" data-ogform="' + esc(x.n || '') + '">'
      + '<label><u>نام سمت</u><input type="text" data-ogf="n" value="' + esc(x.n || '') + '"' + (x.def ? ' readonly' : '') + '></label>'
      + '<label><u>طرف</u><select data-ogf="side" data-nons="1">' + OG_SIDES.map(([k, t]) => '<option value="' + k + '"' + ((x.side || 'pm') === k ? ' selected' : '') + '>' + t + '</option>').join('') + '</select></label>'
      + '<label><u>واحد</u><input type="text" data-ogf="dept" value="' + esc(x.dept || '') + '" placeholder="مثلاً اجرا، دفتر فنی، مالی"></label>'
      + '<label><u>الگوی پایهٔ دسترسی <em>کارهای مشترکی که دارندهٔ این سمت، جدا از اجازه‌های خود سمت، دارد</em></u><select data-ogf="tier" data-nons="1">' + window.tierOptHtml(x.tier) + '</select></label>'
      + '<label><u>زیر نظرِ بخش <em>برای سمت‌های مشاور و ناظر</em></u><select data-ogf="us" data-nons="1">' + [['', 'مستقل'], ['emp', 'کارفرما'], ['pm', 'تیم مدیریت پیمان']].map(([k, t]) => '<option value="' + k + '"' + ((x.us || '') === k ? ' selected' : '') + '>' + t + '</option>').join('') + '</select></label>'
      + '<label><u>ترتیب در چارت <em>عدد کوچک‌تر جلوتر؛ بین سمت‌های هم‌سطح</em></u><input type="text" inputmode="numeric" data-ogf="o" value="' + esc(x.o != null ? toFa(x.o) : '') + '" placeholder="مثلاً ۱"></label>'
      + '<label><u>زیر نظر سمت</u><select data-ogf="up" data-nons="1"><option value="">— (رأس)</option>' + L.map(y => '<option value="' + esc(y.n) + '"' + (x.up === y.n ? ' selected' : '') + '>' + esc(y.n) + '</option>').join('') + '</select></label>'
      + '<label class="ogp-ck"><input type="checkbox" data-ogf="inh"' + (x.inh !== false ? ' checked' : '') + '><span><b>اجازه‌های زیرمجموعه را هم داشته باشد</b><small>هر کاری که سمت‌های زیر نظر این سمت مجازند، این سمت هم می‌تواند (روش معمول سامانه‌های بزرگ)</small></span></label>'
      + (!x.n ? '<label><u>رونوشت اجازه‌ها از سمت <em>اختیاری؛ برای شروع سریع</em></u><select data-ogf="cp" data-nons="1"><option value="">— بدون رونوشت</option>' + L.map(y => '<option value="' + esc(y.n) + '">' + esc(y.n) + '</option>').join('') + '</select></label>' : '')
      + '<div class="ogp-fa"><button type="button" class="mini go" data-ogsave="1">ذخیره</button>' + (!x.def && x.n ? '<button type="button" class="mini" data-ogdel="' + esc(x.n) + '">حذف سمت</button>' : '') + '<button type="button" class="mini" data-ogcancel="1">انصراف</button></div></div>';
  }
  /* ====== ساختار تیم‌ها و سمت‌ها ======
     هر تیم (مدیریت پیمان، کارفرما، مشاور و ناظر، پیمانکاران، مالک) واحدهای خودش را دارد؛ هر واحد سه ردیف:
     سرپرست/مسئول، کارشناس، اجرایی. هر واحد (مثل انبار) با یک انتخاب به تیم دیگر منتقل می‌شود و سمت‌هایش همراهش.
     سمت‌های تیم‌های بیرونی عنوان و جایگاه‌اند؛ دسترسی اعضای آن‌ها از «نوع تیم» می‌آید (coRulesOpen). */
  const TM_LV = [['h', 'سرپرست / مسئول', 'هدایت واحد، ابلاغ و تأیید'], ['e', 'کارشناس', 'کار تخصصی، ثبت و بررسی'], ['o', 'اجرایی', 'نیروی اجرایی و پشتیبانی']];
  const tmLvOf = x => { if(!x) return 'o'; if(x.lv && /^[heo]$/.test(x.lv)) return x.lv; const n = String(x.n || '');
    /* رأس تیم خودش (بی‌بالادست یا بالادستش در تیم دیگر) پیش‌فرض سرپرست است */
    try{ if(!x.up || !ogPositions().some(y => y.n === x.up && (y.side || 'pm') === (x.side || 'pm'))) return 'h'; }catch(e){}
    if(/^(مدیر|مسئول|سرپرست|نماینده|رئیس|مدیریت|معاون)/.test(n) || /(مدیر|مسئول|سرپرست)\b/.test(n) && !/کارشناس/.test(n)) return 'h';
    if(/کارشناس|مهندس|ناظر|طراح|حسابدار|کنترل|متره|هماهنگ|BIM|دفتر فنی|قرارداد|مالی|تدارکات|نقشه‌بردار|آزمایشگاه/.test(n)) return 'e'; return 'o'; };
  const tm = {side: 'pm', ed: '', addU: '', newUnit: false};
  const tmUnitOf = x => String(x.dept || '').trim() || 'عمومی';
  const tmTeamsOf = side => { const M = new Map(); let A = []; try{ A = window.listNamesAll ? window.listNamesAll() : ogPeople(); }catch(e){}
    A.forEach(u => { let co = ''; try{ co = window.extPartyOf ? window.extPartyOf(u) || '' : ''; }catch(e){} if(!co) return; let t = 'cons'; try{ t = window.coTypeOf(co); }catch(e){} if(t !== side) return; if(!M.has(co)) M.set(co, []); M.get(co).push(u); });
    return Array.from(M.entries()).sort((a, b) => a[0].localeCompare(b[0], 'fa')); };
  function tmHtml0(){
    let adm = false; try{ adm = isAdminUser(); }catch(e){}
    const L = ogPositions(), P = ogPeople(), side = tm.side;
    const holders = n => P.filter(x => ogRoleOf(x) === n);
    
    const tabs = '<div class="tms-tabs" role="tablist">' + OG_SIDES.map(([k, t]) => { const G = L.filter(x => (x.side || 'pm') === k && !x.off), nP = P.filter(n => { const r = ogRoleOf(n); return r && G.some(x => x.n === r); }).length;
      return '<button type="button" role="tab" class="' + (k === side ? 'on' : '') + '" data-tmside="' + k + '" style="--c:' + OG_SC[k] + '"><i></i><b>' + esc(t) + '</b><small>' + toFa(G.length) + ' سمت · ' + toFa(nP) + ' نفر</small></button>'; }).join('') + '</div>';
    const G = L.filter(x => (x.side || 'pm') === side);
    const U = new Map(); G.forEach(x => { const u = tmUnitOf(x); if(!U.has(u)) U.set(u, []); U.get(u).push(x); });
    const units = Array.from(U.entries()).sort((a, b) => { 
      return (a[0] === 'مدیریت' ? -1 : 0) - (b[0] === 'مدیریت' ? -1 : 0) || (Math.min.apply(null, a[1].map(ogOrd)) - Math.min.apply(null, b[1].map(ogOrd))) || a[0].localeCompare(b[0], 'fa'); });
    const ext = side !== 'pm';
    const sideT = OG_SIDE_T(side);
    const chip = x => { const H = holders(x.n), on = tm.ed === x.n;
      return '<button type="button" class="tms-p' + (on ? ' on' : '') + (x.off ? ' off' : '') + '" data-tmpos="' + esc(x.n) + '"><span class="tms-pt"><b>' + esc(x.n) + '</b>'
        + (x.up ? '<small>زیر نظر ' + esc(x.up) + '</small>' : '<small>رأس ' + (G.some(y => y.up === x.n) ? 'واحد' : 'تیم') + '</small>') + '</span>'
        + '<span class="tms-ph">' + (H.length ? H.slice(0, 3).map(n => '<i title="' + esc(n) + '">' + avatarHtml(n, 'xs', true) + '</i>').join('') + (H.length > 3 ? '<u>+' + toFa(H.length - 3) + '</u>' : '') : '<em>خالی</em>') + '</span></button>'; };
    const editor = x => { const H = holders(x.n), def = !!x.def, lv = tmLvOf(x);
      const others = P.filter(n => ogRoleOf(n) !== x.n).sort((a, b) => a.localeCompare(b, 'fa'));
      const sideOf = n => { try{ const co = window.extPartyOf ? window.extPartyOf(n) : ''; return co ? window.coTypeOf(co) : 'pm'; }catch(e){ return 'pm'; } };
      const mine = others.filter(n => sideOf(n) === side), rest = others.filter(n => sideOf(n) !== side);
      return '<div class="tms-ed" data-tmform="' + esc(x.n) + '">'
        + '<div class="tms-edh"><b>' + esc(x.n) + '</b>' + (def ? '<i>سمت پایهٔ سامانه</i>' : '') + (x.off ? '<i class="off">غیرفعال</i>' : '') + '<button type="button" class="tms-x" data-tmclose="1" aria-label="بستن">×</button></div>'
        + '<div class="tms-eg">'
        +   '<label><u>نام سمت</u><input type="text" data-tmf="n" value="' + esc(x.n) + '"' + (def || H.length ? ' readonly title="' + (def ? 'نام سمت پایه عوض نمی‌شود' : 'این سمت دارنده دارد؛ اول دارندگان را جابه‌جا کنید') + '"' : '') + '></label>'
        +   '<label><u>واحد</u><input type="text" data-tmf="dept" list="tmUnits" value="' + esc(x.dept || '') + '" placeholder="مثلاً انبار، اجرا، دفتر فنی"></label>'
        +   '<label><u>تیم</u><select data-tmf="side" data-nons="1">' + OG_SIDES.map(([k, t]) => '<option value="' + k + '"' + ((x.side || 'pm') === k ? ' selected' : '') + '>' + esc(t) + '</option>').join('') + '</select></label>'
        +   '<label><u>زیر نظر سمت</u><select data-tmf="up" data-nons="1"><option value="">— رأس (بی‌بالادست)</option>' + OG_SIDES.map(([k, t]) => { const S = L.filter(y => (y.side || 'pm') === k && y.n !== x.n); return S.length ? '<optgroup label="' + esc(t) + '">' + S.map(y => '<option value="' + esc(y.n) + '"' + (x.up === y.n ? ' selected' : '') + '>' + esc(y.n) + '</option>').join('') + '</optgroup>' : ''; }).join('') + '</select></label>'
        + '</div>'
        + '<div class="tms-lv" role="radiogroup" aria-label="سطح">' + TM_LV.map(([k, t, d]) => '<button type="button" role="radio" aria-checked="' + (lv === k) + '" class="' + (lv === k ? 'on' : '') + '" data-tmlv="' + k + '"><b>' + t + '</b><small>' + d + '</small></button>').join('') + '</div>'
        + '<div class="tms-hs"><b>دارندگان این سمت <em>' + toFa(H.length) + '</em></b><div class="tms-hl">' + (H.length ? H.map(n => '<span class="tms-h">' + avatarHtml(n, 'xs', true) + '<b>' + esc(n) + '</b><button type="button" data-tmunset="' + esc(n) + '" title="برداشتن سمت از این نفر" aria-label="برداشتن">×</button></span>').join('') : '<small>هنوز کسی این سمت را ندارد.</small>') + '</div>'
        +   '<div class="tms-add"><select data-tmaddp="1" data-nons="1"><option value="">+ سپردن این سمت به…</option>' + (mine.length ? '<optgroup label="' + esc(sideT) + '">' + mine.map(n => '<option>' + esc(n) + '</option>').join('') + '</optgroup>' : '') + (rest.length ? '<optgroup label="سایر افراد">' + rest.map(n => '<option>' + esc(n) + '</option>').join('') + '</optgroup>' : '') + '</select><small>سمت قبلی آن نفر جایگزین می‌شود.</small></div></div>'
        + (ext ? '<p class="tms-nt">این سمت عنوان و جایگاه نفر در چارت است؛ دسترسی اعضای ' + esc(sideT) + ' از «نوع تیم» می‌آید.</p>' : '')
        + '<div class="tms-ea"><button type="button" class="mini go" data-tmsave="1">ذخیره</button>'
        +   (!ext ? '<button type="button" class="mini" data-tmperm="' + esc(x.n) + '">اجازه‌های این سمت</button>' : '')
        +   (def || L.some(y => y.lib && y.n === x.n) ? '<button type="button" class="mini" data-tmoff="' + esc(x.n) + '">' + (x.off ? 'فعال کردن' : 'غیرفعال کردن') + '</button>' : '<button type="button" class="mini danger" data-tmdel="' + esc(x.n) + '"' + (H.length ? ' disabled title="اول دارندگان را جابه‌جا کنید"' : '') + '>حذف سمت</button>')
        + '</div></div>'; };
    const unitCard = ([u, A]) => { const lanes = TM_LV.map(([k, t]) => { const S = A.filter(x => tmLvOf(x) === k).sort((a, b) => ogOrd(a) - ogOrd(b)); return S.length ? '<div class="tms-ln l-' + k + '"><u>' + t + '</u>' + S.map(chip).join('') + '</div>' : ''; }).join('');
      const nP = A.reduce((t, x) => t + holders(x.n).length, 0), edIn = A.find(x => x.n === tm.ed);
      return '<section class="tms-u' + (edIn || tm.addU === u ? ' wide' : '') + '" data-tmunit="' + esc(u) + '"><div class="tms-uh"><b>' + esc(u) + '</b><em>' + toFa(A.length) + ' سمت · ' + toFa(nP) + ' نفر</em>'
        + (adm ? '<span class="tms-ua"><button type="button" class="tms-ub" data-tmaddpos="' + esc(u) + '">+ سمت</button>'
          + '<select class="tms-mv" data-tmmove="' + esc(u) + '" data-nons="1" aria-label="انتقال واحد ' + esc(u) + ' به تیم دیگر"><option value="">انتقال به تیم…</option>' + OG_SIDES.filter(([k]) => k !== side).map(([k, t]) => '<option value="' + k + '">' + esc(t) + '</option>').join('') + '</select></span>' : '') + '</div>'
        + (tm.addU === u ? '<div class="tms-nw" data-tmnew="' + esc(u) + '"><input type="text" data-tmnn="1" placeholder="نام سمت تازه در «' + esc(u) + '»"><select data-tmnl="1" data-nons="1">' + TM_LV.map(([k, t]) => '<option value="' + k + '">' + t + '</option>').join('') + '</select><button type="button" class="mini go" data-tmcreate="1">افزودن</button><button type="button" class="mini" data-tmaddpos="">انصراف</button></div>' : '')
        + '<div class="tms-lns">' + lanes + '</div>' + (edIn ? editor(edIn) : '') + '</section>'; };
    let extBox = '';
    if(ext){
      const T = tmTeamsOf(side);
      extBox = '<section class="tms-x2"><div class="tms-x2h"><b>' + esc(sideT) + ' — تیم‌ها، سرپرست و دسترسی</b>'
        + (adm ? '<button type="button" class="mini go" data-tmrules="' + side + '">دسترسی و دید اسناد این نوع تیم</button>' : '') + '</div>'
        + '<p>هر شرکت یا تیم بیرونی (مثلاً یک پیمانکار) اعضای خودش را دارد؛ سرپرست تیم کارهای تیمش را هدایت می‌کند. چه چیزهایی را ببینند (صورت وضعیت، قرارداد، نامه، گزارش…) برای هر نوع تیم یک‌جا در «دسترسی و دید اسناد» تعیین می‌شود.</p>'
        + (T.length ? '<div class="tms-tl">' + T.map(([co, M]) => '<div class="tms-t"><div class="tms-th"><b>' + esc(co) + '</b><em>' + toFa(M.length) + ' عضو</em></div>' + M.map(u => { let mg = false; try{ mg = window.coIsMgr(u); }catch(e){} return '<label class="tms-tm">' + avatarHtml(u, 'xs', true) + '<span><b>' + esc(u) + '</b><small>' + esc(ogRoleOf(u) || 'بدون سمت') + '</small></span>' + (adm ? '<span class="tms-mg"><input type="checkbox" data-tmmgr="' + esc(u) + '"' + (mg ? ' checked' : '') + '><i>سرپرست تیم</i></span>' : (mg ? '<i class="tms-mgb">سرپرست تیم</i>' : '')) + '</label>'; }).join('') + '</div>').join('') + '</div>'
          : '<p class="tms-e2">هنوز کسی در سامانه به تیمی از این نوع وصل نشده. در «پرسنل و تیم‌ها» تیم هر نفر را انتخاب کنید.</p>')
        /* سازمان هر طرف از پرونده‌اش: نماینده و مسئولان (حتی اگر کاربر سامانه نباشند) */
        + (function(){ let F = []; try{ F = Array.from(ctrContacts.values()).filter(c => c && c.name && (side === 'ctr' ? (!c.t || c.t === 'ctr' || c.t === 'sup') : c.t === side) && !ctrIsHidden(c.name)); }catch(e){}
            const withR = F.map(c => ({c, R: (function(){ try{ return ctrRepsOf(c).filter(x => x.n); }catch(e){ return []; } })()})).sort((a, b) => b.R.length - a.R.length || a.c.name.localeCompare(b.c.name, 'fa'));
            if(!withR.length) return '';
            const nNo = withR.filter(o => !o.R.length).length;
            return '<div class="tms-org"><div class="tms-orgh"><b>سازمان هر ' + (side === 'ctr' ? 'پیمانکار' : 'طرف') + ' (از پرونده)</b><small>' + toFa(withR.length) + ' پرونده' + (nNo ? ' · ' + toFa(nNo) + ' بی‌نماینده' : '') + '</small></div><div class="tms-ol">'
              + withR.slice(0, 24).map(({c, R}) => '<div class="tms-o"><span class="tms-on"><b>' + esc(c.name) + '</b>' + (c.d ? '<small>' + esc(c.d) + '</small>' : '') + '</span>'
                  + (R.length ? '<span class="tms-or">' + R.slice(0, 4).map((x, i) => '<i' + (i === 0 ? ' class="m"' : '') + '><b>' + esc(x.n) + '</b>' + (x.r ? '<small>' + esc(x.r) + '</small>' : (i === 0 ? '<small>نماینده</small>' : '')) + '</i>').join('') + (R.length > 4 ? '<u>+' + toFa(R.length - 4) + '</u>' : '') + '</span>' : '<em class="tms-on0">نماینده ثبت نشده</em>')
                  + (adm ? '<button type="button" class="tms-oe" data-tmfile="' + esc(c.name) + '">' + (R.length ? 'ویرایش سازمان' : 'افزودن نماینده') + '</button>' : '') + '</div>').join('') + '</div>'
              + (withR.length > 24 ? '<small class="tms-om">' + toFa(withR.length - 24) + ' پروندهٔ دیگر در «طرف‌ها»</small>' : '') + '</div>'; })()
        + '</section>';
    }
    return '<div class="tms" style="--c:' + OG_SC[side] + '">' + tabs
      + '<div class="tms-bar"><span><b>' + esc(sideT) + '</b><small>' + (ext ? 'سمت‌ها عنوان و جایگاه در چارت؛ دسترسی از نوع تیم' : 'هر سمت اجازه‌های خودش را دارد؛ سطح، جایگاه در سلسله‌مراتب است') + '</small></span>'
      + (adm ? '<button type="button" class="mini go" data-tmnewunit="1">+ واحد تازه</button>' : '') + '</div>'
      + (tm.newUnit ? '<div class="tms-nw u"><input type="text" data-tmun="1" placeholder="نام واحد (مثلاً انبار، HSE، مالی)"><input type="text" data-tmuh="1" placeholder="سمت سرپرست واحد (مثلاً مسئول انبار)"><button type="button" class="mini go" data-tmucreate="1">ساختن واحد</button><button type="button" class="mini" data-tmnewunit="0">انصراف</button></div>' : '')
      + '<datalist id="tmUnits">' + Array.from(new Set(L.map(tmUnitOf))).map(u => '<option value="' + esc(u) + '">').join('') + '</datalist>'
      + (units.length ? '<div class="tms-us">' + units.map(unitCard).join('') + '</div>' : '<div class="tms-e2">این تیم هنوز سمتی ندارد. با «واحد تازه» شروع کنید یا واحدی را از تیم دیگر به این‌جا منتقل کنید.</div>')
      + extBox + '</div>';
  }
  window.tmHtml = () => { try{ return tmHtml0(); }catch(e){ console.error('tmHtml', e && e.stack); return '<div class="empty">ساختار تیم‌ها آماده نشد: ' + esc(String(e && e.message || e)) + '</div>'; } };
  const tmRepaint = () => { document.querySelectorAll('.tms').forEach(el => { el.outerHTML = window.tmHtml(); }); };
  const tmReloadOg = () => { ogDescC = null; try{ ogLoad({[OG_POS_KIND]: Array.from(og.pos.entries()).map(([k, x]) => k + '¦' + JSON.stringify(x)), [OG_PER_KIND]: Array.from(og.per.values()).map(x => x.n + '¦' + JSON.stringify({side: x.side, up: x.up, fl: x.fl}))}); }catch(e){} try{ permRepaint(); }catch(e){} };
  async function tmSave(n, patch){ const isDef = OG_DEF.some(d => d.n === n), prev = og.pos.get(n) || {};
    const o = Object.assign({}, prev, patch); if(!isDef && !o.tpl) o.tpl = []; if(!o.tier) o.tier = tierGuess(n, o.side || 'pm');
    if((o.side || 'pm') !== 'cons') delete o.us;
    await ogSaveRow(OG_POS_KIND, n, o); og.pos.set(n, o); }
  window.tmPermOpen = pos => { try{ pcState.tab = 'rl'; pcState.rlv = ''; og.sel = pos; og.ed = ''; }catch(e){}
    try{ window.acOpen('acc'); const m = document.getElementById('acM'); if(m){ const b = document.createElement('button'); b.type = 'button'; b.hidden = true; b.dataset.axgo = 'perm'; m.appendChild(b); b.click(); b.remove(); } }catch(e){} };
  document.addEventListener('click', async e => {
    const t = e.target; if(!t.closest || !t.closest('.tms')) return;
    let adm = false; try{ adm = isAdminUser(); }catch(er){}
    const sd = t.closest('[data-tmside]'); if(sd){ tm.side = sd.dataset.tmside; tm.ed = ''; tm.addU = ''; tm.newUnit = false; tmRepaint(); return; }
    const ps = t.closest('[data-tmpos]'); if(ps){ tm.ed = tm.ed === ps.dataset.tmpos ? '' : ps.dataset.tmpos; tmRepaint(); return; }
    if(t.closest('[data-tmclose]')){ tm.ed = ''; tmRepaint(); return; }
    const rl = t.closest('[data-tmrules]'); if(rl){ try{ window.coRulesOpen(rl.dataset.tmrules, 'out'); }catch(er){} return; }
    const tf = t.closest('[data-tmfile]'); if(tf){ try{ ctcOpen(tf.dataset.tmfile); setTimeout(() => { const b = document.querySelector('#ctcModal [data-ctxjump="contact"], #ctcModal [data-ctxtab="contact"]'); if(b) b.click(); }, 120); }catch(er){} return; }
    const pm = t.closest('[data-tmperm]'); if(pm){ window.tmPermOpen(pm.dataset.tmperm); return; }
    const lv = t.closest('[data-tmlv]'); if(lv){ lv.parentElement.querySelectorAll('[data-tmlv]').forEach(b => { const on = b === lv; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); return; }
    if(!adm) return;
    const nu = t.closest('[data-tmnewunit]'); if(nu){ tm.newUnit = nu.dataset.tmnewunit === '1'; tmRepaint(); const i = document.querySelector('.tms [data-tmun]'); if(i) i.focus(); return; }
    const ap = t.closest('[data-tmaddpos]'); if(ap){ tm.addU = ap.dataset.tmaddpos; tmRepaint(); const i = document.querySelector('.tms [data-tmnn]'); if(i) i.focus(); return; }
    const cr = t.closest('[data-tmcreate]'); if(cr){ const w = cr.closest('[data-tmnew]'), n = String(w.querySelector('[data-tmnn]').value || '').trim(), l = w.querySelector('[data-tmnl]').value;
      if(!n){ showDialog('warn', 'نام سمت', 'نام سمت تازه را بنویسید.'); return; }
      if(ogPositions().some(x => x.n === n)){ showDialog('warn', 'سمت تکراری', '«' + n + '» پیش‌تر هست؛ آن را ویرایش یا به این واحد منتقل کنید.'); return; }
      const u = w.dataset.tmnew, UA = ogPositions().filter(x => (x.side || 'pm') === tm.side && tmUnitOf(x) === u), head = UA.find(x => tmLvOf(x) === 'h') || UA.find(x => !UA.some(y => y.n === x.up)) || null;
      cr.disabled = true; try{ await tmSave(n, {side: tm.side, dept: u === 'عمومی' ? '' : u, lv: l, up: l === 'h' && head && tmLvOf(head) === 'h' ? (head.up || '') : (head ? head.n : '')}); tm.addU = ''; tm.ed = n; tmReloadOg(); tmRepaint(); try{ shrToast('سمت «' + n + '» ساخته شد'); }catch(er){} }
      catch(err){ cr.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(err)); } return; }
    const uc = t.closest('[data-tmucreate]'); if(uc){ const w = uc.closest('.tms-nw'), u = String(w.querySelector('[data-tmun]').value || '').trim(), h = String(w.querySelector('[data-tmuh]').value || '').trim();
      if(!u || !h){ showDialog('warn', 'واحد تازه', 'نام واحد و سمت سرپرست آن را بنویسید.'); return; }
      if(ogPositions().some(x => x.n === h)){ showDialog('warn', 'سمت تکراری', '«' + h + '» پیش‌تر هست؛ برای این واحد نام دیگری بنویسید یا همان سمت را به این واحد ببرید.'); return; }
      const top = ogPositions().find(x => (x.side || 'pm') === tm.side && !x.up);
      uc.disabled = true; try{ await tmSave(h, {side: tm.side, dept: u, lv: 'h', up: top && top.n !== h ? top.n : ''}); tm.newUnit = false; tm.ed = h; tmReloadOg(); tmRepaint(); try{ shrToast('واحد «' + u + '» ساخته شد'); }catch(er){} }
      catch(err){ uc.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(err)); } return; }
    const sv = t.closest('[data-tmsave]'); if(sv){ const f = sv.closest('[data-tmform]'), old = f.dataset.tmform, v = k => String((f.querySelector('[data-tmf="' + k + '"]') || {}).value || '').trim();
      const n = v('n') || old, lvB = f.querySelector('[data-tmlv].on'), patch = {dept: v('dept') === 'عمومی' ? '' : v('dept'), side: v('side') || 'pm', up: v('up') === n ? '' : v('up'), lv: lvB ? lvB.dataset.tmlv : tmLvOf(og.pos.get(old) || {n: old})};
      if(n !== old && ogPositions().some(x => x.n === n)){ showDialog('warn', 'سمت تکراری', '«' + n + '» پیش‌تر هست.'); return; }
      /* حلقه در سلسله‌مراتب: بالادست نمی‌تواند زیرمجموعهٔ خود همین سمت باشد */
      { let k = patch.up, g = 0; while(k && g++ < 40){ if(k === n || k === old){ showDialog('warn', 'سلسله‌مراتب', '«' + patch.up + '» زیرمجموعهٔ همین سمت است؛ نمی‌تواند بالادستش باشد.'); return; } const y = ogPositions().find(z => z.n === k); k = y ? y.up : ''; } }
      sv.disabled = true;
      try{ if(n !== old){ const o0 = Object.assign({}, og.pos.get(old) || {}); await ogSaveRow(OG_POS_KIND, old, null); og.pos.delete(old); og.pos.set(n, o0);
          for(const y of ogPositions().filter(z => z.up === old)) await tmSave(y.n, {up: n}); }
        await tmSave(n, patch); tm.ed = n; tm.side = patch.side; tmReloadOg(); tmRepaint(); try{ shrToast('سمت «' + n + '» ذخیره شد'); }catch(er){} }
      catch(err){ sv.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(err)); } return; }
    const of = t.closest('[data-tmoff]'); if(of){ const n = of.dataset.tmoff, x = ogPositions().find(y => y.n === n) || {}; of.disabled = true;
      try{ await tmSave(n, {off: !x.off}); tmReloadOg(); tmRepaint(); }catch(err){ of.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(err)); } return; }
    const dl = t.closest('[data-tmdel]'); if(dl){ const n = dl.dataset.tmdel; if(!(await askConfirm('حذف سمت', '«' + n + '» از فهرست سمت‌ها برداشته شود؟ سمت‌های زیر نظرش به بالادست آن منتقل می‌شوند.', 'حذف'))) return;
      try{ const up = (ogPositions().find(y => y.n === n) || {}).up || ''; for(const y of ogPositions().filter(z => z.up === n)) await tmSave(y.n, {up});
        await ogSaveRow(OG_POS_KIND, n, null); og.pos.delete(n); tm.ed = ''; tmReloadOg(); tmRepaint(); try{ shrToast('سمت حذف شد'); }catch(er){} }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); } return; }
    const un = t.closest('[data-tmunset]'); if(un){ const n = un.dataset.tmunset; if(!(await askConfirm('برداشتن سمت', 'سمت «' + n + '» برداشته شود؟ (بی‌سمت می‌ماند تا سمت تازه بگیرد)', 'برداشتن'))) return;
      try{ await savePerson(n, {role: null}); try{ await loadPeople(true); }catch(er){} tmRepaint(); try{ document.dispatchEvent(new CustomEvent('pm:people')); }catch(er){} }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); } return; }
  }, true);
  document.addEventListener('change', async e => {
    const t = e.target; if(!t.closest || !t.closest('.tms')) return;
    let adm = false; try{ adm = isAdminUser(); }catch(er){} if(!adm) return;
    if(t.matches('[data-tmmove]') && t.value){ const u = t.dataset.tmmove, to = t.value, from = tm.side, A = ogPositions().filter(x => (x.side || 'pm') === from && tmUnitOf(x) === u);
      const H = A.reduce((a, x) => a + ogPeople().filter(n => ogRoleOf(n) === x.n).length, 0);
      if(!(await askConfirm('انتقال واحد', 'واحد «' + u + '» با ' + toFa(A.length) + ' سمت' + (H ? ' و ' + toFa(H) + ' دارنده' : '') + ' از «' + OG_SIDE_T(from) + '» به «' + OG_SIDE_T(to) + '» منتقل شود؟' + (to !== 'pm' && from === 'pm' ? '\n\nدارندگان این سمت‌ها اگر عضو تیم بیرونی نباشند، دسترسی‌شان همچنان از سمتشان می‌آید.' : ''), 'انتقال'))){ t.value = ''; return; }
      t.disabled = true; try{ const ns = new Set(A.map(x => x.n));
        for(const x of A) await tmSave(x.n, {side: to, up: ns.has(x.up) ? x.up : ''});
        tm.side = to; tm.ed = ''; tmReloadOg(); tmRepaint(); try{ shrToast('واحد «' + u + '» به ' + OG_SIDE_T(to) + ' منتقل شد'); }catch(er){} }
      catch(err){ t.disabled = false; t.value = ''; showDialog('err', 'ثبت نشد', friendlyErr(err)); } return; }
    if(t.matches('[data-tmaddp]') && t.value){ const n = t.value, pos = t.closest('[data-tmform]').dataset.tmform; t.disabled = true;
      try{ await savePerson(n, {role: pos}); try{ await loadPeople(true); }catch(er){} tmRepaint(); try{ shrToast(n + ' ← ' + pos); }catch(er){} try{ document.dispatchEvent(new CustomEvent('pm:people')); }catch(er){} }
      catch(err){ t.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(err)); } return; }
    if(t.matches('[data-tmmgr]')){ t.disabled = true; try{ await window.coMgrSet(t.dataset.tmmgr, t.checked); try{ shrToast(t.checked ? t.dataset.tmmgr + ' سرپرست تیم شد' : 'سرپرستی برداشته شد'); }catch(er){} }catch(err){ t.checked = !t.checked; showDialog('err', 'ثبت نشد', friendlyErr(err)); } t.disabled = false; return; }
  }, true);
