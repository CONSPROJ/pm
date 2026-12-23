  /* ====== میز کار ======
     زبانهٔ «کارها» حالا میز کار است: بالای آن نوار بخش‌هاست و هر کس فقط
     بخش‌هایی را می‌بیند که دسترسی‌اش را دارد (ادمین و مدیر همه را). هر
     بخش همان ماژول قبلی است — همان فرم‌ها و فهرست‌ها — که به‌جای زبانهٔ
     «ثبت» اینجا باز می‌شود؛ زبانهٔ «ثبت» برای ثبت سریع سر جایش است. */
  const WS_I = {
    tasks:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7l2.5 2.5L11 5M4 17l2.5 2.5L11 15M14 7h6M14 17h6"/></svg>',
    ctr:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9.5" cy="11" r="2.3"/><path d="M6 16.5c.7-1.7 2-2.6 3.5-2.6s2.8.9 3.5 2.6M15 10h3M15 13.5h3"/></svg>'
  };
  const WS_MODS = [
    {k:'tasks', t:'فعالیت‌ها', s:'کارهای ابلاغ‌شده، مسئول، موعد و پیشرفت', c:'#3d7fb0', ic:() => WS_I.tasks, ok:() => { try{ return can('tab.tasks'); }catch(e){ return true; } },
      hint:() => { const e = document.getElementById('tkwTasksSub'); const t = e ? e.textContent.trim() : ''; return /[0-9۰-۹]/.test(t) ? t : ''; }},
    {k:'crew', t:'گزارش روزانه', s:'نفرات، کار انجام‌شده، ماشین‌آلات و موانع هر پیمانکار', c:'#b07512', ic:() => HM_I.crew, ok:() => can('write.daily'),
      go:() => { switchTab('write'); try{ window.wpickSetMode('crew'); }catch(e){} try{ window.scrollTo({top:0}); }catch(e){} }},
    {k:'wrk', t:'حضور کارگران', s:'حضور و غیاب، اضافه‌کاری، جریمه و جابه‌جایی مصالح', c:'#3f7a52', area:'wrkArea', ic:() => HM_I.wrk, ok:() => can('write.crew')},
    {k:'hse', t:'HSE', s:'حادثه، شبه‌حادثه، شرایط ناایمن و جریمه', c:'#c4553f', area:'hseArea', ic:() => HM_I.hse, ok:() => can('write.hse')},
    {k:'prc', t:'خرید', s:'ثبت درخواست خرید و پیگیری تا تحویل', c:'#6d5bb5', area:'prcArea', ic:() => HM_I.prc, ok:() => can('write.prc')},
    {k:'wh', t:'انبار', s:'موجودی، رسید، حواله، امانت و درخواست کالا', c:'#b07f12', area:'whArea', ic:() => HM_I.wh, ok:() => !!(window.whVisible && window.whVisible())},
    {k:'qc', t:'کنترل کیفیت', s:'درخواست بازرسی، چک‌لیست و گزارش عدم انطباق', c:'#2a8f86', area:'qcArea', ic:() => HM_I.qc, ok:() => !!(window.qcVisible && window.qcVisible())},
    {k:'team', t:'تیم من', s:'گزارش امروز، کارهای باز و دیرکرد هر نفر زیرمجموعه', c:'#7a5bc4', ic:() => HM_I.people, ok:() => { try{ return can('team.progress'); }catch(e){ return false; } }, go:() => window.teamOpen()},
    {k:'mc', t:'ماشین‌آلات', s:'فهرست دستگاه‌ها، کارکرد روزانه و خرابی', c:'#5b6b7d', area:'mcArea', ic:() => HM_I.mc, ok:() => !!(window.mcVisible && window.mcVisible())},
    {k:'co', t:'دستور تغییر', s:'تغییر کار، ادعای پیمانکار و تمدید مدت', c:'#b5527e', area:'coArea', ic:() => HM_I.co, ok:() => !!(window.coVisible && window.coVisible())},
    {k:'iss', t:'ایرادها و موانع', s:'مانع، ایراد تحویل، NCR و ایمنی؛ هر چه باز مانده در یک فهرست', c:'#c4553f', ic:() => WS_GI('<path d="M12 3l9.5 17h-19z"/><path d="M12 10v4M12 17h.01"/>'), ok:() => window.issVisible(), go:() => issOpen('')},
    {k:'ptw', inside:'hse', t:'مجوز کار', s:'کار در ارتفاع، گرم، حفاری، فضای بسته و برق', c:'#c4553f', ic:() => REG_I.ptw, ok:() => regCan('reg.ptw') || regCan('reg.ptw.ok'), go:() => regOpen('ptw')},
    {k:'mrc', inside:'wh', t:'ورود مصالح', s:'بارنامه، تطبیق با خرید، بازرسی و ورود به انبار', c:'#b07f12', ic:() => REG_I.mrc, ok:() => regCan('reg.mrc') || regCan('reg.qc.ok'), go:() => regOpen('mrc')},
    {k:'rfi', t:'RFI', s:'سؤال فنی از مشاور یا طراح با مهلت پاسخ', c:'#3b6ea5', ic:() => REG_I.rfi, ok:() => regCan('reg.rfi') || regCan('reg.rfi.ok'), go:() => regOpen('rfi')},
    {k:'trn', t:'ارسال مدارک و نقشه‌ها', s:'ترانسمیتال با کدینگ پروژه؛ بررسی، نظر و تأیید در مکاتبات', c:'#3d6f9f', ic:() => REG_I.trn, ok:() => true, go:() => { try{ window.trOpen(); }catch(e){} }},
    {k:'smt', t:'تأیید مصالح و تجهیزات', s:'نمونهٔ مصالح، کاتالوگ و تجهیزات برای تأیید (نقشه‌ها از «ارسال مدارک و نقشه‌ها»)', c:'#5a6fb0', ic:() => REG_I.smt, ok:() => regCan('reg.smt') || regCan('reg.qc.ok'), go:() => regOpen('smt')},
    {k:'itp', inside:'qc', t:'ITP', s:'نقطه‌های توقف و نظارت هر فعالیت', c:'#2f7d6b', ic:() => REG_I.itp, ok:() => regCan('reg.itp') || regCan('reg.qc.ok'), go:() => regOpen('itp')},
    {k:'mdr', t:'MDR مدارک طراحی', s:'فهرست اصلی مدارک: برنامه و واقعی، کد پاسخ، تأخیر، پیشرفت و منحنی S', c:'#5a4cb0', ic:() => REG_I.rsk, ok:() => { try{ return docKindOk('design'); }catch(e){ return false; } }, go:() => mdrOpen()},
    {k:'rsk', t:'ریسک‌ها', s:'شناسایی، امتیاز احتمال × اثر و اقدام کاهشی', c:'#b5523b', ic:() => REG_I.rsk, ok:() => regCan('reg.rsk'), go:() => regOpen('rsk')},
    {k:'dly', t:'هوا و تأخیرات', s:'پیش‌بینی و تاریخچهٔ هوا، روزهای توقف و علت تأخیر', c:'#4f7fa3', ic:() => REG_I.dly, ok:() => regCan('reg.dly') || regCan('reg.dly.ok'), go:() => regOpen('dly')},
    {k:'cc', t:'بودجه', s:'بودجهٔ هر کد، تعهدات و هزینهٔ واقعی', c:'#8a6a1f', ic:() => REG_I.cc, ok:() => regCan('reg.cc'), go:() => regOpen('cc')},
    {k:'mnt', inside:'mc', t:'تعمیرات ماشین‌آلات', s:'سرویس دوره‌ای، تعمیر، بازرسی و سررسید', c:'#6b5b3e', ic:() => REG_I.mnt, ok:() => regCan('reg.mnt'), go:() => regOpen('mnt')},
    {k:'vnd', t:'ارزیابی پیمانکاران', s:'امتیاز کیفیت، زمان، ایمنی و همکاری', c:'#7a5bc4', ic:() => REG_I.vnd, ok:() => regCan('reg.vnd'), go:() => regOpen('vnd')},
    {k:'rcn', inside:'wh', t:'مصرف مصالح', s:'مصرف واقعی در برابر متره و درصد پرت', c:'#9a6b12', ic:() => REG_I.rcn, ok:() => regCan('reg.rcn'), go:() => rcnOpen()},
    {k:'pf', t:'همهٔ پروژه‌ها', s:'همهٔ پروژه‌ها در یک نگاه: پیشرفت، ریسک، تأخیر و بودجه', c:'#24577a', ic:() => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 17.5h7M17.5 14v7"/></svg>', ok:() => regCan('reg.pf') && (function(){ try{ return (window.pjAllList ? window.pjAllList().length : 2) > 1; }catch(e){ return true; } })(), go:() => pfOpen()},
    {k:'myu', t:'واحد من', s:'تحویل، ضمانت و درخواست تعمیر واحد خودم', c:'#2f7d6b', ic:() => HM_I.sp, ok:() => unMineOk(), go:() => unMineOpen()},
    {k:'hov', t:'تحویل واحد', s:'ایرادها، امضای تحویل و درخواست مالک', c:'#2f7d6b', ic:() => REG_I.hov, ok:() => regCan('reg.hov'), go:() => regOpen('hov')},
    {k:'leave', inside:'att', t:'مرخصی', s:'درخواست، پیگیری و تأیید مرخصی', c:'#7a5bc4', ic:() => LV_I.plane, ok:() => true,
      go:() => { try{ lvState.view = leaveApprover() && leaveWaiting().length ? 'wait' : 'mine'; }catch(e){} h3Open('kart', 'leave', 'مرخصی'); }},
    {k:'pln', t:'نقشهٔ تعاملی', s:'ایراد، ایمنی و عکس پیشرفت روی پلان هر طبقه، با مسئول، مهلت و تأیید', c:'#d1493f', ic:() => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/><circle cx="12" cy="10" r="2.2" fill="currentColor" stroke="none"/></svg>',
      ok:() => { try{ return !!(window.spVisible && window.spVisible()) || can('write.hse') || can('hse.notify') || can('sp.prog'); }catch(e){ return false; } }, go:() => { try{ window.fxPinsOpen(''); }catch(e){} }},
    {k:'sp', t:'فضاها و واحدها', s:'طبقات، محل‌ها، کارت واحد و فروش', c:'#2f7d6b', area:'spArea', ic:() => HM_I.sp, ok:() => !!(window.spVisible && window.spVisible()), inside:'ctr'},
    {k:'ib', t:'نامه‌ها و مکاتبات', s:'نامه، صورت وضعیت، قرارداد و مدارک دریافتی و ارسالی', c:'#2b6cb0', area:'ibArea', go:() => { try{ window.umOpenIb('in', ''); }catch(e){} }, ic:() => HM_I.ib, ok:() => !!(window.ibVisible && window.ibVisible())},
    {k:'cad', t:'نقشه‌خوان', s:'باز کردن نقشه، اندازه‌گیری و مساحت محل‌ها', c:'#24577a', ic:() => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3h18v18H3z"/><path d="M3 9h7v12M10 13h11M15 3v10"/></svg>',
      ok:() => { try{ return canAny('tab.admin', 'qt.view', 'sp.view'); }catch(e){ return true; } },
      go:() => { try{ window.open('cad.html?theme=' + (document.documentElement.dataset.theme || ''), '_blank', 'noopener'); }catch(e){} }},
    {k:'att', t:'ورود و خروج', s:'حضور و غیاب پرسنل: ثبت روزانه، شیفت و مرخصی', c:'#2f8a5f', area:'attArea', ic:() => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>', ok:() => { try{ return window.attCanAny ? window.attCanAny() : (canAny('att.rec')); }catch(e){ return false; } }},
    {k:'pgp', t:'پیشرفت فیزیکی', s:'درصد پیشرفت هر تخصص در هر طبقه، محدوده و پیشرفت هر پیمانکار', c:'#2f7fa8', area:'pgArea', ic:() => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>', ok:() => { try{ return canAny('sp.prog', 'sp.view'); }catch(e){ return false; } }},
    {k:'sch', t:'برنامهٔ زمان‌بندی', s:'گانت، مسیر بحرانی، منابع و خط مبنا · هم‌گام با فهرست فعالیت‌ها', c:'#3b6ea5', ic:() => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h7M8 10h9M6 15h6M13 20h7"/><path d="M3 3v18"/></svg>',
      ok:() => true,
      go:() => { let ed = false; try{ ed = canAny('tab.admin'); }catch(e){} try{ window.open('plan.html?r=' + Date.now().toString(36) + '&theme=' + (document.documentElement.dataset.theme || '') + (ed ? '&ed=1' : ''), '_blank', 'noopener'); }catch(e){} }},
    {k:'cut', t:'برش ورق', s:'چیدمان قطعه‌ها روی ورق و کمترین پرت', c:'#8a5a2f', ic:() => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M3 11h11M14 4v16M14 14h7"/></svg>',
      ok:() => true,
      go:() => { try{ window.open('cut.html?theme=' + (document.documentElement.dataset.theme || ''), '_blank', 'noopener'); }catch(e){} }},
    {k:'gl', t:'عکس‌های کارگاه', s:'عکس‌ها با تاریخ، طبقه، محل و شرح', c:'#b5527e', ic:() => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 8"/></svg>',
      ok:() => { try{ return can('tab.admin') || glCanAdd(); }catch(e){ return false; } },
      go:() => { try{ switchTab('admin'); }catch(e){} setTimeout(() => { try{ window.admSetCat('archive'); window.arcSetTab && window.arcSetTab('gallery'); const el = document.getElementById('secAdmarchive'); if(el) el.scrollIntoView({block: 'start'}); }catch(e){} }, 120); }},
    {k:'org', t:'چارت سازمانی', s:'ساختار تیم پروژه و جایگاه افراد', c:'#2f6f9f', ic:() => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="5" rx="1.5"/><rect x="3" y="16" width="6" height="5" rx="1.5"/><rect x="15" y="16" width="6" height="5" rx="1.5"/><path d="M12 8v4M6 16v-2h12v2"/></svg>',
      ok:() => !!(window.ogCanEdit && (window.ogCanEdit() || window.ogTeamLead())), go:() => { try{ window.ogDeskOpen(); }catch(e){} }},
    {k:'qt', t:'متره و برآورد', s:'مقادیر کار، کارکرد صورت وضعیت و مصالح', c:'#8a5a2f', area:'qtArea', ic:() => HM_I.qt, ok:() => !!(window.qtVisible && window.qtVisible())},
    {k:'apv', t:'کارتابل تأیید', s:'هر چه منتظر بررسی یا تأیید شماست', c:'#c0392b', ic:() => WS_GI('<path d="M9 11l3 3 8-8"/><path d="M20 12v6a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h9"/>'), ok:() => true, go:() => wsFire('apvopen')},
    /* ابزارهای گزارش و تحلیل */
    {k:'rc', t:'گزارش جامع و مالی', s:'گزارش جامع، بدهکاری‌ها و جریان نقدی به PDF یا اکسل', c:'#c0392b', ic:() => HM_I.money, ok:() => !!(window.rcCanAny && rcCanAny()), go:() => wsFire('rcopen')},
    {k:'la', inside:'tasks', t:'برنامهٔ سه‌هفته‌ای', s:'کارهای ۲۱ روز آینده و آمادگی هرکدام', c:'#1f7a6a', ic:() => HM_I.task, ok:() => { try{ return can('tab.tasks'); }catch(e){ return true; } }, go:() => wsFire('laopen')},
    {k:'kpi', inside:'vnd', t:'عملکرد پیمانکاران', s:'امتیاز ۳۰ روز اخیر از حضور، موعد، کیفیت، ایمنی و موانع', c:'#b0631c', ic:() => REG_I.kpi, ok:() => { try{ return can('tab.view'); }catch(e){ return true; } }, go:() => regOpen('kpi')},
    {k:'fc', inside:'sch', t:'پیش‌بینی پایان کار', s:'روند پیشرفت و تاریخ و هزینهٔ تکمیل', c:'#2f6f9f', ic:() => HM_I.chart, ok:() => true, go:() => wsFire('fxgo', 'fc')},
    {k:'wkr', inside:'rc', t:'گزارش هفتگی کارفرما', s:'گزارش PDF آماده از هفتهٔ گذشته', c:'#1f7a4a', ic:() => HM_I.st, ok:() => { try{ return can('tab.view'); }catch(e){ return true; } }, go:() => wsFire('wkrep')},
    {k:'mtg', t:'جلسات', s:'دستور جلسه، حاضران و مصوبات', c:'#6d5bb5', ic:() => REG_I.mtg, ok:() => { try{ return can('tab.admin') || can('tab.tasks'); }catch(e){ return true; } }, go:() => regOpen('mtg')},
    {k:'con', inside:'qc', t:'بتن و آزمایش', s:'بتن‌ریزی‌ها، نمونه‌گیری و نتیجهٔ آزمایش', c:'#5a6577', ic:() => REG_I.con, ok:() => true, go:() => regOpen('con')},
    {k:'ctr', t:'مرکز پرونده‌ها', s:'پروندهٔ پیمانکاران، مشاوران، کارفرما و مالکان؛ تطبیق نام‌ها و ورود و خروج اکسل', c:'#4f63b8', ic:() => WS_I.ctr, ok:() => { try{ return canAny('ctr.contact', 'rep.hr'); }catch(e){ return false; } }},
    {k:'disc', t:'رشته‌ها و نشان‌ها', s:'آیکون و رنگ هر رشته و رشتهٔ هر پیمانکار', c:'#6d5bb5', ic:() => WS_GI('<rect x="3" y="3" width="7" height="7" rx="2"/><circle cx="17.5" cy="6.5" r="3.5"/><path d="M6.5 14l3.5 6h-7z"/><rect x="14" y="14" width="7" height="7" rx="3.5"/>'), ok:() => false /* در «مرکز پرونده‌ها ← رشته‌ها و تخصص‌ها» */, go:() => window.discOpen()}
  ];
  /* cur: '' یعنی فهرست بخش‌ها؛ وگرنه کلید بخشِ باز */
  const ws = {cur:'', home:new Map(), tap:false};
  /* ابزاری که با یک data-* در جای دیگر باز می‌شود: یک دکمهٔ موقت می‌سازد و می‌زند */
  function wsFire(k, v){ const b = document.createElement('button'); b.type = 'button'; b.hidden = true; b.dataset[k] = v == null ? '1' : v; document.body.appendChild(b); try{ b.click(); }finally{ setTimeout(() => b.remove(), 0); } }
  window.wsFire = wsFire;
  /* جست‌وجوی سراسری: فقط بخش‌های روشن پروژه که این نفر اجازه‌اش را دارد (مثل میز کار) */
  window.__wsMods = () => WS_MODS.filter(x => { try{ return wsOk(x); }catch(e){ return false; } });
  const WS_GI = p => svgIc(p, 2);
  /* دسته‌بندی میز کار بر اساس نوع کار (مثل نرم‌افزارهای مدیریت پروژهٔ ساخت):
     اجرا ← کیفیت و ایمنی ← تدارکات و انبار ← قرارداد و هزینه ← پایش پروژه ← نیروی انسانی ← فضا و نقشه */
  const WS_GRP = [
    {k:'fld', t:'کارگاه', d:'فعالیت‌ها، گزارش روزانه، حضور نیرو، تأخیرات و تصاویر', c:'#3d7fb0', ic: WS_GI('<path d="M4 17h16M6 17v-3a6 6 0 0112 0v3"/><path d="M12 8V5M9.5 8.5l-1-2.5M14.5 8.5l1-2.5"/><path d="M3 20h18"/>')},
    {k:'pln', t:'برنامه‌ریزی', d:'زمان‌بندی، برنامهٔ سه‌هفته‌ای، پیش‌بینی، ریسک و جلسات', c:'#2f6f9f', ic: WS_GI('<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2.5v3M16 2.5v3M7 13h5M7 17h9"/>')},
    {k:'qhs', t:'کیفیت و ایمنی', d:'کنترل کیفیت، ITP، آزمایش بتن، HSE و مجوز کار', c:'#2a8f86', ic: WS_GI('<path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>')},
    {k:'eng', t:'فنی و مهندسی', d:'استعلام فنی، ارسال مدارک، نقشه‌خوان و بهینه‌سازی برش', c:'#4f6fa8', ic: WS_GI('<path d="M3 21l7-7M14 4l6 6-9 9H5v-6z"/><path d="M12 6l6 6"/>')},
    {k:'res', t:'تدارکات و انبار', d:'خرید، ورود مصالح، انبار، مصرف و ماشین‌آلات', c:'#b07f12', ic: WS_GI('<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>')},
    {k:'fin', t:'مالی و قرارداد', d:'متره، دستور تغییر، بودجه، مکاتبات و ارزیابی پیمانکاران', c:'#6d5bb5', ic: WS_GI('<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h4"/>')},
    {k:'ana', t:'گزارش‌ها', d:'گزارش‌ها، گزارش هفتگی، عملکرد پیمانکاران و داشبورد', c:'#c0392b', ic: WS_GI('<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>')},
    {k:'hr', t:'منابع انسانی', d:'اشخاص، چارت سازمانی و مرخصی', c:'#7a5bc4', ic: WS_GI('<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.8-3 3-4.6 5.5-4.6S13.7 16 14.5 19"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.6c2.3.2 4 1.6 4.7 4.4"/>')},
    {k:'prj', t:'فضاها و تحویل', d:'فضاها و واحدها و تحویل به مالک', c:'#2f7d6b', ic: WS_GI('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-4h4v4"/>')},
    {k:'etc', t:'سایر بخش‌ها', d:'', c:'#7c828c', ic: WS_GI('<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>')}];
  /* ====== چیدمان میز کار: ترتیب و نمایش دسته‌ها و بخش‌ها برای هر نفر در هر پروژه؛ الگوها هم‌نام الگوهای خانه ====== */
  const WSL_P = {mgr: {o: ['pln', 'fld', 'fin', 'ana', 'eng', 'qhs', 'res', 'hr', 'prj', 'etc'], h: []},
    des: {o: ['eng', 'pln', 'fin', 'ana', 'hr', 'prj', 'etc', 'fld', 'qhs', 'res'], h: ['fld', 'qhs', 'res']},
    site: {o: ['fld', 'qhs', 'res', 'pln', 'eng', 'fin', 'hr', 'prj', 'ana', 'etc'], h: ['ana']},
    ext: {o: ['eng', 'fin', 'pln', 'fld', 'qhs', 'res', 'hr', 'prj', 'ana', 'etc'], h: ['hr', 'ana', 'res']},
    min: {o: ['fld', 'eng', 'pln', 'fin', 'hr', 'qhs', 'res', 'prj', 'ana', 'etc'], h: ['qhs', 'res', 'ana', 'prj', 'etc']}};
  const wslKey = () => { let pj = 'p1'; try{ pj = localStorage.getItem('siteLogM.project.v1') || 'p1'; }catch(e){} return 'siteLogM.wsLay.' + pj + '.' + nameKey(activeUserName() || ''); };
  const wslGet = () => { try{ const v = JSON.parse(localStorage.getItem(wslKey()) || 'null'); if(v && Array.isArray(v.o)) return v; }catch(e){} return null; };
  const wslSet = v => { try{ localStorage.setItem(wslKey(), JSON.stringify(v)); }catch(e){} try{ window.wsRefresh && window.wsRefresh(); }catch(e){} try{ window.sbBuild && window.sbBuild(); }catch(e){} };
  /* چیدمانی که هنوز همان الگوست (خود شخص دستش نزده) دنبال الگوی خانه و مرحلهٔ پروژه می‌رود */
  const wslPure = v => { const P = WSL_P[v.p]; return !!P && !(v.ih || []).length && v.o.join() === P.o.join() && (v.h || []).slice().sort().join() === P.h.slice().sort().join(); };
  window.wsLayPreset = k => { const v = wslGet(), P = WSL_P[k] || WSL_P.mgr; if(v && (v.p === k || !wslPure(v))) return; wslSet({p: k, o: P.o.slice(), h: P.h.slice(), ih: []}); };
  /* دسته‌ها به ترتیب و بدون پنهان‌ها؛ بخش پنهان */
  const wsGrpList = () => { const v = wslGet(); if(!v) return WS_GRP; const H = new Set(v.h || []), ld = wslPure(v) && (phOf(phNow()) || {}).lead, o = (ld ? [ld] : []).concat(v.o.filter(k => k !== ld), WS_GRP.map(g => g.k).filter(k => v.o.indexOf(k) === -1 && k !== ld)); return o.map(k => WS_GRP.find(g => g.k === k)).filter(g => g && !H.has(g.k)); };
  const wsItemOff = k => { const v = wslGet(); return !!(v && (v.ih || []).indexOf(k) !== -1); };
  window.wsGrpListG = wsGrpList; window.wsItemOffG = wsItemOff;
  window.wsLayEdit = function(){ const v0 = wslGet(), sug = (function(){ try{ return hlSuggest(); }catch(e){ return 'mgr'; } })();
    const v = v0 || {p: sug, o: WSL_P[sug].o.slice(), h: WSL_P[sug].h.slice(), ih: []}; let o = v.o.concat(WS_GRP.map(g => g.k).filter(k => v.o.indexOf(k) === -1)), hid = new Set(v.h || []), ih = new Set(v.ih || []), open = '';
    const items = gk => { try{ return WS_MODS.filter(x => wsOk(x) && (WS_GOF[x.k] || 'etc') === gk); }catch(e){ return []; } };
    const PN = {mgr: 'مدیریت', des: 'طراحی', site: 'اجرا', ext: 'تیم بیرونی', min: 'مینیمال'};
    const paint = () => '<div class="hl-ed"><div class="hl-tp">' + Object.keys(WSL_P).map(k => '<button type="button" class="' + (k === v.p ? 'on' : '') + '" data-wslp="' + k + '" style="--c:#2a6fa0">' + PN[k] + (k === sug ? ' ★' : '') + '</button>').join('') + '</div>'
      + '<ol class="hl-ls">' + o.map((k, i) => { const g = WS_GRP.find(x => x.k === k); if(!g) return ''; const I = items(k); if(!I.length) return ''; const nOn = I.filter(x => !ih.has(x.k)).length;
        return '<li class="hl-it ws-li' + (hid.has(k) ? ' off' : '') + '" draggable="true" data-wsk="' + k + '" style="--gc:' + g.c + '"><span class="hl-gr">⋮⋮</span><span class="ws-lgi">' + (g.ic || '') + '</span><span class="hl-tx"><b>' + esc(g.t) + '</b><small>' + toFa(nOn) + ' از ' + toFa(I.length) + ' بخش' + (g.d ? '، ' + esc(g.d) : '') + '</small></span>'
          + '<span class="hl-ac"><button type="button" data-wsx="' + k + '" title="بخش‌ها">' + (open === k ? '▾' : '▸') + '</button><button type="button" data-wsup="' + k + '"' + (i === 0 ? ' disabled' : '') + '>▲</button><button type="button" data-wsdn="' + k + '"' + (i === o.length - 1 ? ' disabled' : '') + '>▼</button><label class="org-sw"><input type="checkbox" data-wson="' + k + '"' + (hid.has(k) ? '' : ' checked') + '><span></span></label></span>'
          + (open === k ? '<div class="ws-lit">' + I.map(x => '<label class="' + (ih.has(x.k) ? 'off' : '') + '"><input type="checkbox" data-wsit="' + x.k + '"' + (ih.has(x.k) ? '' : ' checked') + '><span>' + esc(x.t) + '</span></label>').join('') + '</div>' : '') + '</li>'; }).join('') + '</ol>'
      + '<p class="hl-nt">دسته‌ها و بخش‌های پنهان فقط از میز کار و ستون کناری شما برداشته می‌شوند؛ دسترسی‌تان عوض نمی‌شود و از جست‌وجو هم پیدا می‌شوند.</p></div>';
    const m = fxModal('wsLayM', 'چیدمان میز کار', 'دسته‌ها را بکشید یا جابه‌جا کنید، هر دسته یا بخش را روشن و خاموش کنید', paint() + '<div class="mod-f"><button type="button" class="mini" data-wslreset="1">بازگشت به الگو</button><button type="button" class="mini go" data-wslsave="1">ذخیره</button></div>', false), B = m.querySelector('.fx-bd');
    const re = () => { const L = B.querySelector('.hl-ed'); if(L) L.outerHTML = paint(); wslSet({p: v.p, o, h: Array.from(hid), ih: Array.from(ih)}); };
    B.addEventListener('click', e => { const t = e.target;
      const pr = t.closest('[data-wslp]'); if(pr){ v.p = pr.dataset.wslp; const P = WSL_P[v.p]; o = P.o.slice(); hid = new Set(P.h); ih = new Set(); re(); return; }
      const x = t.closest('[data-wsx]'); if(x){ open = open === x.dataset.wsx ? '' : x.dataset.wsx; const L = B.querySelector('.hl-ed'); if(L) L.outerHTML = paint(); return; }
      const up = t.closest('[data-wsup]'), dn = t.closest('[data-wsdn]'); if(up || dn){ const k = (up || dn).dataset[up ? 'wsup' : 'wsdn'], i = o.indexOf(k), j = up ? i - 1 : i + 1; if(j < 0 || j >= o.length) return; o.splice(i, 1); o.splice(j, 0, k); re(); return; }
      if(t.closest('[data-wslreset]')){ const P = WSL_P[v.p] || WSL_P.mgr; o = P.o.slice(); hid = new Set(P.h); ih = new Set(); re(); return; }
      if(t.closest('[data-wslsave]')){ wslSet({p: v.p, o, h: Array.from(hid), ih: Array.from(ih)}); m.remove(); try{ shrToast('چیدمان میز کار ذخیره شد'); }catch(er){} } });
    B.addEventListener('change', e => { const c = e.target.closest('[data-wson]'); if(c){ c.checked ? hid.delete(c.dataset.wson) : hid.add(c.dataset.wson); re(); return; }
      const it = e.target.closest('[data-wsit]'); if(it){ it.checked ? ih.delete(it.dataset.wsit) : ih.add(it.dataset.wsit); re(); } });
    let dk = ''; B.addEventListener('dragstart', e => { const li = e.target.closest('.ws-li'); if(li) dk = li.dataset.wsk; });
    B.addEventListener('dragover', e => { if(dk) e.preventDefault(); });
    B.addEventListener('drop', e => { const li = e.target.closest('.ws-li'); if(!li || !dk || li.dataset.wsk === dk) return; e.preventDefault(); const to = o.indexOf(li.dataset.wsk); o.splice(o.indexOf(dk), 1); o.splice(to, 0, dk); dk = ''; re(); }); };
  document.addEventListener('click', e => { if(e.target.closest && e.target.closest('[data-wslay]')){ e.preventDefault(); e.stopPropagation(); window.wsLayEdit(); } }, true);
  const WS_GOF = {admin:'eng', cf:'fin', att:'hr', pgp:'pln', disc:'eng', team:'hr', trn:'eng', mdr:'eng', dly:'fld', apv:'fld', tasks:'fld', crew:'fld', wrk:'fld', gl:'fld', sch:'pln', la:'pln', fc:'pln', rsk:'pln', mtg:'pln', iss:'fld', qc:'qhs', itp:'qhs', con:'qhs', hse:'qhs', ptw:'qhs', rfi:'eng', smt:'eng', cad:'eng', cut:'eng', prc:'res', mrc:'res', wh:'res', rcn:'res', mc:'res', mnt:'res', qt:'fin', co:'fin', cc:'fin', ib:'fin', vnd:'fin', rc:'ana', wkr:'ana', kpi:'ana', pf:'ana', ctr:'hr', org:'hr', leave:'hr', sp:'prj', hov:'prj', myu:'prj'};
  const WS_GOK = Object.keys(WS_GOF), wsGofOrd = (a, b) => { const i = WS_GOK.indexOf(a.k), j = WS_GOK.indexOf(b.k); return (i < 0 ? 999 : i) - (j < 0 ? 999 : j); };
  const wsMod = k => WS_MODS.find(x => x.k === k);
  /* ====== بخش‌های فعال پروژه ======
     یک صفحه (modOpen) و یک نویسنده (modPut) برای روشن و خاموش کردن. دو جنس بخش هست:
     · بخش پایه (PJ_MODS، چهارده‌تا): در خود پروژه p.mods ذخیره می‌شود و خاموش بودنش اجازه‌ها، گزارش‌ها و اعلان‌هایش را هم می‌بندد.
     · بخش دیگر: lists «ماژول‌های پروژه» شناسهٔ cfg (هر پروژه جدا) و رونوشت محلی؛ فقط از میز کار، منو، «ثبت تازه» و جست‌وجو می‌رود.
     همه‌جا با modIsOff(k) پرسیده شود، نه از خود modOff. */
  const MOD_K = 'ماژول‌های پروژه', MOD_FIXED = ['tasks', 'apv', 'myu'];
  /* بخش‌های تخصصی: برای همهٔ پروژه‌ها لازم نیستند. پروژه‌ای که هنوز بخش‌هایش را تنظیم نکرده، این‌ها را خاموش می‌بیند مگر داده داشته باشند؛
     در «بخش‌های روشن سایت» با یک تیک روشن می‌شوند. هدف: سایت ساده بماند و هر پروژه فقط آنچه لازم دارد را ببیند. */
  const MOD_OPT = ['ptw', 'mrc', 'rfi', 'smt', 'itp', 'rsk', 'dly', 'cc', 'vnd', 'rcn', 'hov', 'con', 'fc', 'mtg', 'cut', 'pf'];
  window.modOptUnused = async () => { const u = await modUsed(MOD_OPT); return u ? MOD_OPT.filter(k => !u.has(k)) : []; };
  /* نام بخش پایه در میز کار؛ «دفتر فنی» و «جریان نقدی» کاشی میز کار ندارند و فقط در صفحهٔ بخش‌ها می‌آیند */
  const MOD_WS = {daily: 'crew', crew: 'wrk'}, modWsK = k => MOD_WS[k] || k, modPj = wk => PJ_MODS.find(m => modWsK(m.k) === wk);
  const modExtra = () => PJ_MODS.filter(m => !wsMod(modWsK(m.k))).map(m => ({k: m.k, t: m.t, s: m.d, c: '#3d7fb0', ic: () => WS_I.tasks, ok: () => true}));
  const modLS = () => { let id = ''; try{ id = localStorage.getItem('siteLogM.project.v1') || 'p1'; }catch(e){} return 'siteLogM.modOff.' + id; };
  let modOff = new Set(); try{ modOff = new Set(JSON.parse(localStorage.getItem(modLS()) || '[]')); }catch(e){}
  window.modIsOff = k => { if(modOff.has(k)) return true; const m = modPj(k); try{ return !!m && pjModShut(pjCur(), m.k); }catch(e){ return false; } };
  /* همهٔ بخش‌های خاموش، از هر دو جنس */
  const modOffAll = () => new Set(WS_MODS.concat(modExtra()).map(x => x.k).filter(k => window.modIsOff(k)));
  /* تنها نویسندهٔ بخش‌ها. off: همهٔ خاموش‌ها · cfg: مرحله و کاربری. فقط آنچه عوض شده نوشته می‌شود؛ بخش پایه‌ای که دست نخورده همان می‌ماند */
  async function modPut(off, cfg){
    const was = modOffAll(), p = Object.assign({}, PJ.all.get(PJ.cur) || pjCur()), M = Object.assign({}, p.mods), fine = new Set(Array.from(off).filter(k => MOD_FIXED.indexOf(k) === -1)); let ch = false;
    PJ_MODS.forEach(m => { const k = modWsK(m.k), now = off.has(k); if(now !== was.has(k)){ M[m.k] = !now; ch = true; } if(!modOff.has(k)) fine.delete(k); });
    if(cfg || Array.from(fine).sort().join() !== Array.from(modOff).sort().join()){
      const c = cfg || {phase: window.__pjPhase || '', use: window.__pjUse || ''};
      await fxPut(MOD_K, 'cfg', {off: Array.from(fine), phase: c.phase, use: c.use, by: activeUserName(), at: Date.now()});
      window.__pjPhase = c.phase; window.__pjUse = c.use; window.__modCfgSaved = true; modOff = fine; try{ localStorage.setItem(modLS(), JSON.stringify(Array.from(fine))); }catch(e){}
    }
    if(ch){ p.mods = M; await pjSaveReg(p); }
    wsCapsC = null;
    [() => window.pjReapply(), () => window.wsRefresh(), () => window.sbBuild(), () => window.syncKindCaps(), () => window.homeRefresh()].forEach(f => { try{ f(); }catch(e){} });
  }
  /* خاموشیِ «قطعی» (ادمین ذخیره کرده یا مرحلهٔ طراحی)، نه پیش‌فرضِ «بخش تخصصی بی‌داده» — برای گزارش‌ها */
  window.modHardOff = k => { if(!modOff.has(k)) return window.modIsOff(k); try{ return !!window.__modCfgSaved || !!(window.pjIsDesign && window.pjIsDesign() && phOf('design1').off.indexOf(k) !== -1); }catch(e){ return false; } };
  async function modLoad(){
    try{ const L = await fxList(MOD_K, true); const x = (L || []).find(r => r.id === 'cfg');
      let a = x && x.o && Array.isArray(x.o.off) ? x.o.off.filter(k => MOD_FIXED.indexOf(k) === -1) : [];
      /* هنوز تنظیم نشده: بخش‌های تخصصیِ بی‌داده خاموش (فقط پیش‌فرض نمایش؛ ذخیره نمی‌شود) */
      if(!x){ try{ a = await window.modOptUnused(); }catch(e){ a = []; } }
      /* مرحله: اگر ادمین مرحله را صریحاً تعیین نکرده، از وضعیت پروژه (طراحی) پیشنهاد مرحله اعمال می‌شود */
      const ph0 = x && x.o && x.o.phase, phW = window.__pjPhase; try{ window.__pjPhase = ph0 || ''; window.__pjUse = (x && x.o && x.o.use) || ''; window.__modCfgSaved = !!x; }catch(e){}
      if(!ph0){ let dz = false; try{ dz = window.pjIsDesign(); }catch(e){} if(dz) a = Array.from(new Set(a.concat(phOf('design1').off))); }
      try{ window.pjReapply && window.pjReapply(); }catch(e){}
      const ch = a.join() !== Array.from(modOff).join(); modOff = new Set(a); try{ localStorage.setItem(modLS(), JSON.stringify(a)); }catch(e){}
      if(ch){ try{ window.wsRefresh && window.wsRefresh(); }catch(e){} try{ window.sbBuild && window.sbBuild(); }catch(e){} try{ window.syncKindCaps && window.syncKindCaps(); }catch(e){} try{ window.homeRefresh && window.homeRefresh(); }catch(e){} }
      if(phW !== undefined && phW !== window.__pjPhase) window.homeFollow(); }catch(e){}
  }
  window.modLoad = modLoad;
  setTimeout(() => { modLoad(); setInterval(modLoad, 600000); }, 3000);
  /* ====== مرکز قوانین ادمین ====== */
  const RULES_K = 'قوانین سامانه';
  /* گروه «اسناد و هشدارها» در صفحهٔ خودش («مهلت مراحل اسناد») است، نه در صفحهٔ قوانین؛ هر قاعده یک جا */
  const RULE_DOCS = 'اسناد و هشدارها';
  const RULE_DEFS = [
    ['گزارش روزانه', [['reportHour', 'ساعت مهلت گزارش روزانه', 17, 'بعد از این ساعت، گزارش ثبت‌نشده «دیر» حساب می‌شود و یادآور می‌رود', 'ساعت'], ['missBackDays', 'اعلان نقص گزارش تا چند روز قبل', 3, 'گزارش‌های ثبت‌نشدهٔ قدیمی‌تر از این دیگر اعلان نمی‌دهند', 'روز'], ['balanceHour', 'ساعت قطعی شدن تراز نیروی روز قبل', 14, 'تراز نیروی هر روز، این ساعتِ روز بعد قطعی و به گزارش اضافه می‌شود', 'ساعت']]],
    ['کارگری و مصالح', [['matSameDay', 'انتقال مصالح فقط تا پایان همان روز', true, 'خاموش: ثبت و ویرایش انتقال مصالح روزهای قبل هم آزاد است', ''], ['wrkFriWork', 'جمعه روز کاری است', false, 'روشن: کارگری که جمعه برایش چیزی ثبت نشده هم مثل روزهای دیگر حاضر شمرده می‌شود (گزارش، جمع ماه و لیست حقوق). خاموش: فقط جمعه‌های ثبت‌شده', ''], ['lunchFrom', 'شروع ساعت ناهار کارگران', 12, 'همپوشانی بازهٔ کار با ناهار از کارکرد روزانه کم می‌شود', 'ساعت'], ['lunchH', 'مدت ناهار', 1, '۰ یعنی ناهار کسر نشود', 'ساعت']]],
    [RULE_DOCS, [['nearDueDays', 'هشدار «نزدیک موعد» چند روز مانده', 3, '', 'روز'], ['staleDays', 'سند باز بعد از چند روز از ابلاغ هشدار می‌گیرد', 30, '', 'روز'],
      ['bellWarnDays', 'صورت وضعیت یا قرارداد «در حال تنظیم»: هشدار بعد از', 5, 'از تاریخ خود سند تا ارسال یا ابلاغ', 'روز'], ['admHotDays', 'همان مورد «بحرانی» بعد از', 15, '', 'روز'], ['rvHotDays', 'ماندن در «بررسی داخلی» بحرانی بعد از', 4, '', 'روز'], ['empHotDays', 'ماندن نزد کارفرما بحرانی بعد از', 7, '', 'روز'], ['deckDays', 'اسناد قدیمی‌تر از این در کارت‌ها نمی‌آیند', 45, '', 'روز']]],
    ['خرید', [['prWarn', 'درخواست خرید «هشدار» بعد از', 4, '', 'روز'], ['prHot', 'درخواست خرید «بحرانی» بعد از', 7, '', 'روز']]],
    ['پیام و جلسات', [['msgEditH', 'مهلت ویرایش پیام', 24, '', 'ساعت'], ['mgDays', 'بازهٔ نمایش جلسات و یادداشت‌ها', 14, '', 'روز']]],
    ['امنیت', [['pwMin', 'کمترین طول رمز عبور', 8, '', 'نویسه'], ['idleDays', 'خروج خودکار پس از چند روز بی‌استفاده', 60, 'از ۱ تا ۶۰ روز؛ نشست سرور هم حداکثر ۶۰ روز است', 'روز']]]];
  /* قانون‌ها همراه بستهٔ اصلی می‌آید و پیش از دسترسی‌ها می‌نشیند؛ اگر در بسته نبود، چند ثانیه بعد جدا خوانده می‌شود */
  let rulesSeen = false;
  function rulesFrom(lists){ const L = (lists && lists[RULES_K]) || []; if(!L.length) return; rulesSeen = true; rulesApply(L.map(pjParse).filter(Boolean).map(o => ({id: o.id, o}))); }
  async function rulesLoad(){ try{ return rulesApply(await fxList(RULES_K, true)); }catch(e){ return null; } }
  function rulesApply(L){ const x = (L || []).find(r => r.id === 'cfg'); const o = (x && x.o && x.o.v) || {};
      try{ const y = (L || []).find(r => r.id === 'sys'), so = (y && y.o && y.o.v) || {}; const S = window.__pmSysRules; Object.keys(S).forEach(k => delete S[k]); Object.assign(S, so); localStorage.setItem('siteLogM.rules.sys', JSON.stringify(so)); }catch(e){}
      const pj = (function(){ try{ return pjHdrId(); }catch(e){ return 'p1'; } })(); try{ localStorage.setItem('siteLogM.rules.' + pj, JSON.stringify(o)); }catch(e){}
      /* قانون‌های تازهٔ سرور همین حالا اعمال می‌شوند */
      try{ const R = window.__pmRules, before = JSON.stringify(R); Object.keys(R).forEach(k => delete R[k]); Object.assign(R, o);
        if(JSON.stringify(R) !== before) rulesNow(); }catch(e){}
      try{ window.palApply && window.palApply(); }catch(e){}
      return o; }
  setTimeout(() => { if(!rulesSeen) rulesLoad(); }, 4000);
  /* قاعده‌ها هنگام استفاده خوانده می‌شوند (pmRule)؛ پس با تغییرشان کافی است صفحه‌های باز تازه شوند، نه کل سایت */
  function rulesNow(){ [() => setDueRules(window.pmRule), () => window.wsRefresh(), () => window.sbBuild(), () => homeSoon()].forEach(f => { try{ f(); }catch(e){} }); }
  /* تغییر چند قاعدهٔ همین پروژه؛ null یعنی برگشت به پیش‌فرض. تنها راه نوشتن قاعدهٔ پروژه همین است.
     پشت سر هم اجرا می‌شود: هر تغییر روی آخرین نسخه می‌نشیند و دو تغییر هم‌زمان همدیگر را پاک نمی‌کنند */
  let ruleQ = Promise.resolve();
  function coRuleSet(patch){ const r = ruleQ.then(() => coRuleSetNow(patch)); ruleQ = r.catch(() => null); return r; }
  async function coRuleSetNow(patch){ const x = ((await fxList(RULES_K, true)) || []).find(r => r.id === 'cfg'), cur = Object.assign({}, (x && x.o && x.o.v) || {}, patch), R = window.__pmRules;
    Object.keys(cur).forEach(k => { if(cur[k] === null) delete cur[k]; });
    await fxPut(RULES_K, 'cfg', {v: cur, by: activeUserName(), at: Date.now()}); Object.keys(R).forEach(k => delete R[k]); Object.assign(R, cur);
    try{ localStorage.setItem('siteLogM.rules.' + pjHdrId(), JSON.stringify(cur)); }catch(e){} rulesNow(); }
  window.coRuleSet = coRuleSet;
  window.rulesOpen = async function(only){
    let isA = false; try{ isA = isAdminUser(); }catch(e){} if(!isA) return; only = typeof only === 'string' ? only : '';
    const m = fxModal('rulesM', only ? 'مهلت مراحل اسناد' : 'قوانین و مهلت‌ها', 'برای همهٔ کاربران همین پروژه', '<div class="fx-wait">در حال دریافت…</div>', true);
    const cur = Object.assign({}, (await rulesLoad()) || window.__pmRules || {});
    const B = m.querySelector('.fx-bd');
    const paint = () => { uiView(B, (only ? '<div class="crit-how"><b>یک سند کی «بحرانی» می‌شود؟</b><ol><li>موعد اتمامش گذشته باشد (تا وقتی در «در حال تنظیم» است).</li><li>بیش از مهلت مرحلهٔ فعلی گردش در همان مرحله مانده باشد (جدول پایین: هشدار، بعد بحرانی).</li><li>در «بررسی داخلی» یا «نزد کارفرما» بیش از سقف خودش مانده باشد.</li><li>صورت وضعیت یا قرارداد بیش از سقف خودش «در حال تنظیم» مانده باشد.</li></ol><small>تمام‌شده‌ها، لغوشده‌ها و نامه‌های برون‌سازمانی هیچ‌وقت بحرانی نمی‌شوند.</small></div>' : '') + RULE_DEFS.filter(([g]) => only ? g === only : g !== RULE_DOCS).map(([g, L]) => '<section class="rl-g"><h4>' + g + '</h4>' + L.map(([k, t, d, h, u]) => { const v = cur[k], ch = v !== undefined && v !== '' && String(v) !== String(d);
        return '<div class="rl-r' + (ch ? ' ch' : '') + '"><span class="rl-t"><b>' + t + '</b>' + (h ? '<small>' + h + '</small>' : '') + '</span>'
          + (typeof d === 'boolean' ? '<label class="rl-sw"><input type="checkbox" data-rlk="' + k + '"' + ((v === undefined ? d : (v === true || v === 'true')) ? ' checked' : '') + '><i></i></label>'
             : '<span class="rl-v"><input type="text" inputmode="numeric" data-rlk="' + k + '" value="' + esc(toFa(v === undefined || v === '' ? d : v)) + '">' + (u ? '<u>' + u + '</u>' : '') + '</span>')
          + '<span class="rl-d">پیش‌فرض ' + (typeof d === 'boolean' ? (d ? 'روشن' : 'خاموش') : toFa(d)) + (ch ? ' · <button type="button" data-rlreset="' + k + '">بازگشت</button>' : '') + '</span></div>'; }).join('') + '</section>').join('')
      + (!only ? '' : (function(){ const S = SLA_DEF, T = {a: 'گردش اسناد دفتر فنی (صورت وضعیت، قرارداد، صورتجلسه)', d: 'اسناد طراحی'};
          const inp = (k, d) => { const v = cur[k], ch = v !== undefined && v !== '' && String(v) !== String(d); return '<span class="rl-v' + (ch ? ' ch' : '') + '"><input type="text" inputmode="numeric" data-rlk="' + esc(k) + '" value="' + esc(toFa(v === undefined || v === '' ? d : v)) + '"><u>روز</u></span>'; };
          return '<section class="rl-g"><h4>مهلت هر مرحلهٔ گردش اسناد</h4><div class="sla">' + Object.keys(S).map(p => '<div class="sla-g"><b>' + T[p] + '</b><div class="sla-h"><span>مرحله</span><span>هشدار بعد از</span><span>بحرانی بعد از</span><span>بی‌هشدار</span></div>'
            + Object.keys(S[p]).map(st => { const qk = 'sla.' + p + '.' + st + '.q', q = cur[qk] === true || cur[qk] === 'true';
                return '<div class="sla-r' + (q ? ' q' : '') + '"><span>' + esc(st) + '</span>' + inp('sla.' + p + '.' + st + '.w', S[p][st][0]) + inp('sla.' + p + '.' + st + '.h', S[p][st][1])
                  + '<label class="rl-sw" title="نه هشدار، نه بحرانی، نه اعلان"><input type="checkbox" data-rlk="' + esc(qk) + '"' + (q ? ' checked' : '') + '><i></i></label></div>'; }).join('') + '</div>').join('') + '</div></section>'; })())
      + '<div class="rl-f"><small>' + (only ? '' : 'مهلت اسناد جداست: «اسناد و گردش کار ← مهلت مراحل اسناد».') + '</small><button type="button" class="mini go" data-rlsave="1">ذخیره</button></div>'); };
    paint();
    B.onchange = e => { const i = e.target.closest('[data-rlk]'); if(!i) return; const k = i.dataset.rlk; cur[k] = i.type === 'checkbox' ? i.checked : (+toEn(i.value) || 0); paint(); };
    B.onclick = async e => { const r = e.target.closest('[data-rlreset]'); if(r){ delete cur[r.dataset.rlreset]; paint(); return; }
      const sv = e.target.closest('[data-rlsave]'); if(!sv) return; sv.disabled = true;
      try{ const gone = {}; Object.keys(window.__pmRules).forEach(k => { if(!(k in cur)) gone[k] = null; }); await coRuleSet(Object.assign(gone, cur)); }catch(er){ sv.disabled = false; showDialog('warn', 'ثبت نشد', lastServerError || 'دوباره تلاش کنید.'); return; }
      m.remove(); shrToast('ذخیره شد و برای همه اعمال می‌شود'); };
  };
  window.modOpen = async function(){
    /* سرور جدول «ماژول‌های پروژه» را فقط از مدیر سامانه می‌پذیرد؛ دارندهٔ «ویرایش پروژه» بخش‌های پایه را عوض می‌کند */
    let isA = false; try{ isA = isAdminUser(); }catch(e){} if(!isA && !canAny('pj.edit')) return;
    const m = fxModal('modM', 'بخش‌های روشن سایت', 'هر بخش را خاموش کنید، برای همه از منو و جست‌وجو می‌رود. داده‌ها پاک نمی‌شود و با روشن کردن برمی‌گردد.', '<div class="fx-wait">در حال دریافت…</div>', true);
    await modLoad();
    const B = m.querySelector('.fx-bd'), off = modOffAll(), off0 = Array.from(off).sort().join();
    /* بخش پایهٔ خاموش هم باید در فهرست باشد تا بشود روشنش کرد */
    const all = WS_MODS.concat(modExtra()).filter(x => { if(modPj(x.k)) return true; try{ return !!x.ok(); }catch(e){ return false; } });
    /* کاربری و مرحلهٔ پروژه: هر مرحله پیشنهاد آماده‌ای از بخش‌ها دارد؛ ادمین بعدش هر بخش را دستی هم تغییر می‌دهد */
    let cfg0 = {}; try{ const L0 = await fxList(MOD_K); const x0 = (L0 || []).find(r => r.id === 'cfg'); cfg0 = (x0 && x0.o) || {}; }catch(e){}
    const phS = pjPhaseSt(), st = {phase: phS || cfg0.phase || '', use: cfg0.use || ''};
    const USES = ['مسکونی', 'تجاری', 'اداری', 'مختلط', 'هتل', 'درمانی', 'آموزشی', 'صنعتی', 'زیرساخت'];
    let gOpen = false;
    const paint = () => { const g0 = B.querySelector('.phz-g'); if(g0) gOpen = g0.open;
      uiView(B, '<div class="mod-ph"' + (isA ? '' : ' hidden') + '><div><u>مرحلهٔ پروژه</u><span>' + (phS ? '<b>' + esc(phT(phS)) + '</b><button type="button" class="mini" data-modph="' + phS + '">هماهنگی بخش‌ها با این مرحله</button><button type="button" class="mini" data-modst="1">تغییر مرحله</button>'
            : PH_SC.map(x => '<button type="button" class="mini' + (st.phase === x.k ? ' go' : '') + '" data-modph="' + x.k + '">' + x.t + '</button>').join('')) + '</span></div>'
        + '<div><u>کاربری</u><span>' + USES.map(u => '<button type="button" class="mini' + (st.use === u ? ' go' : '') + '" data-moduse="' + u + '">' + u + '</button>').join('') + '</span></div>'
        + '<small>' + (phLate() ? 'وضعیت پروژه به «' + esc(phT(phS)) + '» رسیده ولی بخش‌ها هنوز با «' + esc(phT(cfg0.phase)) + '» هماهنگ‌اند؛ «هماهنگی بخش‌ها» و بعد «ذخیره» را بزنید.' : phS ? 'مرحله از «وضعیت فعلی» در اطلاعات پروژه می‌آید (' + esc(pjCur().status) + ').' : 'با انتخاب مرحله، بخش‌های لازم آن روشن و بخش‌های بی‌کاربرد خاموش پیشنهاد می‌شوند؛ پیش از ذخیره هر کدام را می‌توانید عوض کنید.') + '</small>'
        + (st.phase ? phGroupsHtml(st.phase, off, gOpen) : '') + '</div>'
        + '<div class="mod-top"><b>' + toFa(all.length - all.filter(x => off.has(x.k)).length) + ' از ' + toFa(all.length) + ' بخش روشن</b><span><button type="button" class="mini" data-modslim="1" title="بخش‌های تخصصی که در این پروژه هیچ داده‌ای ندارند خاموش می‌شوند؛ داده‌ای پاک نمی‌شود">ساده‌سازی</button><button type="button" class="mini" data-modall="1">همه روشن</button></span></div>'
        + WS_GRP.map(g => { const G = all.filter(x => (WS_GOF[x.k] || 'etc') === g.k).sort(wsGofOrd); if(!G.length) return '';
          return '<section class="mod-g" style="--gc:' + g.c + '"><div class="mod-gh"><span class="mod-gi">' + (g.ic || '') + '</span><b>' + esc(g.t) + '</b><small>' + toFa(G.filter(x => !off.has(x.k)).length) + '/' + toFa(G.length) + '</small></div>'
            + G.map(x => { const on = !off.has(x.k), fix = on && MOD_FIXED.indexOf(x.k) !== -1, fx = fix || (!isA && !modPj(x.k));
              return '<label class="mod-r' + (on ? ' on' : '') + (fx ? ' fx' : '') + '" style="--c:' + x.c + '"><span class="mod-ri">' + (x.ic ? x.ic() : '') + '</span><span class="mod-rt"><b>' + x.t + (MOD_OPT.indexOf(x.k) !== -1 ? '&zwnj;<em class="mod-opt">تخصصی</em>' : modPj(x.k) ? '&zwnj;<em class="mod-opt">پایه</em>' : '') + '</b><small>' + esc(fix ? 'همیشه روشن' : x.s || '') + '</small></span>'
                + '<input type="checkbox" data-modk="' + x.k + '"' + (on ? ' checked' : '') + (fx ? ' disabled' : '') + '><i class="mod-sw" aria-hidden="true"></i></label>'; }).join('') + '</section>'; }).join('')
        + '<div class="mod-f"><small>تغییر برای همهٔ کاربران این پروژه اعمال می‌شود.</small><button type="button" class="mini go" data-modsave="1">ذخیره</button></div>');
    };
    paint();
    B.onchange = e => { const c = e.target.closest('[data-modk]'); if(!c) return; c.checked ? off.delete(c.dataset.modk) : off.add(c.dataset.modk); paint(); };
    B.onclick = async e => {
      if(e.target.closest('[data-modst]')){ m.remove(); pjOpen('info', PJ.cur); return; }
      const ph = e.target.closest('[data-modph]'); if(ph){ ph.disabled = true; const to = ph.dataset.modph, P = await phPlan(to, st.phase === to ? cfg0.phase : st.phase, off); st.phase = to; P.on.forEach(k => off.delete(k)); P.off.forEach(k => off.add(k)); paint();
        try{ shrToast(P.on.length + P.off.length ? toFa(P.on.length) + ' بخش روشن و ' + toFa(P.off.length) + ' بخش کنار گذاشته شد؛ برای ثبت «ذخیره» را بزنید' : 'بخش‌ها با این مرحله هماهنگ‌اند'); }catch(er){} return; }
      const us = e.target.closest('[data-moduse]'); if(us){ st.use = st.use === us.dataset.moduse ? '' : us.dataset.moduse; paint(); return; }
      if(e.target.closest('[data-modall]')){ off.clear(); paint(); return; }
      const sl = e.target.closest('[data-modslim]'); if(sl){ sl.disabled = true; const U = await window.modOptUnused(); U.forEach(k => off.add(k)); paint(); try{ shrToast(U.length ? toFa(U.length) + ' بخش تخصصی بی‌داده خاموش شد؛ برای اعمال «ذخیره» را بزنید' : 'همهٔ بخش‌های تخصصی داده دارند'); }catch(er){} return; }
      const sv = e.target.closest('[data-modsave]'); if(!sv) return;
      sv.disabled = true;
      const cfgCh = isA && (st.phase !== (cfg0.phase || '') || st.use !== (cfg0.use || ''));
      try{ if(cfgCh || Array.from(off).sort().join() !== off0) await modPut(off, cfgCh ? st : null); }catch(er){ sv.disabled = false; showDialog('warn', 'ثبت نشد', lastServerError || friendlyErr(er)); return; }
      m.remove(); try{ shrToast('بخش‌های روشن سایت ذخیره شد'); }catch(er){}
    };
  };
  /* «۲۹ از ۴۵ بخش روشن» برای کارت مدیریت سامانه */
  window.modCount = () => { if(phLate()) return 'منتظر هماهنگی با مرحلهٔ «' + phT(pjPhaseSt()) + '»'; const A = WS_MODS.concat(modExtra()).filter(x => { if(modPj(x.k)) return true; try{ return !!x.ok(); }catch(e){ return false; } }); return toFa(A.filter(x => !window.modIsOff(x.k)).length) + ' از ' + toFa(A.length) + ' بخش روشن'; };
  const wsOk = x => { if(window.modIsOff(x.k) && MOD_FIXED.indexOf(x.k) === -1) return false; if(rxHide(x.k)) return false; try{ return !!x.ok(); }catch(e){ return false; } };
  /* ====== خانه و میز کار هر نقش ======
     هر نفر یک نقش دارد (مدیر سامانه، مدیر پروژه، سرپرست کارگاه، کارشناس تیم اصلی، مشاور/طراح، پیمانکار، کارفرما/مالک).
     برای هر نقش فهرست بخش‌های میز کار (روی دسترسی‌ها، نه به‌جای آن‌ها) و الگوی خانه از قانون rx.<نقش> = {m: [...], hp} می‌آید؛ بی‌قانون = پیش‌فرض زیر.
     مدیر سامانه و مدیر پروژه همیشه همه‌چیز را می‌بینند. سرپرست و کارشناس تیم اصلی کلید «نمای کامل» دارند؛ تیم‌های بیرونی ندارند. */
  const RX_ROLES = [
    ['site', 'سرپرست کارگاه', 'سِمت‌هایی که در فهرست سرپرست‌ها آمده (پیش‌فرض: هر سِمتی که «سرپرست» یا «کارگاه» دارد)'],
    ['core', 'کارشناس تیم اصلی', 'بقیهٔ اعضای تیم مدیریت پروژه که مدیر نیستند'],
    ['cons', 'مشاور و طراح', 'اعضای تیم‌های بیرونی از نوع «طراح و مشاور»'],
    ['ctr', 'پیمانکار', 'اعضای تیم‌های بیرونی از نوع «پیمانکار»'],
    ['emp', 'کارفرما و مالک', 'اعضای تیم‌های بیرونی از نوع «کارفرما» یا «مالک»'],
    ['pm', 'مدیر پروژه', 'سمت‌هایی که اجازهٔ «خانهٔ مدیریتی» دارند؛ همهٔ بخش‌هایی که اجازه دارد'], ['admin', 'مدیر سامانه', 'همیشه همه‌چیز']];
  const RX_ALLK = () => WS_MODS.map(x => x.k);
  const RX_DEF = {
    site: () => RX_ALLK().filter(k => ['pf', 'cc', 'fc', 'vnd', 'wkr', 'rsk'].indexOf(k) === -1),
    core: () => ['tasks', 'iss', 'la', 'apv', 'crew', 'wrk', 'ib', 'trn', 'rfi', 'smt', 'mdr', 'sch', 'mtg', 'gl', 'leave', 'team', 'cad', 'org', 'qc', 'hse', 'itp', 'con', 'ptw', 'mrc', 'dly'],
    cons: () => ['tasks', 'apv', 'ib', 'trn', 'rfi', 'smt', 'mdr', 'itp', 'sch', 'mtg', 'cad', 'gl', 'leave'],
    ctr: () => ['tasks', 'apv', 'ib', 'rfi', 'smt', 'ptw', 'mrc', 'qt', 'sch', 'mtg', 'gl', 'leave'],
    emp: () => ['apv', 'tasks', 'ib', 'rc', 'wkr', 'kpi', 'fc', 'pf', 'sch', 'mdr', 'rsk', 'mtg', 'gl']};
  const RX_HP = {admin: 'mgr', pm: 'mgr', site: 'site', core: '', cons: 'ext', ctr: 'ext', emp: 'mgr'};
  const rxRule = k => { let v = ''; try{ v = window.pmRule ? window.pmRule(k, '') : ''; }catch(e){} if(!v) return null; try{ return typeof v === 'string' ? JSON.parse(v) : v; }catch(e){ return null; } };
  const rxSitePos = () => { const v = rxRule('rx.sitePos'); return Array.isArray(v) ? v.map(String).filter(Boolean) : null; };
  const rxIsSite = rl => { rl = String(rl || ''); if(!rl) return false; const L = rxSitePos(); return L ? L.some(p => p === rl) : /سرپرست|کارگاه/.test(rl); };
  function rxRoleOf(n){ if(!n) return 'core';
    try{ if((window.isRootUser && nameKey(n) === nameKey(activeUserName()) && window.isRootUser()) || (nameKey(n) === nameKey(activeUserName()) ? isAdminUser() : isAdminName(n))) return 'admin'; }catch(e){}
    try{ const co = window.extPartyOf ? window.extPartyOf(n) : ''; if(co && window.coFull(co)) return canUser(n, 'home.mgr') ? 'pm' : 'core'; if(co){ const t = window.coTypeOf ? window.coTypeOf(co) : 'cons'; return t === 'ctr' ? 'ctr' : (t === 'emp' || t === 'own') ? 'emp' : 'cons'; } }catch(e){}
    let rl = ''; try{ rl = roleOf(n) || ''; }catch(e){} if(rxIsSite(rl)) return 'site';
    let mg = false; try{ mg = canUser(n, 'home.mgr'); }catch(e){} return mg ? 'pm' : 'core'; }
  window.rxRoleOf = rxRoleOf; window.RX_ROLES = RX_ROLES;
  /* در حالت «مشاهده به‌جای»، نقش همان کاربر دیده‌شده است */
  const rxMe = () => { try{ return rxRoleOf(activeUserName()); }catch(e){ return 'core'; } };
  window.rxRole = rxMe;
  /* بی‌تنظیم مدیر: فهرست پیش‌فرض نقش، به‌اضافهٔ آنچه مرحلهٔ پروژه برای همان نقش لازم می‌کند */
  const rxDef = r => Array.from(new Set(RX_DEF[r]().concat(phSee(r))));
  const rxList = r => { const v = rxRule('rx.' + r); return v && Array.isArray(v.m) ? v.m : (RX_DEF[r] ? rxDef(r) : null); };
  /* نقش r در مرحلهٔ k بخش را می‌بیند؟ (برای پیش‌نمایش مرحله‌ای که هنوز نرسیده) */
  const rxSees = (r, k) => { const v = rxRule('rx.' + r), L = v && Array.isArray(v.m) ? v.m : RX_DEF[r] ? RX_DEF[r]().concat((phOf(k) || {see: {}}).see[r] || []) : null; return x => !L || MOD_FIXED.indexOf(x) !== -1 || L.indexOf(x) !== -1; };
  const rxFullK = () => 'siteLogM.rxFull.' + nameKey((function(){ try{ return activeUserName() || ''; }catch(e){ return ''; } })());
  const rxCanFull = r => r === 'site' || r === 'core';
  const rxFull = () => { try{ return localStorage.getItem(rxFullK()) === '1'; }catch(e){ return false; } };
  /* بخش k برای نقش فعلی پنهان است؟ (فعالیت‌ها و کارتابل تأیید همیشه هست) */
  function rxHide(k){ if(MOD_FIXED.indexOf(k) !== -1) return false; const r = rxMe(); if(r === 'admin' || r === 'pm') return false; if(rxCanFull(r) && rxFull()) return false;
    const L = rxList(r); return !!L && L.indexOf(k) === -1; }
  window.rxHome = () => { const r = rxMe(), v = rxRule('rx.' + r); return (v && v.hp) || RX_HP[r] || ''; };
  window.rxHiddenN = () => { try{ const r = rxMe(); if(!rxCanFull(r)) return 0; const L = rxList(r) || []; return WS_MODS.filter(x => { if(MOD_FIXED.indexOf(x.k) !== -1 || L.indexOf(x.k) !== -1 || window.modIsOff(x.k)) return false; try{ return !!x.ok(); }catch(e){ return false; } }).length; }catch(e){ return 0; } };
  window.rxToggleHtml = () => { const r = rxMe(); if(!rxCanFull(r)) return ''; const n = window.rxHiddenN(), f = rxFull(); if(!n && !f) return '';
    return '<div class="rx-sw" role="group" aria-label="نمای میز کار" title="' + (f ? 'همهٔ بخش‌هایی که اجازه دارید' : toFa(n) + ' بخش کم‌کاربرد برای «' + (RX_ROLES.find(x => x[0] === r) || [])[1] + '» پنهان است') + '"><button type="button" class="' + (f ? '' : 'on') + '" data-rxfull="0">نمای ساده</button><button type="button" class="' + (f ? 'on' : '') + '" data-rxfull="1">نمای کامل' + (!f && n ? ' <i>+' + toFa(n) + '</i>' : '') + '</button></div>'; };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-rxfull]'); if(!b) return; e.preventDefault(); e.stopPropagation(); try{ b.dataset.rxfull === '1' ? localStorage.setItem(rxFullK(), '1') : localStorage.removeItem(rxFullK()); }catch(er){}
    try{ window.wsRefresh && window.wsRefresh(); }catch(er){} try{ wsPaint(); }catch(er){} try{ window.sbBuild && window.sbBuild(); }catch(er){} try{ shrToast(b.dataset.rxfull === '1' ? 'نمای کامل: همهٔ بخش‌هایی که اجازه دارید' : 'نمای ساده: فقط بخش‌های پرکاربرد نقش شما'); }catch(er){} }, true);
  /* ویرایشگر «خانه و میز کار هر نقش» (کنسول مدیریت ← پروژه و قوانین) */
  const RX_E = ['site', 'core', 'cons', 'ctr', 'emp'];
  window.rxOpen = function(r0){ let cur = r0 || 'site'; const st = {};
    const load = r => { if(st[r]) return st[r]; const v = rxRule('rx.' + r) || {}; st[r] = {m: new Set(Array.isArray(v.m) ? v.m : rxDef(r)), hp: v.hp || '', pos: (rxSitePos() || []).join('، ')}; return st[r]; };
    const people = r => { let L = []; try{ L = (peopleRows || []).filter(p => p && p.name && !p.pending && p.active !== false).map(p => p.name).filter(n => rxRoleOf(n) === r); }catch(e){} return L; };
    const HP = (window.hlPresetList ? window.hlPresetList() : [['mgr', 'مدیریت پروژه'], ['des', 'طراحی'], ['site', 'اجرا و کارگاه'], ['ext', 'تیم بیرونی'], ['min', 'مینیمال']]);
    const paint = () => { const S = load(cur), R = RX_ROLES.find(x => x[0] === cur), P = people(cur), mods = WS_MODS.filter(x => MOD_FIXED.indexOf(x.k) === -1);
      return '<div class="rx"><div class="rx-tabs">' + RX_E.map(r => { const rr = RX_ROLES.find(x => x[0] === r); return '<button type="button" class="' + (r === cur ? 'on' : '') + '" data-rxr="' + r + '"><b>' + rr[1] + '</b><small>' + toFa(people(r).length) + ' نفر</small></button>'; }).join('') + '</div>'
        + '<div class="rx-who"><p><b>چه کسی؟</b> ' + esc(R[2]) + '</p>' + (P.length ? '<div class="rx-ppl">' + P.slice(0, 12).map(n => '<button type="button" class="rx-p" data-rxva="' + esc(n) + '" title="دیدن سامانه از چشم ' + esc(n) + '">' + avatarHtml(n, 'xs', true) + '<span>' + esc(n) + '</span></button>').join('') + (P.length > 12 ? '<i>و ' + toFa(P.length - 12) + ' نفر دیگر</i>' : '') + '</div>' : '<p class="rx-e">فعلاً کسی در این نقش نیست.</p>')
        + (cur === 'site' ? '<label class="rx-pos"><u>سِمت‌های سرپرست کارگاه</u><input type="text" data-rxpos value="' + esc(S.pos) + '" placeholder="خالی = هر سِمتی که «سرپرست» یا «کارگاه» دارد · چند سِمت را با ، جدا کنید"></label>' : '') + '</div>'
        + '<div class="rx-hp"><b>خانهٔ پیش‌فرض</b><div class="rx-seg">' + [['', 'خودکار']].concat(HP).map(([k, t]) => '<button type="button" class="' + ((S.hp || '') === k ? 'on' : '') + '" data-rxhp="' + k + '">' + esc(t) + '</button>').join('') + '</div><small>فقط برای کسی که هنوز خانه‌اش را خودش نچیده؛ هر کس بعداً می‌تواند عوضش کند.</small></div>'
        + '<div class="rx-mods"><div class="rx-mh"><b>بخش‌های میز کار برای «' + R[1] + '»</b><small>' + toFa(S.m.size) + ' بخش روشن · «فعالیت‌ها» و «کارتابل تأیید» همیشه هست · دسترسی هر نفر سر جایش است: بخشی که اجازه‌اش را ندارد روشن هم دیده نمی‌شود.' + (rxCanFull(cur) ? ' این نقش کلید «نمای کامل» دارد.' : ' تیم‌های بیرونی نمای کامل ندارند.') + '</small></div>'
        + WS_GRP.map(g => { const L = mods.filter(x => (WS_GOF[x.k] || 'etc') === g.k); if(!L.length) return ''; return '<div class="rx-g"><h5 style="--c:' + g.c + '">' + g.t + '</h5><div class="rx-gl">' + L.map(x => '<label class="rx-m' + (S.m.has(x.k) ? ' on' : '') + '"><input type="checkbox" data-rxm="' + x.k + '"' + (S.m.has(x.k) ? ' checked' : '') + '><span><b>' + esc(x.t) + '</b><small>' + esc(x.s || '') + '</small></span></label>').join('') + '</div></div>'; }).join('') + '</div>'
        + '<div class="rx-f"><button type="button" class="mini" data-rxdef="1">برگشت به پیش‌فرض</button><button type="button" class="rx-save" data-rxsave="1">ذخیره</button></div></div>'; };
    const m = fxModal('rxM', 'خانه و میز کار هر نقش', 'هر نقش اول بخش‌های پرکاربرد خودش را ببیند. این‌جا چیزی قفل نمی‌شود؛ اجازه‌ها در «دسترسی‌ها» است.', '<div class="rx-host">' + paint() + '</div>', true);
    m.classList.add('rx-page'); const B = m.querySelector('.rx-host'); const re = () => { uiView(B, paint()); };
    B.addEventListener('change', e => { const c = e.target.closest('[data-rxm]'); if(c){ const S = load(cur); c.checked ? S.m.add(c.dataset.rxm) : S.m.delete(c.dataset.rxm); c.closest('.rx-m').classList.toggle('on', c.checked); const sm = B.querySelector('.rx-mh small'); if(sm) sm.firstChild.textContent = toFa(S.m.size) + ' بخش روشن · «فعالیت‌ها» و «کارتابل تأیید» همیشه هست · دسترسی هر نفر سر جایش است: بخشی که اجازه‌اش را ندارد روشن هم دیده نمی‌شود.' + (rxCanFull(cur) ? ' این نقش کلید «نمای کامل» دارد.' : ' تیم‌های بیرونی نمای کامل ندارند.'); } });
    B.addEventListener('input', e => { if(e.target.matches('[data-rxpos]')) load(cur).pos = e.target.value; });
    B.addEventListener('click', async e => { const t = e.target;
      const tb = t.closest('[data-rxr]'); if(tb){ cur = tb.dataset.rxr; re(); return; }
      const hp = t.closest('[data-rxhp]'); if(hp){ load(cur).hp = hp.dataset.rxhp; re(); return; }
      const va = t.closest('[data-rxva]'); if(va){ try{ window.viewAsStart(va.dataset.rxva); }catch(er){} return; }
      if(t.closest('[data-rxdef]')){ st[cur] = {m: new Set(rxDef(cur)), hp: '', pos: cur === 'site' ? '' : load(cur).pos}; re(); return; }
      const sv = t.closest('[data-rxsave]'); if(sv){ const S = load(cur), def = rxDef(cur), same = def.length === S.m.size && def.every(k => S.m.has(k));
        const patch = {['rx.' + cur]: same && !S.hp ? null : JSON.stringify({m: Array.from(S.m), hp: S.hp || undefined})};
        if(cur === 'site'){ const L = String(S.pos || '').split(/[،,]/).map(x => x.trim()).filter(Boolean); patch['rx.sitePos'] = L.length ? JSON.stringify(L) : null; }
        sv.disabled = true; try{ await window.coRuleSet(patch); Object.keys(patch).forEach(k => { try{ if(patch[k] == null) delete window.__pmRules[k]; else window.__pmRules[k] = patch[k]; }catch(er){} });
          try{ window.wsRefresh && window.wsRefresh(); }catch(er){} shrToast('تجربهٔ «' + (RX_ROLES.find(x => x[0] === cur) || [])[1] + '» ذخیره شد'); re(); }
        catch(er){ sv.disabled = false; showDialog('err', 'ذخیره نشد', friendlyErr(er)); } } }); };
  /* بخشی که داخل بخش دیگری باز می‌شود (inside) در فهرست‌ها تکرار نمی‌شود — مثل «تعمیرات» درون «ماشین‌آلات» */
  const wsAll = () => WS_MODS.filter(x => wsOk(x) && !(x.inside && wsOk(wsMod(x.inside) || {ok: () => false})));
  /* خانوادهٔ بخش‌ها — زیربخش (inside) در منو و میز کار جدا نمی‌آید (اگر بخش مادر دیده می‌شود) و بالای صفحهٔ
     مادر و هر زیربخش یک نوار «بخش‌های همین خانواده» هست. دسترسی، داده و نشانی هر زیربخش همان قبلی است. */
  const WS_FAM_SKIP = ['tasks', 'ctr'];
  function wsFam(k){ const x = wsMod(k); if(!x) return [];
    const root = x.inside && wsOk(wsMod(x.inside) || {ok: () => false}) ? x.inside : k; if(WS_FAM_SKIP.indexOf(root) !== -1) return [];
    const L = [wsMod(root)].concat(WS_MODS.filter(y => y.inside === root)).filter(y => y && wsOk(y)); return L.length > 1 ? L : []; }
  function wsFamHtml(k){ const L = wsFam(k); if(!L.length) return '';
    return '<nav class="ws-fam" aria-label="بخش‌های همین خانواده">' + L.map(y => '<button type="button" data-wsfam="' + y.k + '" class="' + (y.k === k ? 'on' : '') + '" style="--c:' + y.c + '"' + (y.k === k ? ' aria-current="page"' : '') + '><i>' + (y.ic ? y.ic() : '') + '</i><span>' + esc(y.t) + '</span></button>').join('') + '</nav>'; }
  window.wsFamPut = (m, k) => { try{ const box = m && m.querySelector('.modal'); if(!box) return; const old = box.querySelector(':scope > .ws-fam'); if(old) old.remove();
    const h = wsFamHtml(k); if(!h) return; const hd = box.firstElementChild; if(hd) hd.insertAdjacentHTML('afterend', h); else box.insertAdjacentHTML('afterbegin', h); }catch(e){} };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-wsfam]'); if(!b || b.classList.contains('on')) return; e.preventDefault(); wsSet(b.dataset.wsfam); });
  /* بخشی که صفحهٔ خودش را دارد (go، مثل گزارش پیمانکاری) در میز کار نیست */
  window.wsCan = k => { const x = wsMod(k); return !!(x && x.k !== 'tasks' && wsOk(x)); };
  /* کلیدهای اجازه‌ای که هر بخش میز کار برای دیده شدن می‌پرسد (برای «قابلیت‌های هر نفر»):
     یک بار، با can و isAdminUser موقتاً «نه» تا همهٔ شاخه‌های «یا» پرسیده شوند */
  let wsCapsC = null;
  window.wsModCaps = () => { if(wsCapsC) return wsCapsC; const oc = window.can, oa = window.isAdminUser, out = [];
    try{ WS_MODS.forEach(x => { if(!x || !x.ok || MOD_FIXED.indexOf(x.k) !== -1) return; const rec = [];
        window.can = k => { if(rec.indexOf(k) === -1) rec.push(k); return false; }; window.isAdminUser = () => false;
        try{ x.ok(); }catch(e){} window.can = oc; window.isAdminUser = oa;
        const keys = rec.filter(k => /^[a-z]/.test(String(k)) && !/^(tab\.admin)$/.test(k)); if(keys.length) out.push({k: x.k, t: x.t, s: x.s, keys, off: window.modIsOff(x.k)}); }); }
    finally{ window.can = oc; window.isAdminUser = oa; }
    wsCapsC = out; return out; };
  /* ماژول از جای اصلی‌اش (زبانهٔ ثبت) به میز کار می‌آید؛ جای اصلی با یک
     نشانه نگه داشته می‌شود تا با رفتن به «ثبت» دقیقاً همان‌جا برگردد */
  function wsAdopt(id){
    const el = document.getElementById(id), host = document.getElementById('wsHost'); if(!el || !host) return;
    if(!ws.home.has(id)){ const ph = document.createComment('ws:' + id); el.parentNode.insertBefore(ph, el); ws.home.set(id, ph); }
    if(el.parentNode !== host) host.appendChild(el);
  }
  function wsRestore(){
    ws.home.forEach((ph, id) => { const el = document.getElementById(id); if(el && ph.parentNode && el.previousSibling !== ph) ph.parentNode.insertBefore(el, ph.nextSibling); });
  }
  const WS_CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>';
  const WS_BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';
  /* عدد زندهٔ هر بخش: آنچه همین حالا منتظر است. hot یعنی کاری که اقدام می‌خواهد */
  function wsHint(k){
    const me0 = nameKey(activeUserName());
    try{
      if(k === 'apv'){ const n = window.apvCount ? window.apvCount() : 0; return n ? {t: toFa(n) + ' مورد منتظر شما', n, hot:true} : {t: 'چیزی منتظر شما نیست', ok:true}; }
      if(k === 'tasks'){ const e = document.getElementById('tkwTasksSub'); const t = e ? e.textContent.trim() : ''; return /[0-9۰-۹]/.test(t) ? {t} : null; }
      if(k === 'crew'){
        const dF = normDate(dateInput.value) || yesterdayShamsi(), D = homeDays[dF]; if(!D) return null;
        const st = homeDayStats(D), mine = st.sub.has(nameKey(activeUserName()));
        return mine ? {t:(faDateLong(dF) || toFa(dF)) + ' ثبت شد', ok:true} : {t:(faDateLong(dF) || toFa(dF)) + ' هنوز ثبت نشده', hot:true};
      }
      if(k === 'wrk'){ if(!wrkFineApprover()) return null; const nf = (wrkPending || []).filter(isFineAny).length; return nf ? {t: toFa(nf) + ' جریمه منتظر تأیید شما', n: nf, hot:true} : null; }
      if(k === 'hse'){ if(!hseState.t) return null; const mon = toEn(todayShamsi()).slice(0, 7);
        const L = hseState.list.filter(r => toEn(dayKey(r.date) || '').slice(0, 7) === mon), hi = L.filter(r => r.sev === 'high').length;
        return L.length ? {t: toFa(L.length) + ' رخداد این ماه' + (hi ? '، ' + toFa(hi) + ' شدید' : ''), n: L.length, hot: !!hi} : {t:'رخدادی در این ماه ثبت نشده', ok:true}; }
      if(k === 'prc'){ const P = homePrcStats(); if(!P) return null; return P.open ? {t: toFa(P.open) + ' قلم باز' + (P.hot ? '، ' + toFa(P.hot) + ' بحرانی' : ''), n: P.open, hot: !!P.hot} : {t:'خرید بازی نیست', ok:true}; }
      if(k === 'wh'){ if(!wh.t) return null;
        let mgr = false; try{ mgr = canAny('wh.manage'); }catch(e){}
        if(mgr){ const open = wh.reqs.filter(r => r.st === 'در انتظار تأیید' || r.st === 'تأیید شد').length, low = wh.items.filter(i => !i.off && i.min > 0 && whStock(i.c) <= i.min).length;
          const b = []; if(open) b.push(toFa(open) + ' درخواست منتظر'); if(low) b.push(toFa(low) + ' کالا زیر حد');
          return b.length ? {t: b.join('، '), n: open || low, hot: !!open} : {t: toFa(wh.items.filter(i => !i.off).length) + ' کالا، موجودی مرتب', ok:true}; }
        const mine = wh.reqs.filter(r => nameKey(r.by) === me0 && (r.st === 'در انتظار تأیید' || r.st === 'تأیید شد')).length;
        const toRecv = wh.moves.filter(m => (m.t === 'out' || m.t === 'loan') && !m.recv && nameKey(m.to) === me0).length;
        return toRecv ? {t: toFa(toRecv) + ' تحویل منتظر تأیید شما', n: toRecv, hot:true} : mine ? {t: toFa(mine) + ' درخواست در جریان', n: mine} : null; }
      if(k === 'iss') return issHint();
      if(k === 'mtg') return mtgHint();
      if(k === 'qc'){ if(!qc.t) return null; const wait = qc.irs.filter(r => r.st === 'در انتظار بازرسی').length, ncr = qc.ncrs.filter(n => n.st !== 'بسته').length;
        const b = []; if(wait) b.push(toFa(wait) + ' بازرسی منتظر'); if(ncr) b.push(toFa(ncr) + ' NCR باز');
        return b.length ? {t: b.join('، '), n: wait + ncr, hot: !!wait} : {t:'بازرسی باز یا NCR نیست', ok:true}; }
      if(k === 'mc'){ if(!mc.t) return null; const mon = toEn(todayShamsi()).slice(0, 7); const S = mc.items.filter(i => !i.off).map(i => mcStat(i, mon));
        const need = S.filter(x => x.due === 'late' || x.openDown).length, soon = S.filter(x => x.due === 'soon').length;
        return need ? {t: toFa(need) + ' دستگاه سرویس یا خرابی باز', n: need, hot:true} : soon ? {t: toFa(soon) + ' سرویس نزدیک', n: soon} : {t: toFa(S.length) + ' دستگاه فعال', ok:true}; }
      if(k === 'ib'){ const n = window.ibPending ? window.ibPending() : 0; return n ? {t: toFa(n) + ' مورد در صف بررسی', n, hot:true} : null; }
      if(k === 'co'){ if(!co.t) return null; const p = co.list.filter(coOpen).length; return p ? {t: toFa(p) + ' مورد منتظر تصمیم', n: p, hot:true} : {t:'موردی منتظر نیست', ok:true}; }
    }catch(e){}
    return null;
  }
  /* بار اول دادهٔ بخش‌ها بی‌صدا خوانده می‌شود تا عددها بیایند */
  window.wsSee = k => { try{ const x = wsMod(k); return !!(x && wsOk(x)); }catch(e){ return false; } };
  function wsPrime(){
    if(ws.primed) return; ws.primed = true;
    const J = [];
    const vis = k => { const x = wsMod(k); return x && wsOk(x); };
    try{ if(vis('wh')) J.push(whLoad()); }catch(e){}
    try{ if(vis('qc')) J.push(qcLoad()); }catch(e){}
    try{ if(vis('co')) J.push(coLoad()); }catch(e){}
    try{ if(vis('mc')) J.push(mcLoad()); }catch(e){}
    try{ if(vis('prc')) J.push(prcLoad()); }catch(e){}
    try{ if(vis('hse')) J.push(hseLoad()); }catch(e){}
    try{ if(vis('iss')) J.push(issLoad()); }catch(e){}
    try{ if(vis('mtg')) J.push(fxList(MTG_K)); }catch(e){}
    Promise.all(J.map(p => Promise.resolve(p).catch(() => null))).then(() => { if(!ws.cur) wsPaint(); });
  }
  /* فرم «ثبت تازه» هر بخش، از همان فهرست ثبت‌های خانه */
  const WS_ADD = {tasks:'task', crew:'crew', wrk:'wrk', hse:'hse', prc:'prc', wh:['whIn','whAsk'], qc:'qcNew', co:'coNew', mc:'mcLog'};
  function wsAddOf(k){
    /* فهرست ثبت‌ها در هر نقاشی یک بار ساخته می‌شود */
    let L = ws.addL;
    if(!L || Date.now() - (ws.addT || 0) > 1500){ try{ L = homeAddList(); }catch(e){ L = []; } ws.addL = L; ws.addT = Date.now(); }
    const ks = [].concat(WS_ADD[k] || []);
    for(const a of ks){ const x = L.find(y => y.k === a); if(x) return x; }
    return null;
  }
  const WS_PIN_KEY = 'siteLogM.wsPins.v1';
  const wsPins = () => { try{ return JSON.parse(localStorage.getItem(WS_PIN_KEY) || '[]') || []; }catch(e){ return []; } };
  /* ستاره‌دار کردن مشترک — میز کار (w، همان کلید سنجاق قبلی) و گزارش‌ها (v)؛ صفحهٔ میز کار، صفحهٔ گزارش‌ها و ستون کناری
     همه از همین می‌خوانند و با رویداد starchange هم‌زمان تازه می‌شوند */
  const STAR_KEY = {w: WS_PIN_KEY, v: 'siteLogM.vPins.v1', a: 'siteLogM.admPins.v1'};
  window.starList = sec => { try{ const a = JSON.parse(localStorage.getItem(STAR_KEY[sec]) || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } };
  window.starHas = (sec, k) => window.starList(sec).indexOf(k) !== -1;
  window.starToggle = (sec, k) => { if(!STAR_KEY[sec] || !k) return; let P = window.starList(sec); P = P.indexOf(k) !== -1 ? P.filter(x => x !== k) : P.concat(k);
    try{ localStorage.setItem(STAR_KEY[sec], JSON.stringify(P)); }catch(e){} try{ document.dispatchEvent(new CustomEvent('starchange', {detail: {sec, k}})); }catch(e){} };
  window.STAR_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>';
  window.starBtn = (sec, k, cls) => { const on = window.starHas(sec, k); return '<button type="button" class="' + (cls || 'st-b') + (on ? ' on' : '') + '" data-star="' + sec + ':' + esc(k) + '" title="' + (on ? 'برداشتن ستاره' : 'ستاره‌دار کردن') + '" aria-label="' + (on ? 'برداشتن ستاره' : 'ستاره‌دار کردن') + '" aria-pressed="' + on + '">' + window.STAR_SVG + '</button>'; };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-star]'); if(!b) return; e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    const i = b.dataset.star.indexOf(':'); window.starToggle(b.dataset.star.slice(0, i), b.dataset.star.slice(i + 1)); }, true);
  document.addEventListener('starchange', e => { if(e.detail && e.detail.sec === 'w'){ try{ wsPaint(); }catch(er){} } });
  const WS_STAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>';
  const WS_PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 6v12M6 12h12"/></svg>';
  /* میان‌برها: پیش‌بینی (fc)، سنجاق‌های نقشه (pin:) و ایرادهای واحد (snag:) از هر جای برنامه */
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-fxgo]'); if(!b) return; e.preventDefault(); e.stopPropagation();
    const k = b.dataset.fxgo; if(k === 'fc') fcOpen(); else if(k.indexOf('pin:') === 0) fxPinsOpen(k.slice(4)); else if(k.indexOf('snag:') === 0) fxSnagOpen(k.slice(5)); }, true);
