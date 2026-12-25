  /* ====== صفحهٔ «پیشرفت فیزیکی» ======
     نمای کل: درصد هر تخصص و جدول طبقه × تخصص. زدن یک تخصص: طبقه‌ها و پیمانکارانش. زدن یک خانه: ثبت درصد.
     شروع: تخصص‌ها و درصد اولیه از فعالیت‌های همین پروژه خوانده می‌شود و با تأیید شما ثبت می‌شود. */
  const pgHas = (s, fk) => pgVal(s, fk, '') != null || spL1(fk).some(o => pgVal(s, fk, o.v) != null);
  const pgRd = n => Math.round(n || 0), pgFk = k => /^\d+$/.test(k) ? toFa(k) : k;
  const pgWho = (s, fk) => pg.a.filter(x => x.s === s && (!x.f.length || x.f.includes(fk))).map(x => x.c);
  const pgScope = x => x.f.length ? x.f.map(k => { const f = spFloors().find(y => y.key === k); return f ? f.label : k; }).join('، ') : 'همهٔ طبقات';
  /* تازه‌ترین ثبت یک تخصص (یا یک طبقه از آن، یا همه) */
  function pgLast(s, fk){ let b = null; pg.v.forEach((o, k) => { const a = k.split('¦'); if((s && a[0] !== s) || (fk && a[1] !== fk) || a[1] === '_' || !o.d) return; if(!b || String(toEn(o.d)) > String(toEn(b.d))) b = o; }); return b; }
  /* هر [تخصص، طبقه، محل، درصد یا null، فضاهای واحد] یک ردیف؛ چندتایی هم‌زمان */
  async function pgPut(R){ for(let i = 0; i < R.length; i += 6) await Promise.all(R.slice(i, i + 6).map(r => pgSave(r[0], r[1], r[2], r[3], r[4]))); }

  /* کارهای رایج ساختمان؛ برای پروژه‌ای که هنوز فهرست تخصص ندارد */
  const PG_TRADES = ['گودبرداری', 'آرماتوربندی', 'قالب‌بندی', 'بتن‌ریزی', 'اسکلت فلزی', 'دیوارچینی', 'بلوک‌چینی', 'کف‌سازی', 'گچ‌کاری', 'نازک‌کاری', 'کاشی‌کاری', 'سرامیک‌کاری', 'سنگ‌کاری', 'نقاشی', 'سقف کاذب', 'عایق‌کاری', 'لوله‌کشی', 'برق‌کشی', 'کابل‌کشی', 'داکت', 'آسانسور', 'نما', 'درب و پنجره', 'آهنگری', 'محوطه‌سازی'];
  const pgTrade = r => { const t = ' ' + normName(pick(r, T.title) || '') + ' '; return PG_TRADES.find(s => { const k = normName(s); return t.includes(k.length < 5 ? ' ' + k + ' ' : k); }) || ''; };
  /* تخصص‌های داخل فعالیت‌ها: چند فعالیت دارد و هر طبقه الان چند درصد است */
  function pgFromTasks(){
    const F = new Set(spFloors().map(f => f.key)), S0 = new Set(pgSkills()), M = new Map();
    (tasksAll || []).forEach(r => { if(!r || r.__adm || r.__admKind) return; const s = tkSkillOf(r) || pgTrade(r); if(!s || S0.has(s)) return; const fl = taskFloorKeysOf(r).filter(k => F.has(k)); if(!fl.length) return;
      const c = tpNow(pick(r, T.id)), p = taskStatus(r).cls === 'done' ? 100 : c && c.p != null ? +c.p : 0; if(!M.has(s)) M.set(s, {s, n: 0, f: new Map()}); const o = M.get(s); o.n++; fl.forEach(k => { if(!o.f.has(k)) o.f.set(k, []); o.f.get(k).push(p); }); });
    return Array.from(M.values(), o => { const f = Array.from(o.f, ([k, L]) => [k, pgRd(L.reduce((a, b) => a + b, 0) / L.length)]); return {s: o.s, n: o.n, f, p: pgRd(f.reduce((t, x) => t + x[1], 0) / (F.size || 1))}; }).sort((a, b) => b.n - a.n);
  }
  function pgPickHtml(L){
    return '<form class="pgk rv-m" data-pgk>' + (L.length ? '<div class="pgk-l">' + L.map((x, i) => '<label class="pgk-i"><input type="checkbox" value="' + esc(x.s) + '"' + (i < 8 ? ' checked' : '') + '><i>' + RV_I.ok + '</i><span><b>' + esc(x.s) + '</b><small>' + toFa(x.n) + ' فعالیت در ' + toFa(x.f.length) + ' طبقه</small></span><em>' + toFa(x.p) + '٪</em></label>').join('') + '</div>' : '')
      + '<label class="ask-f"><u>' + (L.length ? 'تخصص دیگری هم هست؟' : 'نام تخصص') + ' <small>چند نام را با «،» جدا کنید</small></u><input type="text" data-pgkn autocomplete="off" placeholder="مثلاً گچ‌کاری، نازک‌کاری"></label><p class="ask-e" role="alert" hidden></p><button type="submit" class="mini go">شروع پیگیری</button></form>';
  }
  async function pgStart(f){
    const L = pgFromTasks(), er = f.querySelector('.ask-e'), P = Array.from(f.querySelectorAll('input[type=checkbox]:checked')).map(i => i.value), X = Array.from(new Set(P.concat(f.querySelector('[data-pgkn]').value.split(/[،,]/).map(skCanon)).filter(Boolean))).filter(s => !pgSkills().includes(s));
    if(!X.length){ er.textContent = 'دست‌کم یک تخصص را انتخاب کنید یا بنویسید.'; er.hidden = false; return; }
    const b = f.querySelector('[type=submit]'), d = todayShamsi(), by = activeUserName(), R = []; b.disabled = true;
    /* تخصصِ بی‌عدد با طبقهٔ «_» می‌ماند تا در فهرست دیده شود */
    X.forEach(s => { const t = P.includes(s) && L.find(x => x.s === s), A = t ? t.f.filter(x => x[1] > 0) : []; (A.length ? A : [['_', 0]]).forEach(([k, p]) => R.push([pgKey(s, k, ''), {p, d, by}])); });
    try{ await listsPut(R.map(([k, o]) => ({kind: PG_KIND, value: k + '¦' + JSON.stringify(o)})), 'ignore'); }catch(e){ b.disabled = false; er.textContent = friendlyErr(e); er.hidden = false; return; }
    R.forEach(([k, o]) => pg.v.set(k, o)); clearNetCache();
    const sl = document.getElementById('skillList'), has = new Set(sl ? Array.from(sl.options).map(o => normName(o.value)) : []); X.filter(s => !has.has(normName(s))).forEach(s => kxListAdd('تخصص', s).catch(() => {})); mergeIntoList('skillList', X);
    const m = document.getElementById('pgM'); if(m) m.remove(); pg.sk = X.length === 1 ? X[0] : ''; pgRender(); shrToast(X.length === 1 ? '«' + X[0] + '» اضافه شد' : toFa(X.length) + ' تخصص اضافه شد');
  }

  /* یک خانهٔ جدول: پررنگ‌تر = جلوتر */
  const pgCellHtml = (s, f) => { const h = pgHas(s, f.key), p = pgRd(pgFloor(s, f.key)); return '<td><button type="button" class="pgt-x' + (!h ? ' no' : p >= 100 ? ' ok' : '') + '" style="--p:' + p + '" data-pgc="' + esc(f.key) + '" data-pgs="' + esc(s) + '" title="' + esc(s + '، ' + f.label) + '" aria-label="' + esc(s + '، ' + f.label + '، ' + (h ? toFa(p) + ' درصد' : 'ثبت نشده')) + '">' + (!h ? '—' : p >= 100 ? RV_I.ok : toFa(p)) + '</button></td>'; };
  const pgBtn = (a, t, c) => '<button type="button" class="mini' + (c ? ' ' + c : '') + '" ' + a + '>' + t + '</button>';
  function pgAllHtml(SK, F){
    const ed = pgCanE(), all = window.pgAllPct() || 0, l = pgLast(), dn = F.filter(f => SK.every(s => pgFloor(s, f.key) >= 100)).length, more = ed ? pgFromTasks() : [];
    return '<section class="rv-c pgh"><div class="pgh-n"><b>' + toFa(all) + '٪</b><small>پیشرفت کل</small></div><span class="pg-bar"><i style="width:' + all + '%"></i></span>' + rgFacts([[toFa(SK.length), 'تخصص'], [toFa(dn) + ' از ' + toFa(F.length), 'طبقهٔ تمام‌شده'], [l ? esc(toFa(l.d)) : '—', 'آخرین ثبت']])
        + '<div class="pgh-a">' + (ed ? pgBtn('data-pgmany="1"', 'ثبت درصد', 'go') + pgBtn('data-pgnew="1"', '+ تخصص') : '') + pgBtn('data-pgxls="1"', 'اکسل') + '</div></section>'
      + (more.length ? '<button type="button" class="pg-sg" data-pgnew="1">' + toFa(more.length) + ' تخصص دیگر در فعالیت‌ها هست: ' + esc(more.slice(0, 3).map(x => x.s).join('، ')) + (more.length > 3 ? ' و …' : '') + '</button>' : '')
      + '<section class="rv-c"><h5>تخصص‌ها</h5><div class="rv-bs">' + SK.map(s => [s, pgRd(pgSkillPct(s))]).sort((a, b) => b[1] - a[1]).map(([s, p]) => '<button type="button" class="rv-b" data-pgsk="' + esc(s) + '"><span>' + esc(s) + '</span><i><u style="width:' + p + '%"></u></i><b>' + toFa(p) + '٪</b></button>').join('') + '</div></section>'
      + '<section class="rv-c pgt-c"><h5>طبقه به طبقه <em class="pgt-k"><i></i>کم‌تر<i></i><i></i>بیشتر ' + RV_I.ok + ' تمام</em></h5><div class="pgt-w"><table class="pgt"><thead><tr><th>طبقه</th>' + SK.map(s => '<th><button type="button" data-pgsk="' + esc(s) + '">' + esc(s) + '</button></th>').join('') + '<th>میانگین</th></tr></thead><tbody>'
      + F.map(f => '<tr><th title="' + esc(f.label) + '"><span>' + esc(f.label) + '</span></th>' + SK.map(s => pgCellHtml(s, f)).join('') + '<td class="av">' + toFa(pgRd(SK.reduce((t, s) => t + pgFloor(s, f.key), 0) / SK.length)) + '٪</td></tr>').join('') + '</tbody></table></div></section>';
  }
  function pgOneHtml(s, F){
    const ed = pgCanE(), A = pg.a.filter(x => x.s === s), p = pgRd(pgSkillPct(s)), l = pgLast(s), raw = !A.length && !F.some(f => pgHas(s, f.key));
    return '<button type="button" class="rv-bk" data-pgsk="">' + RV_I.bk + 'همهٔ تخصص‌ها</button>'
      + '<section class="rv-c pgh"><div class="pgh-n"><b>' + toFa(p) + '٪</b><small>' + esc(s) + '</small></div><span class="pg-bar"><i style="width:' + p + '%"></i></span>' + rgFacts([[toFa(F.filter(f => pgFloor(s, f.key) >= 100).length) + ' از ' + toFa(F.length), 'طبقهٔ تمام‌شده'], [toFa(A.length), 'پیمانکار'], [l ? esc(toFa(l.d)) : '—', 'آخرین ثبت']])
        + (ed ? '<div class="pgh-a">' + pgBtn('data-pgmany="1"', 'ثبت درصد', 'go') + pgBtn('data-pgctr="1"', '+ پیمانکار') + (raw ? pgBtn('data-pgoff="1"', 'برداشتن از فهرست') : '') + '</div>' : '') + '</section>'
      + (A.length ? '<section class="rv-c"><h5>پیمانکاران این تخصص</h5><div class="pg-cs">' + A.map(x => '<div class="pg-c"><span class="pg-cx"><b>' + esc(x.c) + '</b><small>' + esc(pgScope(x)) + '</small></span>' + pgBar(pgCtrPct(x.c, s)) + (ed ? '<button type="button" class="mtg-x" data-pgarm="' + esc(x.c) + '" aria-label="برداشتن ' + esc(x.c) + '" title="برداشتن">' + RV_I.x + '</button>' : '') + '</div>').join('') + '</div></section>' : '')
      + '<section class="rv-c"><h5>طبقه‌ها</h5><div class="pg-fl">' + F.map(f => { const q = pgRd(pgFloor(s, f.key)), h = pgHas(s, f.key), u = pgLast(s, f.key), w = pgWho(s, f.key); return '<button type="button" class="pg-f" data-pgc="' + esc(f.key) + '" data-pgs="' + esc(s) + '"><span class="pg-cx"><b>' + esc(f.label) + '</b><small>' + esc([w.join('، '), u ? toFa(u.d) + (u.by ? '، ' + u.by : '') : 'ثبت نشده'].filter(Boolean).join(' · ')) + '</small></span>' + pgBar(q, h && q >= 100 ? 'ok' : h ? '' : 'mu') + '</button>'; }).join('') + '</div></section>';
  }
  function pgHtml(){
    const SK = pgSkills(), F = spFloors(), ed = pgCanE(); if(pg.sk && !SK.includes(pg.sk)) pg.sk = '';
    if(!F.length) return '<div class="rv-e"><b>هنوز طبقه‌ای تعریف نشده</b><p>طبقه‌ها را در «اطلاعات پروژه» بنویسید؛ بعد این‌جا درصد هر کار در هر طبقه ثبت می‌شود.</p></div>';
    if(!SK.length){ if(!ed) return '<div class="rv-e"><b>هنوز پیشرفتی ثبت نشده</b><p>وقتی مدیر پروژه پیگیری را شروع کند، درصد هر کار در هر طبقه این‌جا دیده می‌شود.</p></div>'; const L = pgFromTasks();
      return '<section class="rv-c pgk-c"><h3>کدام کارها را دنبال می‌کنید؟</h3><p>' + (L.length ? 'این تخصص‌ها در فعالیت‌های همین پروژه پیدا شد. درصد شروع هر طبقه از همان فعالیت‌ها حساب می‌شود و بعد می‌توانید دقیقش کنید. از آن به بعد، درصد این فعالیت‌ها از همین صفحه خوانده می‌شود.' : 'نام تخصص را بنویسید (مثلاً گچ‌کاری). بعد برای هر طبقه درصد پیشرفتش را ثبت می‌کنید.') + '</p>' + pgPickHtml(L) + '</section>'; }
    return pg.sk ? pgOneHtml(pg.sk, F) : pgAllHtml(SK, F);
  }
  const pgOn = () => { const a = document.getElementById('pgArea'); return !!a && !a.hidden && !!a.offsetParent; };
  /* رفتن به یک تخصص یا برگشتن از آن؛ جای صفحه در نمای کل می‌ماند و «برگشت» گوشی هم همین کار را می‌کند */
  function pgGo(s){ if(s) pg.y = window.scrollY; pg.sk = s; pgRender(); window.scrollTo({top: s ? 0 : pg.y || 0, behavior: 'instant'}); moIn(document.getElementById('pgBody'), s ? 'to' : 'back'); if(s) window.navStep('pgp', () => !!pg.sk && pgOn(), () => pgGo('')); }
  function pgRender(){ const b = document.getElementById('pgBody'); if(!b) return; uiView(b, '<div class="wh-in rv-m pgw">' + spDLs() + pgHtml() + '</div>');
    /* فعالیت‌ها شاید چند لحظه دیرتر برسد؛ پیشنهاد تخصص‌ها از روی آن‌هاست */
    if(!(tasksAll || []).length && !pgSkills().length && (pgRender.n = (pgRender.n || 0) + 1) < 12) setTimeout(() => { if(pgOn() && !b.querySelector('[data-pgkn]:focus')) pgRender(); }, 700); }
  window.pgRender = pgRender;
  window.spGoSkill = (sk, fk) => { pg.sk = pgSkills().includes(sk) ? sk : ''; try{ switchTab('tasks'); window.wsSet('pgp'); }catch(e){} pgRender(); if(fk && pg.sk) pgCell(pg.sk, fk); };

  /* ====== ثبت درصد یک کار: در طبقه (و اگر لازم بود هر محلش جدا) یا در یک واحد (و هر فضایش جدا) ======
     u: واحد · any: انتخاب کار هم در همین پنجره است (از کارت طبقه و واحد) */
  function pgCell(s, fk, u, any){
    const f = spFloors().find(x => x.key === fk); if(!f) return; const ed = pgCanE(), rec = u && pg.v.get(pgKey(s, fk, u)) || {}, RM = rec.pt || {}, L1 = u ? spPartsOf(u).map(t => ({v: t, t})) : spL1(fk), NO = 'ندارد';
    const val = v => u ? RM[v] : pgVal(s, fk, v) == null ? undefined : pgVal(s, fk, v), base = u ? (rec.b != null ? rec.b : rec.p != null ? +rec.p : pgVal(s, fk, '')) : pgVal(s, fk, ''), own = L1.filter(o => val(o.v) !== undefined), w = pgWho(s, fk), last = u ? (rec.d ? rec : null) : pgLast(s, fk);
    const SK = any ? Array.from(new Set(pgFloorSkills(fk).concat(pgSkills()))) : [], txt = v => v === undefined ? '' : v === null ? NO : toFa(v);
    const m = fxModal('pgM', any ? 'ثبت پیشرفت' : esc(s), esc([u ? spUnitLb(u) : f.label].concat(w).join('، ')), '<form class="pgm rv-m" novalidate>' + (SK.length > 1 ? '<label class="ask-f"><u>کار</u><select data-pgs aria-label="کار">' + SK.map(x => '<option' + (x === s ? ' selected' : '') + '>' + esc(x) + '</option>').join('') + '</select></label>' : '')
      + '<div class="pgm-t"><b data-pgo></b><small>' + esc(last ? 'آخرین ثبت: ' + toFa(last.d) + (last.by ? '، ' + last.by : '') : 'هنوز عددی ثبت نشده') + '</small></div>'
      + (ed ? '<input type="range" min="0" max="100" step="5" value="' + (base || 0) + '" data-pgr aria-label="درصد پیشرفت ' + esc(u ? spUnitLb(u) : f.label) + '"><div class="ask-w one">' + [0, 25, 50, 75, 100].map(p => '<button type="button" data-pgq="' + p + '">' + toFa(p) + '٪</button>').join('') + '</div>' : '')
      + (L1.length && (ed || own.length) ? '<details class="mtg-s"' + (own.length || u && any ? ' open' : '') + '><summary>' + (u ? 'هر فضا جدا' : 'هر محل جدا') + ' <em>' + toFa(L1.length) + '</em></summary><p class="rv-hd">خانهٔ خالی یعنی همان درصد کل ' + (u ? 'واحد' : 'طبقه') + '.</p><ul class="pgm-l">' + L1.map(o => { const v = val(o.v); return '<li><span>' + esc(toFa(o.t)) + '</span>'
          + (ed ? (u ? '<button type="button" class="pgm-n" data-pgna aria-pressed="' + (v === null) + '" title="این کار در این فضا انجام نمی‌شود">' + NO + '</button>' : '') + '<input type="text" inputmode="numeric" data-pgl="' + esc(o.v) + '" value="' + txt(v) + '" placeholder="٪" aria-label="درصد ' + esc(o.t) + '">' : '<b>' + (v === undefined ? '—' : v === null ? NO : toFa(v) + '٪') + '</b>') + '</li>'; }).join('') + '</ul></details>' : '')
      + '<p class="ask-e" role="alert" hidden></p>' + (ed ? '<div class="ask-a"><button type="button" class="mini" data-fxx="1">انصراف</button><button type="submit" class="mini go">ثبت</button></div>' : '') + '</form>');
    m.classList.add('ask-bg'); const q = m.querySelector('form'), rg = q.querySelector('[data-pgr]'), er = q.querySelector('.ask-e'); let set = u ? rec.p != null : base != null;
    /* undefined خالی، null «ندارد»، NaN نامعتبر */
    const num = i => { const t = toEn(i.value).replace(/[٪%\s]/g, ''); return t === '' ? undefined : u && t === NO ? null : /^\d+(\.\d+)?$/.test(t) && +t <= 100 ? Math.round(+t) : NaN; }, all = () => ed ? Array.from(q.querySelectorAll('[data-pgl]')).map(num) : L1.map(o => val(o.v));
    const now = () => { const b0 = rg ? +rg.value : base || 0, V = all().map(v => v !== v ? b0 : v).filter(v => v !== null); return V.some(v => v !== undefined) ? V.reduce((t, v) => t + (v === undefined ? b0 : v), 0) / V.length : b0; };
    const show = () => { q.querySelector('[data-pgo]').textContent = toFa(pgRd(now())) + '٪'; if(rg) rg.style.setProperty('--p', rg.value + '%'); q.querySelectorAll('[data-pgq]').forEach(b => b.classList.toggle('on', set && +b.dataset.pgq === +rg.value)); }; show();
    q.addEventListener('input', e => { if(e.target === rg) set = true; er.hidden = true; if(e.target.matches('[data-pgl]') && u) e.target.parentNode.querySelector('[data-pgna]').setAttribute('aria-pressed', num(e.target) === null); show(); });
    q.addEventListener('change', e => { if(e.target.matches('[data-pgs]')) pgCell(e.target.value, fk, u, any); });
    q.addEventListener('click', e => { const b = e.target.closest('[data-pgq]'), n = e.target.closest('[data-pgna]'); if(b){ rg.value = b.dataset.pgq; set = true; show(); } if(n){ const i = n.parentNode.querySelector('input'), on = n.getAttribute('aria-pressed') !== 'true'; i.value = on ? NO : ''; n.setAttribute('aria-pressed', on); show(); } });
    q.addEventListener('submit', async e => { e.preventDefault(); const R = [], I = Array.from(q.querySelectorAll('[data-pgl]')), bad = I.find(i => { const v = num(i); return v !== v; });
      if(bad){ er.textContent = 'درصد باید عددی از ۰ تا ۱۰۰ باشد.'; er.hidden = false; bad.focus(); return; }
      if(u){ const pt = {}; I.forEach(i => { const v = num(i); if(v !== undefined) pt[i.dataset.pgl] = v; }); const n = Object.keys(pt).length; if((n || set) && (JSON.stringify(pt) !== JSON.stringify(RM) || +rg.value !== base || rec.p == null)) R.push([s, fk, u, n ? roomsAvg(L1.map(o => o.v), pt, +rg.value) : +rg.value, n ? {b: +rg.value, pt} : null]); }
      else { if(set && +rg.value !== base) R.push([s, fk, '', +rg.value]); I.forEach(i => { const v = num(i); if(v !== val(i.dataset.pgl)) R.push([s, fk, i.dataset.pgl, v === undefined ? null : v]); }); }
      if(!R.length){ m.remove(); return; } const b = q.querySelector('[type=submit]'); b.disabled = true;
      try{ await pgPut(R); }catch(err){ b.disabled = false; er.textContent = friendlyErr(err); er.hidden = false; pgRender(); ckfSync(); return; }
      m.remove(); pgRender(); ckfSync(); shrToast(s + '، ' + (u ? spUnitLb(u) + ': ' + toFa(R[0][3]) : f.label + ': ' + toFa(pgRd(pgFloor(s, fk)))) + '٪'); });
  }
  /* یک درصد برای چند طبقه با هم */
  async function pgMany(){
    const F = spFloors(), SK = pgSkills(), r = await askForm('ثبت درصد', {sub: pg.sk || '', label: 'درصد پیشرفت', kind: 'num', need: 1, needT: 'درصد را بنویسید.', ph: '۷۵', test: v => +v >= 0 && +v <= 100 ? '' : 'درصد باید از ۰ تا ۱۰۰ باشد.', top: 1, more: pg.sk ? [] : [{k: 's', t: 'تخصص', opts: SK, v: SK[0]}], checks: {t: 'کدام طبقه‌ها؟', opts: F.map(f => f.label)}, ok: 'ثبت'}); if(!r) return;
    const s = pg.sk || r.x.s, L = F.filter(f => r.ck[f.label]).map(f => f.key), p = Math.round(+r.v); if(!L.length){ shrToast('دست‌کم یک طبقه را انتخاب کنید'); return; }
    const own = L.filter(k => spL1(k).some(o => pgVal(s, k, o.v) != null)); if(own.length && !(await askConfirm('درصد جدای محل‌ها', toFa(own.length) + ' طبقه برای واحد یا محل‌هایش عدد جدا دارد. آن عددها کنار گذاشته شود و همهٔ طبقه ' + toFa(p) + '٪ شود؟', 'بله، همه یک عدد'))) return;
    await pgPut(L.flatMap(k => own.includes(k) ? [[s, k, '', p]].concat(spL1(k).filter(o => pgVal(s, k, o.v) != null).map(o => [s, k, o.v, null])) : [[s, k, '', p]])); pgRender(); shrToast(s + ' در ' + toFa(L.length) + ' طبقه: ' + toFa(p) + '٪');
  }
  async function pgCtrAdd(){
    const F = spFloors(), s = pg.sk, r = await askForm('پیمانکار «' + s + '»', {text: 'طبقه‌هایی را که این پیمانکار انجام می‌دهد انتخاب کنید. اگر چیزی انتخاب نشود یعنی همهٔ طبقه‌ها.', kind: 'none', more: [{k: 'c', t: 'پیمانکار', need: 1, list: 'contractorList'}], checks: {t: 'طبقه‌ها', opts: F.map(f => f.label)}, ok: 'ثبت'}); if(!r) return;
    await pgSaveA(r.x.c, s, F.filter(f => r.ck[f.label]).map(f => f.key)); pgRender(); shrToast('«' + r.x.c + '» برای ' + s + ' ثبت شد');
  }
  function pgXls(){ const SK = pgSkills(), aoa = [['طبقه'].concat(SK, 'میانگین')].concat(spFloors().map(f => { const L = SK.map(s => pgRd(pgFloor(s, f.key))); return [f.label].concat(L, pgRd(L.reduce((a, b) => a + b, 0) / (L.length || 1))); }), [['کل'].concat(SK.map(s => pgRd(pgSkillPct(s))), window.pgAllPct() || 0)]);
    return xlsSave('پیشرفت فیزیکی - ' + xlsDay(), [{name: 'پیشرفت فیزیکی', aoa, head: 0, w: xlsWidths(aoa)}]); }
  document.addEventListener('submit', e => { const f = e.target.closest && e.target.closest('[data-pgk]'); if(f){ e.preventDefault(); pgStart(f); } });
  document.addEventListener('click', async e => {
    const b = e.target.closest && e.target.closest('#pgArea [data-pgsk], #pgArea [data-pgc], #pgArea [data-pgmany], #pgArea [data-pgnew], #pgArea [data-pgxls], #pgArea [data-pgctr], #pgArea [data-pgarm], #pgArea [data-pgoff]'); if(!b) return; const D = b.dataset;
    try{
      if(D.pgsk != null) pgGo(D.pgsk);
      else if(D.pgc) pgCell(D.pgs, D.pgc); else if(D.pgmany) await pgMany(); else if(D.pgctr) await pgCtrAdd(); else if(D.pgxls) await pgXls();
      else if(D.pgnew){ const m = fxModal('pgM', 'تخصص تازه', 'درصد شروع هر طبقه از فعالیت‌ها حساب می‌شود', pgPickHtml(pgFromTasks())); m.classList.add('ask-bg'); }
      else if(D.pgarm){ if(await askConfirm('برداشتن پیمانکار', '«' + D.pgarm + '» از «' + pg.sk + '» برداشته شود؟ درصدهای ثبت‌شده می‌ماند.', 'برداشتن')){ await pgSaveA(D.pgarm, pg.sk, null); pgRender(); } }
      else if(D.pgoff){ await pgSave(pg.sk, '_', '', null); pg.sk = ''; pgRender(); }
    }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); }
  });
