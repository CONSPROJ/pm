  /* ====== مدیریت سامانه: آیکن‌های رنگی و حلقه‌های سلامت ======
     هر ابزار یک رنگ و یک نشان ثابت دارد تا با چشم پیدا شود (مثل تنظیمات گوشی). رنگ‌ها: css/515-admin-console.css */
  const AC_IC = {
    inv: ['green', 'user-plus'],
    users: ['blue', 'users'],
    org: ['indigo', 'tree-structure'],
    chart: ['teal', 'share-network'],
    rpt: ['orange', 'timer'],
    bc: ['red', 'megaphone'],
    pj: ['orange', 'buildings'],
    up: ['blue', 'cloud-arrow-up'],
    mods: ['green', 'toggle-right'],
    rx: ['violet', 'house-line'],
    hmadd: ['blue', 'plus-circle'],
    pal: ['pink', 'palette'], font: ['indigo', 'text-aa'], wcal: ['red', 'calendar-x'], frame: ['blue', 'sidebar-simple'],
    ptyc: ['orange', 'circles-three'],
    rules: ['gray', 'sliders-horizontal'],
    pct: ['teal', 'chart-pie-slice'],
    dc: ['blue', 'hash'],
    crit: ['red', 'alarm'],
    chain: ['violet', 'path'],
    drv: ['teal', 'clipboard-check'],
    sec: ['green', 'shield-check'],
    log: ['gray', 'clock-counter-clockwise'],
    errs: ['red', 'warning'],
    maint: ['orange', 'lock-key'],
    ver: ['indigo', 'arrows-clockwise'],
    data: ['teal', 'arrows-merge'],
    db: ['gray', 'database'],
    va: ['indigo', 'eye'],
    pos: ['violet', 'briefcase'],
    who: ['green', 'user-focus'],
    rule: ['orange', 'clock']
  };
  const AC_SIC = {
    ov: ['blue', 'layout'],
    ppl: ['green', AC_IC.users[1]],
    acc: ['violet', 'lock-key'],
    prj: ['orange', AC_IC.pj[1]],
    docs: ['teal', 'file-text'],
    sec: ['gray', 'wrench'],
    all: ['indigo', 'globe']
  };
  const acIc = (k, cls, set) => { const x = (set || AC_IC)[k] || AC_IC.rules; return '<span class="ict m ac-ic tn-' + x[0] + (cls ? ' ' + cls : '') + '">' + icon(x[1]) + '</span>'; };

  /* حلقه‌ها: هر کدام از صفر تا یک. v = null یعنی هنوز خوانده نشده. پر شدن هر سه یعنی سایت سالم است */
  const acRings = H => '<svg class="ac-rg" viewBox="0 0 120 120" aria-hidden="true">' + H.map((h, i) => { const r = 52 - i * 14.5, c = 2 * Math.PI * r, v = Math.max(0, Math.min(1, h.v || 0));
    return '<g class="rg-' + h.k + (v ? '' : ' z') + '"><circle cx="60" cy="60" r="' + r + '"/><circle class="a" cx="60" cy="60" r="' + r + '" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + (c * (1 - v)).toFixed(1) + '"/></g>'; }).join('') + '</svg>';
