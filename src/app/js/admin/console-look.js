  /* ====== مدیریت سامانه: آیکن‌های رنگی و حلقه‌های سلامت ======
     هر ابزار یک رنگ و یک نشان ثابت دارد تا با چشم پیدا شود (مثل تنظیمات گوشی). رنگ‌ها: css/515-admin-console.css */
  const AC_IC = {
    inv: ['green', '<circle cx="10" cy="8" r="3.4"/><path d="M3.5 19.5c.8-3.6 3.3-5.5 6.5-5.5 1.6 0 3 .5 4.1 1.4"/><path d="M18 14.5v6M15 17.5h6"/>'],
    users: ['blue', '<circle cx="9" cy="8" r="3.3"/><path d="M3 19.5c.8-3.5 3.2-5.3 6-5.3s5.2 1.8 6 5.3"/><path d="M15.8 4.9a3.2 3.2 0 010 6.2M17.5 14.5c1.8.7 3 2.4 3.5 5"/>'],
    org: ['indigo', '<rect x="9" y="3.5" width="6" height="5" rx="1.5"/><rect x="3" y="15.5" width="6" height="5" rx="1.5"/><rect x="15" y="15.5" width="6" height="5" rx="1.5"/><path d="M12 8.5V12M6 15.5V12h12v3.5"/>'],
    chart: ['teal', '<circle cx="12" cy="5.5" r="2.5"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/><path d="M10.8 7.8L6.7 16.2M13.2 7.8l4.1 8.4M8 18.5h8"/>'],
    rpt: ['orange', '<circle cx="12" cy="12.5" r="8"/><path d="M12 8v4.5l3 1.8M9.5 2.5h5"/>'],
    bc: ['red', '<path d="M4 10v4h3l8 4.5v-13L7 10z"/><path d="M18.5 9.5a4 4 0 010 5M8 14.5l1 5h2.5"/>'],
    pj: ['orange', '<path d="M5 20.5V6.5l7-3 7 3v14M3.5 20.5h17"/><path d="M9 10h1.5M13.5 10H15M9 13.5h1.5M13.5 13.5H15M10.5 20.5v-3.5h3v3.5"/>'],
    up: ['blue', '<path d="M7 18.5a4.5 4.5 0 01-.5-9A5.8 5.8 0 0117.7 10a4.3 4.3 0 01-.7 8.5"/><path d="M12 20.5v-7.5M9 15.5l3-3 3 3"/>'],
    mods: ['green', '<rect x="3.5" y="4.5" width="17" height="6.5" rx="3.25"/><circle cx="16.8" cy="7.75" r="1.5"/><rect x="3.5" y="13.5" width="17" height="6.5" rx="3.25"/><circle cx="7.2" cy="16.75" r="1.5"/>'],
    rx: ['violet', '<path d="M4 11l8-7 8 7"/><path d="M6 9.5v10h12v-10"/><circle cx="12" cy="13" r="1.8"/><path d="M9.2 19c.3-1.8 1.4-2.7 2.8-2.7s2.5.9 2.8 2.7"/>'],
    hmadd: ['blue', '<rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="M12 8.5v7M8.5 12h7"/>'],
    pal: ['pink', '<path d="M12 3.5a8.5 8.5 0 100 17c1.2 0 1.9-.8 1.9-1.7 0-1.2-1-1.6-1-2.7 0-.9.7-1.6 1.7-1.6h2.1a3.8 3.8 0 003.8-3.8c0-4-3.8-7.2-8.5-7.2z"/><circle cx="7.8" cy="11" r=".9"/><circle cx="11" cy="7.6" r=".9"/><circle cx="15.4" cy="8.6" r=".9"/>'],
    ptyc: ['orange', '<circle cx="9" cy="9.5" r="5"/><circle cx="15" cy="9.5" r="5"/><circle cx="12" cy="14.5" r="5"/>'],
    rules: ['gray', '<path d="M4 7h9M17 7h3M4 17h3M11 17h9M4 12h3M11 12h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/><circle cx="9" cy="12" r="2"/>'],
    pct: ['teal', '<path d="M12 3.5a8.5 8.5 0 108.5 8.5H12z"/><path d="M15.5 3.8a8.5 8.5 0 014.7 4.7h-4.7z"/>'],
    dc: ['blue', '<path d="M9.5 4L7.5 20M16.5 4l-2 16M4.5 9h15.5M4 15h15.5"/>'],
    crit: ['red', '<circle cx="12" cy="13" r="7"/><path d="M12 9.5V13l2.3 1.5M4 6.5L6.8 4M20 6.5L17.2 4"/>'],
    chain: ['violet', '<circle cx="5.5" cy="12" r="2.5"/><circle cx="18.5" cy="12" r="2.5"/><path d="M8 12h8M13.5 9.5L16 12l-2.5 2.5"/>'],
    drv: ['teal', '<path d="M6 3.5h8l4.5 4.5v12.5H6z"/><path d="M14 3.5V8h4.5M9 14.5l2.2 2.2 4-4.2"/>'],
    sec: ['green', '<path d="M12 3l7.5 2.8v5.7c0 4.5-3.1 8-7.5 9.5-4.4-1.5-7.5-5-7.5-9.5V5.8z"/><path d="M8.8 12l2.3 2.3 4.2-4.5"/>'],
    log: ['gray', '<path d="M4 12a8 8 0 108-8 8.2 8.2 0 00-6.2 3L4 9"/><path d="M4 4.5V9h4.5M12 8v4.3l3 1.7"/>'],
    errs: ['red', '<path d="M12 4l8.8 15.5H3.2z"/><path d="M12 10v4.2M12 17v.1"/>'],
    maint: ['orange', '<rect x="5" y="10.5" width="14" height="9.5" rx="2.5"/><path d="M8 10.5V7.8a4 4 0 018 0v2.7M12 14v2.5"/>'],
    ver: ['indigo', '<path d="M5 12a7 7 0 0112-4.9L19 9M19 4.5V9h-4.5"/><path d="M19 12a7 7 0 01-12 4.9L5 15M5 19.5V15h4.5"/>'],
    data: ['teal', '<path d="M5 5c0 5 3 7 7 7M5 19c0-5 3-7 7-7M12 12h8M16.5 8.5L20 12l-3.5 3.5"/>'],
    db: ['gray', '<ellipse cx="12" cy="6" rx="7.5" ry="2.8"/><path d="M4.5 6v12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8V6M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"/>'],
    va: ['indigo', '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>'],
    pos: ['violet', '<rect x="3.5" y="7.5" width="17" height="12" rx="2.5"/><path d="M9 7.5V6a2 2 0 012-2h2a2 2 0 012 2v1.5M3.5 12.5h17"/>'],
    who: ['green', '<circle cx="10" cy="8" r="3.4"/><path d="M3.5 19.5c.8-3.6 3.3-5.5 6.5-5.5"/><circle cx="16" cy="16" r="2.5"/><path d="M17.8 17.8l2.7 2.7"/>'],
    rule: ['orange', '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>']
  };
  const AC_SIC = {
    ov: ['blue', '<rect x="4" y="4" width="7" height="9" rx="2"/><rect x="13" y="4" width="7" height="5" rx="2"/><rect x="4" y="15" width="7" height="5" rx="2"/><rect x="13" y="11" width="7" height="9" rx="2"/>'],
    ppl: ['green', AC_IC.users[1]],
    acc: ['violet', '<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 018 0v3"/><circle cx="12" cy="15.5" r="1.4"/>'],
    prj: ['orange', AC_IC.pj[1]],
    docs: ['teal', '<path d="M6.5 3.5h7.5l4.5 4.5v12.5h-12z"/><path d="M14 3.5V8h4.5M9.5 12.5h6M9.5 16h4"/>'],
    sec: ['gray', '<path d="M14.5 5.5a4.2 4.2 0 00-5 5.6L4 16.6 7.4 20l5.5-5.5a4.2 4.2 0 005.6-5l-2.7 2.7-2.6-.7-.7-2.6z"/>'],
    all: ['indigo', '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.5 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.5-3.5-8.5s1-5.9 3.5-8.5z"/>']
  };
  const AC_SVG = d => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  const acIc = (k, cls, set) => { const x = (set || AC_IC)[k] || AC_IC.rules; return '<span class="ac-ic tn-' + x[0] + (cls ? ' ' + cls : '') + '">' + AC_SVG(x[1]) + '</span>'; };

  /* حلقه‌ها: هر کدام از صفر تا یک. v = null یعنی هنوز خوانده نشده. پر شدن هر سه یعنی سایت سالم است */
  const acRings = H => '<svg class="ac-rg" viewBox="0 0 120 120" aria-hidden="true">' + H.map((h, i) => { const r = 52 - i * 14.5, c = 2 * Math.PI * r, v = Math.max(0, Math.min(1, h.v || 0));
    return '<g class="rg-' + h.k + (v ? '' : ' z') + '"><circle cx="60" cy="60" r="' + r + '"/><circle class="a" cx="60" cy="60" r="' + r + '" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + (c * (1 - v)).toFixed(1) + '"/></g>'; }).join('') + '</svg>';
