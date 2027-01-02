  /* نشان‌های سایت — تنها جای تعریف. شکل‌ها در html/icons.html؛ افزودن: node tools/icon.js add نام
     icon('نام')      نشان خطی؛ رنگش رنگ متن همان‌جاست
     iconTile('نام')  همان نشان در قاب رنگی (.ict در css/007-icons.css)
     secI(k)، secT(k)، secC(k)  نشان، قاب و رنگ هر بخش از روی کلیدش؛ رنگ هر بخش همیشه رنگ دستهٔ آن است (CATS) */
  /* نشان هر بخش (کلید میز کار، نوع سند، گزارش‌ها با «v:») */
  const SEC_I = {
    tasks: 'list-checks', crew: 'hard-hat', wrk: 'users', att: 'clock', hse: 'shield-warning', ptw: 'shield-check', iss: 'warning', qc: 'clipboard-check', itp: 'clipboard-list', con: 'cube', tmp: 'thermometer-simple',
    prc: 'package', wh: 'warehouse', mrc: 'truck', rcn: 'chart-rise', mc: 'excavator', mnt: 'wrench', rfi: 'question', trn: 'paper-plane-tilt', smt: 'file-check', mdr: 'files', cod: 'hash', cad: 'floor-plan', cut: 'cut-sheet',
    sch: 'chart-gantt', la: 'list-checks', fc: 'chart-bar', rsk: 'warning', dly: 'cloud-rain', mtg: 'user-group', pgp: 'chart-bar', pln: 'map-spot', gl: 'image', sp: 'building', hov: 'house-check', myu: 'building',
    cc: 'wallet', co: 'files-plus', qt: 'ruler', rc: 'money', kpi: 'gauge', vnd: 'star', wkr: 'newspaper', pf: 'squares-plus', ib: 'envelope-simple', apv: 'check-square', org: 'tree-structure', team: 'users', leave: 'paper-plane-tilt', ctr: 'folder-user', disc: 'shapes',
    statement: 'file-text', contract: 'file-contract', letter: 'envelope-simple', minute: 'meeting', design: 'blueprint', archive: 'archive', chore: 'list-check', alert: 'megaphone', rem: 'alarm', fine: 'scales',
    'v:intro': 'buildings', 'v:org': 'tree-structure', 'v:daily': 'calendar-dots', 'v:hr': 'user-group', 'v:crew': 'hard-hat', 'v:dly': 'cloud-rain', 'v:admin': 'folder', 'v:dcc': 'files', 'v:cf': 'money', 'v:cst': 'wallet', 'v:pf': 'squares-plus', 'v:pc': 'chart-line-up',
    'v:sch': 'chart-gantt', 'v:rsk': 'warning', 'v:eng': 'question', 'v:qc': 'clipboard-check', 'v:site': 'shield-check', 'v:prc': 'package', 'v:wh': 'warehouse', 'v:rcn': 'cube', 'v:mc': 'excavator', 'v:mnt': 'wrench', 'v:vnd': 'star', 'v:hse': 'shield-check', 'v:atn': 'clock'
  };
  /* دسته‌ها: [رنگ، نشان، بخش‌ها به ترتیب نمایش]؛ میز کار، اسناد (d…) و گزارش‌ها (r…). ترتیب و رنگ دسته‌ها فقط این‌جا عوض می‌شود */
  const CATS = {
    fol: ['violet', 'bell', 'alert rem fine'],
    fld: ['blue', 'hard-hat-lamp', 'dly apv tasks crew wrk tmp gl iss'],
    pln: ['indigo', 'calendar-dots', 'pgp sch la fc rsk mtg'],
    qhs: ['green', 'shield-check', 'qc itp con hse ptw'],
    eng: ['teal', 'drafting', 'disc trn mdr rfi smt cad cut'],
    res: ['amber', 'cube', 'prc mrc wh rcn mc mnt'],
    fin: ['gold', 'file-text', 'qt co cc ib vnd'],
    ana: ['slate', 'chart-bar', 'rc wkr kpi pf'],
    hr: ['violet', 'users', 'att team ctr org leave'],
    prj: ['slate', 'building', 'pln sp hov myu'],
    etc: ['slate', 'squares-four', ''],
    dfin: ['gold', 'file-contract', 'contract statement'],
    dlet: ['violet', 'envelope-simple', 'letter minute'],
    dtec: ['teal', 'blueprint', 'design trn cod'],
    darc: ['slate', 'archive', 'archive chore'],
    rtm: ['indigo', 'chart-gantt', 'v:pc v:sch v:rsk'],
    rst: ['blue', 'hard-hat', 'v:daily v:dly v:mc v:mnt'],
    rhr: ['violet', 'users', 'v:hr v:crew v:atn'],
    rfn: ['gold', 'money', 'v:admin v:cf v:cst'],
    rdc: ['teal', 'files', 'v:dcc v:vnd v:eng'],
    rqs: ['green', 'shield-check', 'v:qc v:hse v:site'],
    rsp: ['amber', 'package', 'v:prc v:wh v:rcn'],
    rpj: ['slate', 'buildings', 'v:intro v:org v:pf']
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
