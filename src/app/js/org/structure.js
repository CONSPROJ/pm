  /* ====== سازمان پروژه: سمت‌ها، طرف‌ها، چارت سازمانی ======
     هر سمت: طرف (تیم مدیریت پیمان، کارفرما، مالک، مشاور، پیمانکار)، واحد، سمت بالادست و قالب
     اجازه‌های پیشنهادی. هر شخص: سمت (همان «سمت» حساب کاربری، برای هر پروژه جدا)، سرپرست مستقیم،
     طرف و محدودهٔ طبقات. اجازه‌ها همچنان: استثنای فردی ← سمت ← سطح.
       «سمت سازمانی»  نام سمت¦{"side","dept","up","d"}
       «سازمان فرد»   نام شخص¦{"side","up","fl":[...]} */
  const OG_POS_KIND = 'سمت سازمانی', OG_PER_KIND = 'سازمان فرد';
  /* گره‌های آزاد چارت: «چارت گره»  شناسه¦{"n","r","up","sd"}؛ up = کلید والد (p:شخص، e:طرف بیرونی، g:گروه، x:گره دیگر).
     یک نفر می‌تواند چند گره داشته باشد (چند جای چارت). شناسهٔ «o:…» = اصلاح عنوان یا پنهان کردن یک طرف بیرونی */
  const OG_NODE_KIND = 'چارت گره';
  const OG_SIDES = [['pm', 'تیم مدیریت پیمان'], ['emp', 'کارفرما'], ['own', 'مالک و سرمایه‌گذار'], ['cons', 'مشاور و ناظر'], ['ctr', 'پیمانکاران']];
  window.OG_SIDES_T = OG_SIDES;
  const OG_SC = {pm:'#2f6f9f', emp:'#c07a24', own:'#7a5bc4', cons:'#2f8a5f', ctr:'#8a6a4a'};
  const OG_SIDE_T = k => (OG_SIDES.find(x => x[0] === k) || ['', 'سایر'])[1];
  /* گروه‌های اصلی چارت برای هر پروژه: نام و نمایش از og.nodes «cfg:sides»؛ پروژهٔ طراحی پیش‌فرض خودش را دارد */
  const OG_SIDES0 = OG_SIDES.map(x => x.slice());
  const OG_DZ_T = {pm: 'مدیریت طرح', cons: 'تیم طراحی و مشاور'}, OG_DZ_HID = ['ctr'];
  const ogGCfg = () => { const c = og.nodes.get('cfg:sides'); if(c && (c.t || c.hide)) return {t: c.t || {}, hide: c.hide || []}; let dz = false; try{ dz = window.pjIsDesign(); }catch(e){} return dz ? {t: OG_DZ_T, hide: OG_DZ_HID} : {t: {}, hide: []}; };
  const ogGT = (k, t) => { const c = ogGCfg(); return (c.t && c.t[k]) || t; };
  const ogGHid = k => ogGCfg().hide.indexOf(k) !== -1;
  /* سطوح سازمانی و آزادی عمل هر سطح (og.nodes «cfg:levels») + سطح هر نفر و رابطهٔ «ناظر» (og.nodes «cfg:orgrel»)
     سطح نفر: تعیین‌شده، وگرنه از عمق در چارت (رأس گروه = مدیریتی، زیرش سرپرستی، پایین‌تر اجرایی). «ناظر» = نظارت کارکردی بدون سرپرستی مستقیم. */
  const OG_LV0 = [
    {n: 'راهبردی', d: 'تصمیم‌های کلان پروژه، تأیید نهایی قرارداد، بودجه و تغییرات مهم', lim: 0, ap: 1, br: 1, rp: 1},
    {n: 'مدیریتی', d: 'برنامه‌ریزی و تخصیص منابع واحد، تأیید کارها و درخواست‌های تیم تا سقف تعیین‌شده', lim: 0, ap: 1, br: 1, rp: 1},
    {n: 'سرپرستی', d: 'تقسیم کار روزانه، پیگیری اجرا و تأیید کارکرد و درخواست‌های افراد زیر نظر', lim: 0, ap: 1, br: 0, rp: 1},
    {n: 'اجرایی / کارشناسی', d: 'انجام کار و گزارش؛ تصمیم‌های خارج از شرح وظایف با هماهنگی بالادست', lim: 0, ap: 0, br: 0, rp: 0}];
  const ogLevels = () => { const c = og.nodes.get('cfg:levels'); return c && Array.isArray(c.L) && c.L.length ? c.L : OG_LV0; };
  const ogRelCfg = () => { const c = og.nodes.get('cfg:orgrel') || {}; return {lv: c.lv || {}, ov: c.ov || {}}; };
  /* عمق در زنجیرهٔ سرپرستی (فقط افراد) */
  const ogDepth = n => { const P = ogPeople(); let k = n, d = 0; while(d < 12){ const u = ogParentOf(k, P); if(!u) break; k = u; d++; } return d; };
  function ogLvOf(n){ const R = ogRelCfg(), L = ogLevels(), m = +R.lv[nameKey(n)]; if(m >= 1 && m <= L.length) return {i: m, set: true, t: L[m - 1].n};
    const i = Math.min(L.length, 2 + ogDepth(n)); return {i, set: false, t: (L[i - 1] || {}).n || ''}; }
  window.ogLvOf = ogLvOf; window.ogLevels = ogLevels;
  /* ناظرانِ یک نفر و کسانی که او ناظرشان است */
  const ogOvOf = n => { const R = ogRelCfg(), k = nameKey(n); return Object.keys(R.ov).filter(a => (R.ov[a] || []).indexOf(k) !== -1); };
  const ogOvBy = n => (ogRelCfg().ov[nameKey(n)] || []).slice();
  const ogNameOfKey = k => ogPeople().find(x => nameKey(x) === k) || k;
  window.ogOvOf = n => ogOvOf(n).map(ogNameOfKey);
  async function ogRelCfgSave(R){ const o = {lv: R.lv, ov: R.ov}; Object.keys(o.ov).forEach(k => { if(!(o.ov[k] || []).length) delete o.ov[k]; }); Object.keys(o.lv).forEach(k => { if(!o.lv[k]) delete o.lv[k]; });
    const has = Object.keys(o.lv).length || Object.keys(o.ov).length; await ogSaveRow(OG_NODE_KIND, 'cfg:orgrel', has ? o : null); if(has) og.nodes.set('cfg:orgrel', o); else og.nodes.delete('cfg:orgrel'); }
  /* پنجرهٔ «سطوح و آزادی عمل» */
  window.ogLevelsOpen = function(){
    let L = ogLevels().map(x => Object.assign({}, x));
    const P = ogPeople(), cnt = i => P.filter(n => ogLvOf(n).i === i).length;
    const flag = (i, k, t) => '<label class="olv-ck"><input type="checkbox" data-olvf="' + k + '" data-i="' + i + '"' + (L[i][k] ? ' checked' : '') + '><span>' + t + '</span></label>';
    const body = () => '<div class="olv-l">' + L.map((x, i) => '<section class="olv-r" data-olvi="' + i + '"><div class="olv-h"><span class="olv-n">' + toFa(i + 1) + '</span>'
        + '<input type="text" class="olv-t" data-olvk="n" value="' + esc(x.n || '') + '" placeholder="نام سطح" autocomplete="off"><small>' + toFa(cnt(i + 1)) + ' نفر</small>'
        + (L.length > 2 ? '<button type="button" class="ico-btn olv-x" data-olvdel="' + i + '" title="حذف این سطح" aria-label="حذف سطح">×</button>' : '') + '</div>'
        + '<label class="olv-f"><u>آزادی عمل</u><textarea data-olvk="d" rows="2" placeholder="چه تصمیم‌هایی را خودش می‌گیرد و کجا باید هماهنگ کند">' + esc(x.d || '') + '</textarea></label>'
        + '<div class="olv-g"><label class="olv-f olv-lim"><u>سقف تأیید مبلغ <small>ریال؛ خالی = بدون سقف تعیین‌شده</small></u><input type="text" inputmode="numeric" data-olvk="lim" value="' + (x.lim ? esc(toFa(Number(x.lim).toLocaleString('en'))) : '') + '" placeholder="مثلاً ۵۰۰٬۰۰۰٬۰۰۰"></label>'
        + '<div class="olv-cks">' + flag(i, 'ap', 'تأیید کار و درخواست زیرمجموعه') + flag(i, 'br', 'ساختن زیرشاخه در چارت') + flag(i, 'rp', 'دیدن گزارش‌های تیم زیر نظر') + '</div></div></section>').join('') + '</div>'
      + '<div class="mod-f"><button type="button" class="mini" data-olvadd="1">+ سطح تازه</button><button type="button" class="mini" data-olvdef="1">پیش‌فرض</button><button type="button" class="mini go" data-olvsave="1">ذخیره</button></div>'
      + '<p class="olv-note">سطح هر نفر در پنجرهٔ ویرایش همان نفر در چارت تعیین می‌شود؛ اگر تعیین نشود، از جایگاهش در چارت حدس زده می‌شود. اجازه‌های واقعی سامانه همچنان از «سمت» می‌آید؛ این‌جا شرح اختیارات هر سطح است که روی کارت و پروفایل افراد دیده می‌شود.</p>';
    const m = fxModal('ogLvM', 'سطوح سازمانی و آزادی عمل', 'هر سطح: نام، حدود اختیار، سقف تأیید و کارهایی که بدون هماهنگ کردن انجام می‌دهد', body(), true);
    const B = m.querySelector('.fx-bd'), read = () => { B.querySelectorAll('[data-olvi]').forEach(r => { const i = +r.dataset.olvi, x = L[i]; if(!x) return;
        x.n = r.querySelector('[data-olvk="n"]').value.trim(); x.d = r.querySelector('[data-olvk="d"]').value.trim(); x.lim = +toEn(r.querySelector('[data-olvk="lim"]').value).replace(/[^\d]/g, '') || 0;
        r.querySelectorAll('[data-olvf]').forEach(c => { x[c.dataset.olvf] = c.checked ? 1 : 0; }); }); };
    const paint = () => { uiView(B, body()); };
    B.addEventListener('click', async e => {
      if(e.target.closest('[data-olvadd]')){ read(); L.push({n: '', d: '', lim: 0, ap: 0, br: 0, rp: 0}); paint(); const t = B.querySelectorAll('.olv-t'); if(t.length) t[t.length - 1].focus(); return; }
      const dl = e.target.closest('[data-olvdel]'); if(dl){ read(); L.splice(+dl.dataset.olvdel, 1); paint(); return; }
      if(e.target.closest('[data-olvdef]')){ L = OG_LV0.map(x => Object.assign({}, x)); paint(); return; }
      const sv = e.target.closest('[data-olvsave]'); if(!sv) return; read();
      if(L.some(x => !x.n)){ showDialog('warn', 'نام سطح', 'برای هر سطح یک نام بنویسید.'); return; }
      sv.disabled = true;
      try{ const def = JSON.stringify(L) === JSON.stringify(OG_LV0); await ogSaveRow(OG_NODE_KIND, 'cfg:levels', def ? null : {L}); if(def) og.nodes.delete('cfg:levels'); else og.nodes.set('cfg:levels', {L});
        /* سطحی که حذف شد: افرادش «خودکار» می‌شوند */
        const R = ogRelCfg(); let ch = false; Object.keys(R.lv).forEach(k => { if(+R.lv[k] > L.length){ delete R.lv[k]; ch = true; } }); if(ch) await ogRelCfgSave(R);
        m.remove(); ogRepaintChart(); try{ shrToast('سطوح سازمانی ذخیره شد'); }catch(er){} }
      catch(er){ sv.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(er)); } });
  };
  function ogSidesApply(){ const c = ogGCfg(); OG_SIDES.forEach((x, i) => { x[1] = (c.t && c.t[x[0]]) || OG_SIDES0[i][1]; }); }
  window.ogGroupsOpen = function(){
    const c = ogGCfg(), st = {t: Object.assign({}, c.t), hide: c.hide.slice()};
    const m = fxModal('ogGrpM', 'گروه‌های اصلی چارت', 'نام هر گروه را مطابق ساختار همین پروژه بنویسید (مثلاً «مدیریت طرح» در پروژهٔ طراحی) و گروهی را که این پروژه ندارد پنهان کنید. فقط همین پروژه عوض می‌شود.', '', true);
    const B = m.querySelector('.fx-bd');
    B.innerHTML = '<div class="ogg-l">' + OG_SIDES0.map(([k, t]) => '<label class="ogg-r" style="--sc:' + (OG_SC[k] || '#777') + '"><i></i><input type="text" data-oggt="' + k + '" value="' + esc(st.t[k] || t) + '" placeholder="' + esc(t) + '">'
      + (k === 'emp' ? '<small>همیشه</small>' : '<span><input type="checkbox" data-ogghid="' + k + '"' + (st.hide.indexOf(k) === -1 ? ' checked' : '') + '> نمایش</span>') + '</label>').join('') + '</div>'
      + '<div class="mod-f"><button type="button" class="mini" data-oggdef="1">پیش‌فرض</button><button type="button" class="mini go" data-oggsave="1">ذخیره</button></div>';
    B.onclick = async e => {
      if(e.target.closest('[data-oggdef]')){ og.nodes.delete('cfg:sides'); try{ await ogSaveRow(OG_NODE_KIND, 'cfg:sides', null); }catch(er){} ogSidesApply(); m.remove(); ogRepaintChart(); return; }
      const sv = e.target.closest('[data-oggsave]'); if(!sv) return; sv.disabled = true;
      const o = {t: {}, hide: []}; B.querySelectorAll('[data-oggt]').forEach(i => { const k = i.dataset.oggt, v = i.value.trim(), d = (OG_SIDES0.find(x => x[0] === k) || [])[1]; if(v && v !== d) o.t[k] = v; });
      B.querySelectorAll('[data-ogghid]').forEach(i => { if(!i.checked) o.hide.push(i.dataset.ogghid); });
      try{ await ogSaveRow(OG_NODE_KIND, 'cfg:sides', o); og.nodes.set('cfg:sides', o); }catch(er){ sv.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(er)); return; }
      ogSidesApply(); m.remove(); ogRepaintChart(); try{ shrToast('گروه‌های چارت ذخیره شد'); }catch(er){} };
  };
  const OG_R = ['rep.time', 'rep.week', 'rep.month'];
  const OG_DEF = [
    ['مدیریت پروژه', 'pm', 'مدیریت', '', ['due.set', 'deck.all', 'deck.manager', 'mgr.critical', 'alert.all', 'task.general', 'task.approve', 'leave.approve', 'co.approve', 'co.view', 'rep.show', 'rep.adm', 'rep.pc', 'rep.cf', 'rep.hr', 'rep.crew', 'rep.prc', 'rep.qc', 'rep.wh', 'rep.mc'].concat(OG_R)],
    ['کنترل پروژه', 'pm', 'کنترل پروژه', 'مدیریت پروژه', ['due.set', 'deck.all', 'mgr.critical', 'task.general', 'task.add', 'task.edit', 'rep.pc', 'rep.cf', 'rep.adm', 'rep.hr', 'qt.view', 'sp.view', 'sp.prog', 'rep.show'].concat(OG_R)],
    ['مسئول دفتر فنی', 'pm', 'دفتر فنی', 'مدیریت پروژه', ['reg.trn', 'tab.admin', 'write.adm', 'adm.editAny', 'adm.path', 'due.set', 'rep.adm', 'inbox.review', 'co.write', 'co.view', 'qt.edit', 'ctr.contact']],
    ['دفتر فنی پروژه', 'pm', 'دفتر فنی', 'مسئول دفتر فنی', ['tab.admin', 'write.adm', 'rep.adm', 'inbox.review', 'qt.view']],
    ['مسئول طراحی', 'pm', 'طراحی', 'مسئول دفتر فنی', ['tab.admin', 'write.adm', 'rep.adm']],
    ['امور قراردادی', 'pm', 'قراردادها', 'مدیریت پروژه', ['tab.admin', 'write.adm', 'rep.adm', 'ctr.contact', 'co.view', 'co.write']],
    ['امور مالی', 'pm', 'مالی', 'مدیریت پروژه', ['tab.admin', 'rep.adm', 'rep.cf', 'bud.manage']],
    ['سرپرست کارگاه', 'pm', 'اجرا', 'مدیریت پروژه', ['write.daily', 'write.crew', 'crew.manage', 'fine.approve', 'notif.fine', 'notif.missing', 'task.approve', 'task.add', 'deck.all', 'rep.hr', 'rep.crew', 'sp.prog', 'leave.approve', 'mc.manage'].concat(OG_R)],
    ['سرپرست اجرا', 'pm', 'اجرا', 'سرپرست کارگاه', ['write.daily', 'write.crew', 'task.add', 'task.edit', 'rep.hr', 'sp.prog', 'qc.request', 'wh.request'].concat(OG_R)],
    ['سرپرست طبقات', 'pm', 'اجرا', 'سرپرست اجرا', ['write.daily', 'write.crew', 'rep.hr', 'sp.prog', 'qc.request', 'rep.time']],
    ['سرپرست مشاعات', 'pm', 'اجرا', 'سرپرست اجرا', ['write.daily', 'write.crew', 'rep.hr', 'sp.prog', 'rep.time']],
    ['مهندس اجرا', 'pm', 'اجرا', 'سرپرست اجرا', ['write.daily', 'write.crew', 'qc.request', 'wh.request', 'rep.time']],
    ['مدیریت کارگران', 'pm', 'اجرا', 'سرپرست کارگاه', ['write.crew', 'crew.manage', 'crew.editAny', 'crew.instant', 'rep.crew']],
    ['مسئول تدارکات', 'pm', 'تدارکات', 'مدیریت پروژه', ['write.prc', 'rep.prc', 'proc.notify', 'wh.approve', 'rep.wh']],
    ['انباردار', 'pm', 'انبار', 'مسئول تدارکات', ['wh.manage', 'wh.approve', 'rep.wh']],
    ['مدیر HSE', 'pm', 'HSE', 'مدیریت پروژه', ['write.hse', 'hse.notify']],
    ['کارشناس HSE', 'pm', 'HSE', 'مدیر HSE', ['write.hse']],
    ['کنترل کیفیت', 'pm', 'کیفیت', 'مسئول دفتر فنی', ['qc.inspect', 'qc.manage', 'rep.qc', 'qc.request']],
    ['نمایندهٔ کارفرما', 'emp', 'کارفرما', '', ['rep.show', 'rep.adm', 'rep.pc', 'co.view'].concat(OG_R)],
    ['ناظر کارفرما', 'emp', 'کارفرما', 'نمایندهٔ کارفرما', ['qc.inspect', 'rep.qc'].concat(OG_R)],
    ['تدارکات کارفرما', 'emp', 'تدارکات', 'نمایندهٔ کارفرما', ['write.prc', 'rep.prc', 'proc.notify', 'rep.wh']],
    ['طراح کارفرما', 'emp', 'طراحی', 'نمایندهٔ کارفرما', ['tab.admin', 'rep.adm']],
    ['مالی کارفرما', 'emp', 'مالی', 'نمایندهٔ کارفرما', ['tab.admin', 'rep.adm', 'rep.cf', 'co.view']],
    ['دفتر فنی کارفرما', 'emp', 'دفتر فنی', 'نمایندهٔ کارفرما', ['tab.admin', 'rep.adm', 'qt.view']],
    ['کنترل پروژهٔ کارفرما', 'emp', 'کنترل پروژه', 'نمایندهٔ کارفرما', ['rep.pc', 'rep.cf', 'rep.show'].concat(OG_R)],
    ['مالک / سرمایه‌گذار', 'own', 'مالکیت', '', ['rep.show', 'rep.pc', 'rep.cf', 'sp.view', 'sp.sale']],
    ['مشاور / ناظر', 'cons', 'نظارت', '', ['qc.inspect', 'rep.qc', 'tab.admin'].concat(OG_R)],
    ['مالی مشاور', 'cons', 'مالی', 'مشاور / ناظر', ['tab.admin', 'rep.adm']],
    ['نمایندهٔ پیمانکار', 'ctr', 'پیمانکار', '', ['qc.request']]
  ].map(([n, side, dept, up, tpl]) => ({n, side, dept, up, tpl}));
  /* کاتالوگ کامل سمت‌های حرفه‌ای: [نام، طرف، واحد، بالادست، سمتی که الگوی اجازه‌هایش کپی می‌شود] — بی‌تکرار الگو */
  [['معاون مدیر پروژه', 'pm', 'مدیریت', 'مدیریت پروژه', 'کنترل پروژه'], ['مدیر اجرایی', 'pm', 'اجرا', 'مدیریت پروژه', 'سرپرست کارگاه'],
   ['مدیر مهندسی', 'pm', 'دفتر فنی', 'مدیریت پروژه', 'مسئول دفتر فنی'], ['کارشناس برنامه‌ریزی و کنترل پروژه', 'pm', 'کنترل پروژه', 'کنترل پروژه', 'کنترل پروژه'],
   ['کارشناس متره و برآورد', 'pm', 'دفتر فنی', 'مسئول دفتر فنی', 'دفتر فنی پروژه'], ['مسئول کنترل اسناد (DCC)', 'pm', 'دفتر فنی', 'مسئول دفتر فنی', 'دفتر فنی پروژه'],
   ['مسئول BIM', 'pm', 'طراحی', 'مسئول دفتر فنی', 'مسئول طراحی'], ['هماهنگ‌کنندهٔ طراحی', 'pm', 'طراحی', 'مسئول طراحی', 'مسئول طراحی'],
   ['مسئول تأسیسات مکانیکی', 'pm', 'اجرا', 'مدیر اجرایی', 'سرپرست اجرا'], ['مسئول تأسیسات الکتریکال', 'pm', 'اجرا', 'مدیر اجرایی', 'سرپرست اجرا'],
   ['سرپرست نازک‌کاری', 'pm', 'اجرا', 'سرپرست اجرا', 'سرپرست طبقات'], ['سرپرست سفت‌کاری و سازه', 'pm', 'اجرا', 'سرپرست اجرا', 'سرپرست طبقات'], ['سرپرست نما', 'pm', 'اجرا', 'سرپرست اجرا', 'سرپرست طبقات'],
   ['مسئول نقشه‌برداری', 'pm', 'اجرا', 'سرپرست کارگاه', 'مهندس اجرا'], ['نقشه‌بردار', 'pm', 'اجرا', 'مسئول نقشه‌برداری', 'مهندس اجرا'],
   ['مسئول ماشین‌آلات', 'pm', 'ماشین‌آلات', 'سرپرست کارگاه', 'مسئول تدارکات'], ['مسئول آزمایشگاه و مقاومت مصالح', 'pm', 'کیفیت', 'کنترل کیفیت', 'کنترل کیفیت'],
   ['مسئول ایمنی شیفت', 'pm', 'HSE', 'مدیر HSE', 'کارشناس HSE'], ['حسابدار', 'pm', 'مالی', 'امور مالی', 'امور مالی'],
   ['کارشناس قراردادها', 'pm', 'قراردادها', 'امور قراردادی', 'امور قراردادی'], ['مسئول خرید', 'pm', 'تدارکات', 'مسئول تدارکات', 'مسئول تدارکات'], ['کارپرداز', 'pm', 'تدارکات', 'مسئول تدارکات', 'انباردار'],
   ['امور اداری و منابع انسانی', 'pm', 'اداری', 'مدیریت پروژه', 'مدیریت کارگران'], ['مسئول دبیرخانه', 'pm', 'اداری', 'امور اداری و منابع انسانی', 'دفتر فنی پروژه'],
   ['سرپرست نگهبانی و حراست', 'pm', 'حراست', 'امور اداری و منابع انسانی', 'مدیریت کارگران'], ['نگهبان', 'pm', 'حراست', 'سرپرست نگهبانی و حراست', 'سرپرست مشاعات'],
   ['مسئول خدمات و پشتیبانی', 'pm', 'اداری', 'امور اداری و منابع انسانی', 'سرپرست مشاعات'], ['راننده', 'pm', 'پشتیبانی', 'مسئول خدمات و پشتیبانی', 'سرپرست مشاعات'],
   ['مسئول تحویل واحدها', 'pm', 'تحویل', 'مدیریت پروژه', 'کنترل کیفیت'],
   ['مدیر پروژهٔ کارفرما', 'emp', 'کارفرما', 'نمایندهٔ کارفرما', 'نمایندهٔ کارفرما'], ['ناظر مقیم کارفرما', 'emp', 'کارفرما', 'نمایندهٔ کارفرما', 'ناظر کارفرما'], ['قراردادهای کارفرما', 'emp', 'قراردادها', 'نمایندهٔ کارفرما', 'مالی کارفرما'],
   ['نمایندهٔ مالک', 'own', 'مالکیت', 'مالک / سرمایه‌گذار', 'مالک / سرمایه‌گذار'],
   ['ناظر مقیم', 'cons', 'نظارت', 'مشاور / ناظر', 'مشاور / ناظر'], ['ناظر سازه', 'cons', 'نظارت', 'مشاور / ناظر', 'مشاور / ناظر'], ['ناظر تأسیسات', 'cons', 'نظارت', 'مشاور / ناظر', 'مشاور / ناظر'], ['ناظر معماری', 'cons', 'نظارت', 'مشاور / ناظر', 'مشاور / ناظر'],
   ['سرپرست پیمانکار', 'ctr', 'پیمانکار', 'نمایندهٔ پیمانکار', 'نمایندهٔ پیمانکار']].forEach(([n, side, dept, up, ref]) => {
    if(OG_DEF.some(x => x.n === n)) return; const r = OG_DEF.find(x => x.n === ref) || {tpl: []}; OG_DEF.push({n, side, dept, up, tpl: (r.tpl || []).slice()}); });
  /* «مدیریت طرح» در تیم مدیریت: هم‌تراز مدیریت پروژه و با همان الگوی اجازه‌ها (تکرار نشده؛ از همان ردیف گرفته می‌شود) */
  { const pmRow = OG_DEF.find(x => x.n === 'مدیریت پروژه'); if(pmRow && !OG_DEF.some(x => x.n === 'مدیریت طرح')) OG_DEF.splice(1, 0, {n: 'مدیریت طرح', side: 'pm', dept: 'مدیریت', up: '', tpl: pmRow.tpl.slice()}); }
  const og = {pos: new Map(), per: new Map(), nodes: new Map(), sel: '', ed: ''};
  window.OG_DEF_NAMES = () => OG_DEF.map(x => x.n);
  /* ثبت یک‌بارهٔ الگوی پایهٔ همهٔ سمت‌های این پروژه: سمتی که الگو نداشت، الگوی پیشنهادی‌اش ذخیره می‌شود؛ بعد از آن هیچ الگویی از روی عنوان حدس زده نمی‌شود */
  window.ogTierFix = async () => { if(!window.__listsSrv) return -1; const names = new Set(OG_DEF.map(d => d.n).concat(Array.from(og.pos.keys()))), todo = [];
    names.forEach(n => { const P = ogPos(n); if(P && !+P.tier) todo.push(n); });
    /* رده لحظهٔ نوشتن روی تازه‌ترین نسخه می‌نشیند؛ مدیر ممکن است همین حالا درجهٔ همان سمت را عوض کرده باشد */
    for(let i = 0; i < todo.length; i += 6) await Promise.all(todo.slice(i, i + 6).map(n => { const P = ogPos(n); return P && !+P.tier ? ogPosPatch(n, {tier: tierGuess(n, P.side || 'pm')}) : null; }));
    return todo.length; };
  (function tierFixOnce(tries){ setTimeout(async () => { try{
      if(window.__realUser || !isAdminUser()) return; if(window.pmRule && String(window.pmRule('posTierSet', '')) === '2') return;
      if(!window.__listsSrv){ if(tries < 20) tierFixOnce(tries + 1); return; }
      const n = await window.ogTierFix(); if(n < 0) return; await coRuleSet({posTierSet: '2'}); /* بی‌صدا: مهاجرت داخلی است و برای کاربر معنایی ندارد */
    }catch(e){} }, tries ? 3000 : 8000); })(0);
  /* تیم‌های چارت برای برنامهٔ زمان‌بندی: همان الگوریتم plan.html — برچسب تیم و اعضای زیر سرپرست */
  function ogTeamIndex(N){ /* N: Map(id → گره چارت). خروجی: تیم‌ها {id, label, head, members[]} — نام تکراری با نام سرپرست (یا گروه بالا) جدا می‌شود */
    const T = []; N.forEach((y, id) => { if(y && y.team && (y.disc || y.n)) T.push({id, base: String(y.disc || y.n).trim(), head: String(y.r || '').trim(), up: y.up || ''}); });
    const cnt = new Map(); T.forEach(t => cnt.set(t.base, (cnt.get(t.base) || 0) + 1));
    const upName = id => { const p = N.get(id); return p ? String(p.r || p.disc || p.n || '').trim() : ''; };
    T.forEach(t => { t.label = cnt.get(t.base) > 1 ? t.base + ' — ' + (t.head || upName(t.up) || t.id) : t.base; });
    const seen = new Map(); T.forEach(t => { const k = t.label; seen.set(k, (seen.get(k) || 0) + 1); if(seen.get(k) > 1) t.label += ' (' + seen.get(k) + ')'; });
    const kids = new Map(); N.forEach((y, id) => { if(!y || !y.up) return; (kids.get(y.up) || kids.set(y.up, []).get(y.up)).push(id); });
    T.forEach(t => { const M = new Set(); if(t.head) M.add(t.head); const walk = (id, d) => { if(d > 12) return; (kids.get(id) || []).forEach(k => { const y = N.get(k); if(y && y.r) String(y.r).split(/[،,]/).forEach(x => { x = x.trim(); if(x) M.add(x); }); walk(k, d + 1); }); }; walk(t.id, 0); t.members = Array.from(M); });
    return T; }
  window.ogTeamsOf = name => { try{ const k = nameKey(name); return ogTeamIndex(og.nodes).filter(x => x.members.some(m => nameKey(m) === k)).map(x => x.label); }catch(e){ return []; } };
  window.ogDiscHeads = () => { const L = []; try{ og.nodes.forEach(y => { if(y && y.team && (y.disc || y.n)) L.push(y.disc || y.n); }); }catch(e){} return L; };
  document.addEventListener('input', e => { const q = e.target.closest && e.target.closest('[data-ogdcq]'); if(!q) return; const v = q.value.trim(), box = q.closest('.og-subt');
    box.querySelectorAll('[data-ogdq]').forEach(c => { c.hidden = !!v && c.dataset.ogdq.indexOf(v) === -1; });
    box.querySelectorAll('.og-dcg').forEach(g => { g.hidden = !!v && !g.querySelector('[data-ogdq]:not([hidden])'); }); });
  function ogLoad(lists){
    og.pos.clear(); og.per.clear(); ogDescC = null;
    const kv = v => { const x = String(v), i = x.indexOf('¦'); return i < 1 ? null : [x.slice(0, i), x.slice(i + 1)]; };
    if(lists && lists[OG_NODE_KIND]){ og.nodes.clear(); lists[OG_NODE_KIND].forEach(v => { const p = kv(v); if(!p) return; try{ og.nodes.set(p[0], JSON.parse(p[1]) || {}); }catch(e){} }); }
    ((lists && lists[OG_POS_KIND]) || []).forEach(v => { const p = kv(v); if(!p) return; try{ og.pos.set(p[0], JSON.parse(p[1]) || {}); }catch(e){} });
    ((lists && lists[OG_PER_KIND]) || []).forEach(v => { const p = kv(v); if(!p) return; try{ og.per.set(nameKey(p[0]), Object.assign({n: p[0]}, JSON.parse(p[1]) || {})); }catch(e){} });
    try{ ogSidesApply(); }catch(e){}
    /* فهرست سمت‌های فرم کاربران هم از همین کاتالوگ */
    try{ const names = ogPositions().filter(x => !x.off).map(x => x.n); const keep = ROLE_LIST.filter(r => r !== '—' && names.indexOf(r) === -1); ROLE_LIST.length = 0; names.concat(keep).forEach(r => ROLE_LIST.push(r)); ROLE_LIST.push('—'); }catch(e){}
  }
  window.ogLoad = ogLoad;
  /* کاتالوگ: پیش‌فرض‌ها + تغییرات و سمت‌های تازهٔ ادمین */
  function ogPositions(){
    const out = OG_DEF.map(d => Object.assign({}, d, og.pos.get(d.n) || {}, {def: true}));
    og.pos.forEach((v, n) => { if(!OG_DEF.some(d => d.n === n)) out.push(Object.assign({n, side: 'pm', dept: '', up: '', tpl: []}, v)); });
    /* پروژه‌های تازه با کاتالوگ کامل سمت‌ها شروع می‌شوند (کتابخانه + پایه)؛ هر سمت همچنان قابل ویرایش یا حذف است */
    try{ const pj = window.pjCur && window.pjCur(); if(pj && pj.posLib){ const del = new Set(pj.posDel || []);
      OG_LIB.forEach(([g, L]) => L.forEach(([n, side, dept, up, tpl]) => { if(del.has(n) || out.some(x => x.n === n)) return; out.push({n, side, dept, up, tpl, def: true, lib: true}); })); } }catch(e){}
    /* سمتی که به کسی در همین پروژه داده شده ولی در فهرست سمت‌ها نیست، همه‌جا (ماتریس، چارت، فرم‌ها) هم دیده شود */
    try{ ogUsedRoles().forEach(n => { if(out.some(x => x.n === n)) return; const dz = !!(window.pjIsDesign && window.pjIsDesign());
      const side = /کارفرما/.test(n) ? 'emp' : /پیمانکار/.test(n) ? 'ctr' : /مالک|سرمایه/.test(n) ? 'own' : (/مشاور|ناظر/.test(n) || (dz && /طراح/.test(n))) ? 'cons' : 'pm';
      out.push({n, side, dept: '', up: '', tpl: [], used: true}); }); }catch(e){}
    return out;
  }
  let ogUsedC = {t: 0, L: []};
  function ogUsedRoles(){ if(Date.now() - ogUsedC.t < 3000) return ogUsedC.L; const S = new Set(); try{ (window.listNames ? listNames() : []).forEach(n => { const r = String((window.__pjScoped && window.__pjScoped() ? (pjRoleOfSafe(n)) : (roleOf(n))) || '').trim(); if(r && r !== '—') S.add(r); }); }catch(e){} ogUsedC = {t: Date.now(), L: Array.from(S)}; return ogUsedC.L; }
  const pjRoleOfSafe = n => { try{ return roleOf(n); }catch(e){ return ''; } };
  /* دارندگان هر سمت در همین پروژه */
  window.ogHoldersOf = r => { try{ return listNames().filter(n => String(roleOf(n) || '').trim() === r); }catch(e){ return []; } };
  const ogPos = n => { const k = window.elecNorm ? window.elecNorm(n) : n; return ogPositions().find(x => x.n === n || (window.elecNorm ? window.elecNorm(x.n) : x.n) === k) || null; };
  window.ogPosNames = () => ogPositions().filter(x => !x.off).sort((a, b) => ogOrd(a) - ogOrd(b)).map(x => x.n);
  /* ====== وراثت از زیرمجموعه ======
     مثل سامانه‌های بزرگ مدیریت پروژه: سمت بالادست هر کاری را که زیردستانش مجازند، خودش هم می‌تواند (نظارت و جایگزینی).
     برای هر سمت با «inh: false» خاموش می‌شود. زیرمجموعه = همهٔ سمت‌هایی که با «زیر نظر سمت» به این سمت می‌رسند. */
  /* نمایهٔ سمت‌ها و پایین‌دست‌های هر بخش؛ با هر تغییر سمت‌ها «ogDescC = null» می‌شود و با تازه شدن سمت‌های استفاده‌شده از نو ساخته */
  let ogDescC = null;
  function ogDescCur(){ const u = ogUsedRoles(); if(!ogDescC || ogDescC.u !== u) ogDescC = {u, ix: posIndex(ogPositions()), m: new Map()}; return ogDescC; }
  const ogIx = () => ogDescCur().ix;
  function ogDescOf(n, m){
    const c = ogDescCur(), k = m || ''; if(!c.m.has(k)) c.m.set(k, downMap(c.ix, k));
    return c.m.get(k).get(n) || [];
  }
  const ogInhOn = x => !!x && x.inh !== false;
  /* اگر یکی از سمت‌های زیرمجموعهٔ سمتِ این نفر اجازهٔ k را دارد، نام آن سمت؛ وگرنه null */
  function permInhFrom(rl, k){
    const R = permRolesOf(k); if(!R.length) return null;
    const c = capSec(ACC_CAP, k), m = c ? c.m : '', ix = ogIx(), set = posIsSet(ix, rl, m);
    for(const x of ix.values()){ if(!x.n || (set || posIsSet(ix, x.n, m) ? rl !== x.n : rl.indexOf(x.n) === -1) || !ogInhOn(x)) continue;
      const d = ogDescOf(x.n, m).find(c => R.indexOf(c) !== -1); if(d) return d; }
    return null;
  }
  window.permInhFrom = permInhFrom;
  /* ترتیب سمت‌ها (تعیین‌شده در «دسترسی‌ها ← سمت‌ها»)؛ بی‌ترتیب‌ها به همان ترتیب فهرست */
  window.ogOrdOf = x => ogOrd(x);
  const ogOrd = x => { if(!x) return 9999; if(x.o != null && !isNaN(x.o)) return +x.o; const i = OG_DEF.findIndex(d => d.n === x.n); return 500 + (i < 0 ? 400 : i); };
  const ogPeople = () => { try{ return (peopleRows || []).filter(p => p.name && p.active !== false && !p.pending).map(p => p.name); }catch(e){ return []; } };
  const ogRoleOf = n => { try{ return String(roleOf(n) || '').trim(); }catch(e){ return ''; } };
  function ogPersonInfo(n){
    const per = og.per.get(nameKey(n)) || {}, rl = ogRoleOf(n), pos = ogPos(rl);
    /* عضو تیم بیرونی: گروه چارت از نوع همان تیم می‌آید (یک منبع برای دسترسی و چارت) */
    let side = ''; try{ const co = window.extPartyOf ? window.extPartyOf(n) : ''; if(co) side = window.coTypeOf(co); }catch(e){}
    side = side || per.side || (pos && pos.side) || '';
    if(!side){ try{ const L = levelOf(n); side = L === 6 ? 'emp' : L === 8 ? 'ctr' : L === 9 ? 'own' : 'pm'; }catch(e){ side = 'pm'; } }
    return {n, rl, pos, side, up: per.up || '', fl: per.fl || [], under: (pos && pos.us) || ''};
  }
  /* سرپرست هر شخص: تعیین‌شده، وگرنه کسی که سمت بالادستِ سمت او را دارد */
  function ogParentOf(n, P){
    const I = ogPersonInfo(n);
    if(/^[exg]:/.test(I.up || '')) return null;   /* زیر یک طرف بیرونی، گرهٔ آزاد یا قاب: جدا کشیده می‌شود */
    if(I.up && P.some(x => nameKey(x) === nameKey(I.up)) && nameKey(I.up) !== nameKey(n)) return I.up;
    let up = I.pos && I.pos.up, guard = 0;
    while(up && guard++ < 8){ const hit = P.find(x => nameKey(x) !== nameKey(n) && ogRoleOf(x) === up); if(hit) return hit; const pp = ogPos(up); up = pp && pp.up; }
    return '';
  }
  /* ====== رابطه‌های چارت برای همهٔ کارت‌ها ======
     ogBoss(نام) → بالادستِ همان شخص در چارت: {n, t: 'p' کاربر | 'e' طرف/فرد بیرونی | 'g' گروه | 'x' گرهٔ آزاد}
     ogTeam(نام) → کسانی که مستقیم زیر همین شخص یا طرف‌اند (کاربر و بیرونی) */
  const ogExtName = k => { try{ const c = ctrContacts.get(k); if(c && c.name) return c.name; for(const c2 of ctrContacts.values()){ const q = (c2.r || []).find(x => x && normName(x.n) === k); if(q) return q.n; } }catch(e){} return ''; };
  function ogKeyRef(up){
    const t = up[0], k = up.slice(2);
    if(t === 'p'){ const n = ogPeople().find(z => nameKey(z) === k); return n ? {n, t: 'p'} : null; }
    if(t === 'e'){ const n = ogExtName(k); return n ? {n, t: 'e'} : null; }
    if(t === 'g') return k === 'root' ? null : {n: OG_SIDE_T(k), t: 'g', k};
    if(t === 'x'){ const x = og.nodes.get(k); return x && x.n ? {n: x.n, t: 'x'} : null; }
    return null;
  }
  function ogBoss(name){
    try{
      const P = ogPeople();
      if(P.some(x => nameKey(x) === nameKey(name))){
        const up = (og.per.get(nameKey(name)) || {}).up || '';
        if(/^[pexg]:/.test(up)) return ogKeyRef(up);
        const pp = ogParentOf(name, P); return pp ? {n: pp, t: 'p'} : null;
      }
      const ov = (og.nodes.get('o:' + normName(name)) || {}).up || '';
      if(ov) return ogKeyRef(ov);
      /* فرد بیرونی در فهرست افراد یک طرف: زیر همان طرف */
      for(const c of ctrContacts.values()){ if((c.r || []).some(x => x && normName(x.n) === normName(name))) return {n: c.name, t: 'e'}; }
    }catch(e){}
    return null;
  }
  function ogTeam(name){
    const out = [];
    try{
      const P = ogPeople(), isU = P.some(x => nameKey(x) === nameKey(name));
      const keys = isU ? ['p:' + nameKey(name)] : ['e:' + normName(name)];
      P.forEach(n => { if(nameKey(n) === nameKey(name)) return; const up = (og.per.get(nameKey(n)) || {}).up || '';
        if(keys.indexOf(up) !== -1 || (isU && !/^[pexg]:/.test(up) && nameKey(ogParentOf(n, P) || '') === nameKey(name))) out.push({n, u: 1}); });
      og.nodes.forEach((o, id) => { if(id.indexOf('o:') === 0 && keys.indexOf(o.up) !== -1){ const n = ogExtName(id.slice(2)); if(n) out.push({n}); } });
      if(!isU){ const c = ctrContacts.get(normName(name)); (c && c.r || []).forEach(x => { if(x && x.n && !(og.nodes.get('o:' + normName(x.n)) || {}).up && !out.some(y => normName(y.n) === normName(x.n))) out.push({n: x.n, r: x.r}); }); }
    }catch(e){}
    return out;
  }
  window.ogBoss = ogBoss; window.ogTeam = ogTeam;
  /* ویرایش چارت و تأیید جایگاه‌ها: ادمین، مدیریت پروژه و کنترل پروژه — در میز کار؛ گزارش چارت فقط نمایش */
  function ogCanEdit(){ try{ return canAny('org.edit'); }catch(e){ return false; } }
  window.ogCanEdit = ogCanEdit;
  /* سرپرست تیم (مثل مدیر طراحی یا مدیر مشاور): فقط تیم زیر خودش را در چارت می‌چیند و نفرات ذی‌صلاحش را اضافه می‌کند */
  function ogTeamLead(){ try{ if(ogCanEdit()) return false; return can('org.team'); }catch(e){ return false; } }
  window.ogTeamLead = ogTeamLead;
  function ogUpKey(key){
    if(/^g:/.test(key)){ const k = key.slice(2), u = (og.nodes.get('gp:' + k) || {}).up || ''; return u || (k === 'emp' || k === 'root' ? '' : 'g:emp'); }
    if(/^x:/.test(key)) return (og.nodes.get(key.slice(2)) || {}).up || '';
    if(/^e:/.test(key)) return (og.nodes.get('o:' + key.slice(2)) || {}).up || '';
    if(/^p:/.test(key)){ const P = ogPeople(), n = P.find(z => 'p:' + nameKey(z) === key); if(!n) return ''; const u = (og.per.get(nameKey(n)) || {}).up || ''; if(/^[exg]:/.test(u)) return u; if(u) return 'p:' + nameKey(u); const pp = ogParentOf(n, P); return pp ? 'p:' + nameKey(pp) : ''; }
    return '';
  }
  /* کلید داخل تیم من است (خودم یا زیرمجموعه‌ام)؟ */
  function ogInMine(key, self){ const me = 'p:' + nameKey(activeUserName() || ''); let k = key, g = 0; if(!self && k === me) return false; while(k && g++ < 40){ if(k === me) return true; k = ogUpKey(k); } return false; }
  window.ogInMine = ogInMine;
  const ogSetupOn = () => !!(og.nodes.get('cfg:setup') || {}).on;
  window.ogSetupOn = ogSetupOn;
  /* شروع پروژه: چارت در حالت ویرایش باز می‌شود و «اعضا جایگاه انتخاب کنند» روشن می‌شود */
  window.ogSetupStart = async () => { try{ if(!ogSetupOn()){ await ogSaveRow(OG_NODE_KIND, 'cfg:setup', {on: 1}); og.nodes.set('cfg:setup', {on: 1}); } }catch(e){} og.edit = true; ogDeskOpen(); };
  function ogDeskOpen(){
    if(!ogCanEdit() && !ogTeamLead()) return;
    let bg = document.getElementById('ogDeskModal'); if(bg) bg.remove();
    bg = document.createElement('div'); bg.id = 'ogDeskModal'; bg.className = 'modal-bg og-desk';
    bg.innerHTML = '<div class="og-desk-card"><div class="og-desk-h"><b>چارت سازمانی</b><small>ساخت و ویرایش چارت، جایگاه افراد و تأیید درخواست‌ها</small><button type="button" class="ico-btn" data-ogdx="1" aria-label="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div><div id="ogDeskBody"></div></div>';
    document.body.appendChild(bg);
    og.ctx = 'desk'; og.view = 'chart';
    Promise.all([ogReqLoad(true), onbLoad(true)]).then(() => ogRepaintChart());
    ogRepaintChart(); try{ ogCenter(); }catch(e){}
    bg.addEventListener('click', e => { if(e.target === bg || e.target.closest('[data-ogdx]')){ bg.remove(); og.ctx = ''; og.edit = false; document.body.classList.remove('og-fs-on'); og.fs = false; try{ ogRepaintChart(); }catch(er){} } });
  }
  window.ogDeskOpen = ogDeskOpen;
  document.addEventListener('change', async e => { const c = e.target.closest && e.target.closest('[data-ogsetup]'); if(!c) return;
    try{ await ogSaveRow(OG_NODE_KIND, 'cfg:setup', c.checked ? {on: 1} : null); if(c.checked) og.nodes.set('cfg:setup', {on: 1}); else og.nodes.delete('cfg:setup');
      try{ shrToast(c.checked ? 'اعضای بی‌جایگاه از خانه جایگاهشان را انتخاب می‌کنند' : 'انتخاب جایگاه توسط اعضا خاموش شد'); }catch(er){} }
    catch(err){ c.checked = !c.checked; showDialog('err', 'ثبت نشد', friendlyErr(err)); } });
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-ogdesk]'); if(!b) return; e.preventDefault(); e.stopPropagation(); ogDeskOpen(); }, true);
  /* ====== جایگاه در چارت: هر کس خودش انتخاب می‌کند، ادمین تأیید ======
     شروع پروژه: ادمین قاب‌ها و سمت‌ها را می‌چیند؛ هر عضو طرف، سمت و سرپرستش را پیشنهاد می‌دهد
     (kind «جایگاه پیشنهادی»: «نام¦{side, rl, up, at}»)؛ با تأیید، سمت (دسترسی‌ها) و جایگاه چارت
     ثبت می‌شود و همه‌جای سایت (کارت‌ها، فهرست‌ها، تأییدها) از همان می‌خوانند. سمت را خود فرد
     نمی‌تواند بدهد، چون اجازه‌ها از سمت می‌آید. */
  const OG_REQ_KIND = 'جایگاه پیشنهادی';
  og.req = null;
  async function ogReqLoad(force){
    if(og.req && !force) return og.req;
    const m = new Map();
    try{ const r = await supaFetch('lists?select=value&kind=eq.' + encodeURIComponent(OG_REQ_KIND), {prefer: 'return=representation'}) || [];
      r.forEach(x => { const v = String(x.value || ''), i = v.indexOf('¦'); if(i < 1) return; try{ m.set(nameKey(v.slice(0, i)), Object.assign({n: v.slice(0, i)}, JSON.parse(v.slice(i + 1)) || {})); }catch(e){} }); }catch(e){}
    og.req = m; return m;
  }
  const ogMe = () => { try{ return activeUserName() || ''; }catch(e){ return ''; } };
  /* بی‌جایگاه: سمت ندارد، یا سمتش سرپرست می‌خواهد و در چارت کسی بالای او نیست */
  function ogUnplaced(n){ try{ const rl = ogRoleOf(n); if(!rl) return true; const pos = ogPos(rl); return !!(pos && pos.up) && !ogBoss(n); }catch(e){ return false; } }
  window.ogUnplaced = ogUnplaced;
  function ogPlaceHtml(n){
    const I = ogPersonInfo(n), q = (og.req && og.req.get(nameKey(n))) || {}, side = q.side || I.side || 'pm';
    const P = ogPeople().filter(x => nameKey(x) !== nameKey(n));
    const pos = ogPositions().filter(x => !x.off);
    const ext = []; try{ ctrContacts.forEach(c => { if(c && c.name && (c.t === 'emp' || c.t === 'cons' || c.t === 'own')) ext.push(c.name); }); }catch(e){}
    const upOpts = '<option value="">— انتخاب کنید —</option>'
      + '<optgroup label="افراد پروژه">' + P.map(x => '<option value="' + esc(x) + '"' + (q.up === x ? ' selected' : '') + '>' + esc(x) + (ogRoleOf(x) ? ' — ' + esc(ogRoleOf(x)) : '') + '</option>').join('') + '</optgroup>'
      + (ext.length ? '<optgroup label="کارفرما، مشاور و مالک">' + ext.map(x => '<option value="e:' + esc(normName(x)) + '"' + (q.up === 'e:' + normName(x) ? ' selected' : '') + '>' + esc(x) + '</option>').join('') + '</optgroup>' : '');
    return '<div class="ogp"><p class="ogp-i">جایگاه خود را در چارت پروژه انتخاب کنید. پس از تأیید مدیر سامانه، همین جایگاه در کارت شما، فهرست‌ها و تأییدها دیده می‌شود.</p>'
      + (function(){ const X = Array.from(og.nodes.entries()).filter(([id, x]) => id.indexOf('o:') !== 0 && id.indexOf('gp:') !== 0 && id.indexOf('cfg:') !== 0 && x && (x.r || x.n));
          return X.length ? '<label><u>جایگاه آماده در چارت <em>اگر جای شما از قبل در چارت کشیده شده</em></u><select data-ogpq="slot"><option value="">—</option>' + X.map(([id, x]) => '<option value="' + esc(id) + '"' + (q.slot === id ? ' selected' : '') + '>' + esc([x.r, x.n && x.n !== '—' ? x.n : ''].filter(Boolean).join(' — ')) + '</option>').join('') + '</select></label><p class="ogp-or">یا</p>' : ''; })()
      + '<label><u>طرف</u><select data-ogpq="side">' + OG_SIDES.map(([k, t]) => '<option value="' + k + '"' + (side === k ? ' selected' : '') + '>' + t + '</option>').join('') + '</select></label>'
      + '<label><u>سمت</u><select data-ogpq="rl"><option value="">— انتخاب کنید —</option>' + pos.map(x => '<option value="' + esc(x.n) + '" data-sd="' + esc(x.side || '') + '"' + ((q.rl || I.rl) === x.n ? ' selected' : '') + '>' + esc(x.n) + '</option>').join('') + '</select></label>'
      + '<label><u>زیر نظر</u><select data-ogpq="up">' + upOpts + '</select></label>'
      + (q.at ? '<p class="ogp-st">درخواست قبلی شما در ' + esc(q.at) + ' فرستاده شده و منتظر تأیید است.</p>' : '')
      + '<div class="ogp-a"><button type="button" class="dz-b pri" data-ogpsend="1">' + (q.at ? 'به‌روزرسانی درخواست' : 'ارسال برای تأیید') + '</button><button type="button" class="dz-b" data-ogpx="1">بعداً</button></div></div>';
  }
  async function ogPlaceOpen(){
    await ogReqLoad();
    const me = ogMe(); if(!me) return;
    let bg = document.getElementById('ogPlaceModal'); if(bg) bg.remove();
    bg = document.createElement('div'); bg.id = 'ogPlaceModal'; bg.className = 'modal-bg';
    bg.innerHTML = '<div class="modal-card ogp-card"><div class="mc-head"><b class="mc-title">جایگاه من در چارت پروژه</b><button type="button" class="ico-btn" data-ogpx="1" aria-label="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div>' + ogPlaceHtml(me) + '</div>';
    document.body.appendChild(bg);
    const sideSel = bg.querySelector('[data-ogpq="side"]'), rlSel = bg.querySelector('[data-ogpq="rl"]');
    const flt = () => { const sd = sideSel.value; Array.from(rlSel.options).forEach(o => { if(o.value) o.hidden = !!o.dataset.sd && o.dataset.sd !== sd; }); };
    sideSel.onchange = flt; flt();
    bg.addEventListener('click', async e => {
      if(e.target === bg || e.target.closest('[data-ogpx]')){ bg.remove(); return; }
      const sb = e.target.closest('[data-ogpsend]'); if(!sb) return;
      const slot = (bg.querySelector('[data-ogpq="slot"]') || {}).value || '';
      const o = {side: sideSel.value, rl: rlSel.value, up: bg.querySelector('[data-ogpq="up"]').value, at: todayShamsi()}; if(slot) o.slot = slot;
      if(!o.rl && !o.up && !o.slot){ sb.textContent = 'سمت یا سرپرست را انتخاب کنید'; return; }
      sb.disabled = true; sb.textContent = 'در حال ارسال…';
      try{ await ogSaveRow(OG_REQ_KIND, me, o); (og.req = og.req || new Map()).set(nameKey(me), Object.assign({n: me}, o)); bg.remove(); try{ shrToast('درخواست جایگاه فرستاده شد؛ پس از تأیید در چارت می‌نشینید'); }catch(er){} try{ homeRender(); }catch(er){} }
      catch(err){ sb.disabled = false; sb.textContent = 'ارسال برای تأیید'; showDialog('err', 'ثبت نشد', friendlyErr(err)); }
    });
  }
  window.ogPlaceOpen = ogPlaceOpen;
  /* فهرست درخواست‌ها برای ادمین (بالای چارت و کارت خانه) */
  function ogReqListHtml(){
    if(!og.req || !og.req.size) return '';
    if(!ogCanEdit()) return '';
    const label = up => { if(!up) return '—'; if(/^e:/.test(up)) return ogExtName(up.slice(2)) || up.slice(2); return up; };
    return '<div class="ogq"><div class="ogq-h"><b>درخواست‌های جایگاه</b><span>' + toFa(og.req.size) + '</span><small>هر عضو طرف، سمت و سرپرستش را پیشنهاد داده؛ با تأیید، سمت و جایگاه چارت ثبت می‌شود.</small></div>'
      + Array.from(og.req.values()).map(q => '<div class="ogq-r">' + avatarHtml(q.n, 'sm', true) + '<span><b>' + esc(q.n) + '</b><small>' + esc([OG_SIDE_T(q.side), q.slot && og.nodes.get(q.slot) ? 'جایگاه آمادهٔ «' + (og.nodes.get(q.slot).r || og.nodes.get(q.slot).n || '') + '»' : '', q.rl || (q.slot ? '' : 'بی‌سمت'), q.up ? 'زیر نظر ' + label(q.up) : ''].filter(Boolean).join(' · ')) + (q.at ? ' · ' + esc(q.at) : '') + '</small></span>'
        + '<button type="button" class="dz-b pri" data-ogqok="' + esc(q.n) + '">تأیید</button><button type="button" class="dz-b" data-ogqno="' + esc(q.n) + '">رد</button></div>').join('') + '</div>';
  }
  window.ogReqListHtml = ogReqListHtml;
  document.addEventListener('click', async e => {
    const ok = e.target.closest && e.target.closest('[data-ogqok]'), no = e.target.closest && e.target.closest('[data-ogqno]');
    if(!ok && !no) return; e.preventDefault(); e.stopPropagation();
    const n = (ok || no).dataset.ogqok || (ok || no).dataset.ogqno, q = og.req && og.req.get(nameKey(n)); if(!q) return;
    const b = ok || no; b.disabled = true;
    try{
      if(ok){
        /* سمت: در پروژهٔ غیر اصلی روی عضویت همان پروژه، در پروژهٔ اصلی روی حساب */
        if(q.rl && q.rl !== ogRoleOf(n)){ let done = false; try{ done = window.pjSetRole ? await window.pjSetRole(n, q.rl) : false; }catch(er){} if(!done && typeof savePerson === 'function') await savePerson(n, {role: q.rl}); }
        const cur = og.per.get(nameKey(n)) || {}, o = {side: q.side || cur.side || '', up: q.up || cur.up || '', fl: cur.fl || []};
        /* جایگاه آمادهٔ چارت: همان جا می‌نشیند و گرهٔ خالی حذف می‌شود؛ زیرمجموعه‌اش زیر این شخص می‌رود */
        const sx = q.slot && og.nodes.get(q.slot);
        if(sx){ let u = sx.up || ''; if(/^p:/.test(u)){ const pn = ogPeople().find(z => 'p:' + nameKey(z) === u); u = pn || ''; } if(u && u !== 'g:root') o.up = u;
          if(!q.rl && sx.r && ogPos(sx.r) && sx.r !== ogRoleOf(n)){ let done = false; try{ done = window.pjSetRole ? await window.pjSetRole(n, sx.r) : false; }catch(er){} if(!done && typeof savePerson === 'function') await savePerson(n, {role: sx.r}); }
          for(const [id, x] of Array.from(og.nodes.entries())){ if(x && x.up === 'x:' + q.slot){ const y = Object.assign({}, x, {up: 'p:' + nameKey(n)}); await ogSaveRow(OG_NODE_KIND, id, y); og.nodes.set(id, y); } }
          await ogSaveRow(OG_NODE_KIND, q.slot, null); og.nodes.delete(q.slot); }
        await ogSaveRow(OG_PER_KIND, n, o); og.per.set(nameKey(n), Object.assign({n}, o));
        try{ if(typeof loadPeople === 'function') await loadPeople(); }catch(er){}
      }
      await ogSaveRow(OG_REQ_KIND, n, null); og.req.delete(nameKey(n));
      try{ shrToast(ok ? 'جایگاه ' + n + ' ثبت شد' : 'درخواست ' + n + ' رد شد'); }catch(er){}
      try{ ogRepaintChart(); }catch(er){} try{ homeRender(); }catch(er){}
    }catch(err){ b.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(err)); }
  }, true);
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-ogplace]'); if(!b) return; e.preventDefault(); e.stopPropagation(); ogPlaceOpen(); }, true);
  /* کارت‌های خانه: «جایگاه من» برای بی‌جایگاه‌ها، «درخواست‌های جایگاه» برای ادمین */
  const OG_PL_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="5" rx="1.5"/><rect x="3" y="16" width="6" height="5" rx="1.5"/><rect x="15" y="16" width="6" height="5" rx="1.5"/><path d="M12 8v4M6 16v-2h12v2"/></svg>';
  window.ogHomeCards = card => { const out = []; try{
    if(!ogSetupOn() && !ogCanEdit() && !((localStorage.getItem('siteLogM.project.v1') || 'p1') !== 'p1')) return out;
    if(!og.req || !og.prop){ Promise.all([ogReqLoad(), onbLoad()]).then(() => { /* از صف خانه (نه کشیدن فوری وسط موج‌های بارگذاری) */ try{ if(window.homeSoon) window.homeSoon(); else homeRender(); }catch(e){} }); return out; }
    const me = ogMe(), q = og.req.get(nameKey(me));
    if(me && ogSetupOn() && ogUnplaced(me)) out.push(card('ind', OG_PL_IC, 'جایگاه شما در چارت', q ? 'درخواست شما منتظر تأیید است' : 'طرف، سمت و سرپرست خود را انتخاب کنید', q ? 'ویرایش' : 'انتخاب', 'data-ogplace="1"'));
    { const nP = og.prop ? og.prop.size : 0; let nS = 0; try{ nS = ogCanEdit() ? ogSlotMatches().length : 0; }catch(e){}
      if(ogCanEdit() && (og.req.size || nP || nS)) out.push(card('warn', OG_PL_IC, 'درخواست‌های چارت', [og.req.size ? toFa(og.req.size) + ' جایگاه' : '', nP ? toFa(nP) + ' نفر پیشنهادی' : '', nS ? toFa(nS) + ' جایگاه منتظر حساب' : ''].filter(Boolean).join('، ') + ' منتظر تأیید', 'دیدن', 'data-ogreqgo="1"')); }
    try{ if(onbNeeded()) out.push(card('ind', OG_PL_IC, 'تکمیل اطلاعات من', 'اطلاعات، جایگاه و تیم خود را در این پروژه ثبت کنید', 'تکمیل', 'data-onbgo="1"')); }catch(e){}
  }catch(e){} return out; };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-onbgo]'); if(!b) return; e.preventDefault(); e.stopPropagation(); try{ sessionStorage.removeItem('siteLogM.onbLater.' + (localStorage.getItem('siteLogM.project.v1') || 'p1')); }catch(er){} onbLoad(true).then(() => onbOpen()); }, true);
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-ogreqgo]'); if(!b) return; e.preventDefault(); e.stopPropagation();
    try{ window.invHubOpen('req'); }catch(er){} }, true);
  /* جایگاهی که پیش از ساخته شدن حساب در چارت کشیده شده (گرهٔ آزاد) ← به حساب واقعی وصل می‌شود:
     همان بالادست، سمت و طرف را می‌گیرد، زیرمجموعه‌های گره زیر او می‌روند، گره حذف می‌شود و نام گره نام دیگرِ همان حساب می‌شود (سوابق قبلی وصل) */
  async function ogSlotFill(n, slotId){ og.noDraft = true; try{ return await ogSlotFill0(n, slotId); }finally{ og.noDraft = false; } }
  async function ogSlotFill0(n, slotId){
    const sx = og.nodes.get(slotId); if(!sx || !n) return false;
    const cur = og.per.get(nameKey(n)) || {};
    let u = sx.up || ''; if(/^p:/.test(u)){ const pn = ogPeople().find(z => 'p:' + nameKey(z) === u); u = pn || ''; }
    if(/^x:/.test(u)){ const px = og.nodes.get(u.slice(2)); if(!px) u = ''; }
    const o = {side: sx.sd || cur.side || '', up: (u && u !== 'g:root') ? u : (cur.up || ''), fl: cur.fl || []};
    if(sx.r && sx.r !== ogRoleOf(n)){ let done = false; try{ done = window.pjSetRole ? await window.pjSetRole(n, sx.r) : false; }catch(e){} if(!done && typeof savePerson === 'function'){ try{ await savePerson(n, {role: sx.r}); }catch(e){} } }
    for(const [id, x] of Array.from(og.nodes.entries())){ if(x && x.up === 'x:' + slotId){ const y = Object.assign({}, x, {up: 'p:' + nameKey(n)}); await ogSaveRow(OG_NODE_KIND, id, y); og.nodes.set(id, y); } }
    for(const [k, pr] of Array.from(og.per.entries())){ if(pr && pr.up === 'x:' + slotId){ const y = Object.assign({}, pr, {up: n}); await ogSaveRow(OG_PER_KIND, pr.n, {side: y.side || '', up: n, fl: y.fl || []}); og.per.set(k, y); } }
    await ogSaveRow(OG_NODE_KIND, slotId, null); og.nodes.delete(slotId);
    await ogSaveRow(OG_PER_KIND, n, o); og.per.set(nameKey(n), Object.assign({n}, o));
    try{ if(sx.n && nameKey(sx.n) !== nameKey(n) && window.idAlias) await window.idAlias(sx.n, n); }catch(e){}
    try{ if(window.pjInviteCur) await window.pjInviteCur(n, sx.r || '', 0); }catch(e){}
    try{ og.req && og.req.delete(nameKey(n)); await ogSaveRow(OG_REQ_KIND, n, null); }catch(e){}
    return true;
  }
  window.ogSlotFill = ogSlotFill;
  /* گره‌های آزاد چارت که نامشان با یک حساب جور است (برای مدیر) */
  function ogSlotMatches(){
    /* فقط حساب‌های همین پروژه (اعضا)؛ حساب‌های پروژه‌های دیگر پیشنهاد نمی‌شوند */
    const out = []; let A = []; try{ A = listNames(); }catch(e){}
    og.nodes.forEach((x, id) => { if(!x || !x.n || /^(cfg|gp|o):/.test(id)) return; if(A.some(a => nameKey(a) === nameKey(x.n)) && og.per.has(nameKey(x.n))) return;
      const M = A.map(a => ({a, sc: (window.idScore ? window.idScore(x.n, a) : (nameKey(a) === nameKey(x.n) ? 100 : 0))})).filter(m => m.sc >= 62).sort((p, q) => q.sc - p.sc).slice(0, 3);
      if(M.length) out.push({id, x, M}); });
    return out;
  }
  window.ogSlotMatches = ogSlotMatches;
  /* ====== چارت: پیش‌نویس تا «ذخیره» ======
     در حالت ویرایش چارتِ میز کار، جابه‌جایی‌ها، افزودن، حذف و رابطه‌ها فقط روی صفحه اعمال می‌شوند و با «ذخیره» یک‌جا به سرور می‌روند؛ «انصراف» همه را برمی‌گرداند. */
  og.draft = new Map();
  async function ogSaveRow(kind, key, obj){
    if(og.edit && og.ctx === 'desk' && !og.noDraft && (kind === OG_NODE_KIND || kind === OG_PER_KIND)){ og.draft.set(kind + '¦' + key, {kind, key, obj}); ogDraftUi(); return; }
    return ogSaveRowNow(kind, key, obj);
  }
  function ogDraftUi(){ const b = document.querySelector('#ogDeskBody [data-ogdsave]'); if(b){ b.hidden = !og.draft.size; b.querySelector('u').textContent = toFa(og.draft.size); } const d = document.querySelector('#ogDeskBody [data-ogddisc]'); if(d) d.hidden = !og.draft.size; }
  async function ogDraftSave(){ const L = Array.from(og.draft.values()); for(const x of L){ await ogSaveRowNow(x.kind, x.key, x.obj); og.draft.delete(x.kind + '¦' + x.key); } }
  async function ogDraftDiscard(){
    og.draft.clear();
    try{ const K = [OG_NODE_KIND, OG_PER_KIND, OG_POS_KIND], L = {};
      for(const k of K){ const r = await supaFetch('lists?select=value&kind=eq.' + encodeURIComponent(k) + '&limit=5000', {prefer: 'return=representation'}) || []; L[k] = r.map(x => x.value); }
      ogLoad(L); }catch(e){ showDialog('err', 'بازخوانی نشد', friendlyErr(e)); }
  }
  async function ogDraftAsk(){ if(!og.draft.size) return true; const ok = await askConfirm('تغییرهای چارت ذخیره نشده', toFa(og.draft.size) + ' تغییر در چارت هنوز ذخیره نشده. ذخیره شود؟ (انصراف = برگرداندن همهٔ تغییرها)', 'ذخیره');
    if(ok){ try{ await ogDraftSave(); shrToast('چارت ذخیره شد'); }catch(e){ showDialog('err', 'ذخیره نشد', friendlyErr(e)); return false; } } else await ogDraftDiscard(); return true; }
  document.addEventListener('click', async e => {
    const t = e.target; if(!t.closest) return;
    const sv = t.closest('[data-ogdsave]'); if(sv){ e.preventDefault(); e.stopPropagation(); sv.disabled = true; try{ await ogDraftSave(); shrToast('چارت ذخیره شد'); }catch(er){ showDialog('err', 'ذخیره نشد', friendlyErr(er)); } sv.disabled = false; ogRepaintChart(); return; }
    const dc = t.closest('[data-ogddisc]'); if(dc){ e.preventDefault(); e.stopPropagation(); if(!(await askConfirm('برگرداندن تغییرها', toFa(og.draft.size) + ' تغییر ذخیره‌نشده برگردانده شود؟', 'برگرداندن'))) return; await ogDraftDiscard(); ogRepaintChart(); return; }
    const ex = t.closest('#ogDeskModal [data-ogdx]'); if(ex && og.draft.size && !ex.__ok){ e.preventDefault(); e.stopPropagation(); if(await ogDraftAsk()){ ex.__ok = 1; ex.click(); } return; }
    const ed = t.closest('#ogDeskBody [data-ogedit="1"]'); if(ed && og.edit && og.draft.size && !ed.__ok){ e.preventDefault(); e.stopPropagation(); if(await ogDraftAsk()){ ed.__ok = 1; ed.click(); } return; }
  }, true);
  window.addEventListener('beforeunload', e => { if(og.draft && og.draft.size){ e.preventDefault(); e.returnValue = ''; } });
  /* تغییر بخشی از یک سمت: همان لحظه در حافظه می‌نشیند تا ذخیرهٔ هم‌زمان بعدی از روی آن ساخته شود و چیزی گم نشود؛ بعد از ذخیره دوباره نشانده می‌شود، چون شاید وسطش فهرست‌ها از سرور تازه شده باشند. سرور نپذیرفت = برمی‌گردد */
  async function ogPosPatch(n, patch){ const was = og.pos.get(n), o = Object.assign({}, was, patch); og.pos.set(n, o);
    try{ await ogSaveRowNow(OG_POS_KIND, n, o); og.pos.set(n, Object.assign({}, og.pos.get(n), patch)); }catch(e){ if(og.pos.get(n) === o){ if(was) og.pos.set(n, was); else og.pos.delete(n); } throw e; } }
  async function ogSaveRowNow(kind, key, obj){ await recSave(kind, key, obj); try{ clearNetCache(); }catch(e){} }

  /* ====== اسناد: انتخاب گروهی و حذف (فقط ادمین سامانه) ====== */
  (function(){
    const st = {on: false, sel: new Map()};
    const bar = () => document.getElementById('admSelBar');
    const isA = () => { try{ return canAny('adm.bulk'); }catch(e){ return false; } };
    const RSEL = '#adminView .rv[data-scope="admin"][data-id][data-target], #adminView .afr[data-id][data-afrkind]';
    const tOf = r => r.dataset.target || r.dataset.afrkind;
    const rows = () => Array.from(document.querySelectorAll(RSEL)).filter(r => r.offsetParent);
    /* ۸۷۱: «انتخاب چند مورد» یک گزینهٔ ⋯ است (data-mxsel، مثل همهٔ بخش‌ها)؛ نوار انتخاب فقط در حالت انتخاب، شناور پایین صفحه */
    const onBtn = () => { let o = document.getElementById('admSelOn'); const F = document.querySelector('#adminView .adm-srch .ftb');
      if(!isA() || !F){ if(o) o.remove(); return null; }
      if(!o){ o = document.createElement('button'); o.type = 'button'; o.id = 'admSelOn'; o.dataset.admsel = 'on'; o.dataset.mxsel = '1'; o.dataset.mx = '1'; o.title = 'علامت زدن چند سند برای کار گروهی';
        o.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 12.5l2.5 2.5 5-5.5"/></svg>انتخاب چند مورد'; }
      if(o.parentNode !== F) F.appendChild(o); return o; };
    const paint = () => { const b = bar(); onBtn(); if(!b) return; if(!isA() || !st.on){ b.hidden = true; b.className = 'adm-selbar'; b.innerHTML = ''; document.body.classList.remove('adm-selon'); return; } b.hidden = false;
      const av = document.getElementById('adminView'); if(av && b.parentNode !== av) av.appendChild(b);
      document.body.classList.add('adm-selon'); const R = rows(), all = R.length && R.every(r => st.sel.has(tOf(r) + '|' + r.dataset.id));
      b.className = 'adm-selbar on'; b.innerHTML = '<b>' + toFa(st.sel.size) + ' انتخاب‌شده</b>'
        + '<button type="button" class="mini" data-admsel="' + (all ? 'none' : 'all') + '">' + (all ? 'برداشتن همه' : 'انتخاب همهٔ فهرست (' + toFa(R.length) + ')') + '</button>'
        + (st.sel.size ? '<button type="button" class="mini" data-admsel="none">هیچ</button>' : '') + '<span></span>'
        + '<button type="button" class="mini danger" data-admsel="del"' + (st.sel.size ? '' : ' disabled') + '>حذف</button><button type="button" class="mini" data-admsel="off">پایان</button>';
      R.forEach(r => r.classList.toggle('adm-sel', st.sel.has(tOf(r) + '|' + r.dataset.id))); };
    document.addEventListener('click', async e => {
      const b = e.target.closest && e.target.closest('[data-admsel]');
      if(b){ e.preventDefault(); e.stopPropagation(); const a = b.dataset.admsel;
        if(a === 'on'){ st.on = true; st.sel.clear(); }
        else if(a === 'off'){ st.on = false; st.sel.clear(); document.querySelectorAll('#adminView .adm-sel').forEach(r => r.classList.remove('adm-sel')); }
        else if(a === 'all') rows().forEach(r => st.sel.set(tOf(r) + '|' + r.dataset.id, {t: tOf(r), id: r.dataset.id}));
        else if(a === 'none') st.sel.clear();
        else if(a === 'del'){ const L = Array.from(st.sel.values()); if(!L.length) return;
          if(!(await askConfirm('حذف ' + toFa(L.length) + ' سند', toFa(L.length) + ' سند از دفتر فنی حذف شود؟ این کار برگشت ندارد؛ تاریخچه در گزارش تغییرات می‌ماند.', 'حذف ' + toFa(L.length) + ' سند'))) return;
          b.disabled = true; let ok = 0, bad = 0;
          for(const x of L){ const el = document.querySelector('#adminView .rv[data-target="' + x.t + '"][data-id="' + CSS.escape(x.id) + '"], #adminView .afr[data-afrkind="' + x.t + '"][data-id="' + CSS.escape(x.id) + '"]'); if(el) el.style.opacity = '.4';
            let r = false; try{ r = await sendAction({action: 'delete', target: x.t, id: x.id}); }catch(er){ r = false; } if(r){ ok++; try{ pendingAdmin.delete(x.id); }catch(er){} } else{ bad++; if(el) el.style.opacity = ''; } }
          st.sel.clear(); st.on = false; try{ clearNetCache(); }catch(er){} setTimeout(() => { try{ loadAdmin(); }catch(er){} }, 300);
          showDialog(bad ? 'warn' : 'ok', toFa(ok) + ' سند حذف شد', bad ? toFa(bad) + ' مورد حذف نشد: ' + (lastServerError || 'اتصال را بررسی کنید.') : ''); }
        paint(); return; }
      if(!st.on) return;
      const r = e.target.closest && e.target.closest(RSEL); if(!r) return;
      e.preventDefault(); e.stopPropagation(); const k = tOf(r) + '|' + r.dataset.id;
      if(st.sel.has(k)) st.sel.delete(k); else st.sel.set(k, {t: tOf(r), id: r.dataset.id}); paint();
    }, true);
    /* فهرست دوباره ساخته شد (فیلتر، بارگذاری) → انتخاب‌ها روی ردیف‌ها دوباره نشان داده شوند */
    const av = document.getElementById('adminView'); if(av && window.MutationObserver){ let t = 0; new MutationObserver(() => { clearTimeout(t); t = setTimeout(paint, 80); }).observe(av, {childList: true}); }
    setTimeout(paint, 3000);
  })();


