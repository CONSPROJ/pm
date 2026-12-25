  /* نشان‌های سایت — تنها جای تعریف. شکل‌ها در html/icons.html؛ افزودن: node tools/icon.js add نام
     icon('نام')      نشان خطی؛ رنگش رنگ متن همان‌جاست
     iconTile('نام')  همان نشان در قاب رنگی (.ict در css/007-icons.css)
     secI(k)، secT(k)، secC(k)  نشان، قاب و رنگ هر بخش از روی کلیدش؛ رنگ هر بخش همیشه رنگ دستهٔ آن است (CATS) */
  /* نشان هر بخش (کلید میز کار، نوع سند، گزارش‌ها با «v:») */
  const SEC_I = {
    tasks: 'list-checks', crew: 'clipboard-pen', wrk: 'user-check', att: 'clock-user', hse: 'vest', ptw: 'file-check', iss: 'traffic-cone', qc: 'clipboard-search', itp: 'clipboard-check', con: 'core',
    prc: 'shopping-cart-simple', wh: 'warehouse', mrc: 'truck', rcn: 'chart-pie-slice', mc: 'excavator', mnt: 'wrench', rfi: 'question', trn: 'paper-plane-tilt', smt: 'package-check', mdr: 'stack', cad: 'ruler', cut: 'scissors',
    sch: 'chart-gantt', la: 'calendar-check', fc: 'flag-checkered', rsk: 'warning', dly: 'cloud-rain', mtg: 'presentation-chart', pgp: 'floors', pln: 'map-trifold', gl: 'images', sp: 'door-open', hov: 'key', myu: 'key',
    cc: 'wallet', co: 'swap', qt: 'calculator', rc: 'chart-bar', kpi: 'gauge', vnd: 'medal', wkr: 'newspaper', pf: 'buildings', ib: 'envelope-simple', apv: 'stamp', org: 'tree-structure', team: 'users', leave: 'airplane-tilt', ctr: 'folder-user', disc: 'shapes',
    statement: 'receipt', contract: 'file-signature', letter: 'envelope-simple', minute: 'clipboard-text', design: 'blueprint', archive: 'archive', chore: 'check-square', alert: 'megaphone', rem: 'alarm', fine: 'gavel',
    'v:intro': 'buildings', 'v:org': 'tree-structure', 'v:daily': 'clipboard-pen', 'v:hr': 'users-three', 'v:crew': 'users', 'v:dly': 'cloud-rain', 'v:admin': 'receipt', 'v:dcc': 'stack', 'v:cf': 'coins', 'v:cst': 'wallet', 'v:pf': 'buildings', 'v:pc': 'floors',
    'v:sch': 'chart-gantt', 'v:rsk': 'warning', 'v:eng': 'question', 'v:qc': 'clipboard-search', 'v:site': 'truck', 'v:prc': 'shopping-cart-simple', 'v:wh': 'warehouse', 'v:rcn': 'chart-pie-slice', 'v:mc': 'excavator', 'v:mnt': 'wrench', 'v:vnd': 'medal', 'v:hse': 'vest', 'v:atn': 'clock-user'
  };
  /* دسته‌ها: [رنگ، نشان، بخش‌ها به ترتیب نمایش]؛ میز کار، اسناد (d…) و گزارش‌ها (vg…). ترتیب و رنگ دسته‌ها فقط این‌جا عوض می‌شود */
  const CATS = {
    fol: ['violet', 'bell', 'alert rem fine'],
    fld: ['blue', 'hard-hat', 'dly apv tasks crew wrk gl iss'],
    pln: ['indigo', 'calendar-dots', 'pgp sch la fc rsk mtg'],
    qhs: ['green', 'shield-check', 'qc itp con hse ptw'],
    eng: ['teal', 'compass-tool', 'disc trn mdr rfi smt cad cut'],
    res: ['amber', 'wall', 'prc mrc wh rcn mc mnt'],
    fin: ['gold', 'coins', 'qt co cc ib vnd'],
    ana: ['slate', 'presentation-chart', 'rc wkr kpi pf'],
    hr: ['violet', 'users-three', 'att team ctr org leave'],
    prj: ['slate', 'buildings', 'pln sp hov myu'],
    etc: ['slate', 'squares-four', ''],
    dfin: ['gold', 'file-signature', 'contract statement'],
    dlet: ['violet', 'envelope-simple', 'letter minute'],
    dtec: ['teal', 'compass-tool', 'design trn'],
    darc: ['slate', 'archive', 'archive chore'],
    vg1: ['blue', 'hard-hat', 'v:intro v:org v:daily v:hr v:crew v:atn v:dly'],
    vg2: ['gold', 'coins', 'v:admin v:dcc v:cf v:cst v:pf'],
    vg3: ['green', 'shield-check', 'v:pc v:sch v:rsk v:eng v:qc v:hse v:site v:prc v:wh v:rcn v:mc v:mnt v:vnd']
  };
  const catKeys = c => CATS[c][2].split(' ').filter(Boolean), SEC_H = {};
  Object.keys(CATS).reverse().forEach(c => { SEC_I['g:' + c] = CATS[c][1]; SEC_H['g:' + c] = CATS[c][0]; catKeys(c).forEach(k => { SEC_H[k] = CATS[c][0]; }); });
  /* رنگ نشان‌های دیگر (نوع فایل، هشدار، آدم‌ها…)؛ نشانی که مال یک بخش است رنگ دستهٔ همان بخش را می‌گیرد */
  const IC_HUE = {}; Object.keys(SEC_I).reverse().forEach(k => { IC_HUE[SEC_I[k]] = SEC_H[k]; });
  Object.entries({
    blue: 'file-doc house info cloud-sun cloud globe image newspaper',
    teal: 'paper-plane-tilt question clock drop compass qr-code scan database toggle-right pulse elevator grid-nine kanban file-image',
    green: 'check-circle tree file-xls',
    gold: 'money coins star trophy lightning sun sparkle thumbs-up',
    amber: 'file-zip briefcase file-ppt',
    red: 'warning warning-octagon warning-circle prohibit fire file-pdf file-x trash calendar-x',
    rose: 'palette heart paint-brush camera',
    violet: 'users user user-plus chat-circle chats-circle identification-card share-network circles-three',
    indigo: 'map-pin file-video',
    slate: 'archive table chart-bar'
  }).forEach(([h, L]) => L.split(' ').forEach(n => { IC_HUE[n] = h; }));
  const icHue = n => IC_HUE[n] || 'slate', icS = h => 'var(--hs-' + h + ')', icC = n => icS(icHue(n));
  const icon = (n, cls, hue) => '<svg class="i2 h-' + (hue || icHue(n)) + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="#i-' + n + '"></use></svg>';
  const iconTile = (n, cls, hue) => '<i class="ict' + (cls ? ' ' + cls : '') + '">' + icon(n, '', hue) + '</i>';
  /* hcOf(کلید بخش، رنگ جایگزین): کلاس ردیفی که رنگش رنگ دستهٔ همان بخش است؛ نشان‌های داخلش هم همان رنگ را می‌گیرند و --c در متن و زمینه به کار می‌رود */
  const hcOf = (k, h) => 'hc h-' + (SEC_H[k] || h || 'slate');
  const secN = k => SEC_I[k] || 'squares-four', secI = (k, cls) => icon(secN(k), cls, SEC_H[k]), secT = (k, cls) => iconTile(secN(k), cls, SEC_H[k]), secC = k => SEC_H[k] ? icS(SEC_H[k]) : icC(secN(k));
