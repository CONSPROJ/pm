  /* ====== پروندهٔ قراردادها و صورت وضعیت‌های پیمانکار ======
     قرارداد: طرفش همین پیمانکار است (با همهٔ املاهای یکی‌شده) یا دستی افزوده شده.
     صورت وضعیت: زیر قراردادی که شماره‌اش با «شماره قرارداد» آن یکی است؛
     صورت وضعیتِ همین پیمانکار که قراردادش پیدا نشد، جدا نشان داده می‌شود. */
  /* کلید املای دقیق (نام قراردادی باید همان‌طور که در سند آمده بماند؛ normName «شرکت» و … را حذف می‌کند) */
  const ctrExK = v => String(v == null ? '' : v).replace(/[\u200c\u200e\u200f]/g, ' ').replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/\s+/g, ' ').trim();
  const ctrNoKey = v => toEn(String(v == null ? '' : v)).replace(/[\s‌\-_\/\\.,،]+/g, '').toLowerCase();
  const ctrFd = v => { try{ return v ? toFa(faDate(v)) : ''; }catch(e){ return ''; } };
  function ctrAllContracts(){
    return ctrDocRows().filter(x => x.kind === 'contract').map(x => { const r = x.row;
      return {k:'c', id: String(pick(r, AD.id) || ''), no: String(pick(r, AD.cNo) || '').trim(), t: String(pick(r, AD.cTitle) || '').trim(),
        p: ctrRawParty(r), amt: moneyNum2(pick(r, AD.cAmount)), d: ctrFd(pick(r, AD.cStart) || pick(r, AD.cDate)), add: String(pick(r, AD.cAdd) || '').trim()}; });
  }
  function ctrAllStatements(){
    return ctrDocRows().filter(x => x.kind === 'statement').map(x => { const r = x.row; let paid = 0, done = false;
      try{ paid = paidOf(r); done = isPaid(r); }catch(e){}
      return {k:'s', id: String(pick(r, AD.id) || ''), no: String(pick(r, AD.sNo) || '').trim(), cno: String(pick(r, AD.sCno) || '').trim(), cname: String(pick(r, AD.sName) || '').trim(),
        p: ctrRawParty(r), type: String(pick(r, AD.sType) || '').trim(), amt: moneyNum2(pick(r, AD.sAmount)), paid, done, d: ctrFd(pick(r, AD.sDate))}; });
  }
  const ctrCtTxt = ct => [ct.no, ct.t].filter(Boolean).join(' — ');
  /* املای واقعیِ طرف قرارداد در سند (پیش از جایگزینی با نام اصلی) — برای «نام قراردادی» */
  /* قراردادی که برای چند نفر است: طرف‌ها با «،» از هم جدا نوشته می‌شوند */
  const ctrPartySplit = p => String(p == null ? '' : p).split(/\s*[،,؛]\s*/).map(x => x.trim()).filter(Boolean);
  const ctrRawParty = r => String((r && r.__raw && r.__raw['طرف قرارداد']) || pick(r, AD.cParty) || '').trim();
  function ctrDocsCalc(name, man){
    const names = ctrNamesOf(name), nk0 = new Set(names.map(normName));
    const memo = new Map();
    /* فقط نام‌هایی که واقعاً یکی شده‌اند (املاهای ثبت‌شده یا تطبیقِ تأییدشده)؛
       شباهت حدسی نام (مثل «نوری» و «میثم نوری») دیگر سند را به این پیمانکار نمی‌چسباند */
    const cn0 = (() => { try{ return normName(ctrCanon(name)); }catch(e){ return ''; } })();
    const mine1 = p => { if(!p) return false; const k = normName(p); if(memo.has(k)) return memo.get(k); let v = nk0.has(k);
      if(!v){ try{ v = linkState(p, name) === true || (!!cn0 && normName(ctrCanon(p)) === cn0); }catch(e){} } memo.set(k, v); return v; };
    const mine = p => ctrPartySplit(p).some(mine1);
    const C = ctrAllContracts(), S = ctrAllStatements();
    const list = [], byKey = new Map();
    const put = (ct, src, txt) => { const key = ct.id || ('n:' + ctrNoKey(ct.no) + ':' + normName(ct.t)); const o0 = byKey.get(key); if(o0){ if(txt) o0.txt = txt; return; } const o = {ct, src, txt: txt || '', stm: []}; byKey.set(key, o); list.push(o); };
    C.forEach(ct => { if(mine(ct.p)) put(ct, 'auto'); });
    (man || []).forEach(txt => {
      const parts = String(txt).split(' — '), nk = parts.length > 1 || /\d/.test(txt) ? ctrNoKey(parts[0]) : '';
      let hit = nk ? C.find(x => x.no && ctrNoKey(x.no) === nk) : null;
      if(!hit){ const tk = normName(parts.length > 1 ? parts.slice(1).join(' — ') : txt); if(tk) hit = C.find(x => x.t && normName(x.t) === tk); }
      if(hit) put(hit, 'man', txt);
      else if(!list.some(o => o.txt === txt)) list.push({ct: {k:'c', id:'', no: parts.length > 1 ? parts[0].trim() : '', t: (parts.length > 1 ? parts.slice(1).join(' — ') : String(txt)).trim(), p:'', amt:0, d:'', add:''}, src:'ext', txt, stm: []});
    });
    const byNo = new Map(), byT = new Map();
    list.forEach(o => { if(o.ct.no) byNo.set(ctrNoKey(o.ct.no), o); if(o.ct.t) byT.set(normName(o.ct.t), o); });
    const orph = new Map();
    S.forEach(s => {
      const nk = ctrNoKey(s.cno), me = mine(s.p);
      let host = nk ? byNo.get(nk) : null;
      if(!host && s.cname && (!nk || me)) host = byT.get(normName(s.cname)) || null;
      if(host){ host.stm.push(s); return; }
      if(!me) return;
      const gk = nk || normName(s.cname) || '-';
      if(!orph.has(gk)) orph.set(gk, {cno: s.cno, cname: s.cname, ct: nk ? (C.find(x => x.no && ctrNoKey(x.no) === nk) || null) : null, stm: []});
      orph.get(gk).stm.push(s);
    });
    const sNo = s => parseFloat(toEn(s.no).replace(/[^\d.]/g, '')) || 0;
    list.forEach(o => o.stm.sort((a, b) => sNo(a) - sNo(b)));
    const orphL = Array.from(orph.values()); orphL.forEach(g => g.stm.sort((a, b) => sNo(a) - sNo(b)));
    /* نام‌های طرف قرارداد در همین اسناد، برای «نام قراردادی» */
    const parties = new Map();
    const pAdd = (p, kd) => { p = String(p || '').trim(); if(!p) return; const k = ctrExK(p); let o = parties.get(k); if(!o){ o = {p, nc: 0, ns: 0}; parties.set(k, o); } if(kd === 'c') o.nc++; else o.ns++; };
    list.forEach(o => { if(o.src !== 'ext') pAdd(o.ct.p, 'c'); o.stm.forEach(s => pAdd(s.p, 's')); });
    orphL.forEach(g => g.stm.forEach(s => pAdd(s.p, 's')));
    /* اسنادی به نام‌های شبیه که هنوز تصمیمی برایشان گرفته نشده */
    const seen = new Map();
    C.concat(S).forEach(d => { if(!d.p || mine(d.p)) return; const k = normName(d.p); let o = seen.get(k); if(!o){ o = {p: d.p, nc: 0, ns: 0}; seen.set(k, o); } if(d.k === 'c') o.nc++; else o.ns++; });
    const sug = [];
    seen.forEach(o => {
      try{ if(names.some(n => linkState(n, o.p) === false)) return; }catch(e){}
      let sim = 0; names.forEach(n => { try{ sim = Math.max(sim, nameSim(n, o.p)); }catch(e){} });
      if(sim >= 0.72) sug.push(Object.assign(o, {sim}));
    });
    sug.sort((a, b) => b.sim - a.sim);
    const allS = list.reduce((a, o) => a.concat(o.stm), []).concat(orphL.reduce((a, g) => a.concat(g.stm), []));
    const tot = {nc: list.length, amt: list.reduce((t, o) => t + (o.ct.amt || 0), 0), ns: allS.length,
      billed: allS.reduce((t, x) => t + (x.amt || 0), 0), paid: allS.reduce((t, x) => t + (x.paid || 0), 0)};
    tot.rest = Math.max(tot.billed - tot.paid, 0);
    return {list, orph: orphL, sug, tot, parties, names};
  }
  const ctdkMoney = n => n ? toFa(Math.round(n / 10).toLocaleString('en-US')) : '—';
  const ctdkPct = (a, b) => b ? Math.max(0, Math.min(100, a / b * 100)) : 0;
  function ctdkStHtml(s){
    const st = s.done ? ['ok', 'تسویه شده'] : s.paid ? ['part', 'پرداخت ' + toFa(Math.round(ctdkPct(s.paid, s.amt))) + '٪'] : ['wait', 'پرداخت نشده'];
    return '<button type="button" class="ctdk-s ' + st[0] + '" data-ctdkgo="statement" data-id="' + esc(s.id) + '"' + (s.id ? '' : ' disabled') + ' title="باز کردن این صورت وضعیت در دفتر فنی">'
      + '<b>' + (s.no ? 'شمارهٔ ' + esc(toFa(s.no)) : 'بی‌شماره') + '</b>'
      + '<span>' + esc([s.type, s.d].filter(Boolean).join(' · ')) + '</span>'
      + '<em>' + ctdkMoney(s.amt) + '</em><i>' + st[1] + '</i></button>';
  }
  /* کارت یک قرارداد با صورت وضعیت‌ها و پرداخت‌هایش؛ همان در کارت پیمانکار و در خود سند قرارداد (دفتر فنی) */
  function ctdkCardHtml(o, nm, ed){
      const ct = o.ct, billed = o.stm.reduce((t, s) => t + s.amt, 0), paid = o.stm.reduce((t, s) => t + s.paid, 0);
      const base = ct.amt || billed;
      const src = o.src === 'auto' ? '<i class="ctm-s d">طرف قرارداد</i>' : o.src === 'man' ? '<i class="ctm-s r">افزوده‌شده</i>' : '<i class="ctm-s w">خارج از دفتر فنی</i>';
      return '<div class="ctdk-c ' + o.src + '"' + (ct.id ? ' data-ctid="' + esc(ct.id) + '"' : '') + '>'
        + '<div class="ctdk-ch"><span class="ctdk-no">' + esc(ct.no ? toFa(ct.no) : '—') + '</span>'
        +   '<span class="ctdk-ct"><b>' + esc(ct.t || 'بی‌عنوان') + '</b><small>' + src
        +     esc([ct.p && !nm.has(ctrExK(ct.p)) ? 'به نام «' + ct.p + '»' : '', ct.d, ct.add ? 'الحاقیه ' + toFa(ct.add) : ''].filter(Boolean).join(' · ')) + '</small></span>'
        +   (ct.id && can('write.adm') ? '<button type="button" class="ctdk-go ed" data-ctdked="' + esc(ct.id) + '" title="ویرایش این قرارداد">' + CTC_I.edit + '</button>'
              + '<button type="button" class="ctdk-x rm" data-ctdkrm="' + esc(ct.id) + '" title="حذف این قرارداد از دفتر فنی">' + ADM_ICON.trash + '</button>' : '')
        +   (ct.id ? '<button type="button" class="ctdk-go" data-ctdkgo="contract" data-id="' + esc(ct.id) + '" title="باز کردن این قرارداد در دفتر فنی">' + CTX_I.open + '</button>' : '')
        +   (ed && o.src !== 'auto' ? '<button type="button" class="ctdk-x" data-ctdkdel="' + esc(o.txt) + '" title="برداشتن از این پیمانکار"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button>' : '')
        + '</div>'
        + (o.src === 'ext' && !o.stm.length ? '' : '<div class="ctdk-m"><span><u>مبلغ قرارداد</u><b>' + ctdkMoney(ct.amt) + '</b></span><span><u>صورت وضعیت‌ها</u><b>' + ctdkMoney(billed) + '</b></span><span><u>پرداخت‌شده</u><b>' + ctdkMoney(paid) + '</b></span></div>'
        +   (base ? '<div class="ctdk-bar" title="صورت‌شده ' + toFa(Math.round(ctdkPct(billed, base))) + '٪ · پرداخت‌شده ' + toFa(Math.round(ctdkPct(paid, base))) + '٪"><i class="b" style="width:' + ctdkPct(billed, base).toFixed(1) + '%"></i><i class="p" style="width:' + ctdkPct(paid, base).toFixed(1) + '%"></i></div>' : ''))
        + (o.stm.length ? '<details class="ctdk-sl" data-k="' + esc(ct.id || o.txt) + '"><summary>' + toFa(o.stm.length) + ' صورت وضعیت</summary><div class="ctdk-sv">' + o.stm.map(ctdkStHtml).join('') + '</div></details>'
          : '<div class="ctdk-nos">صورت وضعیتی با شمارهٔ این قرارداد ثبت نشده</div>')
        + '</div>';
  }
  /* برای سند قرارداد در دفتر فنی: همان محاسبهٔ کارت پیمانکار (طرف قرارداد ← قرارداد ← صورت وضعیت‌ها) */
  window.ctdkForContract = r => {
    try{
      const id = String(pick(r, AD.id) || ''), party = String(pick(r, AD.cParty) || '').trim(); if(!party) return '';
      const D = ctrDocsCalc(ctrCanon(party), []);
      const o = (D.list || []).find(x => x.ct && String(x.ct.id) === id); if(!o) return '';
      return '<section class="ctdk adm-ctfin" data-adm-ctfin="1"><div class="ctx-h">' + CTX_I.doc + '<b>صورت وضعیت‌ها و پرداخت</b><small>مبالغ به تومان · همان کارت پیمانکار</small>'
        + '<button type="button" class="ctdk-go adm-ctprof" data-ctcedit="' + esc(ctrCanon(party)) + '" title="پروندهٔ پیمانکار">' + CTX_I.open + '<span>پروندهٔ ' + esc(ctrCanon(party)) + '</span></button></div>'
        + ctdkCardHtml(o, new Set(D.names.map(ctrExK)), false) + '</section>';
    }catch(e){ return ''; }
  };
  function ctdkHtml(name, man, D, loading){
    D = D || ctrDocsCalc(name, man);
    const ed = can('ctr.contact'), T = D.tot;
    const nm = new Set(D.names.map(ctrExK));
    const card = o => ctdkCardHtml(o, nm, ed);
    const empty = !D.list.length && !D.orph.length;
    return '<section class="ctx-s ctdk" data-ctxsec="docs" data-ctdk="1"><div class="ctx-h">' + CTX_I.doc + '<b>قراردادها و صورت وضعیت‌ها</b><small>مبالغ به تومان</small>'
      + (window.ptlBtnHtml ? window.ptlBtnHtml(name, 'ctdk-ptl') : '')
      + (can('write.adm') && (!window.docNewOk || window.docNewOk('contract')) ? '<button type="button" class="ctdk-new" data-ctdknew="1">+ قرارداد تازه</button>' : '') + '</div>'
      + '<input type="hidden" data-ctk="ct" value="' + esc((man || []).join(' | ')) + '">'
      + (empty ? '' : '<div class="ctdk-k"><span><b>' + toFa(T.nc) + '</b><u>قرارداد</u></span><span><b>' + ctdkMoney(T.amt) + '</b><u>جمع قراردادها</u></span><span><b>' + toFa(T.ns) + '</b><u>صورت وضعیت</u></span><span class="ok"><b>' + ctdkMoney(T.paid) + '</b><u>پرداخت‌شده</u></span><span class="' + (T.rest ? 'warn' : '') + '"><b>' + ctdkMoney(T.rest) + '</b><u>مانده</u></span></div>')
      + (empty ? '<div class="ctdk-empty">' + (loading ? '<i class="ctdk-spin"></i>در حال خواندن قراردادها و صورت وضعیت‌های دفتر فنی…' : 'قرارداد یا صورت وضعیتی به نام این پیمانکار پیدا نشد.' + (ed ? ' اگر به نام دیگری ثبت شده، از پیشنهادهای زیر یکی کنید یا از جست‌وجو اضافه کنید.' : '')) + '</div>' : '')
      + D.list.map(card).join('')
      + (D.orph.length ? '<div class="ctdk-or"><div class="ctx-sh"><b>صورت وضعیت‌های بدون قرارداد</b><small>شمارهٔ قرارداد این صورت وضعیت‌ها در قراردادهای بالا نیست</small></div>'
          + D.orph.map(g => '<div class="ctdk-og"><div class="ctdk-ogh"><span>' + esc(g.cno ? 'قرارداد ' + toFa(g.cno) : 'بی‌شمارهٔ قرارداد') + (g.cname ? ' — ' + esc(g.cname) : '') + (g.ct && g.ct.p ? '<small>این قرارداد به نام «' + esc(g.ct.p) + '» ثبت شده</small>' : '') + '</span>'
            + (ed && (g.ct || g.cno) ? '<button type="button" class="ctdk-lk" data-ctdkpick="' + esc(g.ct ? ctrCtTxt(g.ct) : [g.cno, g.cname].filter(Boolean).join(' — ')) + '">+ ' + (g.ct ? 'پیوستن قرارداد' : 'ثبت این قرارداد') + '</button>' : '') + '</div>'
            + '<div class="ctdk-sv">' + g.stm.map(ctdkStHtml).join('') + '</div></div>').join('') + '</div>' : '')
      + (ed && D.sug.length ? '<div class="ctdk-sug"><div class="ctx-sh"><b>اسناد به نام‌های شبیه</b><small>اگر مال همین پیمانکار است «یکی است» را بزنید تا قراردادها و صورت وضعیت‌هایش این‌جا بیاید</small></div>'
          + D.sug.slice(0, 5).map(o => '<div class="ctm-sr"><span class="ctm-sim" title="شباهت"><i style="width:' + Math.round(o.sim * 100) + '%"></i></span><span class="ctm-sn"><b>' + esc(o.p) + '</b><small>' + [o.nc ? toFa(o.nc) + ' قرارداد' : '', o.ns ? toFa(o.ns) + ' صورت وضعیت' : '', toFa(Math.round(o.sim * 100)) + '٪ شبیه'].filter(Boolean).join(' · ') + '</small></span>'
            + '<button type="button" class="ctm-y" data-ctdklink="' + esc(o.p) + '">یکی است</button><button type="button" class="ctm-n" data-ctdkno="' + esc(o.p) + '">نه</button></div>').join('') + '</div>' : '')
      + (ed ? '<div class="ctdk-add"><label class="ctm-q">' + CTX_I.search + '<input type="search" class="ctdk-q" placeholder="افزودن قرارداد: شماره، عنوان یا طرف قرارداد…" autocomplete="off"></label><div class="ctdk-res"></div></div>' : '')
      + '</section>';
  }
  /* نتایج جست‌وجوی افزودن قرارداد: اول قراردادهایی که طرفشان به این پیمانکار شبیه است */
  function ctdkResHtml(sec, q){
    const ed = sec.closest('.ctc-ed'), name = ed.dataset.ctced;
    const man = ctrTagsOf(sec.querySelector('[data-ctk="ct"]').value), D = ctrDocsCalc(name, man);
    const have = new Set(D.list.map(o => o.ct.id).filter(Boolean));
    const qq = toEn(String(q || '').trim().toLowerCase());
    const all = ctrAllContracts();
    let rows = all.filter(x => !have.has(x.id));
    rows.forEach(x => { x.sim = 0; D.names.forEach(n => { try{ x.sim = Math.max(x.sim, nameSim(n, x.p)); }catch(e){} }); });
    if(qq) rows = rows.filter(x => toEn((x.no + ' ' + x.t + ' ' + x.p).toLowerCase()).indexOf(qq) !== -1);
    rows.sort((a, b) => b.sim - a.sim);
    const out = rows.slice(0, 8).map(x => '<button type="button" class="ctdk-r" data-ctdkpick="' + esc(ctrCtTxt(x)) + '"><span class="ctdk-no">' + esc(x.no ? toFa(x.no) : '—') + '</span><span class="ctdk-ct"><b>' + esc(x.t || 'بی‌عنوان') + '</b><small>' + esc([x.p, x.amt ? ctdkMoney(x.amt) + ' تومان' : ''].filter(Boolean).join(' · ')) + (x.sim >= 0.6 ? '<i class="ctm-s w">نام شبیه</i>' : '') + '</small></span><em>+ افزودن</em></button>').join('')
      + (qq ? '<button type="button" class="ctdk-r free" data-ctdkpick="' + esc(String(q).trim()) + '"><span class="ctdk-no">+</span><span class="ctdk-ct"><b>«' + esc(String(q).trim()) + '»</b><small>قراردادی که در دفتر فنی ثبت نشده؛ به همین شکل نگه داشته می‌شود</small></span></button>' : '');
    return out || '<div class="ctm-none">' + (all.length ? 'همهٔ قراردادهای دفتر فنی برای این پیمانکار افزوده شده‌اند' : 'قراردادی در دفتر فنی ثبت نشده') + '</div>';
  }
  /* ====== قراردادهای پیمانکار: افزودن، ویرایش و حذف همین‌جا ======
     همان فرم و همان مسیر ثبت دفتر فنی؛ بعد از ثبت، بخش قراردادها تازه می‌شود. */
  function ctdkFormHtml(name, id){
    const isNew = !id;
    const x = isNew ? null : (adminAll || []).find(a => a.kind === 'contract' && String(pick(a.row, AD.id)) === String(id));
    const r = x ? x.row : {};
    return '<div class="ctdk-form adm-k adm-contract nf open" data-new-kind="contract" data-persist="0" data-ctdkid="' + esc(id || '') + '">'
      + '<div class="ctdk-fh"><b>' + (isNew ? 'قرارداد تازه برای ' + esc(ctrCanon(name)) : 'ویرایش قرارداد') + '</b><button type="button" class="ctc-x" data-ctdkfx="1" aria-label="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div>'
      + '<div class="nf-body">' + admEditHtml('contract', r, isNew ? 'new' : id) + '</div></div>';
  }
  /* Esc پنجرهٔ فرم قرارداد را می‌بندد (نه پنجرهٔ زیرینش را) */
  document.addEventListener('keydown', e => {
    if(e.key !== 'Escape') return;
    const f = Array.from(document.querySelectorAll('.cct-full.nf.open, .ctdk-form.nf.open')).find(x => x.offsetParent || getComputedStyle(x).position === 'fixed');
    if(!f) return;
    if(document.querySelector('.combo-pop:not([hidden]), .dl-pop:not([hidden])') && e.target.closest && e.target.closest('input')) return;
    const x = f.querySelector('[data-cctx], [data-ctdkfx]'); if(!x) return;
    e.preventDefault(); e.stopImmediatePropagation(); x.click();
  }, true);
  async function ctdkAfterChange(box){
    try{ clearNetCache(); }catch(e){}
    try{ await loadAdmin(); }catch(e){}
    try{ ctrInvalidate(); }catch(e){}
    if(box && box.isConnected) ctxRefresh(box, null, ['docs']);
    try{ ctcRepaint(); }catch(e){}
  }
  document.addEventListener('click', async e => {
    const t = e.target; if(!t.closest) return;
    const sec = t.closest('[data-ctdk]'); if(!sec) return;
    const box = sec.closest('.ctc-ed'); if(!box) return;
    const name = box.dataset.ctced;
    const nw = t.closest('[data-ctdknew]'), ed = t.closest('[data-ctdked]'), rm = t.closest('[data-ctdkrm]');
    const fx = t.closest('[data-ctdkfx]') || t.closest('.ctdk-form button[data-cancel]');
    const sv = t.closest('.ctdk-form button[data-save]');
    if(!(nw || ed || rm || fx || sv)) return;
    e.preventDefault(); e.stopPropagation();
    if(!can('write.adm')) return;
    if(nw || ed){
      sec.querySelectorAll('.ctdk-form').forEach(f => f.remove());
      const html = ctdkFormHtml(name, ed ? ed.dataset.ctdked : '');
      if(ed) ed.closest('.ctdk-c').insertAdjacentHTML('afterend', html);
      else sec.querySelector('.ctx-h').insertAdjacentHTML('afterend', html);
      const f = sec.querySelector('.ctdk-form');
      if(nw){ const c = ctrContactOf(name) || {}; const pi = f.querySelector('.a-cParty'); if(pi) pi.value = c.cn || ctrCanon(name); }
      try{ f.scrollIntoView({block:'nearest', behavior:'smooth'}); }catch(err){}
      return;
    }
    if(fx){ const f = fx.closest('.ctdk-form'); if(f) f.remove(); return; }
    if(sv){
      const f = sv.closest('.ctdk-form'), id = f.dataset.ctdkid;
      if(!id){
        const ao = document.getElementById('admOwner'); if(ao && !ao.value.trim()) ao.value = activeUserName();
        sv.disabled = true;
        await saveNewAdmin(f, sv);
        sv.disabled = false;
        if(f.isConnected && !f.querySelector('.queued-note')) return;   // فرم کامل نبود
        f.remove();
        showDialog('ok', 'ثبت شد', 'قرارداد ثبت شد و در دفتر فنی و پروندهٔ پیمانکار نشست.');
      }else{
        const vals = admValues('contract', f);
        sv.disabled = true; f.classList.add('busy');
        const ok = await sendAction({action:'update', target:'contract', id, values: vals});
        f.classList.remove('busy'); sv.disabled = false;
        if(!ok){ showDialog('err', 'ذخیره نشد', lastServerError || 'اتصال را بررسی کنید.'); lastServerError = ''; return; }
        const rNow = (typeof rowMap !== 'undefined' && rowMap.get(id, 'contract')) || ((adminAll || []).find(a => a.kind === 'contract' && String(pick(a.row, AD.id)) === String(id)) || {}).row;
        if(rNow) Object.keys(vals).forEach(k => { try{ setCell(rNow, k, vals[k]); }catch(err){} });
        f.remove();
        showDialog('ok', 'ذخیره شد', 'تغییرات قرارداد ذخیره شد.');
      }
      ctdkAfterChange(box);
      return;
    }
    if(rm){
      const id = rm.dataset.ctdkrm, card = rm.closest('.ctdk-c');
      const ttl = card ? (card.querySelector('.ctdk-ct b') || {}).textContent : '';
      if(!(await askConfirm('حذف قرارداد', 'قرارداد «' + (ttl || '') + '» از دفتر فنی حذف شود؟ صورت وضعیت‌هایش حذف نمی‌شوند.', 'حذف'))) return;
      if(card) card.style.opacity = '.45';
      const ok = await sendAction({action:'delete', target:'contract', id});
      if(!ok){ if(card) card.style.opacity = ''; showDialog('err', 'حذف نشد', lastServerError || 'اتصال را بررسی کنید.'); lastServerError = ''; return; }
      try{ adminAll = adminAll.filter(a => !(a.kind === 'contract' && String(pick(a.row, AD.id)) === String(id))); }catch(err){}
      if(card) card.remove();
      ctdkAfterChange(box);
    }
  }, true);
  /* بازسازی بخش‌های فرم بی‌آنکه نوشته‌های ذخیره‌نشده از دست برود */
  function ctxRefresh(box, canon, only){
    if(!box) return;
    if(canon) box.dataset.ctced = canon;
    const nm = box.dataset.ctced, cnI = box.querySelector('[data-ctk="cn"]'), ctI = box.querySelector('[data-ctk="ct"]');
    const man = ctrTagsOf(ctI ? ctI.value : (ctrContactOf(nm) || {}).ct);
    const c = Object.assign({}, ctrContactOf(nm) || {}, {ct: man.join(' | ')});
    const D = ctrDocsCalc(nm, man), want = k => !only || only.indexOf(k) !== -1;
    const h = box.querySelector('.ctc-edh b'); if(h) h.textContent = ctrCanon(nm);
    const av = box.querySelector('.ctc-edh .ctc-av'); if(av) av.textContent = initialsOf(ctrCanon(nm));
    const sub = box.querySelector('.ctx-sub'); if(sub) sub.textContent = ctxSubTxt(D);
    if(want('names')){ const m = box.querySelector('.ctm'); if(m) m.outerHTML = ctmHtml(nm); }
    if(want('names') || want('cn')){ const s1 = box.querySelector('.ctcn'); if(s1) s1.outerHTML = ctcnHtml(nm, c, D, cnI ? cnI.value : ''); }
    if(want('docs')){ const s2 = box.querySelector('[data-ctdk]'); if(s2){ const op = Array.from(s2.querySelectorAll('details[open]')).map(d => d.dataset.k);
      s2.outerHTML = ctdkHtml(nm, man, D, false);
      const n2 = box.querySelector('[data-ctdk]'); if(n2) n2.querySelectorAll('details[data-k]').forEach(d => { if(op.indexOf(d.dataset.k) !== -1) d.open = true; }); } }
  }
  /* نامی را روی کارت می‌نشاند؛ اگر هنوز از نام‌های این پیمانکار نیست، اول یکی می‌شود */
  async function ctxMakeCardName(box, nm, opt){
    opt = opt || {};
    if(!box || !can('ctr.contact')) return false;
    const canon = ctrCanon(box.dataset.ctced);
    if(ctrExK(nm) === ctrExK(canon)) return true;
    try{
      const isMem = ctrNamesOf(canon).some(n => ctrExK(n) === ctrExK(nm));
      const other = ctrCanon(nm), grp = !isMem && normName(nm) !== normName(canon) && (normName(other) !== normName(nm) || ctrNamesOf(nm).length > 1 || ctdEntities().some(e => e.k === normName(nm)));
      if(opt.rename){
        if(!(await askConfirm('تغییر نام پیمانکار', 'نام «' + canon + '» به «' + nm + '» تغییر می‌کند و روی همهٔ کارت‌ها، گزارش‌ها و فهرست‌ها همین نوشته می‌شود.'
          + (grp ? '\n\nتوجه: «' + nm + '» از قبل پیمانکار جداگانه‌ای است (' + other + ')؛ این دو پرونده یکی می‌شوند.' : '\nنام قبلی به همین پرونده وصل می‌ماند تا گزارش‌ها و اسناد قبلی از دست نروند.'), grp ? 'یکی کن و تغییر بده' : 'تغییر نام'))){ return false; }
        if(normName(nm) !== normName(canon) && (!isMem || linkState(canon, nm) !== true)) await kxLink(canon, nm, true);
      }else if(normName(nm) !== normName(canon) && isMem && linkState(canon, nm) !== true){
        /* عضو بودنِ فقط ضمنی (مثلاً از راه نام قراردادی) کافی نیست: با جابه‌جا شدن پرونده
           از بین می‌رود و نام قبلی دوباره جدا دیده می‌شد. پیوند صریح ثبت می‌شود. */
        await kxLink(canon, nm, true);
      }else if(normName(nm) !== normName(canon) && !isMem){
        if(!(await askConfirm('نام روی کارت', '«' + nm + '» از نام‌های همین پیمانکار حساب می‌شود' + (grp ? ' (این نام اکنون زیر «' + other + '» است و آن پرونده هم با همین یکی می‌شود)' : '') + ' و از این پس روی کارت و گزارش پیمانکار «' + nm + '» نوشته می‌شود.', 'یکی کن و نشان بده'))){ ctxRefresh(box); return false; }
        await kxLink(canon, nm, true);
      }
      const oldC = ctrContactOf(canon);
      await kxSetPrimary(nm);
      clearNetCache(); try{ ctrInvalidate(); }catch(e){}
      /* اطلاعات تماس هم زیر نام تازه می‌رود */
      if(oldC && oldC.name && normName(oldC.name) !== normName(nm)){ const cp = Object.assign({}, oldC); delete cp.name; try{ await ctrContactSave(nm, cp); }catch(e){} }
      ctxRefresh(box, nm);
      /* خانه‌های نام هم با نام تازهٔ روی کارت پر می‌شوند (نوع طرف دست نمی‌خورد) */
      if(!opt.rename){ try{ const nb = box.querySelector('.cnm'); if(nb){ const tv = (nb.querySelector('[data-ctk="t"]') || {}).value || ''; nb.outerHTML = cnmHtml(nm, {t: tv}); } }catch(e){} }
      try{ cnmPaint(box); }catch(e){}
      try{ ctcRefreshDom(''); ctcRepaint(); }catch(e){}
      try{ mergeIntoList('contractorList', [nm]); }catch(e){}
      return true;
    }catch(err){ showDialog('err','ثبت نشد', friendlyErr(err)); ctxRefresh(box); return false; }
  }
  /* ====== نوع طرف: پیمانکار، مشاور، تیم کارفرما ====== */
  const CTR_TYPES = [['ctr', 'پیمانکار'], ['sup', 'تأمین‌کننده'], ['cons', 'مشاور / تیم طراحی'], ['emp', 'کارفرما'], ['own', 'مالک / سرمایه‌گذار']];
  const ctrTypeLabel = t => (CTR_TYPES.find(x => x[0] === t) || CTR_TYPES[0])[1];
  function ctrTypeOf(n){ const c = ctrContactOf(n);
    /* کارفرما/مشاوری که در اطلاعات پروژه تعیین شده، حتی اگر پرونده‌اش با نوع پیش‌فرض «پیمانکار» ساخته شده باشد */
    try{ const k = nameKey(n), o = window.pjPartyPeople && window.pjPartyPeople().find(x => nameKey(x.n) === k || (c && c.name && nameKey(x.n) === nameKey(c.name))); if(o && o.t !== 'ctr' && (!c || !c.t || c.t === 'ctr')) return o.t; }catch(e){}
    if(c && c.t) return c.t;
    /* نامی که خودش «کارفرما» یا «مشاور» است، بی‌آنکه نوعش ثبت شده باشد */
    try{ const nn = normName(n); if(['کارفرما', 'کارفرمای پروژه'].some(x => normName(x) === nn)) return 'emp'; if(['مشاور', 'دستگاه نظارت', 'نظارت'].some(x => normName(x) === nn)) return 'cons'; }catch(e){}
    return ''; }
  /* دیسیپلین ثبت‌شده در پرونده و برچسب نقش: «مشاور الکتریکال»، «پیمانکار مکانیکال»، «تیم کارفرما» */
  function ctrDiscOf(n){ try{ const c = ctrContactOf(n); return (c && c.d) || ''; }catch(e){ return ''; } }
  /* «مالک هم هست» روی کارت کسی که نوع اصلی‌اش مالک نیست */
  function ctOwnBadge(n){ return ctOwnBadge0(n); }
  /* ردیف «نمایندهٔ پیمانکار · سرپرست کارگاه» زیر سرتیتر کارت پیمانکار */
  function ctRepRow(n){
    let c = {}; try{ c = ctrContactOf(n) || {}; }catch(e){}
    try{ const t = ctrTypeOf(n); if(t && t !== 'ctr' && t !== 'sup') return ''; }catch(e){}
    let ed = false; try{ ed = canAny('ctr.contact'); }catch(e){}
    const L = ctrRepsOf(c).filter(x => x.n);
    if(!L.length) return ed ? '<div class="ct-rep none">' + CTC_I.user + '<span><b>نماینده تعیین نشده</b><small>سرپرست کارگاه و نمایندگان را در «تماس» پرونده اضافه کنید</small></span><button type="button" class="mini" data-ctcedit="' + esc(n) + '">افزودن</button></div>' : '';
    /* شماره‌ها در دکمهٔ «تماس» بالای کارت‌اند؛ اینجا فقط کیست و چه سمتی دارد */
    return '<div class="ct-rep ct-reps"><small class="ct-rep-k">نمایندگان</small><span class="ct-rep-l">'
      + L.slice(0, 4).map(x => '<span class="ct-rp"><span class="ct-rep-av">' + avatarHtml(x.n, 'sm', true) + '</span><span class="ct-rep-t"><b>' + esc(x.n) + '</b><small>' + esc(x.r || 'نماینده') + '</small></span></span>').join('')
      + (L.length > 4 ? '<em>+' + toFa(L.length - 4) + '</em>' : '') + '</span>'
      + (ed ? '<button type="button" class="ct-rep-ed" data-ctcedit="' + esc(n) + '" title="ویرایش نمایندگان" aria-label="ویرایش نمایندگان">✎</button>' : '') + '</div>';
  }
  window.ctRepRow = ctRepRow;
  function ctOwnBadge0(n){
    try{ const c = ctrContactOf(n) || {}; if(c.t === 'own') return '';
      if(c.ow || (window.unitsOfOwner && window.unitsOfOwner(n).length)) return '<em class="ct-ownb">مالک هم هست</em>'; }catch(e){}
    return '';
  }
  function ctrRoleLabel(n, t){
    t = t || ctrTypeOf(n);
    const d = ctrDiscOf(n);
    let ro = ''; try{ ro = (ctrContactOf(n) || {}).ro || ''; }catch(e){}
    let em = false, un = ''; try{ const c1 = ctrContactOf(n) || {}; em = !!c1.em; un = c1.un || ''; }catch(e){}
    if(t === 'emp') return (em ? 'کارفرما' : 'تیم کارفرما') + (ro ? ' · ' + ro : '');
    if(t === 'own') return ro || 'مالک';
    if(t === 'cons') return (ro || ('مشاور' + (d ? ' ' + d : ''))) + (un === 'emp' ? ' · زیر نظر کارفرما' : un === 'pm' ? ' · زیر نظر مدیریت پیمان' : '');
    return (t === 'cons' ? 'مشاور' : 'پیمانکار') + (d ? ' ' + d : '');
  }
  /* هم‌رشته بودن دیسیپلین پرونده با رشتهٔ سند (برق = الکتریکال …) */
  const discKey = d => { const x = String(d || ''); if(!x.trim()) return '';
    if(/برق|الکتر|electr/i.test(x)) return 'e'; if(/مکانیک|mech/i.test(x)) return 'm'; if(/سازه|struct/i.test(x)) return 's';
    if(/معمار|arch/i.test(x)) return 'a'; if(/نما|fa[cç]ade/i.test(x)) return 'f'; if(/محوطه|land/i.test(x)) return 'l';
    if(/ابنیه|civil/i.test(x)) return 'c'; return normName(x); };
  const discSame = (a, b) => { const ka = discKey(a), kb = discKey(b); return !!ka && ka === kb; };
  /* سمت یا تخصص برای مشاور و تیم کارفرما: «مشاور سازه»، «نیروی تدارکات»، «مالی» … */
  const CTR_ROLE_SUG = {
    cons: ['مشاور سازه', 'مشاور معماری', 'مشاور تأسیسات مکانیکی', 'مشاور تأسیسات الکتریکال', 'مشاور نما', 'مشاور ژئوتکنیک', 'ناظر عالیه', 'ناظر مقیم', 'مشاور مدیریت طرح'],
    own: ['سرمایه‌گذار', 'سهام‌دار', 'شریک', 'مالک زمین', 'مالک واحد', 'پیش‌خریدار'],
    sup: ['مصالح ساختمانی', 'میلگرد و آهن‌آلات', 'بتن آماده', 'آسانسور', 'تجهیزات تأسیسات', 'تجهیزات برقی', 'درب و پنجره', 'سنگ و کاشی', 'اجارهٔ ماشین‌آلات'],
    emp: ['مدیر پروژهٔ کارفرما', 'نمایندهٔ کارفرما', 'مالی', 'تدارکات', 'دفتر فنی کارفرما', 'امور قراردادها و حقوقی', 'کنترل پروژه', 'نظارت کارفرما']
  };
  function ctrRoleListFor(t){
    let dl = document.getElementById('ctrRoleList'); if(!dl){ dl = document.createElement('datalist'); dl.id = 'ctrRoleList'; document.body.appendChild(dl); }
    const used = []; try{ ctrContacts.forEach(o => { if(o && o.t === t && o.ro) used.push(o.ro); }); }catch(e){}
    /* سمت‌های تعریف‌شده در «دسترسی‌ها» برای همین طرف، اول فهرست؛ تا سمت پرونده و سمت دسترسی یکی باشد */
    let pos = []; try{ pos = ogPositions().filter(x => (x.side || 'pm') === t).map(x => x.n); }catch(e){}
    dl.innerHTML = Array.from(new Set(pos.concat(CTR_ROLE_SUG[t] || [], used))).map(v => '<option value="' + esc(v) + '"' + (pos.indexOf(v) !== -1 ? ' label="سمت در دسترسی‌ها"' : '') + '>').join('');
  }
  function ctypRoLabel(t, em){
    return (t === 'emp' ? (em ? 'عنوان صاحب‌کار' : 'سمت در تیم کارفرما') : t === 'own' ? 'نسبت با پروژه' : t === 'sup' ? 'کالا یا خدمات' : 'تخصص مشاور')
      + ' <small>مثلاً ' + (t === 'emp' ? (em ? 'مدیرعامل، سهامدار، شریک' : 'مالی، تدارکات، نمایندهٔ کارفرما') : t === 'own' ? 'مالک واحد، پیش‌خریدار' : t === 'sup' ? 'بتن آماده، میلگرد، آسانسور' : 'مشاور سازه، مشاور تأسیسات') + '</small>';
  }
  document.addEventListener('change', e => {
    const i = e.target; if(!i || !i.dataset || i.dataset.ctk !== 'em') return;
    const ed = i.closest('.ctc-ed'), sp = ed && ed.querySelector('.ctyp-ro > span'); if(sp) sp.innerHTML = ctypRoLabel('emp', i.value === '1');
    if(ed) ed.dataset.pem = i.value === '1' ? '1' : '';
  });
  function ctypHtml(cur, ro, d, ow, em, un){
    cur = cur || 'ctr';
    try{ ctrRoleListFor(cur); }catch(e){}
    return '<div class="ctyp"><span class="ctyp-l">نوع</span><input type="hidden" data-ctk="t" value="' + esc(cur) + '"><div class="ctyp-s" role="radiogroup">'
      + CTR_TYPES.map(([k, lb]) => '<button type="button" role="radio" class="ctyp-b t-' + k + (k === cur ? ' on' : '') + '" aria-checked="' + (k === cur) + '" data-ctyp="' + k + '">' + lb + '</button>').join('') + '</div></div>'
      /* کارفرما: خودِ کارفرما (صاحب‌کار) یا نیروی تیم کارفرما */
      + '<div class="ctyp-em" role="radiogroup" aria-label="جایگاه در طرف کارفرما"' + (cur === 'emp' ? '' : ' hidden') + '><span class="ctyp-eh">جایگاه در طرف کارفرما</span>'
      +   [['1', 'صاحب‌کار', 'شخص یا شرکت کارفرما', '<path d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6"/>'],
           ['', 'تیم کارفرما', 'نماینده، ناظر، مالی و…', '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c.6-3.3 3-5 6-5s5.4 1.7 6 5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.6c2.6.2 4.3 1.8 4.8 4.4"/>']]
           .map(([v, t, sub, ic]) => '<label class="ctyp-ch"><input type="radio" name="ctEm" data-ctk="em" value="' + v + '"' + ((em ? '1' : '') === v ? ' checked' : '') + '>'
             + '<i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + ic + '</svg></i>'
             + '<b>' + t + '</b><small>' + sub + '</small><span class="ctyp-ck" aria-hidden="true"></span></label>').join('') + '</div>'
      + '<label class="ctc-f ctyp-ro"' + (cur === 'ctr' ? ' hidden' : '') + '><span>' + ctypRoLabel(cur, em) + '</span>'
      + '<input type="text" data-ctk="ro" data-list="ctrRoleList" autocomplete="off" value="' + esc(ro || '') + '" placeholder="انتخاب یا نوشتن"></label>'
      /* نقش دوم: پیمانکار، مشاور یا کارفرمایی که مالک واحد هم هست */
      + '<label class="ctyp-ow"' + (cur === 'own' ? ' hidden' : '') + '><input type="checkbox" data-ctk="ow"' + (ow ? ' checked' : '') + '><span>مالک هم هست</span><small>در فهرست مالکان هم می‌آید؛ نوع اصلی همان می‌ماند</small></label>'
      /* مشاور: زیر نظر کارفرما یا تیم مدیریت پیمان */
      + '<label class="ctc-f ctyp-un"' + (cur === 'cons' ? '' : ' hidden') + '><span>زیر نظرِ <small>در چارت سازمانی و دسترسی‌ها زیر همین بخش می‌آید</small></span><select data-ctk="un" data-nons="1">'
      +   [['', 'مستقل'], ['emp', 'کارفرما'], ['pm', 'تیم مدیریت پیمان']].map(([v, t]) => '<option value="' + v + '"' + ((un || '') === v ? ' selected' : '') + '>' + t + '</option>').join('') + '</select></label>'
      /* دیسیپلین کنار نوع: برای پیمانکار و مشاور (مثلاً مشاور سازه ← سازه) */
      + '<label class="ctc-f ctyp-d"' + (cur === 'emp' || cur === 'own' ? ' hidden' : '') + '><span>دیسیپلین</span><input type="text" data-ctk="d2" data-list="ctdDiscList" autocomplete="off" value="' + esc(d || '') + '" placeholder="ابنیه، سازه، مکانیکال، الکتریکال…"></label>';
  }
  document.addEventListener('input', e => {
    const i = e.target; if(!i || !i.dataset || (i.dataset.ctk !== 'd2' && i.dataset.ctk !== 'd')) return;
    const box = i.closest('.ctc-ed'); if(!box) return;
    const o = box.querySelector('[data-ctk="' + (i.dataset.ctk === 'd2' ? 'd' : 'd2') + '"]'); if(o) o.value = i.value;
  });
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-ctyp]'); if(!b) return;
    e.stopPropagation();
    const box = b.closest('.ctyp'), t = b.dataset.ctyp; box.querySelector('[data-ctk="t"]').value = t;
    box.querySelectorAll('[data-ctyp]').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });
    const ro = box.parentElement && box.parentElement.querySelector('.ctyp-ro');
    { const em = box.parentElement && box.parentElement.querySelector('.ctyp-em'); if(em) em.hidden = t !== 'emp'; }
    { const un = box.parentElement && box.parentElement.querySelector('.ctyp-un'); if(un) un.hidden = t !== 'cons'; }
    { const dd = box.parentElement && box.parentElement.querySelector('.ctyp-d'); if(dd) dd.hidden = t === 'emp' || t === 'own'; }
    { const ow = box.parentElement && box.parentElement.querySelector('.ctyp-ow'); if(ow) ow.hidden = t === 'own'; }
    { const ed = box.closest('.ctc-ed'); if(ed){ ed.dataset.pty = t; ctcTypeLabels(ed); } }
    if(ro){ ro.hidden = t === 'ctr'; try{ ctrRoleListFor(t); }catch(err){}
      { const ce = box.parentElement.querySelector('[data-ctk="em"]:checked'); ro.querySelector('span').innerHTML = ctypRoLabel(t, !!(ce && ce.value === '1')); } }
  }, true);
  /* ====== نام و نام خانوادگی پیمانکار ======
     نام روی کارت = «نام نام‌خانوادگی (نام شرکت)»؛ اگر فقط شرکت باشد، همان نام شرکت.
     اجزا در پرونده ذخیره می‌شوند؛ اگر نباشند از روی نام فعلی حدس زده می‌شوند. */
  const ctrNameJoin = o => { const p = [o.fn, o.ln].map(x => String(x || '').replace(/\s+/g, ' ').trim()).filter(Boolean).join(' '); const co = String(o.co || '').replace(/\s+/g, ' ').trim(); return p ? (co ? p + ' (' + co + ')' : p) : co; };
  function ctrNameParts(name, c){
    c = c || {};
    if((c.fn || c.ln || c.co) && ctrExK(ctrNameJoin(c)) === ctrExK(name)) return {fn: c.fn || '', ln: c.ln || '', co: c.co || ''};
    let t = String(name || '').replace(/\s+/g, ' ').trim(), co = '';
    const m = t.match(/^(.*?)\s*[(（]([^()（）]+)[)）]\s*$/); if(m && m[1].trim()){ t = m[1].trim(); co = m[2].trim(); }
    if(/^(شرکت|گروه|موسسه|مؤسسه|کارگاه|تعاونی|صنایع|پیمانکاری)(\s|$)/.test(t)) return {fn: '', ln: '', co: co ? t + ' (' + co + ')' : t};
    const w = t.split(' ');
    const k = (w.length > 2 && /^(سید|سیده|میر|حاج|حاجی)$/.test(w[0])) ? 2 : 1;
    return {fn: w.slice(0, k).join(' '), ln: w.slice(k).join(' '), co};
  }
  /* پیوند پرونده با دسترسی‌ها: اگر طرف خودش کاربر سامانه است، سمتش همان سمت کاربری اوست */
  const ctrIsUser = n => { try{ const k = nameKey(n); return listNames().some(x => nameKey(x) === k); }catch(e){ return false; } };
  function ctrLinkedRole(n, c){ let r = ''; try{ if(ctrIsUser(n)) r = String(roleOf(n) || '').trim(); }catch(e){} return r || (c && c.ro) || ''; }
  /* سمت‌های پرونده (خود طرف و نیروهایش) روی کاربرِ هم‌نام در دسترسی‌ها نوشته می‌شود */
  async function ctrSyncRoles(name, o){
    let adm = false; try{ adm = isAdminUser(); }catch(e){} if(!adm) return 0;
    let n = 0; const go = async (nm, ro) => { if(!nm || !ro || !ctrIsUser(nm)) return; let cur = ''; try{ cur = String(roleOf(nm) || '').trim(); }catch(e){} if(cur === ro) return; await savePerson(nm, {role: ro}); n++; };
    if(o.t && o.t !== 'ctr') await go(name, o.ro);
    for(const x of (o.r || [])) await go(x.n, x.r);
    if(n){ try{ await loadPeople(true); }catch(e){} }
    return n;
  }
  window.ctrSyncRoles = ctrSyncRoles;
  /* و برعکس: سمتی که در «کاربران / دسترسی‌ها» عوض شد، در پرونده هم عوض می‌شود */
  window.ctrRoleFromUser = async (nm, ro) => {
    if(!nm || !ro) return;
    try{ const c = ctrContactOf(nm); if(c && c.t && c.t !== 'ctr' && c.ro !== ro) await ctrContactSave(nm, Object.assign({}, c, {ro})); }catch(e){}
    try{ for(const c of Array.from(ctrContacts.values())){ if(!c || !Array.isArray(c.r)) continue; const i = c.r.findIndex(x => x && x.n && nameKey(x.n) === nameKey(nm)); if(i !== -1 && c.r[i].r !== ro){ const r2 = c.r.slice(); r2[i] = Object.assign({}, r2[i], {r: ro}); await ctrContactSave(c.name, Object.assign({}, c, {r: r2})); } } }catch(e){}
  };
  function cnmHtml(name, c){
    const canon = ctrCanon(name), P = ctrNameParts(canon, c), ed = can('ctr.contact');
    const f = (k, lb, v, ph) => '<label class="ctc-f"><span>' + lb + '</span><input type="text" data-ctk="' + k + '" class="cnm-in" value="' + esc(v) + '" placeholder="' + ph + '" autocomplete="off"' + (ed ? '' : ' disabled') + '></label>';
    return '<div class="cnm" data-cnm="' + esc(canon) + '"><div class="ctx-sh"><b>نام و نوع پرونده</b><small>با تغییر نام و «ذخیره»، نام روی همهٔ کارت‌ها، گزارش‌ها و فهرست‌ها عوض می‌شود؛ نام قبلی هم به همین پرونده وصل می‌ماند</small></div>'
      + ctypHtml((c && c.t) || '', ctrLinkedRole(canon, c), (c && c.d) || '', !!(c && c.ow), !!(c && c.em), (c && c.un) || '')
      + (ctrIsUser(canon) ? '<p class="ctyp-lk">' + CTC_I.user + 'این شخص کاربر سامانه است؛ «سمت» همین‌جا و در «دسترسی‌ها» یکی است و با ذخیره، هر دو جا عوض می‌شود.</p>' : '')
      + '<div class="cnm-g">' + f('fn', 'نام', P.fn, 'مثلاً حسین') + f('ln', 'نام خانوادگی', P.ln, 'مثلاً ناظری') + '</div>'
      + f('co', 'نام شرکت <small>اختیاری؛ اگر طرف شرکت است و نام شخص ندارد، فقط همین را بنویسید</small>', P.co, 'مثلاً آسمان بالابر توان')
      + '<div class="cnm-pv"><u>روی کارت</u><b>' + esc(canon) + '</b><i hidden>تغییر می‌کند</i></div></div>';
  }
  function cnmPaint(box){
    const nb = box && box.querySelector('.cnm'); if(!nb) return;
    const v = k => (nb.querySelector('[data-ctk="' + k + '"]') || {}).value || '';
    const nn = ctrNameJoin({fn: v('fn'), ln: v('ln'), co: v('co')}), canon = ctrCanon(box.dataset.ctced);
    const ch = !!nn && ctrExK(nn) !== ctrExK(canon);
    nb.dataset.cnm = canon;
    nb.querySelector('.cnm-pv b').textContent = nn || '—';
    nb.querySelector('.cnm-pv i').hidden = !ch;
    nb.classList.toggle('chg', ch);
    if(ch){ const pv = nb.querySelector('.cnm-pv i'); pv.textContent = 'قبلاً «' + canon + '» — با «ذخیره» عوض می‌شود'; }
  }
  document.addEventListener('input', e => { const i = e.target; if(i && i.classList && i.classList.contains('cnm-in')) cnmPaint(i.closest('.ctc-ed')); });
  /* اگر قراردادها و صورت وضعیت‌ها هنوز خوانده نشده، یک بار از سرور می‌آیند */
  let ctrDocsP = null;
  function ctrEnsureDocs(){
    if(ctrDocRows().length) return Promise.resolve(false);
    if(!ctrDocsP) ctrDocsP = (async () => {
      try{ const b = await fetchBundle(normDate(dateInput.value) || todayShamsi()); if(b && b.admin && !ctrDocRows().length) lastAdminDay = b.admin; }catch(e){}
      try{ ctrInvalidate(); }catch(e){}
      ctrDocsP = null; return ctrDocRows().length > 0;
    })();
    return ctrDocsP;
  }
  document.addEventListener('input', e => {
    const i = e.target; if(!i || !i.classList || !i.classList.contains('ctdk-q')) return;
    const sec = i.closest('[data-ctdk]'); sec.querySelector('.ctdk-res').innerHTML = ctdkResHtml(sec, i.value);
  });
  document.addEventListener('focusin', e => {
    const i = e.target; if(!i || !i.classList || !i.classList.contains('ctdk-q')) return;
    const sec = i.closest('[data-ctdk]'); sec.querySelector('.ctdk-res').innerHTML = ctdkResHtml(sec, i.value);
  });
  document.addEventListener('click', async e => {
    const t = e.target; if(!t.closest) return;
    const nav = t.closest('[data-ctxjump]');
    if(nav){
      const box = nav.closest('.ctc-ed'), sec = box.querySelector('[data-ctxsec="' + nav.dataset.ctxjump + '"]'), body = box.closest('.modal-body'), hd = box.querySelector('.ctc-edh');
      /* در پنجرهٔ پرونده، زبانه‌ها واقعی‌اند: هر بار فقط یک بخش (نه یک صفحهٔ بلند که باید از روی قراردادها رد شد) */
      if(box.classList.contains('ctx-tabbed') && box.closest('#ctcModal')){ box.dataset.tab = nav.dataset.ctxjump; if(body) body.scrollTop = 0;
        box.querySelectorAll('[data-ctxjump]').forEach(b => b.classList.toggle('on', !!b.closest('.ctx-nav') && b.dataset.ctxjump === nav.dataset.ctxjump)); return; }
      if(sec && body){ body.scrollTo({top: body.scrollTop + sec.getBoundingClientRect().top - body.getBoundingClientRect().top - (hd ? hd.offsetHeight : 0) - 6, behavior:'smooth'}); }
      box.querySelectorAll('[data-ctxjump]').forEach(b => b.classList.toggle('on', b === nav));
      return;
    }
    const go = t.closest('[data-ctdkgo]');
    if(go){ e.preventDefault(); e.stopPropagation(); if(!go.dataset.id) return; const m = document.getElementById('ctcModal'); if(m) m.hidden = true; document.body.style.overflow = ''; try{ gotoAdminItem(go.dataset.ctdkgo, go.dataset.id); }catch(err){} return; }
    const sec = t.closest('[data-ctdk]'); if(!sec) return;
    const box = sec.closest('.ctc-ed'), hid = sec.querySelector('[data-ctk="ct"]');
    const pk = t.closest('[data-ctdkpick]'), dl = t.closest('[data-ctdkdel]');
    if(pk || dl){
      e.stopPropagation();
      let man = ctrTagsOf(hid.value);
      if(pk){ const v = pk.dataset.ctdkpick.replace(/\s*[|،,؛]\s*/g, ' ').trim(); const k = ctrNoKey(v.split(' — ')[0]);
        if(v && !man.some(x => x === v || (k && ctrNoKey(x.split(' — ')[0]) === k))) man.push(v); }
      else man = man.filter(x => x !== dl.dataset.ctdkdel);
      hid.value = man.join(' | ');
      box.classList.add('dirty');
      ctxRefresh(box, null, ['docs', 'cn']);
      return;
    }
    const lk = t.closest('[data-ctdklink], [data-ctdkno]');
    if(lk){
      e.stopPropagation(); if(!can('ctr.contact')) return;
      lk.disabled = true;
      try{ const canon = ctrCanon(box.dataset.ctced);
        if(lk.dataset.ctdklink) await kxLink(canon, lk.dataset.ctdklink, true); else await kxLink(canon, lk.dataset.ctdkno, false);
        clearNetCache(); try{ ctrInvalidate(); }catch(e2){}
        ctxRefresh(box);
      }catch(err){ lk.disabled = false; showDialog('err','ثبت نشد', friendlyErr(err)); }
    }
  }, true);
  /* فهرست کشویی تخصص‌ها: فهرست پروژه، تخصص‌های گزارش‌ها و تخصص‌های ثبت‌شدهٔ پرونده‌ها */
  function ctdSkillListFill(){
    let dl = document.getElementById('ctdSkillList'); if(!dl){ dl = document.createElement('datalist'); dl.id = 'ctdSkillList'; document.body.appendChild(dl); }
    const m = new Map(), add = v => { v = String(v || '').trim(); const k = normName(v); if(k && !m.has(k)) m.set(k, v); };
    try{ const sl = document.getElementById('skillList'); if(sl) Array.from(sl.options).forEach(o => add(o.value)); }catch(e){}
    try{ kxStats().forEach(x => x.skills.forEach((n, sk) => add(sk))); }catch(e){}
    try{ ctrContacts.forEach(c => ctrTagsOf(c.s).forEach(add)); }catch(e){}
    dl.innerHTML = Array.from(m.values()).filter(v => !skHidden.has(v)).sort((a, b) => a.localeCompare(b, 'fa')).map(v => '<option value="' + esc(v) + '">').join('');
  }
  document.addEventListener('change', e => {
    const i = e.target; if(!i || !i.classList || !i.classList.contains('ctg-in') || !i.dataset.ctgnew) return;
    /* change ِ هنگام ترک کادر (با کلیک روی پیشنهاد) متن نیمه‌تایپ‌شده را برچسب می‌کرد؛ کمی صبر تا انتخاب پیشنهاد جای آن بنشیند */
    clearTimeout(i.__ctgT); i.__ctgT = setTimeout(() => { const v = String(i.value || '').trim(); if(!v || !i.isConnected) return;
      if(document.activeElement === i) return;   // هنوز در حال تایپ است؛ Enter یا ترک کادر اضافه می‌کند
      ctgAdd(i.closest('.ctg'), v); i.value = ''; }, 220);
  });
  /* ---- تگ‌ها در فرم پیمانکار ---- */
  function ctgSync(box){
    const k = box.dataset.ctgfor, hid = box.closest('.ctg-box').querySelector('[data-ctk="' + k + '"]');
    if(!hid) return;
    const vals = Array.from(box.querySelectorAll('.ctg-t.on')).map(t => t.firstChild.textContent.trim()).filter(Boolean);
    hid.value = vals.join(k === 'ct' ? ' | ' : '، ');
  }
  function ctgAdd(box, v){
    v = String(v || '').trim(); if(!v) return;
    if(Array.from(box.querySelectorAll('.ctg-t.on, .ctg-t.auto')).some(t => t.firstChild.textContent.trim() === v)) return;
    const inp = box.querySelector('.ctg-in');
    inp.insertAdjacentHTML('beforebegin', '<span class="ctg-t on">' + esc(v) + '<i data-ctgdel="1">✕</i></span>');
    ctgSync(box);
  }
  /* رونوشت نامه به تیم یا شرکت */
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-ltrcct]'); if(!b) return; e.preventDefault();
    const box = b.closest('.ltr-ccf') && b.closest('.ltr-ccf').querySelector('.ctg'); if(box) ctgAdd(box, b.dataset.ltrcct); });
  document.addEventListener('change', e => { const sl = e.target; if(!sl || !sl.matches || !sl.matches('[data-ltrccp]') || !sl.value) return;
    const box = sl.closest('.ltr-ccf') && sl.closest('.ltr-ccf').querySelector('.ctg'); if(box) ctgAdd(box, 'شرکت: ' + sl.value); sl.value = ''; });
  document.addEventListener('keydown', e => {
    const i = e.target; if(!i || !i.classList || !i.classList.contains('ctg-in')) return;
    if(e.key !== 'Enter' && e.key !== ',' && e.key !== '،') return;
    e.preventDefault();
    if(i.dataset.ctgnew){ ctgAdd(i.closest('.ctg'), i.value); i.value = ''; return; }
    if(i.dataset.ctgname){ ctgLinkName(i.dataset.ctgname, i.value, i); }
  });
  async function ctgLinkName(canon, nm, inp){
    nm = String(nm || '').trim(); if(!nm || normName(nm) === normName(canon)) return;
    if(!can('ctr.contact')) return;
    if(!(await askConfirm('یکی کردن نام', '«' + nm + '» همان «' + canon + '» حساب شود؟ گزارش‌ها و اسناد هر دو نام زیر یک پرونده می‌آیند.', 'یکی شود'))) return;
    try{ await kxLink(canon, nm, true); if(inp) inp.value = ''; ctcRepaint(); try{ const m = document.getElementById('ctcModal'); if(m && !m.hidden) m.querySelector('.modal-body').innerHTML = ctcEditorHtml(canon); }catch(e){} }
    catch(err){ showDialog('err','ثبت نشد', friendlyErr(err)); }
  }
  document.addEventListener('click', async e => {
    const t = e.target; if(!t.closest) return;
    const del = t.closest('[data-ctgdel]');
    if(del){ const box = del.closest('.ctg'); del.parentElement.remove(); ctgSync(box); return; }
    const add = t.closest('[data-ctgadd]');
    if(add){ const box = add.closest('.ctg'); const v = add.dataset.ctgadd; add.remove(); ctgAdd(box, v); return; }
    const rn = t.closest('[data-ctgren]');
    if(rn){
      e.stopPropagation();
      if(!can('ctr.contact')){ showDialog('warn','اجازه ندارید','تغییر نام پیمانکار فقط برای ادمین و کسی است که دسترسی دارد.'); return; }
      const from = rn.dataset.ctgren, inp = rn.parentElement.querySelector('.ctg-rin');
      const to = String(inp && inp.value || '').trim();
      if(!to || normName(to) === normName(from)){ showDialog('warn','نام تازه','نام اصلی تازه را بنویسید.'); return; }
      const oldC = ctrContactOf(from);
      rn.disabled = true;
      try{
        const done = await kxMerge(from, to);
        if(done){
          /* اطلاعات تماس هم زیر نام تازه می‌رود */
          if(oldC && oldC.name){
            const cp = Object.assign({}, oldC); delete cp.name;
            await recDel(CTR_CONTACT_KIND, oldC.name).catch(() => {});
            ctrContacts.delete(normName(oldC.name));
            await ctrContactSave(to, cp);
          }
          try{ await kxSetPrimary(to); }catch(err){}
          ctdState.open = normName(to);
          clearNetCache(); ctcRepaint();
        }
      }catch(err){ showDialog('err','تغییر نام انجام نشد', friendlyErr(err)); }
      rn.disabled = false;
      return;
    }
    const pr = t.closest('[data-ctgprim]');
    if(pr){
      if(!can('ctr.contact') || pr.closest('.ctm-r.on')) return;
      e.stopPropagation();
      const nm = pr.dataset.ctgprim, ed = pr.closest('.ctc-ed');
      if(ed){ await ctxMakeCardName(ed, nm); return; }
      try{ const box = pr.closest('.ctm'); await kxSetPrimary(nm); clearNetCache();
        if(box){ box.dataset.ctm = nm; ctmRepaint(nm); }
        try{ ctcRefreshDom(''); }catch(err2){} }
      catch(err){ showDialog('err','ثبت نشد', friendlyErr(err)); }
    }
  }, true);
  /* قفل اسکرول صفحه فقط وقتی برداشته شود که پنجرهٔ دیگری (مثل کارت پیمانکار) باز نباشد */
  function ctcUnlock(){
    const other = Array.from(document.querySelectorAll('.modal-bg')).some(x => x.id !== 'ctcModal' && !x.hidden && x.isConnected && getComputedStyle(x).display !== 'none');
    document.body.style.overflow = other ? 'hidden' : '';
    document.body.classList.remove('ctc-open');
    const m = document.getElementById('ctcModal'); if(m){ m.style.top = ''; m.style.height = ''; m.classList.remove('kb'); }
  }
  /* گوشی: وقتی صفحه‌کلید باز است، پنجره درست به اندازهٔ بخشِ دیدنیِ صفحه
     می‌شود و نوار پایین و زبانه‌ها جمع می‌شوند تا خانهٔ در حال تایپ دیده شود */
  function ctcVV(){
    const m = document.getElementById('ctcModal'), vv = window.visualViewport;
    if(!m || m.hidden || !vv) return;
    const kb = (window.innerHeight - vv.height) > 120;
    m.classList.toggle('kb', kb);
    if(kb){ m.style.top = vv.offsetTop + 'px'; m.style.height = vv.height + 'px'; }
    else{ m.style.top = ''; m.style.height = ''; }
  }
  try{ if(window.visualViewport){ visualViewport.addEventListener('resize', ctcVV); visualViewport.addEventListener('scroll', ctcVV); } }catch(e){}
  document.addEventListener('focusin', e => {
    const i = e.target; if(!i || !i.closest || !i.closest('#ctcModal') || !/^(INPUT|TEXTAREA)$/.test(i.tagName)) return;
    setTimeout(() => { ctcVV(); try{ i.scrollIntoView({block:'center', behavior:'smooth'}); }catch(err){} }, 320);
  });
  document.addEventListener('focusout', e => { if(e.target && e.target.closest && e.target.closest('#ctcModal')) setTimeout(ctcVV, 320); });
  function ctcOpen(name){
    let m = document.getElementById('ctcModal');
    if(!m){ m = document.createElement('div'); m.id = 'ctcModal'; m.className = 'modal-bg ctc-sheet-bg'; m.innerHTML = '<div class="modal ctc-modal ctc-sheet" role="dialog" aria-modal="true"><div class="modal-body"></div></div>'; document.body.appendChild(m);
      m.addEventListener('click', e => {
        if(e.target === m || e.target.closest('[data-ctcx]')){ m.hidden = true; ctcUnlock(); return; }
        if(e.target.closest('[data-ctcprof]')){ const ed = m.querySelector('.ctc-ed'); m.hidden = true; ctcUnlock(); try{ openContractorProfile(ctrCanon(ed.dataset.ctced)); }catch(err){} } });
      /* نوار بخش‌ها با اسکرول همراه می‌شود */
      const mb = m.querySelector('.modal-body');
      mb.addEventListener('scroll', () => { cancelAnimationFrame(mb.__raf); mb.__raf = requestAnimationFrame(() => {
        const hd = mb.querySelector('.ctc-edh'); if(!hd || hd.closest('.ctx-tabbed')) return;
        const lim = hd.getBoundingClientRect().bottom + 24; let cur = 'names';
        mb.querySelectorAll('[data-ctxsec]').forEach(x => { if(x.getBoundingClientRect().top <= lim) cur = x.dataset.ctxsec; });
        if(mb.scrollTop + mb.clientHeight >= mb.scrollHeight - 4) cur = 'contact';
        mb.querySelectorAll('[data-ctxjump]').forEach(b => b.classList.toggle('on', b.dataset.ctxjump === cur)); }); }, {passive:true}); }
    if(ctcOpen.__mk){ ctcOpen.__mk = false; m.hidden = true; return; }
    document.body.classList.add('ctc-open');
    const need = !ctrDocRows().length;
    try{ ctdSkillListFill(); }catch(e){}
    m.querySelector('.modal-body').innerHTML = ctcEditorHtml(name, need);
    m.hidden = false;
    document.body.style.overflow = 'hidden';
    m.querySelector('.modal-body').scrollTop = 0;
    if(need) ctrEnsureDocs().then(() => { const box = m.querySelector('.ctc-ed'); if(box && !m.hidden) ctxRefresh(box); });
  }
  /* ====== راندمان اکیپ در پروندهٔ پیمانکار ======
     برای هر کار: ترکیب اکیپ (استادکار و کارگر)، مقدار کاری که در یک روز ۸ ساعته
     انجام می‌دهند و واحدش. سهم هر نفر خودکار حساب می‌شود؛ برای برآورد نیرو و
     مقایسهٔ پیمانکاران به کار می‌آید. در همان ردیف پروندهٔ پیمانکار ذخیره می‌شود. */
  const PF_UNITS = ['m²', 'm³', 'm', 'متر طول', 'عدد', 'تن', 'kg', 'شاخه', 'دستگاه', 'سرویس'];
  const pfNum = v => { const n = parseFloat(toEn(String(v == null ? '' : v)).replace(/[^\d.]/g, '')); return isFinite(n) ? n : 0; };
  const pfFmt = n => { if(!n) return '۰'; const r = n >= 10 ? Math.round(n * 10) / 10 : Math.round(n * 100) / 100; return toFa(String(r)); };
  function pfPer(x){ const crew = pfNum(x.o) + pfNum(x.k); return crew && pfNum(x.q) ? pfNum(x.q) / crew : 0; }
  function pfRowHtml(x, skills){
    x = x || {};
    const per = pfPer(x);
    return '<div class="pf-r">'
      + '<input type="text" class="pf-a" data-pf="a" list="ctdSkillList" autocomplete="off" value="' + esc(x.a || (skills && skills[0]) || '') + '" placeholder="کار: گچ‌کاری، کاشی، آرماتوربندی…">'
      + '<div class="pf-crew"><label><u>استادکار</u><input type="text" inputmode="numeric" data-pf="o" value="' + esc(x.o != null && x.o !== '' ? toFa(x.o) : '') + '" placeholder="۱"></label>'
      +   '<i>+</i><label><u>کارگر</u><input type="text" inputmode="numeric" data-pf="k" value="' + esc(x.k != null && x.k !== '' ? toFa(x.k) : '') + '" placeholder="۱"></label>'
      +   '<i>=</i><label><u>در روز ۸ ساعته</u><input type="text" inputmode="decimal" data-pf="q" value="' + esc(x.q ? toFa(x.q) : '') + '" placeholder="۰"></label>'
      +   '<label class="pf-u"><u>واحد</u><input type="text" data-pf="u" list="pfUnitList" autocomplete="off" value="' + esc(x.u || 'm²') + '"></label></div>'
      + '<div class="pf-foot"><input type="text" class="pf-nt" data-pf="nt" value="' + esc(x.nt || '') + '" placeholder="توضیح: شرایط کار، ارتفاع، نوع مصالح… (اختیاری)">'
      +   '<span class="pf-per" data-pfper>' + (per ? 'هر نفر ≈ <b>' + pfFmt(per) + '</b> ' + esc(x.u || '') : '') + '</span>'
      +   '<button type="button" class="ctc-repx" data-pfx="1" aria-label="حذف ردیف"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div>'
      + (x.d ? '<input type="hidden" data-pf="d" value="' + esc(x.d) + '">' : '')
      + '</div>';
  }
  function ctPfEdHtml(name, c){
    if(!document.getElementById('pfUnitList')){ const dl = document.createElement('datalist'); dl.id = 'pfUnitList'; dl.innerHTML = PF_UNITS.map(v => '<option value="' + esc(v) + '">').join(''); document.body.appendChild(dl); }
    const L = Array.isArray(c.pf) ? c.pf : [], sk = ctrTagsOf(c.s);
    return '<section class="ctx-s" data-ctxsec="pf"><div class="ctx-h"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg><b>راندمان اکیپ</b></div>'
      + '<small class="pf-hint">با یک اکیپ مشخص (چند استادکار و چند کارگر) در یک روز کاری ۸ ساعته چه مقدار کار انجام می‌شود. برای ترکیب‌های مختلف اکیپ، ردیف جدا بزنید.</small>'
      + '<div class="pf-list">' + L.map(x => pfRowHtml(x, sk)).join('') + '</div>'
      + '<button type="button" class="ctc-add" data-pfadd="1">+ راندمان تازه</button></section>';
  }
  function ctPfRead(box){
    return Array.from(box.querySelectorAll('.pf-r')).map(rw => {
      const v = k => String((rw.querySelector('[data-pf="' + k + '"]') || {}).value || '').trim();
      const x = {a: v('a'), o: pfNum(v('o')), k: pfNum(v('k')), q: pfNum(v('q')), u: v('u') || 'm²'};
      if(v('nt')) x.nt = v('nt').slice(0, 200);
      x.d = v('d') || todayShamsi();
      return x;
    }).filter(x => x.a && x.q > 0 && (x.o + x.k) > 0);
  }
  /* نمایش در کارت پیمانکار */
  function ctPfViewHtml(name){
    let c = null; try{ c = ctrContactOf(name); }catch(e){}
    const L = (c && Array.isArray(c.pf)) ? c.pf : [];
    if(!L.length) return '';
    return '<div class="pf-view"><div class="pf-vh"><b>راندمان اکیپ</b><small>در روز کاری ۸ ساعته</small></div>'
      + L.map(x => { const per = pfPer(x);
          return '<div class="pf-vr"><span class="pf-va"><b>' + esc(x.a) + '</b>' + (x.nt ? '<small>' + esc(x.nt) + '</small>' : '') + '</span>'
            + '<span class="pf-vc">' + (x.o ? toFa(x.o) + ' استادکار' : '') + (x.o && x.k ? ' + ' : '') + (x.k ? toFa(x.k) + ' کارگر' : '') + '</span>'
            + '<span class="pf-vq"><b>' + pfFmt(x.q) + '</b> ' + esc(x.u || '') + '<small>' + (per ? 'هر نفر ' + pfFmt(per) : '') + '</small></span></div>'; }).join('')
      + '</div>';
  }
  document.addEventListener('click', e => {
    const t = e.target; if(!t.closest) return;
    const box = t.closest('.ctc-ed'); if(!box) return;
    if(t.closest('[data-pfadd]')){ e.stopPropagation(); const c = ctrContactOf(box.dataset.ctced) || {};
      const L = box.querySelector('.pf-list'); L.insertAdjacentHTML('beforeend', pfRowHtml({o: 1, k: 1}, ctrTagsOf(c.s))); const f = L.lastElementChild.querySelector('[data-pf="q"]'); if(f) f.focus(); return; }
    if(t.closest('[data-pfx]')){ e.stopPropagation(); t.closest('.pf-r').remove(); return; }
  }, true);
  document.addEventListener('input', e => {
    const rw = e.target.closest && e.target.closest('.pf-r'); if(!rw) return;
    const v = k => (rw.querySelector('[data-pf="' + k + '"]') || {}).value || '';
    const per = pfPer({o: v('o'), k: v('k'), q: v('q')});
    const el = rw.querySelector('[data-pfper]'); if(el) el.innerHTML = per ? 'هر نفر ≈ <b>' + pfFmt(per) + '</b> ' + esc(v('u')) : '';
  });
  function ctcRepRowHtml(x){
    x = x || {};
    return '<div class="ctc-rep">'
      + '<input type="text" data-ctr="r" data-list="ctcRoleList" autocomplete="off" value="' + esc(x.r || '') + '" placeholder="سمت: امور قراردادی، اجرایی…">'
      + '<input type="text" data-ctr="n" value="' + esc(x.n || '') + '" placeholder="نام">'
      + '<input type="tel" dir="ltr" inputmode="tel" data-ctr="p" value="' + esc(x.p || '') + '" placeholder="09xxxxxxxxx">'
      + '<input type="text" inputmode="decimal" data-ctr="sh" class="ctc-rsh" value="' + esc(x.sh ? toFa(x.sh) : '') + '" placeholder="سهم ٪" title="سهم این شخص در مالکیت (اختیاری)">'
      + '<button type="button" class="ctc-repx" data-ctcrepx="1" aria-label="حذف نماینده"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button>'
      + ctcRepAccHtml(x) + '</div>';
  }
  /* حساب کاربری هر نماینده — وضعیت و ساخت؛ دسترسی از «نوع تیم» همین طرف */
  function ctcRepAccHtml(x){
    if(!x || !x.n) return '<div class="ctc-acc"><small>برای ساخت حساب، نام را بنویسید و پرونده را ذخیره کنید.</small></div>';
    let adm = false; try{ adm = isAdminUser(); }catch(e){} const u = (peopleRows || []).find(p => nameKey(p.name) === nameKey(x.n));
    let co = ''; try{ co = u && window.extPartyOf ? window.extPartyOf(u.name) || '' : ''; }catch(e){}
    let mg = false; try{ mg = !!(u && window.coIsMgr(u.name)); }catch(e){}
    if(!u) return '<div class="ctc-acc"><small>حساب کاربری ندارد</small>' + (adm ? '<button type="button" class="ctc-accb go" data-ctcacc="' + esc(x.n) + '">ساخت حساب و دسترسی</button>' : '') + '</div>';
    return '<div class="ctc-acc ok"><small>حساب دارد' + (co ? ' · تیم «' + esc(co) + '»' : ' · <em>به تیم این طرف وصل نیست</em>') + (u.active === false ? ' · غیرفعال' : '') + '</small>'
      + (adm && !co ? '<button type="button" class="ctc-accb go" data-ctcaccl="' + esc(u.name) + '">وصل به همین طرف</button>' : '')
      + (adm && co ? '<label class="ctc-accm"><input type="checkbox" data-ctcmgr="' + esc(u.name) + '"' + (mg ? ' checked' : '') + '><span>سرپرست تیم</span></label>' : '') + '</div>';
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-ctcrules]'); if(!b) return; e.preventDefault(); try{ window.coRulesOpen(b.dataset.ctcrules, 'out'); }catch(er){} });
  const ctcTeamT = t => t === 'emp' ? 'emp' : t === 'cons' ? 'cons' : t === 'own' ? 'own' : 'ctr';
  document.addEventListener('click', async e => {
    const b = e.target.closest && e.target.closest('[data-ctcacc], [data-ctcaccl]'); if(!b) return; e.preventDefault(); e.stopPropagation();
    let adm = false; try{ adm = isAdminUser(); }catch(er){} if(!adm) return;
    const ed = b.closest('.ctc-ed'), party = ctrCanon(ed.dataset.ctced), tt = ctcTeamT(ed.dataset.pty), row = b.closest('.ctc-rep');
    const nm = b.dataset.ctcacc || b.dataset.ctcaccl, ro = String((row && row.querySelector('[data-ctr="r"]') || {}).value || '').trim();
    b.disabled = true;
    try{
      if(b.dataset.ctcacc){
        if(!(await askConfirm('ساخت حساب برای ' + nm, 'برای «' + nm + '» حساب کاربری ساخته و به تیم «' + party + '» وصل می‌شود. دسترسی‌اش از «نوع تیم» (' + ({ctr: 'پیمانکار', cons: 'مشاور / طراح', emp: 'کارفرما', own: 'مالک'})[tt] + ') می‌آید؛ یعنی فقط سهم همین طرف را می‌بیند. یک رمز موقت نشان داده می‌شود.', 'بساز'))){ b.disabled = false; return; }
        await savePerson(nm, {role: ro || null, pending: false, active: true, must_change: true});
        try{ await savePerson(nm, {level: 3}); }catch(er){}
      }
      await window.extSaveParty(nm, party, tt);
      try{ await loadPeople(true); }catch(er){} clearNetCache();
      if(b.dataset.ctcacc) try{ await pmShowTempPass(nm, 'حساب «' + nm + '» ساخته شد'); }catch(er){}
      else try{ shrToast(nm + ' به تیم «' + party + '» وصل شد'); }catch(er){}
      try{ document.dispatchEvent(new CustomEvent('pm:people')); }catch(er){}
      if(row){ const tmp = document.createElement('div'); tmp.innerHTML = ctcRepAccHtml({n: nm}); const old = row.querySelector('.ctc-acc'); if(old) old.replaceWith(tmp.firstChild); }
    }catch(err){ b.disabled = false; showDialog('err', 'انجام نشد', friendlyErr(err)); }
  }, true);
  document.addEventListener('change', async e => { const c = e.target.closest && e.target.closest('[data-ctcmgr]'); if(!c) return; c.disabled = true;
    try{ await window.coMgrSet(c.dataset.ctcmgr, c.checked); try{ shrToast(c.checked ? c.dataset.ctcmgr + ' سرپرست تیم شد' : 'سرپرستی برداشته شد'); }catch(er){} }catch(err){ c.checked = !c.checked; showDialog('err', 'ثبت نشد', friendlyErr(err)); } c.disabled = false; });
  function ctcRead(box){
    const o = {p: []};
    o.r = Array.from(box.querySelectorAll('.ctc-rep')).map(rw => { const v = k => String((rw.querySelector('[data-ctr="' + k + '"]') || {}).value || '').trim();
      const x = {}; if(v('n')) x.n = v('n'); if(v('r')) x.r = v('r'); if(v('p')) x.p = v('p'); const sh = parseFloat(toEn(v('sh')).replace(/[٪%\s]/g, '').replace('/', '.')); if(sh > 0 && sh <= 100) x.sh = sh; return x; }).filter(x => x.n || x.p);
    box.querySelectorAll('[data-ctk]').forEach(i => {
      if(i.type === 'radio' && !i.checked) return;
      const k = i.dataset.ctk, v = i.type === 'checkbox' ? (i.checked ? '1' : '') : String(i.value || '').trim();
      if(!v) return;
      if(k === 'p') o.p.push(v); else o[k] = v;
    });
    if(o.d2){ o.d = o.d2; } delete o.d2;
    if(o.t !== 'emp') delete o.em; if(o.t !== 'cons') delete o.un; if(o.t !== 'ctr' && o.t){ delete o.svn; delete o.svp; delete o.svu; }
    delete o.svn; delete o.svp; delete o.svu;
    o.pf = ctPfRead(box);
    return o;
  }
  document.addEventListener('click', async e => {
    const t = e.target;
    if(!t.closest) return;
    const ed = t.closest('[data-ctcedit]');
    if(ed){ e.preventDefault(); e.stopPropagation(); if(can('ctr.contact')) ctcOpen(ed.dataset.ctcedit); return; }
    const box = t.closest('.ctc-ed');
    if(!box) return;
    if(t.closest('[data-ctcrep]')){ e.stopPropagation();
      const L = box.querySelector('.ctc-reps'); L.insertAdjacentHTML('beforeend', ctcRepRowHtml()); const f = L.lastElementChild.querySelector('input'); if(f) f.focus(); return; }
    if(t.closest('[data-ctcrepx]')){ e.stopPropagation(); t.closest('.ctc-rep').remove(); return; }
    if(t.closest('[data-ctcph]')){ e.stopPropagation(); t.closest('[data-ctcph]').insertAdjacentHTML('beforebegin', '<label class="ctc-f"><span>تلفن دیگر</span><input type="tel" dir="ltr" inputmode="tel" data-ctk="p" placeholder="09xxxxxxxxx"></label>'); return; }
    if(t.closest('[data-ctcclose]')){ const m = box.closest('#ctcModal'); if(m){ m.hidden = true; ctcUnlock(); } return; }
    const sv = t.closest('[data-ctcsave]'), dl = t.closest('[data-ctcdel]');
    if(!sv && !dl) return;
    e.stopPropagation();
    const o = dl ? {} : ctcRead(box);
    if(o.e && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(o.e)){ showDialog('warn','ایمیل درست نیست','ایمیل را مثل name@company.com بنویسید.'); return; }
    const bad = (o.p || []).concat(o.w ? [o.w] : [], (o.r || []).map(x => x.p).filter(Boolean)).find(v => telOf(v).replace(/^\+/, '').length < 7);
    if(!bad && (o.r || []).some(x => !x.p && !x.n)){ showDialog('warn','نماینده','برای هر ردیف نام یا شماره بنویسید.'); return; }
    if(bad){ showDialog('warn','شماره درست نیست','«' + bad + '» شمارهٔ تلفن معتبری نیست.'); return; }
    if(o.iban){ const ib = toEn(String(o.iban)).toUpperCase().replace(/[^\dA-Z]/g, '').replace(/^IR/, ''); if(!/^\d{24}$/.test(ib)){ showDialog('warn','شمارهٔ شبا','شبا باید ۲۴ رقم بعد از IR باشد (مثلاً IR۰۶۲۰۰…).'); return; } }
    if(o.nid){ const n = toEn(String(o.nid)).replace(/[^\d]/g, ''); if(n.length !== 10 && n.length !== 11){ showDialog('warn','کد / شناسهٔ ملی','کد ملی ۱۰ رقم و شناسهٔ ملی شرکت ۱۱ رقم است.'); return; } }
    if(dl && !(await askConfirm('حذف اطلاعات تماس', 'اطلاعات تماس «' + box.dataset.ctced + '» پاک شود؟', 'حذف'))) return;
    if(sv){ const nb = box.querySelector('.cnm');
      if(nb){ const nn = ctrNameJoin({fn: o.fn, ln: o.ln, co: o.co});
        if(!nn){ showDialog('warn','نام پیمانکار','نام و نام خانوادگی، یا نام شرکت را بنویسید.'); return; }
        if(ctrExK(nn) !== ctrExK(ctrCanon(box.dataset.ctced))){ sv.disabled = true; const ok = await ctxMakeCardName(box, nn, {rename: true}); sv.disabled = false; if(!ok) return; } } }
    (sv || dl).disabled = true;
    let svU0 = ''; try{ svU0 = ((ctrContactOf(ctrCanon(box.dataset.ctced)) || {}).sv || {}).u || ''; }catch(e0){}
    try{ await ctrContactSave(box.dataset.ctced, o);
      try{ const k = await ctrSyncRoles(ctrCanon(box.dataset.ctced), o); if(k) try{ shrToast(toFa(k) + ' سمت در دسترسی‌ها هم عوض شد'); }catch(er){} }catch(er2){}
      /* حساب کاربری نمایندهٔ قدیمی (اگر ثبت شده بود) به «حساب طرف» منتقل می‌شود؛ تعیین حساب فقط با ادمین و در «کاربران» است */
      try{ const u = svU0; if(u && isAdminUser() && window.extSaveParty && !window.extPartyOf(u)) await window.extSaveParty(u, ctrCanon(box.dataset.ctced)); }catch(er2){}
      /* پنجره همان لحظه بسته می‌شود؛ فهرست پشت آن بعد از بسته شدن (یک بار) تازه می‌شود؛ تأیید با پیام کوتاه، نه پنجرهٔ دیگری که باید بست */
      const m = box.closest('.modal-bg'); if(m && m.id === 'ctcModal'){ m.hidden = true; ctcUnlock(); }
      const okMsg = dl ? 'اطلاعات تماس برداشته شد' : '«' + ctrCanon(box.dataset.ctced) + '» ذخیره شد';
      try{ shrToast(okMsg); }catch(er){ showDialog('ok', 'ذخیره شد', okMsg); }
      setTimeout(() => { try{ if(typeof ctcRepaint === 'function') ctcRepaint(); }catch(e2){} }, 80); }
    catch(err){ showDialog('err','ذخیره نشد', friendlyErr(err)); (sv || dl).disabled = false; }
  }, true);
  /* ====== قراردادها در اطلاعات پیمانکاران ======
     همهٔ قراردادهای دفتر فنی در یک فهرست: شماره، عنوان، طرف‌ها (یک یا چند نفر)، مبلغ و
     تاریخ همین‌جا اصلاح می‌شود. قراردادی که برای دو نفر است، هر دو طرف را می‌گیرد و در
     پروندهٔ هر دو پیمانکار دیده می‌شود. */
  const cct = {q: '', open: '', neu: false};
  /* قرارداد اصلی و الحاقیه‌هایش: یک گروه با همان شمارهٔ قرارداد.
     تاریخ اتمام مؤثر = دیرترین تاریخ اتمام میان اصل و الحاقیه‌ها (تمدید با الحاقیه). */
  const cctNoK = r => toEn(String(pick(r, AD.cNo) || '')).replace(/\s+/g, '').toUpperCase();
  const cctAddV = r => +(toEn(String(pick(r, AD.cAdd) || '')).match(/\d+/) || [0])[0] || (String(pick(r, AD.cAdd) || '').trim() ? 1 : 0);
  /* گروه یک قرارداد (اصل + الحاقیه‌ها) از نمایهٔ یک‌باره؛ پیش‌تر برای هر کارت و هر شمارش کل قراردادها دوباره پیمایش می‌شد
     (با صدها قرارداد، باز کردن قراردادها، شمار سربرگ و اعلان‌ها کند می‌شد). نمایه تا پایان همین کار جاوااسکریپت معتبر است. */
  let cctIx = null;
  const cctIxReset = () => { cctIx = null; };
  function cctGrp(r, all){
    const k = cctNoK(r); if(!k) return [r];
    const live = (typeof adminAll !== 'undefined' && adminAll) || null;
    if(!cctIx || (all ? cctIx.all !== all : (cctIx.all || cctIx.live !== live))){
      const src = all || cctRows(), m = new Map();
      src.forEach(x => { const kk = cctNoK(x); if(!kk) return; const g = m.get(kk); if(g) g.push(x); else m.set(kk, [x]); });
      if(!cctIx) setTimeout(cctIxReset, 0);
      cctIx = {all: all || null, live, m};
    }
    return cctIx.m.get(k) || [];
  }
  function cctEndOf(r, all){
    const k = cctNoK(r), own = normDate(String(cEndRaw(r) || '')) || '';
    const grp = k ? cctGrp(r, all) : [r];
    const main = grp.find(x => !cctAddV(x)) || r;
    const base = normDate(String(cEndRaw(main) || '')) || '';
    let end = base, by = 0;
    grp.forEach(x => { const e = normDate(String(cEndRaw(x) || '')) || ''; if(e && (!end || faToDate(e) > faToDate(end))){ end = e; by = cctAddV(x); } });
    return {own, base, end, by, n: grp.filter(x => cctAddV(x)).length};
  }
  window.cctEndOf = cctEndOf;
  /* مبلغ مؤثر قرارداد: مبلغ اصلی + مبلغ افزایشی همهٔ الحاقیه‌ها (مبلغِ ردیف الحاقیه = افزایش) */
  function ctTotalAmt(r, all){
    const k = cctNoK(r); const grp = k ? cctGrp(r, all) : [r];
    const main = grp.find(x => !cctAddV(x)) || r;
    const base = moneyNum2(pick(main, AD.cAmount)) || 0, add = grp.filter(x => cctAddV(x)).reduce((t, x) => t + (moneyNum2(pick(x, AD.cAmount)) || 0) * amdSign(x), 0);
    return {base, add, total: base + add, n: grp.filter(x => cctAddV(x)).length, last: grp.reduce((m, x) => Math.max(m, cctAddV(x)), 0), self: cctAddV(r)};
  }
  window.ctTotalAmt = ctTotalAmt;
  /* الحاقیه‌های یک قرارداد اصلی، تازه‌ترین اول (برای فایل قابل دانلود ردیف اصلی و گروه‌بندی) */
  window.ctAddRows = r => { try{ if(!r || cctAddV(r)) return []; const k = cctNoK(r); if(!k) return [];
    return cctGrp(r).filter(x => cctAddV(x)).sort((a, b) => cctAddV(b) - cctAddV(a)); }catch(e){ return []; } };
  window.ctAddNo = r => { try{ return cctAddV(r); }catch(e){ return 0; } };
  /* ۸۸۳: وضعیت سرتیتر قرارداد اصلی = وضعیت آخرین الحاقیه (اگر الحاقیه دارد)؛ پیش‌تر فهرست وضعیت خود قرارداد اصل
     (مثلاً «تایید شده») را نشان می‌داد در حالی که الحاقیهٔ تازه هنوز در گردش بود */
  window.ctHeadReview = r => { try{ if(!r || cctAddV(r)) return null; const A = window.ctAddRows(r); if(!A.length) return null;
    const a = A[0]; return {row: a, n: cctAddV(a), st: String((typeof effectiveReview === 'function' ? effectiveReview(a) : pick(a, AD.review)) || '')}; }catch(e){ return null; } };
  window.ctNoKey = r => { try{ return cctNoK(r); }catch(e){ return ''; } };
