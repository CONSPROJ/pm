  /* ====== اسناد طراحی به تفکیک طبقه ======
     هر سند با ستون «طبقه» به یک طبقه (یا کل ساختمان) بسته است. نمای «طبقه»
     یک جدول خلاصه می‌دهد (برای هر طبقه: چند نقشه، چندتا تأییدشده، چندتا در
     گردش، چندتا اصلاحی) و زیرش دسته‌های هر طبقه، از بام تا زیرزمین. */
  let dsGrpMode = (function(){ try{ return localStorage.getItem(pjLs('siteLogM.dsGrp2')) || 'floor'; }catch(e){ return 'floor'; } })();
  /* لایهٔ اضافه «به تفکیک شخص»: کسی که سند الان به او سپرده شده (نگه‌دارنده)،
     وگرنه مسئول پرونده. روشن باشد، پنجره‌ها تا همین لایه باز می‌آیند و فقط
     خود کارت‌ها بسته‌اند. */
  let dsGrpPerson = (function(){ try{ return localStorage.getItem(pjLs('siteLogM.dsGrpP')) === '1'; }catch(e){ return false; } })();
  /* «به تفکیک شخص» در اسناد طراحی یعنی کسی که نقشه را کشیده (طراح)،
     نه مسئول پیگیری یا کسی که سند الان دستش است */
  function dsPersonOf(r){
    let v = String(pick(r, AD.dParty) || '').trim();
    if(!v) return 'بدون طراح';
    try{ v = ctrCanon(canonicalName(v)) || v; const sp = splitParts(v); if(sp && sp.n) v = sp.n; }catch(e){}
    return v;
  }
  function dsFloorKeys(r){
    const v = String(pick(r,AD.dFloor) || '').trim();
    if(!v) return [''];
    if(v === 'ALL') return ['ALL'];
    let ks = v.split(/[,،]/).map(x => x.trim()).filter(k => BUILDING.some(f => f.key === k));
    if(!ks.length){ try{ ks = taskFloorParse(v) || []; }catch(e){ ks = []; } }
    return ks.length ? ks : [v];
  }
  const dsFloorName = k => !k ? 'بدون طبقه' : k === 'ALL' ? 'کل ساختمان' : (BUILDING.some(f => f.key === k) ? floorLabel(k) : k);
  const dsFloorOrd = k => k === 'ALL' ? -1 : !k ? 99999 : ((BUILDING.findIndex(f => f.key === k) + 1) || 50000);
  function dsCls(r){
    let st = '';
    try{ const rv = dsRevsOf(r), c = rv[rv.length - 1], L = (c.log || []).filter(x => x && x.st); st = L.length ? L[L.length - 1].st : (pick(r,AD.dStatus) || ''); }catch(e){}
    return dsDone(st) ? 'ok' : (st === 'نیاز به اصلاح' || st === 'رد شده') ? 'bad' : st === 'نزد مشاور/کارفرما' ? 'ext' : 'info';
  }
  document.addEventListener('click', e => {
    const gp = e.target.closest && e.target.closest('[data-dsgrpp]');
    if(gp){
      dsGrpPerson = !dsGrpPerson; try{ localStorage.setItem(pjLs('siteLogM.dsGrpP'), dsGrpPerson ? '1' : ''); }catch(err){}
      try{ applyAdminFilters(); }catch(err){}
      return;
    }
    const g = e.target.closest && e.target.closest('[data-dsgrp]');
    if(g){
      dsGrpMode = g.dataset.dsgrp; try{ localStorage.setItem(pjLs('siteLogM.dsGrp2'), dsGrpMode); }catch(err){}
      try{ applyAdminFilters(); }catch(err){}
      return;
    }
    const f = e.target.closest && e.target.closest('[data-dsflr]');
    if(f){
      const key = 'design|f:' + f.dataset.dsflr;
      const el = document.querySelector('.adm-grp[data-grp="' + (window.CSS && CSS.escape ? CSS.escape(key) : key) + '"]');
      if(!el) return;
      el.classList.add('open'); const h = el.querySelector('.adm-grp-head'); if(h) h.setAttribute('aria-expanded', 'true');
      const ar = el.querySelector('.grp-ar'); if(ar) ar.textContent = '▴';
      try{ admGrpOpen.set(key, true); }catch(err){}
      try{ scrollToSection(el); }catch(err){ el.scrollIntoView({behavior:'smooth', block:'start'}); }
    }
  });
  function admGroupsHtml(kind, rows, bodyHtml){
    rows = admSortDoneLast(kind, rows);
    const byRv = admGroupMode === 'nested' && ADM_BY_REVIEW.indexOf(kind) !== -1;
    const groupBy = (list, valOf, FLOW) => {
      const m = new Map();
      list.forEach(row => {
        const v = String(valOf(row) || '').trim();
        if(!m.has(v)) m.set(v, []);
        m.get(v).push(row);
      });
      // مقدارهای ناشناخته، پیش از «بدون وضعیت»
      const extra = Array.from(m.keys()).filter(v => FLOW.indexOf(v) === -1);
      return FLOW.slice(0, -1).concat(extra, ['']).filter(v => m.has(v)).map(v => [v, m.get(v)]);
    };
    const narrowing = !!(qAdmin || elVal('fAdmOwner') || elVal('fAdmParty') || elVal('fAdmNotify'));
    const grpHtml = (key, meta, list, inner, sub) => {
      /* در نمای کارتی پیش‌فرض بسته است؛ در فهرست سریع باز، چون همان
         «همه را یک‌جا ببینم» دلیلِ وجودِ این نماست. زیرپنجره‌های وضعیت
         بررسی پیش‌فرض بازند تا یک لایه کلیکِ اضافه نسازند. */
      const open = (sub || narrowing || admView === 'fast' || admView === 'table')
        ? (admGrpOpen.get(key) !== false)
        : (admGrpOpen.get(key) === true);
      return '<div class="adm-grp' + (sub ? ' adm-sub' : '') + ' g-' + meta.c + (open ? ' open' : '') + '" data-grp="' + esc(key) + '">'
        + '<button type="button" class="adm-grp-head" aria-expanded="' + open + '">'
        +   (meta.av ? '<span class="ap-ic ava g-av">' + (function(){ try{ return ctrAvaIn(meta.av); }catch(e){ return esc(initialsOf(meta.av)); } })() + '</span>' : '<i class="gd" aria-hidden="true"></i>')
        +   '<span class="g-tx"><b>' + esc(meta.t) + '</b></span>'
        +   '<span class="gn">' + toFa(list.length) + ' مورد</span>'
        +   '<span class="grp-ar" aria-hidden="true">' + (open ? '▴' : '▾') + '</span>'
        + '</button>'
        + '<div class="adm-grp-body">' + inner + '</div>'
        + '</div>';
    };
    /* لایهٔ اصلی همیشه وضعیت ابلاغ است (درون‌سازمانی، برون‌سازمانی …).
       در صورت وضعیت، قرارداد و نامه، داخل هر کدام زیرپنجره‌های «وضعیت
       بررسی» می‌آیند و داخل آن‌ها طرف قرارداد. */
    /* ====== صورتجلسه: هر جلسه یک کارت، بندهایش زیر آن ======
       سرِ کارت: تاریخ جلسه، موضوع، شمار بندها، انجام‌شده‌ها و معوق‌ها،
       نوار پیشرفت و مسئولان بندهای باز. داخلش بندها به ترتیب ردیف. */
    if(kind === 'minute'){
      const isDone = row => mnDone(row);
      const mKey = row => String(pick(row,AD.mId) || '').trim() || (String(pick(row,AD.mSubject) || '') + '|' + String(pick(row,AD.mMeet) || ''));
      const by = new Map();
      rows.forEach(row => { const k = mKey(row); if(!by.has(k)) by.set(k, []); by.get(k).push(row); });
      const idxN = r0 => parseFloat(toEn(String(pick(r0,AD.mIdx) || '')).replace(/[^\d.]/g, '')) || 0;
      const mtgs = Array.from(by.entries()).map(([k, l]) => {
        l.sort((a, b) => idxN(a) - idxN(b));
        const done = l.filter(isDone).length;
        const late = l.filter(r0 => !isDone(r0) && (daysSince(pick(r0,AD.mDate)) || 0) > 0).length;
        let hot = 0; l.forEach(r0 => { try{ if(admCardHot('minute', r0)) hot++; }catch(e){} });
        const meet = (l.map(r0 => pick(r0,AD.mMeet)).find(Boolean)) || pick(l[0],AD.date) || '';
        const who = Array.from(new Set(l.filter(r0 => !isDone(r0)).map(r0 => String(pick(r0,AD.mOwner) || '').trim()).filter(Boolean)));
        const md = faToDate(meet);
        /* عکس حاضران جلسه سرِ کارت؛ اگر حاضری ثبت نشده، مسئولان بندهای باز */
        let att = []; try{ const sn = new Set(); l.forEach(r0 => ((window.mnAttOf && window.mnAttOf(r0)) || []).forEach(n0 => { const k0 = nameKey(n0); if(k0 && !sn.has(k0)){ sn.add(k0); att.push(n0); } })); }catch(e){}
        return {k, l, done, late, hot, meet, md: md ? md.getTime() : 0, subj: pick(l[0],AD.mSubject) || 'صورتجلسه', who, att};
      /* ترتیب جلسه‌ها با تاریخ جلسه (تازه‌ترین بالا)؛ جلسهٔ کاملاً بسته پایین. */
      }).sort((a, b) => (b.md - a.md) || String(a.subj).localeCompare(String(b.subj), 'fa'));
      /* مرتب‌سازی دستی: جلسه‌ها به همان ترتیب انتخابی (جای اولین بندشان در فهرست مرتب‌شده) */
      /* مرتب‌سازی «تاریخ» = تاریخ خود جلسه (بالا/پایین).
         مرتب‌سازی‌های دیگر (شماره و …) همان جای اولین بند */
      const sk = String(admSortK(kind) || '');
      if(/^date-/.test(sk)){ const up = sk === 'date-asc'; mtgs.sort((a, b) => (up ? a.md - b.md : b.md - a.md) || String(a.subj).localeCompare(String(b.subj), 'fa')); }
      else if(admManual(kind)){ const pos = new Map(); rows.forEach((r0, i) => { const k0 = mKey(r0); if(!pos.has(k0)) pos.set(k0, i); }); mtgs.sort((a, b) => pos.get(a.k) - pos.get(b.k)); }
      const MN = ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
      return mtgs.map(m => {
        const key = 'minute|m:' + m.k, all = m.l.length, closed = m.done === all;
        const open = true;   /* سرتیتر جلسه همیشه باز است؛ باز و بسته نمی‌شود */
        const fp = faParts(m.meet);
        const tone = closed ? 'ok' : (m.hot ? 'bad' : (m.late ? 'warn' : 'info'));
        const pct = all ? Math.round(m.done / all * 100) : 0;
        return '<div class="adm-grp mtg g-' + tone + (open ? ' open' : '') + '" data-grp="' + esc(key) + '">'
          + '<button type="button" class="adm-grp-head mtg-h" aria-expanded="' + open + '">'
          +   '<span class="mtg-d">' + (fp ? '<b>' + toFa(fp[2]) + '</b><u>' + MN[fp[1] - 1] + '</u>' : '<b>—</b>') + '</span>'
          +   '<span class="mtg-t"><b>' + esc(m.subj) + '</b>'
          +     '<small>' + toFa(all) + ' بند' + (m.done ? ' · <em class="ok">' + toFa(m.done) + ' انجام شد</em>' : '') + (m.late ? ' · <em class="bad">' + toFa(m.late) + ' معوق</em>' : '') + (closed ? ' · <em class="ok">بسته شد</em>' : '') + '</small>'
          +     '<i class="mtg-bar"><i style="width:' + pct + '%"></i></i></span>'
          +   (function(){ const P = m.att.length ? m.att : m.who; if(!P.length) return ''; const N = 5;
                return '<span class="mtg-who" title="' + esc((m.att.length ? 'حاضران: ' : 'مسئولان: ') + P.join('، ')) + '">' + (m.att.length ? '<small class="mtg-wl">حاضران</small>' : '')
                  + P.slice(0, N).map(n2 => avatarHtml(n2, 'mtg-ava', true)).join('') + (P.length > N ? '<i>+' + toFa(P.length - N) + '</i>' : '') + '</span>'; })()
          + '</button>'
          + '<div class="adm-grp-body">' + bodyHtml(m.l) + '</div></div>';
      }).join('');
    }
    /* سند طراحی: دسته‌ها بر اساس این‌که سند الان دست کیست، یا به تفکیک طبقه */
    if(kind === 'design'){
      
      const tg = '';   // گزینه‌های گروه‌بندی حالا در نوار بالای فهرست‌اند
      /* زیرپنجره‌های شخص: باز، کارت‌ها بسته */
      const byPerson = (key0, list) => {
        const m = new Map();
        list.forEach(r => { const k = dsPersonOf(r); if(!m.has(k)) m.set(k, []); m.get(k).push(r); });
        return Array.from(m.entries()).sort((a, b) => (a[0] === 'بدون طراح') - (b[0] === 'بدون طراح') || b[1].length - a[1].length || a[0].localeCompare(b[0], 'fa'))
          .map(([pn, l]) => {
            /* همان شکل «به تفکیک طرف» بقیهٔ اسناد: عکس، نام (پرونده) و شمار */
            const none = pn === 'بدون طراح';
            return '<div class="adm-pty">'
              + '<div class="adm-pty-h"><span class="ap-ic ava">' + (none ? '—' : ctrAvaIn(pn)) + '</span>'
              +   (none ? '<b>' + pn + '</b>' : '<button type="button" class="ap-n" data-hrprof="' + esc(pn) + '" title="پروندهٔ ' + esc(pn) + '">' + esc(pn) + '</button>')
              +   '<u>' + toFa(l.length) + ' مورد</u></div>'
              + bodyHtml(l) + '</div>';
          }).join('');
      };
      const openP = k => { if(dsGrpPerson && !admGrpOpen.has(k)) admGrpOpen.set(k, true); return k; };
      /* گروه‌بندی بر اساس طراح: هر طراح یک دسته */
      if(dsGrpMode === 'designer'){
        const m = new Map();
        rows.forEach(r => { const k = dsPersonOf(r); if(!m.has(k)) m.set(k, []); m.get(k).push(r); });
        return Array.from(m.entries()).sort((a, b) => (a[0] === 'بدون طراح') - (b[0] === 'بدون طراح') || b[1].length - a[1].length || a[0].localeCompare(b[0], 'fa'))
          .map(([pn, l]) => {
            const bad = l.filter(r => dsCls(r) === 'bad').length, ok = l.filter(r => dsCls(r) === 'ok').length;
            return grpHtml('design|d:' + pn, {t: pn, c: bad ? 'bad' : (ok === l.length ? 'ok' : 'info'), av: pn === 'بدون طراح' ? '' : pn}, l, bodyHtml(l), false);
          }).join('');
      }
      /* به تفکیک رشته (معماری، سازه، تأسیسات…): سند چندرشته‌ای زیر هر رشته‌اش می‌آید؛ ترتیب رشته‌ها همان فهرست رشته‌های سامانه */
      if(dsGrpMode === 'disc'){
        const by = new Map();
        rows.forEach(r => { const D = String(pick(r, AD.dDisc) || '').split(/[،,|]/).map(x => x.trim()).filter(Boolean); (D.length ? D : ['بدون رشته']).forEach(d => { if(!by.has(d)) by.set(d, []); by.get(d).push(r); }); });
        /* ترتیب رشته‌ها: رشته‌های کدینگ اسناد همین پروژه؛ اگر تعریف نشده، فهرست پیش‌فرض سامانه */
        const DO = (function(){ let L = []; try{ L = dcTab('dsc').map(x => x[1]); }catch(e){} return L.length ? L : DESIGN_DISC; })();
        const dOrd = d => { const i = DO.indexOf(d); return d === 'بدون رشته' ? 999 : i === -1 ? 500 : i; };
        return tg + Array.from(by.entries()).sort((a, b) => dOrd(a[0]) - dOrd(b[0]) || a[0].localeCompare(b[0], 'fa')).map(([k, list]) => {
          const bad = list.filter(r => dsCls(r) === 'bad').length, ok = list.filter(r => dsCls(r) === 'ok').length;
          const gk = openP('design|dc:' + k);
          return grpHtml(gk, {t: k, c: bad ? 'bad' : (ok === list.length ? 'ok' : 'info')}, list, (dsGrpPerson && admSubOf('design') === 'none') ? byPerson(gk, list) : bodyHtml(list), false);
        }).join('');
      }
      if(dsGrpMode === 'floor'){
        const by = new Map();
        rows.forEach(r => { const k = dsFloorKeys(r)[0]; if(!by.has(k)) by.set(k, []); by.get(k).push(r); });
        const dOrd = d => { const i = DESIGN_DISC.indexOf(d); return i === -1 ? 99 : i; };
        return tg + Array.from(by.entries()).sort((a, b) => dsFloorOrd(a[0]) - dsFloorOrd(b[0])).map(([k, list]) => {
          /* داخل هر طبقه همان ترتیب انتخابی (پیش‌فرض: تاریخ، جدید به قدیم) */
          void dOrd;
          const bad = list.filter(r => dsCls(r) === 'bad').length, ok = list.filter(r => dsCls(r) === 'ok').length;
          const gk = openP('design|f:' + k);
          return grpHtml(gk, {t: dsFloorName(k), c: bad ? 'bad' : (ok === list.length ? 'ok' : 'info')}, list, (dsGrpPerson && admSubOf('design') === 'none') ? byPerson(gk, list) : bodyHtml(list), false);
        }).join('');
      }
      return tg + (function(){
      const DG = [['cons', 'نزد مشاور', 'warn'], ['emp', 'نزد کارفرما', 'warn'], ['ctr', 'نزد پیمانکار', 'info'], ['in', 'نزد داخل پروژه', 'info'], ['done', 'گردش بسته (تأییدشده)', 'ok'], ['', 'بدون گردش', 'off']];
      const gOf = row => { try{ const hn = dsHolderNow(row); if(hn) return hn.side; const rv = dsRevsOf(row), c = rv[rv.length - 1], L = (c.log || []).filter(x => x && x.st); const st = L.length ? L[L.length - 1].st : ''; return st && dsDone(st) ? 'done' : ''; }catch(e){ return ''; } };
      return groupBy(rows, gOf, DG.map(x => x[0])).map(([v, list]) => {
        const g = DG.find(x => x[0] === v) || [v, v || 'بدون گردش', 'off'];
        const gk = openP('design|h:' + v);
        return grpHtml(gk, {t: g[1], c: g[2]}, list, (dsGrpPerson && admSubOf('design') === 'none') ? byPerson(gk, list) : admByPartyHtml(kind, list, bodyHtml), false);
      }).join('');
      })();
    }
    return groupBy(rows, row => admNotify(kind, admEff(kind, row)), ADM_FLOW).map(([v, list]) => {
      const meta = ADM_FLOW_META[v] || {t: notifyLabel(v) || v, c:'off'};
      const key = kind + '|' + v;
      const rvs = byRv ? groupBy(list, row => effectiveReview(admEff(kind, row)), RV_GRP_ORDER.concat([''])) : [];
      /* اگر فقط یک زیرپنجرهٔ وضعیت بررسی هست، لایهٔ دوم با همان شمار تکرار نمی‌شود؛ نامش کنار عنوان می‌آید */
      if(rvs.length === 1 && rvs[0][0]) return grpHtml(key, Object.assign({}, meta, {t: meta.t + ' · ' + rvGrpMeta(rvs[0][0]).t}), list, admByPartyHtml(kind, list, bodyHtml), false);
      const inner = rvs.length > 1
        ? rvs.map(([rv, l2]) =>
            grpHtml(key + '|rv:' + rv, rvGrpMeta(rv), l2, admByPartyHtml(kind, l2, bodyHtml), true)).join('')
        : admByPartyHtml(kind, list, bodyHtml);
      return grpHtml(key, meta, list, inner, false);
    }).join('');
  }
  /* داخل هر زیرپنجرهٔ وضعیت، موارد به تفکیک طرف قرارداد (پیمانکار)
     می‌آیند تا کاربر مستقیم سراغ پیمانکار موردنظرش برود. اگر فقط یک
     طرف باشد یا موارد کم باشند، همان فهرست ساده می‌ماند. */
  function admByPartyHtml(kind, list, bodyHtml){
    /* زیرگروه انتخاب شده: تفکیک پنهانِ طرف کنار می‌رود (مگر خودِ گروه اصلی «طرف» باشد — آرگومان چهارم) */
    try{ if(!arguments[3] && window.admSubOf && ADM_SUB_OPTS[kind] && admSubOf(kind) !== 'none') return bodyHtml(list); }catch(e){}
    const sorted = admSortDoneLast(kind, list);
    const byP = new Map();
    sorted.forEach(row => {
      const p = String(admParty(kind, row) || '').trim() || 'بدون طرف قرارداد';
      if(!byP.has(p)) byP.set(p, []);
      byP.get(p).push(row);
    });
    /* به تفکیک پیمانکار فقط با ترتیب پیش‌فرض؛ با مرتب‌سازی دستی یک فهرست پیوسته به همان ترتیب */
    if(admManual(kind) || (byP.size === 1 && byP.has('بدون طرف قرارداد'))) return bodyHtml(sorted);
    return Array.from(byP.entries())
      .sort((a, b) => (a[0] === 'بدون طرف قرارداد') - (b[0] === 'بدون طرف قرارداد') || b[1].length - a[1].length || a[0].localeCompare(b[0], 'fa'))
      .map(([p, rows]) =>
        '<div class="adm-pty">'
        + '<div class="adm-pty-h"><span class="ap-ic ava">' + (p === 'بدون طرف قرارداد' ? '—' : ctrAvaIn(p)) + '</span>'
        +   (p === 'بدون طرف قرارداد' ? '<b>' + p + '</b>'
              : '<button type="button" class="ap-n" data-hrprof="' + esc(p) + '" title="پروندهٔ ' + esc(p) + '">' + esc(p) + '</button>')
        +   '<u>' + toFa(rows.length) + ' مورد</u></div>'
        + bodyHtml(rows)
        + '</div>').join('');
  }

  /* باز و بستن کارت اداری: با فلش یا با کلیک روی عنوان */
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-adm-exp], .adm-k > .adm-head .adm-titlewrap, .adm-k > .adm-line');
    if(t && !e.target.closest('.ico-btn:not(.adm-exp), .mi-p, a, .cl-st, [data-alert]')){
      const card = t.closest('.rv.adm-k');
      if(card){
        e.preventDefault();
        const op = card.classList.toggle('open');
        const ax = card.querySelector('.adm-exp .ax');
        if(ax) ax.textContent = op ? '▴' : '▾';
        return;
      }
    }
  });

  document.addEventListener('click', e => {
    const h = e.target.closest('.adm-grp > .adm-grp-head');
    if(!h) return;
    if(h.parentElement.classList.contains('mtg')) return;   /* سرتیتر صورتجلسه باز/بسته نمی‌شود */
    const g = h.parentElement;
    if(e.target.closest('.g-alert')){
      g.classList.add('open');
      h.setAttribute('aria-expanded', 'true');
      const a0 = h.querySelector('.grp-ar'); if(a0) a0.textContent = '▴';
      admGrpOpen.set(g.dataset.grp, true);
      const f = g.querySelector('.adm-grp-body .nudge-flag');
      const card = f && (f.closest('.rv, .band-line') || f);
      if(card){
        setTimeout(() => {
          scrollToSection(card);
          card.classList.add('flash');
          setTimeout(() => card.classList.remove('flash'), 1500);
        }, 40);
      }
      return;
    }
    const open = g.classList.toggle('open');
    h.setAttribute('aria-expanded', String(open));
    const ar = h.querySelector('.grp-ar'); if(ar) ar.textContent = open ? '▴' : '▾';
    admGrpOpen.set(g.dataset.grp, open);
  });

  /* کارت دفتر فنی را کامل باز می‌کند (و در صورت خواست، «جزئیات بیشتر» را هم) */
  function admExpandCard(card, more){
    if(!card || !card.classList) return;
    card.classList.add('open');
    const ax = card.querySelector('.adm-exp .ax'); if(ax) ax.textContent = '▴';
    if(more && !card.classList.contains('more')){
      card.classList.add('more');
      const t = card.querySelector(':scope > .adm-toggle');
      if(t){ const txt = t.querySelector('.tg-txt'), ar = t.querySelector('.tg-ar');
        if(txt && ar){ txt.textContent = 'بستن جزئیات'; ar.textContent = '▴'; } else t.textContent = 'بستن جزئیات ▴'; }
    }
  }
  function renderAdminList(items){
    /* جست‌وجو: نتیجه‌ها به شکل کارتِ باز، نه سطر فهرست */
    /* جست‌وجو: نتیجه‌ها در همان نمای فهرستی */
    const viewKeep = admView, sortKeep = admSort;
    try{ renderAdminListIn(items); }
    finally{ admView = viewKeep; admSort = sortKeep; }
    try{ dtStrips(items); }catch(e){}
  }
  /* صف بررسی بخش */
  const ADM_RQ_OPEN = new Set(); try{ JSON.parse(localStorage.getItem(pjLs('admRqOpen')) || '[]').forEach(x => ADM_RQ_OPEN.add(x)); }catch(e){}
  function admRqHtml(k){
    const me = nameKey(activeUserName() || ''), today = toEn(todayShamsi()), R = [];
    const ibT = {statement: 'statement', contract: 'contract', letter: 'letter', design: 'design'}[k];
    if(ibT && window.ibQueueOf) (window.ibQueueOf(ibT) || []).forEach(o => { if(ibT === 'design' && !Array.isArray(o.docs)) return;
      const d = String(o.at || '').slice(0, 10), age = d ? daysSince(d) : null;
      R.push({t: ibT === 'design' ? 'ترنسمیتال ' + (o.no || '') + (o.ti ? ' — ' + o.ti : '') : (o.ti || o.no || (KIND_ONE(k) + ' دریافتی')), sub: [o.party || o.by, ibT === 'design' ? toFa(o.docs.length) + ' مدرک' : 'دریافتی مکاتبات'].filter(Boolean).join(' · '), age, late: o.due && toEn(normDate(o.due) || o.due) < today, act: 'ib', id: o.id, tag: ibT === 'design' ? 'ترنسمیتال' : 'دریافتی'}); });
    if(k === 'statement' || k === 'contract') (adminAll || []).forEach(x => { if(x.kind !== k) return; const r = x.row, st = String(pick(r,AD.review) || '');
      if(st !== 'بررسی داخلی') return; let mine = false; try{ mine = reviewersOf(r).some(n => nameKey(n) === me) && !reviewersDoneOf(r).has(me); }catch(e){} if(!mine) return;
      let age = null; try{ age = rvInternalDays(r); }catch(e){}
      R.push({t: (KIND_ONE(k) + ' ' + toFa(pick(r, k === 'statement' ? AD.sNo : AD.cNo) || '')) + ' — ' + (k === 'statement' ? (pick(r,AD.sName) || pick(r,AD.sParty) || '') : (pick(r,AD.cTitle) || '')), sub: String(admParty(k, r) || ''), age, late: age != null && age > 7, act: 'doc', id: String(pick(r,AD.id)), tag: st === 'رد داخلی' ? 'رد داخلی' : 'بررسی داخلی'}); });
    if(!R.length) return '';
    R.sort((a, b) => (b.late - a.late) || ((b.age || 0) - (a.age || 0)));
    const open = ADM_RQ_OPEN.has(k), L = open ? R : R.slice(0, 3);
    return '<section class="rq' + (open ? ' open' : '') + '"><header><span class="rq-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 12h10M4 18h7"/><path d="M17 15l2 2 3-4"/></svg></span><b>صف بررسی</b><em>' + toFa(R.length) + ' منتظر شما</em>'
      + (R.length > 3 ? '<button type="button" class="rq-more" data-rqtg="' + k + '">' + (open ? 'کمتر' : 'همه (' + toFa(R.length) + ')') + '</button>' : '') + '</header>'
      + '<div class="rq-l">' + L.map(x => '<button type="button" class="rq-r' + (x.late ? ' late' : '') + '" data-rqact="' + x.act + '" data-rqid="' + esc(x.id) + '" data-rqk="' + k + '"><span class="rq-tg">' + esc(x.tag) + '</span><span class="rq-tx"><b>' + esc(x.t) + '</b>' + (x.sub ? '<small>' + esc(x.sub) + '</small>' : '') + '</span>'
        + (x.age != null ? '<span class="rq-age">' + toFa(x.age) + ' روز</span>' : '') + '<span class="rq-go">بررسی ‹</span></button>').join('') + '</div></section>';
  }
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-rqtg], [data-rqact]'); if(!t) return; e.preventDefault(); e.stopPropagation();
    if(t.dataset.rqtg){ const k = t.dataset.rqtg; if(ADM_RQ_OPEN.has(k)) ADM_RQ_OPEN.delete(k); else ADM_RQ_OPEN.add(k); try{ localStorage.setItem(pjLs('admRqOpen'), JSON.stringify(Array.from(ADM_RQ_OPEN))); }catch(er){} const h = document.getElementById('admRq-' + k); if(h) h.innerHTML = admRqHtml(k); return; }
    if(t.dataset.rqact === 'ib'){ try{ window.ibOpenAny(t.dataset.rqid); }catch(er){} return; }
    try{ gotoAdminItem(t.dataset.rqk, t.dataset.rqid); }catch(er){} }, true);
  /* بازکشیدن فهرست فقط تکه‌های عوض‌شده را عوض می‌کند — رسیدن دادهٔ تازه (مثلاً رسیدگی صورت وضعیت‌ها چند صد میلی‌ثانیه بعد از باز شدن) کل فهرست را از نو نمی‌سازد. */
  function admMorph(a, b, d){
    const A = a.childNodes, B = b.childNodes;
    if(d > 5 || A.length !== B.length){ a.replaceChildren(...Array.from(B)); return; }
    const bl = Array.from(B);
    for(let x = 0; x < bl.length; x++){ const o = A[x], n = bl[x];
      if(o.nodeType !== n.nodeType || o.nodeName !== n.nodeName){ o.replaceWith(n); continue; }
      if(o.nodeType !== 1){ if(o.nodeValue !== n.nodeValue) o.nodeValue = n.nodeValue; continue; }
      if(o.outerHTML === n.outerHTML) continue;
      /* ویژگی‌ها در جا هم‌سان می‌شوند (شمار، کلاس وضعیت…)، بعد فرزندان */
      Array.from(o.attributes).forEach(t => { if(!n.hasAttribute(t.name)) o.removeAttribute(t.name); });
      Array.from(n.attributes).forEach(t => { if(o.getAttribute(t.name) !== t.value) o.setAttribute(t.name, t.value); });
      if(o.innerHTML !== n.innerHTML) admMorph(o, n, d + 1); }
  }
  function admSetHtml(box, html){
    /* اگر کس دیگری (اسکلت، پیام خالی) محتوا را عوض کرده، ساخت کامل */
    const mine = box.__ah && box.childNodes.length && box.firstElementChild === box.__af;
    if(mine && box.__ah === html) return;
    box.__ah = html;
    if(!mine){ box.innerHTML = html; box.__af = box.firstElementChild; return; }
    try{ const t = document.createElement('template'); t.innerHTML = html; admMorph(box, t.content, 0); }catch(e){ box.innerHTML = html; }
    box.__af = box.firstElementChild;
  }
  function renderAdminListIn(items){
    adminOpenSnap = snapAdminOpen();
    if(!document.getElementById('admList-statement')) renderAdminSkeleton();
    refreshAdmPending();
    refreshGenPeople();
    const admBar = document.getElementById('admJumpBar');
    if(admBar) admBar.innerHTML = ADM_ORDER.map(k =>
      '<button type="button" class="mini' + (typeof admCat !== 'undefined' && admCat === k ? ' on' : '') + '" data-jumpadm="secAdm'+k+'">'
      + '<span class="jlbl">' + KIND_LABEL[k] + ' (' + toFa(items.filter(x => x.kind === k).length) + ')</span></button>').join('');
    const kindFilter = document.getElementById('fAdmKind').value;
    const otherFilter = !!(document.getElementById('fAdmParty').value
      || document.getElementById('fAdmNotify').value);

    /* موارد تکمیل‌شده ته فهرست می‌روند. کارِ باز باید بالا باشد؛
       چیزی که تمام شده فقط برای مرور لازم است. ترتیب داخل هر گروه
       دست نمی‌خورد. */
    const admFinished = x0 => {
      const x = x0.kind === 'contract' ? {kind: x0.kind, row: admEff('contract', x0.row)} : x0;
      const st = String(pick(x.row, AD.review) || '');
      if(st === 'تایید شده' || st === RV_PAID || st === RV_CANCEL) return true;
      if(x.kind === 'statement') return !!String(pick(x.row,AD.sPayDate) || '').trim();
      if(x.kind === 'minute')    return mnDone(x.row);
      if(x.kind === 'letter'){
        const n = String(pick(x.row,AD.lNotify) || '');
        return n === 'برون‌سازمانی' || n === 'درون‌سازمانی';
      }
      if(x.kind === 'design')
        return ['تأیید شده','برای اجرا'].indexOf(exact(x.row,'وضعیت مدرک')) !== -1;
      return false;
    };

    let ltrSeg = '';
    let curCatL = ''; try{ curCatL = admCat; }catch(e){}
    const lazyOff = !!(qAdmin || kindFilter || otherFilter || elVal('fAdmOwner')) || !curCatL;
    try{ window.__admLzClear(); }catch(e){}
    ADM_ORDER.forEach(k => {
      try{ window.__admLzReset(50); }catch(e){}
      const raw0 = items.filter(x => x.kind === k);
      /* تفکیک دیسیپلین اسناد طراحی: نوار رشته‌ها بالای فهرست؛ با انتخاب یکی، فقط اسناد همان رشته */
      const dDisc = k === 'design' ? dsDiscSel() : '';
      const raw = dDisc ? raw0.filter(x => dsDiscs(pick(x.row,AD.dDisc)).indexOf(dDisc) !== -1 || (dDisc === 'بدون رشته' && !dsDiscs(pick(x.row,AD.dDisc)).length)) : raw0;
      const list = raw.filter(x => !admFinished(x)).concat(raw.filter(admFinished));
      const box = document.getElementById('admList-' + k);
      const cnt = document.getElementById('admCount-' + k);
      const sec = document.getElementById('secAdm' + k);
      const form = document.querySelector('[data-new-kind="'+k+'"][data-persist="1"]');
      const addBtn = document.querySelector('button[data-addkind="'+k+'"]');

      // با فیلتر، فقط بخش‌های مرتبط دیده می‌شوند
      const hide = (kindFilter && kindFilter !== k) || (otherFilter && !list.length);
      [sec, box, form, addBtn].forEach(el => { if(el) el.style.display = hide ? 'none' : ''; });
      if(form) form.style.display = hide || kindFilter || otherFilter ? 'none' : '';

      if(cnt) cnt.textContent = toFa(admColl(list).length);



      // آخرین شماره در سرتیتر دسته (نامه و قرارداد)
      const lastEl = document.getElementById('admLast-' + k);
      if(lastEl){
        let lastNo = '';
        if(k === 'letter' || k === 'contract'){
          const keys = (k === 'letter') ? AD.lNo : AD.cNo;
          const nums = admOwnNoRows(k, list.map(x => x.row), keys).map(r => pick(r, keys)).filter(Boolean);
          if(nums.length){
            lastNo = nums.slice().sort((a,b) => {
              const na = (toEn(a).match(/\d+/g) || []).reduce((s,n) => s*10000 + (+n), 0);
              const nb = (toEn(b).match(/\d+/g) || []).reduce((s,n) => s*10000 + (+n), 0);
              return nb - na;
            })[0];
          }
        }
        if(lastNo){
          const tail = (toEn(lastNo).match(/\d+/g) || []).slice(-1)[0] || lastNo;
          lastEl.innerHTML = 'آخرین شماره <b style="font-family:var(--m);font-size:14px;">'
            + toFa(tail) + '</b>';
          lastEl.title = lastNo;
          lastEl.style.display = '';
        }else{
          lastEl.textContent = '';
          lastEl.style.display = 'none';
        }
      }
      if(k === 'design' && box){
        let sm = document.getElementById('dccSum');
        if(!sm){ sm = document.createElement('div'); sm.id = 'dccSum'; box.parentElement && box.parentElement.insertBefore(sm, box); }
        sm.style.display = hide ? 'none' : '';
        if(!hide) sm.innerHTML = dccSummaryHtml(raw0.map(x => x.row), dDisc);
      }
      if(!box || hide) return;
      /* فقط دستهٔ باز ساخته می‌شود؛
         بقیه هنگام باز شدن در admSetCat. جست‌وجو و فیلتر همه را نشان می‌دهند. */
      if(!lazyOff && k !== curCatL){ box.__lazy = 1; box.innerHTML = ''; return; }
      box.__lazy = 0;
      if(k === 'letter' && box && !hide){
        /* صندوق ورودی/خروجی، بعد دامنه (برون‌سازمانی/درون‌سازمانی) و «رونوشت به من» */
        const isCc = x => ltrCcMine(x.row);
        const scOk = x => admLtrSc === 'in' ? ltrIsIn(x.row) : admLtrSc === 'ex' ? !ltrIsIn(x.row) : true;
        const nIn = list.filter(x => ltrDirOf(x.row) === 'دریافتی' && scOk(x)).length, nOut = list.filter(x => ltrDirOf(x.row) !== 'دریافتی' && scOk(x)).length;
        const nCc = list.filter(isCc).length, inDir = list.filter(x => ltrDirOf(x.row) === admLtrDir);
        /* صندوق نامه — سه پوشه (ورودی، خروجی، رونوشت‌ها) با شمار ندیده‌ها، و دامنه */
        const unIn = list.filter(x => ltrDirOf(x.row) === 'دریافتی' && scOk(x) && ltrUnread(x.row)).length, unCc = list.filter(x => isCc(x) && ltrUnread(x.row)).length;
        
        
        /* همان کنترل تکه‌ای همیشگی؛ سه پوشه (ورودی، خروجی، رونوشت‌ها) با شمار «تازه»، و دامنه */
        const seg = (on, attr, d, t, n, un, cls) => '<button type="button" role="tab" class="lf-' + cls + (on ? ' on' : '') + (!n && !on ? ' is-zero' : '') + '" ' + attr + '>'
          + '<span class="lf-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></svg>' + (un ? '<em class="ltr-un">' + toFa(un) + '</em>' : '') + '</span>'
          + '<span class="lf-t">' + t + '</span><i>' + toFa(n) + '</i></button>';
        ltrSeg = '<div class="lmx"><div class="ltr-seg ltr-seg3" role="tablist">'
          + seg(admLtrDir === 'دریافتی' && admLtrSc !== 'cc', 'data-ltrseg="دریافتی"', 'M20 12H7M12 6l-6 6 6 6', '<span class="ltr-sw">صندوق </span>ورودی', nIn, unIn, 'in')
          + seg(admLtrDir === 'ارسالی' && admLtrSc !== 'cc', 'data-ltrseg="ارسالی"', 'M4 12h13M12 6l6 6-6 6', '<span class="ltr-sw">صندوق </span>خروجی', nOut, 0, 'out')
          + seg(admLtrSc === 'cc', 'data-ltrscf="cc"', 'M17 20h5v-2a3 3 0 00-5.4-1.8M9 20H2v-2a4 4 0 017.5-2M16 7a3 3 0 11-6 0 3 3 0 016 0z', 'رونوشت‌ها', nCc, unCc, 'cc') + '</div>'
          + (admLtrSc === 'cc' ? '' : '<div class="ltr-scs" role="tablist">' + [['', 'همه', inDir.length], ['ex', 'برون‌سازمانی', inDir.filter(x => !ltrIsIn(x.row)).length], ['in', 'درون‌سازمانی', inDir.filter(x => ltrIsIn(x.row)).length]]
            .map(([v, t, n]) => '<button type="button" class="' + (admLtrSc === v ? 'on' : '') + (v === 'in' ? ' in' : '') + '" data-ltrscf="' + v + '">' + t + ' <i>' + toFa(n) + '</i></button>').join('') + '</div>') + '</div>';
      }
      if(!list.length){
        const filt = !!(qAdmin || otherFilter || elVal('fAdmOwner') || dDisc);
        box.innerHTML = '<div class="empty" style="margin:10px 0 14px;">' + (filt
          ? 'با این جست‌وجو یا فیلتر موردی نیست. جست‌وجو یا فیلتر را تغییر دهید.'
          : 'هنوز موردی ثبت نشده است. ' + (can('write.adm') ? 'اولین مورد را از «ثبت تازه» ثبت کنید.' : 'موارد تازه همین‌جا نمایش داده می‌شوند.')) + '</div>';
        return;
      }
      /* ترتیب: تازه‌ترین همان ترتیب کامل پیش‌فرض است (تاریخ، زمان ثبت، شماره)؛ بقیه دستی */
      let rows = sortAdmin(k, list.map(x => x.row));
      rows = admSortRows(k, rows);
      /* گروه‌بندی هرگز با مرتب‌سازی عوض نمی‌شود؛ ترتیب داخل هر گروه (و زیرگروه) اعمال می‌شود. برای ترتیب سراسری، گروه‌بندی را «بدون گروه» کنید */
      const grp = admGrpOf(k);
      if(k === 'letter'){
        
        rows = admLtrSc === 'cc' ? rows.filter(r => ltrCcMine(r))
          : rows.filter(r => ltrDirOf(r) === admLtrDir && (admLtrSc === 'in' ? ltrIsIn(r) : admLtrSc === 'ex' ? !ltrIsIn(r) : true));
        if(!rows.length){ box.innerHTML = '<div class="empty" style="margin:10px 0 14px;">' + (admLtrSc === 'cc' ? 'رونوشتی برای شما نیست.' : 'نامهٔ ' + admLtrDir + (admLtrSc === 'in' ? ' درون‌سازمانی' : admLtrSc === 'ex' ? ' برون‌سازمانی' : '') + ' ثبت نشده است.') + '</div>'; return; }
      }

      /* نمای جدولی: هر گروه یک جدول رجیستر */
      if(admView === 'table'){
        /* رجیستر: یک جدول واحد برای کل دسته، به همان ترتیب انتخابی */
        box.innerHTML = admTableHtml(k, rows);
        return;
      }
      // صورتجلسه: هر جلسه یک پنجره، بندها داخلش
      if(k === 'minute'){
        if(grp === 'none'){
          box.innerHTML = '<div class="adm-fast">' + rows.map(row => admFastRow('minute', row)).join('') + '</div>';
          return;
        }
        if(admView === 'fast'){
          /* هر جلسه یک کارت با خلاصه و پیشرفت؛ بندها زیرش به ترتیب ردیف */
          box.innerHTML = admGroupsHtml('minute', rows, items => '<div class="adm-fast">' + items.map(row => admFastRow('minute', row)).join('') + '</div>');
          return;
        }
        const byMeet = new Map();
        rows.forEach(row => {
          const mid = pick(row,AD.mId) || pick(row,AD.mSubject) || 'بدون شناسه';
          if(!byMeet.has(mid)) byMeet.set(mid, []);
          byMeet.get(mid).push(row);
        });
        box.innerHTML = Array.from(byMeet.values()).map(items => minuteCard(items)).join('');
        return;
      }

      // شمارهٔ سند برای مرتب‌سازی نزولی
      const noVal = t => (toEn(String(t || '')).match(/\d+/g) || [])
        .reduce((n, x) => n * 10000 + (+x), 0);

      /* قرارداد: الحاقیه‌ها زیر قرارداد اصلی (همان شماره)، مثل ویرایش‌های سند طراحی؛
         هر جا قرارداد اصلی هست الحاقیه‌اش همان‌جا می‌آید، نه جدا در گروه دیگر */
      const cAdds = new Map();
      if(k === 'contract'){
        const mains = new Map();
        rows.forEach(row => { const nk = cctNoK(row); if(nk && !cctAddV(row) && !mains.has(nk)) mains.set(nk, row); });
        rows = rows.filter(row => { const nk = cctNoK(row); if(!nk || !cctAddV(row) || !mains.has(nk)) return true;
          const m = mains.get(nk); if(!cAdds.has(m)) cAdds.set(m, []); cAdds.get(m).push(row); return false; });
        cAdds.forEach(L => L.sort((a2, b2) => cctAddV(b2) - cctAddV(a2)));   // جدیدترین الحاقیه اول
      }
      /* صورت وضعیت: نسخه‌های اصلاحی (Rev) یک صورت وضعیت زیر آخرین نسخه */
      if(k === 'statement'){
        const rv = row => +(toEn(sRevRaw(row)).match(/\d+/) || [0])[0];
        const keyOf = row => { const no = toEn(String(pick(row,AD.sNo) || '')).replace(/\s+/g, ''); if(!no) return ''; let p0 = ''; try{ p0 = normName(ctrCanon(String(pick(row,AD.sParty) || ''))); }catch(e){} return p0 + '|' + toEn(String(pick(row,AD.sCno) || '')).replace(/\s+/g, '') + '|' + no; };
        const G = new Map();
        rows.forEach(row => { const kk = keyOf(row); if(!kk) return; if(!G.has(kk)) G.set(kk, []); G.get(kk).push(row); });
        const drop = new Set();
        G.forEach(L => { if(L.length < 2 || !L.some(x => rv(x) > 0)) return; L.sort((a2, b2) => rv(b2) - rv(a2)); cAdds.set(L[0], L.slice(1)); L.slice(1).forEach(x => drop.add(x)); });
        if(drop.size) rows = rows.filter(row => !drop.has(row));
      }
      const fastOf = row => {
        const ad = cAdds.get(row);
        if(!ad || !ad.length) return admFastRow(k, row);
        let E = null; try{ if(k === 'contract') E = cctEndOf(row); }catch(e){}
        /* الحاقیه‌ها/نسخه‌ها بسته‌اند؛ با دکمهٔ «N الحاقیه» باز می‌شوند */
        const gk = k + ':' + String(pick(row,AD.id) || ''), op = (window.__afrAddOpen || (window.__afrAddOpen = new Set())).has(gk);
        const tgl = t => '<button type="button" class="afr-adt" data-afradt="' + esc(gk) + '" aria-expanded="' + op + '"><b>' + t + '</b><i aria-hidden="true">▾</i></button>';
        if(k === 'statement') return '<div class="afr-cg' + (op ? ' op' : '') + '">' + admFastRow(k, row)
          + '<div class="afr-adds"><div class="afr-adh">' + tgl(toFa(ad.length) + ' نسخهٔ قبلی') + '</div>'
          + '<div class="afr-adl">' + ad.map(a2 => admFastRow(k, a2).replace('class="afr ', 'class="afr afr-add ')).join('') + '</div></div></div>';
        return '<div class="afr-cg' + (op ? ' op' : '') + '">' + admFastRow(k, row)
          + '<div class="afr-adds"><div class="afr-adh">' + tgl(toFa(ad.length) + ' الحاقیه') + (E && E.end ? '<span>اتمام مؤثر ' + esc(toFa(E.end)) + (E.by ? ' (الحاقیه ' + toFa(E.by) + ')' : '') + '</span>' : '')
          + ((function(){ try{ return canEditAdm(k, row); }catch(e){ return false; } })() ? '<button type="button" class="afr-addend" data-ctaddend="' + esc(pick(row,AD.id)) + '">+ الحاقیهٔ تازه</button>' : '') + '</div>'
          + '<div class="afr-adl">' + ad.map(a2 => admFastRow(k, a2).replace('class="afr ', 'class="afr afr-add ')).join('') + '</div></div></div>';
      };
      // در قرارداد و نامه، زیر نام هر فرد بر اساس شمارهٔ سند هم تیتر می‌خورد
      /* زیرگروه انتخابی، بعد همان بدنهٔ قبلی */
      const subK = (k in ADM_SUB_OPTS) ? admSubOf(k) : 'none';
      let subSeq = 0;
      const bodyHtml = items => subK !== 'none' ? admSubHtml(k, subK, items, bodyHtml0, String(++subSeq) + ':' + String(pick(items[0] || {}, AD.id) || '')) : bodyHtml0(items);
      const bodyHtml0 = items => {
        /* فهرست سریع: بدون گروه‌بندی شماره، فقط سطرهای فشرده */
        if(admView === 'fast')
          return admFastList(items, fastOf);
        if((k !== 'contract' && k !== 'letter') || admManual(k))
          return '<div class="adm-list-grid">'
            + items.map(row => admCard(k, row, true)).join('') + '</div>';

        const keys = (k === 'letter') ? AD.lNo : AD.cNo;
        const label = (k === 'letter') ? 'نامهٔ شمارهٔ' : 'قرارداد شمارهٔ';
        const byNo = new Map();
        items.flatMap(row => [row].concat(cAdds.get(row) || [])).forEach(row => {
          const no = String(pick(row, keys) || '').trim() || 'بدون شماره';
          if(!byNo.has(no)) byNo.set(no, []);
          byNo.get(no).push(row);
        });
        return Array.from(byNo.entries())
          .sort((a2, b2) => noVal(b2[0]) - noVal(a2[0]))
          .map(([no, list2]) =>
            '<div class="zone-head sm no-head">'
            + '<b>' + (no === 'بدون شماره' ? 'بدون شماره' : (label + ' ' + esc(window.noFa(no)))) + '</b>'
            + '<span class="n">' + toFa(list2.length) + ' مورد</span></div>'
            + '<div class="adm-list-grid">'
            + list2.map(row => admCard(k, row, true)).join('') + '</div>').join('');
      };

      /* بدون گروه: یک فهرست پیوسته به همان ترتیب انتخابی */
      if(grp === 'none'){
        admSetHtml(box, subK !== 'none' ? bodyHtml(rows) : admView === 'fast'
          ? admFastList(rows, fastOf)
          : '<div class="adm-list-grid">' + rows.flatMap(row => [row].concat(cAdds.get(row) || [])).map(row => admCard(k, row, true)).join('') + '</div>');
        return;
      }
      if(grp === 'party' && k !== 'design'){ admSetHtml(box, admByPartyHtml(k, rows, bodyHtml, true)); return; }
      if(k === 'design') dsGrpMode = grp;
      /* زیرپنجره‌ها بر اساس وضعیت ابلاغ، به ترتیب مسیر کار:
         در حال تنظیم ← درون‌سازمانی ← برون‌سازمانی ← بن‌بست ← بدون وضعیت.
         داخل هر زیرپنجره همان ترتیب انتخابی می‌ماند. */
      admSetHtml(box, admGroupsHtml(k, rows, bodyHtml));
    });
    /* صف بررسی هر بخش اسناد — آنچه منتظر اقدام من است: دریافتی‌های مکاتبات، بررسی داخلیِ تأییدنشده، ترنسمیتال‌ها */
    try{ ADM_ORDER.forEach(k => { const lb = document.getElementById('admList-' + k); if(!lb || !lb.parentNode) return;
        let host = document.getElementById('admRq-' + k); if(!host){ host = document.createElement('div'); host.id = 'admRq-' + k; host.className = 'adm-rq'; }
        const anchor = (k === 'letter' && document.getElementById('ltrSegHost')) || lb; if(host.nextElementSibling !== anchor) anchor.parentNode.insertBefore(host, anchor);
        host.innerHTML = admRqHtml(k); }); }catch(e){}
    /* ارسالی / دریافتی: زبانه‌های بالای نوار ابزار نامه‌ها، نه داخل فهرست */
    { const lb = document.getElementById('admList-letter');
      if(lb && lb.parentNode){
        let host = document.getElementById('ltrSegHost');
        if(!host){ host = document.createElement('div'); host.id = 'ltrSegHost'; lb.parentNode.insertBefore(host, lb); }
        host.innerHTML = (ltrSeg && lb.style.display !== 'none') ? ltrSeg : '';
      } }
    restoreAdminOpen(adminOpenSnap);
    refreshSecAlerts();
    markAlertCards('#adminView');
    try{
      const av = document.getElementById('adminView');
      const srch = !!(qAdmin || kindFilter || otherFilter || elVal('fAdmOwner'));
      admCatsPaint(adminAll, srch ? items : null);
      if(av) av.classList.toggle('searching', srch);
      /* جست‌وجو در همهٔ بخش‌ها: بخش دستهٔ فعلی (که نوار جست‌وجو در آن است) اول می‌آید تا نوار از جایش پایین نرود */
      if(av && srch && admCat){ const hs = document.getElementById('secAdm' + admCat), f0 = av.querySelector(':scope > .adm-sec'); if(hs && f0 && hs !== f0 && hs.parentNode === av) av.insertBefore(hs, f0); }
      admSetCat(admCat, true);
      /* جست‌وجو: هر بخشی که نتیجه دارد باز می‌شود و بخش‌های بی‌نتیجه
         پنهان می‌مانند؛ قبلاً نتیجه‌ها داخل بخش‌های بسته گم می‌شدند. */
      if(av) av.querySelectorAll(':scope > .adm-sec').forEach(sec => {
        const k2 = String(sec.id || '').replace('secAdm', '');
        if(!srch){ sec.classList.remove('nores'); return; }
        const has = k2 === 'chore' ? false : items.some(x => x.kind === k2);
        sec.classList.toggle('nores', !has);
        if(has && !sec.classList.contains('open')){
          sec.classList.add('open');
          const ar = sec.querySelector('.adm-sec-head .sec-ar'); if(ar) ar.textContent = '▴';
        }
      });
      let none = av && av.querySelector(':scope > .adm-noresult');
      if(av && srch && !items.length){
        if(!none){ none = document.createElement('div'); none.className = 'adm-noresult'; av.appendChild(none); }
        none.innerHTML = '<b>نتیجه‌ای پیدا نشد</b><span>' + (qAdmin ? 'برای «' + esc(qAdmin) + '» ' : '') + 'در هیچ بخشی موردی نیست.</span>';
      }else if(none) none.remove();
    }catch(e){}
  }

  const adminFilters = filterGroup([
    {id:'fAdmKind',   val: x => x.kind, fixed:true},
    {id:'fAdmParty',  val: x => admParty(x.kind, x.row)},
    {id:'fAdmNotify', val: x => admNotify(x.kind, admEff(x.kind, x.row))}
  ], () => adminAll, () => applyAdminFilters());

  // انتخاب مسئول، جدا از موتور فیلتر چون لیست کشویی عکس‌دار است
  function admOwnerFilter(list){
    const who = elVal('fAdmOwner');
    if(!who) return list;
    return list.filter(x =>
      nameKey(pick(x.row, AD_OWNER[x.kind] || ['مسئول'])) === nameKey(who));
  }

  /* وضعیت باز و بستهٔ دسته‌ها و گروه‌های مسئول، بین دو بار کشیدن حفظ می‌شود */
  function snapAdminOpen(){
    const secs = [], owners = [];
    document.querySelectorAll('#adminView .adm-sec').forEach(x => {
      if(x.classList.contains('open') && x.id) secs.push(x.id);
    });

    return {secs, owners};
  }
  function restoreAdminOpen(snap){
    if(!snap) return;
    snap.secs.forEach(id => {
      const x = document.getElementById(id);
      if(!x) return;
      x.classList.add('open');
      const ar = x.querySelector('.adm-sec-head .sec-ar');
      if(ar) ar.textContent = '▴';
    });

  }

  /* فیلترهای سریع اسناد (همیشه پیدا، بالای فهرست): همه، باز، نیاز به توجه، بحرانی، منتظر من، تمام‌شده + بازهٔ تاریخ.
     معیارها همان هشدار و وضعیت کارت‌ها (admCardAlert، admCardHot، admDoneState) است، نه قاعدهٔ تازه. */
  const AQ = {f: '', from: '', to: '', st: '', amin: 0, amax: 0};
  const AQ_ST = ['در حال تنظیم', 'بررسی داخلی', 'رد داخلی', 'تأیید داخلی', 'بررسی پیمانکار', 'رد پیمانکار', 'تأیید پیمانکار', 'بررسی کارفرما', 'رد کارفرما', 'تایید شده', 'پرداخت شده'];
  /* فیلترهای پیشرفته در پنل «فیلتر دفتر فنی»: مرحلهٔ رسیدگی و بازهٔ مبلغ (صورت وضعیت و قرارداد) */
  function aqExtraEnsure(){ const F = document.getElementById('admTabFilters'); if(!F || F.querySelector('[data-aqst]')) return; const rs = F.querySelector('#fAdmReset');
    const html = '<div class="field aq-dtf"><label>بازهٔ تاریخ</label><span><input type="text" class="date-in" data-aqd="from" placeholder="از تاریخ" inputmode="numeric"><input type="text" class="date-in" data-aqd="to" placeholder="تا تاریخ" inputmode="numeric"></span></div>'
      + '<div class="field aq-f"><label>مرحلهٔ رسیدگی</label><select data-aqst="1"><option value="">همه</option>' + AQ_ST.map(x => '<option>' + x + '</option>').join('') + '</select></div>'
      + '<div class="field aq-f aq-amt"><label>مبلغ (تومان)</label><span><input type="text" data-aqa="amin" inputmode="numeric" placeholder="از"><input type="text" data-aqa="amax" inputmode="numeric" placeholder="تا"></span></div>';
    if(rs) rs.insertAdjacentHTML('beforebegin', html); else F.insertAdjacentHTML('beforeend', html);
    if(rs && !rs.__aq){ rs.__aq = 1; rs.addEventListener('click', () => { AQ.st = ''; AQ.amin = 0; AQ.amax = 0; AQ.from = ''; AQ.to = ''; F.querySelectorAll('[data-aqst], [data-aqa], [data-aqd]').forEach(i => { i.value = ''; }); applyAdminFilters(); }); } }
  document.addEventListener('change', e => { const t = e.target; if(!t.closest) return; if(t.matches('[data-aqst]')){ AQ.st = t.value; applyAdminFilters(); } else if(t.matches('[data-aqa]')){ AQ[t.dataset.aqa] = (+toEn(String(t.value).replace(/[,،\s]/g, '')) || 0) * 10; applyAdminFilters(); } });
  const AQ_STK = new Set(['statement', 'contract']);
  function aqAdvOk(x){ if(!AQ_STK.has(x.kind)) return true; if(AQ.st){ let v = ''; const er = admEff(x.kind, x.row); try{ v = String(effectiveReview(er) || pick(er, AD.review) || ''); }catch(e){} if(v !== AQ.st) return false; }
    if(AQ.amin || AQ.amax){ const a = moneyNum(pick(x.row, x.kind === 'statement' ? AD.sAmount : AD.cAmount)) || 0; if(AQ.amin && a < AQ.amin) return false; if(AQ.amax && a > AQ.amax) return false; }
    return true; }
  const AQ_F = [['', 'همه'], ['open', 'باز'], ['alert', 'نیاز به توجه'], ['hot', 'بحرانی'], ['mine', 'منتظر من'], ['done', 'تمام‌شده']];
  const aqDateOf = x => { const r = admEff(x.kind, x.row); const v = exact(r, 'تاریخ ارسال') || exact(r, 'تاریخ') || exact(r, 'تاریخ جلسه') || ''; return normDate(v) || ''; };
  /* وضعیت هر سند در یک دور فیلتر/شمارش فقط یک بار حساب می‌شود */
  let aqMemo = null, aqMemoT = 0;
  function aqOk(x, f){ const k = x.kind, r = admEff(x.kind, x.row); let me = ''; try{ me = nameKey(activeUserName()); }catch(e){}
    if(!aqMemo || Date.now() - aqMemoT > 400){ aqMemo = new Map(); aqMemoT = Date.now(); setTimeout(() => { aqMemo = null; }, 0); }
    let M = aqMemo.get(r); if(!M){ M = {}; aqMemo.set(r, M); }
    const done = M.d != null ? M.d : (M.d = (() => { try{ return admDoneState(k, r).cls === 'ok'; }catch(e){ return false; } })());
    if(f === 'open') return !done; if(f === 'done') return done;
    if(f === 'alert'){ if(done) return false; return M.a != null ? M.a : (M.a = (() => { try{ return !!admCardAlert(k, r); }catch(e){ return false; } })()); }
    if(f === 'hot'){ if(done) return false; return M.h != null ? M.h : (M.h = (() => { try{ return !!admCardHot(k, r); }catch(e){ return false; } })()); }
    if(f === 'mine'){ if(done) return false; try{ if(nameKey(String(pick(r, AD_OWNER[k] || ['مسئول']) || '')) === me) return true; }catch(e){} try{ return reviewersOf(r).some(n => nameKey(n) === me); }catch(e){ return false; } }
    return true; }
  function aqDateOk(x){ if(!AQ.from && !AQ.to) return true; const d = aqDateOf(x); if(!d) return false; return (!AQ.from || d >= AQ.from) && (!AQ.to || d <= AQ.to); }
  function aqPaint(base){ try{ const X = document.querySelector('#adminView > .adm-xwrap'), F = document.querySelector('#adminView .adm-srch .ftb'); if(X && F) F.appendChild(X); }catch(e){}
    /* فیلترهای پنل بنا به دستهٔ فعلی (هر دسته فقط فیلترهای مربوط به خودش) */
    try{ let c0 = ''; try{ c0 = admCat || ''; }catch(e){} const TF = document.getElementById('admTabFilters'); if(TF) TF.dataset.cat = c0; }catch(e){}
    try{ admJbSync(); }catch(e){}
    let bar = document.getElementById('admQuick'); const vb = document.getElementById('admViewBar'); if(!vb) return;
    if(!bar){ bar = document.createElement('div'); bar.id = 'admQuick'; bar.className = 'aq'; }
    /* هر دسته بدنهٔ خودش را دارد و نوار نما بین آن‌ها جابه‌جا می‌شود؛ جست‌وجو و فیلتر سریع همیشه همراه نوار نما در دستهٔ فعلی */
    if(bar.nextElementSibling !== vb) vb.parentNode.insertBefore(bar, vb);
    try{ const SB = document.querySelector('#adminView .adm-srch'), C = vb.parentNode; if(SB && C.firstElementChild !== SB) C.prepend(SB);
      /* «ثبت تازه» دکمهٔ اصلی در همین نوار؛ فرم فقط وقتی باز است دیده می‌شود */
      const nf = C.querySelector(':scope > .nf'), F = SB && SB.querySelector('.ftb'); let nb = document.getElementById('admNewBtn');
      if(F){ if(!nb){ nb = document.createElement('button'); nb.type = 'button'; nb.id = 'admNewBtn'; nb.className = 'adm-newbtn'; F.appendChild(nb); } else if(nb.parentNode !== F) F.appendChild(nb);
        /* «نمایش»: نوع نما، گروه‌بندی و ترتیب در یک منوی شناور (به‌جای یک ردیف کامل) */
        let vbb = document.getElementById('admViewBtn'); if(!vbb){ vbb = document.createElement('button'); vbb.type = 'button'; vbb.id = 'admViewBtn'; vbb.className = 'adm-tbtn'; vbb.setAttribute('aria-expanded', 'false'); vbb.setAttribute('aria-label', 'نما: نوع نمایش، گروه‌بندی و ترتیب'); vbb.title = 'نما';
          vbb.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.8"/></svg>'; }
        if(!F.contains(vbb)) F.appendChild(vbb); /* گروه ابزار (.ut) آن را کنار فیلتر می‌برد */ if(nb.parentNode === F && F.lastElementChild !== nb) F.appendChild(nb);
        let ck = ''; try{ ck = admCat || ''; }catch(e){} const lb = nf ? String((nf.querySelector('.nf-toggle b') || {}).textContent || '').replace(/\?/g, '').trim() : ''; nb.hidden = !nf || !!(ck && window.docNewOk && !window.docNewOk(ck)); const h = '<span>+</span>' + esc(lb || 'ثبت تازه'); if(nb.__h !== h){ nb.innerHTML = h; nb.__h = h; } } }catch(e){}
    if(!base) return;
    let cat = ''; try{ cat = admCat || ''; }catch(e){} const B = base.filter(x => !cat || x.kind === cat);
    let M = bar.querySelector(':scope > .aq-main'); if(!M){ bar.innerHTML = '<div class="aq-main"></div><div class="aq-side"></div>'; M = bar.firstChild; }
    M.innerHTML = '<div class="aq-ch" role="tablist">' + AQ_F.map(([f, t]) => { const n = admColl(B).filter(x => aqOk(x, f) && aqDateOk(x)).length; return '<button type="button" role="tab" aria-selected="' + (AQ.f === f) + '" class="' + (AQ.f === f ? 'on ' : '') + (f || 'all') + (n ? '' : ' z') + '" data-aqf="' + f + '"><s class="aq-d" aria-hidden="true"></s>' + t + '<i>' + toFa(n) + '</i></button>'; }).join('') + '</div>'
      /* بازهٔ تاریخ به پنل فیلتر رفت تا بالای فهرست خلوت بماند؛ اینجا فقط یادآور بازهٔ فعال */
      + (AQ.from || AQ.to ? '<span class="aq-dtx">' + esc((AQ.from ? 'از ' + toFa(AQ.from) : '') + (AQ.to ? ' تا ' + toFa(AQ.to) : '')) + '</span>' : '')
      /* زیرگروه فعال به‌صورت چیپ با × تا با یک لمس برداشته شود */
      + (function(){ try{ if(!(cat in ADM_SUB_OPTS)) return ''; const v = admSubOf(cat); if(v === 'none') return ''; const o = ADM_SUB_OPTS[cat].find(x => x[0] === v);
          return '<button type="button" class="aq-sub" data-aqsubx="1" title="برداشتن زیرگروه" aria-label="برداشتن زیرگروه ' + esc(o ? o[1] : '') + '"><span>زیرگروه: <b>' + esc(o ? o[1] : v) + '</b></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg></button>'; }catch(e){ return ''; } })()
      + (AQ.f || AQ.from || AQ.to ? '<button type="button" class="aq-x" data-aqx="1">پاک کردن</button>' : '');
    try{ document.querySelectorAll('[data-aqd]').forEach(i => { const v = AQ[i.dataset.aqd] ? toFa(AQ[i.dataset.aqd]) : ''; if(document.activeElement !== i && i.value !== v) i.value = v; }); }catch(e){} }
  document.addEventListener('click', e => { if(!e.target.closest || e.target.closest('.adm-srch .adm-xwrap')) return; document.querySelectorAll('#adminView .adm-srch .adm-xbar:not([hidden])').forEach(b => { b.hidden = true; const t = b.parentNode.querySelector('[data-admxtg]'); if(t) t.setAttribute('aria-expanded', 'false'); }); });
  /* نوار پرش شناور دسکتاپ: وقتی نوار دسته‌ها بالای صفحه دیده نمی‌شود (اسکرول یا چیدمان)، وسط ستون اسناد */
  function admJbSync(){ const AV = document.getElementById('adminView'), J = document.getElementById('admJumpBar'), C = document.getElementById('admCats');
    if(!J) return; let on = J.classList.contains('jb-on');
    if(AV && innerWidth >= 1180 && AV.getClientRects().length && !AV.classList.contains('adm-home') && J.children.length){ /* ارتفاع سربرگ فقط هر ثانیه یک بار خوانده می‌شود: getComputedStyle روی ریشه در هر فریم اسکرول، محاسبهٔ استایل کل فهرست را اجبار می‌کرد */ const nw = performance.now(); if(!admJbSync.__hdT || nw - admJbSync.__hdT > 1000){ admJbSync.__hdT = nw; admJbSync.__hd = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdh')) || 64; } const hd = admJbSync.__hd;
      /* دو آستانه (ورود/خروج) تا نزدیک لبه، نوار پشت‌سرهم باز و بسته نشود */
      const b = (!C || !C.getClientRects().length || C.offsetHeight === 0) ? -1e9 : C.getBoundingClientRect().bottom;
      on = on ? b < hd + 24 : b < hd;
      if(on){ const r = AV.getBoundingClientRect(), x = Math.round(r.left + r.width / 2) + 'px', w = Math.round(r.width - 24) + 'px';
        if(J.__x !== x){ J.style.setProperty('--jbx', x); J.__x = x; } if(J.__w !== w){ J.style.setProperty('--jbw', w); J.__w = w; } } }
    else on = false;
    if(J.classList.contains('jb-on') !== on) J.classList.toggle('jb-on', on); }
  { let raf = 0; const q = () => { if(!raf) raf = requestAnimationFrame(() => { raf = 0; admJbSync(); }); }; addEventListener('scroll', q, {passive: true}); addEventListener('resize', q); document.addEventListener('click', () => setTimeout(q, 300)); }
  function admVbPop(open){ const vb = document.getElementById('admViewBar'), btn = document.getElementById('admViewBtn'); if(!vb || !btn) return;
    if(open == null) open = !vb.classList.contains('pop'); vb.classList.toggle('pop', open); btn.classList.toggle('on', open); btn.setAttribute('aria-expanded', open ? 'true' : 'false'); if(!open) return;
    const H = vb.parentNode, hr = H.getBoundingClientRect(), br = btn.getBoundingClientRect(), w = Math.min(360, hr.width);
    vb.style.top = Math.round(br.bottom - hr.top + 8) + 'px'; vb.style.left = Math.round(Math.max(0, Math.min(br.left - hr.left, hr.width - w))) + 'px'; vb.style.width = w + 'px'; }
  document.addEventListener('click', e => { if(!e.target.closest) return; if(e.target.closest('#admViewBtn')){ e.preventDefault(); admVbPop(); return; }
    const vb = document.getElementById('admViewBar'); if(vb && vb.classList.contains('pop') && !e.target.closest('#admViewBar')) admVbPop(false); });
  document.addEventListener('keydown', e => { if(e.key === 'Escape') admVbPop(false); });
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#admNewBtn'); if(!b) return; e.preventDefault();
    const vb = document.getElementById('admViewBar'), nf = vb && vb.parentNode.querySelector(':scope > .nf'); if(!nf) return; const t = nf.querySelector('.nf-toggle'); if(!nf.classList.contains('open') && t) t.click();
    setTimeout(() => { try{ const i = nf.querySelector('input:not([type=hidden]):not([hidden]), textarea, select:not([hidden])'); if(i){ i.__noPop = true; i.focus({preventScroll: true}); } }catch(er){} }, 60); });
  /* پنل شناور فیلتر با کلیک بیرون بسته می‌شود (نه روی منوهای کشویی خودش) */
  document.addEventListener('click', e => { const d = document.getElementById('admTabDrawer'); if(!d || !d.classList.contains('open') || !e.target.closest) return;
    if(e.target.closest('#admTabDrawer, [class*="ns-"], [class*="pcombo"], [class*="pc-"], .modal-bg, .fx-bg, .dp-pop, .jdp')) return; const t = d.querySelector('.fd-toggle'); if(t) t.click(); });
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-aqsubx]'); if(!b) return; e.preventDefault();
    const ss = document.getElementById('admSubSel'); if(ss){ ss.value = 'none'; ss.dispatchEvent(new Event('change', {bubbles: true})); } });
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-aqf], [data-aqx]'); if(!b) return; e.preventDefault();
    if(b.dataset.aqx){ AQ.f = ''; AQ.from = ''; AQ.to = ''; } else AQ.f = b.dataset.aqf; applyAdminFilters(); });
  document.addEventListener('change', e => { const i = e.target.closest && e.target.closest('[data-aqd]'); if(!i) return; AQ[i.dataset.aqd] = normDate(i.value) || ''; applyAdminFilters(); });
  /* شمار اسناد با همان معیار فیلترهای سریع (برای صفحهٔ آغاز اسناد و سربرگ هر بخش) */
  window.dsCount = (f, k) => { let n = 0; admColl(adminAll || []).forEach(x => { if(x && x.row && (!k || x.kind === k) && aqOk(x, f)) n++; }); return n; };
  window.dsQuick = f => { AQ.f = f || ''; applyAdminFilters(); };
  window.dsQuickOn = () => AQ.f;
  function applyAdminFilters(){
    const n = (adminFilters.any() ? 1 : 0) + (elVal('fAdmOwner') ? 1 : 0);
    markDrawer('admFilterDrawer', n);
    markDrawer('admTabDrawer', n);
    try{ aqExtraEnsure(); }catch(e){}
    const base0 = admOwnerFilter(adminFilters.apply(adminAll)).filter(aqAdvOk);
    try{ markDrawer('admTabDrawer', n + (AQ.st ? 1 : 0) + (AQ.amin || AQ.amax ? 1 : 0) + (AQ.from || AQ.to ? 1 : 0)); }catch(e){}
    try{ aqPaint(base0); }catch(e){}
    const base = base0.filter(x => aqOk(x, AQ.f) && aqDateOk(x));
    renderAdminList(base.filter(x => rowMatches([
      pick(x.row,AD.sName), pick(x.row,AD.cTitle),
      pick(x.row,AD.mSubject), pick(x.row,AD.lSubject), pick(x.row,AD.dTitle), pick(x.row,AD.dDisc),
      admParty(x.kind, x.row),
      pick(x.row, AD_OWNER[x.kind] || ['مسئول']),
      pick(x.row,AD.sNo), pick(x.row,AD.cNo), pick(x.row,AD.lNo), pick(x.row,AD.dNo),
      pick(x.row,AD.mText), pick(x.row,AD.sNote)], qAdmin)));
  }

