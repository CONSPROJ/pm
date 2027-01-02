  /* ====== مدارک و مکاتبات: پنل، فهرست و رفت‌وآمد ======
     یک پنل با پیام‌ها (#cht، js/chat/panel.js): کنار صفحه، صفحهٔ کامل یا گوشی. داده در received.js، کار ثبت و تأیید در composer.js و transmittal.js،
     خواندن یک مورد در view.js، فرم‌های ارسال در new.js، برگه‌های رسمی در sheets.js، بررسی مدرک‌ها در review.js. قاعده‌ها: js/lib/letters.mjs. استایل: css/711-documents.css */
  const MDK = {f: '', w: 0, rv: null, ed: 0, did: '', key: '', lim: 60, memo: ''};
  const MDK_T = {design: ['ترنسمیتال', 'teal', 'blueprint'], letter: ['نامه', 'gold', 'envelope-simple'], statement: ['صورت وضعیت', 'green', 'file-text'], contract: ['قرارداد', 'clay', 'file-contract'], file: ['فایل و مدرک', 'slate', 'paperclip']};
  const mdkBox = document.getElementById('ibArea'), mdkOn = () => CHT.on && CHT.box === 'doc';
  /* فرم یا بررسی باز است: پنل بزرگ می‌شود و با تازه شدن داده دوباره کشیده نمی‌شود */
  const mdkWork = () => ib.tab === 'new' && !!ib.kind || !!MDK.rv || !!MDK.ed;
  const mdkIn = () => ib.tab === 'new' || !!ib.open;
  const mdkCur = () => ib.open ? ib.list.find(o => o.id === ib.open) : null;
  const mdkOne = () => hmbMob() || CHT.m !== 'page';
  const mdkDate = () => todayShamsi() + ' ' + new Date().toTimeString().slice(0, 5);

  /* ---- هر مورد از نگاه همین نفر ---- */
  const ibCc = o => { const me = nameKey(activeUserName() || ''); return (Array.isArray(o.cc) ? o.cc : []).some(n => nameKey(n) === me); };
  const mdkQ = o => ibIn(o) || ibCanR() && !o.to;
  const mdkAct = o => o.st === 'q' && mdkQ(o);
  const mdkSt = o => ltState(o, {me: mdkQ(o), act: mdkAct(o) && (!ibMine(o) || ib.tab === 'in'), emp: !!(window.dcFinEmp && window.dcFinEmp()), who: o.to ? cmShortName(o.to) : ''});
  const mdkNew = o => (mdkAct(o) || ibCc(o)) && !ibMine(o) && !ibReadSet().has(o.id) || ibMine(o) && o.st !== 'q' && !ibSeen().has(o.id + ':' + o.st);
  const mdkDue = o => { if(o.st !== 'q' || !o.due) return ['', false]; const n = daysSince(o.due); return n == null ? ['', false] : ltDue(-n); };
  const mdkTi = o => o.ti || (o.t === 'design' && o.docs ? o.docs.length + ' مدرک فنی' : '') || (MDK_T[o.t] || [''])[0];
  const mdkNo = o => noFa(String(o.no || ''));
  const mdkTabOf = o => ibIn(o) || ibCc(o) && !ibMine(o) || !ibMine(o) && ibCanR() && !o.to ? 'in' : ibMine(o) ? 'mine' : ibCanR() ? 'arc' : 'in';
  function mdkBase(tab){ const R = ibCanR();
    return tab === 'mine' ? ib.list.filter(ibMine) : tab === 'arc' ? ib.list.filter(o => !o.to || ibIn(o) || ibMine(o) || o.st !== 'q') : ib.list.filter(o => ibIn(o) || ibCc(o) || R && !o.to); }
  const mdkWait = () => ib.list.filter(o => mdkAct(o) && (o.t === 'design' || ibCanR() || !ibReadSet().has(o.id))).length;
  const mdkTile = (t, by, cls) => { const x = MDK_T[t] || MDK_T.file, h = '<span class="mdk-tl" style="--h:var(--hs-' + x[1] + ');--c:var(--hm-' + x[1] + ')">' + icon(x[2]) + '</span>'; return by ? '<span class="mdk-av ' + (cls || '') + '">' + h + chtAva(by, 'xs') + '</span>' : h; };
  const mdkPill = s => '<i class="mdk-pl" style="--h:var(--hs-' + s[1] + ');--c:var(--hm-' + s[1] + ')">' + esc(s[0]) + '</i>';

  /* ---- پیش‌نویس‌ها: روی همین دستگاه ---- */
  const mdkDrKey = () => pjLs('siteLogM.mdkDr') + '@' + nameKey(activeUserName() || '');
  const mdkDrafts = () => { try{ return JSON.parse(localStorage.getItem(mdkDrKey()) || '[]') || []; }catch(e){ return []; } };
  function mdkDrPut(id, o){ const L = mdkDrafts().filter(x => x.id !== id); if(o) L.unshift(Object.assign({id, at: mdkDate()}, o)); try{ localStorage.setItem(mdkDrKey(), JSON.stringify(L.slice(0, 20))); }catch(e){} }

  /* ---- باز شدن از هر جای سامانه: umOpenIb(زبانه، شناسه، {dock: کنار صفحه}) ---- */
  function umOpenIb(tab, id, o){
    const it = id ? ib.list.find(x => x.id === id) : null, R = ibCanR();
    if(ib.tab === 'new') mdkKeep();
    ib.tab = it ? (tab === 'mine' && ibMine(it) ? 'mine' : mdkTabOf(it)) : tab === 'q' || tab === 'arc' && !R ? 'in' : tab || 'in'; if(tab === 'new' && !id) ib.tab = 'new';
    ib.open = it ? id : ''; MDK.rv = null; MDK.ed = 0; MDK.key = ''; MDK.did = ''; if(!it && ib.tab !== 'new'){ MDK.f = ''; ib.q = ''; }
    window.mdkShow(o && o.dock && !mdkWork() ? 'dock' : 'page'); window.ibFresh();
    if(!(adminAll || []).length && !MDK.pr){ MDK.pr = 1; Promise.resolve(deckPrime()).catch(() => {}).then(() => { MDK.pr = 0; if(mdkOn() && !mdkWork()) ibRender(); }); }
  }
  window.umOpenIb = umOpenIb;
  /* جای کاربر برای نوار کناری و بالا */
  window.mdkAt = () => mdkOn() && CHT.m === 'page' ? {sec: 'tasks', it: ckT(() => wsOk(wsMod('ib')), true) ? 'w:ib' : 'w:trn', g: 'g:' + (WS_GOF.ib || 'etc')} : null;
  /* یک قدم عقب: بررسی، اصلاح، فرم، مورد، فهرست */
  function mdkBack(){
    if(MDK.rv) MDK.rv = null; else if(MDK.ed) MDK.ed = 0; else if(ib.tab === 'new'){ mdkKeep(); const k = ib.kind; ib.kind = ''; ib.trPrefill = null; ib.preRefs = null; MDK.did = ''; if(!k){ ib.tab = 'in'; } } else ib.open = '';
    MDK.key = ''; ibRender(); window.chtDocStep();
  }
  /* فرم و بررسی در ستون کنار صفحه جا نمی‌شوند: نوشته در «پیش‌نویس» می‌ماند (بررسی و اصلاح هم سر خود مورد) و با یک کلیک از همان‌جا ادامه پیدا می‌کند */
  function mdkFold(){ if(!mdkWork()) return; const nw = ib.tab === 'new'; if(nw){ mdkKeep(); ib.tab = MDK.did ? 'dr' : 'in'; if(MDK.did) shrToast('نوشته در «پیش‌نویس» ماند', {kind: 'info'}); ib.kind = ''; ib.trPrefill = null; ib.preRefs = null; MDK.did = ''; } MDK.rv = null; MDK.ed = 0; MDK.key = ''; }
  function ibRender(){ if(mdkOn()) chtPaint(); }
  window.ibRender = ibRender;

  /* ---- سربرگ ---- */
  const mdkTabs = () => { const n = mdkWait(), d = mdkDrafts().length, m = ibNews().length; return [['in', 'وارده', n], ['mine', 'صادره', m]].concat(ibCanR() ? [['arc', 'همه', 0]] : [], [['dr', 'پیش‌نویس', 0, d]]); };
  const mdkSeg = cls => '<div class="' + cls + '" role="tablist">' + mdkTabs().map(([k, t, n]) => '<button type="button" role="tab" class="' + (ib.tab === k ? 'on' : '') + '" aria-selected="' + (ib.tab === k) + '" data-ibtab="' + k + '">' + t + (n ? '<i>' + toFa(n) + '</i>' : '') + '</button>').join('') + '</div>';
  function mdkTopHtml(){
    const n = mdkWait(), ph = hmbMob(), add = phdGo('data-ibtab="new"', 'ارسال تازه', 'plus');
    return pgHead({h: 'gold', ic: icon('envelope-simple'), g: 'ارتباطات', t: 'مدارک و مکاتبات', s: 'ترنسمیتال، نامه، صورت وضعیت و قرارداد', live: {t: n ? toFa(n) + ' مورد منتظر شما' : 'چیزی منتظر شما نیست', c: n ? 'h' : 'ok'},
      back: ['data-mdkx="1"', CHT.dir || ph ? 'بستن' : 'کنار صفحه'], star: ['w', 'ib'], mid: mdkSeg('hub-sg'), acts: (ph ? '' : pgIb('data-chtsize="dock"', 'کوچک کردن، کنار صفحه', 'corners-in')) + add}); }

  /* ---- فهرست ---- */
  function mdkRow(o){
    const s = mdkSt(o), d = mdkDue(o), nf = o.docs ? o.docs.length + ' مدرک' : '', who = ibMine(o) && ib.tab !== 'in' ? 'به ' + (o.to ? cmShortName(o.to) : 'دفتر فنی') : o.party || o.by || '';
    return '<button type="button" class="mdk-r' + (ib.open === o.id ? ' on' : '') + (mdkNew(o) ? ' nw' : '') + '" data-ibopen="' + esc(o.id) + '">' + mdkTile(o.t, o.by) + '<span class="mdk-x1"><span><b title="' + esc(toFa(mdkTi(o))) + '">' + esc(toFa(mdkTi(o))) + '</b><time>' + esc(ibDay(o)) + '</time></span>'
      + '<small title="' + esc(who) + '">' + esc(who) + (mdkNo(o) ? '، <bdi dir="ltr">' + esc(mdkNo(o)) + '</bdi>' : ibMoney(o.amt) ? '، ' + esc(dqlMoney(ibMoney(o.amt))) : '') + '</small><span>' + mdkPill(s) + (nf ? '<em>' + toFa(nf) + '</em>' : '') + (d[0] ? '<em class="' + (d[1] ? 'hot' : '') + '">' + esc(toFa(d[0])) + '</em>' : '') + '</span></span></button>'; }
  const mdkDrRow = d => '<div class="mdk-r dr"><button type="button" class="go1" data-mdkdr="' + esc(d.id) + '">' + mdkTile(d.t) + '<span class="mdk-x1"><span><b>' + esc(toFa(d.o.ti || (d.o.docs && d.o.docs[0] && d.o.docs[0].ti) || 'بی‌عنوان')) + '</b><time>' + esc(ibDay(d)) + '</time></span><small>' + esc((MDK_T[d.t] || [''])[0]) + (d.o.to ? '، به ' + esc(cmShortName(d.o.to)) : '') + '</small></span></button>' + chtIb('data-mdkdrx="' + esc(d.id) + '"', 'حذف پیش‌نویس', 'trash') + '</div>';
  function mdkListHtml(){
    const dr = ib.tab === 'dr', B = dr ? [] : mdkBase(ib.tab), q = normName(ib.q || ''), G = LT_G.filter(g => B.some(o => g[2].includes(o.t))), f = G.some(g => g[0] === MDK.f) ? MDK.f : '';
    const hit = o => (!f || ltGroup(o.t) === f) && (!MDK.w || mdkAct(o)) && (!q || normName([o.ti, o.party, o.by, o.to, o.no, o.desc, o.cn].concat((o.docs || []).flatMap(d => [d.code, d.ti])).join(' ')).includes(q));
    const L = B.filter(hit), W = MDK.w ? [] : L.filter(o => mdkAct(o)), Z = MDK.w ? L : L.filter(o => !mdkAct(o)), all = W.concat(Z), cut = all.slice(0, MDK.lim), nw = B.filter(mdkAct).length, sp = W.length && Z.length;
    const ch = (a, on, t, n) => '<button type="button" class="' + (on ? 'on' : '') + '" ' + a + ' aria-pressed="' + !!on + '">' + t + (n ? '<i>' + toFa(n) + '</i>' : '') + '</button>';
    const rows = dr ? mdkDrafts().map(mdkDrRow).join('') : cut.map((o, i) => (sp && i === 0 ? '<h6>منتظر شما</h6>' : sp && i === W.length ? '<h6>بقیه</h6>' : '') + mdkRow(o)).join('');
    return '<aside class="mdk-l">' + (mdkOne() && !hmbMob() ? mdkSeg('mdk-sg') : '') + (dr ? '<p class="mdk-nt">پیش‌نویس‌ها روی همین دستگاه می‌مانند.</p>' : '<label class="cht-q">' + icon('magnifying-glass') + '<input type="search" data-ibq="1" placeholder="کد، شماره، عنوان یا فرستنده" value="' + esc(ib.q || '') + '" autocomplete="off"></label>'
      + (G.length > 1 || nw ? '<div class="cht-ch">' + ch('data-mdkf=""', !f && !MDK.w, 'همه') + (nw && nw < B.length ? ch('data-mdkw="1"', MDK.w, 'منتظر من', 0) : '') + (G.length > 1 ? G.map(g => ch('data-mdkf="' + g[0] + '"', f === g[0], g[1])).join('') : '') + '</div>' : ''))
      + '<div class="mdk-ls">' + (rows || '<div class="mdk-no">' + icon(dr ? 'file' : 'tray') + '<b>' + (q || f || MDK.w ? 'موردی با این جست‌وجو نیست' : dr ? 'پیش‌نویسی ندارید' : ib.tab === 'mine' ? 'هنوز چیزی نفرستاده‌اید' : 'چیزی نرسیده است') + '</b>' + (q || f || MDK.w ? '' : '<button type="button" class="bt" data-ibtab="new">' + icon('plus') + '<span>ارسال تازه</span></button>') + '</div>') + (all.length > cut.length ? '<button type="button" class="bt mdk-mo" data-mdkmore="1"><span>' + toFa(all.length - cut.length) + ' مورد دیگر</span></button>' : '') + '</div></aside>'; }

  /* ---- کشیدن (از chtPaint) ---- */
  function mdkPaint(){
    const body = document.getElementById('ibBody'), o = mdkCur(); if(ib.open && !o) ib.open = ''; if(ib.tab === 'arc' && !ibCanR()) ib.tab = 'in'; const nw = ib.tab === 'mine' && ibNews().length || o && !ibReadSet().has(o.id);
    const one = mdkOne(), key = [one && !mdkWork() ? 1 : 0, ib.tab === 'new' ? 'n:' + ib.kind : ib.open, MDK.rv ? 'rv' : '', MDK.ed].join('|'), work = mdkWork(), fresh = MDK.key !== key;
    if(work && !fresh) return; const mv = fresh && MDK.key; MDK.key = key;
    if(ib.tab === 'new'){ uiPaint(body, mdkNewHtml()); mdkNewOn(); }
    else if(MDK.rv) { uiPaint(body, mdkRvHtml(o)); mdkRvOn(); }
    else { const h = '<div class="mdk-3' + (one ? ' one' : '') + '">' + (one && o ? '' : mdkListHtml()) + (o ? mdkReadHtml(o) : one ? '' : '<section class="mdk-c"><div class="mdk-no big">' + icon('envelope-simple', '', 'gold') + '<b>یک مورد را انتخاب کنید</b><span>مدرک، نامه و مسیر بررسی‌اش این‌جا باز می‌شود.</span></div></section>') + '</div>'; const ls = body.querySelector('.mdk-ls'), y = ls ? ls.scrollTop : 0;
      if(MDK.h !== h || fresh){ uiPaint(body, h, {own: '.mdk-im'}); MDK.h = h; const l2 = body.querySelector('.mdk-ls'); if(l2 && !(mv && one)) l2.scrollTop = y; } if(o) mdkThumbs(body); }
    if(nw){ if(ib.tab === 'mine') ibMarkSeen(); if(o) ibMarkRead(o.id); ibBadge(1); }
    if(work || ib.tab === 'new') MDK.h = '';
    if(mv){ const t = body.querySelector(one ? '.mdk-3 > *, .mdk-fm, .mdk-rv, .mdk-t0' : '.mdk-c, .mdk-fm, .mdk-rv, .mdk-t0'); chtRun1(t, [{transform: 'translateY(10px)', opacity: .25}, {transform: 'none', opacity: 1}], {duration: 260}); const s = body.querySelector('.mdk-sc0'); if(s && o) s.scrollTop = 0; }
  }

  /* ---- کلیک‌های پنل (تأیید، برگشت و ارسال در composer.js) ---- */
  chtBox.addEventListener('click', async e => {
    const q = s => e.target.closest(s); let b; if(!mdkOn()) return;
    if(q('[data-mdkx]')){ if(hmbMob() || CHT.dir) chtShut(); else chtSize('dock'); return; }
    if((b = q('[data-ibtab]'))){ const t = b.dataset.ibtab; mdkKeep(); ib.tab = t; ib.open = ''; MDK.rv = null; MDK.ed = 0; MDK.f = ''; MDK.w = 0; MDK.did = ''; MDK.lim = 60; ib.trPrefill = null; ib.preRefs = null; MDK.key = ''; if(t === 'new'){ ib.kind = ''; if(CHT.m !== 'page' && !hmbMob()) chtSize('page'); } ibRender(); window.chtDocStep(); return; }
    if(q('[data-ibback]')){ if(hmbMob() && window.navDepth() > 1) history.back(); else mdkBack(); return; }
    if((b = q('[data-ibopen]'))){ mdkKeep(); const o = ib.list.find(x => x.id === b.dataset.ibopen); if(!o) return; ib.open = o.id; MDK.rv = null; MDK.ed = 0; if(ib.tab === 'new' || !mdkBase(ib.tab).includes(o)) ib.tab = mdkTabOf(o); ibRender(); window.chtDocStep(); return; }
    if((b = q('[data-mdkf]'))){ MDK.f = MDK.f === b.dataset.mdkf ? '' : b.dataset.mdkf; MDK.w = 0; ibRender(); return; }
    if(q('[data-mdkw]')){ MDK.w = MDK.w ? 0 : 1; MDK.f = ''; ibRender(); return; }
    if(q('[data-mdkmore]')){ MDK.lim += 100; ibRender(); return; }
    if((b = q('[data-mdkdrx]'))){ const d = mdkDrafts().find(x => x.id === b.dataset.mdkdrx); mdkDrPut(b.dataset.mdkdrx, null); ibRender(); if(d) shrToast('پیش‌نویس حذف شد', {kind: 'info'}); return; }
    if((b = q('[data-mdkdr]'))){ const d = mdkDrafts().find(x => x.id === b.dataset.mdkdr); if(d) mdkOpenNew(d.t, d.o, d.id); return; }
  });
  chtBox.addEventListener('input', e => { if(!e.target.matches('[data-ibq]')) return; ib.q = e.target.value; MDK.lim = 60; clearTimeout(MDK.qt); MDK.qt = setTimeout(ibRender, 160); });
