  /* ====== بتن و آزمایش: حساب نمونه‌ها برای دفتر «بتن‌ریزی» (فیلدها: site-registers.js، رفتار: register-flow.js) ======
     هر بتن‌ریزی: نمونه گرفته شد ← ۷ روزه ← ۲۸ روزه (قبول یا زیر رده) ← تعیین تکلیف زیر رده‌ها.
     قبولی: میانگین ۲۸ روزه دست‌کم برابر رده (C30 ← ۳۰ مگاپاسکال)؛ ۷ روزهٔ کمتر از ۶۵٪ رده فقط هشدار است. */
  const CON_GR = ['C20', 'C25', 'C30', 'C35', 'C40', 'C45', 'C50'];
  const fckOf = g => +(String(g || '').match(/\d+/) || [0])[0] || 0;
  /* نتیجهٔ چند نمونه در یک خانه: «۳۱٫۵، ۳۳، ۳۰» ← نمونه‌ها و میانگین */
  const conNums = v => toEn(v).replace(/[٫/]/g, '.').split(/[^\d.]+/).map(Number).filter(n => n > 0);
  const conAvg = L => Math.round(L.reduce((a, b) => a + b, 0) / L.length * 10) / 10;
  const conBad = v => { const L = conNums(v); return !L.length ? 'عدد مقاومت را بنویسید.' : L.some(n => n > 150) ? 'مقاومت به مگاپاسکال است؛ عددهای بالای ۱۵۰ درست نیست.' : ''; };
  const conRes = (o, r28) => { const f = fckOf(o.g); return r28 ? (f && r28 < f ? 'low' : 'ok') : rgNum(o.r7) ? 't7' : 'cure'; };
  const conWeak = o => !!(o.r7 && fckOf(o.g) && rgNum(o.r7) < .65 * fckOf(o.g));
  const conAge = o => o.date ? faDiff(o.date, todayShamsi()) : null;
  /* آزمایش بعدی: ۷ روزه تا وقتی از ۲۸ روزه دور است، بعد ۲۸ روزه */
  const conNext = o => o.st === 't7' || conAge(o) >= 25 ? 28 : 7;
  const conDue = o => o.date && (o.st === 'cure' || o.st === 't7') ? faAddDays(o.date, conNext(o)) : '';
  /* ردیف‌های پیش از یکی‌شدن با دفترها ({d, f, el, loc, g, v, n, sup, r7, r28}) همان‌طور خوانده می‌شوند؛ با اولین تغییر به شکل تازه ذخیره می‌شوند.
     st پیش از by می‌آید تا جست‌وجوی «منتظر شما» پیدایش کند. */
  function conNorm(x){ const p = x.o; if(p.st || !p.d) return x;
    const o = {date: normDate(p.d) || p.d, item: p.el || '', fl: p.f || '', z: p.loc || '', g: p.g || '', v: p.v || '', n: p.n || '', sup: p.sup || '', r7: p.r7 || '', r28: p.r28 || ''}; o.st = conRes(o, rgNum(o.r28)); o.by = p.by || '';
    try{ o.at = faToDate(o.date).toISOString(); }catch(e){ o.at = ''; } o.log = [{st: 'cure', d: o.date, by: o.by}].concat(o.r7 ? {st: 't7', d: '', by: '', n: toFa(o.r7) + ' مگاپاسکال'} : [], o.r28 ? {st: o.st, d: '', by: '', n: toFa(o.r28) + ' مگاپاسکال'} : []); return {id: x.id, o}; }
  function conRows(){ const L = (fxC.get(REGS.con.kind) || []).map(conNorm), A = L.filter(x => !x.o.no).sort((a, b) => String(a.o.date).localeCompare(String(b.o.date))); let n = L.reduce((m, x) => Math.max(m, parseInt(toEn(x.o.no || '').replace(/\D/g, ''), 10) || 0), 0);
    A.forEach(x => { x.o.no = REGS.con.pre + '-' + String(++n).padStart(3, '0'); }); return L; }
  /* ثبت نتیجه: میانگین می‌ماند و اگر چند نمونه بوده، خود نمونه‌ها هم */
  const conSet = (k, a) => { const L = conNums(a.v), r = {['r' + k]: conAvg(L), ['s' + k]: L.length > 1 ? L : ''}; return r; };
  const conNote = (o, k) => toFa(o['r' + k]) + ' مگاپاسکال' + ((o['s' + k] || []).length ? ' (' + o['s' + k].map(toFa).join('، ') + ')' : '');
  const conAsk = k => ({t: 'نتیجهٔ آزمایش ' + toFa(k) + ' روزه', kind: 'line', need: 1, needT: 'عدد مقاومت را بنویسید.', test: conBad, label: 'مقاومت به مگاپاسکال', ph: 'مثلاً ۳۱٫۵ یا ۳۰، ۳۳، ۳۱', file: 'برگهٔ آزمایشگاه', fk: 'lab' + k, ok: 'ثبت نتیجه',
    text: o => (fckOf(o.g) ? 'برای ردهٔ ' + o.g + ' میانگین ۲۸ روزه باید دست‌کم ' + toFa(fckOf(o.g)) + ' باشد' + (k === 7 ? ' و ۷ روزه معمولاً حدود ' + toFa(Math.round(fckOf(o.g) * .65)) + ' به بالاست' : '') + '. ' : '') + 'اگر چند نمونه شکسته شده، همه را با فاصله یا ویرگول بنویسید؛ میانگین خودکار حساب می‌شود.',
    set: (o, a) => { const r = conSet(k, a); if(k === 28) r.st = conRes(o, r.r28); return r; }, note: o => conNote(o, k)});
  /* کارت آمار: مقاومت ۲۸ روزهٔ هر بتن‌ریزی نسبت به رده‌اش، به ترتیب تاریخ؛ خط = خود رده */
  function conViz(L){ const D = L.filter(o => rgNum(o.r28) && fckOf(o.g)).sort((a, b) => String(a.date).localeCompare(String(b.date))), V = Math.round(L.reduce((t, o) => t + rgNum(o.v), 0)), ok = D.filter(o => rgNum(o.r28) >= fckOf(o.g)).length, P = D.slice(-24), pc = o => rgNum(o.r28) / fckOf(o.g) * 100, G = rgBy(D, o => o.sup).map(([k, v]) => [k, Math.round(v.reduce((t, o) => t + pc(o), 0) / v.length)]);
    return {t: 'مقاومت بتن', s: D.length ? toFa(rgPct(ok, D.length)) + '٪ قبول از ' + toFa(D.length) + ' نتیجهٔ ۲۸ روزه' : toFa(L.length) + ' بتن‌ریزی، هنوز بدون نتیجهٔ ۲۸ روزه',
      h: rgFacts([[toFa(V.toLocaleString('en-US')), 'متر مکعب بتن'], D.length ? [toFa(rgPct(ok, D.length)) + '٪', 'قبول ۲۸ روزه', ok < D.length ? '' : 'ok'] : null, D.length > ok ? [toFa(D.length - ok), 'زیر رده', 'bad'] : null])
        + (P.length > 1 ? '<div class="rv-cq" role="group" aria-label="مقاومت ۲۸ روزه نسبت به رده">' + P.map(o => { const p = pc(o), t = [o.item, toFa(o.date), o.g + '، ' + toFa(o.r28) + ' مگاپاسکال'].filter(Boolean).join(' · '); return '<button type="button" data-rgnoo="' + esc(o.no) + '" class="' + (p < 100 ? 'bad' : '') + '" title="' + esc(t) + '" aria-label="' + esc(t) + '"><i style="height:' + Math.min(100, p / 1.6).toFixed(1) + '%"></i></button>'; }).join('') + '<u><small>رده</small></u></div>' : '')
        + (G.length > 1 ? rgBars(G.sort((a, b) => a[1] - b[1]).slice(0, 5).map(([k, p]) => ({t: k, n: p, v: toFa(p) + '٪ رده', f: 'sup:' + k, c: p < 100 ? 'bad' : ''}))) : '')}; }
