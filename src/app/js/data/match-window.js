  /* ====== یک الگو برای همهٔ تطبیق‌ها (gm) ======
     هر نوع داده (نام افراد و طرف‌ها، رشته‌ها، تخصص‌ها، محل‌ها) یک «آداپتور» با همین چند کار دارد:
     items (هر مورد با شمار کاربرد)، dupes (جفت‌های تکراری یا شبیه)، merge(از، به) — رکوردها به نام درست می‌روند،
     distinct (جدا هستند)، remove (حذف؛ اگر کاربرد دارد با جایگزین). فرم و رفتار برای همه یکی است. */
  const gm = {q: {}, open: '', sel: new Set(), lim: 60};
  const gmUsed = o => (o && o.u) || 0;
  const GM_LK = '\u2063';
  const gmLocId = n => { n = String(n || ''); if(n.charAt(0) !== GM_LK) return null; const a = n.slice(1).split('|'); return {lv: a[0], f: a[1] || '', v: a.slice(2).join('|')}; };
  gmLocId.make = (lv, f, v) => GM_LK + lv + '|' + (f || '') + '|' + v;
  const gmFlb = floorLbl;
  const GM = {
    names: {t: 'نام', ts: 'نام‌ها', ph: 'نام درست، مثلاً شرکت آرمان سازه',
      items: () => { let E = []; try{ E = ctdEntities().filter(e => !ctrIsHidden(e.canon)); }catch(e){} return E.map(e => { const al = (function(){ try{ return ctrNamesOf(e.canon).length; }catch(er){ return 1; } })(); return {n: e.canon, u: (e.n || 0) + (e.docs || 0), ty: ctrTypeLabel((ctrContactOf(e.canon) || {}).t || e.pty || 'ctr'), d: [ctrTypeLabel((ctrContactOf(e.canon) || {}).t || e.pty || 'ctr'), e.n ? toFa(e.n) + ' ردیف گزارش' : '', e.docs ? toFa(e.docs) + ' سند' : '', al > 1 ? toFa(al) + ' املا' : ''].filter(Boolean).join(' · ')}; }); },
      dupes: () => { let P = []; try{ P = kxSuggest(kxStats()).pairs; }catch(e){} return P.map(p => ({a: {n: p.a.name, u: (p.a.n || 0) + (p.a.docs || 0)}, b: {n: p.b.name, u: (p.b.n || 0) + (p.b.docs || 0)}, sim: p.sim})); },
      merge: async (from, to) => { const ok = await kxMerge(from, to); if(ok){ try{ await ctrDropName(from); }catch(e){} } return ok; },
      distinct: async (a, b) => { await kxLink(a, b, false); },
      link: async (a, b, keep) => { await kxLink(a, b, true); await kxSetPrimary(keep); },
      remove: async (n, rep, o) => { if(rep) return GM.names.merge(n, rep);
        if(!(await askConfirm('حذف کامل نام', '«' + n + '» از پرونده‌ها، پیوندها و همهٔ فهرست‌های انتخاب حذف شود؟' + (gmUsed(o) ? '\n\n' + toFa(gmUsed(o)) + ' گزارش و سند قبلی همان نوشته را نگه می‌دارند (پاک نمی‌شوند). اگر می‌خواهید آن‌ها هم عوض شوند، «جایگزینی کامل» را بزنید.' : ''), 'حذف'))) return false;
        try{ await kxUnlink(n); }catch(e){} return !!(await ctrDropName(n)); },
      rmNote: o => gmUsed(o) ? 'از پرونده‌ها و فهرست‌ها حذف می‌شود؛ گزارش‌ها و اسناد قبلی دست نمی‌خورند' : 'در هیچ گزارش یا سندی نیامده؛ کامل حذف می‌شود',
      open: n => { try{ ctcOpen(n); }catch(e){} }, openT: 'پرونده'},
    disc: {t: 'رشته', ts: 'رشته‌ها', ph: 'نام درست رشته، مثلاً تأسیسات الکتریکال',
      items: () => { let U = []; try{ U = discUsage(); }catch(e){} return U.map(o => ({n: o.n, u: o.t + o.c + o.p + o.d, d: [o.t ? toFa(o.t) + ' فعالیت' : '', o.c ? toFa(o.c) + ' پیمانکار' : '', o.p ? toFa(o.p) + ' نفر' : '', o.d ? toFa(o.d) + ' سند طراحی' : ''].filter(Boolean).join(' · ')})); },
      dupes: () => { let D = []; try{ D = discDupes(); }catch(e){} return D.map(x => ({a: {n: x.a.n, u: x.a.t + x.a.c + x.a.p + x.a.d}, b: {n: x.b.n, u: x.b.t + x.b.c + x.b.p + x.b.d}, sim: x.sm, key: x.key})); },
      merge: (from, to) => discRename(from, to),
      distinct: async (a, b) => { const k = [a, b].sort().join('|'), cur = String((window.pmRule ? window.pmRule('discNo', '') : '') || ''); await window.coRuleSet({discNo: cur.split(';').filter(Boolean).concat([k]).join(';')}); try{ window.__pmRules.discNo = cur ? cur + ';' + k : k; }catch(e){} },
      remove: async (n, rep, o) => { if(rep) return discRename(n, rep);
        if(!(await askConfirm('حذف کامل رشته', '«' + n + '» از فهرست رشته‌ها و همهٔ انتخاب‌ها حذف شود؟' + (gmUsed(o) ? '\n\n' + toFa(gmUsed(o)) + ' کاربرد قبلی (فعالیت، پیمانکار، سند) همان نوشته را نگه می‌دارد. برای انتقال آن‌ها «جایگزینی کامل» را بزنید.' : ''), 'حذف'))) return false;
        try{ await kxListDel(TK_CAT_KIND, n); }catch(e){} tkCatHidden.add(n); try{ await kxListAdd(TK_CAT_HIDE, n); }catch(e){} clearNetCache(); return true; },
      rmNote: o => gmUsed(o) ? 'از فهرست و انتخاب‌ها حذف می‌شود؛ کاربردهای قبلی دست نمی‌خورند' : 'کاربردی ندارد؛ کامل حذف می‌شود',
      tool: ['نشان و رنگ رشته‌ها', 'data-phtool="disc"']},
    skill: {t: 'تخصص', ts: 'تخصص‌ها', ph: 'نام درست تخصص، مثلاً آرماتوربندی',
      items: () => { let U = []; try{ U = skUsage(); }catch(e){} return U.map(o => ({n: o.n, u: o.r + o.c, d: [o.r ? toFa(o.r) + ' ردیف گزارش' : '', o.c ? toFa(o.c) + ' پیمانکار' : ''].filter(Boolean).join(' · ') || 'فقط در فهرست'})); },
      dupes: () => { let D = []; try{ D = skDupes(skUsage()); }catch(e){} return D.map(x => ({a: {n: x.a.n, u: x.a.r + x.a.c}, b: {n: x.b.n, u: x.b.r + x.b.c}, sim: x.sim})); },
      merge: (from, to, quiet) => skRename(from, to, !!quiet),
      distinct: async (a, b) => { skNo.add(skPairId(a, b)); skPersist(); try{ await kxListAdd(SK_NO_KIND, skPairId(a, b)); }catch(e){} },
      remove: async (n, rep, o) => { const U = skUsage(), x = U.find(y => y.n === n) || {r: 0, c: 0};
        if(rep) return skRename(n, rep);
        if(!(await askConfirm('حذف تخصص', '«' + n + '» حذف شود؟' + (x.r || x.c ? '\n\nجایگزینی نوشته نشده؛ این تخصص از پرونده‌های پیمانکار برداشته و در ' + toFa(x.r) + ' ردیف گزارش خالی می‌شود.' : ''), 'حذف'))) return false;
        if(x.r || x.c) return skClear(n, x);
        try{ await kxListDel('تخصص', n); }catch(e){} skHidden.add(n); skPersist(); try{ await kxListAdd(SK_HIDE_KIND, n); }catch(e){} clearNetCache(); return true; },
      rmNote: o => gmUsed(o) ? 'از پرونده‌ها و فهرست حذف و در ' + toFa(o.u) + ' ردیف گزارش خالی می‌شود' : 'کاربردی ندارد؛ کامل حذف می‌شود'},
    loc: {t: 'محل', ts: 'محل‌ها', ph: 'محل درست همراه طبقه؛ مثلاً «طبقهٔ ۳ · لابی»',
      items: () => { if(typeof mt === 'undefined' || !mt.rows){ try{ mtLoad(); }catch(e){} return null; }
        return mt.rows.filter(x => x.n > 0).map(x => { const m = mtMatchOf(x.z); return {n: x.z, u: x.n, d: toFa(x.n) + ' ردیف گزارش', st: m.ok ? (zmKey(m.to) !== zmKey(x.z) ? '← ' + m.to : 'فضای تعریف‌شده') : '', bad: !m.ok}; }); },
      /* جفت‌های مشابه فقط داخل همان طبقه و همان سطح (محل با محل، محل جزء با محل جزء) — طبقه و فضای جزء هرگز قاطی نمی‌شوند.
         شناسهٔ هر طرف «سطح|طبقه|نام» است تا ادغام، همهٔ ردیف‌های همان طبقه را با املای درست بازنویسی کند. */
      dupes: () => { try{ const D = mrData(), out = [];
          [['l1', D.l1], ['l2', D.l2]].forEach(([lv, L]) => { const G = new Map();
            L.forEach(x => { const g = G.get(x.f) || new Map(); const o = g.get(x.v) || {v: x.v, n: 0}; o.n += x.n; g.set(x.v, o); G.set(x.f, g); });
            G.forEach((g, f) => { const A = Array.from(g.values()), mk = o => ({n: gmLocId.make(lv, f, o.v), lb: o.v, sub: (lv === 'l2' ? 'محل جزء · ' : '') + (f ? gmFlb(f) : 'بی‌طبقه'), u: o.n});
              /* املاهای یکسان با نوشتار متفاوت (ي/ی، فاصله، ارقام) */
              const K = new Map(); A.forEach(o => { const k = zmKey(o.v); (K.get(k) || K.set(k, []).get(k)).push(o); });
              K.forEach(V => { if(V.length < 2) return; V.sort((x, y) => y.n - x.n); V.slice(1).forEach(o => out.push({a: mk(V[0]), b: mk(o), sim: 1})); });
              mrPairs(A).forEach(pr => out.push({a: mk(pr.a), b: mk(pr.b), sim: pr.sim || 0})); }); });
          return out; }catch(e){ return []; } },
      merge: async (from, to, quiet) => {
        const P = gmLocId(from), Q = gmLocId(to), toN = String(Q ? Q.v : to).replace(/\s+/g, ' ').trim(); if(!toN) return false;
        if(P){ /* ادغام نام داخل یک طبقه */
          const flb = P.f ? gmFlb(P.f) : 'بی‌طبقه';
          if(!quiet && !(await askConfirm('جایگزینی با املای درست', '«' + P.v + '» (' + (P.lv === 'l2' ? 'محل جزء · ' : '') + flb + ') در همهٔ ردیف‌های گزارش با «' + toN + '» جایگزین شود؟', 'جایگزین کن'))) return false;
          const fkOf = z => { const S = mrSplit(z); return S.ks.length === 1 ? S.ks[0] : ''; };
          if(P.lv === 'l1'){
            const R = (mt.rows || []).filter(x => x.n > 0).filter(x => { const S = mrSplit(x.z); return !S.unit && fkOf(x.z) === P.f && zmKey(S.name || (S.ks.length ? '' : x.z)) === zmKey(P.v); });
            for(const x of R){ if(!x.n) continue; const S = mrSplit(x.z); const nz = S.ks.length === 1 ? slCompose(S.ks, toN) : S.fp ? S.fp + ' ' + toN : S.ks.length ? slCompose(S.ks, toN) : toN; if(nz !== x.z) await zmRewrite(x.z, nz); }
          }else{
            const R = (mt.sub || []).filter(x => fkOf(x.z) === P.f && zmKey(x.s) === zmKey(P.v) && x.s !== toN);
            for(const x of R){ await supaFetch('activities?subzone=eq.' + encodeURIComponent(x.s) + '&zone=eq.' + encodeURIComponent(x.z), {method: 'PATCH', body: {subzone: toN}});
              try{ (allRows || []).forEach(r => { if(zmRight(pick(r,F.zone)) === zmRight(x.z) && zmKey(pick(r,F.sub)) === zmKey(zmRight(x.s, 1))) setCell(r, 'محل جزء', toN); }); }catch(e){}
              const y = mt.sub.find(o => o !== x && o.z === x.z && o.s === toN); if(y){ y.n += x.n; x.n = 0; } x.s = toN; }
            mt.sub = mt.sub.filter(x => x.n > 0);
          }
          await zmSaveAlias(); return true; }
        /* جایگزینی کامل یک محل: طبقه حذف نشود */
        const fFrom = mrSplit(from).ks.length, fTo = mrSplit(toN).ks.length || ZM_NOFL.has(zmKey(toN));
        if(fFrom && !fTo){ showDialog('warn', 'طبقه لازم است', '«' + toN + '» طبقه ندارد و «' + from + '» روی طبقه است. محل درست را همراه طبقه بنویسید؛ مثلاً «' + slCompose(mrSplit(from).ks.slice(0, 1), zmStripFloor(toN) || toN) + '».'); return false; }
        if(!quiet && !(await askConfirm('جایگزینی کامل محل', '«' + from + '» در همهٔ ردیف‌های گزارش با «' + toN + '» جایگزین شود؟', 'جایگزین کن'))) return false;
        await zmRewrite(from, toN); await zmSaveAlias(); return true; },
      distinct: async (a, b) => { const A = gmLocId(a), B = gmLocId(b); a = A ? A.v : a; b = B ? B.v : b;
        await listsPut([{kind: ZM_DIST_KIND, value: zmKey(a) + ZM_SEP + zmKey(b)}], 'merge'); zmLocAdd(ZM_DIST_KIND, [zmKey(a) + ZM_SEP + zmKey(b)]); ZM_DIST.add(zmPairKey(a, b)); clearNetCache(); },
      /* محل «حذف» (خالی) نمی‌شود؛ همیشه با املا/محل درست جایگزین می‌شود */
      remove: async (n, rep) => { if(rep) return GM.loc.merge(n, rep);
        showDialog('warn', 'محل درست را بنویسید', 'محل گزارش‌ها خالی نمی‌شود؛ در «جایگزینی کامل» محل یا املای درست را بنویسید تا همهٔ ردیف‌ها با آن جایگزین شوند.'); return false; },
      noDel: true,
      rmNote: o => '',
      queue: () => { if(typeof mt === 'undefined' || !mt.rows) return []; return mt.rows.filter(x => x.n > 0 && !mtMatchOf(x.z).ok).sort((a, b) => b.n - a.n).slice(0, 40).map(x => { const sg = mtSuggest(x.z);
        const l1 = sg && sg.l1 ? (/^[\d۰-۹]+$/.test(sg.l1) ? toEn(sg.l1) : sg.l1) : zmStripFloor(x.z);
        return {n: x.z, u: x.n, to: sg && sg.f ? slCompose([sg.f], l1) : '', sc: sg ? sg.sc : 0, why: sg ? sg.t || sg.why || '' : '', nm: zmStripFloor(x.z)}; }); },
      /* وصل کردن = بازنویسی ردیف‌ها با محل درستِ طبقه‌دار */
      link: async (from, to) => { if(!mrSplit(to).ks.length && !ZM_NOFL.has(zmKey(to))){ showDialog('warn', 'طبقه لازم است', 'طبقه را هم انتخاب کنید.'); return false; }
        await zmRewrite(from, to); await zmSaveAlias(); return true; },
      floorQueue: () => { try{ return mrData().unk.sort((a, b) => b.n - a.n).slice(0, 60).map(x => { let g = null; try{ g = lmMatch(x.v, 1)[0]; }catch(e){} return {n: x.v, u: x.n, sg: g && g.sc >= 0.6 ? g : null, nm: zmStripFloor(x.v)}; }); }catch(e){ return []; } },
      /* طبقهٔ مشخص ← ردیف‌ها در دیتابیس با «طبقه · نام درست» بازنویسی می‌شوند؛ بیرون ساختمان/همهٔ طبقات فقط نام درست */
      setFloor: async (raw, v, nm) => {
        nm = String(nm || '').replace(/\s+/g, ' ').trim() || zmStripFloor(raw) || raw;
        if(v === 'none'){ if(zmKey(nm) !== zmKey(raw) || nm !== raw) await zmRewrite(raw, nm);
          const ks = Array.from(new Set([zmKey(raw), zmKey(nm)]));
          await listsPut(ks.map(k => ({kind: ZM_NOFL_KIND, value: k})), 'merge'); zmLocAdd(ZM_NOFL_KIND, ks); ks.forEach(k => ZM_NOFL.add(k)); await zmSaveAlias(); }
        else if(v === '*'){ if(nm !== raw) await zmRewrite(raw, nm); zmFloorPairs = zmFloorPairs.filter(x => zmKey(x.z) !== zmKey(raw) && zmKey(x.z) !== zmKey(nm)).concat([{z: nm, f: spFloors().map(x => x.key).join(',')}]); await zmSaveFloor(); await zmSaveAlias(); }
        else{ const to = slCompose([v], nm); if(!to) return false; await zmRewrite(raw, to); await zmSaveAlias(); }
        clearNetCache(); return true; }}
  };
  function gmHtml(k){
    if(k === 'loc') return lfHtml();
    if(k === 'names' || k === 'disc' || k === 'skill') return gxHtml(k);
    const A = GM[k]; if(!A) return '';
    const I = A.items(); if(!I) return '<div class="phb-empty">در حال خواندن…</div>';
    const D = A.dupes(), Q0 = A.queue ? A.queue() : [], q = String(gm.q[k] || '').trim(), qq = toEn(q).toLowerCase();
    const L = I.filter(o => !qq || toEn(o.n).toLowerCase().indexOf(qq) !== -1).sort((a, b) => (b.bad ? 1 : 0) - (a.bad ? 1 : 0) || b.u - a.u || a.n.localeCompare(b.n, 'fa'));
    const FQ = A.floorQueue ? A.floorQueue() : [];
    const fqK = new Set(FQ.map(x => x.n)), Q = Q0.filter(x => !fqK.has(x.n));
    const fOpts = () => { let F = []; try{ F = spFloors(); }catch(e){} return '<option value="">طبقه را انتخاب کنید…</option>' + F.map(f => '<option value="' + esc(f.key) + '">' + esc(f.label) + '</option>').join('') + '<option value="*">همهٔ طبقات</option><option value="none">بیرون ساختمان / بدون طبقه</option>'; };
    const fqrow = x => '<div class="gm-p gm-q gm-fq" data-gmfq="' + esc(x.n) + '"><span class="gm-qn"><b>' + esc(x.n) + '</b><small>' + toFa(x.u) + ' ردیف گزارش · طبقه‌اش معلوم نیست</small></span>'
      + (x.sg ? '<button type="button" class="gm-k ok" data-gmfloor="' + esc(x.n) + '" data-v="' + esc(x.sg.f || '') + '"' + (x.sg.f ? '' : ' disabled') + '><b>' + esc(x.sg.t) + '</b><small>پیشنهاد سامانه · ' + toFa(Math.round(x.sg.sc * 100)) + '٪</small><u>همین است</u></button>' : '<span class="gm-ns">پیشنهادی نیست</span>')
      + '<span class="gm-pa gm-fs"><select class="gm-fsel" data-nons="1">' + fOpts() + '</select>' + (x.nm != null ? '<input type="text" class="gm-in gm-fn" value="' + esc(x.nm) + '" placeholder="نام درست محل" title="نام درست محل (بدون طبقه)" autocomplete="off">' : '') + '<button type="button" class="gm-no" data-gmfloor="' + esc(x.n) + '" data-v="">ثبت طبقه</button></span></div>';
    const nWait = D.length + Q.length + FQ.length, sel = Array.from(gm.sel).filter(v => v.indexOf(k + ':') === 0).map(v => v.slice(k.length + 1));
    const side = (o, other) => '<span class="gm-kw"><button type="button" class="gm-k" data-gmkeep="' + esc(o.n) + '" data-gmdrop="' + esc(other.n) + '"><b>' + esc(o.lb || o.n) + '</b><small>' + (o.sub ? esc(o.sub) + ' · ' : '') + (o.u ? toFa(o.u) + ' کاربرد' : 'بی‌کاربرد') + '</small><u>' + (A.noDel ? 'املای درست این است' : 'این بماند') + '</u></button>' + (A.noDel ? '' : '<button type="button" class="gm-kd" data-gmdel="' + esc(o.n) + '" title="حذف کامل «' + esc(o.n) + '»">حذف</button>') + '</span>';
    const pair = x => '<div class="gm-p"><span class="gm-sim" title="شباهت"><i><s style="width:' + Math.round(Math.min(1, x.sim || 0) * 100) + '%"></s></i><em>' + toFa(Math.round(Math.min(1, x.sim || 0) * 100)) + '٪</em></span>'
      + side(x.a, x.b) + side(x.b, x.a)
      + '<span class="gm-pa"><button type="button" class="gm-no" data-gmno="' + esc(x.a.n) + '" data-b="' + esc(x.b.n) + '">جدا هستند</button>'
      + (A.link && k === 'names' ? '<button type="button" class="gm-no" data-gmlink="' + esc(x.a.n) + '" data-b="' + esc(x.b.n) + '" title="هر دو املا می‌مانند و یک طرف شمرده می‌شوند">هر دو بماند</button>' : '') + '</span></div>';
    const qrow = x => '<div class="gm-p gm-q"><span class="gm-qn"><b>' + esc(x.n) + '</b><small>' + toFa(x.u) + ' ردیف گزارش · به فضای تعریف‌شده وصل نیست</small></span>'
      + (x.to ? '<button type="button" class="gm-k ok" data-gmlinkto="' + esc(x.n) + '" data-to="' + esc(x.to) + '"><b>' + esc(x.to) + '</b><small>پیشنهاد سامانه' + (x.sc ? ' · ' + toFa(Math.round(x.sc * 100)) + '٪' : '') + '</small><u>وصل کن</u></button>' : '<span class="gm-ns">پیشنهادی نیست</span>')
      + '<span class="gm-pa gm-oth"><button type="button" class="gm-no gm-otg" data-gmoth="1">جای دیگر…</button><span class="gm-otb" hidden>' + (k === 'loc' ? '<select class="gm-fsel gm-of" data-nons="1">' + fOpts() + '</select>' : '') + '<input type="text" class="gm-in gm-oi" list="gmL-' + k + '" value="' + esc(x.nm || '') + '" placeholder="' + (k === 'loc' ? 'نام درست محل (بدون طبقه)' : 'محل یا فضای درست') + '" autocomplete="off"><button type="button" class="gm-no" data-gmlinkto="' + esc(x.n) + '" data-to="">وصل کن</button></span></span></div>';
    const edit = o => '<div class="gm-ed">'
      + '<div class="gm-eb"><b>جایگزینی کامل</b><small>' + esc(o.n) + ' در همهٔ ' + (k === 'loc' ? 'ردیف‌های گزارش' : 'گزارش‌ها، پرونده‌ها و فهرست‌ها') + ' با مورد زیر جایگزین و خودش حذف می‌شود' + (o.u ? ' (' + toFa(o.u) + ' کاربرد منتقل می‌شود)' : '') + '. اگر نام یکی از موارد موجود را بنویسید، این دو یکی می‌شوند.</small>'
      +   '<div class="gm-er"><input type="text" class="gm-in" list="gmL-' + k + '" value="" placeholder="' + esc(A.ph) + '" autocomplete="off"><button type="button" class="mini go" data-gmren="' + esc(o.n) + '">جایگزین کن</button></div></div>'
      + (A.noDel ? '<div class="gm-er"><button type="button" class="mini" data-gmopen="">بستن</button></div></div>' : '') + (A.noDel ? '' : '<div class="gm-eb dng"><b>حذف کامل</b><small>' + esc(A.rmNote ? A.rmNote(o) : '') + '</small><div class="gm-er"><button type="button" class="mini danger" data-gmdel="' + esc(o.n) + '">حذف «' + esc(o.n) + '»</button>'
      + (A.open ? '<button type="button" class="mini" data-gmfile="' + esc(o.n) + '">' + esc(A.openT) + '</button>' : '') + '<button type="button" class="mini" data-gmopen="">بستن</button></div></div></div>');
    const row = o => { const op = gm.open === k + ':' + o.n, ck = gm.sel.has(k + ':' + o.n);
      return '<div class="gm-r' + (op ? ' op' : '') + (ck ? ' ck' : '') + (o.bad ? ' bad' : '') + '"><div class="gm-rh"><button type="button" class="gm-ck" data-gmck="' + esc(o.n) + '" aria-pressed="' + ck + '" aria-label="انتخاب">' + (ck ? '✓' : '') + '</button>'
        + '<button type="button" class="gm-rn" data-gmopen="' + esc(o.n) + '"><b>' + esc(o.n) + '</b><small>' + esc(o.d || (o.u ? toFa(o.u) + ' کاربرد' : 'بی‌کاربرد')) + '</small></button>'
        + (o.st ? '<i class="gm-st">' + esc(o.st) + '</i>' : o.bad ? '<i class="gm-st bad">وصل نیست</i>' : '') + '<button type="button" class="gm-go" data-gmopen="' + esc(o.n) + '">' + (A.noDel ? 'جایگزینی ›' : 'جایگزینی / حذف ›') + '</button></div>' + (op ? edit(o) : '') + '</div>'; };
    const lim = gm.lim || 60;
    return '<div class="gm" data-gm="' + k + '">'
      + '<section class="gm-s"><div class="gm-sh"><b>منتظر تصمیم</b><em class="' + (nWait ? 'due' : 'ok') + '">' + (nWait ? toFa(nWait) : '✓') + '</em><small>' + (nWait ? 'برای هر جفت، موردی را که درست است بزنید؛ دیگری در آن ادغام و حذف می‌شود.' : 'موردی منتظر تصمیم نیست.') + '</small></div>'
      +   (D.length ? '<div class="gm-ps">' + D.slice(0, 30).map(pair).join('') + '</div>' : '')
      +   (FQ.length ? '<div class="gm-sub">طبقه شناخته نشد <em>' + toFa(FQ.length) + '</em></div><div class="gm-ps">' + FQ.map(fqrow).join('') + '</div>' : '')
      +   (Q.length ? '<div class="gm-sub">وصل به فضاهای تعریف‌شده <em>' + toFa(Q.length) + '</em></div><div class="gm-ps">' + Q.map(qrow).join('') + '</div>' : '') + '</section>'
      + '<section class="gm-s"><div class="gm-sh"><b>همهٔ ' + esc(A.ts) + '</b><em>' + toFa(I.length) + '</em><small>«جایگزینی / حذف» روی هر مورد: جایگزینی کامل با مورد دیگر، یا حذف کامل.</small>' + (A.tool ? '<button type="button" class="mini" ' + A.tool[1] + '>' + esc(A.tool[0]) + '</button>' : '') + '</div>'
      +   '<label class="gm-qx">' + DC_I.search + '<input type="search" class="gm-qi" data-gmq="' + k + '" value="' + esc(String(gm.q[k] || '')) + '" placeholder="جست‌وجوی ' + esc(A.t) + '…" autocomplete="off"></label>'
      +   (sel.length ? '<div class="gm-bulk"><b>' + toFa(sel.length) + ' مورد انتخاب‌شده</b><input type="text" class="gm-in gm-bi" list="gmL-' + k + '" placeholder="یکی کردن همه در… (' + esc(A.t) + ' درست)" autocomplete="off"><button type="button" class="mini go" data-gmbulk="merge">یکی کن</button>' + (A.noDel ? '' : '<button type="button" class="mini danger" data-gmbulk="del">حذف</button>') + '<button type="button" class="mini" data-gmbulk="clr">لغو انتخاب</button></div>' : '')
      +   '<div class="gm-list">' + (L.length ? L.slice(0, lim).map(row).join('') + (L.length > lim ? '<button type="button" class="gm-more" data-gmmore="1">نمایش ' + toFa(Math.min(60, L.length - lim)) + ' مورد دیگر · از ' + toFa(L.length) + '</button>' : '') : '<div class="phb-empty">موردی پیدا نشد.</div>') + '</div></section>'
      + '<datalist id="gmL-' + k + '">' + Array.from(new Set(I.map(o => o.n).concat(k === 'loc' ? (function(){ try{ const F = spFloors().map(f => f.label), dl = document.getElementById(slL1List(['ALL'])); return F.concat(dl ? Array.from(dl.options).map(o => o.value) : []); }catch(e){ return []; } })() : []))).map(v => '<option value="' + esc(v) + '">').join('') + '</datalist>'
      + '</div>';
  }
