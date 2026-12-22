  /* ====== پیمانکار و طرف قرارداد ======
     چهار بخش: «صف بررسی» (هر چه تصمیم می‌خواهد، یک‌جا)، «پیمانکاران»
     (فهرست کامل با وضعیت تطبیق هر نام)، «تصمیم‌ها» (تطبیق‌های ثبت‌شده،
     قابل برگشت) و «ابزار» (تغییر نام و تطبیق دستی). */
  const MX_KEY = 'siteLogM.mx.v1';
  const mxState = (() => { let o = {}; try{ o = JSON.parse(localStorage.getItem(MX_KEY) || '{}') || {}; }catch(e){} return Object.assign({sub:'queue', q:'', f:'all', open:'', dq:''}, {sub: o.sub || 'queue', f: o.f || 'all'}); })();
  const mxPersist = () => { try{ localStorage.setItem(MX_KEY, JSON.stringify({sub: mxState.sub, f: mxState.f})); }catch(e){} };
  function mxContractors(){
    const {parties} = namePools();
    const cnt = new Map(), m = mtNameSkills();
    const bump = n => { n = String(n || '').trim(); if(n) cnt.set(n, (cnt.get(n) || 0) + 1); };
    (mtAllRows && mtAllRows.length ? mtAllRows : []).forEach(r => bump(r.contractor));
    if(!(mtAllRows && mtAllRows.length)) (allRows || []).forEach(r => bump(pick(r,F.contractor)));
    const names = Array.from(new Set(Array.from(cnt.keys()).concat(Array.from(m.keys()))))
      .filter(n => n && isContractorName(n));
    return names.map(n => {
      const k = normName(n);
      const party = parties.find(pp => normName(pp) === k) || parties.find(pp => linkState(n, pp) === true) || '';
      const skills = Array.from(m.get(n) || []);
      return {name: n, n: cnt.get(n) || 0, skills, party, split: skills.some(sk => isSplit(n, sk))};
    }).sort((x, y) => y.n - x.n || String(x.name).localeCompare(String(y.name), 'fa'));
  }
  function mxRowCount(name){
    const k = normName(name); let n = 0;
    const src = (mtAllRows && mtAllRows.length) ? mtAllRows.map(r => r.contractor) : (allRows || []).map(r => pick(r,F.contractor));
    src.forEach(c => { if(normName(c || '') === k) n++; });
    return n;
  }
  function mxPendHtml(x){
    return '<div class="mx-card">'
      + '<div class="mx-ch"><span class="mx-kind lk">بدون طرف قرارداد</span><b>' + esc(x.from) + '</b>'
      +   '<span class="mx-cnt">' + toFa(mxRowCount(x.from)) + ' ردیف</span></div>'
      + ((x.skills && x.skills.length) ? '<div class="mx-tags">' + x.skills.map(sk => '<span>' + esc(sk) + '</span>').join('') + '</div>' : '')
      + factsHtml(x.from)
      + '<div class="mx-sub">کدام طرف قرارداد (در اسناد اداری) همین پیمانکار است؟</div>'
      + '<div class="mx-cands">'
      +   x.cands.map(c => {
            const ck = skillsOfName(c.name);
            const shared = ck.filter(z => (x.skills || []).indexOf(z) !== -1);
            const pc = Math.round(c.sim * 100);
            return '<div class="mx-cand' + (shared.length ? ' good' : '') + '">'
              + '<span class="mx-cn"><b>' + esc(c.name) + '</b>'
              +   '<small>' + (shared.length ? 'تخصص مشترک: ' + esc(shared.join('، '))
                              : ck.length ? 'تخصص دیگر: ' + esc(ck.join('، ')) : (partyDocCount(c.name) ? toFa(partyDocCount(c.name)) + ' سند اداری' : 'طرف قرارداد در اسناد')) + '</small></span>'
              + '<span class="mx-meter" title="شباهت نام"><i style="width:' + pc + '%"></i><em>' + toFa(pc) + '٪</em></span>'
              + '<span class="mx-yn">'
              +   '<button type="button" class="mx-btn pri sm" data-mt-yes="1" data-a="' + esc(x.from) + '" data-b="' + esc(c.name) + '">همان است</button>'
              +   '<button type="button" class="mx-btn sm" data-mt-no="1" data-a="' + esc(x.from) + '" data-b="' + esc(c.name) + '">نیست</button>'
              + '</span></div>';
          }).join('')
      + '</div>'
      + '<details class="mx-more"><summary>طرف قرارداد دیگری است…</summary>'
      +   mtPicker('mtRow_' + encodeURIComponent(x.from), 'طرف قرارداد متناظر', '')
      +   '<div class="mx-foot">'
      +     '<button type="button" class="mx-btn pri sm" data-mt-rowyes="' + esc(x.from) + '">یکی هستند</button>'
      +     '<button type="button" class="mx-btn sm" data-mt-rowno="' + esc(x.from) + '">جدا هستند</button>'
      +   '</div></details>'
      + '</div>';
  }
  function mxDirHtml(){
    const all = mxContractors();
    const q = String(mxState.q || '').trim();
    const n0 = all.filter(x => !x.party).length, nS = all.filter(x => x.skills.length > 1).length;
    const shown = all.filter(x => {
      if(mxState.f === 'none' && x.party) return false;
      if(mxState.f === 'multi' && x.skills.length < 2) return false;
      if(q && String(x.name).indexOf(q) === -1 && String(x.party).indexOf(q) === -1) return false;
      return true;
    });
    const chip = (k, t, n) => '<button type="button" class="dc-f' + (mxState.f === k ? ' on' : '') + '" data-mxf="' + k + '">' + t + '<u>' + toFa(n) + '</u></button>';
    const ed = can('db.edit');
    return '<label class="mx-q">' + DC_I.search + '<input type="search" id="mxQ" placeholder="جست‌وجوی پیمانکار یا طرف قرارداد…" value="' + esc(String(mxState.q || '')) + '" autocomplete="off"></label>'
      + '<div class="dc-fs">' + chip('all', 'همه', all.length) + chip('none', 'بدون طرف قرارداد', n0) + chip('multi', 'چند تخصص', nS) + '</div>'
      + '<div class="mx-dir">' + (shown.length ? shown.slice(0, 250).map(x => {
          const op = mxState.open === x.name;
          return '<div class="mx-row' + (op ? ' open' : '') + '">'
            + '<button type="button" class="mx-rh" data-mxrow="' + esc(x.name) + '">'
            +   '<span class="mx-av">' + esc(initialsOf(x.name)) + '</span>'
            +   '<span class="mx-rn"><b>' + esc(x.name) + '</b><small>' + (x.skills.length ? esc(x.skills.slice(0, 3).join('، ')) + (x.skills.length > 3 ? '…' : '') : 'بدون تخصص ثبت‌شده') + '</small></span>'
            +   '<span class="mx-lk' + (x.party ? ' ok' : '') + '">' + (x.party ? '<u>طرف قرارداد</u>' + esc(x.party) : 'بدون تطبیق') + '</span>'
            +   '<span class="mx-n">' + toFa(x.n) + '<u>ردیف</u></span>'
            + '</button>'
            + (op ? '<div class="mx-ra2">'
                + factsHtml(x.name)
                + (ed ? '<div class="mx-blk"><u>تطبیق با طرف قرارداد</u>'
                    + mtPicker('mtRow_' + encodeURIComponent(x.name), x.party ? 'تطبیق فعلی: ' + x.party : 'طرف قرارداد', '')
                    + '<div class="mx-foot"><button type="button" class="mx-btn pri sm" data-mt-rowyes="' + esc(x.name) + '">یکی هستند</button>'
                    + '<button type="button" class="mx-btn sm" data-mt-rowno="' + esc(x.name) + '">جدا هستند</button></div></div>' : '')
                + (ed && x.skills.length > 1 ? '<div class="mx-blk"><u>شمارش تخصص‌ها</u><div class="mx-spl">'
                    + x.skills.map(sk => { const on = isSplit(x.name, sk);
                        return '<button type="button" class="mx-tg' + (on ? ' on' : '') + '" data-sp-set="' + (on ? '0' : '1') + '" data-n="' + esc(x.name) + '" data-s="' + esc(sk) + '">'
                          + '<b>' + esc(sk) + '</b><small>' + (on ? 'جدا شمرده می‌شود' : 'با بقیه یکی') + '</small></button>'; }).join('')
                    + '</div></div>' : '')
                + (ed && isAdminUser() ? '<div class="mx-blk"><u>تغییر نام در کل پایگاه‌داده</u><div class="mx-inl">'
                    + '<input type="text" class="mx-in" data-mxren-in="1" list="dcAllNames" placeholder="نام درست…" autocomplete="off">'
                    + '<button type="button" class="mx-btn sm" data-dcrep="' + esc(x.name) + '">' + DC_I.swap + 'جایگزینی</button></div></div>' : '')
                + '</div>' : '')
            + '</div>';
        }).join('') : '<div class="mx-empty">پیمانکاری پیدا نشد.</div>') + '</div>';
  }
  function matchPanelHtml(){
    const {contractors, parties} = namePools();
    const pend = (contractors.length && parties.length) ? pendingMatches(contractors, parties) : [];
    const ed = can('db.edit');
    const au = ed ? mxAuditParts() : {clusters:'', multi:'', nc:0, nm:0};
    const nQ = pend.length + au.nc + au.nm;
    const nD = Object.keys(loadLinks()).length;
    let sub = mxState.sub;
    if(!ed && sub !== 'queue') sub = 'queue';
    const seg = (k, t, n, bad) => '<button type="button" class="mx-tab' + (sub === k ? ' on' : '') + '" data-mxsub="' + k + '">' + t
      + (n ? '<i' + (bad ? ' class="bad"' : '') + '>' + toFa(n) + '</i>' : '') + '</button>';
    const sec = (t, n, body) => body ? '<div class="mx-sec"><div class="mx-sh"><b>' + t + '</b><span>' + toFa(n) + '</span></div>' + body + '</div>' : '';
    let body = '';
    if(sub === 'queue'){
      body = nQ
        ? sec('تطبیق پیمانکار با طرف قرارداد', pend.length, pend.map(mxPendHtml).join(''))
          + sec('املای تکراری یک نام', au.nc, au.clusters)
          + sec('یک نام با چند تخصص', au.nm, au.multi)
        : '<div class="mx-done"><span>✓</span><b>صف بررسی خالی است</b><small>همهٔ نام‌های پیمانکاران با طرف قرارداد تطبیق دارند و نام تکراری مشکوکی نیست.</small></div>';
    }else if(sub === 'dir') body = mxDirHtml();
    else if(sub === 'dec') body = decidedListHtml();
    else body = manualMatchHtml();
    return '<div class="mx" id="mxPanel">'
      + saveBarHtml()
      + '<div class="mx-kpis">'
      +   '<div><b>' + toFa(contractors.length) + '</b><u>پیمانکار</u></div>'
      +   '<div><b>' + toFa(parties.length) + '</b><u>طرف قرارداد</u></div>'
      +   '<div class="' + (pend.length ? 'warn' : 'ok') + '"><b>' + toFa(pend.length) + '</b><u>بدون تطبیق</u></div>'
      +   '<div class="' + (au.nc + au.nm ? 'warn' : 'ok') + '"><b>' + toFa(au.nc + au.nm) + '</b><u>نام مشکوک</u></div>'
      + '</div>'
      + '<div class="mx-tabs">' + seg('queue', 'صف بررسی', nQ, true)
      +   (ed ? seg('dir', 'پیمانکاران', 0) + seg('dec', 'تصمیم‌ها', nD) + seg('tools', 'ابزار', 0) : '') + '</div>'
      + '<div class="mx-body">' + body + '</div>'
      + '</div>';
  }
  function mxRepaint(focusId){
    const el = document.getElementById('mxPanel');
    if(!el) return;
    el.outerHTML = matchPanelHtml();
    try{ ensureMatchList(); }catch(e){}
    if(focusId) window.refocusQ(focusId);
  }
  document.addEventListener('click', e => {
    const t = e.target;
    if(!t.closest || !t.closest('#mxPanel')) return;
    const sb = t.closest('[data-mxsub]');
    if(sb){ e.stopPropagation(); mxState.sub = sb.dataset.mxsub; mxState.open = ''; mxPersist(); mxRepaint(); return; }
    const fb = t.closest('[data-mxf]');
    if(fb){ e.stopPropagation(); mxState.f = fb.dataset.mxf; mxPersist(); mxRepaint(); return; }
    const rw = t.closest('[data-mxrow]');
    if(rw){ e.stopPropagation(); mxState.open = mxState.open === rw.dataset.mxrow ? '' : rw.dataset.mxrow; mxRepaint(); return; }
  }, true);
  document.addEventListener('input', e => {
    const t = e.target;
    if(!t || (t.id !== 'mxQ' && t.id !== 'mxDQ')) return;
    if(t.id === 'mxQ') mxState.q = t.value; else mxState.dq = t.value;
    clearTimeout(mxRepaint.__t);
    const id = t.id;
    mxRepaint.__t = setTimeout(() => mxRepaint(id), 220);
  });

  /* ====================================================================
     پرونده‌های پیمانکار (پیمانکار و طرف قرارداد)
     چهار تصمیم ساده، هرکدام برای یک موقعیت واقعی:
       • یکسان‌سازی — املای اشتباه در همهٔ رکوردها با نام درست عوض می‌شود.
       • پیوند — دو املا (مثلاً نام گزارش و نام قرارداد) یک پیمانکار
         شمرده می‌شوند ولی رکوردها همان‌طور که نوشته شده‌اند می‌مانند.
       • جدا هستند — شبیه‌اند ولی دو پیمانکارند؛ دیگر پیشنهاد نمی‌شوند.
       • تفکیک با تخصص — یک املا ولی چند پیمانکار با کار متفاوت؛ هر
         تخصص پروندهٔ جدا («نام — تخصص») می‌شود. برعکسش «یک پیمانکار با
         چند تخصص» است که فقط تأیید می‌شود تا دیگر پرسیده نشود.
     ==================================================================== */
  const KX_KEY = 'siteLogM.kx.v1';
  const kxState = (() => { let t = 'sug'; try{ t = localStorage.getItem(KX_KEY) || 'sug'; }catch(e){} return {tab: t, q:'', f:'all', open:''}; })();
  async function kxListAdd(kind, value){
    if(BACKEND !== 'supabase') return;
    await listsPut([{kind, value}], 'ignore');
  }
  async function kxListDel(kind, value){
    if(BACKEND !== 'supabase') return;
    await listsDel(kind, {eq: value});
  }
  /* آمار هر املا: ردیف‌های گزارش (به تفکیک تخصص) و اسناد اداری */
  function kxStats(){
    const m = new Map();
    /* چند املا ممکن است یک کلید داشته باشند («شرکت ابریشمی» و «ابریشمی»)؛ پرکاربردترینشان نام نمایشی است */
    const get = (n) => { const k = normName(n); if(!k) return null; if(!m.has(k)) m.set(k, {name: String(n).trim(), k, n:0, docs:0, skills:new Map(), sp:new Map()});
      const x = m.get(k), t = String(n).trim(); x.sp.set(t, (x.sp.get(t) || 0) + 1);
      if((x.sp.get(t) || 0) > (x.sp.get(x.name) || 0)) x.name = t; return x; };
    const rows = (typeof mtAllRows !== 'undefined' && mtAllRows && mtAllRows.length) ? mtAllRows.map(r => [r.contractor, r.skill])
      : (allRows || []).map(r => [pick(r,F.contractor), pick(r,F.skill)]);
    rows.forEach(([c, sk]) => {
      c = String(c || '').trim(); sk = String(sk || '').trim();
      if(!c) return;
      const id = (sk && isSplit(c, sk)) ? (c + ' — ' + sk) : c;
      const x = get(id); if(!x) return;
      x.n++;
      if(sk) x.skills.set(sk, (x.skills.get(sk) || 0) + 1);
    });
    (adminAll || []).forEach(x0 => {
      const pn = String(admParty(x0.kind, x0.row) || '').trim();
      if(!pn) return;
      const x = get(pn); if(x) x.docs++;
    });
    Array.from(m.keys()).forEach(k => { const x = m.get(k); const nm = splitParts(x.name) ? splitParts(x.name).n : x.name; if(!isContractorName(nm)) m.delete(k); });
    return m;
  }
  function kxEntities(st){
    const C = ctrBuild();
    const ents = new Map();
    st.forEach(x => {
      const canon = C.canon.get(x.k) || x.name;
      const ck = normName(canon);
      if(!ents.has(ck)) ents.set(ck, {canon, k: ck, members: [], n:0, docs:0, skills:new Map()});
      const e = ents.get(ck);
      e.members.push(x); e.n += x.n; e.docs += x.docs;
      x.skills.forEach((v, sk) => e.skills.set(sk, (e.skills.get(sk) || 0) + v));
    });
    /* املاهای پیوندخورده‌ای که در این داده نیستند هم دیده شوند */
    ents.forEach(e => (C.members.get(e.k) || []).forEach(nm => {
      if(!e.members.some(x => x.k === normName(nm))) e.members.push({name: nm, k: normName(nm), n:0, docs:0, skills:new Map()});
    }));
    ents.forEach(e => e.members.sort((a, b) => (normName(b.name) === e.k) - (normName(a.name) === e.k) || (b.n + b.docs) - (a.n + a.docs)));
    return Array.from(ents.values()).sort((a, b) => (b.n + b.docs) - (a.n + a.docs));
  }
  /* پیشنهادها: جفت‌های شبیه (هنوز تصمیم‌نگرفته) و نام‌های چندتخصصی */
  function kxSuggest(st){
    st = st || kxStats();
    const C = ctrBuild();
    const list = Array.from(st.values()).sort((a, b) => (b.n + b.docs) - (a.n + a.docs)).slice(0, 400);
    const pairs = [];
    for(let i = 0; i < list.length; i++){
      for(let j = i + 1; j < list.length; j++){
        const a = list[i], b = list[j];
        if(!a.n && !b.n) continue;                         // دو نام فقط از اسناد: لازم نیست
        const ca = normName(C.canon.get(a.k) || a.name), cb = normName(C.canon.get(b.k) || b.name);
        if(ca === cb) continue;
        const pa = splitParts(a.name), pb = splitParts(b.name);
        if((pa && normName(pa.n) === b.k) || (pb && normName(pb.n) === a.k)) continue;
        if(pa && pb && normName(pa.n) === normName(pb.n)) continue;
        if(linkState(a.name, b.name) === false) continue;
        let sim = 0; try{ sim = nameSim(a.name, b.name); }catch(e){}
        if(sim < 0.72) continue;
        const shared = Array.from(a.skills.keys()).filter(sk => b.skills.has(sk));
        pairs.push({a, b, sim, shared});
      }
    }
    pairs.sort((x, y) => (y.sim + (y.shared.length ? .05 : 0)) - (x.sim + (x.shared.length ? .05 : 0)));
    const multi = list.filter(x => !splitParts(x.name) && x.skills.size > 1 && !ctrMulti.has(x.k)
      && !Array.from(x.skills.keys()).some(sk => isSplit(x.name, sk)));
    return {pairs: pairs.slice(0, 40), multi};
  }
  const kxMeta = x => [x.n ? toFa(x.n) + ' ردیف گزارش' : '', x.docs ? toFa(x.docs) + ' سند اداری' : '',
      x.skills && x.skills.size ? Array.from(x.skills.keys()).slice(0, 3).join('، ') : ''].filter(Boolean).join(' · ') || 'بدون رکورد';
  const kxSrc = x => (x.n ? '<i class="kx-src r">گزارش</i>' : '') + (x.docs ? '<i class="kx-src d">قرارداد/اسناد</i>' : '');
  function kxPairHtml(p, i){
    const first = (p.a.n + p.a.docs) >= (p.b.n + p.b.docs) ? p.a : p.b;
    const tile = x => '<label class="kx-nm"><input type="radio" name="kxp' + i + '" value="' + esc(x.name) + '"' + (x === first ? ' checked' : '') + '>'
      + '<span class="kx-rd"></span><span class="kx-nt"><b>' + esc(x.name) + '</b><small>' + kxSrc(x) + esc(kxMeta(x)) + '</small></span><em>نام اصلی</em></label>';
    const pc = Math.round(p.sim * 100);
    return '<div class="kx-card kx-pair" data-a="' + esc(p.a.name) + '" data-b="' + esc(p.b.name) + '">'
      + '<div class="kx-ph"><span class="kx-sim"><i style="width:' + pc + '%"></i></span><b>' + toFa(pc) + '٪ شباهت</b>'
      +   (p.shared.length ? '<span class="kx-hint ok">تخصص مشترک: ' + esc(p.shared.join('، ')) + '</span>'
          : (p.a.skills.size && p.b.skills.size ? '<span class="kx-hint warn">تخصص‌ها متفاوت است</span>' : '')) + '</div>'
      + '<div class="kx-two">' + tile(p.a) + tile(p.b) + '</div>'
      + '<div class="kx-acts">'
      +   '<button type="button" class="kx-act link" data-kx="link"><b>پیوند</b><small>هر دو املا بمانند، یک پیمانکار شمرده شوند</small></button>'
      +   '<button type="button" class="kx-act merge" data-kx="merge"><b>یکسان‌سازی</b><small>همهٔ رکوردها به «نام اصلی» تغییر کند</small></button>'
      +   '<button type="button" class="kx-act no" data-kx="no"><b>جدا هستند</b><small>دو پیمانکارند؛ دیگر پیشنهاد نشود</small></button>'
      + '</div></div>';
  }
  function kxMultiHtml(x){
    return '<div class="kx-card kx-multi" data-name="' + esc(x.name) + '">'
      + '<div class="kx-mh"><b>' + esc(x.name) + '</b><span>' + toFa(x.n) + ' ردیف · ' + toFa(x.skills.size) + ' تخصص</span></div>'
      + '<div class="kx-skc">' + Array.from(x.skills.entries()).sort((a, b) => b[1] - a[1]).map(([sk, v]) => '<span>' + esc(sk) + '<u>' + toFa(v) + '</u></span>').join('') + '</div>'
      + '<div class="kx-q2">این تخصص‌ها مال یک پیمانکارند یا چند پیمانکارِ هم‌نام؟</div>'
      + '<div class="kx-acts two">'
      +   '<button type="button" class="kx-act link" data-kx="multi"><b>یک پیمانکار است</b><small>همهٔ تخصص‌ها درست است و زیر همین نام شمرده می‌شود</small></button>'
      +   '<button type="button" class="kx-act merge" data-kx="splitall"><b>چند پیمانکار هم‌نام</b><small>هر تخصص پروندهٔ جدا شود: «' + esc(x.name) + ' — تخصص»</small></button>'
      + '</div></div>';
  }
  function kxEntityHtml(e, st){
    const op = kxState.open === e.k;
    const isSp = !!splitParts(e.canon);
    const multiSk = e.skills.size > 1;
    const badges = (e.members.length > 1 ? '<i class="b-al">' + toFa(e.members.length) + ' املا</i>' : '')
      + (e.docs ? '<i class="b-ok">طرف قرارداد</i>' : '<i class="b-no">بدون سند اداری</i>')
      + (isSp ? '<i class="b-sp">تفکیک‌شده</i>' : '') + (multiSk ? '<i class="b-mu">' + toFa(e.skills.size) + ' تخصص</i>' : '');
    let h = '<div class="kx-ent' + (op ? ' open' : '') + '" data-kxe="' + esc(e.k) + '">'
      + '<button type="button" class="kx-eh" data-kxopen="' + esc(e.k) + '"><span class="kx-av">' + esc(initialsOf(splitParts(e.canon) ? splitParts(e.canon).n : e.canon)) + '</span>'
      + '<span class="kx-en"><b>' + esc(e.canon) + '</b><small>' + badges + '</small></span>'
      + '<span class="kx-ec">' + toFa(e.n) + '<u>ردیف</u></span></button>';
    if(!op) return h + '</div>';
    const ed = can('db.edit');
    h += '<div class="kx-eb">';
    h += '<div class="kx-sec"><div class="kx-st">املاها و نام‌های این پرونده</div>' + e.members.map(x => {
        const isC = normName(x.name) === e.k;
        return '<div class="kx-mr' + (isC ? ' c' : '') + '"><span class="kx-mn"><b>' + esc(x.name) + (isC ? '<em>نام اصلی</em>' : '') + '</b><small>' + kxSrc(x) + esc(kxMeta(x)) + '</small></span>'
          + (ed ? '<span class="kx-mb">' + (!isC ? ''
              + '<button type="button" class="kx-sm" data-kx="primary" data-name="' + esc(x.name) + '" title="این نام، نام اصلی پرونده شود">نام اصلی</button>'
              + '<button type="button" class="kx-sm" data-kx="mergeTo" data-from="' + esc(x.name) + '" data-to="' + esc(e.canon) + '" title="همهٔ رکوردهای این املا به نام اصلی تغییر کند">یکسان‌سازی</button>'
              + '<button type="button" class="kx-sm dng" data-kx="unlink" data-name="' + esc(x.name) + '" title="پیوند این املا برداشته شود">جدا کن</button>' : '')
              + '<button type="button" class="kx-sm dng kx-del' + (kxState.del === normName(x.name) ? ' on' : '') + '" data-kx="delAsk" data-name="' + esc(x.name) + '" title="این نام اشتباه است؛ حذف یا تبدیل به نام درست">حذف نام اشتباه</button></span>' : '')
          + '</div>'
          /* حذف نام اشتباه — اگر در رکوردی آمده، اول به نام درست تبدیل می‌شود؛ وگرنه فقط از پرونده‌ها و فهرست‌ها برداشته می‌شود */
          + (ed && kxState.del === normName(x.name) ? (function(){ const used = (+x.n || 0) + (+x.docs || 0);
              const sugTo = !isC ? e.canon : ((e.members.find(m => normName(m.name) !== normName(x.name)) || {}).name || '');
              return '<div class="kx-delb"><b>«' + esc(x.name) + '» حذف شود</b>'
                + (used ? '<small>این نام در ' + toFa(+x.n || 0) + ' ردیف گزارش' + (x.docs ? ' و ' + toFa(x.docs) + ' سند' : '') + ' آمده؛ برای این‌که سابقه گم نشود، آن رکوردها به نام درست تبدیل می‌شوند.</small>'
                       : '<small>در هیچ گزارش یا سندی نیامده؛ فقط از پرونده‌ها و فهرست‌های کشویی برداشته می‌شود.</small>')
                + '<div class="kx-delr"><label>نام درست<input type="text" class="kx-in kx-delin" list="kxAllNames" value="' + esc(sugTo) + '" placeholder="نام درست را بنویسید یا انتخاب کنید…" autocomplete="off"></label>'
                + '<button type="button" class="kx-sm go" data-kx="delTo" data-name="' + esc(x.name) + '">تبدیل به نام درست و حذف</button>'
                + (used ? '' : '<button type="button" class="kx-sm dng" data-kx="delOnly" data-name="' + esc(x.name) + '">فقط حذف</button>')
                + '<button type="button" class="kx-sm" data-kx="delAsk" data-name="' + esc(x.name) + '">انصراف</button></div></div>'; })() : '');
      }).join('') + '</div>';
    if(ed){
      const C = ctrBuild();
      const cands = Array.from(st.values()).filter(x => normName(C.canon.get(x.k) || x.name) !== e.k && linkState(e.canon, x.name) !== false)
        .map(x => ({x, sim: (() => { let m = 0; e.members.forEach(mm => { try{ m = Math.max(m, nameSim(mm.name, x.name)); }catch(er){} }); return m; })()}))
        .filter(o => o.sim >= 0.5).sort((a, b) => b.sim - a.sim).slice(0, 5);
      h += '<div class="kx-sec"><div class="kx-st">افزودن املا یا طرف قرارداد به این پرونده</div>'
        + (cands.length ? '<div class="kx-cands">' + cands.map(o => '<div class="kx-cr"><span class="kx-mn"><b>' + esc(o.x.name) + '</b><small>' + kxSrc(o.x) + esc(kxMeta(o.x)) + ' · ' + toFa(Math.round(o.sim * 100)) + '٪</small></span>'
            + '<span class="kx-mb"><button type="button" class="kx-sm go" data-kx="linkTo" data-name="' + esc(o.x.name) + '" data-to="' + esc(e.canon) + '">پیوند</button>'
            + '<button type="button" class="kx-sm" data-kx="mergeTo" data-from="' + esc(o.x.name) + '" data-to="' + esc(e.canon) + '">یکسان‌سازی</button>'
            + '<button type="button" class="kx-sm dng" data-kx="noTo" data-name="' + esc(o.x.name) + '" data-to="' + esc(e.canon) + '">جدا</button></span></div>').join('') + '</div>' : '')
        + '<div class="kx-add"><input type="text" class="kx-in" list="kxAllNames" placeholder="نام دیگری را بنویسید یا انتخاب کنید…" autocomplete="off">'
        + '<button type="button" class="kx-sm go" data-kx="linkIn" data-to="' + esc(e.canon) + '">پیوند</button></div></div>';
      const base = e.members.filter(x => !splitParts(x.name) && x.skills.size);
      if(base.length){
        h += '<div class="kx-sec"><div class="kx-st">تخصص‌ها</div><div class="kx-note">اگر یکی از تخصص‌ها کار پیمانکار دیگری با همین نام است، آن را «جدا» کنید تا پروندهٔ خودش را بگیرد.</div>'
          + base.map(x => '<div class="kx-sks">' + Array.from(x.skills.entries()).sort((a, b) => b[1] - a[1]).map(([sk, v]) => {
              const on = isSplit(x.name, sk);
              return '<button type="button" class="kx-tg' + (on ? ' on' : '') + '" data-kx="split" data-name="' + esc(x.name) + '" data-skill="' + esc(sk) + '" data-on="' + (on ? '0' : '1') + '"><b>' + esc(sk) + ' <u>' + toFa(v) + '</u></b><small>' + (on ? 'جدا (پیمانکار دیگر)' : 'همین پیمانکار') + '</small></button>';
            }).join('') + '</div>').join('')
          + (multiSk && !base.some(x => ctrMulti.has(x.k)) ? '<button type="button" class="kx-sm go wide" data-kx="multi" data-name="' + esc(base[0].name) + '">همهٔ تخصص‌ها مال همین پیمانکار است</button>' : '')
          + '</div>';
      }
      const spl = Array.from(st.values()).filter(x => { const sp = splitParts(x.name); return sp && e.members.some(mm => normName(mm.name) === normName(sp.n)); });
      if(spl.length) h += '<div class="kx-sec"><div class="kx-st">پرونده‌های جداشده از همین نام</div>' + spl.map(x => '<button type="button" class="kx-link" data-kxopen="' + esc(normName(ctrCanon(x.name))) + '">' + esc(x.name) + ' <u>' + toFa(x.n) + ' ردیف</u></button>').join('') + '</div>';
    }
    return h + '</div></div>';
  }
  const kxGuideOpen = () => { try{ return localStorage.getItem('siteLogM.kxGuide.v1') !== '0'; }catch(e){ return true; } };
  document.addEventListener('toggle', e => { if(e.target && e.target.classList && e.target.classList.contains('kx-gd')) try{ localStorage.setItem('siteLogM.kxGuide.v1', e.target.open ? '1' : '0'); }catch(e2){} }, true);
  function ctrPanelHtml(){
    try{ if(typeof mtAllRows !== 'undefined' && !mtAllRows && !mtAllBusy) mtLoadAllNames().then(() => kxRepaint()); }catch(e){}
    const st = kxStats();
    const sug = kxSuggest(st);
    const ents = kxEntities(st);
    const nSug = sug.pairs.length + sug.multi.length;
    const ed = can('db.edit');
    let tab = kxState.tab; if(!ed) tab = 'all';
    const T = (k, t, n, bad) => '<button type="button" class="kx-tab' + (tab === k ? ' on' : '') + '" data-kxtab="' + k + '">' + t + (n ? '<i' + (bad ? ' class="bad"' : '') + '>' + toFa(n) + '</i>' : '') + '</button>';
    let body = '';
    if(tab === 'sug'){
      body = nSug
        ? (sug.pairs.length ? '<div class="kx-sh"><b>نام‌های شبیه</b><span>' + toFa(sug.pairs.length) + '</span></div>' + sug.pairs.map(kxPairHtml).join('') : '')
          + (sug.multi.length ? '<div class="kx-sh"><b>یک نام، چند تخصص</b><span>' + toFa(sug.multi.length) + '</span></div>' + sug.multi.map(kxMultiHtml).join('') : '')
        : '<div class="kx-done"><span>✓</span><b>پیشنهادی نمانده است</b><small>همهٔ نام‌های شبیه بررسی شده‌اند. برای ویرایش هر پیمانکار به زبانهٔ «پرونده‌ها» بروید.</small></div>';
    }else{
      const q = String(kxState.q || '').trim();
      const f = kxState.f;
      const shown = ents.filter(e => {
        if(f === 'al' && e.members.length < 2) return false;
        if(f === 'nodoc' && e.docs) return false;
        if(f === 'sp' && !splitParts(e.canon)) return false;
        if(q && !e.members.some(x => String(x.name).indexOf(q) !== -1)) return false;
        return true;
      });
      const chip = (k, t, n) => '<button type="button" class="dc-f' + (f === k ? ' on' : '') + '" data-kxf="' + k + '">' + t + '<u>' + toFa(n) + '</u></button>';
      body = '<label class="kx-q">' + DC_I.search + '<input type="search" id="kxQ" placeholder="جست‌وجوی پیمانکار، املا یا طرف قرارداد…" value="' + esc(q) + '" autocomplete="off"></label>'
        + '<div class="dc-fs">' + chip('all', 'همه', ents.length) + chip('al', 'چند املا', ents.filter(e => e.members.length > 1).length)
        + chip('nodoc', 'بدون سند اداری', ents.filter(e => !e.docs).length) + chip('sp', 'تفکیک‌شده', ents.filter(e => splitParts(e.canon)).length) + '</div>'
        + '<div class="kx-ents">' + (shown.length ? shown.slice(0, 300).map(e => kxEntityHtml(e, st)).join('') : '<div class="kx-empty">پرونده‌ای پیدا نشد.</div>') + '</div>';
    }
    return '<div class="kx" id="kxPanel">'
      + '<details class="kx-gd"' + (kxGuideOpen() ? ' open' : '') + '><summary>راهنمای چهار تصمیم: پیوند، یکسان‌سازی، جدا، تفکیک</summary><div class="kx-guide">'
      +   '<div><b class="link">پیوند</b><span>دو املا یک پیمانکارند ولی هر کدام همان‌طور که نوشته شده می‌ماند؛ در گزارش‌ها یک‌جا شمرده می‌شوند.</span></div>'
      +   '<div><b class="merge">یکسان‌سازی</b><span>املای اشتباه در همهٔ رکوردها با نام درست جایگزین می‌شود.</span></div>'
      +   '<div><b class="no">جدا هستند</b><span>شبیه‌اند ولی دو پیمانکارند و دیگر پیشنهاد نمی‌شوند.</span></div>'
      +   '<div><b class="sp">تفکیک با تخصص</b><span>یک املا ولی چند پیمانکار با کار متفاوت؛ هر تخصص پروندهٔ جدا می‌گیرد.</span></div>'
      + '</div></details>'
      + '<div class="kx-tabs">' + (ed ? T('sug', 'پیشنهادها', nSug, true) : '') + T('all', 'پرونده‌ها', ents.length) + '</div>'
      + '<datalist id="kxAllNames">' + Array.from(st.values()).map(x => '<option value="' + esc(x.name) + '">').join('') + '</datalist>'
      + '<div class="kx-body">' + body + '</div></div>';
  }
  function kxRepaint(focusId){
    const el = document.getElementById('kxPanel');
    if(!el) return;
    const y = window.scrollY;
    el.outerHTML = ctrPanelHtml();
    if(focusId) window.refocusQ(focusId);
    else if(Math.abs(window.scrollY - y) > 2) window.scrollTo(0, y);
  }
  /* ---- عملیات ---- */
  async function kxLink(a, b, same){
    loadLinks();
    const k = linkId(a, b);
    partyLinks[k] = !!same; linkPairs[k] = {a: String(a), b: String(b), same: !!same};
    persistLinks(); ctrInvalidate();
    await pushLinkToServer(a, b, !!same);
    ctrNamesChanged();
  }
  function kxMembersOf(name){
    const C = ctrBuild(); const k = normName(name);
    return (C.members.get(k) || [name]).map(x => normName(x));
  }
  async function kxSetPrimary(name){
    const mem = kxMembersOf(name);
    for(const k of mem){
      if(ctrPrimary.has(k)){
        const nm = ctrPrimaryName.get(k) || '';
        ctrPrimary.delete(k); ctrPrimaryName.delete(k);
        if(nm) try{ await kxListDel(CTR_PRIMARY_KIND, nm); }catch(e){}
      }
    }
    ctrPrimary.add(normName(name)); ctrPrimaryName.set(normName(name), String(name).trim()); ctrPersist(); ctrInvalidate();
    try{ await kxListAdd(CTR_PRIMARY_KIND, String(name)); }catch(e){}
    ctrNamesChanged();
  }
  async function kxUnlink(name){
    loadLinks();
    const k = normName(name);
    for(const id of Object.keys(linkPairs || {})){
      const pp = linkPairs[id];
      if(!pp || !pp.same) continue;
      if(normName(pp.a) !== k && normName(pp.b) !== k) continue;
      delete partyLinks[id]; delete linkPairs[id];
      try{ await removeLinkFromServer(pp.a, pp.b); }catch(e){}
    }
    if(ctrPrimary.has(k)){ const nm = ctrPrimaryName.get(k) || String(name); ctrPrimary.delete(k); ctrPrimaryName.delete(k); ctrPersist(); try{ await kxListDel(CTR_PRIMARY_KIND, nm); }catch(e){} }
    persistLinks(); ctrInvalidate();
    ctrNamesChanged();
  }
  async function kxMerge(from, to){
    if(!from || !to || normName(from) === normName(to)) return false;
    let n = 0; try{ n = await renameCount(from, ''); }catch(e){}
    const ok = await askConfirm('یکسان‌سازی', '«' + from + '» در همهٔ گزارش‌ها، اسناد اداری، کارگری و فهرست‌ها به «' + to + '» تغییر کند؟'
      + (n ? '\n\n' + toFa(n) + ' ردیف گزارش روزانه با این نام هست.' : '') + '\n\nاین کار برگشت‌پذیر نیست.', 'یکسان‌سازی');
    if(!ok) return false;
    const r = await renameEverywhere(from, to);
    /* پیوندهای نام قدیمی به نام تازه منتقل می‌شوند */
    loadLinks();
    const kf = normName(from);
    for(const id of Object.keys(linkPairs || {})){
      const pp = linkPairs[id];
      if(!pp || (normName(pp.a) !== kf && normName(pp.b) !== kf)) continue;
      const other = normName(pp.a) === kf ? pp.b : pp.a;
      delete partyLinks[id]; delete linkPairs[id];
      try{ await removeLinkFromServer(pp.a, pp.b); }catch(e){}
      if(normName(other) !== normName(to)) await kxLink(to, other, pp.same);
    }
    if(ctrPrimary.has(kf)){ const nm = ctrPrimaryName.get(kf) || String(from); ctrPrimary.delete(kf); ctrPrimaryName.delete(kf); ctrPersist(); try{ await kxListDel(CTR_PRIMARY_KIND, nm); }catch(e){} }
    await ctrRetire(from, to);
    persistLinks(); ctrInvalidate();
    try{ mtAllRows = null; await mtLoadAllNames(); }catch(e){}
    clearNetCache(); ctrNamesChanged();
    showDialog('ok', 'یکسان شد', r && r.n ? toFa(r.n) + ' رکورد از «' + from + '» به «' + to + '» تغییر کرد.' : 'رکوردی با نام «' + from + '» پیدا نشد؛ پیوندها به‌روز شد.');
    return true;
  }
  async function ctrRetire(from, to){
    if(!from || !to || normName(from) === normName(to)) return;
    ctrRetired.set(normName(from), String(to).trim()); ctrPersist(); ctrInvalidate();
    try{ await kxListAdd(CTR_RETIRED_KIND, String(from).trim() + '\u00a6' + String(to).trim()); }catch(e){}
  }
  async function kxSplit(name, skill, on){
    const k = splitKey(name, skill);
    if(on) contractorSplits.add(k); else contractorSplits.delete(k);
    persistSplits(); ctrInvalidate();
    try{ await pushSplitToServer(name, skill, on); }catch(e){}
  }
  async function kxMulti(name){
    ctrMulti.add(normName(name)); ctrPersist();
    try{ await kxListAdd(CTR_MULTI_KIND, String(name)); }catch(e){}
  }
  document.addEventListener('click', async e => {
    const t = e.target;
    if(!t.closest || !t.closest('#kxPanel, .ctx-fix')) return;
    const inFix = !!t.closest('.ctx-fix');
    const tb = t.closest('[data-kxtab]');
    if(tb){ e.stopPropagation(); kxState.tab = tb.dataset.kxtab; kxState.open = ''; try{ localStorage.setItem(KX_KEY, kxState.tab); }catch(e2){} kxRepaint(); return; }
    const fb = t.closest('[data-kxf]');
    if(fb){ e.stopPropagation(); kxState.f = fb.dataset.kxf; kxRepaint(); return; }
    const ob = t.closest('[data-kxopen]');
    if(ob){ e.stopPropagation(); const k = ob.dataset.kxopen; kxState.tab = 'all'; kxState.open = kxState.open === k ? '' : k; kxRepaint();
      if(ob.classList.contains('kx-link')){ const el = document.querySelector('[data-kxe="' + CSS.escape(k) + '"]'); if(el) el.scrollIntoView({block:'center'}); } return; }
    const b = t.closest('[data-kx]');
    if(!b) return;
    e.stopPropagation();
    if(!(can('db.edit') || (inFix && can('ctr.contact')))) return;
    const act = b.dataset.kx;
    const card = b.closest('.kx-card');
    b.disabled = true;
    try{
      if(card && card.classList.contains('kx-pair')){
        const A = card.dataset.a, B = card.dataset.b;
        const keep = (card.querySelector('input[type=radio]:checked') || {}).value || A;
        const other = keep === A ? B : A;
        if(act === 'link'){ await kxLink(A, B, true); await kxSetPrimary(keep); }
        else if(act === 'merge'){ if(!await kxMerge(other, keep)){ b.disabled = false; return; } }
        else if(act === 'no'){ await kxLink(A, B, false); }
      }else if(act === 'multi'){ await kxMulti(b.dataset.name || (card && card.dataset.name)); }
      else if(act === 'splitall'){
        const nm = card.dataset.name;
        const x = kxStats().get(normName(nm));
        for(const sk of (x ? Array.from(x.skills.keys()) : [])) await kxSplit(nm, sk, true);
      }
      else if(act === 'primary'){ await kxSetPrimary(b.dataset.name); kxState.open = normName(b.dataset.name); }
      else if(act === 'mergeTo'){ if(!await kxMerge(b.dataset.from, b.dataset.to)){ b.disabled = false; return; } kxState.open = normName(ctrCanon(b.dataset.to)); }
      else if(act === 'unlink'){ await kxUnlink(b.dataset.name); }
      else if(act === 'delAsk'){ const k = normName(b.dataset.name); kxState.del = kxState.del === k ? '' : k; kxRepaint(); return; }
      else if(act === 'delTo'){ const v = String((b.closest('.kx-delb').querySelector('.kx-delin') || {}).value || '').replace(/\s+/g, ' ').trim();
        if(!v){ showDialog('warn', 'نام درست لازم است', 'نام درست را بنویسید یا از فهرست انتخاب کنید؛ اگر این نام در هیچ رکوردی نیامده، «فقط حذف» را بزنید.'); b.disabled = false; return; }
        if(normName(v) === normName(b.dataset.name)){ showDialog('warn', 'همان نام است', 'نام درست باید با نام اشتباه فرق داشته باشد.'); b.disabled = false; return; }
        if(!await kxMerge(b.dataset.name, v)){ b.disabled = false; return; }
        try{ await ctrDropName(b.dataset.name); }catch(er){}
        kxState.del = ''; kxState.open = normName(ctrCanon(v)); }
      else if(act === 'delOnly'){
        if(!(await askConfirm('حذف نام', '«' + b.dataset.name + '» از پرونده‌ها، پیوندها و فهرست‌های کشویی برداشته شود؟ از «حذف‌شده» در مرکز پرونده‌ها برمی‌گردد.', 'حذف'))){ b.disabled = false; return; }
        try{ await kxUnlink(b.dataset.name); }catch(er){}
        const R = await ctrDropName(b.dataset.name); kxState.del = '';
        if(!R) showDialog('warn', 'حذف نشد', 'این نام حساب کاربری دارد و فقط ادمین سامانه می‌تواند حذفش کند.'); else try{ shrToast('«' + b.dataset.name + '» حذف شد'); }catch(er){} }
      else if(act === 'linkTo'){ await kxLink(b.dataset.to, b.dataset.name, true); await kxSetPrimary(b.dataset.to); kxState.open = normName(ctrCanon(b.dataset.to)); }
      else if(act === 'noTo'){ await kxLink(b.dataset.to, b.dataset.name, false); }
      else if(act === 'linkIn'){
        const inp = b.closest('.kx-add').querySelector('.kx-in');
        const v = String(inp.value || '').replace(/\s+/g, ' ').trim();
        if(!v){ showDialog('warn','نامی وارد نشده','نام املای دیگر یا طرف قرارداد را بنویسید یا از فهرست انتخاب کنید.'); b.disabled = false; return; }
        if(normName(v) === normName(b.dataset.to)){ b.disabled = false; return; }
        await kxLink(b.dataset.to, v, true); await kxSetPrimary(b.dataset.to); kxState.open = normName(ctrCanon(b.dataset.to));
      }
      else if(act === 'split'){ await kxSplit(b.dataset.name, b.dataset.skill, b.dataset.on === '1'); }
    }catch(err){ showDialog('err','ذخیره نشد', friendlyErr(err)); }
    clearNetCache();
    kxRepaint();
    if(inFix){ try{ ctrInvalidate(); ctcRepaint(); }catch(err){} }
  }, true);
  document.addEventListener('input', e => {
    if(!e.target || e.target.id !== 'kxQ') return;
    kxState.q = e.target.value;
    clearTimeout(kxRepaint.__t);
    kxRepaint.__t = setTimeout(() => kxRepaint('kxQ'), 220);
  });

