  /* فرم گرهٔ آزاد (افزودن/ویرایش) یا اصلاح عنوان طرف بیرونی */
  const mvH = k => k ? '<button type="button" class="mini ogp-mv" data-ogmv="' + esc(k) + '" title="انتقال به جای دیگر چارت">⇄ انتقال به…</button>' : '';
  /* پنجره‌های چارت یکدست — سربرگ ثابت با بستن، بدنهٔ پیمایشی، نوار دکمه‌های ثابت پایین؛ بخش‌های بلند تاشو؛ پیش‌نمایش جای گرهٔ تازه */
  function ogPopDress(pop, closeAttr){
    pop.classList.add('ogc-pop2');
    const hd = pop.querySelector('.ogc-poph'); if(hd && !hd.querySelector('.ogp-x')) hd.insertAdjacentHTML('beforeend', '<button type="button" class="ico-btn ogp-x" ' + closeAttr + ' aria-label="بستن" title="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button>');
    const f = pop.querySelector('.ogp-f'); if(!f) return;
    const fa = f.querySelector(':scope > .ogp-fa'); if(fa) f.appendChild(fa);
    const fold = (el, title, open) => { if(!el || el.closest('details.ogp-dt')) return; const d = document.createElement('details'); d.className = 'ogp-dt'; if(open) d.open = true; d.innerHTML = '<summary>' + title + '</summary>'; el.parentNode.insertBefore(d, el); d.appendChild(el); };
    const fl = f.querySelector(':scope > .og-fl'); if(fl) fold(fl, 'محدودهٔ طبقات' + (fl.querySelector('.on') ? ' · ' + toFa(fl.querySelectorAll('.on').length) + ' طبقه' : ' · کل پروژه'), false);
    const st = f.querySelector(':scope > .og-subt'); if(st) fold(st, 'سرفصل رشته‌ها زیر این گره (اختیاری)', false);
    const lk = f.querySelector(':scope > .og-link'); if(lk) fold(lk, 'اتصال به حساب کاربری', false);
    /* پیش‌نمایش جای گره */
    if(f.dataset.ogxnew){
      const pl0 = f.querySelector('.ogx-pl'); if(!pl0) return; pl0.insertAdjacentHTML('beforeend', '<div class="ogx-pv" aria-live="polite"></div>');
      const lbl = k => { if(k === 'g:root') return 'کل پروژه'; const el = document.querySelector('.og-edit .ogc [data-ogk="' + CSS.escape(k) + '"]'); if(!el) return '—'; return String(((/^g:/.test(k) ? el.querySelector('.ogc-frl b') : null) || el.querySelector('b') || {}).textContent || '—').trim(); };
      const upK = k => { let u = ''; try{ u = ogUpKey(k) || ''; }catch(e){} if(!u && /^p:/.test(k)){ const pn = ogPeople().find(z => 'p:' + nameKey(z) === k); try{ u = 'g:' + ((ogPersonInfo(pn) || {}).side || 'pm'); }catch(e){} } return u || (k === 'g:root' ? '' : 'g:root'); };
      const box = (t, cls) => '<span class="ogx-b' + (cls ? ' ' + cls : '') + '">' + esc(t) + '</span>';
      const draw = () => { const pl = (f.querySelector('input[name="ogxpl"]:checked') || {}).value || 'sub', ref = (f.querySelector('[data-ogxv="ref"]') || {}).value || f.dataset.ogxup;
        const nm = String((f.querySelector('[data-ogxv="n"]') || {}).value || '').trim() || 'گرهٔ تازه', nw = box(nm, 'new'), rf = box(lbl(ref), 'ref'), pa = upK(ref);
        const col = (a, kids) => '<div class="ogx-t">' + a + (kids ? '<i class="ogx-l"></i><div class="ogx-k">' + kids + '</div>' : '') + '</div>';
        const html = pl === 'sub' ? col(rf, nw) : pl === 'peer' ? col(box(pa ? lbl(pa) : 'سطح اول'), rf + nw) : col(box(pa ? lbl(pa) : 'سطح اول'), col(nw, rf));
        f.querySelector('.ogx-pv').innerHTML = '<u>پیش‌نمایش</u>' + html; };
      f.addEventListener('change', draw); f.addEventListener('input', e => { if(e.target.matches('[data-ogxv="n"]')) draw(); }); draw();
    }
  }
  function ogXPop(card, o){
    const old = document.querySelector('.ogc-pop'); if(old) old.remove();
    const box = card.closest('.og2'); if(!box) return;
    const pop = document.createElement('div'); pop.className = 'ogc-pop';
    const P = ogPeople(), pos = ogPositions().filter(x => !x.off).map(x => x.n);
    const dl = '<datalist id="ogxPpl">' + P.map(n => '<option value="' + esc(n) + '">').join('') + '</datalist><datalist id="ogxPos">' + pos.map(n => '<option value="' + esc(n) + '">').join('') + '</datalist>';
    if(o.ext){
      const k = normName(o.ext), ov = og.nodes.get('o:' + k) || {};
      pop.innerHTML = '<div class="ogc-poph"><b>' + esc(o.ext) + '</b><small>عنوان روی چارت</small></div><div class="ogp-f" data-ogxf="o:' + esc(k) + '" data-ogxext="1">' + dl
        + '<label><u>عنوان / سمت</u><input type="text" data-ogxv="d" list="ogxPos" value="' + esc(ov.d || '') + '" placeholder="مثلاً مشاور ناظر سازه"></label>'
        + '<label class="og-chk"><input type="checkbox" data-ogxv="hide"' + (ov.hide ? ' checked' : '') + '> از چارت پنهان شود</label>'
        + '<div class="ogp-fa"><button type="button" class="mini go" data-ogxsave="1">ذخیره</button><button type="button" class="mini" data-ogxclose="1">انصراف</button></div></div>';
    }else if(o.id && (og.nodes.get(o.id) || {}).team){
      /* سرفصل (رشته/واحد): ویرایشگر جدا — عنوان، زیرمجموعهٔ چه کسی/کدام گروه، رنگ؛ بدون نام شخص و اتصال حساب */
      const x = og.nodes.get(o.id) || {}, me = 'x:' + o.id;
      const upK = k => { if(/^x:/.test(k)) return (og.nodes.get(k.slice(2)) || {}).up || ''; if(/^p:/.test(k)){ const n = P.find(z => 'p:' + nameKey(z) === k); if(!n) return ''; const u = (og.per.get(nameKey(n)) || {}).up || ''; if(u) return u; const pp = ogParentOf(n, P); return pp ? 'p:' + nameKey(pp) : ''; } return ''; };
      const below = k => { let c = k, g = 0; while(c && g++ < 40){ if(c === me) return true; c = upK(c); } return false; };
      const opt = (k, t) => below(k) ? '' : '<option value="' + esc(k) + '"' + (x.up === k ? ' selected' : '') + '>' + esc(t) + '</option>';
      const nIn = P.filter(n => below('p:' + nameKey(n)) ).length;
      pop.innerHTML = '<div class="ogc-poph"><b>ویرایش سرفصل</b><small>' + esc(x.disc || x.n || '') + ' · ' + toFa(nIn) + ' نفر زیر این سرفصل</small></div><div class="ogp-f" data-ogxf="' + esc(o.id) + '" data-ogxteam="1">'
        + '<label><u>عنوان سرفصل</u><input type="text" data-ogxv="n" value="' + esc(x.n || x.disc || '') + '" placeholder="مثلاً سازه، معماری، هماهنگی طراحی" autocomplete="off"></label>'
        + '<label><u>زیرمجموعهٔ</u><select data-ogxv="up" data-nons="1">'
        +   '<optgroup label="گروه‌های چارت">' + OG_SIDES.map(([k, t]) => opt('g:' + k, t)).join('') + '</optgroup>'
        +   '<optgroup label="افراد">' + P.map(n => opt('p:' + nameKey(n), n + (ogRoleOf(n) ? ' — ' + ogRoleOf(n) : ''))).join('') + '</optgroup>'
        +   (function(){ const H = Array.from(og.nodes.entries()).filter(([id, y]) => y && y.team && id !== o.id); return H.length ? '<optgroup label="سرفصل‌های دیگر">' + H.map(([id, y]) => opt('x:' + id, y.disc || y.n || '—')).join('') + '</optgroup>' : ''; })()
        +   (x.up && !/^[gpx]:/.test(x.up) ? '<option value="' + esc(x.up) + '" selected>(جای فعلی)</option>' : '')
        + '</select></label>'
        + '<label><u>رنگ</u><select data-ogxv="sd" data-nons="1"><option value="">مثل بالادست</option>' + OG_SIDES.map(([k, t]) => '<option value="' + k + '"' + (x.sd === k ? ' selected' : '') + '>' + t + '</option>').join('') + '</select></label>'
        + '<p class="og-hint">برای گذاشتن افراد زیر این سرفصل، کارتشان را روی سرفصل بکشید. خود سرفصل را هم می‌شود روی کارت یک نفر کشید تا زیرمجموعهٔ او شود.</p>'
        + '<div class="ogp-fa"><button type="button" class="mini go" data-ogxsave="1">ذخیره</button><button type="button" class="mini" data-ogxadd="' + esc(o.id) + '">+ زیرمجموعه</button><button type="button" class="mini bad" data-ogxdel="' + esc(o.id) + '">حذف سرفصل</button><button type="button" class="mini" data-ogxclose="1">انصراف</button></div></div>';
    }else{
      const x = o.id ? (og.nodes.get(o.id) || {}) : {};
      /* گرهٔ تازه — نوع (کارت شخص/سمت یا سرفصل)، جای قرارگیری (زیر / هم‌سطح / بالای) نسبت به گرهٔ مرجع (پیش‌فرض: همان گره‌ای که «+» رویش زده شد) */
      const refHtml = o.id ? '' : (function(){ const seen = new Set(), L = []; const tx = (el, q) => String(((el.querySelector(q) || {}).textContent) || '').trim();
          document.querySelectorAll('.og-edit .ogc [data-ogk]').forEach(el => { const k = el.dataset.ogk; if(seen.has(k) || /^a:/.test(k)) return; seen.add(k);
            const nm = k === 'g:root' ? 'کل پروژه (سطح اول)' : /^g:/.test(k) ? (tx(el, '.ogc-frl b') || tx(el, 'b')) : tx(el, 'b'); if(nm) L.push([k, nm + (/^g:/.test(k) && k !== 'g:root' ? ' (گروه)' : '')]); });
          if(o.up && !seen.has(o.up)) L.unshift([o.up, 'همین گره']);
          return '<div class="ogx-pl"><u>جای قرارگیری</u><span class="ogx-seg" role="radiogroup">' + [['sub', 'زیرمجموعهٔ'], ['peer', 'هم‌سطحِ'], ['sup', 'بالادستِ']].map(([v, t], i) => '<label><input type="radio" name="ogxpl" value="' + v + '"' + (i ? '' : ' checked') + '><span>' + t + '</span></label>').join('') + '</span>'
            + '<select data-ogxv="ref" data-nons="1">' + L.map(([k, t]) => '<option value="' + esc(k) + '"' + (k === o.up ? ' selected' : '') + '>' + esc(t) + '</option>').join('') + '</select></div>'; })();
      pop.innerHTML = '<div class="ogc-poph"><b>' + (o.id ? 'ویرایش کارت' : 'گرهٔ تازه در چارت') + '</b><small>' + (o.id ? 'نام از فهرست افراد یا هر نام دیگر' : 'شخص، سمت یا سرفصل (واحد/رشته)') + '</small></div><div class="ogp-f" data-ogxf="' + esc(o.id || '') + '" data-ogxup="' + esc(o.id ? (x.up || '') : o.up) + '"' + (o.id ? '' : ' data-ogxnew="1"') + '>' + dl
        + (o.id ? '' : '<span class="ogx-seg ogx-kind" role="radiogroup"><label><input type="radio" name="ogxkind" value="p" checked><span>شخص / سمت</span></label><label><input type="radio" name="ogxkind" value="t"><span>سرفصل (واحد، رشته)</span></label></span>')
        + '<label><u>نام</u><input type="text" data-ogxv="n" list="ogxPpl" value="' + esc(x.n || '') + '" placeholder="نام شخص یا واحد" autocomplete="off"></label>'
        + '<label class="ogx-role"><u>سمت</u><input type="text" data-ogxv="r" list="ogxPos" value="' + esc(x.r || '') + '" placeholder="مثلاً ناظر مقیم" autocomplete="off"></label>'
        + refHtml
        + '<label><u>طرف (رنگ)</u><select data-ogxv="sd" data-nons="1"><option value="">مثل بالادست</option>' + OG_SIDES.map(([k, t]) => '<option value="' + k + '"' + (x.sd === k ? ' selected' : '') + '>' + t + '</option>').join('') + '</select></label>'
        + '<div class="ogp-fa"><button type="button" class="mini go" data-ogxsave="1">' + (o.id ? 'ذخیره' : 'افزودن') + '</button>'
        + (o.id ? '<button type="button" class="mini" data-ogxadd="' + esc(o.id) + '">+ زیرمجموعه</button><button type="button" class="mini" data-ogsup="x:' + esc(o.id) + '">+ بالادست</button><button type="button" class="mini bad" data-ogxdel="' + esc(o.id) + '">حذف</button>' : '')
        + '<button type="button" class="mini" data-ogxclose="1">انصراف</button></div>'
        + (function(){ const up = o.id ? 'x:' + o.id : (o.up || ''); if(!up) return ''; let C = []; try{ C = window.discCatalog(); }catch(e){} if(!C.length) return '';
            /* سرفصل‌هایی که همین‌جا هست: تیک‌خورده و قفل */
            const here = new Set(); og.nodes.forEach(y => { if(y && y.team && y.up === up) here.add(y.disc || y.n); });
            const chip = d => '<label class="og-dc' + (here.has(d) ? ' on' : '') + '" data-ogdq="' + esc(d) + '"><input type="checkbox" data-ogsubd="' + esc(d) + '"' + (here.has(d) ? ' checked disabled' : '') + '><span>' + esc(d) + '</span></label>';
            return '<div class="og-subt"><u>سرفصل رشته‌ها <small>رشته‌ها را انتخاب کنید؛ کسانی که سمتشان همان رشته است خودکار زیرش می‌روند</small></u>'
              + '<input type="search" class="og-dcq" data-ogdcq="1" placeholder="جست‌وجوی رشته… (مثلاً حریق، هتلینگ، ترافیک)" autocomplete="off">'
              + '<div class="og-dcl">' + C.map(([m, sub]) => '<div class="og-dcg"><b>' + chip(m) + '</b>' + (sub.length ? '<span>' + sub.map(chip).join('') + '</span>' : '') + '</div>').join('') + '</div>'
              + '<label class="og-dcx"><u>رشتهٔ دیگر</u><input type="text" data-ogdcx="1" placeholder="نام رشته (چند تا را با ، جدا کنید)" autocomplete="off"></label>'
              + '<button type="button" class="mini go" data-ogsubgo="' + esc(up) + '">ساختن سرفصل‌ها</button></div>'; })()

        + (o.id ? (function(){ let A = []; try{ A = window.listNamesAll ? window.listNamesAll() : []; }catch(e){}
            let AP = []; try{ AP = listNames(); }catch(e){}
            const M = x.n ? AP.map(a => ({a, sc: window.idScore ? window.idScore(x.n, a) : 0})).filter(m => m.sc >= 60).sort((p, q) => q.sc - p.sc).slice(0, 3) : [];
            return '<div class="og-link"><u>اتصال به حساب کاربری <small>این جایگاه را به حساب واقعی شخص بدهید؛ سمت، بالادست و زیرمجموعه‌ها منتقل می‌شود</small></u>'
              + (M.length ? '<span class="og-lsug">' + M.map(m => '<button type="button" class="mini" data-ogxlink="' + esc(o.id) + '" data-ogxacc="' + esc(m.a) + '">' + avatarHtml(m.a, 'xs', true) + esc(m.a) + ' <i>' + toFa(m.sc) + '٪</i></button>').join('') + '</span>' : '')
              + '<span class="og-lrow"><input type="text" data-ogxaccin="1" list="ogxAcc" placeholder="نام حساب…" autocomplete="off"><datalist id="ogxAcc">' + A.map(a => '<option value="' + esc(a) + '">').join('') + '</datalist><button type="button" class="mini go" data-ogxlink="' + esc(o.id) + '">اتصال</button></span></div>'; })() : '')
        + '</div>';
    }
    if(o.id || o.ext){ const hd = pop.querySelector('.ogc-poph'); if(hd) hd.insertAdjacentHTML('beforeend', mvH(card.dataset.ogk || '')); }
    box.appendChild(pop); ogPopDress(pop, 'data-ogxclose="1"');
    const r = card.getBoundingClientRect(), br = box.getBoundingClientRect(), ph = pop.offsetHeight || 300, below = window.innerHeight - r.bottom;
    pop.style.top = (below > ph + 16 ? r.bottom - br.top + 8 : Math.max(8, r.top - br.top - ph - 8)) + 'px';
    pop.style.left = Math.max(8, Math.min(r.left - br.left, br.width - 348)) + 'px';
    const f = pop.querySelector('input[type="text"]'); if(f) try{ f.focus(); }catch(e){}
  }
  async function ogXSave(f){
    const v = k => { const el = f.querySelector('[data-ogxv="' + k + '"]'); return !el ? '' : el.type === 'checkbox' ? el.checked : String(el.value || '').trim(); };
    let id = f.dataset.ogxf, obj;
    if(f.dataset.ogxext){ obj = {d: v('d')}; if(v('hide')) obj.hide = 1; if(!obj.d && !obj.hide) obj = null; }
    else if(f.dataset.ogxteam){ if(!v('n')){ showDialog('warn', 'عنوان', 'عنوان سرفصل را بنویسید.'); return; } const cur = og.nodes.get(id) || {};
      obj = Object.assign({}, cur, {n: v('n'), disc: v('n'), up: v('up') || cur.up, sd: v('sd'), team: 1}); if(!obj.sd) delete obj.sd; }
    else if(f.dataset.ogxnew){ if(!v('n')){ showDialog('warn', 'نام', 'نام را بنویسید.'); return; }
      const kind = (f.querySelector('input[name="ogxkind"]:checked') || {}).value || 'p', pl = (f.querySelector('input[name="ogxpl"]:checked') || {}).value || 'sub';
      const ref = v('ref') || f.dataset.ogxup || 'g:root';
      /* بالادستِ گرهٔ مرجع؛ شخصِ بی‌سرپرست = گروه خودش (نه سطح اول) */
      const parentOf = k => { let u = ''; try{ u = ogUpKey(k) || ''; }catch(e){} if(!u && /^p:/.test(k)){ const pn = ogPeople().find(z => 'p:' + nameKey(z) === k); try{ u = 'g:' + ((ogPersonInfo(pn) || {}).side || 'pm'); }catch(e){ u = 'g:pm'; } } return u || 'g:root'; };
      const up = pl === 'sub' ? ref : parentOf(ref);
      id = 'n' + Date.now().toString(36);
      obj = kind === 't' ? {n: v('n'), disc: v('n'), r: '', up, team: 1} : {n: v('n'), r: v('r'), sd: v('sd'), up}; if(!obj.sd) delete obj.sd;
      const b0 = f.querySelector('[data-ogxsave]'); if(b0) b0.disabled = true;
      try{ await ogSaveRow(OG_NODE_KIND, id, obj); og.nodes.set(id, obj);
        /* «بالادستِ»: گرهٔ مرجع زیر گرهٔ تازه می‌رود */
        if(pl === 'sup' && ref !== 'g:root'){ const nu = 'x:' + id;
          if(/^x:/.test(ref)){ const y = Object.assign({}, og.nodes.get(ref.slice(2)) || {}, {up: nu}); await ogSaveRow(OG_NODE_KIND, ref.slice(2), y); og.nodes.set(ref.slice(2), y); }
          else if(/^p:/.test(ref)){ const n = ogPeople().find(z => 'p:' + nameKey(z) === ref); if(n){ const cur = og.per.get(nameKey(n)) || {}, o2 = {side: cur.side || '', up: nu, fl: cur.fl || []}; await ogSaveRow(OG_PER_KIND, n, o2); og.per.set(nameKey(n), Object.assign({n}, o2)); } }
          else if(/^e:/.test(ref)){ const k2 = 'o:' + ref.slice(2), o3 = Object.assign({}, og.nodes.get(k2) || {}, {up: nu}); await ogSaveRow(OG_NODE_KIND, k2, o3); og.nodes.set(k2, o3); }
          else if(/^g:/.test(ref)){ const k2 = 'gp:' + ref.slice(2); await ogSaveRow(OG_NODE_KIND, k2, {up: nu}); og.nodes.set(k2, {up: nu}); } }
        const pp = document.querySelector('.ogc-pop'); if(pp) pp.remove(); ogRepaintChart();
        try{ shrToast('«' + obj.n + '» ' + ({sub: 'زیر', peer: 'هم‌سطحِ', sup: 'بالای'})[pl] + ' گرهٔ انتخابی ساخته شد'); }catch(e){}
        setTimeout(() => { const c = document.querySelector('.og2 [data-ogx="' + CSS.escape(id) + '"]'); if(c){ c.classList.add('og-new'); try{ c.scrollIntoView({block: 'nearest', inline: 'nearest', behavior: 'smooth'}); }catch(e){} setTimeout(() => c.classList.remove('og-new'), 1800); } }, 60); }
      catch(err){ if(b0) b0.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(err)); }
      return; }
    else{ if(!v('n')){ showDialog('warn', 'نام', 'نام را بنویسید.'); return; }
      const cur = id ? (og.nodes.get(id) || {}) : {};
      if(!id) id = 'n' + Date.now().toString(36);
      obj = Object.assign({}, cur, {n: v('n'), r: v('r'), sd: v('sd'), up: f.dataset.ogxup}); if(!obj.sd) delete obj.sd; }
    const b = f.querySelector('[data-ogxsave]'); if(b) b.disabled = true;
    try{ await ogSaveRow(OG_NODE_KIND, id, obj); if(obj) og.nodes.set(id, obj); else og.nodes.delete(id); const pp = document.querySelector('.ogc-pop'); if(pp) pp.remove(); ogRepaintChart(); try{ shrToast('چارت به‌روز شد'); }catch(e){} }
    catch(err){ if(b) b.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(err)); }
  }
  /* «↥ بیرون»: گروهِ گذاشته‌شده زیر گروه دیگر به جای پیش‌فرضش برمی‌گردد */
  document.addEventListener('click', async e => { const go = e.target.closest && e.target.closest('[data-oggout]'); if(!go) return; e.preventDefault(); e.stopPropagation();
    const id = 'gp:' + go.dataset.oggout; try{ await ogSaveRow(OG_NODE_KIND, id, null); og.nodes.delete(id); ogRepaintChart(); try{ shrToast('گروه بیرون آمد؛ برای ثبت «ذخیرهٔ چارت» را بزنید'); }catch(er){} }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); } }, true);
  document.addEventListener('click', async e => {
    const t = e.target; if(!t.closest || !t.closest('.ogc-pop')) return;
    if(t.closest('[data-ogxclose]')){ t.closest('.ogc-pop').remove(); return; }
    const sv = t.closest('[data-ogxsave]'); if(sv){ ogXSave(sv.closest('[data-ogxf]')); return; }
    /* بالادست تازه: یک کارت بالای همین شخص/کارت ساخته می‌شود و همین زیر آن می‌رود */
    const su = t.closest('[data-ogsup]'); if(su){ const k = su.dataset.ogsup, id = 'n' + Date.now().toString(36); let up = '';
      try{ up = ogUpKey(k) || ''; }catch(er){} if(/^p:/.test(up)){ const pn = ogPeople().find(z => 'p:' + nameKey(z) === up); up = pn ? 'p:' + nameKey(pn) : ''; }
      /* سرپرست نداشت: بالادست تازه در همان گروهِ خودش می‌نشیند، نه سطح اول */
      if(!up && /^p:/.test(k)){ try{ const I = ogPersonInfo(su.dataset.ogsupn); up = 'g:' + ((I && I.side) || 'pm'); }catch(er){ up = 'g:pm'; } }
      const nd = {n: 'سرپرست تازه', r: '', up: up || 'g:root'}; await ogSaveRow(OG_NODE_KIND, id, nd); og.nodes.set(id, nd);
      if(/^x:/.test(k)){ const x = Object.assign({}, og.nodes.get(k.slice(2)) || {}, {up: 'x:' + id}); await ogSaveRow(OG_NODE_KIND, k.slice(2), x); og.nodes.set(k.slice(2), x); }
      else{ const n = su.dataset.ogsupn, cur = og.per.get(nameKey(n)) || {}, o = {side: cur.side || '', up: 'x:' + id, fl: cur.fl || []}; await ogSaveRow(OG_PER_KIND, n, o); og.per.set(nameKey(n), Object.assign({n}, o)); }
      const pp = t.closest('.ogc-pop'); if(pp) pp.remove(); ogRepaintChart();
      setTimeout(() => { const c = document.querySelector('.og2 [data-ogx="' + CSS.escape(id) + '"]'); if(c) ogXPop(c, {id}); }, 60); return; }
    const ph = t.closest('[data-ogphide]'); if(ph){ const n = ph.dataset.ogphide, cur = og.per.get(nameKey(n)) || {}, o = Object.assign({side: cur.side || '', up: cur.up || '', fl: cur.fl || []}, ph.dataset.v === '1' ? {hide: 1} : {});
      await ogSaveRow(OG_PER_KIND, n, o); og.per.set(nameKey(n), Object.assign({n}, o)); const pp = t.closest('.ogc-pop'); if(pp) pp.remove(); ogRepaintChart(); return; }
    const sg = t.closest('[data-ogsubgo]'); if(sg){ const up = sg.dataset.ogsubgo, box = sg.closest('.og-subt'), D = Array.from(box.querySelectorAll('[data-ogsubd]:checked:not(:disabled)')).map(c => c.dataset.ogsubd);
      String((box.querySelector('[data-ogdcx]') || {}).value || '').split(/[،,]/).map(x => x.trim()).filter(Boolean).forEach(x => { if(D.indexOf(x) === -1) D.push(x); });
      if(!D.length){ shrToast('رشته‌ها را انتخاب کنید یا نام رشتهٔ دیگر را بنویسید'); return; }
      let i = 0, moved = 0; const P0 = ogPeople();
      for(const d of D){ const id = 'n' + Date.now().toString(36) + (i++), nd = {n: d, r: '', up, team: 1, disc: d}; await ogSaveRow(OG_NODE_KIND, id, nd); og.nodes.set(id, nd);
        /* افرادی که سمتشان همین رشته است (مدیر طراحی سازه، طراح سازه…) و سرپرست تعیین‌شده ندارند، زیر سرفصل خودشان */
        for(const n of P0){ const rl = String(ogRoleOf(n) || ''), cur = og.per.get(nameKey(n)) || {}; if(!rl || rl.indexOf(d) === -1 || (cur.up && !/^g:/.test(cur.up))) continue;
          const o = {side: cur.side || '', up: 'x:' + id, fl: cur.fl || []}; await ogSaveRow(OG_PER_KIND, n, o); og.per.set(nameKey(n), Object.assign({n}, o)); moved++; } }
      const pp = t.closest('.ogc-pop'); if(pp) pp.remove(); ogRepaintChart(); try{ shrToast(toFa(D.length) + ' رشته به‌عنوان سرفصل ساخته شد' + (moved ? '؛ ' + toFa(moved) + ' نفر از روی سمتشان زیر رشتهٔ خود رفتند' : '') + ' — برای ثبت «ذخیرهٔ چارت»'); }catch(er){} return; }
    const lk = t.closest('[data-ogxlink]'); if(lk){ const id = lk.dataset.ogxlink, pop = lk.closest('.ogc-pop'); let n = lk.dataset.ogxacc || String((pop.querySelector('[data-ogxaccin]') || {}).value || '').trim();
      const A = window.listNamesAll ? window.listNamesAll() : []; const hit = A.find(a => nameKey(a) === nameKey(n)); if(!hit){ showDialog('warn', 'حساب پیدا نشد', 'نام را از فهرست حساب‌ها انتخاب کنید. اگر هنوز حساب ندارد، اول در «کاربران» حساب بسازید یا از فرم تکمیل اطلاعات پیشنهادش دهید.'); return; }
      const x = og.nodes.get(id) || {}; if(!(await askConfirm('اتصال به حساب', 'جایگاه «' + (x.r || x.n || '') + '» در چارت به حساب «' + hit + '» داده شود؟' + (x.n && nameKey(x.n) !== nameKey(hit) ? '\n«' + x.n + '» نام دیگرِ همین شخص ثبت می‌شود تا سوابقش به حسابش وصل شود.' : ''), 'اتصال'))) return;
      lk.disabled = true; try{ await ogSlotFill(hit, id); pop.remove(); ogRepaintChart(); try{ shrToast('جایگاه به ' + hit + ' داده شد'); }catch(er){} }catch(er){ lk.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(er)); } return; }
    const ad = t.closest('[data-ogxadd]'); if(ad){ const c = document.querySelector('.og2 [data-ogx="' + CSS.escape(ad.dataset.ogxadd) + '"]'); if(c) ogXPop(c, {up: 'x:' + ad.dataset.ogxadd}); return; }
    const dl = t.closest('[data-ogxdel]'); if(dl){ const id = dl.dataset.ogxdel, x = og.nodes.get(id) || {};
      const sub = Array.from(og.nodes.entries()).filter(([k, y]) => y.up === 'x:' + id);
      if(!(await askConfirm('حذف از چارت', '«' + (x.n || '') + '» از چارت برداشته می‌شود' + (sub.length ? ' و ' + toFa(sub.length) + ' زیرمجموعه‌اش به بالادست او منتقل می‌شوند' : '') + '.', 'حذف'))) return;
      try{ for(const [k, y] of sub){ const y2 = Object.assign({}, y, {up: x.up}); await ogSaveRow(OG_NODE_KIND, k, y2); og.nodes.set(k, y2); }
        await ogSaveRow(OG_NODE_KIND, id, null); og.nodes.delete(id); const pp = document.querySelector('.ogc-pop'); if(pp) pp.remove(); ogRepaintChart(); }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); } return; }
  });
  document.addEventListener('keydown', e => { if(e.key === 'Enter' && e.target.closest && e.target.closest('.ogc-pop [data-ogxf] input[type="text"]')){ e.preventDefault(); ogXSave(e.target.closest('[data-ogxf]')); } });
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-ogpedit]'); if(!b) return; e.preventDefault(); e.stopPropagation(); const c = b.closest('.ogc-n[data-ogn]'); if(c) ogPop(c); }, true);
  function ogPop(card){
    const old = document.querySelector('.ogc-pop'); if(old){ old.remove(); if(old.__n === card.dataset.ogn) return; }
    const n = card.dataset.ogn, P = ogPeople(); const box = card.closest('.og2'); if(!box) return;
    const pop = document.createElement('div'); pop.className = 'ogc-pop'; pop.__n = n;
    pop.innerHTML = '<div class="ogc-poph"><b>' + esc(n) + '</b><small>' + esc(ogRoleOf(n) || 'بدون سمت') + '</small>' + mvH(card.dataset.ogk || '') + '</div>' + ogPerFormHtml(n, P);
    box.appendChild(pop); ogPopDress(pop, 'data-ogxclose="1"');
    const r = card.getBoundingClientRect(), br = box.getBoundingClientRect();
    const ph = pop.offsetHeight || 360, below = window.innerHeight - r.bottom;
    pop.style.top = (below > ph + 16 ? r.bottom - br.top + 8 : Math.max(8, r.top - br.top - ph - 8)) + 'px';
    pop.style.left = Math.max(8, Math.min(r.left - br.left, br.width - 348)) + 'px';
  }
