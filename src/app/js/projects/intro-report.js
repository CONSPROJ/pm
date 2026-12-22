  /* ====== نوار پروژه در خانه ====== */
  function pjBarHtml(){
    const p = pjCur(), inv = pjInvites().length, n = pjMine().length;
    return '<button type="button" class="pj-bar h3-a" style="--i:0" data-pjopen="1">' + pjCoverHtml(p, 'pj-bav')
      + '<span class="pj-btx"><small>پروژه' + (n > 1 ? ' · ' + toFa(n) + ' پروژه' : '') + '</small><b>' + esc(p.name || '') + '</b></span>'
      + (p.status ? '<span class="pj-bst">' + esc(p.status) + '</span>' : '')
      + (inv ? '<span class="pj-bin">' + toFa(inv) + ' دعوت</span>' : '')
      + '<span class="pj-bch">' + PJ_I.go.replace('M15 6l-6 6 6 6', 'M6 9l6 6 6-6') + '</span></button>';
  }
  window.pjBarHtml = pjBarHtml;
  document.addEventListener('click', e => {
    const o = e.target.closest && e.target.closest('[data-pjopen], #navProject, #brandProject');
    if(!o) return; e.stopPropagation(); e.preventDefault(); pjOpen('list');
  }, true);

  /* ====== گزارش «معرفی پروژه» ====== */
  /* نشانهٔ سرویس‌های نقشه (طرح ساده، با رنگ هر سرویس) */
  const PI_MAP_I = {
    ggl:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 00-5.6 11.2L12 22l5.6-8.8A7 7 0 0012 2z" fill="#34A853"/><path d="M12 2a7 7 0 00-5.6 2.8L12 9.2z" fill="#4285F4"/><path d="M6.4 4.8A7 7 0 006.4 13.2L12 9.2z" fill="#EA4335"/><path d="M17.6 4.8L12 9.2l5.6 4A7 7 0 0017.6 4.8z" fill="#FBBC04"/><circle cx="12" cy="9" r="2.6" fill="#fff"/></svg>',
    nsh:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="#1a5cff"/><path d="M12 5.5a4.8 4.8 0 00-4.8 4.8c0 3.4 4.8 8.2 4.8 8.2s4.8-4.8 4.8-8.2A4.8 4.8 0 0012 5.5z" fill="#fff"/><circle cx="12" cy="10.3" r="1.9" fill="#1a5cff"/></svg>',
    bld:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="#0f9d6b"/><path d="M7 13.5c0 2.2 2.2 4 5 4s5-1.8 5-4V8.5" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round"/><circle cx="12" cy="20" r="0" fill="#fff"/><circle cx="12" cy="7" r="1.6" fill="#fff"/></svg>'
  };
  function pjIntroHtml(){
    const p = pjCur(), F = BUILDING;
    const n = v => { const x = parseFloat(toEn(String(v == null ? '' : v)).replace(/[,٬]/g, '')); return isFinite(x) ? x : 0; };
    const fmt = v => toFa(n(v).toLocaleString('en'));
    const pr = Math.max(0, Math.min(100, n(p.progress)));
    /* زمان: از روی تاریخ شروع و پایان */
    let el = null, tot = null, tp = null;
    try{ const a = p.start && faToDate(normDate(p.start)), b = p.end && faToDate(normDate(p.end)), now = new Date();
      if(a) el = Math.max(0, Math.round((now - a) / 864e5)); if(a && b) { tot = Math.round((b - a) / 864e5); tp = Math.max(0, Math.min(100, Math.round(el / tot * 100))); } }catch(e){}
    const up = F.filter(f => !f.kind || f.kind === 'tech').length, dn = F.filter(f => f.kind === 'base').length;
    const units = n(p.units) || F.reduce((s, f) => s + (f.units || []).length, 0);
    /* داده‌های زندهٔ سامانه */
    let men = 0, ctr = 0, open = 0, late = 0, docs = 0;
    try{ const D = homeDays[todayShamsi()] || homeDays[yesterdayShamsi()]; const s = D && homeDayStats(D); if(s){ men = s.tot; ctr = s.ctrN; } }catch(e){}
    try{ const s = homeTaskStats(); open = s.open; late = s.late; }catch(e){}
    try{ docs = (adminAll || []).length; }catch(e){}
    const kv = (l, v) => v ? '<div class="pi-kv"><span>' + l + '</span><b>' + v + '</b></div>' : '';
    const imgs = p.images || [];
    let h = '<div class="pi">'
      + '<section class="pi-hero">' + pjCoverHtml(p, 'pi-cv')
      + '<div class="pi-ht"><small>' + esc([p.code, p.type].filter(Boolean).join(' · ') || 'پروژهٔ ساختمانی') + '</small><h2>' + esc(p.name || '') + '</h2>'
      + '<span class="pi-tags">' + [p.status, p.city, p.start ? 'شروع ' + toFa(p.start) : ''].filter(Boolean).map(x => '<i>' + esc(x) + '</i>').join('') + '</span></div>'
      + '<div class="pi-hs"><div class="pi-hring"><svg viewBox="0 0 36 36" aria-hidden="true"><circle r="15.9155" cx="18" cy="18" class="bg"></circle><circle r="15.9155" cx="18" cy="18" class="fg" stroke-dasharray="' + pr.toFixed(1) + ' ' + (100 - pr).toFixed(1) + '" stroke-dashoffset="25"></circle></svg><span><b>' + toFa(Math.round(pr)) + '٪</b><small>پیشرفت</small></span></div>'
      + (tot && el != null ? '<div class="pi-hd"><b>' + faDur(Math.max(0, tot - el)) + '</b><small>تا پایان</small></div>' : '') + '</div>'
      + '<svg class="pi-sky" viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 120V86h40V58h26v28h30V40h34v46h22V20h40v66h24V52h30v34h36V30h28v56h30V64h40v22h34V44h30v42h36V70h40v50z" fill="currentColor"/></svg></section>';
    h += '<section class="pi-kpi">'
      + '<div><b>' + toFa(Math.round(pr)) + '٪</b><span>پیشرفت فیزیکی</span><em class="pi-bar" style="--p:' + pr + '"><i></i></em></div>'
      + '<div><b>' + (tp != null ? toFa(tp) + '٪' : el != null ? faDur(el) : '—') + '</b><span>' + (tp != null ? 'زمان سپری‌شده' : 'از شروع') + '</span>' + (tp != null ? '<em class="pi-bar t" style="--p:' + tp + '"><i></i></em>' : '') + '</div>'
      + '<div><b>' + toFa(up) + (dn ? '<small>+' + toFa(dn) + '</small>' : '') + '</b><span>طبقه' + (dn ? ' (زیرزمین)' : '') + '</span></div>'
      + '<div><b>' + (units ? toFa(units) : '—') + '</b><span>واحد</span></div></section>';
    if(p.desc) h += '<section class="pi-sec"><h3>معرفی</h3><p class="pi-desc">' + esc(p.desc) + '</p></section>';
    h += '<section class="pi-sec"><h3>امروز در سامانه</h3><div class="pi-live">'
      + '<div><b>' + toFa(men) + '</b><span>نفر در کارگاه</span></div><div><b>' + toFa(ctr) + '</b><span>پیمانکار فعال</span></div>'
      + '<div><b>' + toFa(open) + '</b><span>فعالیت باز' + (late ? ' · ' + toFa(late) + ' عقب' : '') + '</span></div><div><b>' + toFa(docs) + '</b><span>سند دفتر فنی</span></div></div></section>';
    const parties = [['کارفرما', p.employer], ['مشاور طراح', p.consultant], ['دستگاه نظارت', p.supervisor], ['پیمانکاران اصلی', p.contractor], ['مدیر پروژه', p.pm], ['سرپرست کارگاه', p.site], ['مالک / سرمایه‌گذار', p.investor], ['طراح معماری', p.architect], ['طراح سازه', p.structEng], ['طراح تأسیسات', p.mepEng], ['مجری نما', p.facadeCo], ['تأمین‌کنندهٔ آسانسور', p.elevCo]].map(x => [x[0], pjArr(x[1])]).filter(x => x[1].length);
    /* عوامل پروژه: هر نفر یک کارت کوچک با عکس؛ زدنش پروندهٔ همان شخص یا شرکت را باز می‌کند */
    const pchip = nm => { let isU = false; try{ isU = listNames().some(x => nameKey(x) === nameKey(nm)); }catch(e){}
      return '<button type="button" class="pi-pc" ' + (isU ? 'data-person="' + esc(nm) + '"' : 'data-piprof="' + esc(nm) + '"') + '>' + avatarHtml(nm, 'sm', true) + '<b>' + esc(nm) + '</b></button>'; };
    const PC = {'کارفرما':'#2f6f8f', 'مشاور طراح':'#6d5bb5', 'دستگاه نظارت':'#2a8f86', 'پیمانکاران اصلی':'#b0631c', 'مدیر پروژه':'#24577a', 'سرپرست کارگاه':'#3f7a52'};
    if(parties.length) h += '<section class="pi-sec"><h3>عوامل پروژه</h3><div class="pi-parties">' + parties.map(x => '<div class="pi-pg" style="--pc:' + (PC[x[0]] || '#5b6675') + '"><u><i></i>' + x[0] + '<em>' + toFa(x[1].length) + '</em></u><div>' + x[1].map(pchip).join('') + '</div></div>').join('') + '</div></section>';
    const tech = [['زیربنای کل', p.built ? fmt(p.built) + ' m²' : ''], ['مساحت زمین', p.land ? fmt(p.land) + ' m²' : ''], ['ارتفاع', p.height ? toFa(p.height) + ' متر' : ''],
      ['سیستم سازه', esc(p.structure || '')], ['باربر جانبی', esc(p.lateral || '')], ['فونداسیون', esc(p.foundation || '')], ['نما', esc(p.facade || '')],
      ['پارکینگ', p.parking ? toFa(p.parking) : ''], ['آسانسور', p.elevators ? toFa(p.elevators) : ''], ['کاربری‌ها', esc(p.usage || '')], ['پروانهٔ ساخت', esc(p.permit || '') + (p.permitEnd ? ' · اعتبار تا ' + esc(toFa(p.permitEnd)) : '')],
      ['تیپ واحدها', esc(p.unitTypes || (function(){ try{ return pjAuto().types; }catch(e){ return ''; } })())], ['گرمایش و سرمایش', esc(p.hvac || '')], ['اعلام و اطفای حریق', esc(p.fire || '')], ['ردهٔ انرژی', esc(p.energy || '')],
      ['گروه لرزه‌ای', esc(p.seismic || '')], ['فضای سبز', p.green ? fmt(p.green) + ' m²' : ''], ['امکانات رفاهی', esc(p.amen || '')], ['نظام مهندسی', esc(p.engFile || '')], ['بیمه', esc(p.insurer || '') + (p.insEnd ? ' · تا ' + esc(toFa(p.insEnd)) : '')], ['بهره‌برداری', p.opDate ? esc(toFa(p.opDate)) : '']].filter(x => String(x[1]).replace(/^ · /, '').trim());
    const TI = {'زیربنای کل':'M4 20V8l8-4 8 4v12M9 20v-6h6v6', 'مساحت زمین':'M4 4h16v16H4zM4 12h16M12 4v16', 'ارتفاع':'M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4', 'سیستم سازه':'M5 21V5M19 21V5M5 9h14M5 15h14M9 5l6 4M9 15l6-6', 'باربر جانبی':'M4 20L20 4M4 4l16 16M4 4h16v16H4z', 'فونداسیون':'M3 17h18M5 17v4h14v-4M8 17V9h8v8', 'نما':'M5 3h14v18H5zM9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2', 'پارکینگ':'M6 20V4h7a4 4 0 010 8H6', 'آسانسور':'M6 3h12v18H6zM10 8l2-2 2 2M10 16l2 2 2-2', 'کاربری‌ها':'M4 6h16M4 12h16M4 18h10', 'پروانهٔ ساخت':'M6 3h9l4 4v14H6zM9 13l2 2 4-4'};
    if(tech.length) h += '<section class="pi-sec"><h3>مشخصات فنی</h3><div class="pi-tech">' + tech.map(x => '<div class="pi-ti"><span class="pi-tic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + (TI[x[0]] || 'M5 12h14') + '"/></svg></span><span><small>' + x[0] + '</small><b>' + x[1] + '</b></span></div>').join('') + '</div></section>';
    const tm = [['تاریخ شروع', p.start ? toFa(p.start) : ''], ['پایان برنامه‌ای', p.end ? toFa(p.end) : ''], ['زمان سپری‌شده', el != null ? faDur(el) : ''], ['مدت کل', tot ? faDur(tot) : ''],
      ['نوع قرارداد', esc(p.ctype || '')], ['مبلغ قرارداد', p.amount ? fmt(p.amount) + ' تومان' : ''], ['بودجهٔ کل', p.budget ? fmt(p.budget) + ' تومان' : '']].filter(x => x[1]);
    const sch0 = (tp != null) ? '<div class="pi-sch"><span class="pi-sch-b"><i style="width:' + tp + '%"></i><em style="inset-inline-start:' + pr + '%" title="پیشرفت فیزیکی ' + toFa(Math.round(pr)) + '٪"></em></span><span class="pi-sch-l"><small>' + toFa(p.start) + '</small><b>' + (pr >= tp ? 'جلوتر از برنامه' : 'عقب‌تر از برنامه') + ' · ' + toFa(Math.abs(Math.round(pr - tp))) + '٪</b><small>' + toFa(p.end) + '</small></span></div>' : '';
    const left = (tot && el != null) ? tot - el : null;
    const sch = (tp != null) ? '<div class="pi-tl"><div class="pi-tl-b"><i class="t" style="width:' + tp + '%"></i><i class="p" style="width:' + pr + '%"></i>'
        + '<span class="mk s" style="inset-inline-start:0"><em></em><b>شروع</b><small>' + toFa(p.start) + '</small></span>'
        + '<span class="mk n" style="inset-inline-start:' + tp + '%"><em></em><b>امروز</b><small>' + toFa(tp) + '٪ زمان</small></span>'
        + '<span class="mk e" style="inset-inline-start:100%"><em></em><b>پایان</b><small>' + toFa(p.end) + '</small></span></div>'
        + '<div class="pi-tl-s"><span class="' + (pr >= tp ? 'ok' : 'bad') + '">' + (pr >= tp ? 'جلوتر از برنامه' : 'عقب‌تر از برنامه') + ' · ' + toFa(Math.abs(Math.round(pr - tp))) + '٪</span>'
        + (left != null ? '<span>' + (left >= 0 ? faDur(left) + ' مانده' : faDur(-left) + ' گذشته از پایان') + '</span>' : '') + '<span>پیشرفت فیزیکی ' + toFa(Math.round(pr)) + '٪</span></div></div>' : '';
    void sch0;
    if(tm.length) h += '<section class="pi-sec"><h3>زمان و قرارداد</h3>' + sch + '<div class="pi-grid">' + tm.map(x => kv(x[0], x[1])).join('') + '</div></section>';
    /* طبقات: نوار باریک از بالا به پایین */
    if(F.length && window.spBuildingHtml) h += window.spBuildingHtml();
    else if(F.length) h += '<section class="pi-sec"><h3>طبقات<em>' + toFa(F.length) + '</em></h3><div class="pi-fl">' + F.map(f => '<span class="k-' + (f.kind || 'fl') + '"><b>' + esc(f.label) + '</b>' + ((f.units || []).length ? '<small>' + toFa(f.units.length) + ' واحد</small>' : '') + '</span>').join('') + '</div></section>';
    /* موقعیت و نقشه */
    const lat = n(p.lat), lng = n(p.lng);
    if(p.address || p.city || (lat && lng)){
      h += '<section class="pi-sec"><h3>موقعیت</h3>' + (p.address || p.city || p.district ? '<p class="pi-addr">' + PJ_I.pin + esc([p.country && p.country !== 'ایران' ? p.country : '', p.province, p.city, p.district, p.address].filter(Boolean).join('، ')) + '</p>' : '');
      if(lat && lng){ const d = 0.006;
        h += '<div class="pi-map"><iframe title="نقشهٔ موقعیت" loading="lazy" referrerpolicy="no-referrer" src="https://www.openstreetmap.org/export/embed.html?bbox=' + (lng - d) + '%2C' + (lat - d) + '%2C' + (lng + d) + '%2C' + (lat + d) + '&layer=mapnik&marker=' + lat + '%2C' + lng + '"></iframe></div>'
          + '<div class="pi-maps"><small>باز کردن در</small>'
          +   '<a class="pm-nsh" href="https://neshan.org/maps/@' + lat + ',' + lng + ',16z" target="_blank" rel="noopener" title="نشان" aria-label="نشان">' + PI_MAP_I.nsh + '<span>نشان</span></a>'
          +   '<a class="pm-bld" href="https://balad.ir/location?latitude=' + lat + '&longitude=' + lng + '&zoom=16" target="_blank" rel="noopener" title="بلد" aria-label="بلد">' + PI_MAP_I.bld + '<span>بلد</span></a>'
          +   '<a class="pm-ggl" href="https://www.google.com/maps?q=' + lat + ',' + lng + '" target="_blank" rel="noopener" title="Google Maps" aria-label="Google Maps">' + PI_MAP_I.ggl + '<span>Google Maps</span></a>'
          + '</div>'; }
      h += '</section>';
    }
    if(imgs.length) h += '<section class="pi-sec"><h3>تصاویر و نقشه‌ها<em>' + toFa(imgs.length) + '</em></h3><div class="pi-gal" data-fvl="' + esc(imgs.join('\n')) + '" data-fvtitle="' + esc(p.name || '') + '">' + imgs.map((u, i) => { let a = null; try{ a = attachList(u)[0]; }catch(e){} return '<button type="button" data-fv="' + i + '">' + (a ? (attThumb(a) || '<i>' + esc(a.name) + '</i>') : '') + '</button>'; }).join('') + '</div></section>';
    const mem = PJ.mem.filter(m => m.pid === p.id && m.state === PJ_ST_ON);
    if(mem.length) h += '<section class="pi-sec"><h3>تیم پروژه<em>' + toFa(mem.length) + '</em></h3><div class="pi-team">' + mem.map(m => '<span>' + avatarHtml(m.name, 'sm', true) + '<b>' + esc(m.name) + '</b><small>' + esc(m.role || '') + '</small></span>').join('') + '</div></section>';
    const miss = PJ_F.reduce((a, g) => a.concat(g.f), []).filter(f => !p[f.k] && f.k !== 'code').length;
    if(pjCanEdit()) h += '<div class="pi-edit"><button type="button" data-pjopen-info="1">' + PJ_I.info + 'ویرایش اطلاعات پروژه</button>' + (miss > 4 ? '<small>' + toFa(miss) + ' مورد از اطلاعات هنوز خالی است</small>' : '') + '</div>';
    if(p.updated) h += '<p class="pi-up">آخرین به‌روزرسانی ' + esc(toFa(p.updated)) + (p.updatedBy ? ' · ' + esc(p.updatedBy) : '') + '</p>';
    /* دسکتاپ: داشبورد دوستونه — ستون اصلی (معرفی، زمان، ساختمان، تصاویر) و ستون کناری (امروز، عوامل، مشخصات، موقعیت، تیم) */
    if(window.matchMedia && window.matchMedia('(min-width:1180px)').matches){
      try{
        const tpl = document.createElement('div'); tpl.innerHTML = h + '</div>';
        const pi = tpl.firstElementChild; pi.classList.add('pi-dash'); pi.dataset.ag = 'off';
        const SIDE = ['امروز در سامانه', 'عوامل پروژه', 'مشخصات فنی', 'موقعیت', 'تیم پروژه'];
        const main = document.createElement('div'); main.className = 'pi-main';
        const side = document.createElement('div'); side.className = 'pi-side';
        const cols = document.createElement('div'); cols.className = 'pi-cols'; cols.append(main, side);
        const foot = [];
        Array.from(pi.children).forEach(c => {
          if(c.classList.contains('pi-hero') || c.classList.contains('pi-kpi')) return;
          if(c.classList.contains('pi-edit') || c.classList.contains('pi-up')){ foot.push(c); return; }
          const t = ((c.querySelector('h3') || {}).firstChild || {}).textContent || '';
          (SIDE.some(x => t.trim().indexOf(x) === 0) ? side : main).appendChild(c);
        });
        const live = Array.from(side.children).find(c => /امروز در سامانه/.test((c.querySelector('h3') || {}).textContent || ''));
        if(live) live.classList.add('pi-livebox');
        pi.appendChild(cols); foot.forEach(f => pi.appendChild(f));
        return pi.outerHTML;
      }catch(e){}
    }
    return h + '</div>';
  }
  window.pjIntroHtml = pjIntroHtml;
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-pjopen-info]'); if(b){ e.stopPropagation(); pjOpen('info', PJ.cur); } });
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-piprof]'); if(b){ e.stopPropagation(); try{ openContractorProfile(b.dataset.piprof); }catch(err){} } });

  /* دعوت تازه در «امروز» */
  window.pjTodayCards = card => pjInvites().map(m => card('vio', PJ_I.mail, 'دعوت به پروژهٔ «' + esc((PJ.all.get(m.pid) || {}).name || '') + '»', esc(m.role ? 'سمت: ' + m.role : 'برای پیوستن تأیید کنید') + (m.by ? ' · ' + esc(m.by) : ''), 'دیدن', 'data-pjopen="1"'));
  pjBoot();
  /* یک بار در هر نشست: آیا project.sql اجرا شده؟ (برای کلیدهای یکتای تازه) */
  setTimeout(() => { try{ pjProbe(); }catch(e){} }, 1500);

  /* سرآیند پروژه برای هر درخواست (پیش از بارگذاری کامل هم) */
  function pjHdrId(){ try{ return localStorage.getItem('siteLogM.project.v1') || 'p1'; }catch(e){ return 'p1'; } }
  function pjColOn(){ try{ return sessionStorage.getItem('siteLogM.pjCol') === '1'; }catch(e){ return false; } }

  /* دسکتاپ: سرستون فهرست اسناد (عنوان، طرف، وضعیت…) بالای هر فهرست، هم‌تراز با ستون‌های سطرها */
  (function(){
    const mq = window.matchMedia ? window.matchMedia('(min-width:1180px)') : {matches: false};
    /* سرستون خودش یک «ردیف» با همان ساختار و کلاس‌های ردیف سند است و داخل همان فهرست می‌نشیند؛
       پس هر ستونش دقیقاً بالای ستون ردیف‌هاست */
    const HD = '<span class="afr-dot"></span><span class="afr-ttl"><span class="afr-tt"><button type="button" class="afr-hs" data-hsort="no">عنوان / شماره<i></i></button></span></span><span class="afr-party"><span class="afr-pn">طرف</span></span>'
      + '<span class="afr-meta"><span class="afr-st afr-sth">وضعیت</span><span class="afr-ava afr-own">مسئول</span><span class="afr-date"><button type="button" class="afr-hs" data-hsort="date">تاریخ<i></i></button></span><span class="afr-d"></span><span class="afr-dls"></span><span class="afr-sh"></span></span><span class="afr-ar"></span>';
    const put = () => { document.querySelectorAll('#adminView .adm-list').forEach(L => {
      L.querySelectorAll(':scope > .afr-hd').forEach(x => x.remove());
      /* گوشی/تبلت یا فهرست باریک (پنل کناری باز): سرستون جا نمی‌شود و ستون‌هایش له می‌شد — برداشته می‌شود */
      if(!mq.matches || L.clientWidth < 860){ L.querySelectorAll('.afr-hdr').forEach(x => x.remove()); return; }
      /* صورتجلسه — هر جلسه فهرست خودش را دارد؛ سرستون بالای همهٔ جلسه‌ها می‌نشیند، نه داخل کارت جلسهٔ اول */
      const g0 = L.querySelector('.adm-grp.mtg');
      if(g0){ L.querySelectorAll('.adm-grp.mtg .afr-hdr').forEach(x => x.remove()); let w = L.querySelector('.afr-hdw');
        if(!w || w.nextElementSibling !== g0){ if(w) w.remove(); w = document.createElement('div'); w.className = 'adm-fast afr-hdw'; w.innerHTML = '<div class="afr afr-hdr">' + HD + '</div>'; g0.parentElement.insertBefore(w, g0); }
        return; }
      L.querySelectorAll('.afr-hdw').forEach(x => x.remove());
      const f = L.querySelector('.adm-fast'); const cur = L.querySelector('.afr-hdr');
      if(cur && (!f || cur.parentElement !== f || f.firstElementChild !== cur)) cur.remove();
      if(f && f.querySelector(':scope > .afr, :scope > .afr-cg') && !f.querySelector(':scope > .afr-hdr')){ const d = document.createElement('div'); d.className = 'afr afr-hdr'; d.innerHTML = HD; f.prepend(d); } }); mark(); };
    /* مرتب‌سازی از سرستون: «تاریخ» (جدید↔قدیم) و «عنوان / شماره» (بزرگ↔کوچک) */
    const mark = () => document.querySelectorAll('#adminView .afr-hdr [data-hsort]').forEach(b => { const on = String(admSort || 'date-desc').indexOf(b.dataset.hsort + '-') === 0; b.classList.toggle('on', on); const i = b.querySelector('i'); if(i) i.textContent = on ? (/asc$/.test(admSort) ? '▲' : '▼') : ''; });
    document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#adminView .afr-hdr [data-hsort]'); if(!b) return; e.preventDefault(); e.stopPropagation();
      const k = b.dataset.hsort, cur = admSort || 'new-desc', d0 = (ADM_SORT_DEF[k] || 'desc'), d1 = d0 === 'asc' ? 'desc' : 'asc'; admSortSet((typeof admCat !== 'undefined' && admCat) || 'statement', cur === k + '-' + d0 ? k + '-' + d1 : k + '-' + d0); try{ window.__admBarPaint && window.__admBarPaint(); }catch(err){} applyAdminFilters(); }, true);
    let t = 0; const av = document.getElementById('adminView');
    if(av) new MutationObserver(() => { if(!t) t = requestAnimationFrame(() => { t = 0; put(); }); }).observe(av, {childList: true, subtree: true});
    window.addEventListener('resize', () => { if(!t) t = requestAnimationFrame(() => { t = 0; put(); }); });
  })();

