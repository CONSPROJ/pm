  /* ====== ثبت دما: حد مجاز، محل‌ها و نمودار برای دفتر «ثبت دما» (فیلدها: site-registers.js، رفتار: register-flow.js) ======
     هر ثبت: طبقه + محل + دمای چه چیزی = یک «محل اندازه‌گیری» (tmpKey). روند، آخرین دما و نوبت بعدی برای هر محل حساب می‌شود.
     حد مجاز هر موضوع از «قوانین سامانه» می‌آید و کاربر می‌تواند برای یک محل حد دیگری بنویسد؛ حدی که هنگام ثبت بوده
     در خود ردیف می‌ماند (b) تا با عوض شدن قانون، نتیجهٔ ثبت‌های قبل عوض نشود. */
  /* [نام، پیشوند قانون، کمترین، بیشترین] */
  const TMP_SJ = [['هوای محیط', 'tmpAir', 5, 35], ['بتن تازه', 'tmpMix', 5, 32], ['بتن در حال گیرش', 'tmpCure', 5, 70], ['سطح رنگ و چسب', 'tmpSurf', 5, 35], ['تجهیزات', 'tmpEq', 0, 60], ['سایر']];
  RULE_DEFS.push(['ثبت دما', [['tmpPhoto', 'دما فقط با عکس ثبت شود', true, 'خاموش: عکس اختیاری است', '']].concat(TMP_SJ.filter(x => x[1]).flatMap(([t, k, a, b]) => [[k + 'Lo', t + ': کمترین دمای مجاز', a, '', 'درجه'], [k + 'Hi', t + ': بیشترین دمای مجاز', b, '', 'درجه']]))]);
  const TMP_EV = {'هر روز': 1, 'هر هفته': 7};
  /* «۲۴٫۵» و «−۳» با علامت در جای درست، هر جای متن فارسی */
  const tmpN = v => { const s = toFa(String(Math.round(+v * 10) / 10)).replace('.', '٫'); return s[0] === '-' ? '\u2066−' + s.slice(1) + '\u2069' : s; };
  const tmpG = v => '\u2066' + tmpN(v).replace(/[\u2066\u2069]/g, '') + '°\u2069', tmpD = v => tmpN(v) + ' درجه', tmpHas = v => v !== '' && v != null;
  const tmpRg = b => !b || (b[0] == null && b[1] == null) ? '' : b[0] == null ? 'تا ' + tmpD(b[1]) : b[1] == null ? 'از ' + tmpD(b[0]) : tmpN(b[0]) + ' تا ' + tmpD(b[1]);
  function tmpLim(o){ const s = TMP_SJ.find(x => x[0] === o.sj) || [], f = (v, k, d) => tmpHas(v) ? +v : s[1] ? pmRule(s[1] + k, d) : null; return [f(o.lo, 'Lo', s[2]), f(o.hi, 'Hi', s[3])]; }
  const tmpSt = (v, b) => b[0] == null && b[1] == null ? 'rec' : b[0] != null && v < b[0] ? 'lo' : b[1] != null && v > b[1] ? 'hi' : 'ok';
  const tmpOff = o => { const b = o.b || [], v = +o.v; return b[0] != null && v < b[0] ? tmpD(b[0] - v) + ' کمتر از حد مجاز' : b[1] != null && v > b[1] ? tmpD(v - b[1]) + ' بیشتر از حد مجاز' : ''; };
  const tmpKey = o => [o.fl, nameKey(o.z || ''), o.sj].join('|'), tmpPl = o => [rgF(o.fl), toFa(o.z || '')].filter(Boolean).join('، ');
  const tmpAt = o => String(o.date || '') + ' ' + (o.tm || ''), tmpAsc = (a, b) => tmpAt(a).localeCompare(tmpAt(b)) || String(a.at || '').localeCompare(String(b.at || ''));
  /* آخرین ثبت هر محل؛ برای همین یک بار کشیدن صفحه نگه داشته می‌شود */
  let tmpLs = null;
  function tmpLast(o){ if(!tmpLs){ tmpLs = new Map(); const R = fxC.has(REGS.tmp.kind) ? regRows('tmp') : RGP.get('tmp') || []; R.forEach(x => { const k = tmpKey(x.o), y = tmpLs.get(k); if(!y || tmpAsc(y, x.o) < 0) tmpLs.set(k, x.o); }); setTimeout(() => { tmpLs = null; }, 0); } return tmpLs.get(tmpKey(o)); }
  /* نوبت بعدی، فقط روی آخرین ثبت همان محل */
  const tmpDue = o => { const n = TMP_EV[o.ev], l = n && o.date && tmpLast(o); return l && l.no === o.no ? faAddDays(o.date, n) : ''; };
  /* پیش از ثبت: ساعت و عدد درست، و حد مجازِ همین لحظه. [خانه، پیام] یعنی ثبت نشود */
  function tmpChk(o, p){
    const m = /^(\d{1,2})(?:[:٫.](\d{1,2}))?$/.exec(toEn(o.tm || '').replace(/\s/g, '')); if(o.tm && (!m || +m[1] > 23 || +(m[2] || 0) > 59)) return ['tm', 'ساعت را مثل ۱۴:۳۰ بنویسید.'];
    if(m) o.tm = m[1].padStart(2, '0') + ':' + (m[2] || '0').padStart(2, '0');
    if(!isFinite(+o.v) || Math.abs(+o.v) > 1000) return ['v', 'دما را به درجهٔ سانتی‌گراد بنویسید.']; if(o.date > todayShamsi()) return ['date', 'تاریخ ثبت نمی‌تواند در آینده باشد.'];
    if(!(p && p.b && p.sj === o.sj && String(p.lo || '') === String(o.lo || '') && String(p.hi || '') === String(o.hi || ''))) o.b = tmpLim(o);
    if(o.b[0] != null && o.b[1] != null && o.b[0] > o.b[1]) return ['lo', 'حد پایین از حد بالا بیشتر است.']; o.rgt = tmpRg(o.b); return null; }
  /* زیر خانهٔ دما: همین عدد در محدوده هست یا نه، و آخرین دمای همین محل */
  function tmpSc(o){ const b = tmpLim(o), r = tmpRg(b), v = tmpHas(o.v) && isFinite(+o.v), s = v ? tmpSt(+o.v, b) : '', l = o.fl && o.z && tmpLast(o), a = !o.sj ? '' : s === 'lo' || s === 'hi' ? tmpOff({v: o.v, b}) : s === 'ok' ? 'در محدودهٔ مجاز' : r ? 'محدودهٔ مجاز: ' + r : 'بدون حد مجاز';
    return '<p class="rv-sc tmx-sc ' + (s === 'ok' ? 'ok' : s === 'lo' || s === 'hi' ? 'bad' : '') + '"' + (a ? '' : ' hidden') + '>' + a + (s && r ? ' <small>(' + r + ')</small>' : '') + (l && l.no !== o.no ? '<small class="l">آخرین دمای این محل: ' + tmpD(l.v) + '، ' + toFa(l.date) + '</small>' : '') + '</p>'; }
  /* محل‌های پیشنهادی یک طبقه: آنچه قبلاً دمایش ثبت شده، بعد واحدها و فضاهای همان طبقه */
  const tmpPlaces = fl => regRows('tmp').filter(x => !fl || x.o.fl === fl).map(x => x.o.z).concat(ckT(() => (fl ? [fl] : spFloors().map(f => f.key)).flatMap(k => spL1(k).map(z => z.t)), []));
  { const F = e => e.target.closest && e.target.closest('#regM.rg-tmp .rg-form'), live = e => { const f = F(e), s = f && f.querySelector('.tmx-sc'); if(s) s.outerHTML = tmpSc(regRead(f, Object.assign({}, RG.draft))); };
    ['input', 'change'].forEach(v => document.addEventListener(v, live));
    document.addEventListener('focusin', e => { const f = F(e); if(f && e.target.matches('[data-rgf="z"]')) dlFill('rgTmpZ', tmpPlaces(f.querySelector('[data-rgf="fl"]').value)); }, true);
    /* صفحه‌کلید عددی آیفون منفی ندارد */
    document.addEventListener('click', e => { const b = F(e) && e.target.closest('[data-rgneg]'); if(!b) return; const i = b.parentElement.querySelector('input'), v = i.value.trim(); i.value = /^[-−]/.test(v) ? v.slice(1) : '−' + v; i.dispatchEvent(new Event('input', {bubbles: true})); i.focus(); }); }

  /* نمودار یک محل: زمان از چپ به راست، نوار کم‌رنگ = محدودهٔ مجاز؛ هر نقطه همان ثبت را باز می‌کند */
  function tmpLine(L, cur){
    const P = L.slice(-60), d0 = P[0].date, mn = o => { const m = /^(\d+):(\d+)/.exec(o.tm || ''); return m ? (+m[1] * 60 + +m[2]) / 1440 : .5; }, X = o => faDiff(d0, o.date) + mn(o), z = P[P.length - 1], b = z.b || [], V = P.map(o => +o.v).concat(b.filter(x => x != null)), lo = Math.min(...V), hi = Math.max(...V);
    const st = [1, 2, 5, 10, 20, 50, 100, 200].find(s => (hi - lo) / s <= 4) || 500, ya = Math.floor(lo / st) * st, yb = Math.max(Math.ceil(hi / st), Math.floor(lo / st) + 1) * st, tk = []; for(let v = ya; v <= yb; v += st) tk.push(v);
    const same = d0 === z.date, tx = o => same ? toFa(o.tm || '') : toFa(String(o.date).slice(5)), n = Math.min(P.length, frmMob() ? 3 : 5), xs = Array.from({length: n}, (_, i) => P[Math.round(i * (P.length - 1) / Math.max(1, n - 1))]), seen = new Set();
    return pctLines({s: [{t: 'دما (درجهٔ سانتی‌گراد)', c: 'act', p: P.map(o => [X(o), +o.v, (tmpSt(+o.v, o.b || []) === 'lo' || tmpSt(+o.v, o.b || []) === 'hi' ? 'bad' : '') + (cur && cur.no === o.no ? ' cur' : ''), 'data-rgnoo="' + esc(o.no || '') + '"', tmpD(o.v) + '، ' + toFa(o.date) + (o.tm ? ' ساعت ' + toFa(o.tm) : '')])}],
      x: xs.map(o => [X(o), tx(o)]).filter(x => !seen.has(x[1]) && seen.add(x[1])), y: {a: ya, b: yb, t: tk, f: tmpN}, band: b[0] == null && b[1] == null ? null : [b[0] == null ? ya : b[0], b[1] == null ? yb : b[1], 'محدودهٔ مجاز']}); }
  /* خط کوچک کنار هر محل */
  function tmpSpark(L){ const P = L.slice(-16), b = P[P.length - 1].b || [], V = P.map(o => +o.v), lo = Math.min(...V, b[0] == null ? Infinity : b[0]), hi = Math.max(...V, b[1] == null ? -Infinity : b[1]), r = hi - lo || 1, Y = v => (29 - (v - lo) / r * 26).toFixed(1), X = i => (P.length < 2 ? 110 : 4 + i / (P.length - 1) * 212).toFixed(1);
    return '<svg class="tmx-l" viewBox="0 0 220 32" width="220" height="32" aria-hidden="true">' + (b[0] == null && b[1] == null ? '' : '<rect x="0" width="220" rx="3" y="' + Y(b[1] == null ? hi : b[1]) + '" height="' + (Y(b[0] == null ? lo : b[0]) - Y(b[1] == null ? hi : b[1])).toFixed(1) + '"/>') + (P.length > 1 ? '<path d="' + P.map((o, i) => (i ? 'L' : 'M') + X(i) + ' ' + Y(+o.v)).join(' ') + '"/>' : '') + '<circle cx="' + X(P.length - 1) + '" cy="' + Y(+P[P.length - 1].v) + '" r="3"/></svg>'; }
  const tmpAgo = o => { const n = rgLate(o.date); return n === 0 ? o.tm ? 'امروز ' + toFa(o.tm) : 'امروز' : n === 1 ? 'دیروز' : n > 1 && n < 30 ? toFa(n) + ' روز پیش' : toFa(o.date || ''); };
  let tmpAll = false;
  /* بالای دفتر: هر محل با آخرین دما و روندش؛ با انتخاب یک محل، نمودار کامل همان محل */
  function tmpViz(L){
    const G = rgBy(L, tmpKey).map(([k, v]) => { v.sort(tmpAsc); const z = v[v.length - 1]; return {k, v, z, bad: z.st === 'lo' || z.st === 'hi'}; }).sort((a, b) => b.bad - a.bad || tmpAsc(b.z, a.z)), one = G.find(g => RG.vf === 'pt:' + g.k), nb = G.filter(g => g.bad).length;
    if(one && one.v.length > 1){ const V = one.v.map(o => +o.v); return {t: tmpPl(one.z) + '، ' + one.z.sj, s: toFa(V.length) + ' ثبت، از ' + tmpN(Math.min(...V)) + ' تا ' + tmpD(Math.max(...V)), h: tmpLine(one.v)}; }
    const S = tmpAll || G.length < 8 ? G : G.slice(0, 6);
    return {t: 'دمای هر محل', s: toFa(G.length) + ' محل' + (nb ? '، ' + toFa(nb) + ' محل خارج از حد' : ''), h: '<div class="tmx-ps">' + S.map(g => { const t = tmpPl(g.z); return '<button type="button" class="tmx-p' + (g.bad ? ' bad' : '') + (one === g ? ' on' : '') + '" data-rgvf="' + esc('pt:' + g.k) + '" data-rgvt="' + esc(t + '، ' + g.z.sj) + '">' + (g.z.ph ? '<img data-fximg="' + esc(g.z.ph) + '" alt="">' : '<i class="ph">' + secI('tmp') + '</i>')
      + '<span><b>' + esc(t) + '</b><small>' + esc(g.z.sj || '') + (tmpRg(g.z.b) ? '، مجاز ' + tmpRg(g.z.b) : '') + '</small></span>' + tmpSpark(g.v) + '<strong>' + tmpG(g.z.v) + '<small>' + tmpAgo(g.z) + '</small></strong></button>'; }).join('') + '</div>' + (S.length < G.length ? '<button type="button" class="rv-more" data-tmxall="1">' + toFa(G.length - S.length) + ' محل دیگر</button>' : '')}; }
