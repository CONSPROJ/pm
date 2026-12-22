  /* ====== سه نمای پنجره ======
       cats  : سه دستهٔ اصلی
       list  : فهرست موارد همان دسته
       cards : کارت‌های همان دسته، با تب دسته‌ها در بالا
     deckView فهرست موارد دستهٔ جاری است و deckIdx در همین فهرست می‌چرخد. */
  let deckMode = 'cats', deckGrp = 'k-st', deckView = [], deckWho = '';
  /* '' یعنی صفحهٔ دو دستهٔ اصلی؛ وگرنه شناسهٔ شاخهٔ باز شده */
  let deckBranch = '';

  /* همهٔ موارد یک دسته، بدون فیلتر شخص (برای شمارنده‌ها و فهرست افراد) */
  /* دستهٔ مجازی «بحرانی‌ها»: همهٔ کارهای بحرانیِ باز، از هر نوع، به
     همان ترتیبِ فوریت — برای مرور سریعِ مهم‌ترین‌ها با یک دکمه. */
  const deckIsWork = x => { const z = DECK_GROUPS.find(y => y.g === x.grp) || {}; return !z.news && !z.doneGrp && !z.virt; };
  function deckGrpAll(g){
    if(g === 'x-hot') return deckItems.filter(x => x.level === 'hot' && deckIsWork(x));
    return deckItems.filter(x => (x.grp || 'k-ex') === g);
  }
  function deckWhosOf(x){
    const arr = (x && x.whos && x.whos.length) ? x.whos : [x && x.who];
    const seen = new Set(), out = [];
    arr.filter(Boolean).forEach(n => {
      const k = nameKey(n); if(!seen.has(k)){ seen.add(k); out.push(n); }
    });
    return out;
  }
  function deckGrpItems(g){
    const all = deckGrpAll(g);
    if(!deckWho) return all;
    return all.filter(x => deckWhosOf(x).some(n => nameKey(n) === nameKey(deckWho)));
  }
  /* زیردسته‌های یک شاخه، به ترتیبِ خودِ DECK_GROUPS */
  function deckSubsOf(b){
    return DECK_GROUPS.filter(z => (z.p || 'b-adm') === b);
  }
  function deckBranchOf(g){
    const z = DECK_GROUPS.find(y => y.g === g);
    return (z && z.p) || 'b-adm';
  }
  /* همهٔ موارد یک شاخه (برای شمارندهٔ کپسول اصلی) */
  function deckBranchAll(b){
    return deckSubsOf(b).reduce((a, z) => a.concat(deckGrpAll(z.g)), []);
  }
  const DECK_CAT_ICON = {
    'k-ds':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 7l3 3"/></svg>',
    'k-pr':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.4 11h10.2L20 7H6.2"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/></svg>',
    'k-st':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 13h6M10 17h4"/></svg>',
    'k-ct':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M9 10h7M9 14h7"/><path d="M9 18c1-1.4 2-1.4 3 0s2 1.4 3 0"/></svg>',
    'k-lt':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/></svg>',
    'k-mn':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8M9 4v2h6V4"/><rect x="5" y="5" width="14" height="16" rx="2"/><path d="M9 11h6M9 15h4"/></svg>',
    'k-gen':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v4l11 4V6z"/><path d="M15 9.5a3 3 0 0 1 0 5"/><path d="M7 14.8l1 4.2h3l-1-3.4"/></svg>',
    'k-ex':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16"/><path d="M6 20V9l6-5 6 5v11"/><path d="M10 20v-5h4v5"/></svg>',
    'k-miss':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h10v18H7z"/><path d="M10 8h4M10 12h4"/><path d="M12 16v.5"/></svg>',
    'n-stuck':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M8 8l8 8"/></svg>',
    'n-rv':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    'n-ok':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M8.5 12.3l2.4 2.4 4.6-4.9"/></svg>',
    'b-mgr':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
    'n-hold':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M8 8l8 8"/></svg>',
    'n-rej':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14l-5-5 5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/></svg>',
    'n-blk':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l9 16H3z"/><path d="M12 10v4M12 17v.5"/></svg>',
    'n-emp':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c1.2-3.5 4-5 7-5s5.8 1.5 7 5"/></svg>',
    'n-due':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M12 9.5v3l2 1.2"/><path d="M7 6V4.5M17 6V4.5"/></svg>',
    'n-pay':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.5"/></svg>',
    follow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8v4l3 2"/><circle cx="12" cy="12" r="8.5"/></svg>',
    'follow-adm':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8v4l3 2"/><circle cx="12" cy="12" r="8.5"/></svg>',
    'follow-exec':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8v4l3 2"/><circle cx="12" cy="12" r="8.5"/></svg>',
    adm:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 13h6M10 17h6"/></svg>',
    gen:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M3.5 19c.9-3 3-4.5 5.5-4.5s4.6 1.5 5.5 4.5"/><path d="M15 15.2c.6-.2 1.3-.3 2-.3 2 0 3.5 1.2 4 3.6"/></svg>',
    exec:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16"/><path d="M6 20V9l6-5 6 5v11"/><path d="M10 20v-5h4v5"/></svg>',
    'done-adm':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M8.5 12.3l2.4 2.4 4.6-4.9"/></svg>',
    'done-exec':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M8.5 12.3l2.4 2.4 4.6-4.9"/></svg>',
    'b-adm':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 13h6M10 17h6"/></svg>',
    'b-exec':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16"/><path d="M6 20V9l6-5 6 5v11"/><path d="M10 20v-5h4v5"/></svg>'
  };

  /* ====== صفحهٔ دسته‌ها (یک‌سطحی) ======
     بالای صفحه خلاصهٔ فوریت و یک دکمه برای مرور بحرانی‌ها؛ زیرش هر
     بخش (دفتر فنی، اجرایی، اخبار مدیریت) با ردیف‌های ساده که فوری‌ترین
     موردِ هر دسته را هم نشان می‌دهند — بی‌آنکه لازم باشد واردش شوی. */
  function deckLateTxt(x){
    if(!x || x.done) return '';
    const d = deckLateOf(x);
    if(d == null) return '';
    if(d > 0) return toFa(d) + ' روز دیرکرد';
    if(d === 0) return 'موعد امروز';
    if(d >= -NEAR_DUE_DAYS) return faDur(-d) + ' مانده';
    return '';
  }
  let deckHubB = '';
  /* صفحهٔ کارت‌های فعالیت — طراحی تازه: هر بخش و هر دسته رنگ خودش، نوار فوریت، مسئولان و دیرترین مورد */
  const DH4_HUE = {'b-adm':'#6d5bb5', 'b-exec':'#1f8a7e', 'b-mgr':'#3b5bb5', 'k-st':'#2f7fa8', 'k-ct':'#6d5bb5', 'k-lt':'#1f9a8e', 'k-mn':'#c0702a', 'k-ds':'#b5486b', 'k-gen':'#4a63b8', 'k-eng':'#6d5bb5', 'k-pm':'#a33b3b', 'k-ex':'#3f7a52', 'k-pr':'#2a8a86', 'k-miss':'#a33b3b', 'n-stuck':'#c0453a', 'n-due':'#b0631c', 'n-emp':'#6d5bb5', 'n-rv':'#2f7fa8', 'n-blk':'#a35a2a', 'n-pay':'#2f8a5a', 'n-ok':'#3f7a52'};
  const DH4_PAL = ['#2f7fa8', '#6d5bb5', '#1f9a8e', '#c0702a', '#b5486b', '#4a63b8', '#3f7a52'];
  const dh4Hue = g => DH4_HUE[g] || DH4_PAL[Array.from(String(g)).reduce((a, c) => a + c.charCodeAt(0), 0) % DH4_PAL.length];
  function dh4Ppl(arr){
    const cnt = new Map();
    arr.forEach(x => { let w = []; try{ w = deckWhosOf(x); }catch(e){} w.forEach(n => { const k = nameKey(n); const o = cnt.get(k) || {n, c: 0}; o.c++; cnt.set(k, o); }); });
    const L = Array.from(cnt.values()).sort((a, b) => b.c - a.c);
    if(!L.length) return '';
    const one = o => { let im = ''; try{ im = avatarOf(o.n); }catch(e){} let hv = ''; try{ hv = avaVars(o.n); }catch(e){}
      const ini = String(o.n).replace(/^(آقای|خانم|مهندس|دکتر)\s+/, '').trim().charAt(0);
      return '<i class="dh4-p" style="--ah:' + hv + '" title="' + esc(o.n) + ' — ' + toFa(o.c) + ' مورد">' + (im ? '<img src="' + esc(im) + '" alt="">' : esc(ini)) + '</i>'; };
    return '<span class="dh4-ps">' + L.slice(0, 4).map(one).join('') + (L.length > 4 ? '<i class="dh4-p more">+' + toFa(L.length - 4) + '</i>' : '') + '</span>';
  }
  function deckCatsHtml(){
    const me = activeUserName();
    let mineOnly = true; try{ mineOnly = deckMineOnly(); }catch(e){}
    const subsOf = b => deckSubsOf(b).filter(z => !z.doneGrp && !z.virt && deckGrpItems(z.g).length);
    const brs = DECK_BRANCHES.map(b => {
      const subs = subsOf(b.g);
      const all = subs.reduce((a, z) => a.concat(deckGrpItems(z.g)), []);
      return {b, subs, n: all.length, hot: all.filter(x => x.level === 'hot').length, warm: all.filter(x => x.level === 'warm').length};
    }).filter(o => !o.b.mgr || o.n);
    if(!brs.some(o => o.b.g === deckHubB && o.n)){
      const f = brs.find(o => o.hot) || brs.find(o => o.n) || brs[0];
      deckHubB = f ? f.b.g : '';
    }
    const work = deckItems.filter(x => deckIsWork(x) && (!deckWho || deckWhosOf(x).some(n => nameKey(n) === nameKey(deckWho))));
    const hot = work.filter(x => x.level === 'hot').length, warm = work.filter(x => x.level === 'warm').length;
    const cur = brs.find(o => o.b.g === deckHubB);
    const dn = DECK_GROUPS.filter(z => z.doneGrp && z.p === deckHubB && deckGrpItems(z.g).length);
    const dnN = dn.reduce((t, z) => t + deckGrpItems(z.g).length, 0);
    /* طراحی آرام — بخش‌ها یک ردیف سبک بی‌نوار؛ خلاصهٔ فوریت یک خط (فقط «بحرانی» رنگ دارد)؛ کارت‌ها با ته‌رنگ کارت سرآیند
       (هالهٔ رنگ دسته در گوشهٔ بالا)، بی‌عدد بزرگ قرمز و بی‌حاشیهٔ قرمز؛ هر کارت: آیکن، نام، یک خط وضعیت، مسئولان و دیرترین مورد */
    const CHEV = '<i class="dh5-go"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 6l-6 6 6 6"/></svg></i>';
    let h = '<div class="dh5" style="--bh:' + dh4Hue(deckHubB) + '">';
    /* ۱) بخش‌ها */
    h += '<div class="dh5-bs" role="tablist" style="--n:' + brs.length + '">' + brs.map(o =>
        '<button type="button" role="tab" aria-selected="' + (o.b.g === deckHubB) + '" class="dh5-b' + (o.b.g === deckHubB ? ' on' : '') + (o.n ? '' : ' z') + '" data-dh-b="' + o.b.g + '" style="--c:' + dh4Hue(o.b.g) + '">'
        + '<span class="dh5-bic">' + (DECK_CAT_ICON[o.b.g] || '') + '</span>'
        + '<span class="dh5-bt"><b>' + esc(o.b.t) + '</b><small>' + (o.n ? toFa(o.n) + ' مورد' : 'خالی') + (o.hot ? '<em>' + toFa(o.hot) + ' بحرانی</em>' : '') + '</small></span>'
        + '</button>').join('') + '</div>';
    /* ۲) خلاصهٔ فوریت + همه/من */
    const who = !mineOnly
      ? '<span class="dh5-who" role="group" aria-label="نمایش"><button type="button" class="' + (!deckWho ? 'on' : '') + '" data-dh-who="">همه</button>'
        + '<button type="button" class="' + (deckWho && nameKey(deckWho) === nameKey(me) ? 'on' : '') + '" data-dh-who="me">فقط من</button></span>' : '';
    const sm = (cls, n, t) => '<span class="dh5-s ' + cls + '"><i></i><b>' + toFa(n) + '</b> ' + t + '</span>';
    h += '<div class="dh5-sum">'
      + (hot ? '<button type="button" class="dh5-hot" data-dk-cat="x-hot"><i></i><b>' + toFa(hot) + '</b> بحرانی<u>مرور</u></button>' : sm('ok', 0, 'بحرانی'))
      + '<span class="dh5-ss">' + sm('w', warm, 'نزدیک موعد') + sm('o', Math.max(0, work.length - hot - warm), 'در جریان') + sm('d', dnN, 'انجام‌شده') + '</span>'
      + who + '</div>';
    /* ۳) دسته‌های بخش انتخاب‌شده */
    h += '<div class="dh5-sh"><b>' + esc(cur ? cur.b.t : '') + '</b><small>در جریان</small><em>' + toFa(cur ? cur.n : 0) + '</em></div>';
    if(cur && cur.subs.length){
      h += '<div class="dh5-grid dh-box">' + cur.subs.map((z, k) => {
          const arr = deckGrpItems(z.g);
          const nh = arr.filter(y => y.level === 'hot').length, nw = arr.filter(y => y.level === 'warm').length;
          const top = arr[0];
          const lt = z.news ? '' : deckLateTxt(top);
          const sub = top ? (z.news && top.text ? String(top.text).replace(/<[^>]+>/g, '').split(' — ')[0] + ' — ' : '') + String(top.title || '') : '';
          const meta = (nh ? '<em class="h">' + toFa(nh) + ' بحرانی</em>' : nw ? '<em class="w">' + toFa(nw) + (z.news ? ' نیاز به پیگیری' : ' نزدیک موعد') + '</em>' : '<em>' + (z.news ? (/^n-(due|emp|stuck|blk|rv)$/.test(z.g) ? 'در جریان' : 'برای اطلاع') : 'در جریان') + '</em>')
            + '<span>' + toFa(arr.length) + ' مورد</span>';
          return '<button type="button" class="dh5-c' + (nh ? ' hot' : nw ? ' warm' : '') + '" data-dk-cat="' + z.g + '" style="--i:' + k + ';--c:' + dh4Hue(z.g) + '">'
            + '<span class="dh5-ch"><span class="dh5-ic">' + (DECK_CAT_ICON[z.g] || '') + '</span>'
            +   '<span class="dh5-ct"><b>' + esc(z.t) + '</b><small>' + meta + '</small></span>'
            +   dh4Ppl(arr).replace('class="dh4-ps"', 'class="dh4-ps dh5-ps"') + CHEV + '</span>'
            + (sub ? '<span class="dh5-top">' + (lt ? '<em' + (/دیرکرد/.test(lt) ? ' class="h"' : '') + '>' + lt + '</em>' : '') + '<span>' + esc(sub.replace(/\s+/g, ' ').slice(0, 90)) + '</span></span>' : '')
            + '</button>';
        }).join('') + '</div>';
    }else h += '<div class="dh5-empty"><b>در این بخش موردی در جریان نیست</b><small>همه‌چیز مرتب است.</small></div>';
    h += '<div class="dh5-sh done"><b>انجام‌شده</b><small>۴۵ روز گذشته</small><em>' + toFa(dnN) + '</em></div>';
    h += dn.length ? '<div class="dh5-dn">' + dn.map((z, k) => { const arr = deckGrpItems(z.g), top = arr[0];
        return '<button type="button" class="dh5-d" data-dk-cat="' + z.g + '" style="--i:' + k + '"><span class="dh5-dic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>'
          + '<span class="dh5-ct"><b>' + esc(z.t) + '</b><small>' + esc(String((top && top.title) || '').replace(/\s+/g, ' ').slice(0, 80)) + '</small></span>'
          + '<span class="dh5-dn-n">' + toFa(arr.length) + '</span></button>'; }).join('') + '</div>'
      : '<div class="dh5-empty sm">در ۴۵ روز گذشته موردی در این بخش تمام نشده است.</div>';
    return h + '</div>';
  }
  /* انتخاب شخص: به‌جای ردیف بلند کپسول‌ها، یک دکمه که فهرست را
     باز می‌کند. هر مورد ممکن است چند مسئول داشته باشد. */
  function deckPeopleNames(){
    const m = new Map();
    deckGrpAll(deckGrp).forEach(x => deckWhosOf(x).forEach(n => {
      const k = String(n).trim();
      if(k) m.set(k, (m.get(k) || 0) + 1);
    }));
    /* «کارفرما» هم یک ردیف است: مواردی که توپ در زمین کارفرماست.
       همیشه اول فهرست می‌آید تا سریع فیلتر شود. */
    const arr = Array.from(m.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'fa'));
    const ci = arr.findIndex(([n]) => n === 'کارفرما');
    if(ci > 0){ const row = arr.splice(ci, 1)[0]; arr.unshift(row); }
    return arr;
  }
  function deckPeopleHtml(){
    if(deckMineOnly()) return '';
    const names = deckPeopleNames();
    if(!names.length) return '';
    /* فهرست افراد افقی و درجا باز می‌شود (نه کشوی شناور)، چون نوار
       بالای کارت‌ها اسکرول افقی دارد و کشو زیرش بریده می‌شد و انتخاب
       ممکن نبود. */
    return '<div class="dk-pwrap">'
      + '<button type="button" class="dk-pbtn' + (deckWho ? ' on' : '') + '" data-dk-popen="1" title="' + (deckWho ? esc(deckWho) : 'فیلتر بر اساس شخص') + '" aria-label="فیلتر بر اساس شخص">'
      +   (deckWho ? avatarHtml(deckWho, '', true)
          : '<svg class="dk-pic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.3"/><path d="M3 19.5a6 6 0 0112 0"/><path d="M16 4.6a3.3 3.3 0 010 6.6M18 13.8a6 6 0 013 5.7"/></svg>')
      +   '<span>' + (deckWho ? esc(deckWho) : 'همهٔ افراد') + '</span>'
      +   '</button>'
      + '<div class="dk-prow-wrap" hidden id="deckPeopleWrap">'
      + '<button type="button" class="dk-parrow r" data-dk-pscroll="1" aria-label="راست">›</button>'
      + '<div class="dk-prow-h" id="deckPeople">'
      +   '<button type="button" class="dk-pchip' + (deckWho ? '' : ' on') + '" data-dk-who="">'
      +     '<span class="dk-pico">👥</span><span>همه</span>'
      +     '<em>' + toFa(deckGrpAll(deckGrp).length) + '</em></button>'
      +   names.map(([n, c]) => '<button type="button" class="dk-pchip'
          + (nameKey(deckWho) === nameKey(n) ? ' on' : '') + '" data-dk-who="' + esc(n) + '">'
          + avatarHtml(n, '', true) + '<span>' + esc(n) + '</span>'
          + '<em>' + toFa(c) + '</em></button>').join('')
      + '</div>'
      + '<button type="button" class="dk-parrow l" data-dk-pscroll="-1" aria-label="چپ">‹</button>'
      + '</div></div>';
  }
  function deckTabsHtml(){
    /* دستهٔ خالی بج نمی‌گیرد. اگر فقط یک دسته پر باشد، ردیف بج‌ها
       هم لازم نیست. */
    const bnow = deckBranch || deckBranchOf(deckGrp);
    const full = deckSubsOf(bnow).filter(z => deckGrpAll(z.g).length);
    if(full.length < 2) return '';
    return full.map(z => {
      const arr = deckGrpAll(z.g);
      /* برچسب کوتاه در نوار تکه‌ای؛ نام کامل در راهنما */
      const sh = ({'k-st':'صورت وضعیت', 'k-ct':'قرارداد', 'k-lt':'نامه', 'k-mn':'صورتجلسه',
                   'k-gen':'ابلاغ', 'k-eng':'طراحی', 'k-pm':'مجوز', 'k-ex':'فعالیت', 'k-ds':'طراحی', 'k-pr':'تدارکات', 'k-miss':'گزارش', 'done-adm':'تمام‌شده',
                   'done-exec':'تمام‌شده', 'n-stuck':'ردشده', 'n-due':'منتظر پرداخت', 'n-emp':'کارفرما', 'n-rv':'بررسی',
                   'n-blk':'موانع', 'n-pay':'پرداخت‌ها', 'n-ok':'تأییدها'})[z.g] || z.t;
      const nh = arr.filter(y => y.level === 'hot').length, dn = /^done-/.test(z.g);
      return '<button type="button" class="dk-tab dk4' + (z.g === deckGrp ? ' on' : '') + (nh ? ' hot' : '') + (dn ? ' dn' : '')
        + '" data-dk-tab="' + z.g + '" title="' + esc(z.t) + (nh ? ' — ' + toFa(nh) + ' بحرانی' : '') + '" style="--c:' + (dn ? '#2f8a5a' : dh4Hue(z.g)) + '">'
        + '<i class="dk4-ic">' + (DECK_CAT_ICON[z.g] || '') + '</i>' + esc(sh) + '<span>' + toFa(arr.length) + '</span></button>';
    }).join('');
  }
  function deckRowHtml(x, i){
    const kind = deckKindOf(x);
    const row = deckRowOf(x, kind);
    const m = x.cat === 'missing' ? DECK_META.missing
      : {t: (DECK_GROUPS.find(z => z.g === x.grp) || {}).t || (DECK_META[x.cat] || {}).t || 'مورد'};
    let days = null;
    if(row){
      const d1 = (kind === 'task') ? daysSince(pick(row,T.due))
               : (kind === 'minute') ? daysSince(pick(row,AD.mDate))
               : daysSince(pick(row,AD.due));
      if(d1 != null && d1 > 0) days = d1;
      else if(kind !== 'task' && kind !== 'minute'){
        const rv = rvInternalDays(row);
        if(rv != null && rv > 0) days = rv;
      }
    }
    const lvl = x.level === 'hot' ? 'hot' : (x.level === 'warm' ? 'warm' : 'calm');
    return '<button type="button" class="dk-row ' + lvl + '" data-dk-open="' + i + '" '
      + 'style="animation-delay:' + (i * 55) + 'ms">'
      + '<span class="dk-rdot"></span>'
      + '<span class="dk-rbody">'
      +   '<span class="dk-rtop">'
      +     '<span class="dk-rkind">' + esc(m.t) + '</span>'
      +     ((x.level === 'hot' && (x.side === 'employer' || x.who === 'کارفرما'))
              ? '<span class="dk-rlvl emp">بحرانی کارفرما</span>'
            : x.level === 'hot' ? '<span class="dk-rlvl">بحرانی</span>'
            : (x.level === 'warm' ? '<span class="dk-rlvl warm">نزدیک موعد</span>' : ''))
      +     (x.role ? '<span class="dk-rrole">' + esc(x.role) + '</span>' : '')
      +     (deckWhosOf(x).length
              ? '<span class="dk-rwho">' + esc(deckWhosOf(x).join('، ')) + '</span>' : '')
      +   '</span>'
      +   '<b class="dk-rtitle">' + esc(x.title || 'مورد باز') + '</b>'
      +   (x.text ? '<span class="dk-rtext">' + esc(String(x.text).slice(0, 90)) + '</span>' : '')
      + '</span>'
      + (days != null ? '<span class="dk-rdays"><b>' + toFa(days) + '</b><u>روز</u></span>' : '')
      + '<span class="dk-rgo">دیدن</span>'
      + '</button>';
  }

  function deckSetMode(mode){
    const bg = document.getElementById('deckModal');
    if(!bg) return;
    deckMode = mode;
    bg.classList.toggle('cats-mode', mode === 'cats');
    bg.classList.toggle('list-mode', mode === 'list');
  }
  function deckShowCats(quiet){
    const box = document.getElementById('deckCats');
    if(box){
      /* تازه‌سازی پس‌زمینه: اگر چیزی عوض نشده دست نمی‌خورد، و اگر
         عوض شده بی‌انیمیشن جایگزین می‌شود — پیش‌تر هر بار رسیدن داده
         همهٔ کپسول‌ها را از نو با حرکت ورود می‌کشید و صفحه می‌پرید. */
      const html = deckCatsHtml();
      if(!(quiet && box.__html === html)){
        box.classList.toggle('dk-still', !!quiet);
        box.innerHTML = html;
        box.__html = html;
      }
    }
    deckSetMode('cats');
    const bg = document.getElementById('deckModal');
    if(bg) bg.classList.remove('sub-mode');
    const pos = document.getElementById('deckPos');
    if(pos) pos.textContent = '';
  }
  function deckShowList(g, quiet){
    deckGrp = g || deckGrp || 'k-st';
    deckView = deckGrpItems(deckGrp);
    const lst = document.getElementById('deckList');
    if(lst){
      const meta = DECK_GROUPS.find(z => z.g === deckGrp) || {t:''};
      let body;
      if(!deckView.length) body = '<div class="dk-empty">در این دسته موردی نیست.</div>';
      else if(deckMineOnly()) body = deckView.map((x, i) => deckRowHtml(x, i)).join('');
      else{
        /* ادمین و مدیریت: همان فهرست، ولی به تفکیک افراد */
        const byWho = new Map();
        deckView.forEach((x, i) => {
          const w = String(x.who || 'بدون مسئول').trim() || 'بدون مسئول';
          if(!byWho.has(w)) byWho.set(w, []);
          byWho.get(w).push(i);
        });
        const order = Array.from(byWho.entries()).sort((a, b) => {
          const hot = k => deckView[k].level === 'hot' ? 1 : 0;
          return b[1].reduce((t, k) => t + hot(k), 0) - a[1].reduce((t, k) => t + hot(k), 0)
              || b[1].length - a[1].length;
        });
        body = order.map(([w, idxs]) => {
          const hot = idxs.filter(k => deckView[k].level === 'hot').length;
          return '<div class="dk-phd">'
            + avatarHtml(w === 'بدون مسئول' ? '' : w, '', true)
            + '<b>' + esc(w) + '</b>'
            + '<span class="dk-ghn">' + toFa(idxs.length) + ' مورد</span>'
            + (hot ? '<span class="dk-ghh">' + toFa(hot) + ' بحرانی</span>' : '')
            + '</div>'
            + idxs.map(k => deckRowHtml(deckView[k], k)).join('');
        }).join('');
      }
      const lhtml = '<div class="dk-ghd"><b>' + esc(meta.t) + '</b>'
        + '<span class="dk-ghn">' + toFa(deckView.length) + ' مورد</span></div>' + body;
      if(quiet && lst.__html === lhtml){ deckSetMode('list'); return; }
      lst.classList.toggle('dk-still', !!quiet);
      lst.innerHTML = lhtml; lst.__html = lhtml;
      deckSel = 0;
      const first = lst.querySelector('.dk-row');
      if(first) first.classList.add('sel');
    }
    deckSetMode('list');
    const pos = document.getElementById('deckPos');
    if(pos) pos.textContent = toFa(deckView.length) + ' مورد';
  }
  function deckBuildCards(){
    const wrap = document.getElementById('deckTrack');
    const dots = document.getElementById('deckDots');
    const tabs = document.getElementById('deckTabs');
    if(tabs){
      const th = deckTabsHtml();
      tabs.innerHTML = (th ? '<div class="dk-seg">' + th + '</div>' : ('<div class="dk-seg solo"><span class="dk-segt">' + esc((DECK_GROUPS.find(z => z.g === deckGrp) || {}).t || '') + '<i>' + toFa(deckView.length) + '</i></span></div>')) + deckPeopleHtml();
      const on = tabs.querySelector('.dk-tab.on');
      const sg = tabs.querySelector('.dk-seg');
      /* لبهٔ محو فقط وقتی هنوز تکه‌ای پنهان مانده */
      const ovf = () => { if(!sg) return; const mx = sg.scrollWidth - sg.clientWidth; sg.classList.toggle('ovf', mx > 4); sg.classList.toggle('at-end', Math.abs(sg.scrollLeft) >= mx - 4); };
      if(sg) sg.addEventListener('scroll', ovf, {passive:true});
      requestAnimationFrame(() => { try{ if(on) on.scrollIntoView({block:'nearest', inline:'center'}); }catch(e){} ovf(); });
    }
    if(!wrap) return;
    const n = deckView.length;
    /* فقط کارت‌های نزدیک ساخته می‌شوند؛ بقیه قالب خالی‌اند و هنگام
       رسیدن پر می‌شوند. با ۳۰ کارتِ سنگین، کشیدن چپ و راست کند بود. */
    /* مجازی: فقط پنجره‌ای ۵تایی از کارت‌ها در صفحه است (با ۵۰۰ کارت، هر ورق ۲۰۰ms طول می‌کشید) */
    wrap.innerHTML = n
      ? ''
      : '<article class="dk-card calm"><h3 class="dk-title">موردی در این دسته نیست</h3>'
        + '<div class="dk-acts"><button type="button" class="mini go" data-dk-cats="1">دسته‌ها</button></div></article>';
    /* تا ۱۲ مورد: یک تکه برای هر کارت. بیشتر از آن تکه‌ها ریز و خالی‌نما
       می‌شدند؛ پس یک نوار پیوسته که تا کارتِ جاری پر می‌شود */
    if(dots){
      dots.classList.toggle('bar', n > 12);
      dots.innerHTML = n > 12
        ? '<span class="dk-pbar"><b style="width:' + (100 / n).toFixed(2) + '%"></b></span>'
        : (n > 1 ? deckView.map((x, i) => '<i class="' + (i === 0 ? 'on ' : '')
            + (x.level === 'hot' ? 'hot' : '') + '" data-dk-dot="' + i + '"></i>').join('') : '');
    }
  }
  function deckShowCards(i, g, quiet){
    if(g && g !== deckGrp){ deckGrp = g; }
    deckView = deckGrpItems(deckGrp);
    if(!deckView.length && deckWho){
      // این شخص در این دسته موردی ندارد: نخستین دستهٔ پرِ خودش
      const inB = deckSubsOf(deckBranch || deckBranchOf(deckGrp)).map(z => z.g);
      const alt = inB.concat(DECK_GROUPS.map(z => z.g))
        .find(g2 => deckGrpItems(g2).length);
      if(alt){ deckGrp = alt; deckView = deckGrpItems(alt); }
    }
    deckSetMode('cards');
    deckBuildCards();
    /* بعد از عوض شدن نما، عرض کارت‌ها تازه محاسبه می‌شود؛ پس پرش
       را به فریم بعد می‌سپاریم، وگرنه همیشه روی کارت اول می‌ماند —
       همان دلیلی که «دیدن مورد» بی‌اثر به نظر می‌رسید. */
    const target = Math.max(0, Math.min(deckView.length - 1, i || 0));
    deckIdx = target;
    deckFillAround(target);
    if(quiet){ deckQuiet = true; requestAnimationFrame(() => { deckGo(target); deckQuiet = false; }); }
    else requestAnimationFrame(() => { deckGo(target); });
  }
  let deckQuiet = false;

  function deckRender(){
    /* اول دو دستهٔ اصلی؛ با کلیک، زیردسته‌ها و بعد کارت‌ها */
    deckBranch = '';
    if(!DECK_GROUPS.some(z => z.g === deckGrp))
      deckGrp = (DECK_GROUPS.find(z => deckGrpAll(z.g).length) || DECK_GROUPS[0]).g;
    deckView = deckGrpItems(deckGrp);
    deckIdx = 0;
    deckShowCats();
  }
  /* دکمه‌های ‹ › : وقتی جای رفتن نیست، خاموش می‌شوند */
  function deckArrowState(){
    const lst = document.getElementById('deckPeople');
    const wrap = document.getElementById('deckPeopleWrap');
    if(!lst || !wrap) return;
    const max = lst.scrollWidth - lst.clientWidth;
    const pos = Math.abs(lst.scrollLeft);
    const need = max > 4;
    wrap.querySelectorAll('.dk-parrow').forEach(a => { a.hidden = !need; });
    const r = wrap.querySelector('.dk-parrow.r');
    const l = wrap.querySelector('.dk-parrow.l');
    if(r) r.disabled = pos <= 2;
    if(l) l.disabled = pos >= max - 2;
  }
  function deckSyncDots(){
    const dots = document.getElementById('deckDots');
    if(dots){
      const pb = dots.querySelector('.dk-pbar b');
      if(pb) pb.style.width = (((deckIdx + 1) / Math.max(1, deckView.length)) * 100).toFixed(2) + '%';
      else Array.from(dots.children).forEach((d, i) => d.classList.toggle('on', i === deckIdx));
    }
    const cnt = document.getElementById('deckPos');
    if(cnt && deckMode === 'cards'){
      /* به‌جای شمارنده، نشان شدتِ همین مورد */
      /* شمارندهٔ ساده به‌جای علامت تعجب و ستاره */
      cnt.textContent = deckView.length ? toFa(deckIdx + 1) + ' از ' + toFa(deckView.length) : '';
    }
  }
  /* کارت‌های i-1 تا i+1 را پر می‌کند و دورترها را خالی می‌کند */
  const DK_W = 2;
  function deckHolderHtml(k){ const x = deckView[k] || {};
    return '<article class="dk-card holder ' + (x.level === 'hot' ? 'hot' : (x.level === 'warm' ? 'warm' : 'calm'))
      + '" data-dk="' + k + '" data-dk-lazy="1"><div class="dk-skel"><b>' + esc(x.title || '') + '</b><span>در حال آماده‌سازی…</span></div></article>'; }
  function deckEl(i){ const t = document.getElementById('deckTrack'); return t ? t.querySelector(':scope > [data-dk="' + i + '"]') : null; }
  /* پنجره را دور i می‌چیند: کارت‌های موجود (پرشده) نگه داشته می‌شوند، بقیه قالب سبک */
  function deckWindow(i){
    const track = document.getElementById('deckTrack'); if(!track) return;
    const n = deckView.length; if(!n) return;
    const a = Math.max(0, i - DK_W), b = Math.min(n - 1, i + DK_W);
    const keep = new Map(); Array.from(track.children).forEach(c => { const k = +c.dataset.dk; if(c.dataset.dk != null && k >= a && k <= b) keep.set(k, c); else c.remove(); });
    let prev = null;
    for(let k = a; k <= b; k++){
      let el = keep.get(k);
      if(!el){ const tmp = document.createElement('div'); tmp.innerHTML = deckHolderHtml(k); el = tmp.firstChild; }
      if(prev){ if(prev.nextSibling !== el) prev.after(el); } else if(track.firstChild !== el) track.prepend(el);
      prev = el;
    }
    /* حذف کارت‌های پیشین جای نوار را جابه‌جا می‌کند؛ کارت جاری بی‌حرکت سر جایش برمی‌گردد */
    const cur = track.querySelector(':scope > [data-dk="' + i + '"]'); if(cur){ const r = track.getBoundingClientRect(), c = cur.getBoundingClientRect(); const dx = (c.left + c.width / 2) - (r.left + r.width / 2); if(Math.abs(dx) > 2){ const sn = track.style.scrollSnapType, sb = track.style.scrollBehavior; track.style.scrollSnapType = 'none'; track.style.scrollBehavior = 'auto'; cur.scrollIntoView({behavior:'instant', block:'nearest', inline:'center'}); track.style.scrollSnapType = sn; track.style.scrollBehavior = sb; } }
  }
  function deckFillAround(i){
    deckWindow(i);
    for(let k = i - 1; k <= i + 1; k++) if(k >= 0 && k < deckView.length) deckFillOne(k);
  }
  function deckGo(i){
    const track = document.getElementById('deckTrack');
    if(!track || !deckView.length) return;
    deckIdx = Math.max(0, Math.min(deckView.length - 1, i));
    /* کارتی که از قبل (به‌عنوان همسایه) ساخته و دیده شده، دوباره
       حرکت ورود نمی‌گیرد؛ همین حرکتِ تکراری هنگام ورق زدن پرش داشت. */
    deckWindow(deckIdx);
    const was = deckEl(deckIdx);
    const fresh0 = !(was && was.dataset.dkFilled === '1');
    /* فقط کارت جاری همین الان ساخته می‌شود؛ همسایه‌ها وقتی مرورگر بیکار شد (ورق زدن روی دستگاه ضعیف کند بود) */
    deckFillOne(deckIdx);
    clearTimeout(deckFillT); const want = deckIdx;
    deckFillT = setTimeout(() => { const run = () => { if(deckIdx === want) deckFillAround(want); }; if(window.requestIdleCallback) requestIdleCallback(run, {timeout: 600}); else run(); }, 260);
    const card = deckEl(deckIdx);
    if(card){
      /* در چیدمان راست‌به‌چپ، scrollLeft منفی است و محاسبهٔ دستی کار
         نمی‌کرد؛ خودِ مرورگر کارت را وسط می‌آورد. پرش مستقیم + یک محو کوتاه (اسکرول نرم کل نوار سنگین بود) */
      try{ card.scrollIntoView({behavior: 'instant', block:'nearest', inline:'center'}); }
      catch(e){ track.scrollLeft = card.offsetLeft - track.offsetLeft; }
      if(!deckQuiet) deckAnimate(card, fresh0);
    }
    deckSyncDots();
  }
  /* هر بار که کارت عوض می‌شود، اجزایش پشت سر هم می‌آیند */
  /* یک محو کوتاه روی خود کارت */
  function deckAnimate(card){
    if(!card) return;
    card.classList.remove('dk-in'); requestAnimationFrame(() => card.classList.add('dk-in'));
  }
  let deckFillT = 0;
  function deckFillOne(i){
    const track = document.getElementById('deckTrack'); if(!track) return;
    const el = deckEl(i); if(!el || el.dataset.dkFilled === '1') return;
    const tmp = document.createElement('div'); tmp.innerHTML = deckCardHtml(deckView[i], i, deckView.length);
    const fresh = tmp.firstElementChild; if(!fresh) return; fresh.dataset.dkFilled = '1'; el.replaceWith(fresh);
  }
  /* کارت باز همین حالا از دادهٔ تازه دوباره ساخته می‌شود (بی‌بارگذاری دوباره) */
  window.deckRefill = () => { try{ const dm = document.getElementById('deckModal'); if(!dm || dm.hidden) return; const el = deckEl(deckIdx); if(!el) return; el.dataset.dkFilled = '0'; deckFillOne(deckIdx); }catch(e){} };
  function deckMarkSeenToday(){
    try{ localStorage.setItem(DECK_SEEN_KEY, todayShamsi()); }catch(e){}
  }
  /* چرخش خودکار: اگر کاربر کاری نکند، هر ۹ ثانیه کارت بعدی */
  let deckTimer = null, deckPausedAt = 0;
  function deckTouch(){ deckPausedAt = Date.now(); }
  function deckAutoStart(){
    clearInterval(deckTimer);
    deckTimer = setInterval(() => {
      const bg = document.getElementById('deckModal');
      if(!bg || bg.hidden) return;
      if(deckMode !== 'cards') return;
      if(Date.now() - deckPausedAt < 9000) return;
      if(document.activeElement && document.activeElement.classList
         && document.activeElement.classList.contains('dk-cmin')) return;
      if(deckIdx >= deckItems.length - 1) return;   // روی آخرین کارت می‌ایستد
      deckGo(deckIdx + 1);
    }, 9000);
  }
  /* داده‌های لازم کارت‌ها را یک‌جا می‌آورد.؛ برای همین بعد از چند بار باز و
     بسته کردن «ظاهر» می‌شدند. */
  let deckLoading = false;
  /* مسیر سریع: یک درخواستِ بستهٔ روز کافی است.
     loadTasks و loadAdmin کارهای اضافه دارند (ادغام ستون‌های بررسی،
     کشیدن دوبارهٔ برگه‌ها) و همان‌ها «موارد اجرایی» را کند می‌کردند. */
  async function deckPrime(){
    /* موانع و بستهٔ اصلی هم‌زمان */
    const blP = loadTaskBlockers().catch(() => {});
    const needT = !(tasksAll || []).length;
    const needA = !(adminAll || []).length;
    if(!needT && !needA){ await blP; return; }
    let b = null;
    try{ b = await fetchBundle(normDate(dateInput.value) || todayShamsi()); }catch(e){ return; }
    finally{ blP.then(() => { try{ homeSoon(); }catch(e){} }); }
    if(!b) return;
    if(needT){
      let all = Array.isArray(b.tasks) ? b.tasks.slice() : [];
      try{ all = all.concat(adminAsTasks(b.admin) || []); }catch(e){}
      if(all.length){
        tasksAll = all;
        if(!lastTasks || !lastTasks.all) lastTasks = {all: all};
      }
    }
    if(needA && b.admin){
      const out = [];
      [['statements','statement'],['contracts','contract'],
       ['minutes','minute'],['letters','letter'],['designs','design']].forEach(([k, kind]) => {
        (b.admin[k] || []).forEach(row => {
          const x = {kind: kind, row: row}; if(!docRowOk(x)) return;
          out.push(x);
          try{ const id = pick(row,AD.id); if(id) rowMap.setK(kind, id, row); }catch(e){}
        });
      });
      if(out.length) adminAll = out.filter(docRowOk);
    }
  }
  async function deckEnsureData(){
    if(deckLoading) return;
    deckLoading = true;
    try{ await Promise.all([deckPrime(), deckMineOnly() ? null : dkIssLoad()]); }catch(e){}
    /* نظرها برای نمایش اولیه لازم نیستند؛ بعد از ساخت کارت‌ها می‌آیند
       و اگر همین حالا در حافظه هستند، دوباره درخواست نمی‌شود. */
    try{
      if(typeof loadComments === 'function'
         && (!commentCache.rows || !commentCache.rows.length)) loadComments(false);
    }catch(e){}
    deckLoading = false;
    const bg = document.getElementById('deckModal');
    if(bg && !bg.hidden){
      const mode = deckMode, g = deckGrp, keep = deckIdx;
      const sig = arr => (arr || []).map(x => x.fid + ':' + x.level).join('|');
      const before = sig(deckView);
      deckItems = deckBuild(true);
      if(mode === 'cards'){
        /* کارت‌ها فقط وقتی از نو ساخته می‌شوند که فهرستشان واقعاً عوض شده */
        if(sig(deckGrpItems(g)) !== before){
          const cur = deckView[keep] && deckView[keep].fid;
          deckShowCards(keep, g, true);
          const k2 = cur ? deckView.findIndex(x => x.fid === cur) : -1;
          if(k2 > 0 && k2 !== deckIdx) deckGo(k2);
        }
      }
      else if(mode === 'list'){ deckShowList(g, true); }
      else if(deckWantCards && deckStartCards()){ /* داده رسید: مستقیم اسلاید */ }
      else deckShowCats(true);
      deckWantCards = false;
    }
  }
  /* کارت‌ها از همان اول اسلایدی باز می‌شوند (نه صفحهٔ فهرست دسته‌ها)، روی نخستین دستهٔ کارِ باز */
  let deckWantCards = false;
  function deckStartCards(){
    const z = DECK_GROUPS.find(z0 => !z0.news && !z0.doneGrp && !z0.virt && deckGrpItems(z0.g).length)
      || DECK_GROUPS.find(z0 => !z0.virt && deckGrpItems(z0.g).length);
    if(!z) return false;
    deckBranch = deckBranchOf(z.g);
    deckShowCards(0, z.g, true);
    return true;
  }
  function openDeck(cats){
    const bg = document.getElementById('deckModal');
    if(!bg) return;
    /* اگر در برگهٔ فعالیت شخصی انتخاب شده، کارت‌ها همان شخص را
       نشان می‌دهند، نه همهٔ افراد را. */
    try{
      const pt = document.getElementById('panelTasks');
      const tw = (document.getElementById('taskWho') || {}).value;
      if(pt && !pt.hidden && tw && String(tw).trim()) deckWho = String(tw).trim();
    }catch(e){}
    if(!deckWho && deckMineFirst() && !deckMineOnly()) deckWho = activeUserName();
    deckItems = deckBuild(true);
    deckRender();
    deckWantCards = false;
    deckEnsureData();
    bg.hidden = false;
    document.body.style.overflow = 'hidden';
    deckMarkSeenToday();
    deckBadge();
    deckTouch();
    deckAutoStart();
  }
  /* باز کردن کارت‌ها روی کارتِ یک مورد مشخص (از اعلان‌ها). اگر مورد در
     کارت‌ها نیست (بسته شده، یا مال شخص دیگری است)، false برمی‌گرداند تا
     همان مسیر قدیمی «رفتن به مورد» اجرا شود. */
  function deckOpenAt(kind, id){
    id = String(id || '');
    if(!id || id === 'general') return false;
    try{ if(KIND_LABEL[kind] && window.sbRecent){ const r = admRowById(id, kind); if(r){ const t = ['عنوان قرارداد', 'نام قرارداد', 'موضوع نامه', 'عنوان مدرک', 'شرح بند', 'موضوع صورتجلسه'].map(k2 => exact(r, k2)).find(Boolean) || '';
      const no = exact(r, 'شماره صورت وضعیت') || exact(r, 'شماره قرارداد') || exact(r, 'شماره نامه') || exact(r, 'شماره مدرک') || '';
      window.sbRecent({t: 'd', k: kind, id, l: (kind === 'statement' && no ? 'ص.و ' + window.noFa(no) + ' — ' : '') + (t || window.noFa(no) || KIND_LABEL[kind])}); } } }catch(e){}
    let items = [];
    try{ deckReindex(); items = deckBuild() || []; }catch(e){ return false; }
    const meta = new Map(DECK_GROUPS.map(z => [z.g, z]));
    /* نوع هم باید بخواند؛ وگرنه صورت وضعیت ۱۲ کارت نامه یا فعالیت ۱۲ را باز می‌کرد */
    const kOk = x => { if(!kind) return true; let k = ''; try{ k = deckKindOf(x); }catch(e){} return !k || k === kind; };
    const hasId = x => (String((x.goto && x.goto.id) || '') === id && kOk(x))
      || (kind === 'task' && ((x.genRows || []).some(r => String(r) === id)
      || (x.genAll || []).some(r => r && String(r.id) === id)));
    /* کارِ باز اول، بعد خبرها، بعد تمام‌شده‌ها */
    const rk = x => { const m = meta.get(x.grp) || {}; return m.doneGrp ? 2 : (m.news ? 1 : 0); };
    const hit = items.filter(hasId).sort((a, b) => rk(a) - rk(b))[0];
    if(!hit) return false;
    deckWho = '';
    openDeck(false);
    deckBranch = deckBranchOf(hit.grp);
    deckGrp = hit.grp;
    const view = deckGrpItems(hit.grp);
    /* مورد در فهرست این دسته نیست (فیلتر شده): پیش‌تر کارت اول اشتباه باز می‌شد؛ حالا خود سند در صفحهٔ اسناد باز می‌شود */
    const k = view.findIndex(x => x.fid === hit.fid || hasId(x));
    if(k < 0){ try{ closeDeck(); }catch(e){} return false; }
    deckShowCards(k, hit.grp);
    return true;
  }
  window.deckOpenAt = deckOpenAt;
  function closeDeck(){
    const bg = document.getElementById('deckModal');
    if(!bg) return;
    document.documentElement.classList.remove('deck-over-pf');
    clearInterval(deckTimer);
    bg.hidden = true;
    document.body.style.overflow = '';
    deckBadge();
    /* کارت از فهرست اعلان‌ها باز شده بود: با بستنش، اعلان‌ها همان‌جا که بودید دوباره باز می‌شوند */
    try{ const r = window.__notifRet; window.__notifRet = null;
      if(r && r.until > Date.now()){ window.__notifRetNow = r; setTimeout(() => { const bb = document.getElementById('bellBtn'); if(bb) bb.click(); }, 80); } }catch(e){}
  }
  /* بازخورد کوتاه روی خود دکمه */
  function deckDone(btn, txt){
    const old = btn.textContent;
    btn.classList.add('ok');
    btn.textContent = '✓ ' + txt;
    setTimeout(() => { btn.classList.remove('ok'); btn.textContent = old; }, 1600);
  }
  /* دکمهٔ انتخاب‌شده در همان گروه روشن می‌ماند */
  function dkMarkOn(btn){
    const g = btn.closest('.dk-gbtns');
    if(g) Array.from(g.children).forEach(b2 => b2.classList.toggle('on', b2 === btn));
  }
  function deckBadge(){
    const el = document.getElementById('deckCount');
    if(!el) return;
    /* عدد نمی‌نویسیم؛ فقط اگر مورد بحرانی هست، علامت تعجب */
    let n = 0;
    try{ n = deckBuild().filter(x => x.level === 'hot').length; }catch(e){}
    /* علامت روی آیکن کارت‌ها برداشته شد؛ بحرانی‌ها در خود کارت‌ها و خانه پیداست */
    /* شمارنده: تعداد کارت‌های خود شخص (یا همه برای مدیران)؛ بعد از اولین باز کردن در روز پنهان می‌شود */
    let seen = ''; try{ seen = localStorage.getItem(DECK_SEEN_KEY) || ''; }catch(e){}
    let cnt = 0; try{ const me = nameKey(activeUserName()); const L = deckBuild() || [];
      /* برای همه: فقط کارهای باز خود شخص (دستش است، مسئولش است یا در بررسی‌اش است) */
      const meta = new Map(DECK_GROUPS.map(g => [g.g, g]));
      cnt = L.filter(x => { const m = meta.get(x.grp) || {}; if(m.news || m.doneGrp) return false;
        return [].concat(x.whos || [], x.who || [], x.owner || [], x.avatars || []).some(w => w && nameKey(w) === me); }).length; }catch(e){}
    const show = cnt > 0 && seen !== todayShamsi();
    el.hidden = !show; if(show) el.textContent = cnt > 99 ? '۹۹+' : toFa(cnt);
    el.parentNode && (el.parentNode.title = n ? 'کارت‌های فعالیت — ' + toFa(n) + ' مورد بحرانی' : 'کارت‌های فعالیت');
  }
  /* کاربرانی که مدیر نیستند، کارت‌ها را اول با کارهای خودشان می‌بینند */
  function deckMineFirst(){
    try{ if(isAdminUser()) return false; }catch(e){}
    try{ return !can('deck.allFirst'); }catch(e){ return true; }
  }
  /* یک بار در هر روز، پس از بالا آمدن اطلاعات، خودش باز می‌شود */
  /* ترجیحات «شروع کار»: صفحهٔ آغاز و کارت‌های روزانه. بعد از ورود و
     رسیدن داده، فقط یک بار. */
  (function upStartup(){
    let tries = 0, tabDone = false;
    const tick = () => {
      tries++;
      const who = (typeof activeUserName === 'function') && activeUserName();
      const ix = document.documentElement.classList.contains('ix-open');
      if(who && !ix && !tabDone){
        tabDone = true;
        try{
          const st = window.upref ? window.upref('start') : 'home';
          const ph = document.getElementById('panelHome');
          if(st && st !== 'home' && ph && !ph.hidden) switchTab(st);
        }catch(e){}
      }
      const ready = (adminAll || []).length || (tasksAll || []).length;
      if(tabDone && ready){
        try{ if(window.upref && window.upref('deck')) setTimeout(deckAutoOpen, 600); }catch(e){}
        return;
      }
      if(tries < 60) setTimeout(tick, 500);
    };
    setTimeout(tick, 900);
  })();
  async function deckAutoOpen(){
    let last = '';
    try{ last = localStorage.getItem(DECK_SEEN_KEY) || ''; }catch(e){}
    if(last === todayShamsi()) { deckBadge(); return; }
    if(!activeUserName()){ return; }
    const items = deckBuild();
    if(!items.length){ deckBadge(); return; }
    openDeck();
  }

  (function deckInit(){
    const bg = document.createElement('div');
    bg.className = 'modal-bg dk-bg';
    bg.id = 'deckModal';
    bg.hidden = true;
    bg.innerHTML = '<div class="modal dk-modal" role="dialog" aria-modal="true" aria-label="کارت‌های فعالیت">'
      + '<div class="dk-head">'
      +   '<span class="dk-hic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="3.5" width="13" height="15" rx="2.6" opacity=".45"/><rect x="4" y="6" width="13" height="15" rx="2.6" fill="var(--surface)"/><path d="M7.5 11h6M7.5 14.5h4"/></svg></span>'
      /* نوار پایین در نمای کارت‌ها حذف شد؛ «دسته‌ها» = فلش برگشت سربرگ، «فهرستی» = آیکن کنار بستن، قبلی/بعدی دو طرف شمارنده (کارت با کشیدن هم عوض می‌شود)؛ «دیدن مورد» همان آیکن گوشهٔ کارت است */
      +   '<button type="button" class="dk-hb dk-hback" data-dk-cats="1" aria-label="دسته‌ها" title="دسته‌ها"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button>'
      +   '<span class="dk-htx"><b>کارت‌های فعالیت</b><span class="dk-hnav"><button type="button" class="dk-hn" data-dk-prev="1" aria-label="قبلی" title="قبلی"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button><span class="dk-pos" id="deckPos"></span><button type="button" class="dk-hn" data-dk-next="1" aria-label="بعدی" title="بعدی"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></button></span></span>'
      +   '<button type="button" class="dk-hb dk-hlist" data-dk-list="1" aria-label="نمای فهرستی" title="نمای فهرستی"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/></svg></button>'
      +   '<button type="button" class="x" data-dk-close="1" aria-label="بستن"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'
      + '</div>'
      + '<div class="dk-cats" id="deckCats"></div>'
      + '<div class="dk-tabs" id="deckTabs"></div>'
      + '<div class="dk-dots" id="deckDots"></div>'
      + '<div class="dk-list" id="deckList"></div>'
      + '<div class="dk-track" id="deckTrack"></div>'
      + '<div class="dk-foot">'
      +   '<button type="button" class="mini go dk-open" data-dk-opensel="1">دیدن مورد</button>'
      +   '<button type="button" class="mini dk-catsbtn" data-dk-cats="1">دسته‌ها</button>'
      +   '<button type="button" class="mini dk-back" data-dk-list="1">دیدن فهرستی</button>'
      +   '<button type="button" class="mini dk-cardsbtn" data-dk-cardsback="1">بازگشت به کارت‌ها</button>'
      +   '<span class="dk-nav">'
      +     '<button type="button" class="dk-arrow" data-dk-prev="1" aria-label="قبلی" title="قبلی"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button>'
      +     '<button type="button" class="dk-arrow" data-dk-next="1" aria-label="بعدی" title="بعدی"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></button>'
      +   '</span>'
      +   '<button type="button" class="mini go dk-closebtn" data-dk-close="1">بستن</button>'
      + '</div></div>';
    document.body.appendChild(bg);

    const track = () => document.getElementById('deckTrack');
    bg.addEventListener('click', async e => {
      if(e.target === bg){ closeDeck(); return; }
      if(e.target.closest('[data-dk-close]')){ closeDeck(); return; }
      if(e.target.closest('[data-dk-branchback]')){ deckBranch = ''; deckShowCats(); return; }
      const dhb = e.target.closest('[data-dh-b]');
      if(dhb){ deckHubB = dhb.dataset.dhB; deckShowCats(true); const bx = document.querySelector('#deckCats .dh-box'); if(bx){ bx.classList.remove('dh-fade'); void bx.offsetWidth; bx.classList.add('dh-fade'); } return; }
      const dw = e.target.closest('[data-dh-who]');
      if(dw){ deckWho = dw.dataset.dhWho === 'me' ? activeUserName() : ''; deckShowCats(); return; }
      const cat = e.target.closest('[data-dk-cat]');
      if(cat){
        const g0 = cat.dataset.dkCat;
        /* کپسول دستهٔ اصلی: به زیردسته‌هایش می‌رود، نه مستقیم به کارت‌ها */
        if(String(g0).indexOf('b-') === 0){
          if(!deckBranchAll(g0).length) return;
          deckBranch = g0;
          deckShowCats();
          return;
        }
        if(!deckGrpItems(g0).length) return;
        deckBranch = deckBranchOf(g0);
        /* همه‌جا (دسکتاپ هم) یکراست کارت‌های اسلایدی؛ فهرست با «دیدن فهرستی» */
        deckShowCards(0, g0);
        return;
      }
      const tab = e.target.closest('[data-dk-tab]');
      if(tab){ deckBranch = deckBranchOf(tab.dataset.dkTab); deckShowCards(0, tab.dataset.dkTab); return; }
      if(e.target.closest('[data-dk-popen]')){
        const wrap = document.getElementById('deckPeopleWrap');
        if(wrap){
          wrap.hidden = !wrap.hidden;
          if(!wrap.hidden) setTimeout(deckArrowState, 30);
        }
        return;
      }
      const ps = e.target.closest('[data-dk-pscroll]');
      if(ps){
        const lst = document.getElementById('deckPeople');
        if(lst){
          const dir = +ps.dataset.dkPscroll;   // ۱ راست، ‎-۱ چپ
          const rtl = getComputedStyle(lst).direction === 'rtl';
          lst.scrollBy({left: (rtl ? dir : -dir) * Math.round(lst.clientWidth * 0.7),
            behavior:'smooth'});
          setTimeout(deckArrowState, 380);
        }
        return;
      }
      const pw = e.target.closest('[data-dk-who]');
      if(pw){
        deckWho = pw.dataset.dkWho || '';
        deckView = deckGrpItems(deckGrp);
        deckIdx = 0;
        if(deckMode === 'list') deckShowList(deckGrp);
        else deckShowCards(0, deckGrp);
        // فهرست افراد باز می‌ماند تا بتوان بین آن‌ها جابه‌جا شد
        const wrap2 = document.getElementById('deckPeopleWrap');
        if(wrap2) wrap2.hidden = false;
        return;
      }
      if(e.target.closest('[data-dk-cats]')){ deckShowCats(); return; }
      if(e.target.closest('[data-dk-cardsback]')){ deckShowCards(deckSel || 0, deckGrp); return; }
      const op = e.target.closest('[data-dk-open]');
      if(op){
        const one = e.target.closest('.dk-rgo');
        deckSel = +op.dataset.dkOpen;
        if(one){ deckShowCards(deckSel); return; }
        const lst = document.getElementById('deckList');
        if(lst) lst.querySelectorAll('.dk-row').forEach((c2, k2) => c2.classList.toggle('sel', k2 === deckSel));
        return;
      }
      if(e.target.closest('[data-dk-opensel]')){
        /* روی کارت‌ها: «دیدن مورد» یعنی رفتن به خودِ سند همین کارت */
        if(deckMode === 'cards'){ const x = deckView[deckIdx]; const gb = document.querySelector('#deckTrack .dk-card [data-dk-go="' + deckIdx + '"]');
          if(gb){ gb.click(); return; } if(x && x.goto && x.goto.id){ closeDeck(); try{ gotoAdminItem(x.goto.kind, x.goto.id, x.goto.who, true); }catch(err){} } return; }
        deckShowCards(deckSel || 0); return; }
      if(e.target.closest('[data-dk-list]')){ deckShowList(deckGrp); return; }
      if(e.target.closest('[data-dk-next]')){ deckGo(deckIdx + 1); return; }
      if(e.target.closest('[data-dk-prev]')){ deckGo(deckIdx - 1); return; }
      const dot = e.target.closest('[data-dk-dot]');
      if(dot){ deckGo(+dot.dataset.dkDot); return; }
      deckTouch();
      /* تغییر وضعیت فعالیت */
      const ts = e.target.closest('[data-dk-task]');
      if(ts){
        const x = deckView[+ts.dataset.dkI];
        const id = x && x.goto && x.goto.id;
        if(id){
          try{
            setTaskStatus(id, ts.dataset.dkTask);
            await commitTasks({quiet:true});
            deckDone(ts, 'ثبت شد');
          }catch(err){ showDialog('warn','ثبت نشد', friendlyErr(err)); }
        }
        return;
      }
      /* تسویهٔ صورت وضعیت */
      const pb = e.target.closest('[data-dk-pay]');
      if(pb){
        const x = deckView[+pb.dataset.dkPay];
        const id = x && x.goto && x.goto.id;
        if(id){
          const row = (adminAll || []).map(a => a.row).find(r => String(pick(r,AD.id)) === String(id));
          const vals = {'وضعیت پرداخت':'پرداخت شده', 'تاریخ پرداخت': todayShamsi()};
          if(row && amtNum(pick(row,AD.sAmount)) > 0) vals['مبلغ پرداختی'] = String(amtNum(pick(row,AD.sAmount)));
          pb.disabled = true;
          const ok = await sendAction({action:'update', target:'statement', id:id, values: vals});
          pb.disabled = false;
          if(ok){ deckDone(pb, 'تسویه شد'); if(typeof invalidateAdmin === 'function') invalidateAdmin(); }
          else showDialog('warn','ثبت نشد', lastServerError || 'اتصال برقرار نشد.');
        }
        return;
      }
      /* بند صورتجلسه */
      const bb = e.target.closest('[data-dk-band]');
      if(bb){
        const x = deckView[+bb.dataset.dkBand];
        const id = x && x.goto && x.goto.id;
        if(id){
          bb.disabled = true;
          const ok = await sendAction({action:'update', target:'minute', id:id,
            values:{'انجام شده':'true', 'تاریخ انجام': todayShamsi()}});
          bb.disabled = false;
          if(ok){ deckDone(bb, 'انجام شد'); if(typeof invalidateAdmin === 'function') invalidateAdmin(); }
          else showDialog('warn','ثبت نشد', lastServerError || 'اتصال برقرار نشد.');
        }
        return;
      }
      /* ثبت نظر از روی کارت */
      const cb = e.target.closest('[data-dk-cm]');
      if(cb){
        const i2 = +cb.dataset.dkCm;
        const x = deckView[i2] || deckItems[i2];
        const ta = document.querySelector('.dk-cmin[data-dk-i="' + i2 + '"]');
        const txt = ta ? ta.value.trim() : '';
        if(!txt){ if(ta) ta.focus(); return; }
        const me = activeUserName();
        const g = x.goto || {};
        cb.disabled = true;
        const ok = await nudgeTo((x.who && nameKey(x.who) !== nameKey(me)) ? x.who : '', COMMENT_KIND, String(g.kind || 'task') + CM_SEP + '' + CM_SEP + (x.title || ''), txt, g.id, {from: me});
        cb.disabled = false;
        if(ok){
          if(ta) ta.value = '';
          deckDone(cb, 'ثبت شد');
          /* همان لحظه در بالای فهرست نظرها دیده شود (بدون انتظار برای
             دریافت دوبارهٔ نظرها از سرور). */
          try{
            const row = {};
            row[N.id[0]]     = 'tmp-' + Date.now();
            row[N.kind[0]]   = COMMENT_KIND;
            row[N.from[0]]   = me;
            row[N.to[0]]     = (x.who && nameKey(x.who) !== nameKey(me)) ? x.who : '';
            row[N.itemId[0]] = g.id;
            row[N.title[0]]  = String(g.kind || 'task') + CM_SEP + '' + CM_SEP + (x.title || '');
            row[N.msg[0]]    = txt;
            row[N.time[0]]   = new Date().toISOString();
            if(!commentCache || !commentCache.rows) commentCache = {t: Date.now(), rows: []};
            commentCache.rows = commentCache.rows.concat([row]);
            if(typeof cmIndex !== 'undefined' && cmIndex && cmIndex.set) cmIndex = null;
            const card = cb.closest('.dk-card');
            const box  = card && card.querySelector('.dk-cmlist');
            if(box){
              const html = deckCommentsHtml(x, i2);
              box.outerHTML = html;
              const fresh = card.querySelector('.dk-cmlist .dk-cmrow');
              if(fresh){
                fresh.classList.add('dk-new');
                setTimeout(() => fresh.classList.remove('dk-new'), 1800);
              }
            }
          }catch(e3){}
          if(typeof invalidateNudges === 'function') invalidateNudges();
        }else showDialog('warn','ثبت نظر انجام نشد', lastServerError || 'اتصال برقرار نشد.');
        return;
      }
      const eh = e.target.closest('[data-dk-eopen]');
      if(eh){
        const bd = eh.parentElement.querySelector('.dk-ebody') || (eh.closest('.dk4') && eh.closest('.dk4').querySelector(':scope > .dk-ebody'));
        if(bd){
          bd.hidden = !bd.hidden;
          eh.classList.toggle('open', !bd.hidden);
          const ar = eh.querySelector('.dk-ear');
          if(ar) ar.textContent = bd.hidden ? '▾' : '▴';
          /* باز شدن پایین کارت زیر نوار پایین گم می‌شد: بدنه در دید آورده می‌شود */
          if(!bd.hidden) requestAnimationFrame(() => { try{ bd.scrollIntoView({block:'nearest', behavior:'auto'}); }catch(err){} });
        }
        return;
      }
      const gh = e.target.closest('[data-dk-gopen]');
      if(gh){
        const box = gh.parentElement.querySelector('.dk-gbtns');
        if(box){
          box.hidden = !box.hidden;
          const ar = gh.querySelector('.dk-gar');
          if(ar) ar.textContent = box.hidden ? '▾' : '▴';
        }
        return;
      }
      /* کپسول نوع مانع */
      const kb = e.target.closest('[data-dk-blk]');
      if(kb){
        const x = deckView[+kb.dataset.dkBlk];
        const row = deckRowOf(x, 'task');
        const id = x && x.goto && x.goto.id;
        if(id && row){
          const cur = new Set((typeof blockersOf === 'function') ? blockersOf(row) : []);
          const v = kb.dataset.v;
          if(cur.has(v)) cur.delete(v); else cur.add(v);
          kb.classList.toggle('on', cur.has(v));
          kb.disabled = true;
          const ok = await sendAction({action:'taskUpdate', id:id,
            values:{'نوع مانع': Array.from(cur).join('، ')}});
          kb.disabled = false;
          if(ok){ deckDone(kb, ''); if(typeof loadTasks === 'function'){ tasksLoaded = false; loadTasks(); } }
          else showDialog('warn','ثبت نشد', lastServerError || 'اتصال برقرار نشد.');
        }
        return;
      }
      /* ثبت شرح مانع */
      const bt = e.target.closest('[data-dk-blktx]');
      if(bt){
        const i3 = bt.dataset.dkBlktx;
        const x = deckView[+i3];
        const inp = document.querySelector('.dk-blktxt[data-dk-i="' + i3 + '"]');
        const id = x && x.goto && x.goto.id;
        if(id && inp){
          bt.disabled = true;
          const ok = await sendAction({action:'taskUpdate', id:id,
            values:{'موانع فعلی': inp.value.trim()}});
          bt.disabled = false;
          if(ok){ deckDone(bt, 'ثبت شد'); if(typeof loadTasks === 'function'){ tasksLoaded = false; loadTasks(); } }
          else showDialog('warn','ثبت نشد', lastServerError || 'اتصال برقرار نشد.');
        }
        return;
      }
      /* تیکِ کنار عکس هر مسئول بررسی */
      const tk = e.target.closest('[data-dk-rvtick]');
      if(tk){
        const who = tk.dataset.dkRvtick, kind = tk.dataset.kind, id = tk.dataset.id;
        const hit = deckGet(id, kind);
        const row = hit ? hit.row : null;
        if(!row) return;
        const cur = reviewersOf(row).filter(n => reviewersDoneOf(row).has(nameKey(n)));
        const on = cur.some(n => nameKey(n) === nameKey(who));
        const next = on ? cur.filter(n => nameKey(n) !== nameKey(who)) : cur.concat([who]);
        tk.disabled = true;
        const ok = (!on && window.rvSaveDone && kind !== 'task') ? await window.rvSaveDone(kind, id, row, next)
          : await sendAction({action:'update', target:kind, id:id, values:{'rvDone': next.join('|')}});
        tk.disabled = false;
        if(ok){
          row['rvDone'] = next.join('|');
          tk.classList.toggle('on', !on);
          const chip = tk.closest('.dk-rvn'); if(chip) chip.classList.toggle('ok', !on);
          if(typeof invalidateAdmin === 'function') invalidateAdmin();
        }else showDialog('warn','ثبت نشد', lastServerError || 'اتصال برقرار نشد.');
        return;
      }
      /* «انجام دادم» نوار گردش سند (rfb-did) داخل کارت: پیش‌تر در کارت‌ها هیچ کاری نمی‌کرد */
      const rfd = e.target.closest('[data-rvdid]');
      if(rfd){
        e.stopPropagation();
        const id = rfd.dataset.rvdid, kind = rfd.dataset.rvkind;
        const hit = deckGet(id, kind); let row = hit ? hit.row : null;
        if(!row){ try{ const a0 = (adminAll || []).find(a => a && a.kind === kind && String(a.id) === String(id)); row = a0 ? a0.row : null; }catch(er){} }
        if(!row || !window.rvSaveDone) return;
        const me2 = activeUserName();
        const names = String(row['rvDone'] || pick(row, AD.rvDone) || '').split('|').map(x => x.trim()).filter(Boolean);
        if(!names.some(n => nameKey(n) === nameKey(me2))) names.push(me2);
        const html0 = rfd.innerHTML; rfd.disabled = true; rfd.textContent = '…';
        const ok = await window.rvSaveDone(kind, id, row, names);
        if(ok){ row['rvDone'] = names.join('|'); deckDone(rfd, 'ثبت شد'); if(typeof invalidateAdmin === 'function') invalidateAdmin(); }
        else { rfd.disabled = false; rfd.innerHTML = html0; }
        return;
      }
      /* «انجام دادم»: نام من به فهرست تأییدکنندگان اضافه می‌شود */
      const rd = e.target.closest('[data-dk-rvdone]');
      if(rd){
        const x = deckView[+rd.dataset.dkRvdone];
        const kind = deckKindOf(x);
        const row = deckRowOf(x, kind);
        const id = x && x.goto && x.goto.id;
        if(id && row){
          const me2 = activeUserName();
          const done = Array.from(reviewersDoneOf(row));
          const names = reviewersOf(row).filter(n => done.indexOf(nameKey(n)) !== -1);
          if(!names.some(n => nameKey(n) === nameKey(me2))) names.push(me2);
          rd.disabled = true;
          /* همان مسیر دفتر فنی: آخرین تأییدکننده فرم «سپردن به نفر بعد» را می‌بیند */
          const useRv = !!window.rvSaveDone && kind !== 'task';
          const ok = useRv ? await window.rvSaveDone(kind, id, row, names)
            : await sendAction({action:'update', target:kind, id:id, values:{'rvDone': names.join('|')}});
          rd.disabled = false;
          if(ok){ row['rvDone'] = names.join('|'); deckDone(rd, 'ثبت شد'); if(typeof invalidateAdmin === 'function') invalidateAdmin(); }
          else if(!useRv) showDialog('warn','ثبت نشد', lastServerError || 'اتصال برقرار نشد.');
        }
        return;
      }
      /* مرحلهٔ رسیدگی */
      const rb = e.target.closest('[data-dk-rv]');
      if(rb){
        const x = deckView[+rb.dataset.dkRv];
        const kind = deckKindOf(x);
        const id = x && x.goto && x.goto.id;
        if(id){
          rb.disabled = true;
          const row2 = deckRowOf(x, kind);
          const vals2 = {'وضعیت رسیدگی': rb.dataset.v};
          try{ Object.assign(vals2, reviewStamp(kind, row2, rb.dataset.v, '')); }catch(e2){}
          try{ Object.assign(vals2, stageSideValues(kind, row2, rb.dataset.v)); }catch(e2){}
          /* نوشتهٔ کادر نظر، پیش‌نویسِ شرح رد می‌شود؛ پنجرهٔ «ثبت رد» بقیه را می‌پرسد و یادداشت رد را خودش می‌فرستد */
          const cmIn = rb.closest('.dk-card') && rb.closest('.dk-card').querySelector('.dk-cmin');
          const hint = (RJ_SIDE[rb.dataset.v] && cmIn) ? cmIn.value.trim() : '';
          const ok = await sendAction({action:'update', target:kind, id:id, values: vals2, __rjHint: hint});
          if(ok && hint && cmIn) cmIn.value = '';
          rb.disabled = false;
          if(ok){ deckDone(rb, 'ثبت شد'); dkMarkOn(rb); if(typeof invalidateAdmin === 'function') invalidateAdmin(); }
          else showDialog('warn','ثبت نشد', lastServerError || 'اتصال برقرار نشد.');
        }
        return;
      }
      /* وضعیت پرداخت (هر سه حالت) */
      const p2 = e.target.closest('[data-dk-pay2]');
      if(p2){
        const x = deckView[+p2.dataset.dkPay2];
        const id = x && x.goto && x.goto.id;
        if(id){
          const row = deckRowOf(x, 'statement');
          const v = p2.dataset.v;
          const vals = {'وضعیت پرداخت': v};
          if(v === 'پرداخت شده'){
            vals['تاریخ پرداخت'] = todayShamsi();
            if(row && amtNum(pick(row,AD.sAmount)) > 0) vals['مبلغ پرداختی'] = String(amtNum(pick(row,AD.sAmount)));
          }
          if(v === 'پرداخت نشده'){ vals['تاریخ پرداخت'] = ''; vals['مبلغ پرداختی'] = ''; }
          p2.disabled = true;
          const ok = await sendAction({action:'update', target:'statement', id:id, values: vals});
          p2.disabled = false;
          if(ok){ deckDone(p2, 'ثبت شد'); dkMarkOn(p2); if(typeof invalidateAdmin === 'function') invalidateAdmin(); }
          else showDialog('warn','ثبت نشد', lastServerError || 'اتصال برقرار نشد.');
        }
        return;
      }
      /* تأیید فعالیت ابلاغی */
      const ab = e.target.closest('[data-dk-appr]');
      if(ab){
        const x = deckView[+ab.dataset.dkAppr];
        const id = x && x.goto && x.goto.id;
        if(id){
          ab.disabled = true;
          const ok = await sendAction({action:'taskUpdate', id:id, values:{'تأیید شده':'1'}});
          ab.disabled = false;
          if(ok){ deckDone(ab, 'تأیید شد'); if(typeof loadTasks === 'function'){ tasksLoaded = false; loadTasks(); } }
          else showDialog('warn','ثبت نشد', lastServerError || 'اتصال برقرار نشد.');
        }
        return;
      }
      /* تلنگر به مسئول */
      const ndb = e.target.closest('[data-dk-nudge]');
      if(ndb){
        const x = deckView[+ndb.dataset.dkNudge];
        const ta = document.querySelector('.dk-cmin[data-dk-i="' + ndb.dataset.dkNudge + '"]');
        const txt = (ta && ta.value.trim())
          || (x.cat === 'missing'
              ? 'گزارش روزانه ثبت نشده است؛ لطفاً ثبتش کنید.'
              : 'لطفاً وضعیت این مورد را به‌روز کنید.');
        ndb.disabled = true;
        const ok = await nudgeTo(x.who || '', 'تلنگر', x.title || '', txt, (x.goto && x.goto.id) || '');
        ndb.disabled = false;
        if(ok){ deckDone(ndb, 'رفت'); if(ta) ta.value = ''; if(typeof invalidateNudges === 'function') invalidateNudges(); }
        else showDialog('warn','تلنگر نرفت', lastServerError || 'اتصال برقرار نشد.');
        return;
      }
      /* تگ کردن افراد روی نظر */
      const tg = e.target.closest('[data-dk-tag]');
      if(tg){
        const i2 = tg.dataset.dkTag;
        const bar = document.querySelector('[data-dk-tb="' + i2 + '"]');
        if(bar){
          if(bar.hidden){
            const me2 = activeUserName();
            bar.innerHTML = listNames().filter(n => nameKey(n) !== nameKey(me2))
              .map(n => '<button type="button" class="dk-tg" data-dk-tgp="' + esc(n) + '" '
                + 'data-dk-i="' + i2 + '">' + avatarHtml(n, '', true)
                + '<span>' + esc(n) + '</span></button>').join('');
            bar.hidden = false;
          }else bar.hidden = true;
        }
        return;
      }
      const tgp = e.target.closest('[data-dk-tgp]');
      if(tgp){
        const ta = document.querySelector('.dk-cmin[data-dk-i="' + tgp.dataset.dkI + '"]');
        if(ta){
          const at = '@' + tgp.dataset.dkTgp;
          if(ta.value.indexOf(at) === -1) ta.value = (ta.value ? ta.value.replace(/\s*$/, ' ') : '') + at + ' ';
          ta.focus();
        }
        tgp.classList.add('on');
        return;
      }
      /* دیدن همهٔ نظرها */
      const ca = e.target.closest('[data-dk-cmall]');
      if(ca){
        const x = deckView[+ca.dataset.dkCmall];
        const id = x && x.goto && x.goto.id;
        const box = ca.closest('.dk-cmlist');
        if(box && id){
          const rows2 = (commentCache.rows || [])
            .filter(r => String(pick(r,N.itemId)) === String(id))
            .sort((p1, p2) => String(pick(p1,N.time)).localeCompare(String(pick(p2,N.time))));
          box.innerHTML = '<span class="dk-cmcap">همهٔ نظرها (' + toFa(rows2.length) + ')</span>'
            + rows2.slice().reverse().map(r => '<div class="dk-cmrow">'
                + avatarHtml(pick(r,N.from), '', true)
                + '<div><b>' + esc(pick(r,N.from) || '') + '</b><span>'
                + esc(String(cmParts(r).text || pick(r,N.msg) || '')) + '</span>'
                + '<span class="dk-react">'
                + (typeof reactOpsHtml === 'function' ? reactOpsHtml(pick(r,N.id)) : '')
                + '</span></div></div>').join('');
          box.classList.add('all');
        }
        return;
      }
      /* ابلاغ سریع قرارداد و نامه */
      const nb = e.target.closest('[data-dk-notify]');
      if(nb){
        const x = deckView[+nb.dataset.dkNotify];
        const kind = deckKindOf(x);
        const id = x && x.goto && x.goto.id;
        if(id){
          nb.disabled = true;
          const rowN = deckRowOf(x, kind);
          const toWho = rowN ? (pick(rowN, AD_OWNER[kind] || AD_OWNER.statement) || '') : '';
          /* یادداشت خودکار زیر نظرها: این مورد به چه کسی و از سوی چه
             کسی ابلاغ شد (به‌جای نوشتن این خط روی خودِ کارت). */
          try{
            const noteN = 'این مورد به ' + (toWho || '—') + ' توسط ' + (activeUserName() || '—')
              + ' ابلاغ شد (' + notifyLabel(nb.dataset.v) + ').';
            if(!autoNoteExists(id, noteN))
              await nudgeTo(toWho, COMMENT_KIND, String(kind) + CM_SEP + '' + CM_SEP + (x.title || ''), noteN, id);
          }catch(e2){}
          const ok = await sendAction({action:'update', target:kind, id:id,
            values:{'وضعیت ابلاغ': nb.dataset.v, 'تاریخ ارسال': todayShamsi()}});
          nb.disabled = false;
          if(ok){ deckDone(nb, 'ثبت شد'); if(typeof invalidateAdmin === 'function') invalidateAdmin(); }
          else showDialog('warn','ثبت نشد', lastServerError || 'اتصال برقرار نشد.');
        }
        return;
      }
      /* بستن هشدار این مورد برای امروز */
      const mb = e.target.closest('[data-dk-mute]');
      if(mb){
        const x = deckView[+mb.dataset.dkMute];
        const id = x && x.goto && x.goto.id;
        if(id){
          try{
            const st = alertOffSet(); st.add(String(id));
            localStorage.setItem(alertKey(), JSON.stringify(Array.from(st)));
          }catch(err){}
        }
        if(x && x.fid){ try{ feedMarkSeen([x.fid]); }catch(err){} }
        deckDone(mb, 'بسته شد');
        deckGo(deckIdx + 1);
        return;
      }
      const go = e.target.closest('[data-dk-go]');
      if(go){
        const x = deckView[+go.dataset.dkGo];
        const keepI = deckIdx, keepG = deckGrp;
        pushNavBack('کارت‌های فعالیت', () => { openDeck(false); try{ deckShowCards(keepI, keepG); }catch(e2){} });
        closeDeck();
        if(x && x.goto && x.goto.id){
          try{ await gotoAdminItem(x.goto.kind, x.goto.id, x.goto.who, true); }catch(err){}
        }
        return;
      }
    });
    // اسکرول افقی: شمارنده و نقطه‌ها با کارتِ روی صفحه هماهنگ می‌مانند
    bg.addEventListener('scroll', () => {}, true);
    ['touchstart','pointerdown','wheel','keydown'].forEach(ev =>
      bg.addEventListener(ev, deckTouch, {passive:true}));
    /* زدن روی نیمهٔ راست = مورد قبلی، نیمهٔ چپ = مورد بعدی */
    bg.addEventListener('click', e => {
      const card = e.target.closest('.dk-card');
      if(!card) return;
      if(e.target.closest('button, textarea, input, a, summary, details, .dk-cmlist, .dk-stats, .dk-dsb')) return;
      const r = card.getBoundingClientRect();
      if(e.clientX > r.left + r.width / 2) deckGo(deckIdx - 1);
      else deckGo(deckIdx + 1);
    });
    /* ساخت کارت‌های همسایه فقط بعد از ایستادن اسکرول انجام می‌شود؛
       جابه‌جایی DOM در میانهٔ اسکرول، خودِ اسکرول را قطع می‌کرد و
       صفحه قفل می‌شد. */
    let scrollT = null;
    const deckSettle = () => { clearTimeout(scrollT); try{ const t = track(); if(!t) return; const before = Array.from(t.children).map(c => c.dataset.dk).join(',');
        deckFillAround(deckIdx); const after = Array.from(t.children).map(c => c.dataset.dk).join(',');
        const c = deckEl(deckIdx); if(c && before !== after){ const sb = t.style.scrollSnapType; t.style.scrollSnapType = 'none'; c.scrollIntoView({behavior:'instant', block:'nearest', inline:'center'}); t.style.scrollSnapType = sb; } }catch(err){} };
    document.addEventListener('scrollend', e => { const t = track(); if(t && e.target === t) deckSettle(); }, true);
    document.addEventListener('scroll', e => {
      if(e.target && e.target.id === 'deckPeople'){ deckArrowState(); return; }
      const t = track();
      if(!t || e.target !== t) return;
      /* کارتی که مرکزش به مرکز نوار نزدیک‌تر است، کارت جاری است */
      const r = t.getBoundingClientRect();
      const mid = r.left + r.width / 2;
      let idx = deckIdx, best = Infinity;
      Array.from(t.children).forEach(c => {
        if(c.dataset.dk == null) return;
        const cr = c.getBoundingClientRect();
        const d = Math.abs((cr.left + cr.width / 2) - mid);
        if(d < best){ best = d; idx = +c.dataset.dk; }
      });
      if(idx !== deckIdx){ deckIdx = idx; deckSyncDots(); }
      /* فقط بعد از ایستادن کامل اسکرول (نه وسط حرکت چسبیدن): پنجره دوباره چیده و کارت دقیقاً وسط می‌نشیند
         — پیش‌تر وسط انیمیشن چسبیدن اجرا می‌شد و کارت چند پیکسل کج می‌ماند و لبهٔ کارت کناری پیدا بود */
      clearTimeout(scrollT);
      scrollT = setTimeout(deckSettle, 'onscrollend' in window ? 400 : 220);
    }, true);
    document.addEventListener('keydown', e => {
      { const dm = document.getElementById('deckModal'); if(!dm || dm.hidden) return; }
      if(e.key === 'Escape') closeDeck();
      if(e.key === 'ArrowLeft') deckGo(deckIdx + 1);
      if(e.key === 'ArrowRight') deckGo(deckIdx - 1);
    });
    const btn = document.getElementById('deckBtn');
    if(btn) btn.addEventListener('click', openDeck);
    setTimeout(() => { try{ deckBadge(); }catch(e){} }, 4000);
    uiSync(deckBadge, 60000, {lazy: true});
  })();

