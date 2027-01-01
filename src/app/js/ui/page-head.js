  /* ====== سربرگ بخش‌های داخلی (رایانه و تبلت): همان نوار کوتاه صفحه‌های اصلی ======
     میز کار (#wsBar و پنجره‌های تمام‌صفحه)، فرم‌های «ثبت»، گزارش‌ها و اسناد همه همین را می‌کشند؛ استایل: css/704-hub.css. گوشی قالب خودش را دارد (hmbMob).
     o: {h رنگ، ic نشان، g دسته، t نام، s توضیح، live {t، c: h|ok} وضعیت زنده، back [صفت، نام]، star [بخش، کلید]، mid تکه‌ای کنار نام (html)، acts دکمه‌ها (html)} */
  const pgHue = k => hcOf(k).split('h-').pop();
  const phdGo = (at, t, ic) => '<button type="button" class="hub-go" ' + at + ' title="' + hubTx(t) + '">' + icon(ic || 'plus') + '<span>' + hubTx(t) + '</span></button>';
  /* نام بخش با دسته‌اش، و کنارش توضیح و وضعیت زنده */
  const phdName = o => { const L = o.live && o.live.t ? o.live : null; return '<div class="hub-tt"><small>' + hubTx(o.g) + '</small><h2 title="' + hubTx(o.t) + '">' + hubTx(o.t) + '</h2></div>'
    + (L || o.s ? '<div class="hub-nf' + (L && o.s ? '' : ' one') + '">' + (o.s ? '<small title="' + hubTx(o.s) + '">' + hubTx(o.s) + '</small>' : '') + (L ? '<b class="' + (L.c === 'h' ? 'hot' : L.c === 'ok' ? 'ok' : '') + '" title="' + hubTx(L.t) + '">' + hubTx(L.t) + '</b>' : '') + '</div>' : ''); };
  function pgHead(o){
    const P = hmtSf(() => h3HeroPick(pjCur() || {}), null);
    return '<section class="hub hub-in" style="' + hubHue(o.h) + '"><header class="hub-h"><div class="hub-bg" aria-hidden="true"><i></i>' + (P ? '<div>' + P.h + '</div>' : '') + '</div>'
      + '<button type="button" class="hub-ib hub-bk" ' + o.back[0] + ' title="' + hubTx(o.back[1]) + '" aria-label="بازگشت به ' + hubTx(o.back[1]) + '">' + icon('caret-right') + '</button>'
      + '<span class="hub-ic">' + o.ic + '</span>' + phdName(o)
      + '<span class="hub-sp"></span>' + (o.mid || '') + '<span class="hub-a">' + (o.star ? window.starBtn(o.star[0], o.star[1], 'hub-ib hub-sst') : '') + (o.acts || '') + '</span></header></section>'; }
  const pgFam = k => { if(k === 'tasks') return tkWinSg(); const F = wsFam(k); return F.length ? '<nav class="hub-sg" aria-label="بخش‌های همین خانواده">' + F.map(y => '<button type="button" data-wsfam="' + y.k + '" class="' + (y.k === k ? 'on' : '') + '"' + (y.k === k ? ' aria-current="page"' : '') + '>' + hubTx(y.t) + '</button>').join('') + '</nav>' : ''; };
  const pgInfo = (k, x) => { const g = WS_GRP.find(y => y.k === (WS_GOF[k] || 'etc')), h = hmtSf(() => wsHint(k), null); return {g: g ? g.t : 'میز کار', t: x.t, s: x.s, live: h && h.t ? {t: h.t, c: h.hot ? 'h' : h.ok ? 'ok' : ''} : null}; };
  const pgIb = (at, t, ic) => '<button type="button" class="hub-ib" ' + at + ' title="' + hubTx(t) + '" aria-label="' + hubTx(t) + '">' + icon(ic) + '</button>';
  /* یک بخش میز کار با کلیدش: نام، دسته، توضیح و وضعیت از خود فهرست بخش‌ها */
  function pgHeadWs(k, back){
    const x = wsMod(k); if(!x) return ''; const n = back ? null : pgNew(k);
    return pgHead({h: pgHue(k), ic: x.ic ? x.ic() : '', ...pgInfo(k, x), back: back || ['data-ws-back="1"', 'میز کار'], star: ['w', k],
      mid: pgFam(k),
      acts: '<button type="button" class="hub-ib" data-xlhub="' + esc(k) + '" title="دانلود و ورود با اکسل (با راهنما)" aria-label="اکسل">' + icon('file-xls') + '</button>' + (n ? phdGo(n[0], n[1]) : '')}); }
  /* دکمهٔ اصلی هر بخش؛ رایانه نوشته دارد، گوشی فقط «+» */
  const pgNew = (k, m) => { const ad = m ? null : wsAddOf(k), R = m && m.id === 'regM' ? REGS[k] : null;
    return k === 'tasks' ? (canAddTask() ? ['data-tkadd="1"', 'فعالیت تازه'] : null) : ad ? ['data-ws-add="' + esc(k) + '"', ad.t] : k === 'ctr' && can('ctr.contact') ? ['data-cdxnew="1"', 'پروندهٔ تازه'] : R && R.headNew ? R.headNew() : R && R.canNew() ? ['data-rgnew="1"', 'ثبت ' + REG_FLOW[k].one] : m && m.id === 'chatModal' ? ['data-umtab="new"', 'ارسال تازه'] : null; };
  /* گوشی: یک نوار برای همهٔ بخش‌ها، چه صفحهٔ خود میز کار چه پنجرهٔ تمام‌صفحه؛ رنگ از پالت و عکس کارگاه زیر آن (css/705-sections.css) */
  const pgmName = (k, x) => { const i = pgInfo(k, x); return '<span class="pgm-ic pg-nw">' + (x.ic ? x.ic() : '') + '</span><span class="pgm-t pg-nw"><small>' + hubTx(i.g) + '</small><b title="' + hubTx(i.t) + '">' + hubTx(i.t) + '</b></span>'; };
  const pgmActs = (k, n, xl) => '<span class="pgm-a pg-nw">' + window.starBtn('w', k, 'pgm-b') + (xl ? '<button type="button" class="ws-bxl" data-xlhub="' + esc(k) + '" title="دانلود و ورود با اکسل (با راهنما)">' + icon('file-xls') + '<span>اکسل</span></button>' : '') + (n ? '<button type="button" class="pgm-n" ' + n[0] + ' title="' + hubTx(n[1]) + '" aria-label="' + hubTx(n[1]) + '">' + icon('plus') + '</button>' : '') + '</span>';
  function pgHeadM(k){ const x = wsMod(k); return !x ? '' : '<div class="pgm" style="--k:var(--hm-' + pgHue(k) + ')">' + pgBg() + '<button type="button" class="pgm-b" data-ws-back="1" title="میز کار" aria-label="بازگشت به میز کار">' + icon('caret-right') + '</button>' + pgmName(k, x) + pgmActs(k, pgNew(k), 1) + pgFam(k) + '</div>'; }
  /* بخشی که خودش پنجره است و تمام‌صفحه باز می‌شود (spaces/interactive-plan.js): سربرگ خود پنجره همان نوار می‌شود، با همهٔ دکمه‌هایش */
  function pgBandOn(m, k){
    const x = wsMod(k), mob = hmbMob(); if(!x || m.classList.contains('pg-band') || document.documentElement.classList.contains('ac-open')) return;
    let hd = m.querySelector(PG_HD);
    /* پیام‌ها و مکاتبات سربرگ سراسری ندارد؛ همین‌جا ساخته می‌شود و فقط در «مکاتبات» دیده می‌شود */
    if(!hd && m.id === 'chatModal'){ hd = document.createElement('div'); hd.className = 'pg-own'; hd.innerHTML = '<button type="button" class="as-back" aria-label="بازگشت">' + icon('caret-right') + '</button><div><b>' + hubTx(x.t) + '</b><small>' + hubTx(x.s) + '</small></div>';
      hd.firstChild.onclick = () => document.getElementById('msgX').click(); m.append(hd); }
    if(!hd) return;
    m.classList.add('pg-band'); m.style.setProperty('--k', 'var(--hs-' + pgHue(k) + ')'); m.style.setProperty('--km', 'var(--hm-' + pgHue(k) + ')'); hd.classList.add('pg-bh');
    /* نام خود پنجره پنهان می‌شود و نام، دسته و توضیحِ همان بخش (مثل بقیهٔ بخش‌ها) جایش می‌نشیند؛ دکمه‌های پنجره می‌مانند */
    Array.from(hd.children).forEach(e => { if(!e.matches('button, .ut') && !e.querySelector('button, input, select, a[href]')) e.classList.add('pg-oh'); });
    const nw = pgNew(k, m), b = hd.querySelector(':scope > .as-back'), h = mob ? pgmName(k, x) : '<span class="hub-ic pg-nw">' + (x.ic ? x.ic() : '') + '</span>' + phdName(pgInfo(k, x)).replace(/^<div class="/, '<div class="pg-nw ').replace('<div class="hub-nf', '<div class="pg-nw hub-nf') + '<span class="hub-sp pg-nw"></span>';
    if(b){ hd.prepend(b); b.insertAdjacentHTML('afterend', h); } else hd.insertAdjacentHTML('afterbegin', h);
    if(mob){ hd.classList.add('pgm'); hd.insertAdjacentHTML('afterbegin', pgBg().replace('pgs-bg', 'pgs-bg pg-nw')); }
    hd.insertAdjacentHTML('beforeend', mob ? pgmActs(k, nw) : '<span class="hub-a pg-nw">' + window.starBtn('w', k, 'hub-ib hub-sst') + (m.id === 'regM' ? pgIb('data-rgxl="1"', 'خروجی اکسل', 'file-xls') : '') + (nw ? phdGo(nw[0], nw[1]) : '') + '</span>');
    pgBandFam(m, k); if(m.id === 'chatModal') window.umTabsPaint(); }
  /* بخش‌های هم‌خانواده داخل همین نوار می‌آیند، نه در یک ردیف جدا */
  function pgBandFam(m, k){ const fam = m.querySelector('.modal > .ws-fam'), hd = m.querySelector('.pg-bh'), sg = pgFam(k); const mob = hd && hd.classList.contains('pgm'); if(fam && hd && sg && (mob || innerWidth >= 1024)){ fam.remove(); if(!hd.querySelector('.hub-sg')) hd.querySelector(mob ? '.pgm-a' : '.hub-a').insertAdjacentHTML(mob ? 'afterend' : 'beforebegin', sg); } }
  function pgBandOff(m){ m.classList.remove('pg-band'); m.querySelectorAll('.pg-own').forEach(h => h.remove()); m.querySelectorAll('.pg-bh').forEach(h => { h.classList.remove('pg-bh', 'pgm'); h.querySelectorAll(':scope > .pg-nw, :scope > .hub-sg').forEach(i => i.remove()); h.querySelectorAll(':scope > .pg-oh').forEach(i => i.classList.remove('pg-oh')); }); if(m.id === 'chatModal') window.umTabsPaint(); }
  /* فرم «گزارش روزانه» در زبانهٔ «ثبت» است، نه میز کار؛ سربرگش همین‌جاست */
  function wrBarSync(){
    const p = document.getElementById('panelWrite'), b = document.getElementById('wrBar'); if(!p || !b || p.hidden) return;
    const on = document.querySelector('#wModeCaps [data-wmode].on'), k = on && !hmbMob() ? on.dataset.wmode : '', h = k && wsMod(k) && wsOk(wsMod(k)) ? pgHeadWs(k, ['data-hubgo="tasks"', 'میز کار']) : '';
    if(b.__ph !== h){ b.__ph = h; b.innerHTML = h; b.hidden = !h; } }
  uiSync(wrBarSync, 800);
