  /* ====== ۲) داده پایه ====== */
  /* ====== از نقشه به داده پایه ======
     هر فضا/ریز محلی که در نقشه‌خوان به آن پیوند خورده (شناسنامهٔ فضا: a کف، c سقف، pr محیط،
     w دیوارهای کدگذاری‌شده، cn آیتم‌های شمرده‌شده) یک‌جا ردیف داده پایه می‌شود؛ ردیف‌ها نشان
     `src` دارند و ورود دوباره همان‌ها را به‌روز می‌کند، تکراری نمی‌سازد. */
  function mqCadLocs(L){
    const out = [], P = k => (window.spPPOf ? window.spPPOf(k) : null);
    const add = (k, z, s, t) => { const q = P(k); if(q && (q.a || q.c || q.pr || q.w || q.cn)) out.push({k, f: L.f, z, s, t, q}); };
    if(!L.z) add('F ' + L.f, '', '', 'کل طبقه');
    let Z = []; try{ Z = spL1(L.f); }catch(e){}
    Z.forEach(o => { if(L.z && o.v !== L.z) return;
      if(o.unit){ if(!L.s) add('U ' + o.v, o.v, '', o.t); try{ spPartsOf(o.v).forEach(pt => { if(!L.s || L.s === pt) add(o.v + '/' + pt, o.v, pt, o.t + ' › ' + pt); }); }catch(e){} }
      else if(!L.s) add('F ' + L.f + '/' + o.v, o.v, '', o.t); });
    return out; }
  function mqCadHtml(){
    const C = mqCadLocs(mq.loc), H = mq.cadH || 3;
    if(!C.length) return '<div class="mq-card mqc"><div class="mq-ch"><b>از نقشه</b><small>هنوز هیچ فضایی از این ' + (mq.loc.z ? 'محل' : 'طبقه') + ' در نقشه‌خوان مساحت نگرفته است. در نقشه‌خوان محدوده بکشید و «ثبت در کارت فضا» را بزنید.</small></div></div>';
    const has = x => { let n = 0; mq.b.forEach(e => { if(String(e.src || '').indexOf('cad|' + x.k + '|') === 0) n++; }); return n; };
    return '<div class="mq-card mqc"><div class="mq-ch"><b>از نقشه</b><small>' + toFa(C.length) + ' محل با اندازه از نقشه‌خوان. انتخاب کنید چه چیزی ردیف داده پایه شود؛ ورود دوباره ردیف‌های قبلی همان محل را به‌روز می‌کند.</small></div>'
      + '<div class="mqc-opt"><label><input type="checkbox" data-mqco="floor" checked> کف</label><label><input type="checkbox" data-mqco="slab" checked> سقف</label><label><input type="checkbox" data-mqco="wall" checked> دیوار</label><label><input type="checkbox" data-mqco="cnt" checked> آیتم‌های شمرده‌شده</label>'
      + '<label class="h">ارتفاع دیوار (اگر در نقشه نیامده) <input type="text" inputmode="decimal" data-mqch="1" value="' + toFa(H) + '"> m</label></div>'
      + '<div class="mq-tbl mqc-t"><div class="mq-tr mq-th"><span></span><span>محل</span><span>کف m²</span><span>سقف m²</span><span>محیط m</span><span>دیوار کدگذاری‌شده</span><span>آیتم‌ها</span><span>در داده پایه</span></div>'
      + C.map((x, i) => { const q = x.q, n = has(x);
          /* «کل طبقه» وقتی واحدها/محل‌ها هم اندازه دارند، پیش‌فرض انتخاب نیست (دوبار شمرده نشود) */
          const whole = /^F [^/]+$/.test(x.k) && C.length > 1;
          return '<label class="mq-tr" data-mqci="' + i + '"><span><input type="checkbox" data-mqcl="' + esc(x.k) + '"' + (whole ? '' : ' checked') + '></span><span><b>' + esc(x.t) + '</b>' + (whole ? '<small class="mqc-w">جمع کل؛ با واحدها دوبار شمرده می‌شود</small>' : '') + '</span>'
            + '<span class="mq-c-n">' + (q.a ? qtFmt(q.a) : '<i>—</i>') + '</span><span class="mq-c-n">' + (q.c ? qtFmt(q.c) : '<i>—</i>') + '</span><span class="mq-c-n">' + (q.pr ? qtFmt(q.pr) : '<i>—</i>') + '</span>'
            + '<span>' + (q.w ? toFa(q.w.n) + ' دیوار · ' + qtFmt(q.w.l) + ' m' + (q.w.h ? ' × ' + toFa(q.w.h) : '') : '<i>—</i>') + '</span>'
            + '<span>' + (q.cn ? Object.keys(q.cn).map(c => esc(c) + ' ' + toFa(q.cn[c])).join('، ') : '<i>—</i>') + '</span>'
            + '<span>' + (n ? '<em class="mqc-in">' + toFa(n) + ' ردیف</em>' : '<i>—</i>') + '</span></label>'; }).join('') + '</div>'
      + '<div class="mqc-act"><button type="button" class="mx-btn pri" data-mqcgo="1">افزودن به داده پایه</button><button type="button" class="mx-btn" data-mqcad="0">بستن</button></div></div>';
  }
  /* کلید شناسنامهٔ فضا ← طبقه/محل/محل جزء متره */
  function mqKeyLoc(k){
    let m = /^F ([^/]+)(?:\/(.+))?$/.exec(k); if(m) return {f: m[1], z: m[2] || '', s: ''};
    m = /^U (.+)$/.exec(k); const uz = m ? m[1] : String(k).split('/')[0], pt = m ? '' : String(k).split('/').slice(1).join('/');
    let fk = ''; try{ const o = (window.spCadLocs ? window.spCadLocs() : []).find(x => x.k === k); if(o && o.f) fk = o.f; }catch(e){}
    return fk ? {f: fk, z: uz, s: pt} : null; }
  /* از نقشه‌خوان (دکمهٔ «به متره»): همان محل‌هایی که ثبت شدند، یک‌جا ردیف داده پایه می‌شوند */
  window.mqFromCad = async (keys, kind) => {
    try{ await mqEnsure(); }catch(e){}
    const C = (keys || []).map(k => { const L = mqKeyLoc(k), q = window.spPPOf ? window.spPPOf(k) : null; return L && q ? Object.assign({k, q}, L) : null; }).filter(Boolean);
    const r = mqCadRows(C, {floor: kind !== 'c', slab: kind !== 'f', wall: true, cnt: true}, mq.cadH || 3);
    if(!r.ids.length) return 0; try{ await mqSaveMany(MQ_B, r.ids); }catch(e){ throw e; } try{ qtRender(); }catch(e){} return r.ids.length; };
  function mqCadRows(C, on, H){
    const bySrc = new Map(); mq.b.forEach((e, id) => { if(e.src) bySrc.set(e.src, id); });
    const ids = []; let nNew = 0, nUp = 0;
    const put = (x, tag, o) => { const src = 'cad|' + x.k + '|' + tag; let id = bySrc.get(src), e = id ? mq.b.get(id) : null;
      const base = {f: x.f, src}; if(x.z) base.z = x.z; if(x.s) base.s = x.s;
      if(e){ Object.assign(e, o, base); nUp++; } else { id = mqNid('b'); e = Object.assign({c: mqNextCode(o.t, x.f), q: 1}, o, base); mq.b.set(id, e); nNew++; }
      ids.push(id); };
    C.forEach(x => { const q = x.q;
      if(on.floor && q.a) put(x, 'floor', {t: 'floor', l: Math.round(q.a * 100) / 100, w: 1, n: 'کف · از نقشه'});
      if(on.slab && (q.c || q.a)) put(x, 'slab', {t: 'slab', l: Math.round((q.c || q.a) * 100) / 100, w: 1, n: 'سقف · از نقشه'});
      if(on.wall){ if(q.w && q.w.l) put(x, 'wall', {t: 'wall', l: Math.round(q.w.l * 100) / 100, h: qtNum(q.w.h) || H, n: 'دیوار کدگذاری‌شده (' + toFa(q.w.n) + ')' + (q.w.c ? ' ' + q.w.c : '')});
        else if(q.pr) put(x, 'wall', {t: 'wall', l: Math.round(q.pr * 100) / 100, h: H, n: 'دیوار محیطی · از نقشه'}); }
      if(on.cnt && q.cn) Object.keys(q.cn).forEach(c => { const n = +q.cn[c] || 0; if(n) put(x, 'cn:' + c, {t: 'oth', l: 1, q: n, n: c + ' · از نقشه'}); }); });
    return {ids, nNew, nUp}; }
  async function mqCadImport(){
    const C = mqCadLocs(mq.loc), box = document.querySelector('#qtArea .mqc'); if(!box) return;
    const on = k => { const c = box.querySelector('[data-mqco="' + k + '"]'); return !!(c && c.checked); };
    const pick = new Set(Array.from(box.querySelectorAll('[data-mqcl]')).filter(c => c.checked).map(c => c.dataset.mqcl));
    const H = qtNum((box.querySelector('[data-mqch]') || {}).value) || 3; mq.cadH = H;
    const {ids, nNew, nUp} = mqCadRows(C.filter(x => pick.has(x.k)), {floor: on('floor'), slab: on('slab'), wall: on('wall'), cnt: on('cnt')}, H);
    if(!ids.length){ showDialog('warn', 'چیزی برای افزودن نیست', 'محلی انتخاب نشده یا اندازهٔ انتخاب‌شده در نقشه ثبت نشده است.'); return; }
    mq.cad = false; qtRender();
    try{ await mqSaveMany(MQ_B, ids); shrToast((nNew ? toFa(nNew) + ' ردیف تازه' : '') + (nNew && nUp ? ' · ' : '') + (nUp ? toFa(nUp) + ' ردیف به‌روز شد' : '') + ' — از نقشه'); }
    catch(err){ showDialog('err', 'ثبت کامل نشد', friendlyErr(err)); }
  }
  document.addEventListener('click', e => { const t = e.target; if(!t.closest || !t.closest('#qtArea')) return;
    const b = t.closest('[data-mqcad]'); if(b){ mq.cad = b.dataset.mqcad === '1' ? !mq.cad : false; qtRender(); return; }
    if(t.closest('[data-mqcgo]')) mqCadImport(); });
  function mqBaseHtml(){
    const ed = qtCanE(), L = mq.loc;
    const all = mqElsUnder(L);
    let wa = 0, wd = 0, sa = 0, no = 0, vv = 0; all.forEach(e => { const g = mqGeo(e); if(e.t === 'wall'){ wa += g.a; wd += g.d; no += (e.op || []).reduce((t, o) => t + (mqHas(o.q) ? qtNum(o.q) : 1), 0) * (mqHas(e.q) ? qtNum(e.q) : 1); } else if(e.t === 'slab' || e.t === 'floor') sa += g.a; vv += g.v; });
    let h = '<div class="mq-top">' + mqLocBar((L.f && ed ? '<button type="button" class="mx-btn" data-mqbcp="1">' + MQ_I.cp + '<span>کپی این ' + (L.z ? 'محل' : 'طبقه') + ' به طبقات دیگر</span></button>' : '')
      + (L.f && ed ? '<button type="button" class="mx-btn' + (mq.cad ? ' on' : '') + '" data-mqcad="1" title="مساحت، محیط، دیوارها و آیتم‌های شمرده‌شده در نقشه‌خوان">' + MQ_I.cp + '<span>از نقشه</span></button>' : '')
      + '<button type="button" class="mx-btn" data-mqbx="1">' + MQ_I.xl + '<span>اکسل</span></button><span class="mq-sv"></span>') + '</div>';
    if(mq.cad && L.f && ed) h += mqCadHtml();
    h += mqKpi([['دیوار ناخالص', qtFmt(wa) + ' m²', ''], ['کسورات بازشو', qtFmt(wd) + ' m²', toFa(no) + ' درب و پنجره', 'neg'], ['دیوار خالص', qtFmt(Math.max(0, wa - wd)) + ' m²', ''], ['سقف و کف', qtFmt(sa) + ' m²', ''], ['حجم', qtFmt(vv) + ' m³', '']]);
    if(mq.cp && mq.cp.k === 'b') h += mqCopyHtml();
    h += mqOpTypesHtml(ed);
    /* کل پروژه: خلاصهٔ طبقه‌ها؛ جدول ورود فقط با انتخاب طبقه (پروژهٔ بزرگ هزاران ردیف دارد) */
    if(!L.f){
      const F = spFloors(), by = new Map(); mq.b.forEach(e => { const k = e.f || ''; const o = by.get(k) || {n: 0, wa: 0, sa: 0}; const g = mqGeo(e); o.n++; if(e.t === 'wall') o.wa += g.na; if(e.t === 'slab' || e.t === 'floor') o.sa += g.a; by.set(k, o); });
      return h + '<div class="mq-card"><div class="mq-ch"><b>طبقه‌ها</b><small>طبقه را انتخاب کنید تا جدول ورود داده‌اش باز شود.</small></div><div class="mq-tbl mq-fsum"><div class="mq-tr mq-th"><span>طبقه</span><span>ردیف‌ها</span><span>دیوار خالص m²</span><span>سقف و کف m²</span></div>'
        + F.map(f => { const o = by.get(f.key) || {n: 0, wa: 0, sa: 0}; return '<button type="button" class="mq-tr" data-mqgof="' + esc(f.key) + '"><span class="mq-c-t"><b>' + esc(f.label) + '</b></span><span class="mq-c-n">' + (o.n ? toFa(o.n) : '<i>—</i>') + '</span><span class="mq-c-n b">' + (o.wa ? qtFmt(o.wa) : '<i>—</i>') + '</span><span class="mq-c-n">' + (o.sa ? qtFmt(o.sa) : '<i>—</i>') + '</span></button>'; }).join('') + '</div></div>';
    }
    const A = mqSortEls(all);
    h += '<div class="mq-tbl mq-bt"><div class="mq-tr mq-th"><span>کد</span><span>نوع</span><span>محل</span><span>شرح</span><span>تعداد</span><span>طول</span><span>عرض / ضخامت</span><span>ارتفاع</span><span>سطح</span><span>کسورات</span><span>خالص</span><span>حجم</span><span></span></div>';
    A.forEach(e => { h += mqElRow(e, ed); });
    if(ed) h += mqDraftRow();
    if(!A.length && !ed) h += '<div class="mq-empty sm"><b>در این محل ردیفی نیست</b></div>';
    h += '</div>';
    if(ed) h += '<div class="mq-hint">Enter به خانهٔ بعد می‌رود و در آخرین خانهٔ سطر تازه، ردیف ثبت می‌شود. می‌توانید چند ردیف را از اکسل (کد، نوع، شرح، تعداد، طول، عرض، ارتفاع) در سطر تازه بچسبانید. درب و پنجره را با «کسورات» هر دیوار ثبت کنید.</div>';
    return h;
  }
  function mqLocCell(e){ return esc([e.z ? mqZl(e.z) : '', e.s || ''].filter(Boolean).join(' · ') || '—'); }
  function mqElRow(e, ed){
    const g = mqGeo(e), ro = !ed, t = e.t || 'wall', k = 'data-mqel="' + esc(e.id) + '"', open = mq.xo.has(e.id), nop = (e.op || []).length;
    let h = '<div class="mq-tr mq-er' + (open ? ' open' : '') + '" ' + k + '>'
      + '<span class="mq-c-code">' + mqTx('data-mqef="c" dir="ltr"', toFa(e.c || ''), '', ro) + '</span>'
      + '<span><select data-mqef="t" data-nons="1"' + (ro ? ' disabled' : '') + '>' + Object.keys(MQ_T).map(x => mqOpt(x, MQ_T[x], t === x)).join('') + '</select></span>'
      + '<span class="mq-c-loc">' + mqLocCell(e) + '</span>'
      + '<span>' + mqTx('data-mqef="n"', e.n, 'شرح', ro) + '</span>'
      + '<span class="mq-c-n" data-l="تعداد">' + mqIn('data-mqef="q"', mqHas(e.q) ? e.q : 1, '۱', ro) + '</span>'
      + '<span class="mq-c-n" data-l="طول">' + mqIn('data-mqef="l"', e.l, 'طول', ro) + '</span>'
      + '<span class="mq-c-n" data-l="' + MQ_TW[t] + '">' + mqIn('data-mqef="w"', e.w, MQ_TW[t], ro) + '</span>'
      + '<span class="mq-c-n" data-l="' + MQ_TH[t] + '">' + mqIn('data-mqef="h"', e.h, MQ_TH[t], ro) + '</span>'
      + '<span class="mq-c-n" data-l="سطح" data-mqg="a">' + (g.a ? qtFmt(g.a) : '<i>—</i>') + '</span>'
      + '<span data-l="کسورات">' + (t === 'wall' ? '<button type="button" class="mq-opb' + (nop ? ' has' : '') + '" data-mqop="1">' + (nop ? toFa(nop) + ' کسر · −' + qtFmt(g.d) : (ed ? '+ کسورات' : '—')) + '</button>' : '<i>·</i>') + '</span>'
      + '<span class="mq-c-n b" data-l="خالص" data-mqg="na">' + (g.na ? qtFmt(g.na) : '<i>—</i>') + '</span>'
      + '<span class="mq-c-n" data-l="حجم" data-mqg="v">' + (g.v ? qtFmt(g.v) : '<i>—</i>') + '</span>'
      + '<span class="mq-c-a">' + (ed ? '<button type="button" data-mqedup="1" title="تکثیر">' + MQ_I.cp + '</button><button type="button" class="dng" data-mqerm="1" title="حذف">' + MQ_I.tr + '</button>' : '') + '</span></div>';
    if(open && t === 'wall') h += mqOpsHtml(e, ed);
    return h;
  }
  /* کسورات یک دیوار: هر سطر یک تیپ بازشو (یا ابعاد دستی) × تعداد */
  function mqOpsHtml(e, ed){
    const ro = !ed, T = Array.from(mq.o.entries());
    return '<div class="mq-ops" data-mqops="' + esc(e.id) + '"><div class="mq-oph"><b>کسورات دیوار ' + esc(toFa(e.c || '')) + '</b><small>هر کسر (درب، پنجره، داکت، بازشو…) برای یک عدد از این دیوار؛ در «تعداد مشابه» دیوار خودکار ضرب می‌شود.</small></div>'
      + (e.op || []).map((o, i) => { const d = mqOpDim(o); return '<div class="mq-opr" data-mqo="' + i + '">'
        + '<label class="mq-f"><span>تیپ</span><select data-mqof="k" data-nons="1"' + (ro ? ' disabled' : '') + '><option value="">ابعاد دستی</option>' + T.map(([c, x]) => mqOpt(c, toFa(c) + ' · ' + (x.n || (x.t === 'win' ? 'پنجره' : 'درب')) + ' ' + toFa(x.w) + '×' + toFa(x.h), o.k === c)).join('') + '</select></label>'
        + '<label class="mq-f"><span>شرح</span>' + mqTx('data-mqof="n"', o.n, 'مثلاً درب اتاق', ro) + '</label>'
        + '<label class="mq-f mq-n"><span>تعداد</span>' + mqIn('data-mqof="q"', mqHas(o.q) ? o.q : 1, '۱', ro) + '</label>'
        + '<label class="mq-f mq-n"><span>عرض (m)</span>' + mqIn('data-mqof="w"', o.w, o.k ? toFa(d.w) : 'عرض', ro) + '</label>'
        + '<label class="mq-f mq-n"><span>ارتفاع (m)</span>' + mqIn('data-mqof="h"', o.h, o.k ? toFa(d.h) : 'ارتفاع', ro) + '</label>'
        + '<span class="mq-opa" data-mqoa="1">−' + qtFmt(mqOpA(o)) + ' m²</span>'
        + (ed ? '<button type="button" class="mq-ib dng" data-mqorm="1" title="حذف">' + MQ_I.x + '</button>' : '') + '</div>'; }).join('')
      + (ed ? '<div class="mq-add"><button type="button" data-mqoadd="1">' + MQ_I.plus + 'سطر کسر</button>' + (T.length ? '' : '<small class="mq-na">برای درب و پنجره‌های تکراری، تیپ تعریف کنید تا با یک انتخاب بیایند (اختیاری).</small>') + '</div>' : '') + '</div>';
  }
  function mqDraftRow(){
    const d = mq.dr, t = d.t || 'wall', L = mq.loc, Z = L.f ? mqZones(L.f) : [], P = L.z ? mqParts(L.f, L.z) : [];
    return '<div class="mq-tr mq-er mq-new" data-mqnew="1">'
      + '<span class="mq-c-code">' + mqTx('data-mqnf="c" dir="ltr"', d.c, mqNextCode(t, L.f)) + '</span>'
      + '<span><select data-mqnf="t" data-nons="1">' + Object.keys(MQ_T).map(x => mqOpt(x, MQ_T[x], t === x)).join('') + '</select></span>'
      + '<span class="mq-c-loc">' + (L.s ? mqLocCell(L) : L.z ? (P.length ? '<select data-mqnf="s" data-nons="1"><option value="">' + esc(mqZl(L.z)) + '</option>' + P.map(p => mqOpt(p, p, d.s === p)).join('') + '</select>' : mqLocCell(L))
        : '<select data-mqnf="z" data-nons="1"><option value="">بی‌محل</option>' + Z.map(o => mqOpt(o.v, o.t, d.z === o.v)).join('') + '</select>') + '</span>'
      + '<span>' + mqTx('data-mqnf="n"', d.n, 'ردیف تازه…') + '</span>'
      + '<span class="mq-c-n" data-l="تعداد">' + mqIn('data-mqnf="q"', mqHas(d.q) ? d.q : 1, '۱') + '</span>'
      + '<span class="mq-c-n" data-l="طول">' + mqIn('data-mqnf="l"', d.l, 'طول') + '</span>'
      + '<span class="mq-c-n" data-l="' + MQ_TW[t] + '">' + mqIn('data-mqnf="w"', d.w, MQ_TW[t]) + '</span>'
      + '<span class="mq-c-n" data-l="' + MQ_TH[t] + '">' + mqIn('data-mqnf="h"', d.h, MQ_TH[t]) + '</span>'
      + '<span class="mq-new-go" style="grid-column:span 4"><button type="button" class="mx-btn pri sm" data-mqnadd="1">' + MQ_I.plus + '<span>افزودن</span></button></span><span></span></div>';
  }
  function mqOpTypesHtml(ed){
    const T = Array.from(mq.o.entries()).sort((a, b) => toEn(a[0]).localeCompare(toEn(b[0]), 'en', {numeric: true}));
    return '<details class="mq-card mq-ot"' + (mq.ot ? ' open' : '') + '><summary><b>تیپ‌های کسورات (درب، پنجره، بازشو) — اختیاری</b><small>' + (T.length ? T.map(([c]) => toFa(c)).join('، ') : 'هنوز تعریف نشده — مثلاً D1 درب ۰٫۹×۲٫۱') + '</small>' + MQ_I.dn + '</summary>'
      + '<div class="mq-tbl mq-otl"><div class="mq-tr mq-th"><span>کد</span><span>نوع</span><span>شرح</span><span>عرض (m)</span><span>ارتفاع (m)</span><span>سطح</span><span></span></div>'
      + T.map(([c, x]) => '<div class="mq-tr" data-mqot="' + esc(c) + '"><span class="mq-c-code" dir="ltr">' + esc(toFa(c)) + '</span>'
        + '<span><select data-mqotf="t" data-nons="1"' + (ed ? '' : ' disabled') + '>' + mqOpt('door', 'درب', x.t !== 'win') + mqOpt('win', 'پنجره', x.t === 'win') + '</select></span>'
        + '<span>' + mqTx('data-mqotf="n"', x.n, 'شرح', !ed) + '</span><span class="mq-c-n">' + mqIn('data-mqotf="w"', x.w, '', !ed) + '</span><span class="mq-c-n">' + mqIn('data-mqotf="h"', x.h, '', !ed) + '</span>'
        + '<span class="mq-c-n">' + qtFmt(qtNum(x.w) * qtNum(x.h)) + '</span><span class="mq-c-a">' + (ed ? '<button type="button" class="dng" data-mqotrm="1">' + MQ_I.tr + '</button>' : '') + '</span></div>').join('')
      + (ed ? '<div class="mq-tr mq-new" data-mqotnew="1"><span>' + mqTx('data-mqotn="c" dir="ltr"', '', 'D1') + '</span><span><select data-mqotn="t" data-nons="1">' + mqOpt('door', 'درب', true) + mqOpt('win', 'پنجره', false) + '</select></span>'
        + '<span>' + mqTx('data-mqotn="n"', '', 'مثلاً درب اتاق خواب') + '</span><span class="mq-c-n">' + mqIn('data-mqotn="w"', '', 'عرض') + '</span><span class="mq-c-n">' + mqIn('data-mqotn="h"', '', 'ارتفاع') + '</span>'
        + '<span style="grid-column:span 2"><button type="button" class="mx-btn sm" data-mqotadd="1">' + MQ_I.plus + '<span>افزودن تیپ</span></button></span></div>' : '')
      + '</div></details>';
  }

