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
  /* ====== اصلاح محل‌ها — یک ابزار ساده و یکجا ======
     هر ردیف = یک متن ثبت‌شده در گزارش‌ها. طبقه از فهرست ثابت طبقات + نام درست محل ← «طبقه · نام».
     «ثبت» همان ردیف‌ها را در دیتابیس با متن درست بازنویسی می‌کند (zmRewrite)؛ املای شبیهِ همان طبقه کنار هر ردیف
     پیشنهاد می‌شود (یک کلیک = همان املا). محل‌های جزء در زبانهٔ خودشان، جدا از طبقه‌ها. حذف نداریم: فقط املای درست. */
  const lf = {q: '', f: '', lv: 'z', fl: '', so: 'u', sel: new Set(), ed: new Map(), lim: 80};
  const lfClean = v => String(v == null ? '' : v).replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/\s+/g, ' ').trim();
  const lfFlb = floorLbl;
  const LF_FLW = /^(?:طبقه[ٔ]?\s*[\d۰-۹]+|ط\s*[\d۰-۹]+|همکف|زیرزمین(?:\s*[\d۰-۹]+)?|[bB]\s*[\d۰-۹]+|پنت\s*هاوس|بام)$/;
  function lfRows(){
    return (mt.rows || []).filter(x => x.n > 0).map(x => {
      let S = {ks: [], name: x.z, fp: ''}; try{ S = mrSplit(x.z); }catch(e){}
      const ks = S.ks || [], k0 = zmKey(x.z), nofl = ZM_NOFL.has(k0), allF = !!ZM_FLOOR.get(k0);
      const f0 = nofl ? 'none' : allF ? '*' : ks.length === 1 ? ks[0] : ks.length > 1 ? 'multi' : '';
      let sg = null; if(!f0){ try{ const g = lmMatch(x.z, 1)[0]; if(g && g.sc >= 0.6) sg = g; }catch(e){} }
      return {z: x.z, n: x.n, f0, name0: lfClean(ks.length ? (S.name || '') : x.z), sg, fp: S.fp || ''};
    });
  }
  /* املاهای شبیه داخل همان طبقه (هم‌نوشتار با ي/ی و فاصله، یا شباهت تایپی) */
  function lfSims(L, keyOf, nameOf){
    const G = new Map();
    L.forEach(o => { const nm = nameOf(o); if(!nm) return; const g = keyOf(o); const m = G.get(g) || new Map(); const e = m.get(nm) || {v: nm, n: 0}; e.n += o.n; m.set(nm, e); G.set(g, m); });
    const out = new Map(), add = (g, a, b) => { const k = g + '|' + a.v; const A = out.get(k) || []; if(!A.some(x => x.v === b.v)) A.push(b); out.set(k, A); };
    G.forEach((m, g) => { const A = Array.from(m.values());
      for(let i = 0; i < A.length; i++) for(let j = i + 1; j < A.length; j++) if(zmKey(A[i].v) === zmKey(A[j].v) && !ZM_DIST.has(zmPairKey(A[i].v, A[j].v))){ add(g, A[i], A[j]); add(g, A[j], A[i]); }
      try{ mrPairs(A).forEach(p => { add(g, p.a, p.b); add(g, p.b, p.a); }); }catch(e){} });
    out.forEach(A => A.sort((a, b) => b.n - a.n));
    return out;
  }
  function lfTo(o, f, nm){
    nm = lfClean(nm);
    if(!f) return {err: 'طبقه را انتخاب کنید'};
    if(f === 'none'){ const v = nm || o.z; return {v, flag: !ZM_NOFL.has(zmKey(v))}; }
    if(f === '*'){ const v = nm || o.z; return {v, flag: !ZM_FLOOR.get(zmKey(v))}; }
    if(f === 'multi') return {v: o.fp ? (nm ? o.fp + ' ' + nm : o.fp) : (nm || o.z)};
    if(nm && LF_FLW.test(nm)) return {err: '«' + nm + '» نام طبقه است؛ نام محل را بنویسید یا خالی بگذارید'};
    return {v: slCompose([f], /^[\d۰-۹]+$/.test(nm) ? toEn(nm) : nm)};
  }
  const lfCur = (o, sub) => { const d = lf.ed.get((sub ? 's:' : 'z:') + (sub ? o.s : o.z)) || {};
    if(sub) return {nm: d.n != null ? d.n : o.name0};
    return {f: d.f != null ? d.f : (o.f0 || (o.sg && o.sg.f) || ''), nm: d.n != null ? d.n : (!o.f0 && o.sg && o.sg.l1 && o.sg.sc >= 0.75 ? (/^\d+$/.test(o.sg.l1) ? toFa(o.sg.l1) : o.sg.l1) : o.name0)}; };
  function lfPrev(o, f, nm){
    const t = lfTo(o, f, nm);
    if(t.err) return {h: '<i class="lf-er">' + esc(t.err) + '</i>', ok: false};
    if(t.v === o.z && !t.flag) return {h: '<i class="lf-ok">✓ درست است</i>', ok: false, same: true};
    return {h: '<span class="lf-arw">←</span><b>' + esc(t.v) + '</b>' + (f === 'none' ? '<small>بیرون ساختمان</small>' : f === '*' ? '<small>همهٔ طبقات</small>' : ''), ok: true};
  }
  function lfSubPrev(o, nm){
    nm = lfClean(nm);
    if(nm === o.s && !o.bad) return {h: LF_FLW.test(o.s) ? '<i class="lf-er">این نام طبقه است، نه محل جزء</i>' : '<i class="lf-ok">✓ درست است</i>', ok: false, same: true};
    if(nm && LF_FLW.test(nm)) return {h: '<i class="lf-er">نام طبقه جای محل جزء نمی‌نشیند</i>', ok: false};
    return {h: nm ? '<span class="lf-arw">←</span><b>' + esc(nm) + '</b>' : '<i class="lf-er">محل جزء این ردیف‌ها خالی می‌شود</i>', ok: true};
  }
  function lfSubRows(){
    const m = new Map();
    (mt.sub || []).filter(x => x.n > 0).forEach(x => { const o = m.get(x.s) || {s: x.s, n: 0, fl: new Set()}; o.n += x.n; try{ const S = mrSplit(x.z); if(S.ks.length === 1) o.fl.add(S.ks[0]); }catch(e){} m.set(x.s, o); });
    return Array.from(m.values()).map(o => Object.assign(o, {name0: LF_FLW.test(o.s) ? '' : lfClean(o.s), bad: LF_FLW.test(o.s)}));
  }
  function lfHtml(){
    if(typeof mt === 'undefined' || !mt.rows){ try{ mtLoad(); }catch(e){} return '<div class="lf"><div class="phb-empty">در حال خواندن محل‌های گزارش‌ها…</div></div>'; }
    const sub = lf.lv === 's', F = spFloors();
    const L = sub ? lfSubRows() : lfRows();
    const SIM = sub ? lfSims(L, () => '', o => o.name0) : lfSims(L, o => o.f0, o => o.name0);
    const simOf = o => (SIM.get((sub ? '' : o.f0) + '|' + o.name0) || []).slice(0, 3);
    const nNo = sub ? L.filter(o => o.bad).length : L.filter(o => !o.f0).length, nSim = L.filter(o => simOf(o).length).length;
    const SPC = sub ? 's' : 'z', srcOf = o => sub ? o.s : o.z, isNew = o => nmIsNew(SPC, srcOf(o));
    nmSeenInit(SPC, L.map(srcOf));
    const nNew = L.filter(isNew).length;
    if(!lf.f || (lf.f === 'nofl' && !nNo) || (lf.f === 'sim' && !nSim) || (lf.f === 'new' && !nNew)) lf.f = nNew ? 'new' : nNo ? 'nofl' : nSim ? 'sim' : 'all';
    const qq = toEn(lfClean(lf.q)).toLowerCase();
    const V = L.filter(o => lf.f === 'new' ? isNew(o) : lf.f === 'nofl' ? (sub ? o.bad : !o.f0) : lf.f === 'sim' ? simOf(o).length : true)
      .filter(o => !qq || toEn(sub ? o.s : o.z).toLowerCase().indexOf(qq) !== -1)
      /* فیلتر طبقه و مرتب‌سازی */
      .filter(o => !lf.fl || (sub ? (lf.fl === '-' ? !o.fl.size : o.fl.has(lf.fl)) : (lf.fl === '-' ? !o.f0 : o.f0 === lf.fl)))
      .sort(lf.so === 'a' ? (a, b) => (sub ? a.s : a.z).localeCompare(sub ? b.s : b.z, 'fa') : lf.so === 'l' ? (a, b) => a.n - b.n : (a, b) => b.n - a.n);
    const flSel = '<select class="gx-sel" data-lffl="1" data-nons="1" aria-label="طبقه"><option value="">همهٔ طبقات</option>' + F.map(f => '<option value="' + esc(f.key) + '"' + (lf.fl === f.key ? ' selected' : '') + '>' + esc(f.label) + '</option>').join('')
      + '<option value="-"' + (lf.fl === '-' ? ' selected' : '') + '>بی‌طبقه</option>' + (sub ? '' : '<option value="*"' + (lf.fl === '*' ? ' selected' : '') + '>محل‌های همهٔ طبقات</option><option value="none"' + (lf.fl === 'none' ? ' selected' : '') + '>بیرون ساختمان</option><option value="multi"' + (lf.fl === 'multi' ? ' selected' : '') + '>چند طبقه</option>') + '</select>';
    const soSel = '<select class="gx-sel" data-lfso="1" data-nons="1" data-ui="sort" aria-label="مرتب‌سازی"><option value="u"' + (lf.so === 'u' ? ' selected' : '') + '>بیشترین کاربرد</option><option value="l"' + (lf.so === 'l' ? ' selected' : '') + '>کمترین کاربرد</option><option value="a"' + (lf.so === 'a' ? ' selected' : '') + '>الفبایی</option></select>';
    const fOpts = (cur, multi) => '<option value="">طبقه…</option>' + F.map(f => '<option value="' + esc(f.key) + '"' + (f.key === cur ? ' selected' : '') + '>' + esc(f.label) + '</option>').join('')
      + '<option value="*"' + (cur === '*' ? ' selected' : '') + '>همهٔ طبقات</option><option value="none"' + (cur === 'none' ? ' selected' : '') + '>بیرون ساختمان / بدون طبقه</option>'
      + (multi ? '<option value="multi"' + (cur === 'multi' ? ' selected' : '') + '>چند طبقه (همان)</option>' : '');
    const simH = (o, key) => { const S = simOf(o); if(!S.length) return '';
      return '<div class="lf-sm"><span>املای شبیه' + (sub ? '' : ' در همین طبقه') + ':</span>' + S.map(s => '<button type="button" data-lfuse="' + esc(s.v) + '" title="همین املا">' + esc(s.v) + ' <i>' + toFa(s.n) + '</i></button>').join('')
        + '<button type="button" class="lf-dist" data-lfdist="' + esc(JSON.stringify(S.map(s => s.v))) + '" data-lfme="' + esc(o.name0) + '" title="این‌ها جای دیگری هستند؛ دیگر پیشنهاد نشوند">جدا هستند</button></div>'; };
    const row = o => {
      const key = sub ? 's:' + o.s : 'z:' + o.z, c = lfCur(o, sub), P = sub ? lfSubPrev(o, c.nm) : lfPrev(o, c.f, c.nm), ck = lf.sel.has(key);
      const fl = sub ? Array.from(o.fl).slice(0, 3).map(lfFlb).join('، ') : '';
      return '<div class="lf-r' + (ck ? ' ck' : '') + (P.ok ? ' dirty' : '') + (P.same ? ' same' : '') + '" data-lfk="' + esc(key) + '">'
        + '<button type="button" class="lf-ck" data-lfck="1" aria-pressed="' + ck + '" aria-label="انتخاب">' + (ck ? '✓' : '') + '</button>'
        + '<div class="lf-src"><b>' + esc(sub ? o.s : o.z) + (isNew(o) ? '<em class="lf-new">تازه</em>' : '') + '</b><small>' + toFa(o.n) + ' ردیف گزارش' + (sub ? (fl ? ' · ' + esc(fl) : '') : (!o.f0 ? ' · <em>بی‌طبقه</em>' : '')) + (!sub && !o.f0 && o.sg ? ' · پیشنهاد سامانه ' + toFa(Math.round(o.sg.sc * 100)) + '٪' : '') + '</small></div>'
        + (sub ? '' : '<select class="lf-f" data-nons="1" aria-label="طبقه">' + fOpts(c.f, o.f0 === 'multi') + '</select>')
        + '<input type="text" class="lf-n" value="' + esc(c.nm) + '" placeholder="' + (sub ? 'املای درست محل جزء' : 'نام درست محل (بدون طبقه)') + '" data-list="' + esc(sub ? 'zoneList' : slL1List(c.f && c.f !== 'none' && c.f !== '*' && c.f !== 'multi' ? [c.f] : ['ALL'])) + '" autocomplete="off" aria-label="نام درست">'
        + '<div class="lf-to">' + P.h + '</div>'
        + '<button type="button" class="lf-sv" data-lfsave="1"' + (P.ok ? '' : ' disabled') + '>ثبت</button>'
        + simH(o, key) + (isNew(o) ? '<div class="lf-sm lf-nw"><span>بار اول در گزارش‌ها آمده؛ اگر املایش درست است:</span><button type="button" data-lfseen="1">درست است، تأیید</button></div>' : '') + '</div>';
    };
    const chip = (k, t, n) => '<button type="button" class="' + (lf.f === k ? 'on' : '') + '" data-lfflt="' + k + '">' + t + (n != null ? ' <i>' + toFa(n) + '</i>' : '') + '</button>';
    const selN = Array.from(lf.sel).filter(k => k.indexOf(sub ? 's:' : 'z:') === 0).length;
    return '<div class="lf">'
      + '<div class="lf-hd"><div class="lf-tabs" role="tablist"><button type="button" class="' + (sub ? '' : 'on') + '" data-lflv="z">محل‌ها</button><button type="button" class="' + (sub ? 'on' : '') + '" data-lflv="s">محل‌های جزء</button></div>'
      +   '<p>' + (sub ? 'املای محل‌های جزء را یکی کنید. نام طبقه جای محل جزء نمی‌نشیند.' : 'برای هر متن ثبت‌شده طبقه و نام درست را بگذارید و «ثبت» بزنید؛ همهٔ ردیف‌های گزارش در دیتابیس با «طبقه · نام» درست بازنویسی می‌شوند.') + '</p>'
      +   '<div class="lf-all"><span>املای درست در همهٔ صفحه‌ها همین حالا نمایش داده می‌شود؛ برای نوشتن آن روی خود داده‌ها:</span><button type="button" data-lffixall="1">جایگزینی در کل سایت</button></div></div>'
      + '<div class="lf-bar"><div class="lf-flt">' + (nNew || lf.f === 'new' ? chip('new', 'تازه در سایت', nNew) : '') + chip('nofl', sub ? 'نام طبقه به‌جای جزء' : 'بی‌طبقه', nNo) + chip('sim', 'املای شبیه', nSim) + chip('all', 'همه', L.length) + '</div>'
      +   '<div class="gx-tools">' + flSel + soSel + '<label class="lf-q">' + (typeof DC_I !== 'undefined' ? DC_I.search : '') + '<input type="search" data-lfq="1" value="' + esc(lf.q) + '" placeholder="جست‌وجو…" autocomplete="off"></label></div></div>'
      + (lf.f === 'new' && nNew > 1 ? '<div class="lf-nwb"><span>' + toFa(nNew) + ' نام تازه از گزارش‌های پرسنل</span><button type="button" data-lfseenall="1">همهٔ این‌ها درست‌اند</button></div>' : '')
      + (selN ? '<div class="lf-bulk"><b>' + toFa(selN) + ' مورد</b>' + (sub ? '' : '<select class="lf-bf" data-nons="1">' + fOpts('', false).replace('طبقه…', 'طبقهٔ همه…') + '</select>') + '<input type="text" class="lf-bn" placeholder="' + (sub ? 'املای درست برای همه' : 'نام یکسان برای همه (اختیاری)') + '" autocomplete="off"><button type="button" class="lf-sv" data-lfbulk="1">ثبت همه</button><button type="button" class="lf-lnk" data-lfclr="1">لغو انتخاب</button></div>' : '')
      + '<div class="lf-th"><button type="button" class="lf-ck" data-lfall="1" aria-label="انتخاب همه">' + (V.length && V.slice(0, lf.lim).every(o => lf.sel.has((sub ? 's:' + o.s : 'z:' + o.z))) ? '✓' : '') + '</button><span>متن ثبت‌شده</span>' + (sub ? '' : '<span>طبقه</span>') + '<span>نام درست</span><span>نتیجه</span><span></span></div>'
      + '<div class="lf-list' + (sub ? ' sub' : '') + '">' + (V.length ? V.slice(0, lf.lim).map(row).join('') : '<div class="phb-empty">' + (lf.f === 'all' ? 'موردی نیست.' : 'موردی در این فهرست نمانده ✓') + '</div>')
      + (V.length > lf.lim ? '<button type="button" class="lf-more" data-lfmore="1">نمایش بیشتر · ' + toFa(V.length - lf.lim) + ' مورد دیگر</button>' : '') + '</div></div>';
  }
  window.lfHtml = lfHtml;
  const lfRepaint = () => { document.querySelectorAll('.lf:not(.gx)').forEach(el => { const ae = document.activeElement, q = ae && ae.matches && ae.matches('[data-lfq]'); el.outerHTML = lfHtml();
    if(q){ const n = document.querySelector('[data-lfq]'); if(n){ n.focus(); n.setSelectionRange(n.value.length, n.value.length); } } }); };
  window.lfRepaint = lfRepaint;
  const lfFind = key => { const sub = key.indexOf('s:') === 0, v = key.slice(2); return sub ? lfSubRows().find(o => o.s === v) : lfRows().find(o => o.z === v); };
  async function lfSaveOne(key, f, nm){
    const sub = key.indexOf('s:') === 0, o = lfFind(key); if(!o) return false;
    if(sub){
      const P = lfSubPrev(o, nm); if(!P.ok) return false; const to = lfClean(nm);
      const V = (mt.sub || []).filter(x => x.s === o.s);
      for(const x of V){ await supaFetch('activities?subzone=eq.' + encodeURIComponent(x.s) + '&zone=eq.' + encodeURIComponent(x.z), {method: 'PATCH', body: {subzone: to}});
        try{ (allRows || []).forEach(r => { if(zmRight(pick(r,F.zone)) === zmRight(x.z) && zmKey(pick(r,F.sub)) === zmKey(zmRight(x.s, 1))) setCell(r, 'محل جزء', to); }); }catch(e){}
        const y = to && mt.sub.find(z => z !== x && z.z === x.z && z.s === to); if(y){ y.n += x.n; x.n = 0; } else if(to) x.s = to; else x.n = 0; }
      mt.sub = mt.sub.filter(x => x.n > 0); lf.ed.delete(key); return true;
    }
    const t = lfTo(o, f, nm); if(t.err) throw new Error(t.err);
    if(t.v !== o.z) await zmRewrite(o.z, t.v);
    if(f === 'none'){ const ks = Array.from(new Set([zmKey(o.z), zmKey(t.v)])); await listsPut(ks.map(k => ({kind: ZM_NOFL_KIND, value: k})), 'merge'); zmLocAdd(ZM_NOFL_KIND, ks); ks.forEach(k => ZM_NOFL.add(k)); }
    if(f === '*'){ zmFloorPairs = zmFloorPairs.filter(x => zmKey(x.z) !== zmKey(t.v) && zmKey(x.z) !== zmKey(o.z)).concat([{z: t.v, f: spFloors().map(x => x.key).join(',')}]); await zmSaveFloor(); }
    await zmSaveAlias(); lf.ed.delete(key); return true;
  }
  /* ۸۸۸: جایگزینی املای درست در کل سایت — همهٔ جدول‌هایی که محل دارند خوانده می‌شوند و هر متنی که با املای درستش
     (تطبیق ثبت‌شده یا نام فضا در «فضاها و واحدها») فرق دارد فهرست می‌شود؛ با تأیید ادمین همان ردیف‌ها بازنویسی می‌شوند. */
  const ZM_TB = [['activities', 'zone', 'گزارش روزانه'], ['activities', 'subzone', 'محل جزء گزارش‌ها'], ['issues', 'zone', 'موانع'], ['machines', 'zone', 'ماشین‌آلات'], ['machines', 'subzone', 'محل جزء ماشین‌آلات'], ['tasks', 'position', 'فعالیت‌ها'], ['designs', 'zone', 'اسناد طراحی']];
  const zmAll = {L: null, busy: false, t: 0};
  async function zmScanAll(){
    const M = new Map();
    for(const [tb, col, lb] of ZM_TB){
      try{ for(let off = 0; off < 60000; off += 1000){
          const R = await supaFetch(tb + '?select=id,' + col + '&' + col + '=not.is.null&order=id.asc&limit=1000&offset=' + off, {prefer: 'return=representation'});
          if(!Array.isArray(R) || !R.length) break;
          R.forEach(r => { const v = String(r[col] == null ? '' : r[col]); if(!v.trim()) return; const to = zmRight(v, col === 'subzone'); if(!to || to === v) return;
            const k = tb + '|' + col + '|' + v, o = M.get(k) || {tb, col, lb, from: v, to, n: 0}; o.n++; M.set(k, o); });
          if(R.length < 1000) break; } }catch(e){ /* ستون یا جدولی که در این پایگاه نیست */ }
    }
    zmAll.L = Array.from(M.values()).sort((a, b) => b.n - a.n); zmAll.t = Date.now(); return zmAll.L;
  }
  async function zmFixAll(btn){
    if(zmAll.busy) return; zmAll.busy = true; const t0 = btn.textContent; btn.disabled = true; btn.textContent = 'در حال بررسی…';
    try{
      const L = await zmScanAll();
      if(!L.length){ showDialog('ok', 'همه‌جا یکدست است', 'هیچ ردیفی با املای نادرست یا تطبیق‌شده در سایت نمانده است.'); return; }
      const n = L.reduce((a, x) => a + x.n, 0), W = new Map(); L.forEach(x => W.set(x.lb, (W.get(x.lb) || 0) + x.n));
      const ok = await askConfirm('جایگزینی در کل سایت', toFa(n) + ' ردیف با املای درست بازنویسی می‌شود:\n' + Array.from(W.entries()).map(([k, c]) => '• ' + k + ': ' + toFa(c)).join('\n') + '\n\nنمونه: ' + L.slice(0, 4).map(x => '«' + x.from + '» ← «' + x.to + '»').join('، ') + '\n\nاین کار برگشت‌پذیر نیست.', 'جایگزین کن');
      if(!ok) return; let i = 0, bad = 0;
      for(const x of L){ btn.textContent = toFa(++i) + ' از ' + toFa(L.length); try{ await supaFetch(x.tb + '?' + x.col + '=eq.' + encodeURIComponent(x.from), {method: 'PATCH', body: {[x.col]: x.to}}); }catch(e){ bad += x.n; } }
      zmAll.L = null; zmState.rows = null; mt.rows = null; try{ ctrNamesChanged(); }catch(e){} lfAfter('');
      showDialog(bad ? 'warn' : 'ok', bad ? 'بخشی ثبت نشد' : 'در کل سایت جایگزین شد', toFa(n - bad) + ' ردیف با املای درست نوشته شد.' + (bad ? ' ' + toFa(bad) + ' ردیف ثبت نشد؛ دوباره بزنید.' : ''));
    }catch(e){ showDialog('err', 'ثبت نشد', friendlyErr(e)); }
    finally{ zmAll.busy = false; btn.disabled = false; btn.textContent = t0; }
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-lffixall]'); if(!b) return; e.preventDefault(); e.stopImmediatePropagation(); let ok = false; try{ ok = isAdminUser() || can('db.edit'); }catch(er){} if(ok) zmFixAll(b); }, true);
  const lfAfter = msg => { try{ clearNetCache(); ctrInvalidate(); }catch(e){} lfRepaint(); if(msg) try{ shrToast(msg); }catch(e){} };
  document.addEventListener('input', e => {
    const t = e.target; if(!t.closest || !t.closest('.lf')) return;
    if(t.matches('[data-lfq]')){ lf.q = t.value; lf.lim = 80; clearTimeout(lfRepaint.__t); lfRepaint.__t = setTimeout(lfRepaint, 220); return; }
    if(t.matches('.lf-n')) lfLive(t.closest('.lf-r'));
  });
  document.addEventListener('change', e => { const t = e.target; if(t.matches && t.matches('.lf:not(.gx) [data-lffl]')){ lf.fl = t.value; lf.lim = 80; if(lf.fl && lf.fl !== '-' && lf.f === 'nofl') lf.f = 'all'; lfRepaint(); return; }
    if(t.matches && t.matches('.lf:not(.gx) [data-lfso]')){ lf.so = t.value; lfRepaint(); return; }
    if(t.matches && t.matches('.lf .lf-f')){ const r = t.closest('.lf-r'), n = r.querySelector('.lf-n'), f = t.value; if(n) n.setAttribute('data-list', slL1List(f && f !== 'none' && f !== '*' && f !== 'multi' ? [f] : ['ALL'])); lfLive(r); } });
  function lfLive(r){
    if(!r || !r.dataset.lfk) return; const key = r.dataset.lfk, sub = key.indexOf('s:') === 0, o = lfFind(key); if(!o) return;
    const fs = r.querySelector('.lf-f'), n = r.querySelector('.lf-n'), d = {n: n.value}; if(fs) d.f = fs.value; lf.ed.set(key, d);
    const P = sub ? lfSubPrev(o, n.value) : lfPrev(o, d.f, n.value);
    r.querySelector('.lf-to').innerHTML = P.h; r.querySelector('[data-lfsave]').disabled = !P.ok; r.classList.toggle('dirty', P.ok); r.classList.toggle('same', !!P.same);
  }
  document.addEventListener('keydown', e => { if(e.key !== 'Enter') return; const t = e.target; if(!t.matches || !t.matches('.lf:not(.gx) .lf-n')) return; e.preventDefault(); const b = t.closest('.lf-r').querySelector('[data-lfsave]'); if(b && !b.disabled) b.click(); });
  document.addEventListener('click', async e => {
    const t = e.target; if(!t.closest) return; const box = t.closest('.lf'); if(!box) return;
    const b = t.closest('[data-lflv], [data-lfflt], [data-lfck], [data-lfall], [data-lfsave], [data-lfuse], [data-lfdist], [data-lfbulk], [data-lfclr], [data-lfmore], [data-lfseen], [data-lfseenall]'); if(!b) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const sub = lf.lv === 's';
    if(b.dataset.lfseenall){ const SPC = sub ? 's' : 'z'; b.disabled = true;
      try{ await nmSeenAdd((sub ? lfSubRows().map(o => o.s) : lfRows().map(o => o.z)).filter(v => nmIsNew(SPC, v)).map(v => nmSeenKey(SPC, v))); lfAfter('تأیید شد'); }catch(er){ b.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(er)); } return; }
    if(b.dataset.lfseen){ const k0 = b.closest('.lf-r').dataset.lfk; b.disabled = true;
      try{ await nmSeenAdd([nmSeenKey(k0.slice(0, 1), k0.slice(2))]); lfAfter('تأیید شد'); }catch(er){ b.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(er)); } return; }
    if(b.dataset.lflv){ lf.lv = b.dataset.lflv; lf.f = ''; lf.fl = ''; lf.lim = 80; lfRepaint(); return; }
    if(b.dataset.lfflt){ lf.f = b.dataset.lfflt; lf.lim = 80; lfRepaint(); return; }
    if(b.dataset.lfmore){ lf.lim += 80; lfRepaint(); return; }
    if(b.dataset.lfclr){ Array.from(lf.sel).forEach(k => { if(k.indexOf(sub ? 's:' : 'z:') === 0) lf.sel.delete(k); }); lfRepaint(); return; }
    if(b.dataset.lfall){ const R = Array.from(box.querySelectorAll('.lf-r')).map(r => r.dataset.lfk), all = R.every(k => lf.sel.has(k)); R.forEach(k => all ? lf.sel.delete(k) : lf.sel.add(k)); lfRepaint(); return; }
    const r = b.closest('.lf-r');
    if(b.dataset.lfck){ const k = r.dataset.lfk; lf.sel.has(k) ? lf.sel.delete(k) : lf.sel.add(k); lfRepaint(); return; }
    if(b.dataset.lfuse != null){ const n = r.querySelector('.lf-n'); n.value = b.dataset.lfuse; lfLive(r); n.focus(); return; }
    if(b.dataset.lfdist){ let A = []; try{ A = JSON.parse(b.dataset.lfdist); }catch(er){} const me = b.dataset.lfme;
      try{ const vals = A.map(v => zmKey(me) + ZM_SEP + zmKey(v)); await listsPut(vals.map(v => ({kind: ZM_DIST_KIND, value: v})), 'merge'); zmLocAdd(ZM_DIST_KIND, vals); A.forEach(v => ZM_DIST.add(zmPairKey(me, v))); }
      catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); return; }
      lfAfter('جدا ماندند؛ دیگر پیشنهاد نمی‌شوند'); return; }
    if(b.dataset.lfsave){ const fs = r.querySelector('.lf-f'), n = r.querySelector('.lf-n'); b.disabled = true; b.textContent = '…';
      if(sub && !lfClean(n.value) && !(await askConfirm('خالی کردن محل جزء', 'محل جزء «' + r.dataset.lfk.slice(2) + '» از ردیف‌های گزارش برداشته شود؟', 'خالی کن'))){ b.disabled = false; b.textContent = 'ثبت'; return; }
      try{ await lfSaveOne(r.dataset.lfk, fs ? fs.value : '', n.value); try{ const k0 = r.dataset.lfk, sp0 = k0.slice(0, 1); const tv = sp0 === 's' ? lfClean(n.value) : ((lfTo({z: k0.slice(2), fp: ''}, fs ? fs.value : '', n.value) || {}).v || ''); await nmSeenAdd([nmSeenKey(sp0, k0.slice(2)), tv ? nmSeenKey(sp0, tv) : '']); }catch(er2){} lfAfter('اصلاح شد و در گزارش‌ها نوشته شد'); }
      catch(er){ b.disabled = false; b.textContent = 'ثبت'; showDialog('err', 'ثبت نشد', friendlyErr(er)); } return; }
    if(b.dataset.lfbulk){
      const K = Array.from(lf.sel).filter(k => k.indexOf(sub ? 's:' : 'z:') === 0), bf = (box.querySelector('.lf-bf') || {}).value || '', bn = lfClean((box.querySelector('.lf-bn') || {}).value || '');
      if(sub && !bn){ showDialog('warn', 'املای درست', 'املای درستی را که همه با آن یکی شوند بنویسید.'); return; }
      if(!sub && !bf && !bn){ showDialog('warn', 'چه چیزی ثبت شود؟', 'طبقه یا نام یکسان را برای موارد انتخاب‌شده تعیین کنید.'); return; }
      if(!(await askConfirm('ثبت گروهی', toFa(K.length) + ' مورد' + (bf ? ' به «' + (bf === '*' ? 'همهٔ طبقات' : bf === 'none' ? 'بیرون ساختمان' : lfFlb(bf)) + '»' : '') + (bn ? ' با نام «' + bn + '»' : '') + ' اصلاح و در گزارش‌ها بازنویسی شوند؟', 'ثبت همه'))) return;
      b.disabled = true; let ok = 0, bad = 0;
      for(const k of K){ const o = lfFind(k); if(!o){ lf.sel.delete(k); continue; } const c = lfCur(o, sub);
        try{ const r2 = await lfSaveOne(k, bf || c.f, bn || c.nm); if(r2 !== false) ok++; lf.sel.delete(k); }catch(er){ bad++; } }
      lfAfter(toFa(ok) + ' مورد اصلاح شد' + (bad ? ' · ' + toFa(bad) + ' مورد طبقه یا نام درست نداشت' : '')); return; }
  }, true);
  /* ====== نام‌ها، رشته‌ها و تخصص‌ها — همان الگوی یکجای «اصلاح محل‌ها» ======
     هر ردیف = یک نوشته؛ «املای درست» را بنویسید ← پیش‌نمایش (تغییر نام / یکی شدن با موجود) ← «ثبت».
     املاهای شبیه زیر همان ردیف (یک کلیک = همان املا)، «جدا هستند»، فیلتر و مرتب‌سازی، انتخاب گروهی. */
  const gx = {q: {}, f: {}, ty: {}, so: {}, sel: new Set(), ed: new Map(), lim: {}};
  const gxClean = v => String(v == null ? '' : v).replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/\s+/g, ' ').trim();
  const gxNorm = v => gxClean(v).replace(/[‌\s]+/g, '').toLowerCase();
  function gxData(k){
    const A = GM[k], I = A.items(); if(!I) return null;
    const D = A.dupes() || [], S = new Map();
    const add = (a, b, sim) => { const L = S.get(a.n) || []; if(!L.some(x => x.n === b.n)) L.push({n: b.n, u: b.u || 0, sim: sim || 0}); S.set(a.n, L); };
    D.forEach(p => { add(p.a, p.b, p.sim); add(p.b, p.a, p.sim); });
    S.forEach(L => L.sort((x, y) => y.u - x.u));
    return {A, I, S};
  }
  function gxPrev(k, o, v, I){
    v = gxClean(v);
    if(!v) return {h: '<i class="lf-er">املای درست را بنویسید</i>', ok: false};
    if(v === o.n) return {h: '<i class="lf-ok">✓ درست است</i>', ok: false, same: true};
    const ex = I.find(x => x.n !== o.n && (x.n === v || gxNorm(x.n) === gxNorm(v)));
    if(ex) return {h: '<span class="lf-arw">←</span><b>' + esc(ex.n) + '</b><small>یکی می‌شود با موجود' + (ex.u ? ' · ' + toFa(ex.u) + ' کاربرد' : '') + '</small>', ok: true, to: ex.n};
    return {h: '<span class="lf-arw">←</span><b>' + esc(v) + '</b><small>املای تازه</small>', ok: true, to: v};
  }
  function gxHtml(k){
    const X = gxData(k); if(!X) return '<div class="lf gx"><div class="phb-empty">در حال خواندن…</div></div>';
    const {A, I, S} = X, f0 = gx.f[k], qq = toEn(gxClean(gx.q[k] || '')).toLowerCase(), ty = gx.ty[k] || '', so = gx.so[k] || 'u', lim = gx.lim[k] || 80;
    const nSim = I.filter(o => S.has(o.n)).length, nNo = I.filter(o => !o.u).length;
    /* ۸۸۵: نام‌هایی که بار اول در سایت آمده‌اند */
    const SPC = 'g' + k, isNew = o => nmIsNew(SPC, o.n); nmSeenInit(SPC, I.map(o => o.n));
    const nNew = I.filter(isNew).length;
    const f = f0 && (f0 !== 'sim' || nSim) && (f0 !== 'nouse' || nNo) && (f0 !== 'new' || nNew) ? f0 : (nNew ? 'new' : nSim ? 'sim' : 'all');
    const TY = k === 'names' ? Array.from(new Set(I.map(o => o.ty).filter(Boolean))) : [];
    let V = I.filter(o => f === 'new' ? isNew(o) : f === 'sim' ? S.has(o.n) : f === 'nouse' ? !o.u : true)
      .filter(o => !ty || o.ty === ty).filter(o => !qq || toEn(o.n).toLowerCase().indexOf(qq) !== -1);
    V = V.sort(so === 'a' ? (a, b) => a.n.localeCompare(b.n, 'fa') : so === 'l' ? (a, b) => a.u - b.u || a.n.localeCompare(b.n, 'fa') : (a, b) => b.u - a.u || a.n.localeCompare(b.n, 'fa'));
    const selN = Array.from(gx.sel).filter(v => v.indexOf(k + ':') === 0).length;
    const row = o => {
      const key = k + ':' + o.n, ck = gx.sel.has(key), d = gx.ed.get(key), v = d != null ? d : o.n, P = gxPrev(k, o, v, I), Sm = (S.get(o.n) || []).slice(0, 4);
      return '<div class="lf-r' + (ck ? ' ck' : '') + (P.ok ? ' dirty' : '') + '" data-gxk="' + esc(o.n) + '">'
        + '<button type="button" class="lf-ck" data-gxck="1" aria-pressed="' + ck + '" aria-label="انتخاب">' + (ck ? '✓' : '') + '</button>'
        + '<div class="lf-src"><b>' + esc(o.n) + (isNew(o) ? '<em class="lf-new">تازه</em>' : '') + '</b><small>' + esc(o.d || (o.u ? toFa(o.u) + ' کاربرد' : 'بی‌کاربرد')) + '</small>'
        +   '<span class="gx-ta">' + (A.open ? '<button type="button" data-gxfile="1">' + esc(A.openT || 'پرونده') + '</button>' : '') + (A.noDel ? '' : '<button type="button" class="dng" data-gxdel="1">حذف</button>') + '</span></div>'
        + '<input type="text" class="lf-n" value="' + esc(v) + '" placeholder="' + esc(A.ph) + '" list="gxL-' + k + '" autocomplete="off" aria-label="املای درست">'
        + '<div class="lf-to">' + P.h + '</div>'
        + '<button type="button" class="lf-sv" data-gxsave="1"' + (P.ok ? '' : ' disabled') + '>ثبت</button>'
        + (Sm.length ? '<div class="lf-sm"><span>املای شبیه:</span>' + Sm.map(s => '<button type="button" data-gxuse="' + esc(s.n) + '" title="یکی کردن با همین">' + esc(s.n) + ' <i>' + toFa(s.u) + '</i></button>').join('')
          + '<button type="button" class="lf-dist" data-gxdist="' + esc(JSON.stringify(Sm.map(s => s.n))) + '" title="این‌ها متفاوت‌اند؛ دیگر پیشنهاد نشوند">جدا هستند</button>'
          + (k === 'names' && A.link ? '<button type="button" class="lf-dist" data-gxlink="' + esc(Sm[0].n) + '" title="هر دو املا می‌مانند و یک طرف شمرده می‌شوند">هر دو بماند</button>' : '') + '</div>' : '')
        + (isNew(o) ? '<div class="lf-sm lf-nw"><span>بار اول در سایت آمده؛ اگر املایش درست است:</span><button type="button" data-gxseen="1">درست است، تأیید</button></div>' : '')
        + '</div>';
    };
    const chip = (c, t, n) => '<button type="button" class="' + (f === c ? 'on' : '') + '" data-gxflt="' + c + '">' + t + ' <i>' + toFa(n) + '</i></button>';
    return '<div class="lf gx" data-gx="' + k + '">'
      + '<div class="lf-hd"><p>' + 'املای درست هر ' + esc(A.t) + ' را بنویسید و «ثبت» بزنید؛ اگر با ' + esc(A.t) + ' دیگری یکی شود، همهٔ گزارش‌ها، پرونده‌ها و فهرست‌ها به همان منتقل می‌شوند.' + '</p>'
      +   (A.tool ? '<button type="button" class="mini" ' + A.tool[1] + '>' + esc(A.tool[0]) + '</button>' : '') + '</div>'
      + '<div class="lf-bar"><div class="lf-flt">' + (nNew || f === 'new' ? chip('new', 'تازه در سایت', nNew) : '') + chip('sim', 'املای شبیه', nSim) + chip('nouse', 'بی‌کاربرد', nNo) + chip('all', 'همه', I.length) + '</div>'
      +   '<div class="gx-tools">' + (TY.length > 1 ? '<select class="gx-sel" data-gxty="1" data-nons="1" aria-label="نوع"><option value="">همهٔ انواع</option>' + TY.map(t => '<option' + (t === ty ? ' selected' : '') + '>' + esc(t) + '</option>').join('') + '</select>' : '')
      +   '<select class="gx-sel" data-gxso="1" data-nons="1" data-ui="sort" aria-label="مرتب‌سازی"><option value="u"' + (so === 'u' ? ' selected' : '') + '>بیشترین کاربرد</option><option value="l"' + (so === 'l' ? ' selected' : '') + '>کمترین کاربرد</option><option value="a"' + (so === 'a' ? ' selected' : '') + '>الفبایی</option></select>'
      +   '<label class="lf-q">' + (typeof DC_I !== 'undefined' ? DC_I.search : '') + '<input type="search" data-gxq="1" value="' + esc(gx.q[k] || '') + '" placeholder="جست‌وجوی ' + esc(A.t) + '…" autocomplete="off"></label></div></div>'
      + (f === 'new' && nNew > 1 ? '<div class="lf-nwb"><span>' + toFa(nNew) + ' ' + esc(A.t) + ' تازه در سایت</span><button type="button" data-gxseenall="1">همهٔ این‌ها درست‌اند</button></div>' : '')
      + (selN ? '<div class="lf-bulk"><b>' + toFa(selN) + ' مورد</b><input type="text" class="lf-bn" list="gxL-' + k + '" placeholder="یکی کردن همه در… (' + esc(A.t) + ' درست)" autocomplete="off"><button type="button" class="lf-sv" data-gxbulk="merge">یکی کن</button>' + (A.noDel ? '' : '<button type="button" class="lf-sv dng" data-gxbulk="del">حذف</button>') + '<button type="button" class="lf-lnk" data-gxbulk="clr">لغو انتخاب</button></div>' : '')
      + '<div class="lf-th gx-th"><button type="button" class="lf-ck" data-gxall="1" aria-label="انتخاب همه">' + (V.length && V.slice(0, lim).every(o => gx.sel.has(k + ':' + o.n)) ? '✓' : '') + '</button><span>' + esc(A.t) + ' ثبت‌شده</span><span>املای درست</span><span>نتیجه</span><span></span></div>'
      + '<div class="lf-list sub">' + (V.length ? V.slice(0, lim).map(row).join('') : '<div class="phb-empty">' + (f === 'all' && !qq ? 'موردی نیست.' : 'موردی در این فهرست نمانده ✓') + '</div>')
      + (V.length > lim ? '<button type="button" class="lf-more" data-gxmore="1">نمایش بیشتر · ' + toFa(V.length - lim) + ' مورد دیگر</button>' : '') + '</div>'
      + '<datalist id="gxL-' + k + '">' + I.map(o => '<option value="' + esc(o.n) + '">').join('') + '</datalist></div>';
  }
  window.gxHtml = gxHtml;
  const gxRepaint = () => { const ae = document.activeElement, q = ae && ae.matches && ae.matches('[data-gxq]');
    document.querySelectorAll('.lf.gx').forEach(el => { try{ el.outerHTML = gxHtml(el.dataset.gx); }catch(e){} });
    if(q){ const n = document.querySelector('[data-gxq]'); if(n){ n.focus(); n.setSelectionRange(n.value.length, n.value.length); } } };
  const gxLive = r => { const box = r.closest('.gx'), k = box.dataset.gx, X = gxData(k); if(!X) return; const o = X.I.find(x => x.n === r.dataset.gxk) || {n: r.dataset.gxk, u: 0};
    const v = r.querySelector('.lf-n').value; gx.ed.set(k + ':' + o.n, v); const P = gxPrev(k, o, v, X.I);
    r.querySelector('.lf-to').innerHTML = P.h; r.querySelector('[data-gxsave]').disabled = !P.ok; r.classList.toggle('dirty', P.ok); };
  document.addEventListener('input', e => { const t = e.target; if(!t.closest || !t.closest('.gx')) return;
    if(t.matches('[data-gxq]')){ const k = t.closest('.gx').dataset.gx; gx.q[k] = t.value; gx.lim[k] = 80; clearTimeout(gxRepaint.__t); gxRepaint.__t = setTimeout(gxRepaint, 220); return; }
    if(t.matches('.lf-n')) gxLive(t.closest('.lf-r')); });
  document.addEventListener('change', e => { const t = e.target; if(!t.closest || !t.closest('.gx')) return; const k = t.closest('.gx').dataset.gx;
    if(t.matches('[data-gxty]')){ gx.ty[k] = t.value; gx.lim[k] = 80; gxRepaint(); }
    if(t.matches('[data-gxso]')){ gx.so[k] = t.value; gxRepaint(); } });
  document.addEventListener('keydown', e => { if(e.key !== 'Enter') return; const t = e.target; if(!t.matches || !t.matches('.gx .lf-n')) return; e.preventDefault(); const b = t.closest('.lf-r').querySelector('[data-gxsave]'); if(b && !b.disabled) b.click(); });
  document.addEventListener('click', async e => {
    const t = e.target; if(!t.closest) return; const box = t.closest('.gx'); if(!box) return; const k = box.dataset.gx, A = GM[k]; if(!A) return;
    const b = t.closest('[data-gxflt], [data-gxck], [data-gxall], [data-gxsave], [data-gxuse], [data-gxdist], [data-gxlink], [data-gxdel], [data-gxfile], [data-gxbulk], [data-gxmore], [data-gxseen], [data-gxseenall]'); if(!b) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if(b.dataset.gxseenall){ b.disabled = true; try{ await nmSeenAdd((A.items() || []).filter(o => nmIsNew('g' + k, o.n)).map(o => nmSeenKey('g' + k, o.n))); gxRepaint(); shrToast('تأیید شد'); }catch(er){ b.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(er)); } return; }
    if(b.dataset.gxseen){ const n0 = b.closest('.lf-r').dataset.gxk; b.disabled = true; try{ await nmSeenAdd([nmSeenKey('g' + k, n0)]); gxRepaint(); shrToast('تأیید شد'); }catch(er){ b.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(er)); } return; }
    const after = msg => { clearNetCache(); try{ ctrInvalidate(); }catch(er){} if(msg) try{ shrToast(msg); }catch(er){} try{ ctcRepaint(); }catch(er){ gxRepaint(); } };
    const run = async (fn, msg) => { b.disabled = true; try{ const r = await fn(); if(r !== false) return after(msg); }catch(err){ showDialog('err', 'انجام نشد', friendlyErr(err)); } b.disabled = false; };
    if(b.dataset.gxflt){ gx.f[k] = b.dataset.gxflt; gx.lim[k] = 80; gxRepaint(); return; }
    if(b.dataset.gxmore){ gx.lim[k] = (gx.lim[k] || 80) + 80; gxRepaint(); return; }
    if(b.dataset.gxall){ const R = Array.from(box.querySelectorAll('.lf-r')).map(r => k + ':' + r.dataset.gxk), all = R.every(v => gx.sel.has(v)); R.forEach(v => all ? gx.sel.delete(v) : gx.sel.add(v)); gxRepaint(); return; }
    if(b.dataset.gxbulk){ const sel = Array.from(gx.sel).filter(v => v.indexOf(k + ':') === 0).map(v => v.slice(k.length + 1));
      if(b.dataset.gxbulk === 'clr'){ sel.forEach(n => gx.sel.delete(k + ':' + n)); gxRepaint(); return; }
      const v = gxClean((box.querySelector('.lf-bn') || {}).value || '');
      if(b.dataset.gxbulk === 'merge' && !v){ showDialog('warn', 'یکی کردن', 'نام درستی را که همه در آن یکی شوند بنویسید.'); return; }
      if(!(await askConfirm(b.dataset.gxbulk === 'merge' ? 'یکی کردن گروهی' : 'حذف گروهی', toFa(sel.length) + ' ' + A.t + ' (' + sel.slice(0, 8).join('، ') + (sel.length > 8 ? '، …' : '') + ')' + (b.dataset.gxbulk === 'merge' ? ' در «' + v + '» یکی' : ' حذف') + ' شوند؟', 'ادامه'))) return;
      b.disabled = true; let ok = 0; const items = A.items() || [];
      for(const n of sel){ if(n === v) continue; try{ const r = b.dataset.gxbulk === 'merge' ? await A.merge(n, v, true) : await A.remove(n, '', items.find(o => o.n === n) || {n, u: 0}); if(r !== false){ ok++; gx.sel.delete(k + ':' + n); gx.ed.delete(k + ':' + n); } }catch(err){ showDialog('err', 'انجام نشد', friendlyErr(err)); break; } }
      return after(toFa(ok) + ' مورد انجام شد'); }
    const r = b.closest('.lf-r'); if(!r) return; const n = r.dataset.gxk;
    if(b.dataset.gxck){ const v = k + ':' + n; gx.sel.has(v) ? gx.sel.delete(v) : gx.sel.add(v); gxRepaint(); return; }
    if(b.dataset.gxuse != null){ const i = r.querySelector('.lf-n'); i.value = b.dataset.gxuse; gxLive(r); i.focus(); return; }
    if(b.dataset.gxfile){ try{ A.open && A.open(n); }catch(er){} return; }
    if(b.dataset.gxdist){ let L = []; try{ L = JSON.parse(b.dataset.gxdist); }catch(er){} return run(async () => { for(const x of L) await A.distinct(n, x); }, 'جدا ماندند؛ دیگر پیشنهاد نمی‌شوند'); }
    if(b.dataset.gxlink){ return run(() => A.link(n, b.dataset.gxlink, n), 'هر دو املا ماندند و یک طرف شمرده می‌شوند'); }
    if(b.dataset.gxdel){ const items = A.items() || []; return run(async () => { const x = await A.remove(n, '', items.find(o => o.n === n) || {n, u: 0}); if(x !== false) gx.ed.delete(k + ':' + n); return x; }, '«' + n + '» حذف شد'); }
    if(b.dataset.gxsave){ const X = gxData(k), o = X.I.find(x => x.n === n) || {n, u: 0}, P = gxPrev(k, o, r.querySelector('.lf-n').value, X.I); if(!P.ok) return;
      return run(async () => { const x = await A.merge(n, P.to, true); if(x !== false){ gx.ed.delete(k + ':' + n); try{ await nmSeenAdd([nmSeenKey('g' + k, n), nmSeenKey('g' + k, P.to)]); }catch(er2){} } return x; }, '«' + n + '» ← «' + P.to + '»'); }
  }, true);
  window.gmHtml = gmHtml;
  const gmRepaint = () => { try{ ctcRepaint(); }catch(e){} };
  document.addEventListener('input', e => { const i = e.target; if(!i.matches || !i.matches('[data-gmq]')) return; gm.q[i.dataset.gmq] = i.value; gm.lim = 60; clearTimeout(gmRepaint.__t); gmRepaint.__t = setTimeout(() => { ctcRepaint(); const n = document.querySelector('[data-gmq="' + i.dataset.gmq + '"]'); if(n){ n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 220); });
  document.addEventListener('click', async e => {
    const t = e.target; if(!t.closest) return; const box = t.closest('.gm'); if(!box) return; const k = box.dataset.gm, A = GM[k]; if(!A) return;
    const b = t.closest('[data-gmoth], [data-gmfloor], [data-gmkeep], [data-gmno], [data-gmlink], [data-gmlinkto], [data-gmopen], [data-gmck], [data-gmren], [data-gmdel], [data-gmfile], [data-gmbulk], [data-gmmore]'); if(!b) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const items = () => A.items() || [], itemOf = n => items().find(o => o.n === n) || {n, u: 0};
    const run = async (fn, msg) => { b.disabled = true; try{ const r = await fn(); if(r !== false){ clearNetCache(); try{ ctrInvalidate(); }catch(er){} if(msg) try{ shrToast(msg); }catch(er){} } }catch(err){ showDialog('err', 'انجام نشد', friendlyErr(err)); } b.disabled = false; gmRepaint(); };
    if(b.dataset.gmfloor){ let v = b.dataset.v; if(!v){ const se = b.closest('.gm-fq').querySelector('.gm-fsel'); v = se ? se.value : ''; }
      if(!v){ showDialog('warn', 'طبقه', 'طبقه را از فهرست انتخاب کنید.'); return; }
      const fnI = b.closest('.gm-fq') && b.closest('.gm-fq').querySelector('.gm-fn'); const nm = fnI ? fnI.value : '';
      return run(() => A.setFloor(b.dataset.gmfloor, v, nm), 'طبقهٔ «' + b.dataset.gmfloor + '» ثبت شد و ردیف‌ها اصلاح شدند'); }
    if(b.dataset.gmoth){ const w = b.closest('.gm-oth'), bx = w.querySelector('.gm-otb'); bx.hidden = false; b.hidden = true; const i = bx.querySelector('input'); if(i) i.focus(); return; }
    if(b.dataset.gmmore){ gm.lim = (gm.lim || 60) + 60; gmRepaint(); return; }
    if(b.dataset.gmck != null){ const v = k + ':' + b.dataset.gmck; gm.sel.has(v) ? gm.sel.delete(v) : gm.sel.add(v); gmRepaint(); return; }
    if(b.dataset.gmopen != null){ const v = b.dataset.gmopen ? k + ':' + b.dataset.gmopen : ''; gm.open = gm.open === v ? '' : v; gmRepaint(); return; }
    if(b.dataset.gmfile){ A.open && A.open(b.dataset.gmfile); return; }
    if(b.dataset.gmkeep){ const lbOf = n => { const P = gmLocId(n); return P ? P.v : n; }; return run(() => A.merge(b.dataset.gmdrop, b.dataset.gmkeep), '«' + lbOf(b.dataset.gmdrop) + '» با «' + lbOf(b.dataset.gmkeep) + '» جایگزین شد'); }
    if(b.dataset.gmno){ return run(() => A.distinct(b.dataset.gmno, b.dataset.b), 'جدا ماندند؛ دیگر پیشنهاد نمی‌شوند'); }
    if(b.dataset.gmlink){ return run(() => A.link(b.dataset.gmlink, b.dataset.b, b.dataset.gmlink), 'هر دو املا ماندند و یک طرف شمرده می‌شوند'); }
    if(b.dataset.gmlinkto){ let to = b.dataset.to; if(!to){ const w = b.closest('.gm-oth'), i = w && w.querySelector('.gm-oi'), fsl = w && w.querySelector('.gm-of'); to = String((i || {}).value || '').replace(/\s+/g, ' ').trim();
        if(fsl){ const fv = fsl.value; if(!fv){ showDialog('warn', 'طبقه', 'اول طبقه را انتخاب کنید؛ محل بدون طبقه ثبت نمی‌شود.'); return; }
          if(fv === 'none' || fv === '*') return run(() => A.setFloor(b.dataset.gmlinkto, fv, to), '«' + b.dataset.gmlinkto + '» ثبت شد');
          to = slCompose([fv], to); } }
      if(!to){ showDialog('warn', 'جای درست', 'محل یا فضای درست را بنویسید یا از فهرست انتخاب کنید.'); return; }
      return run(() => A.link(b.dataset.gmlinkto, to), '«' + b.dataset.gmlinkto + '» به «' + to + '» وصل شد'); }
    if(b.dataset.gmren){ const n = b.dataset.gmren, v = String((b.closest('.gm-ed').querySelector('.gm-in') || {}).value || '').replace(/\s+/g, ' ').trim();
      if(!v || v === n){ showDialog('warn', 'جایگزین', 'موردی را که جای «' + n + '» می‌نشیند بنویسید یا از فهرست انتخاب کنید.'); return; }
      gm.open = ''; return run(() => A.merge(n, v), '«' + n + '» → «' + v + '»'); }
    if(b.dataset.gmdel){ const n = b.dataset.gmdel; gm.open = ''; return run(() => A.remove(n, '', itemOf(n)), '«' + n + '» حذف شد'); }
    if(b.dataset.gmbulk){ const sel = Array.from(gm.sel).filter(v => v.indexOf(k + ':') === 0).map(v => v.slice(k.length + 1));
      if(b.dataset.gmbulk === 'clr'){ sel.forEach(n => gm.sel.delete(k + ':' + n)); gmRepaint(); return; }
      const v = String((box.querySelector('.gm-bi') || {}).value || '').replace(/\s+/g, ' ').trim();
      if(b.dataset.gmbulk === 'merge' && !v){ showDialog('warn', 'یکی کردن', 'نام درستی را که همه در آن یکی شوند بنویسید.'); return; }
      if(!(await askConfirm(b.dataset.gmbulk === 'merge' ? 'یکی کردن گروهی' : 'حذف گروهی', toFa(sel.length) + ' ' + A.t + ' (' + sel.slice(0, 8).join('، ') + (sel.length > 8 ? '، …' : '') + ')' + (v ? ' در «' + v + '» یکی' : ' حذف') + ' شوند؟', 'ادامه'))) return;
      b.disabled = true; let ok = 0;
      for(const n of sel){ if(n === v) continue; try{ const r = b.dataset.gmbulk === 'merge' ? await A.merge(n, v, true) : await A.remove(n, v, itemOf(n)); if(r !== false){ ok++; gm.sel.delete(k + ':' + n); } }catch(err){ showDialog('err', 'انجام نشد', friendlyErr(err)); break; } }
      clearNetCache(); try{ ctrInvalidate(); }catch(er){} try{ shrToast(toFa(ok) + ' مورد انجام شد'); }catch(er){} gmRepaint(); return; }
  }, true);
  /* ستون‌ها از روی سرتیتر پیدا می‌شوند، پس ترتیب یا ستون اضافه مهم نیست */
  function ctdParseRows(aoa){
    const norm = v => String(v == null ? '' : v).replace(/[\s\u200c]+/g, '').replace(/ي/g, 'ی').replace(/ك/g, 'ک');
    let hr = aoa.findIndex(r => (r || []).some(v => /نام|پیمانکار/.test(norm(v))));
    if(hr === -1) hr = 0;
    const H = (aoa[hr] || []).map(norm);
    const col = (...keys) => H.findIndex(h => keys.some(k => h.indexOf(norm(k)) !== -1));
    const ci = {n: col('نامپیمانکار') !== -1 ? col('نامپیمانکار') : col('پیمانکار'), c: col('نماینده', 'مسئول'), p1: col('تلفنهمراه', 'موبایل', 'همراه'),
      p2: col('تلفندیگر', 'تلفن۲', 'ثابت'), w: col('واتساپ'), e: col('ایمیل', 'email', 'mail'), a: col('نشانی', 'آدرس'), no: col('یادداشت', 'توضیح'),
      cn: col('نامقراردادی'), d: col('دیسیپلین', 'دسیپلین', 'رشته'), s: H.findIndex(h => h === norm('تخصص‌ها') || h === norm('تخصصها')),
      pn: col('ناممنتخب'), al: col('همهٔنام‌ها', 'همهنامها', 'همهٔنامها'), ct: col('قراردادها'), t: col('نوعطرف', 'نوع'), nid: col('شناسهٔملی', 'کدملی', 'شناسهملی'), eco: col('کداقتصادی'), iban: col('شبا'), bank: col('بانک'), hol: col('صاحبحساب')};
    if(ci.p1 === -1) ci.p1 = col('تلفن', 'شماره');
    if(ci.n === -1) return {rows: [], err:'ستون «نام پیمانکار» پیدا نشد.'};
    const cell = (r, i) => i === -1 ? '' : String(r[i] == null ? '' : r[i]).trim();
    const rows = [];
    aoa.slice(hr + 1).forEach((r, i) => {
      if(!r) return;
      const name = cell(r, ci.n); if(!name) return;
      const ph = [cell(r, ci.p1)].concat(cell(r, ci.p2).split(/[\/،,]+/)).map(x => x.trim()).filter(Boolean)
        .map(x => /^9\d{9}$/.test(toEn(x)) ? '0' + toEn(x) : x);
      rows.push({line: hr + i + 2, name, o: {c: cell(r, ci.c), p: ph, w: cell(r, ci.w), e: cell(r, ci.e), a: cell(r, ci.a), n: cell(r, ci.no), cn: cell(r, ci.cn), d: cell(r, ci.d), s: ctrTagsOf(cell(r, ci.s)).join('، '),
        ct: ctrTagsOf(cell(r, ci.ct)).filter(x => ctrContractsAuto(name).indexOf(x) === -1).join(' | '), t: ctdTypeKey(cell(r, ci.t)), nid: cell(r, ci.nid), eco: cell(r, ci.eco), iban: cell(r, ci.iban), bank: cell(r, ci.bank), hol: cell(r, ci.hol)}, pn: cell(r, ci.pn), al: ctrTagsOf(cell(r, ci.al))});
    });
    return {rows};
  }
  let ctdNameOps = [];      // از اکسل: نام‌های تازه برای یکی شدن و نام منتخب
  async function ctdImport(file){
    ctdNameOps = [];
    if(typeof XLSX === 'undefined'){ showDialog('warn','کمی صبر کنید','ابزار اکسل هنوز بارگذاری نشده؛ چند ثانیه بعد دوباره امتحان کنید.'); return; }
    let aoa = [];
    try{ const wb = XLSX.read(await file.arrayBuffer(), {type:'array'}); aoa = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], {header:1, raw:false, defval:''}); }
    catch(e){ showDialog('err','فایل خوانده نشد','این فایل اکسل یا CSV معتبری نیست.'); return; }
    const {rows, err} = ctdParseRows(aoa);
    if(err){ showDialog('warn','ستون نام نیست', err + ' سطر اول فایل باید سرتیتر باشد؛ بهتر است اول «دانلود اکسل» را بگیرید و همان را پر کنید.'); return; }
    const known = new Set(ctdEntities().map(e => e.k));
    const plan = new Map(), bad = [];
    rows.forEach(x => {
      let canon = x.name; try{ canon = ctrCanon(canonicalName(x.name)); }catch(e){}
      const o = x.o;
      if(o.e && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(o.e)){ bad.push('سطر ' + toFa(x.line) + ': ایمیل «' + o.e + '»'); o.e = ''; }
      o.p = o.p.filter(v => { if(telOf(v).replace(/^\+/, '').length >= 7) return true; bad.push('سطر ' + toFa(x.line) + ': تلفن «' + v + '»'); return false; });
      if(o.w && telOf(o.w).replace(/^\+/, '').length < 7){ bad.push('سطر ' + toFa(x.line) + ': واتساپ «' + o.w + '»'); o.w = ''; }
      const old = ctrContactOf(canon) || {};
      const prev = plan.get(normName(canon));
      const base = prev ? prev.o : old;
      const m = {c: o.c || base.c || '', p: o.p.length ? Array.from(new Set(o.p)) : (base.p || []), w: o.w || base.w || '', e: o.e || base.e || '', a: o.a || base.a || '', n: o.n || base.n || '',
        cn: o.cn || base.cn || '', d: o.d || base.d || '', s: o.s || base.s || '', ct: o.ct || base.ct || '',
        fn: base.fn || '', ln: base.ln || '', co: base.co || '', ad: base.ad || '', t: o.t || base.t || '',
        nid: o.nid || base.nid || '', eco: o.eco || base.eco || '', iban: o.iban || base.iban || '', bank: o.bank || base.bank || '', hol: o.hol || base.hol || ''};
      /* نام‌های تازه برای یکی شدن، و نام منتخب */
      ctdNameOps.push({canon, al: (x.al || []).filter(n => normName(n) !== normName(canon) && !ctrNamesOf(canon).some(y => normName(y) === normName(n))), pn: x.pn});
      const same = JSON.stringify([m.c, m.p, m.w, m.e, m.a, m.n, m.cn, m.d, m.s, m.ct, m.t, m.nid, m.eco, m.iban, m.bank, m.hol]) === JSON.stringify([old.c || '', old.p || [], old.w || '', old.e || '', old.a || '', old.n || '', old.cn || '', old.d || '', old.s || '', old.ct || '', old.t || '', old.nid || '', old.eco || '', old.iban || '', old.bank || '', old.hol || '']);
      if(same && !prev) return;
      plan.set(normName(canon), {canon, o: m, isNew: !ctrContactOf(canon), unknown: !known.has(normName(canon))});
    });
    const items = Array.from(plan.values());
    const ops = ctdNameOps.filter(o => o.al.length || (o.pn && normName(o.pn) !== normName(ctrCanon(o.canon))));
    if(!items.length && !ops.length){ showDialog('ok','تغییری نیست', 'همهٔ ' + toFa(rows.length) + ' سطر فایل با اطلاعات فعلی یکی است.' + (bad.length ? '\n' + bad.slice(0, 6).join('\n') : '')); return; }
    const nNew = items.filter(x => x.isNew).length, nUnk = items.filter(x => x.unknown).length;
    const msg = toFa(rows.length) + ' سطر خوانده شد.\n'
      + '• ' + toFa(nNew) + ' پیمانکار اطلاعات تماس تازه می‌گیرد\n'
      + '• ' + toFa(items.length - nNew) + ' پیمانکار به‌روز می‌شود\n'
      + (nUnk ? '• ' + toFa(nUnk) + ' نام در گزارش‌ها نیست و جدا ذخیره می‌شود\n' : '')
      + (bad.length ? '• ' + toFa(bad.length) + ' خانهٔ نادرست کنار گذاشته شد:\n   ' + bad.slice(0, 5).join('\n   ') + (bad.length > 5 ? '\n   …' : '') + '\n' : '')
      + (ops.length ? '• نام‌ها: ' + toFa(ops.reduce((t, o) => t + o.al.length, 0)) + ' املای تازه یکی می‌شود و ' + toFa(ops.filter(o => o.pn && normName(o.pn) !== normName(ctrCanon(o.canon))).length) + ' نام منتخب عوض می‌شود\n' : '')
      + 'خانه‌های خالی اطلاعات قبلی را پاک نمی‌کنند.';
    if(!(await askConfirm('بارگذاری اکسل تماس‌ها', msg, 'ذخیره'))) return;
    const btn = document.querySelector('[data-ctdxl="in"]'); if(btn){ btn.disabled = true; btn.lastChild.textContent = 'در حال ذخیره…'; }
    let fail = 0;
    try{
      /* ردیف‌های قبلیِ همین نام‌ها پاک و همه با یک درخواست نوشته می‌شوند */
      const olds = items.map(x => ctrContactOf(x.canon)).filter(c => c && c.name);
      for(let i = 0; i < olds.length; i += 8)
        await Promise.all(olds.slice(i, i + 8).map(c => recDel(CTR_CONTACT_KIND, c.name).catch(() => { fail++; })));
      const body = items.map(x => { const cl = {}; Object.keys(x.o).forEach(k => { const v = x.o[k]; if(Array.isArray(v) ? v.length : v) cl[k] = v; }); x.clean = cl; return {kind: CTR_CONTACT_KIND, value: x.canon + '\u00a6' + JSON.stringify(cl)}; });
      for(let i = 0; i < body.length; i += 200)
        await listsPut(body.slice(i, i + 200), 'ignore');
      olds.forEach(c => ctrContacts.delete(normName(c.name)));
      items.forEach(x => ctrContacts.set(normName(x.canon), Object.assign({}, x.clean, {name: x.canon})));
      try{ localStorage.setItem(('siteLogM.ctrContacts.v1.' + (function(){ try{ return localStorage.getItem('siteLogM.project.v1') || 'p1'; }catch(e){ return 'p1'; } })()), JSON.stringify(Array.from(ctrContacts.values()))); }catch(e){}
      for(const o of ops){
        for(const n of o.al){ try{ await kxLink(o.canon, n, true); }catch(e){ fail++; } }
        if(o.pn && normName(o.pn) !== normName(ctrCanon(o.canon))){
          if(ctrNamesOf(o.canon).some(y => normName(y) === normName(o.pn))){ try{ await kxSetPrimary(o.pn); }catch(e){ fail++; } }
          else{ try{ await kxLink(o.canon, o.pn, true); await kxSetPrimary(o.pn); }catch(e){ fail++; } }
        }
      }
      clearNetCache();
      ctcRepaint(); ctcRefreshDom('');
      showDialog(fail ? 'warn' : 'ok', 'بارگذاری شد', 'اطلاعات تماس ' + toFa(items.length) + ' پیمانکار ذخیره شد.' + (fail ? ' (' + toFa(fail) + ' پاک‌سازی قبلی ناموفق بود)' : ''));
    }catch(err){ showDialog('err','ذخیره نشد', friendlyErr(err)); ctcRepaint(); }
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-ctdxl]');
    if(!b) return;
    if(b.dataset.ctdxl === 'out') ctdExport();
    else if(b.dataset.ctdxl === 'tpl') ctdTemplate();
    else if(can('ctr.contact')){ const f = document.getElementById('ctdFile'); if(f){ f.value = ''; f.click(); } }
  });
  document.addEventListener('change', e => {
    if(!e.target || e.target.id !== 'ctdFile' || !e.target.files || !e.target.files[0]) return;
    ctdImport(e.target.files[0]);
  });
  const CDX_I = {
    plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    prof:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9.5" cy="11" r="2.3"/><path d="M6 16.5c.7-1.7 2-2.6 3.5-2.6s2.8.9 3.5 2.6M15 10h3M15 13.5h3"/></svg>',
    fix:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 7h11M8 12h11M8 17h7"/><path d="M4 7h.01M4 12h.01M4 17h.01"/></svg>',
    chev:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>'
  };
  /* شمار قرارداد و صورت وضعیت هر پرونده، یک بار برای کل فهرست */
  function ctdDocIndex(){
    const m = new Map();
    const kOf = p => { let c = p; try{ c = ctrCanon(canonicalName(p)); const sp = splitParts(c); if(sp) c = sp.n; }catch(e){} return normName(c); };
    ctrAllContracts().concat(ctrAllStatements()).forEach(d => { if(!d.p) return; const k = kOf(d.p); if(!k) return; const o = m.get(k) || {nc: 0, ns: 0}; if(d.k === 'c') o.nc++; else o.ns++; m.set(k, o); });
    return m;
  }
  /* پنج قلم اصلی پرونده: تماس، نام قراردادی، دیسیپلین، تخصص، قرارداد */
  function ctdInfoOf(e, di){
    const c = ctrContactOf(e.canon) || {}, dx = di.get(e.k) || {nc: 0, ns: 0};
    const nc = Math.max(dx.nc, 0) + ctrTagsOf(c.ct).length, sk = ctrTagsOf(c.s);
    const skills = sk.length ? sk : (e.skills && e.skills.size ? Array.from(e.skills.keys()) : []);
    const tel = !!(c.p && c.p.length) || (Array.isArray(c.r) && c.r.some(x => x && x.p));
    /* هر نوع، اقلام خودش: مشاور ← تلفن، دیسیپلین، سمت؛ کارفرما ← تلفن، سمت؛ پیمانکار ← هر پنج قلم */
    const chk = c.t === 'cons' ? [['تلفن', tel], ['دیسیپلین', !!c.d], ['سمت', !!c.ro]]
      : c.t === 'emp' ? [['تلفن', tel], ['سمت', !!c.ro]]
      : c.t === 'own' ? [['تلفن', tel], ['واحد', !!(typeof unitsOfOwner === 'function' && unitsOfOwner(e.canon).length)]]
      : [['تلفن', tel], ['نام قراردادی', !!c.cn || dx.nc + dx.ns > 0], ['دیسیپلین', !!c.d], ['تخصص', skills.length > 0], ['قرارداد', nc > 0]];
    const miss = chk.filter(x => !x[1]).map(x => x[0]);
    return {c, nc, ns: dx.ns, skills, miss, score: 5 - Math.round(miss.length * 5 / chk.length), has: !!ctrContactOf(e.canon)};
  }
  let ctdSugCache = {sig: '', v: null};
  function ctdSug(){
    let sig = ''; try{ sig = ctrBuild().sig + '|' + ((allRows || []).length) + '|' + ((typeof adminAll !== 'undefined' && adminAll) ? adminAll.length : 0); }catch(e){}
    if(ctdSugCache.v && ctdSugCache.sig === sig) return ctdSugCache.v;
    let v = {pairs: [], multi: []}; try{ v = kxSuggest(kxStats()); }catch(e){}
    ctdSugCache = {sig, v}; return v;
  }
  /* پرسنل پروژه در پروندهٔ نیروی انسانی: نام و سمت؛ سمت را مدیر همین‌جا عوض می‌کند */
  /* تیم و نوع تیم هر نفر همین‌جا (تیم مدیریت پروژه یا یک تیم بیرونی: مشاور/طراح، کارفرما، پیمانکار، مالک) */
  const CTD_TT = [['cons', 'مشاور / طراح'], ['emp', 'کارفرما'], ['ctr', 'پیمانکار'], ['own', 'مالک']];
  const ctdTypeOfParty = co => { try{ const c = ctrContactOf(co); const t = c && c.t; return t === 'sup' ? 'ctr' : (['cons', 'emp', 'ctr', 'own'].indexOf(t) !== -1 ? t : 'cons'); }catch(e){ return 'cons'; } };
  function ctdTeamSelHtml(n){
    let co = ''; try{ co = window.extPartyOf ? window.extPartyOf(n) || '' : ''; }catch(e){}
    let teams = []; try{ teams = Array.from(new Set((window.listNamesAll ? window.listNamesAll() : listNames()).map(u => window.extPartyOf(u)).filter(Boolean))); }catch(e){}
    if(co && teams.indexOf(co) === -1) teams.push(co);
    let files = []; try{ files = Array.from(ctrContacts.values()).filter(c => c && c.name && ['cons', 'emp', 'own'].indexOf(c.t) !== -1 && teams.indexOf(c.name) === -1).map(c => c.name); }catch(e){}
    const tOf = t => { try{ return window.coTypeOf(t); }catch(e){ return 'cons'; } }, tl = t => (CTD_TT.find(x => x[0] === t) || CTD_TT[0])[1];
    const o = (v, t, sel) => '<option value="' + esc(v) + '"' + (sel ? ' selected' : '') + '>' + esc(t) + '</option>';
    return '<span class="cdx-tm"><select class="cdx-tsel" data-cdxteam="' + esc(n) + '" aria-label="تیم ' + esc(n) + '">' + o('', 'تیم مدیریت پروژه', !co)
      + (teams.length ? '<optgroup label="تیم‌های بیرونی">' + teams.sort((a, b) => a.localeCompare(b, 'fa')).map(t => o(t, t + ' — ' + tl(tOf(t)), t === co)).join('') + '</optgroup>' : '')
      + (files.length ? '<optgroup label="از پرونده‌ها (تیم تازه)">' + files.sort((a, b) => a.localeCompare(b, 'fa')).map(t => o(t, t, false)).join('') + '</optgroup>' : '')
      + o('__new', '+ تیم تازه…', false) + '</select>'
      + (co ? '<select class="cdx-tsel t" data-cdxteamt="' + esc(n) + '" aria-label="نوع تیم ' + esc(co) + '">' + CTD_TT.map(([k, t]) => o(k, t, tOf(co) === k)).join('') + '</select>' : '') + '</span>';
  }
  document.addEventListener('change', async e => {
    const s1 = e.target.closest && e.target.closest('[data-cdxteam], [data-cdxteamt]'); if(!s1) return;
    let adm = false; try{ adm = isAdminUser(); }catch(er){} if(!adm) return;
    const n = s1.dataset.cdxteam || s1.dataset.cdxteamt; s1.disabled = true;
    try{
      if(s1.dataset.cdxteamt){ const r = await window.coSideApply(n, s1.value); if(r === 'ok') try{ shrToast('نوع تیم ثبت شد'); }catch(er){} }
      else{ let v = s1.value;
        if(v === '__new'){ v = String(window.prompt('نام تیم (مثلاً نام شرکت مشاور، کارفرما یا پیمانکار):', '') || '').trim(); if(!v){ ctcRepaint(); return; } }
        const known = (function(){ try{ return (window.listNamesAll ? window.listNamesAll() : listNames()).some(u => window.extPartyOf(u) === v); }catch(er){ return false; } })();
        const t = !v ? '' : known ? window.coTypeOf(v) : ctdTypeOfParty(v);
        if(v) await window.extSaveParty(n, v, t); else await window.extSaveParty(n, '');
        try{ shrToast(v ? n + ' ← تیم «' + v + '»' : n + ' ← تیم مدیریت پروژه'); }catch(er){} }
    }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); }
    try{ document.dispatchEvent(new CustomEvent('pm:people')); }catch(er){}
    ctcRepaint();
  });
  /* پرسنل پروژه — نمای امروز: حضور و گزارش هر نفر، بار کاری، موارد نیازمند اقدام */
  function phsOk(){ try{ return can('team.all') || can('att.view'); }catch(e){ return false; } }
  async function phsFill(el){
    if(!el || el.__busy) return; el.__busy = 1;
    const today = todayShamsi(); let b = null;
    try{ [b] = await Promise.all([fetchBundle(today), leaveLoad().catch(() => null)]); }catch(e){}
    el.__busy = 0; if(!el.isConnected) return;
    let names = []; try{ names = listNames(); }catch(e){}
    names = names.filter(n => { try{ return !isContractorPerson(n); }catch(e){ return true; } });
    const rows = (b && b.day && b.day.rows) || [], tasks = (b && b.tasks) || [], adm = (b && b.admin) || null;
    const repN = new Map(); rows.forEach(r => { const k = nameKey(pick(r, F.engineer)); if(k) repN.set(k, (repN.get(k) || 0) + 1); });
    let fri = false, late = false; try{ fri = isFridayFa(today); late = pastDeadline(today); }catch(e){}
    let wl = false; try{ wl = can('team.all'); }catch(e){}
    const now0 = new Date(); now0.setHours(0, 0, 0, 0);
    const P = names.map(n => { const k = nameKey(n); let lv = false, rq = false; try{ lv = leaveOnDay(today, n); }catch(e){} try{ rq = ktIsReporter(n); }catch(e){}
      const st = repN.get(k) ? 'rep' : lv ? 'lv' : rq && !fri ? 'miss' : 'na';
      let open = 0, od = 0; if(wl){ try{ kartWorkOf(n, tasks, adm).forEach(r => { if(taskStatus(r).cls === 'done') return; open++; const du = taskDue(r); if(du && du < now0) od++; }); }catch(e){} }
      return {n, st, rows: repN.get(k) || 0, open, od}; });
    const cnt = s => P.filter(x => x.st === s).length;
    const ST = {rep: ['گزارش داده', '#2f9a6a'], lv: ['مرخصی', '#7a5bc4'], miss: [late ? 'گزارش نداده' : 'هنوز گزارش نداده', late ? '#c94b3f' : '#d89a2b'], na: ['بی‌گزارش روزانه', '#8a94a0']};
    const ava = x => '<button type="button" class="phs-p s-' + x.st + '" data-hrprof="' + esc(x.n) + '" title="' + esc(x.n + ' — ' + ST[x.st][0] + (x.rows ? ' · ' + toFa(x.rows) + ' ردیف' : '')) + '">' + (function(){ try{ return avatarHtml(x.n, 'sm', true); }catch(e){ return esc(x.n.charAt(0)); } })() + '<span>' + esc(String(x.n).replace(/^(آقای|خانم|مهندس|دکتر)\s+/, '').split(' ')[0]) + '</span></button>';
    const ord = {miss: 0, rep: 1, lv: 2, na: 3};
    let h = '<section class="phs-c phs-rc"><h4>حضور و گزارش امروز<small>' + esc(toFa(today)) + (fri ? ' · جمعه' : '') + '</small></h4>'
      + '<div class="phs-lg">' + ['rep', 'miss', 'lv', 'na'].filter(s => cnt(s)).map(s => '<span style="--c:' + ST[s][1] + '"><i></i>' + ST[s][0] + '<b>' + toFa(cnt(s)) + '</b></span>').join('') + '</div>'
      + (P.length ? '<div class="phs-ps">' + P.slice().sort((a, c) => ord[a.st] - ord[c.st] || a.n.localeCompare(c.n, 'fa')).map(ava).join('') + '</div>' : '<div class="phb-empty">نفری ثبت نشده است.</div>') + '</section>';
    if(wl){ const W = P.filter(x => x.open).sort((a, c) => c.open - a.open).slice(0, 8), mx = Math.max(1, ...W.map(x => x.open));
      const avg = W.length ? P.filter(x => x.open).reduce((t, x) => t + x.open, 0) / P.filter(x => x.open).length : 0;
      h += '<section class="phs-c phs-wl"><h4>بار کاری<small>' + (avg ? 'کار باز · میانگین ' + toFa(Math.round(avg * 10) / 10) : '') + '</small></h4>'
        + (W.length ? '<div class="phs-bars">' + W.map(x => '<button type="button" data-hrprof="' + esc(x.n) + '"><span>' + esc(x.n) + '</span><i><em style="width:' + Math.round((x.open - x.od) / mx * 100) + '%"></em>' + (x.od ? '<em class="od" style="width:' + Math.round(x.od / mx * 100) + '%"></em>' : '') + '</i><b>' + toFa(x.open) + '</b></button>').join('') + '</div><div class="phs-nt"><i class="od"></i>گذشته از موعد</div>' : '<div class="phb-empty">کار بازی برای پرسنل ثبت نشده.</div>') + '</section>'; }
    const A = [];
    P.filter(x => x.st === 'miss').forEach(x => { if(late) A.push(['r', x.n, 'گزارش امروز را ثبت نکرده', 'گذشت مهلت']); });
    if(wl) P.filter(x => x.od).sort((a, c) => c.od - a.od).slice(0, 6).forEach(x => A.push(['w', x.n, toFa(x.od) + ' کار گذشته از موعد', 'پیگیری']));
    let lvApp = false; try{ lvApp = leaveApprover(); }catch(e){}
    if(lvApp){ try{ leaveRows.filter(o => o.st === 'pending').slice(0, 5).forEach(o => A.push(['v', o.who, 'درخواست مرخصی منتظر تأیید', 'بررسی'])); }catch(e){} }
    h += '<section class="phs-c phs-ac"><h4>نیازمند اقدام' + (A.length ? '<u>' + toFa(A.length) + '</u>' : '') + '</h4>'
      + (A.length ? '<div class="phs-al">' + A.slice(0, 8).map(([c, n, t, a]) => '<button type="button" class="' + c + '" data-hrprof="' + esc(n) + '"><span class="phs-av">' + (function(){ try{ return avatarHtml(n, 'sm', true); }catch(e){ return ''; } })() + '</span><span class="phs-t"><b>' + esc(n) + '</b><small>' + esc(t) + '</small></span><em>' + esc(a) + '</em></button>').join('') + '</div>'
        : '<div class="phs-ok">همه چیز روبه‌راه است.</div>') + '</section>';
    el.innerHTML = h; el.classList.add('on');
  }
  function ctdStaffHtml(names, q){
    let adm = false; try{ adm = isAdminUser(); }catch(e){}
    const qq = String(q || '').trim();
    const L = names.map(n => ({n, r: (function(){ try{ return roleOf(n) || ''; }catch(e){ return ''; } })()}))
      .filter(x => !qq || (x.n + ' ' + x.r).indexOf(qq) !== -1 || toEn(x.n + ' ' + x.r).indexOf(toEn(qq)) !== -1)
      .sort((a, b) => a.n.localeCompare(b.n, 'fa'));
    return '<div class="cdx-tb"><label class="mx-q">' + DC_I.search + '<input type="search" id="ctdQ" placeholder="نام یا سمت…" value="' + esc(qq) + '" autocomplete="off"></label></div>'
      + '<div class="cdx-list ctd-list">' + (L.length ? L.map(x => '<div class="cdx-r cdx-st" data-cdxst="' + esc(x.n) + '">'
          + '<span class="cdx-sa">' + avatarHtml(x.n, 'sm', true) + '</span>'
          + '<span class="cdx-m"><b>' + esc(x.n) + '</b><small>' + esc(x.r || 'سمت مشخص نشده') + (function(){ const ph = sphShown(x.n), o = sphOf(x.n);
              return ph ? ' · <span dir="ltr">' + toFa(ph) + '</span>' : o && o.pend && adm ? ' · <em class="sph-pd">شماره منتظر تأیید خودش</em>' : ''; })() + '</small></span>'
          + (adm ? '<span class="cdx-sr">' + (function(){ let h = ''; try{ let sd = 'pm'; try{ const co = window.extPartyOf ? window.extPartyOf(x.n) : ''; if(co) sd = window.coTypeOf(co); }catch(e2){} h = window.roleSelHtml(x.r, null, sd); }catch(e){} return (h || '<select class="u-role"><option value="">— بدون سمت</option></select>').replace('<select class="u-role"', '<select class="u-role cdx-rsel" data-cdxrsel="' + esc(x.n) + '" aria-label="سمت ' + esc(x.n) + '"').replace('</select>', '<option value="__new">+ سمت دیگر…</option></select>'); })()
              + (function(){ const a = window.accOf ? window.accOf(x.n) : null; return a && (a.k === 'adm' || a.k === 'view') ? '<i class="cdx-lv" title="نوع دسترسی">' + esc(a.t) + '</i>' : ''; })() + ctdTeamSelHtml(x.n) + '</span>' : '')
          + (sphShown(x.n) ? '<a class="cdx-b" href="tel:' + esc(telOf(sphShown(x.n))) + '" title="تماس">' + CTC_I.tel + '</a>' : '')
          + (adm ? '<button type="button" class="cdx-b" data-sphedit="' + esc(x.n) + '" title="ثبت یا پیشنهاد شمارهٔ تماس">' + CTC_I.tel + '</button>' : '')
          + '</div>').join('') : '<div class="mx-empty">کسی پیدا نشد.</div>') + '</div>'
      + (adm ? '<div class="cdx-note">سمت با انتخاب از فهرست همان لحظه ثبت می‌شود و همه‌جا (گزارش‌ها، امضاها، کارتابل، چارت) همین است. دسترسی هر نفر از همین سمت (و جایگاهش در چارت) می‌آید؛ مدیر سامانه یا «فقط مشاهده» بودن در «مدیریت سامانه ← کاربران» تعیین می‌شود. شمارهٔ هر نفر را خودش در «تنظیمات ← شمارهٔ تماس من» ثبت و تأیید می‌کند؛ شماره‌ای که شما پیشنهاد می‌کنید تا تأیید خودش نشان داده نمی‌شود.</div>' : '');
  }
  document.addEventListener('change', async e => {
    const sel = e.target.closest && e.target.closest('[data-cdxrsel]'); if(!sel) return;
    const n = sel.dataset.cdxrsel; let r = sel.value;
    if(r === '__new'){ r = String(window.prompt('نام سمت تازه:', '') || '').trim(); if(!r){ ctcRepaint(); return; } }
    const row = sel.closest('.cdx-st'); sel.disabled = true; if(row) row.classList.add('cdx-saving');
    try{ await savePerson(n, {role: r || null}); try{ await loadPeople(true); }catch(e2){} try{ shrToast('سمت «' + n + '» ثبت شد'); }catch(e3){} ctcRepaint(); }
    catch(err){ sel.disabled = false; if(row) row.classList.remove('cdx-saving'); showDialog('err', 'ثبت نشد', friendlyErr(err)); }
  });
  document.addEventListener('click', async e => {
    const st = e.target.closest && e.target.closest('.cdx-st'); if(st && !e.target.closest('.cdx-sr')){ try{ openProfile(st.dataset.cdxst); }catch(err){} }
  });
  /* بعد از ساختن دوبارهٔ فهرست، خانهٔ جست‌وجوی «دیده‌شده» دوباره فوکوس می‌گیرد.
     یک فهرست گاهی در دو جا هست (میز کار و مدیریت) و getElementById اولی را
     که پنهان است برمی‌گرداند؛ برای همین در نسخهٔ سیستم بعد از هر حرف خانه بسته می‌شد. */
  window.refocusQ = function(id){
    const all = Array.from(document.querySelectorAll('[id="' + id + '"]'));
    const i = all.find(x => x.offsetParent) || all[0]; if(!i) return;
    try{ i.focus({preventScroll: true}); }catch(e){ i.focus(); }
    try{ i.setSelectionRange(i.value.length, i.value.length); }catch(e){}
  };
  /* هر خطا در ساختن دفترچه، به‌جای صفحهٔ خالی، روی همان صفحه با متن خطا و «تلاش دوباره» نشان داده می‌شود */
  function ctcRepaint(focusId){
    try{ return ctcRepaint0(focusId); }
    catch(e){ console.error('ctcRepaint', e);
      document.querySelectorAll('#ctDir, .ctd-host').forEach(b => { if(b.offsetParent) b.innerHTML = '<div class="empty" style="margin:16px 0">نمایش نیروی انسانی با خطا روبه‌رو شد: <code dir="ltr">' + esc(String(e && e.message || e).slice(0, 160)) + '</code><br><button type="button" class="mini" data-ctrretry="1" style="margin-top:8px">تلاش دوباره</button></div>'; });
      try{ window.__ctcErr = String(e && e.stack || e); }catch(er){} }
  }
  function ctcRepaint0(focusId){
    /* دفترچه هم در پنل مدیریت (#ctDir) هست، هم در «گزارش پیمانکار» (.ctd-host) */
    let boxes = Array.from(document.querySelectorAll('#ctDir, .ctd-host'));
    if(!boxes.length) return;
    const vis = boxes.filter(b => b.offsetParent);
    /* دفترچهٔ پنهان ساخته نمی‌شود (هزاران گره در پس‌زمینه)؛ هنگام دیده شدن (wsSet/pf3Show) */
    if(!vis.length){ boxes.forEach(b => { b.__stale = 1;
        /* همین که دیده شد خودش ساخته شود */
        if(!b.__io && window.IntersectionObserver){ b.__io = new IntersectionObserver(en => { if(en.some(x => x.isIntersecting) && b.__stale){ try{ ctcRepaint(); }catch(e){} } }); b.__io.observe(b); } }); return; }
    boxes = vis; boxes.forEach(b => { b.__stale = 0; });
    try{ let dl = document.getElementById('ctdDiscList'); if(!dl){ dl = document.createElement('datalist'); dl.id = 'ctdDiscList'; document.body.appendChild(dl); }
      dl.innerHTML = tkCatsAll().map(c => '<option value="' + esc(c) + '">').join(''); }catch(e){}
    const ed = can('ctr.contact');
    const ents = ctdEntities(), di = ctdDocIndex();
    ents.forEach(e => { e.inf = ctdInfoOf(e, di); });
    const sug = ed ? ctdSug() : {pairs: [], multi: []};
    /* مرکز پرونده‌ها — هاب مرکزی: نمای کلی، طرف‌ها، پرسنل و تیم‌ها، قرارداد و مالی، تطبیق داده‌ها، رشته و تخصص، اکسل */
    let adm = false; try{ adm = isAdminUser(); }catch(e){}
    const canMatch = adm || can('db.edit') || ed;
    const SECS = ['ov', 'list', 'staff', 'org', 'base', 'sp', 'fin', 'match', 'loc', 'disc', 'skill', 'db', 'ct', 'xl'];
    const spOk = (function(){ try{ return !!(window.spVisible && window.spVisible()); }catch(e){ return false; } })();
    let tab = ctdState.tab === 'fix' ? 'match' : ctdState.tab;
    if(SECS.indexOf(tab) === -1) tab = 'ov';
    if(!ed && ['disc', 'skill', 'ct'].indexOf(tab) !== -1) tab = 'list';
    if(!canMatch && tab === 'match') tab = 'ov';
    if(!spOk && tab === 'sp') tab = 'ov';
    if(!adm && tab === 'org') tab = 'staff';
    if(!adm && (tab === 'loc' || tab === 'db')) tab = 'match';
    ctdState.tab = tab;
    ents.forEach(e => { e.ty = e.inf.c.t || e.pty || 'ctr'; e.hid = ctrIsHidden(e.canon); e.own = e.ty === 'own' || !!e.inf.c.ow || !!(window.unitsOfOwner && window.unitsOfOwner(e.canon).length); });
    const nHid = ents.filter(e => e.hid).length;
    if(ctdState.ty === 'hid' && !nHid) ctdState.ty = '';
    if(ctdState.ty !== 'hid'){ for(let i = ents.length - 1; i >= 0; i--) if(ents[i].hid) ents.splice(i, 1); }
    const live = ents.filter(e => !e.hid);
    let staff = []; try{ staff = listNames(); }catch(e0){}
    const cnt = {all: live.length, ok: live.filter(e => e.inf.score === 5).length, part: live.filter(e => e.inf.score < 5).length,
      tel: live.filter(e => !(e.inf.c.p && e.inf.c.p.length)).length, ct: live.filter(e => !e.inf.nc).length};
    /* شمار تطبیق‌های منتظر تصمیم */
    let nLoc = null, nSk = 0; const nNames = sug.pairs.length + (sug.multi || []).length;
    try{ if(typeof mt !== 'undefined' && mt.rows) nLoc = mt.rows.filter(x => x.n > 0 && !mtMatchOf(x.z).ok).length;
      else if(adm && typeof mt !== 'undefined' && !mt.busy && typeof mtLoad === 'function' && !ctcRepaint0.__mtAsk){ ctcRepaint0.__mtAsk = 1; Promise.resolve(mtLoad()).then(() => { try{ if(document.querySelector('.phb')) ctcRepaint(); }catch(er){} }).catch(() => {}); } }catch(e){}
    try{ if(typeof skDupes === 'function') nSk = skDupes(skUsage()).length; }catch(e){}
    /* رشته‌های تکراری یا شبیه (برق/الکتریکال، املای دیگر) — تصمیم «جدا هستند» در قانون discNo */
    const discDup = discDupes();
    const nMatch = nNames + (nLoc || 0) + nSk + discDup.length;
    const SV = svgIcA19;
    const IC = {ov: SV('<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>'),
      list: SV('<path d="M3 21V8l6-4 6 4v13"/><path d="M15 21V11h6v10"/><path d="M7 11h4M7 15h4"/>'), staff: SV('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17.5" cy="9" r="2.6"/><path d="M16 14.6c2.6.1 4.6 1.8 5.3 4.9"/>'),
      org: SV('<rect x="9" y="3" width="6" height="5" rx="1.5"/><rect x="3" y="16" width="6" height="5" rx="1.5"/><rect x="15" y="16" width="6" height="5" rx="1.5"/><path d="M12 8v4M6 16v-2h12v2"/>'),
      base: SV('<path d="M3 21h18M5 21V9l7-5 7 5v12"/><path d="M9 21v-5h6v5M9 12h6"/>'),
      fin: SV('<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/><path d="M7 15h3"/>'), match: SV('<path d="M8 7h11l-3-3M16 17H5l3 3"/>'),
      disc: SV('<rect x="3" y="3" width="7" height="7" rx="2"/><circle cx="17.5" cy="6.5" r="3.5"/><path d="M6.5 14l3.5 6h-7z"/><rect x="14" y="14" width="7" height="7" rx="2"/>'),
      skill: SV('<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>'), ct: SV('<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h4"/>'),
      xl: SV('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8l8 8M16 8l-8 8"/>'), sp: SV('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M4 15h16M10 3v18"/>'), plus: SV('<path d="M12 5v14M5 12h14"/>'), up: SV('<path d="M12 20V9M7 14l5-5 5 5"/><path d="M5 5h14"/>'), down: SV('<path d="M12 4v11M7 10l5 5 5-5"/><path d="M5 19h14"/>'),
      tel: SV('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>'), chev: SV('<path d="M14.5 6l-6 6 6 6"/>'), prof: SV('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2.2"/><path d="M5.8 16c.6-1.6 1.8-2.4 3.2-2.4s2.6.8 3.2 2.4M14 10h4M14 13h3"/>')};
    const NAV = [['ov', 'نمای کلی', '', 1], ['list', 'طرف‌ها', live.length, 1], ['staff', 'پرسنل و تیم‌ها', staff.length, 1], ['org', 'ساختار تیم‌ها و سمت‌ها', '', adm], ['fin', 'قراردادها و مالی', live.filter(e => e.inf.nc || e.inf.ns).length, 1],
      ['base', 'اطلاعات پایهٔ پروژه', '', adm], ['sp', 'فضاها و واحدها', '', spOk], ['match', 'تطبیق و اصلاح داده‌ها', nMatch, canMatch], ['xl', 'اکسل', '', 1]].filter(x => x[3]);
    /* زیربخش‌ها زیر یک ورودی (بی‌تکرار): قراردادها زیر «قراردادها و مالی»، تخصص‌ها زیر «رشته‌ها و تخصص‌ها» */
    const navOn = tab === 'ct' ? 'fin' : ['loc', 'disc', 'skill', 'db'].indexOf(tab) !== -1 ? 'match' : tab;
    const subBar = (L) => '<div class="phb-sub" role="tablist">' + L.map(([k, t, attr]) => '<button type="button" role="tab" class="' + (k === tab ? 'on' : '') + '" ' + (attr || 'data-cdxtab="' + k + '"') + '>' + t + '</button>').join('') + '</div>';
    const TYC = (function(){ const c = window.ptyColors ? window.ptyColors() : {}; return {ctr: c.ctr || '#2f7fa8', sup: c.sup || '#1f9a8e', cons: c.cons || '#6d5bb5', emp: c.emp || '#c0702a', own: c.own || '#7a5bc4', staff: c.pm || '#3f7a52'}; })();
    const head = '<div class="phb-hd"><span class="phb-hi">' + IC.list + '</span><span class="phb-ht"><b>مرکز پرونده‌ها و اطلاعات</b><small>مرجع همهٔ طرف‌ها، افراد، تیم‌ها، قراردادها و تطبیق نام‌ها؛ هر تغییر این‌جا همه‌جای سامانه اعمال می‌شود</small></span>'
      + '<span class="phb-ha"><button type="button" class="phb-b" data-ctdxl="out" title="دانلود اکسل همهٔ پرونده‌ها">' + IC.down + '<span>خروجی اکسل</span></button>'
      + (ed ? '<button type="button" class="phb-b" data-cdxtab="xl">' + IC.up + '<span>ورود از اکسل</span></button><button type="button" class="phb-b pri" data-cdxnew="1">' + IC.plus + '<span>پروندهٔ تازه</span></button>' : '') + '</span></div>';
    const nav = '<nav class="phb-n" aria-label="بخش‌های مرکز پرونده‌ها">' + NAV.map(([k, t, n]) => '<button type="button" class="' + (navOn === k ? 'on' : '') + (k === 'match' && n ? ' due' : '') + '" data-cdxtab="' + k + '"><i>' + IC[k] + '</i><span>' + t + '</span>' + (n !== '' && n != null ? '<em>' + toFa(n) + '</em>' : '') + '</button>').join('') + '</nav>';
    const ava = n => '<span class="phb-av">' + (function(){ try{ return ctrAvaIn(n); }catch(e){ return esc(String(n).charAt(0)); } })() + '</span>';
    const tyChip = t => '<i class="phb-ty" style="--c:' + (TYC[t] || '#777') + '">' + esc(t === 'staff' ? 'پرسنل' : ctrTypeLabel(t)) + '</i>';
    const ring = sc => '<span class="phb-ring" style="--p:' + (sc * 20) + '" title="پرونده ' + toFa(sc) + ' از ۵"><b>' + toFa(sc * 20) + '٪</b></span>';
    const money = v => { const m = v ? moneyShort(String(v)) : null; return m ? toFa(m.v) + ' <small>' + m.u + '</small>' : '—'; };
    const finSub = ed ? subBar([['fin', 'خلاصهٔ مالی طرف‌ها'], ['ct', 'فهرست قراردادها']]) : '';
    const cntB = n => n == null ? ' <i class="phb-sbn">…</i>' : n ? ' <i class="phb-sbn due">' + toFa(n) + '</i>' : ' <i class="phb-sbn ok">✓</i>';
    const matchSub = subBar([['match', 'نام افراد و طرف‌ها' + cntB(nNames)]].concat(adm ? [['loc', 'محل‌ها و فضاها' + cntB(nLoc)]] : []).concat(ed ? [['disc', 'رشته‌ها' + cntB(discDup.length)], ['skill', 'تخصص‌ها' + cntB(nSk)]] : []).concat(adm ? [['db', 'پایگاه داده']] : []));
    
    
    let body = '';
    if(tab === 'sp') body = '<div class="phb-sphost"></div>';
    else if(tab === 'ov'){
      const avg = live.length ? Math.round(live.reduce((t, e) => t + e.inf.score * 20, 0) / live.length) : 100;
      const byTy = [['ctr', live.filter(e => e.ty === 'ctr').length], ['sup', live.filter(e => e.ty === 'sup').length], ['cons', live.filter(e => e.ty === 'cons').length], ['emp', live.filter(e => e.ty === 'emp').length], ['own', live.filter(e => e.own).length]];
      const top = live.slice().sort((a, b) => (b.n + b.docs + b.inf.nc * 3) - (a.n + a.docs + a.inf.nc * 3)).slice(0, 6);
      const need = live.filter(e => e.inf.score < 5).sort((a, b) => (b.n + b.docs) - (a.n + a.docs)).slice(0, 6);
      const tile = (k, t, n, ty) => '<button type="button" class="phb-tile" data-phgo="' + k + '" style="--c:' + (TYC[ty] || '#2f7fa8') + '"><b>' + toFa(n) + '</b><span>' + t + '</span></button>';
      body = '<div class="phb-ov">'
        + '<div class="phb-tiles">' + tile('ty:', 'همهٔ طرف‌ها', live.length, 'ctr') + byTy.map(([k, n]) => tile('ty:' + k, ctrTypeLabel(k), n, k)).join('') + tile('staff', 'پرسنل پروژه', staff.length, 'staff') + '</div>'
        + '<div class="phb-row2">'
        +   '<section class="phb-card phb-health"><h4>سلامت داده‌ها</h4><div class="phb-hb"><span class="phb-big" style="--p:' + avg + '"><b>' + toFa(avg) + '٪</b><small>کامل بودن پرونده‌ها</small></span><div class="phb-hl">'
        +     [['part', 'پروندهٔ ناقص', cnt.part, 'w'], ['tel', 'بی‌شمارهٔ تماس', cnt.tel, 'w'], ['ct', 'بی‌قرارداد', cnt.ct, ''], ['ok', 'پروندهٔ کامل', cnt.ok, 'ok']].map(([f, t, n, c]) => '<button type="button" class="phb-hr ' + c + '" data-phgo="f:' + f + '"><span>' + t + '</span><b>' + toFa(n) + '</b></button>').join('')
        +     (canMatch ? '<button type="button" class="phb-hr ' + (nMatch ? 'r' : 'ok') + '" data-cdxtab="match"><span>منتظر تطبیق (نام، محل، تخصص)</span><b>' + toFa(nMatch) + '</b></button>' : '') + '</div></div></section>'
        +   '<section class="phb-card phb-qa"><h4>کارهای سریع</h4>'
        +     (ed ? '<button type="button" data-cdxnew="1">' + IC.plus + '<span><b>پروندهٔ تازه</b><small>پیمانکار، مشاور، کارفرما، مالک یا تأمین‌کننده</small></span></button>' : '')
        +     (ed ? '<button type="button" data-cdxtab="xl">' + IC.up + '<span><b>ورود گروهی از اکسل</b><small>الگو، راهنمای ستون‌ها و پیش‌نمایش تغییرات</small></span></button>' : '')
        +     '<button type="button" data-ctdxl="out">' + IC.down + '<span><b>خروجی اکسل</b><small>همهٔ پرونده‌ها با تماس، قرارداد و مالی</small></span></button>'
        +     (canMatch ? '<button type="button" data-cdxtab="match">' + IC.match + '<span><b>تطبیق نام‌ها</b><small>' + (nNames ? toFa(nNames) + ' نام شبیه منتظر تصمیم' : 'نام تکراری نمانده') + '</small></span></button>' : '') + '</section>'
        + '</div>'
        + '<div class="phb-row2">'
        +   '<section class="phb-card"><h4>پرکارترین طرف‌ها<button type="button" class="phb-more" data-cdxtab="list">همه ›</button></h4>' + (top.length ? top.map(e => '<button type="button" class="phb-mini" data-ctdo="' + esc(e.k) + '" data-ctdn="' + esc(e.canon) + '">' + ava(e.canon) + '<span><b>' + esc(e.canon) + '</b><small>' + esc([ctrTypeLabel(e.ty), e.inf.nc ? toFa(e.inf.nc) + ' قرارداد' : '', e.n ? toFa(e.n) + ' ردیف گزارش' : ''].filter(Boolean).join(' · ')) + '</small></span>' + ring(e.inf.score) + '</button>').join('') : '<p class="phb-empty">هنوز پرونده‌ای نیست.</p>') + '</section>'
        +   '<section class="phb-card"><h4>نیازمند تکمیل<button type="button" class="phb-more" data-phgo="f:part">همه ›</button></h4>' + (need.length ? need.map(e => '<button type="button" class="phb-mini" data-ctdo="' + esc(e.k) + '" data-ctdn="' + esc(e.canon) + '">' + ava(e.canon) + '<span><b>' + esc(e.canon) + '</b><small class="w" title="' + esc('کم دارد: ' + e.inf.miss.join('، ')) + '">کم دارد: ' + esc(e.inf.miss.join('، ')) + '</small></span>' + ring(e.inf.score) + '</button>').join('') : '<p class="phb-empty">همهٔ پرونده‌ها کامل‌اند ✓</p>') + '</section>'
        + '</div>'
        /* ابزارهای مرتبط با پرونده‌ها که جای دیگری از سامانه‌اند، این‌جا یک‌جا */
        + (function(){ const T = [];
            const tool = (attr, ic, t, d) => T.push('<button type="button" class="phb-rt" ' + attr + '>' + SV(ic) + '<span><b>' + t + '</b><small>' + d + '</small></span></button>');
            try{ if(window.wsCan && window.wsCan('vnd')) tool('data-phtool="vnd"', '<path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4l-5.2 2.7 1-5.8L3.5 9.2l5.9-.9z"/>', 'ارزیابی پیمانکاران', 'امتیاز کیفیت، زمان، ایمنی و همکاری'); }catch(e){}
            tool('data-phtool="kpi"', '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', 'KPI پیمانکاران', 'حضور، ایمنی، کیفیت و موعد هر پیمانکار');
            try{ if(window.ogCanEdit && (window.ogCanEdit() || window.ogTeamLead())) tool('data-phtool="chart"', '<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M12 7.5v4M5 16.5V14h14v2.5M12 11.5V14"/>', 'چارت سازمانی', 'جایگاه افراد و گروه‌ها'); }catch(e){}
            if(adm){ tool('data-acrun="users"', '<circle cx="9" cy="8" r="3.2"/><path d="M3 19c.8-3.2 3.2-5 6-5s5.2 1.8 6 5"/><path d="M16 11l2 2 4-4"/>', 'حساب‌ها و دسترسی', 'کاربر سامانه، سمت و نوع دسترسی هر نفر');
              tool('data-acrun="inv"', '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="M4 7l8 6 8-6"/>', 'دعوت‌ها و درخواست‌ها', 'افزودن نفر تازه به پروژه');
              tool('data-acrun="rpt"', '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', 'مسئولان ثبت روزانه', 'چه کسانی هر روز باید گزارش ثبت کنند'); }
            return T.length ? '<section class="phb-card phb-rts"><h4>ابزارهای مرتبط</h4><div class="phb-rtg">' + T.join('') + '</div></section>' : ''; })()
        + '</div>';
    }
    else if(tab === 'staff'){
      /* پرسنل (سمت و تیم هر نفر) + خلاصهٔ تیم‌ها */
      const T = new Map(); let A = []; try{ A = window.listNamesAll ? window.listNamesAll() : staff; }catch(e){}
      A.forEach(u => { let co = ''; try{ co = window.extPartyOf ? window.extPartyOf(u) || '' : ''; }catch(e){} if(!T.has(co)) T.set(co, []); T.get(co).push(u); });
      const tl = co => { if(!co) return 'تیم مدیریت پروژه'; return co; }, tt = co => { if(!co) return 'pm'; try{ return window.coTypeOf(co); }catch(e){ return 'cons'; } };
      const TT = {pm: ['تیم اصلی', '#3f7a52'], cons: ['مشاور / طراح', '#6d5bb5'], emp: ['کارفرما', '#c0702a'], ctr: ['پیمانکار', '#2f7fa8'], own: ['مالک', '#7a5bc4']};
      const teams = Array.from(T.entries()).sort((a, b) => (a[0] ? 1 : 0) - (b[0] ? 1 : 0) || a[0].localeCompare(b[0], 'fa'));
      body = (phsOk() ? '<div class="phs"><div class="phs-sk"><i></i><i></i><i></i></div></div>' : '') + '<div class="phb-teams">' + teams.map(([co, M]) => { const k = tt(co), x = TT[k] || TT.cons;
          return '<div class="phb-team" style="--c:' + x[1] + '"><div class="phb-tmh"><b>' + esc(tl(co)) + '</b><i>' + x[0] + '</i><em>' + toFa(M.length) + ' نفر</em></div><div class="phb-tmm">'
            + M.slice(0, 8).map(u => '<span title="' + esc(u + ' — ' + (function(){ try{ return roleOf(u) || ''; }catch(e){ return ''; } })()) + '">' + (function(){ try{ return avatarHtml(u, 'sm', true); }catch(e){ return ''; } })() + '</span>').join('') + (M.length > 8 ? '<u>+' + toFa(M.length - 8) + '</u>' : '') + '</div></div>'; }).join('') + '</div>'
        + (adm ? '<div class="phb-orgl"><span><b>ساختار تیم‌ها و سمت‌ها</b><small>واحدهای هر تیم، سرپرست، کارشناس و اجرایی؛ انتقال واحد (مثل انبار) به کارفرما یا مدیریت پیمان</small></span><button type="button" class="phb-b" data-cdxtab="org">باز کردن ›</button></div>' : '')
        + '<div class="phb-sh"><b>پرسنل پروژه</b><small>' + (adm ? 'سمت و تیم هر نفر همین‌جا عوض می‌شود و همه‌جا اعمال می‌شود.' : 'سمت و تیم هر نفر') + '</small></div>'
        + ctdStaffHtml(staff, ctdState.q);
    }
    else if(tab === 'fin'){
      const q = String(ctdState.q || '').trim();
      const L = live.filter(e => (e.inf.nc || e.inf.ns) && (!q || (e.canon + ' ' + ctrNamesOf(e.canon).join(' ')).indexOf(q) !== -1)).map(e => { let T = {}; try{ T = ctrDocsCalc(e.canon, ctrTagsOf(e.inf.c.ct)).tot || {}; }catch(er){} return {e, T}; })
        .sort((a, b) => (b.T.billed || 0) - (a.T.billed || 0));
      const sum = k => L.reduce((t, o) => t + (+o.T[k] || 0), 0);
      body = finSub + '<div class="phb-fsum">' + [['مبلغ قراردادها', sum('amt')], ['جمع صورت وضعیت‌ها', sum('billed')], ['پرداخت‌شده', sum('paid')], ['مانده', sum('rest')]].map(([t, v], i) => '<div class="phb-fs s' + i + '"><small>' + t + '</small><b>' + money(v) + '</b></div>').join('') + '</div>'
        + '<div class="phb-tb"><label class="phb-q">' + DC_I.search + '<input type="search" id="ctdQ" placeholder="جست‌وجوی طرف…" value="' + esc(String(ctdState.q || '')) + '" autocomplete="off"></label></div>'
        + '<div class="phb-tbl fin"><div class="phb-th"><span>طرف</span><span>قرارداد</span><span>مبلغ قراردادها</span><span>صورت وضعیت</span><span>جمع صورت وضعیت</span><span>پرداخت‌شده</span><span>مانده</span><span>پیشرفت پرداخت</span></div>'
        + (L.length ? L.slice(0, ctdState.lim || 60).map(({e, T}) => { const pc = T.billed ? Math.min(100, Math.round((T.paid || 0) * 100 / T.billed)) : 0;
            return '<div class="phb-tr" data-cdxprof="' + esc(e.canon) + '" role="button" tabindex="0"><span class="phb-nm">' + ava(e.canon) + '<b>' + esc(e.canon) + '</b></span><span data-l="قرارداد">' + toFa(T.nc || e.inf.nc || 0) + '</span><span data-l="مبلغ قراردادها">' + money(T.amt) + '</span><span data-l="صورت وضعیت">' + toFa(T.ns || e.inf.ns || 0) + '</span><span data-l="جمع صورت وضعیت">' + money(T.billed) + '</span><span data-l="پرداخت‌شده">' + money(T.paid) + '</span><span data-l="مانده" class="' + (T.rest ? 'r' : '') + '">' + money(T.rest) + '</span><span data-l="پرداخت"><i class="phb-pb"><i style="width:' + pc + '%"></i></i><small>' + toFa(pc) + '٪</small></span></div>'; }).join('')
          : '<div class="phb-empty">طرفی با قرارداد یا صورت وضعیت پیدا نشد.</div>') + '</div>';
    }
    else if(tab === 'match'){
      body = matchSub + gmHtml('names');
    }
    else if(tab === 'loc'){ body = matchSub + '<div class="dc-loc" data-phloc="1">' + gmHtml('loc') + '</div>'; }
    else if(tab === 'db'){ body = matchSub + (function(){ try{ return dbxLaunchHtml(); }catch(e){ return ''; } })(); }
    else if(tab === 'base'){
      let pj = {}; try{ pj = pjCur() || {}; }catch(e){} let nF = 0, nU = 0; try{ nF = spFloors().length; nU = sp.units.size; }catch(e){} let nPos = 0; try{ nPos = ogPositions().filter(x => !x.off).length; }catch(e){} let nDisc = 0; try{ nDisc = discUsage().length; }catch(e){}
      const card = (attr, ic, t, d, st) => '<button type="button" class="phb-bc" ' + attr + '>' + SV(ic) + '<span><b>' + t + '</b><small>' + d + '</small>' + (st ? '<em>' + st + '</em>' : '') + '</span>' + IC.chev + '</button>';
      body = '<p class="phb-mh">اطلاعات پایه‌ای که همهٔ بخش‌های سامانه از آن استفاده می‌کنند؛ درست بودن این‌ها یعنی گزارش‌ها، اسناد و فهرست‌ها درست‌اند.</p><div class="phb-bg">'
        + card('data-pjopen="1"', '<path d="M4 20V8l8-4 8 4v12"/><path d="M9 20v-6h6v6"/>', 'اطلاعات پروژه', 'نام، کاربری، مرحله، موقعیت، کارفرما و مشاور', esc([pj.name, pj.status].filter(Boolean).join(' · ')))
        + card('data-phtool="sp"', '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M4 15h16M10 3v18"/>', 'طبقات، فضاها و واحدها', 'ساختار ساختمان، واحدها و مالکان', toFa(nF) + ' طبقه · ' + toFa(nU) + ' واحد')
        + card('data-cdxtab="loc"', '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>', 'تطبیق محل‌های گزارش‌ها', 'هر محلی که در گزارش آمده به طبقه و فضای درست', nLoc == null ? '' : nLoc ? toFa(nLoc) + ' محل منتظر' : 'همه وصل‌اند ✓')
        + card('data-cdxtab="disc"', '<rect x="3" y="3" width="7" height="7" rx="2"/><circle cx="17.5" cy="6.5" r="3.5"/><path d="M6.5 14l3.5 6h-7z"/><rect x="14" y="14" width="7" height="7" rx="2"/>', 'رشته‌ها و تخصص‌ها', 'یک فهرست برای فعالیت‌ها، افراد، پیمانکاران و اسناد', toFa(nDisc) + ' رشته')
        + card('data-cdxtab="org"', '<rect x="9" y="3" width="6" height="5" rx="1.5"/><rect x="3" y="16" width="6" height="5" rx="1.5"/><rect x="15" y="16" width="6" height="5" rx="1.5"/><path d="M12 8v4M6 16v-2h12v2"/>', 'ساختار تیم‌ها و سمت‌ها', 'واحدها، سرپرست، کارشناس و اجرایی', toFa(nPos) + ' سمت')
        + card('data-dcopen="1"', '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M9.5 13h5M9.5 17h3"/>', 'کدینگ اسناد', 'کد یکتای اسناد و نام فایل‌ها', '')
        + card('data-ptycol="1"', '<circle cx="12" cy="12" r="8.5"/><circle cx="9" cy="9.5" r="1.4"/><circle cx="14.5" cy="8.8" r="1.4"/><circle cx="16" cy="13.5" r="1.4"/><path d="M12 20.5a2.5 2.5 0 0 1 0-5h1.5"/>', 'رنگ طرف‌ها', 'رنگ پیمانکار، کارفرما، مشاور، مالک و پرسنل در همهٔ سایت', '<span class="pty-dots">' + (window.ptyColors ? (function(){ const c = window.ptyColors(); return ['ctr', 'emp', 'cons', 'own', 'pm'].map(k => '<i style="background:' + esc(c[k]) + '"></i>').join(''); })() : '') + '</span>')
        + card('data-acrun="mods"', '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><path d="M15 17h4M17 15v4"/>', 'بخش‌های فعال پروژه', 'روشن یا خاموش کردن بخش‌ها برای همه', '')
        + '</div>';
    }
    else if(tab === 'org'){ body = window.tmHtml ? window.tmHtml() : ''; }
    else if(tab === 'xl'){ body = ctdXlHtml(ed, live.length); }
    else if(tab === 'disc'){ body = matchSub + gmHtml('disc'); }
    else if(tab === 'skill'){ body = matchSub + gmHtml('skill'); }
    else if(tab === 'ct'){ body = finSub + cctHtml(); }
    else{
      const q = String(ctdState.q || '').trim(), f = ctdState.f || 'all', ty = ctdState.ty || '';
      if(ty === 'staff'){ ctdState.ty = ''; }
      const list = ents.filter(e => {
        const I = e.inf;
        if(ty === 'hid'){ if(!e.hid) return false; }
        else if(ty === 'own'){ if(!e.own) return false; }
        else if(ty && ty !== 'staff' && e.ty !== ty) return false;
        if(f === 'ok' && I.score < 5) return false;
        if(f === 'part' && I.score === 5) return false;
        if(f === 'tel' && I.c.p && I.c.p.length) return false;
        if(f === 'ct' && I.nc) return false;
        if(q){ const hay = [e.canon, I.c.fn, I.c.ln, I.c.co, I.c.c, I.c.e, I.c.cn, I.c.d, I.skills.join(' '), I.c.a, (I.c.p || []).join(' '), ctrNamesOf(e.canon).join(' '), I.c.ct].filter(Boolean).join(' '); if(hay.indexOf(q) === -1 && toEn(hay).indexOf(toEn(q)) === -1) return false; }
        return true;
      }).sort(ctdState.sort === 'az' ? ((a, b) => a.canon.localeCompare(b.canon, 'fa')) : ctdState.sort === 'sc' ? ((a, b) => a.inf.score - b.inf.score) : ((a, b) => (b.n + b.docs + b.inf.nc * 3) - (a.n + a.docs + a.inf.nc * 3)));
      const lim = ctdState.lim || 60;
      /* ردیفی که نام شبیهِ تصمیم‌نگرفته دارد، برچسب «نام شبیه» می‌گیرد؛ کلیک = پیشنهادهای تطبیق */
      const dupOf = new Map(); (sug.pairs || []).forEach(pp => { try{ const a1 = normName(ctrCanon(pp.a.name)), b1 = normName(ctrCanon(pp.b.name)); if(!dupOf.has(a1)) dupOf.set(a1, pp.b.name); if(!dupOf.has(b1)) dupOf.set(b1, pp.a.name); }catch(er){} });
      const chip = (k, lb, n, c) => '<button type="button" class="phb-c' + ((ty || '') === k ? ' on' : '') + '" data-cdxty="' + k + '" style="--c:' + (c || '#5b6775') + '"><i></i>' + lb + '<u>' + toFa(n) + '</u></button>';
      const fchip = (k, lb, n) => '<button type="button" class="phb-f' + (f === k ? ' on' : '') + '" data-ctdf="' + k + '">' + lb + ' <u>' + toFa(n) + '</u></button>';
      const row = e => { const I = e.inf, ph = I.c.p && I.c.p[0], reps = (function(){ try{ return ctrRepsOf(I.c).filter(x => x.n); }catch(er){ return []; } })();
        return '<div class="phb-tr cdx-r' + (e.hid ? ' cdx-hid' : '') + (ctdState.selOn ? ' selm' + (ctdState.sel && ctdState.sel.has(e.canon) ? ' sel' : '') : '') + '" data-ctdo="' + esc(e.k) + '" data-ctdn="' + esc(e.canon) + '" role="button" tabindex="0">'
          + '<span class="phb-nm">' + (ctdState.selOn ? '<i class="phb-ck"></i>' : '') + ava(e.canon) + '<span><b>' + esc(e.canon) + '</b><small>' + esc(reps.length ? 'نماینده: ' + reps.slice(0, 2).map(x => x.n).join('، ') : (I.c.cn && ctrExK(I.c.cn) !== ctrExK(e.canon) ? I.c.cn : (ctrNamesOf(e.canon).length > 1 ? toFa(ctrNamesOf(e.canon).length) + ' املا' : ''))) + '</small>'
            + (canMatch && dupOf.has(e.k) ? '<button type="button" class="phb-dup" data-phdup="1" title="«' + esc(dupOf.get(e.k)) + '» شبیه این نام است؛ تصمیم بگیرید">نام شبیه: ' + esc(dupOf.get(e.k)) + '</button>' : '') + '</span></span>'
          + '<span data-l="نوع">' + tyChip(e.ty) + (e.own && e.ty !== 'own' ? tyChip('own') : '') + '</span>'
          + '<span data-l="رشته / تخصص" class="phb-sk">' + esc([I.c.d, I.skills.slice(0, 2).join('، ')].filter(Boolean).join(' · ') || '—') + '</span>'
          + '<span data-l="تماس">' + (ph ? '<a class="phb-tel" href="tel:' + esc(telOf(ph)) + '" dir="ltr">' + IC.tel + toFa(ph) + '</a>' : '<em class="phb-no">ثبت نشده</em>') + '</span>'
          + '<span data-l="قرارداد / ص.و">' + (I.nc || I.ns ? toFa(I.nc) + ' / ' + toFa(I.ns) : '—') + '</span>'
          + '<span data-l="پرونده">' + ring(I.score) + (I.miss.length && ed ? '<small class="phb-miss" title="' + esc('کم دارد: ' + I.miss.join('، ')) + '">' + esc(I.miss[0]) + (I.miss.length > 1 ? ' +' + toFa(I.miss.length - 1) : '') + '</small>' : '') + '</span>'
          + '<span class="phb-act">' + (e.hid ? '<button type="button" class="phb-b" data-cdxrestore="' + esc(e.canon) + '">بازگرداندن</button>' : '<button type="button" class="phb-ib" data-cdxprof="' + esc(e.canon) + '" title="کارت و گزارش‌ها">' + IC.prof + '</button>') + (ed ? '<i class="phb-go">' + IC.chev + '</i>' : '') + '</span></div>'; };
      body = '<div class="phb-tb"><label class="phb-q">' + DC_I.search + '<input type="search" id="ctdQ" placeholder="نام، املای دیگر، نماینده، قرارداد، تلفن یا تخصص…" value="' + esc(String(ctdState.q || '')) + '" autocomplete="off"></label>'
        + '<button type="button" class="phb-b" data-cdxsort="1" title="ترتیب">' + (ctdState.sort === 'az' ? 'الفبایی' : 'پرکارتر اول') + '</button>'
        + (ed && (function(){ try{ return localStorage.getItem('siteLogM.project.v1') && localStorage.getItem('siteLogM.project.v1') !== 'p1'; }catch(e){ return false; } })() ? '<button type="button" class="phb-b" data-ctdimp="1" title="فقط افرادی که انتخاب کنید به این پروژه می‌آیند">آوردن از پروژهٔ دیگر</button>' : '')
        /* ۸۷۱: شروع انتخاب گزینهٔ ⋯ است (data-mxsel)؛ «پایان» در خود نوار انتخاب */
        + (ed && !ctdState.selOn ? '<button type="button" class="phb-b" data-ctdsel="1" data-mxsel="1" data-mx="1" title="علامت زدن چند طرف برای کار گروهی">انتخاب چند مورد</button>' : '')
        + (ed ? '<input type="file" id="ctdFile" accept=".xlsx,.xls,.csv" hidden>' : '') + '</div>'
        + '<div class="phb-cs">' + chip('', 'همه', live.length) + CTR_TYPES.map(([k, lb]) => chip(k, lb, live.filter(e => k === 'own' ? e.own : e.ty === k).length, TYC[k])).join('') + (nHid && ed ? chip('hid', 'حذف‌شده', nHid, '#a33b3b') : '') + '</div>'
        + '<div class="phb-fs2">' + fchip('all', 'همه', live.length) + fchip('part', 'ناقص', cnt.part) + fchip('tel', 'بی‌تلفن', cnt.tel) + fchip('ct', 'بی‌قرارداد', cnt.ct) + fchip('ok', 'کامل', cnt.ok) + '<span class="phb-cnt">' + toFa(list.length) + ' پرونده</span></div>'
        + (ctdState.selOn ? (function(){ ctdState.sel = ctdState.sel || new Set(); ctdState.__vis = list.map(e => e.canon); const all = list.length && list.every(e => ctdState.sel.has(e.canon));
            return '<div class="cdx-selbar"><b><span data-ctdselcnt="1">' + toFa(ctdState.sel.size) + '</span> انتخاب‌شده</b>'
              + '<button type="button" class="mini" data-ctdselall="' + (all ? '0' : '1') + '">' + (all ? 'برداشتن همه' : 'انتخاب همه (' + toFa(list.length) + ')') + '</button>'
              + (ctdState.sel.size ? '<button type="button" class="mini" data-ctdselall="0">هیچ</button>' : '') + '<span></span>'
              + (ty === 'hid' ? '<button type="button" class="mini go" data-ctdbulk="back"' + (ctdState.sel.size ? '' : ' disabled') + '>بازگرداندن</button>'
                              : '<button type="button" class="mini danger" data-ctdbulk="del"' + (ctdState.sel.size ? '' : ' disabled') + '>حذف از پروژه</button>') + '<button type="button" class="mini" data-ctdsel="1">پایان</button></div>'; })() : '')
        + '<div class="phb-tbl"><div class="phb-th"><span>طرف</span><span>نوع</span><span>رشته / تخصص</span><span>تماس</span><span>قرارداد / ص.و</span><span>پرونده</span><span></span></div>'
        + (list.length ? list.slice(0, lim).map(row).join('')
          + (list.length > lim ? '<button type="button" class="phb-moreb" data-ctdmore="1">نمایش ' + toFa(Math.min(60, list.length - lim)) + ' پروندهٔ دیگر · از ' + toFa(list.length) + '</button>' : '')
          : '<div class="phb-empty">پرونده‌ای پیدا نشد.' + (ed && q ? ' <button type="button" class="phb-b pri" data-cdxnew="' + esc(q) + '">+ ثبت «' + esc(q) + '» به‌عنوان پروندهٔ تازه</button>' : '') + '</div>') + '</div>';
    }
    const html = '<div class="phb">' + head + '<div class="phb-g">' + nav + '<div class="phb-m" data-phsec="' + tab + '">' + body + '</div></div></div>';
    /* بخش «فضاها و واحدها» همان ماژول فضاهاست که داخل مرکز پرونده‌ها نشانده می‌شود؛ پیش از بازسازی به جای خودش برمی‌گردد */
    const spA = document.getElementById('spArea');
    if(spA){ if(!window.__spHome) window.__spHome = {p: spA.parentElement, n: spA.nextSibling};
      if(spA.closest('.phb')){ try{ window.__spHome.p.insertBefore(spA, window.__spHome.n && window.__spHome.n.parentElement === window.__spHome.p ? window.__spHome.n : null); }catch(e){ window.__spHome.p.appendChild(spA); } spA.hidden = true; } }
    boxes.forEach(b => { b.innerHTML = html; });
    if(tab === 'staff') boxes.forEach(b => { const h = b.querySelector('.phs'); if(h) phsFill(h); });
    if(tab === 'sp' && spA){ const hh = boxes[0].querySelector('.phb-sphost'); if(hh){ hh.appendChild(spA); spA.hidden = false; try{ spRender(); }catch(e){} } }
    /* گوشی: بخش باز در نوار لغزان دیده شود */
    try{ boxes.forEach(b => { const n = b.querySelector('.phb-n'), on = n && n.querySelector('button.on'); if(on && n.scrollWidth > n.clientWidth + 2){ const r = n.getBoundingClientRect(), o = on.getBoundingClientRect(); n.scrollLeft += (o.left + o.width / 2) - (r.left + r.width / 2); } }); }catch(e){}
    if(focusId) window.refocusQ(focusId);
  }
  /* پرش از نمای کلی به فهرست با فیلتر (نوع یا وضعیت پرونده) */
  document.addEventListener('click', e => {
    /* رشته‌های تکراری: یکی کردن (این بماند) یا «جدا هستند» */
    const dm = e.target.closest && e.target.closest('[data-discmerge], [data-discno]'); if(dm && dm.closest('#ctDir, .ctd-host')){ e.preventDefault(); e.stopImmediatePropagation(); dm.disabled = true;
      (async () => { try{ if(dm.dataset.discmerge){ await discRename(dm.dataset.discmerge, dm.dataset.to); }
          else{ const cur = String((window.pmRule ? window.pmRule('discNo', '') : '') || ''); await window.coRuleSet({discNo: cur.split(';').filter(Boolean).concat([dm.dataset.discno]).join(';')}); try{ window.__pmRules.discNo = cur ? cur + ';' + dm.dataset.discno : dm.dataset.discno; }catch(er){} try{ shrToast('جدا ماندند؛ دیگر پیشنهاد نمی‌شوند'); }catch(er){} } }
        catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); } ctcRepaint(); })(); return; }
    const tl = e.target.closest && e.target.closest('[data-phtool]'); if(tl && tl.closest('#ctDir, .ctd-host')){ e.preventDefault(); e.stopImmediatePropagation(); const k = tl.dataset.phtool;
      try{ if(k === 'sp'){ switchTab('tasks'); window.wsSet('sp'); } else if(k === 'vnd'){ switchTab('tasks'); window.wsSet('vnd'); } else if(k === 'kpi') window.wsFire('fxgo', 'sc'); else if(k === 'chart') window.ogDeskOpen(); else if(k === 'disc') window.discOpen(); }catch(er){} return; }
    const g = e.target.closest && e.target.closest('[data-phgo], [data-phjump], [data-phdup]'); if(!g || !g.closest('#ctDir, .ctd-host')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if(g.dataset.phjump){ const el = document.getElementById('phbKx'); if(el) el.scrollIntoView({behavior: 'smooth', block: 'start'}); return; }
    if(g.dataset.phdup){ ctdState.tab = 'match'; try{ kxState.tab = 'sug'; kxState.open = ''; }catch(er){} ctcRepaint(); setTimeout(() => { const el = document.getElementById('phbKx'); if(el) el.scrollIntoView({behavior: 'smooth', block: 'start'}); }, 60); return; }
    const v = g.dataset.phgo;
    if(v === 'staff'){ ctdState.tab = 'staff'; }
    else if(v.indexOf('ty:') === 0){ ctdState.tab = 'list'; ctdState.ty = v.slice(3); ctdState.f = 'all'; }
    else if(v.indexOf('f:') === 0){ ctdState.tab = 'list'; ctdState.ty = ''; ctdState.f = v.slice(2); }
    ctdState.lim = 60; ctcRepaint(); try{ const m = document.querySelector('.phb-m'); if(m) m.scrollIntoView({block: 'nearest'}); }catch(er){}
  }, true);
  document.addEventListener('click', e => {
    const t = e.target;
    if(!t.closest || !t.closest('#ctDir, .ctd-host')) return;
    const tb = t.closest('[data-cdxtab]'); if(tb){ if(tb.closest('.phb-n') && ctdState.tab !== tb.dataset.cdxtab){ ctdState.ty = ''; ctdState.f = 'all'; ctdState.q = ''; ctdState.lim = 60; } ctdState.tab = tb.dataset.cdxtab; ctcRepaint(); return; }
    const ty = t.closest('[data-cdxty]'); if(ty){ ctdState.ty = ty.dataset.cdxty; ctdState.lim = 60; ctcRepaint(); return; }
    const f = t.closest('[data-ctdf]'); if(f){ ctdState.tab = 'list'; ctdState.f = ctdState.f === f.dataset.ctdf ? 'all' : f.dataset.ctdf; ctdState.lim = 60; ctcRepaint(); return; }
    if(t.closest('[data-cdxsort]')){ ctdState.sort = ctdState.sort === 'az' ? '' : 'az'; ctcRepaint(); return; }
    const nw = t.closest('[data-cdxnew]'); if(nw){ e.stopPropagation(); ctcNewOpen(nw.dataset.cdxnew === '1' ? '' : nw.dataset.cdxnew); return; }
    const pf = t.closest('[data-cdxprof]'); if(pf){ e.stopPropagation(); try{ openContractorProfile(pf.dataset.cdxprof); }catch(err){} return; }
    if(t.closest('a[href^="tel:"]')) return;
    if(t.closest('[data-cdxrestore]')) return;
    const o = t.closest('[data-ctdo]'); if(o){ if(o.closest('.cdx-hid')) return; if(!can('ctr.contact')){ try{ openContractorProfile(o.dataset.ctdn); }catch(err){} return; } ctcOpen(o.dataset.ctdn || o.dataset.ctdo); return; }
    if(t.closest('[data-ctdmore]')){ ctdState.lim = (ctdState.lim || 60) + 60; ctcRepaint(); return; }
  }, true);
  document.addEventListener('keydown', e => { if(e.key !== 'Enter') return; const o = e.target && e.target.closest && e.target.closest('.cdx-r'); if(o && e.target === o) o.click(); });
