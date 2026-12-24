  /* رشته‌ها و نشان‌ها — فهرست قابل ویرایش (قوانین پروژه «disc.cfg»): نام، کلیدواژه‌ها، رنگ و آیکون هر رشته.
     صفحهٔ «رشته‌ها و نشان‌ها» (میز کار › فنی و مهندسی) هم همین فهرست را نشان می‌دهد و ویرایش می‌کند و رشتهٔ هر پیمانکار را تعیین می‌کند. */
  const DISC_SVG = {
    bolt:'lightning', wrench:'wrench',
    beam:'crane-tower', facade:'grid-nine',
    brush:'paint-brush', brick:'wall',
    tree:'tree', lift:'elevator',
    drop:'drop', earth:'shovel',
    door:'door', fire:'fire',
    pipe:'pipe', ruler:'ruler'
  };
  const DISC_DEF = [
    {t:'برق', k:'برق الکتر', h:46, i:'bolt'}, {t:'تأسیسات مکانیکی', k:'مکانیک تأسیسات تاسیسات لوله گاز تهویه سرمایش گرمایش', h:200, i:'wrench'},
    {t:'سازه', k:'سازه اسکلت بتن آرماتور فلز جوش قالب', h:215, i:'beam'}, {t:'نما', k:'نما سنگ کرتین شیشه', h:182, i:'facade'},
    {t:'معماری و نازک‌کاری', k:'معمار نازک گچ کاشی نقاش سرامیک کف رنگ کابینت', h:285, i:'brush'}, {t:'درب و پنجره', k:'درب پنجره', h:262, i:'door'},
    {t:'بنایی و سفت‌کاری', k:'بنا ابنیه سفت آجر بلوک دیوار', h:20, i:'brick'}, {t:'محوطه', k:'محوطه سبز باغ آسفالت', h:130, i:'tree'},
    {t:'آسانسور', k:'آسانسور بالابر', h:255, i:'lift'}, {t:'عایق‌کاری', k:'عایق ایزوگام آب‌بندی', h:195, i:'drop'}, {t:'عملیات خاکی', k:'خاک گود حفاری تخریب', h:35, i:'earth'},
    {t:'اطفای حریق', k:'حریق اطفا', h:4, i:'fire'}
  ];
  function discList(){ let v = ''; try{ v = window.pmRule ? window.pmRule('disc.cfg', '') : ''; }catch(e){} if(v){ try{ const a = typeof v === 'string' ? JSON.parse(v) : v; if(Array.isArray(a) && a.length) return a; }catch(e){} } return DISC_DEF; }
  window.discList = discList; window.DISC_SVG = DISC_SVG;
  const discSvg = i => icon(DISC_SVG[i] || DISC_SVG.ruler);
  function discFind(d){ const t = String(d || ''); if(!t) return null; const L = discList();
    /* اول نام دقیق رشته (رشتهٔ تعیین‌شده برای پیمانکار)، بعد زودترین کلیدواژه در متن */
    let m = L.find(x => x.t === t.trim()); if(m) return m;
    let best = null, bi = 1e9; L.forEach(x => String(x.k || x.t).split(/\s+/).filter(Boolean).forEach(w => { const i = t.indexOf(w); if(i !== -1 && i < bi){ bi = i; best = x; } })); return best; }
  function discIcon(d){ const m = discFind(d); return m ? {h: +m.h || 205, t: m.t, svg: discSvg(m.i)} : null; }
  window.discIcon = discIcon; window.discFind = discFind;
  window.discOpen = function(focus){
    const ed = (function(){ try{ return canAny('ctr.contact'); }catch(e){ return false; } })();
    let L = discList().map(x => Object.assign({}, x)), tab = focus ? 'ctr' : 'list', q = '', op = -1;
    const ctrs = () => { const M = new Map(); try{ (adminAll || []).forEach(a => { if(a.kind !== 'contract' || !a.row) return; ctrPartySplit(String(pick(a.row,AD.cParty) || '')).forEach(pp => { const c = ctrCanon(pp); if(c) M.set(nameKey(c), c); }); }); }catch(e){}
      try{ Array.from(ctrContacts.values()).forEach(c => { if(c && c.name && (!c.t || c.t === 'ctr' || c.t === 'sup')) M.set(nameKey(c.name), c.name); }); }catch(e){} return Array.from(M.values()).sort((a, b) => a.localeCompare(b, 'fa')); };
    const bdg = (x, sz) => '<span class="dsc-b" style="--dh:' + (+x.h || 205) + (sz ? ';--sz:' + sz + 'px' : '') + '">' + discSvg(x.i) + '</span>';
    const paint = () => {
      let h = '<div class="dsc"><div class="dsc-tabs"><button type="button" data-dsct="list" class="' + (tab === 'list' ? 'on' : '') + '">رشته‌ها<i>' + toFa(L.length) + '</i></button><button type="button" data-dsct="ctr" class="' + (tab === 'ctr' ? 'on' : '') + '">پیمانکاران</button></div>';
      if(tab === 'list'){
        h += '<p class="dsc-hint">هر رشته یک آیکون و رنگ دارد؛ کلیدواژه‌ها از روی عنوان قرارداد یا رشتهٔ ثبت‌شده رشتهٔ پیمانکار را پیدا می‌کنند.' + (ed ? '' : ' (فقط مشاهده)') + '</p><div class="dsc-l">'
          + L.map((x, i) => '<div class="dsc-r' + (op === i ? ' op' : '') + '" data-dsci="' + i + '">' + (ed ? '<button type="button" class="dsc-bb" data-dscop="1" title="تغییر آیکون و رنگ">' + bdg(x, 38) + '</button>' : bdg(x, 38))
            + '<div class="dsc-f"><input class="dsc-n" value="' + esc(x.t) + '" placeholder="نام رشته"' + (ed ? '' : ' disabled') + '><input class="dsc-k" value="' + esc(x.k || '') + '" placeholder="کلیدواژه‌ها با فاصله"' + (ed ? '' : ' disabled') + '></div>'
            + (ed ? '<button type="button" class="dsc-x" data-dscdel="1" title="حذف رشته" aria-label="حذف">×</button>' : '')
            + (ed && op === i ? '<div class="dsc-ed"><div class="dsc-ics">' + Object.keys(DISC_SVG).map(k => '<button type="button" class="' + (k === x.i ? 'on' : '') + '" data-dscic="' + k + '" title="' + k + '">' + discSvg(k) + '</button>').join('') + '</div>'
              + '<div class="dsc-hs">' + [4, 20, 35, 46, 130, 182, 195, 200, 215, 255, 262, 285, 330].map(v => '<button type="button" class="' + (+x.h === v ? 'on' : '') + '" data-dsch="' + v + '" style="--dh:' + v + '"></button>').join('') + '</div></div>' : '') + '</div>').join('') + '</div>'
          + (ed ? '<div class="dsc-ft"><button type="button" class="mini" data-dscadd="1">+ رشتهٔ تازه</button><button type="button" class="mini" data-dscreset="1">پیش‌فرض</button><button type="button" class="mini go" data-dscsave="1">ذخیره</button></div>' : '');
      }else{
        const C = ctrs().filter(n => !q || n.indexOf(q) !== -1);
        h += '<label class="dsc-q"><input type="search" data-dscq="1" placeholder="جست‌وجوی پیمانکار…" value="' + esc(q) + '"></label><div class="dsc-cl">'
          + C.map(n => { let d0 = ''; try{ d0 = ctrDiscOf(n) || ''; }catch(e){} const auto = !d0; const m = discFind(d0) || (function(){ try{ const b = ctrDiscBadge(n); const t = (b.match(/title="([^"]*)"/) || [])[1]; return t ? discFind(t) : null; }catch(e){ return null; } })();
            return '<div class="dsc-c' + (focus && nameKey(n) === nameKey(focus) ? ' hl' : '') + '">' + (m ? bdg(m, 30) : '<span class="dsc-b none">—</span>') + '<b>' + esc(n) + '</b>'
              + '<select data-dscfor="' + esc(n) + '"' + (ed ? '' : ' disabled') + '><option value="">' + (m && auto ? 'خودکار: ' + esc(m.t) : 'خودکار') + '</option>' + L.map(x => '<option' + (!auto && m && m.t === x.t ? ' selected' : '') + '>' + esc(x.t) + '</option>').join('') + '</select></div>'; }).join('') + '</div>';
      }
      return h + '</div>'; };
    const M = fxModal('discM', 'رشته‌ها و نشان‌ها', 'آیکون و رنگ هر رشته، و رشتهٔ هر پیمانکار', paint(), true);
    const B = M.querySelector('.fx-bd'); const re = () => { uiView(B, paint()); if(focus){ const hl = B.querySelector('.dsc-c.hl'); if(hl) hl.scrollIntoView({block:'center'}); } };
    re();
    B.addEventListener('input', e => { const r = e.target.closest('[data-dsci]'); if(r){ const x = L[+r.dataset.dsci]; if(e.target.classList.contains('dsc-n')) x.t = e.target.value; if(e.target.classList.contains('dsc-k')) x.k = e.target.value; }
      if(e.target.matches('[data-dscq]')){ q = e.target.value.trim(); const c = e.target.selectionStart; re(); const i = B.querySelector('[data-dscq]'); if(i){ i.focus(); try{ i.setSelectionRange(c, c); }catch(er){} } } });
    B.addEventListener('change', async e => { const sl = e.target.closest('[data-dscfor]'); if(!sl) return; const n = sl.dataset.dscfor; sl.disabled = true;
      try{ const o = Object.assign({}, ctrContactOf(n) || {}); delete o.name; if(sl.value) o.d = sl.value; else delete o.d; await ctrContactSave(n, o); try{ DISC_C.clear(); DISC_C.__ct = null; }catch(er){} shrToast('رشتهٔ «' + n + '» ذخیره شد'); re(); }
      catch(er){ sl.disabled = false; showDialog('err', 'ذخیره نشد', friendlyErr(er)); } });
    B.addEventListener('click', async e => { const t = e.target;
      const tb = t.closest('[data-dsct]'); if(tb){ tab = tb.dataset.dsct; re(); return; }
      const r = t.closest('[data-dsci]'), x = r ? L[+r.dataset.dsci] : null;
      if(t.closest('[data-dscop]') && x){ op = op === +r.dataset.dsci ? -1 : +r.dataset.dsci; re(); return; }
      const ic = t.closest('[data-dscic]'); if(ic && x){ x.i = ic.dataset.dscic; re(); return; }
      const hh = t.closest('[data-dsch]'); if(hh && x){ x.h = +hh.dataset.dsch; re(); return; }
      if(t.closest('[data-dscdel]') && x){ L.splice(+r.dataset.dsci, 1); op = -1; re(); return; }
      if(t.closest('[data-dscadd]')){ L.push({t:'رشتهٔ تازه', k:'', h:205, i:'ruler'}); op = L.length - 1; re(); const l = B.querySelector('.dsc-r.op .dsc-n'); if(l){ l.focus(); l.select(); } return; }
      if(t.closest('[data-dscreset]')){ L = DISC_DEF.map(y => Object.assign({}, y)); op = -1; re(); return; }
      const sv = t.closest('[data-dscsave]'); if(sv){ sv.disabled = true; const v = L.filter(y => String(y.t || '').trim()).map(y => ({t: y.t.trim(), k: String(y.k || '').trim(), h: +y.h || 205, i: y.i || 'ruler'}));
        try{ await window.coRuleSet({'disc.cfg': JSON.stringify(v)}); window.__pmRules['disc.cfg'] = JSON.stringify(v); try{ DISC_C.clear(); DISC_C.__ct = null; }catch(er){} shrToast('رشته‌ها ذخیره شد'); sv.disabled = false; }
        catch(er){ sv.disabled = false; showDialog('err', 'ذخیره نشد', friendlyErr(er)); } } });
  };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-discfor]'); if(!b || b.tagName === 'SELECT') return; e.preventDefault(); e.stopPropagation(); window.discOpen(b.dataset.discfor); }, true);
  const DISC_C = new Map(); let DISC_T = 0;
  function ctrDiscBadge(n){ if(!n) return ''; if(Date.now() - DISC_T > 30000){ DISC_C.clear(); DISC_C.__ct = null; DISC_T = Date.now(); }
    if(!DISC_C.has(n)){ let d = ''; try{ d = ctrDiscOf(n) || ''; }catch(e){}
      /* بی‌رشتهٔ ثبت‌شده: عنوان یا موضوع آخرین قرارداد همین طرف (مثلاً «قرارداد بنایی») */
      if(!discIcon(d)){ try{ if(!DISC_C.__ct){ const M = new Map(); (adminAll || []).forEach(a => { if(a.kind !== 'contract' || !a.row) return; const t = String(pick(a.row,AD.cTitle) || '') + ' ' + String(pick(a.row,AD.cSubject) || '') + ' ' + String(pick(a.row,AD.cType) || '');
            ctrPartySplit(String(pick(a.row,AD.cParty) || '')).forEach(pp => { const k = nameKey(ctrCanon(pp)); if(k && discIcon(t)) M.set(k, t); }); }); DISC_C.__ct = M; }
          d = DISC_C.__ct.get(nameKey(ctrCanon(n))) || d; }catch(e){} }
      DISC_C.set(n, discIcon(d)); }
    const ic = DISC_C.get(n); return ic ? '<i class="ava-dc" style="--dh:' + ic.h + '" title="' + esc(ic.t) + '" data-discfor="' + esc(n) + '">' + ic.svg + '</i>' : ''; }
  /* رشتهٔ یک پیمانکار ({h,t,svg} یا null) — برای چیپ رشته در سربرگ کارت */
  function ctrDiscInfo(n){ if(!n) return null; ctrDiscBadge(n); return DISC_C.get(n) || null; }
  window.ctrDiscBadge = ctrDiscBadge; window.ctrDiscInfo = ctrDiscInfo;
