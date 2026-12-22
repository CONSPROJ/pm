  /* ====== گزارش‌های بخش «گزارش‌ها» برای دفترهای تازه: ریسک، فنی و مهندسی، تأخیرات و هوا، برنامهٔ زمان‌بندی ====== */
  const RR_KINDS = ['rsk', 'eng', 'dly', 'sch', 'cst', 'mnt', 'vnd', 'rcn', 'site', 'pf'];
  function rrKpi(lb, v, sub, cls){ return '<div class="pc-k ' + (cls || '') + '"><u>' + lb + '</u><b>' + v + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>'; }
  function rrHead(t, sub, k){ if(!RC_LIST.some(x => x.k === k)) return '<div class="pc-head"><div><b>' + t + '</b><small>' + sub + '</small></div></div>'; return '<div class="pc-head"><div><b>' + t + '</b><small>' + sub + '</small></div><span class="rr-acts"><button type="button" class="mini" data-rcrun="' + k + '|pdf">PDF</button><button type="button" class="mini" data-rcrun="' + k + '|xls">اکسل</button></span></div>'; }
  const rrTbl = (head, rows) => rows.length ? '<div class="pc-tw"><table class="pc-t"><thead><tr>' + head.map(h => '<th>' + h + '</th>').join('') + '</tr></thead><tbody>' + rows.map(r => '<tr>' + r.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>' : '<div class="pc-none">موردی نیست.</div>';
  const rrEmpty = (t, k, how) => '<div class="pc rr"><div class="pc-head"><div><b>' + t + '</b></div></div><div class="empty">' + how + '<br><button type="button" class="mini go" data-rropen="' + k + '" style="margin-top:10px">باز کردن بخش</button></div></div>';
  async function regRepHtml(kind){
    const ld = ks => Promise.all(ks.map(k => fxList(REGS[k].kind, true).catch(() => [])));
    if(kind === 'rsk'){ await ld(['rsk']); const L = rgL('rsk'); if(!L.length) return rrEmpty('گزارش ریسک', 'rsk', 'هنوز ریسکی ثبت نشده است.');
      const act = L.filter(o => o.st === 'open' || o.st === 'mit'), sc = o => regScore(o), hi = act.filter(o => sc(o) >= 15), noR = act.filter(o => !String(o.resp || '').trim()), over = act.filter(o => o.due && daysSince(o.due) > 0);
      let hm = '<div class="rr-hm"><span class="rr-ax">ردیف: احتمال · ستون: اثر</span><span></span>' + [1, 2, 3, 4, 5].map(i => '<span class="rr-hh">' + toFa(i) + '</span>').join('');
      for(let p = 5; p >= 1; p--){ hm += '<span class="rr-hh">' + toFa(p) + '</span>'; for(let i = 1; i <= 5; i++){ const n = act.filter(o => rgN(o.p) === p && rgN(o.i) === i).length, s = p * i; hm += '<span class="rr-c ' + (s >= 15 ? 'h' : s >= 8 ? 'm' : 'l') + '" title="احتمال ' + toFa(p) + ' × اثر ' + toFa(i) + ' = ' + toFa(s) + '">' + (n ? toFa(n) : '') + '</span>'; } }
      hm += '</div>';
      const cats = {}; act.forEach(o => { const c = o.cat || 'سایر'; cats[c] = cats[c] || {v: 0, n: 0}; cats[c].v += sc(o); cats[c].n++; });
      const st = s => (REGS.rsk.st.find(x => x[0] === s) || [0, s])[1];
      return '<div class="pc rr">' + rrHead('گزارش ریسک پروژه', toFa(act.length) + ' ریسک فعال از ' + toFa(L.length), 'rsk')
        + '<div class="pc-kpis">' + rrKpi('ریسک فعال', toFa(act.length)) + rrKpi('ریسک بالا', toFa(hi.length), 'امتیاز ۱۵ به بالا', hi.length ? 'bad' : 'ok') + rrKpi('بدون اقدام کاهشی', toFa(noR.length), '', noR.length ? 'warn' : 'ok')
          + rrKpi('بازبینی گذشته', toFa(over.length), '', over.length ? 'warn' : 'ok') + rrKpi('رخ‌داده', toFa(L.filter(o => o.st === 'hit').length)) + rrKpi('میانگین امتیاز', toFa((act.reduce((t, o) => t + sc(o), 0) / Math.max(1, act.length)).toFixed(1)), 'از ۲۵') + '</div>'
        + '<div class="rr-2"><section class="pc-sec"><h4>نقشهٔ حرارتی ریسک‌های فعال</h4>' + hm + '</section>'
        + '<section class="pc-sec"><h4>امتیاز ریسک بر اساس دسته</h4>' + pcBars(Object.entries(cats).map(([k, v]) => ({k, v: v.v, n: v.n})).sort((a, b) => b.v - a.v), 'امتیاز', 'ریسک فعالی نیست.') + '</section></div>'
        + '<section class="pc-sec"><h4>ریسک‌های بالا و مهم</h4>' + rrTbl(['شماره', 'شرح', 'دسته', 'امتیاز', 'مسئول', 'اقدام کاهشی', 'بازبینی', 'وضعیت'], act.slice().sort((a, b) => sc(b) - sc(a)).slice(0, 15).map(o => [esc(toFa(o.no || '')), '<b>' + esc(o.item || '') + '</b>', esc(o.cat || ''), '<b class="' + (sc(o) >= 15 ? 'bad' : sc(o) >= 8 ? 'warn' : '') + '">' + toFa(sc(o)) + '</b>', esc(o.own || ''), o.resp ? esc(o.resp) : '<span class="bad">ندارد</span>', o.due ? '<span class="' + (daysSince(o.due) > 0 ? 'bad' : '') + '">' + toFa(o.due) + '</span>' : '—', esc(st(o.st))])) + '</section></div>'; }
    if(kind === 'eng'){ await ld(['rfi', 'smt', 'itp']); const R = rgL('rfi'), S = rgL('smt'), I = rgL('itp'); if(!R.length && !S.length && !I.length) return rrEmpty('گزارش فنی و مهندسی', 'rfi', 'هنوز RFI، مدرک یا ITP ثبتی ندارد.');
      const ro = R.filter(o => o.st === 'open'), rl = ro.filter(o => o.due && daysSince(o.due) > 0);
      const resp = R.map(o => { const a = (o.log || []).find(l => l.st === 'ans'); return a && o.log[0] ? rgDays(o.log[0].d, a.d) : null; }).filter(x => x != null);
      const sc = s => S.filter(o => o.st === s).length, idone = I.filter(o => o.st === 'pass' || o.st === 'fail');
      const byC = {}; S.forEach(o => { const k = o.ctr || '—'; byC[k] = byC[k] || {v: 0, n: 0}; byC[k].n++; if(o.st === 'C' || o.st === 'B') byC[k].v++; });
      const itpC = {}; I.forEach(o => { if(o.st !== 'fail') return; const k = o.ctr || '—'; itpC[k] = (itpC[k] || 0) + 1; });
      return '<div class="pc rr">' + rrHead('گزارش فنی و مهندسی', 'RFI · ارسال مدارک · ITP', 'rfi')
        + '<div class="pc-kpis">' + rrKpi('RFI منتظر پاسخ', toFa(ro.length), rl.length ? toFa(rl.length) + ' گذشته از مهلت' : 'همه در مهلت', rl.length ? 'bad' : 'ok') + rrKpi('میانگین زمان پاسخ RFI', resp.length ? toFa((resp.reduce((a, b) => a + b, 0) / resp.length).toFixed(1)) : '—', 'روز')
          + rrKpi('مدارک منتظر بررسی', toFa(sc('sub')), toFa(sc('A')) + ' A · ' + toFa(sc('B')) + ' B · ' + toFa(sc('C')) + ' C', sc('sub') ? 'warn' : 'ok') + rrKpi('نرخ تأیید اولیهٔ مدارک', S.length ? toFa(Math.round(sc('A') / S.length * 100)) + '٪' : '—')
          + rrKpi('ITP منتظر بازرسی', toFa(I.filter(o => o.st === 'req').length), toFa(I.filter(o => o.st === 'req' && /^H/.test(o.pt || '')).length) + ' نقطهٔ توقف', I.some(o => o.st === 'req' && /^H/.test(o.pt || '')) ? 'warn' : 'ok')
          + rrKpi('نرخ قبول ITP', idone.length ? toFa(Math.round(I.filter(o => o.st === 'pass').length / idone.length * 100)) + '٪' : '—') + '</div>'
        + '<div class="rr-2"><section class="pc-sec"><h4>مدارک با اصلاحات یا ردشده، هر پیمانکار</h4>' + pcBars(Object.entries(byC).map(([k, v]) => ({k, v: v.v, n: v.n})).filter(x => x.v).sort((a, b) => b.v - a.v), 'مدرک', 'مدرک ردشده‌ای نیست.') + '</section>'
        + '<section class="pc-sec"><h4>بازرسی‌های ردشدهٔ ITP، هر پیمانکار</h4>' + pcBars(Object.entries(itpC).map(([k, v]) => ({k, v, n: 0})).sort((a, b) => b.v - a.v), 'مورد', 'بازرسی ردشده‌ای نیست.') + '</section></div>'
        + '<section class="pc-sec"><h4>RFIهای منتظر پاسخ</h4>' + rrTbl(['شماره', 'موضوع', 'رشته', 'ارجاع به', 'مهلت', 'تأخیر'], ro.sort((a, b) => String(a.due).localeCompare(String(b.due))).map(o => [esc(toFa(o.no || '')), '<b>' + esc(o.item || '') + '</b>', esc(o.disc || ''), esc(o.to || ''), o.due ? toFa(o.due) : '—', o.due && daysSince(o.due) > 0 ? '<b class="bad">' + toFa(daysSince(o.due)) + ' روز</b>' : '—'])) + '</section></div>'; }
    if(kind === 'dly'){ await ld(['dly']); const W = (await (window.wxRecord ? Promise.resolve(window.wxRecord()).catch(() => null) : null), (fxC.get(WXD_K) || await fxList(WXD_K, true).catch(() => []) || [])); const L = rgL('dly');
      const H = W.map(x => Object.assign({d: x.id}, x.o)).sort((a, b) => b.d.localeCompare(a.d));
      if(!L.length && !H.length) return rrEmpty('گزارش تأخیرات و وضع هوا', 'dly', 'هنوز تأخیر یا هوای ثبت‌شده‌ای نیست.');
      const tot = L.filter(o => o.st !== 'no').reduce((t, o) => t + rgN(o.days), 0), ok = L.filter(o => o.st === 'ok').reduce((t, o) => t + rgN(o.days), 0);
      const cause = {}; L.forEach(o => { const k = o.cause || 'سایر'; cause[k] = cause[k] || {v: 0, n: 0}; cause[k].v += rgN(o.days); cause[k].n++; });
      const mon = toEn(todayShamsi()).slice(0, 7), M = H.filter(x => x.d.slice(0, 7) === mon).sort((a, b) => a.d.localeCompare(b.d));
      const cal = M.length ? '<div class="rr-cal">' + M.map(x => { const kk = WX_CODE(x.c); return '<div class="rr-cd ' + (x.tn <= 0 ? 'fr' : x.pr >= 1 ? 'rn' : x.tx >= 38 ? 'ht' : '') + '" title="' + esc(toFa(x.d) + ' · ' + kk[0] + ' · ' + Math.round(x.tx) + '/' + Math.round(x.tn) + '°' + (x.pr ? ' · ' + x.pr + ' mm' : '')) + '"><u>' + toFa(+x.d.slice(8)) + '</u><i>' + (WX_I[kk[1]] || '') + '</i><b>' + toFa(Math.round(x.tx)) + '°</b><small>' + toFa(Math.round(x.tn)) + '°</small></div>'; }).join('') + '</div>' : '<div class="pc-none">هوای این ماه هنوز ثبت نشده.</div>';
      return '<div class="pc rr">' + rrHead('گزارش تأخیرات و وضع هوا', toFa(L.length) + ' رویداد تأخیر · ' + toFa(H.length) + ' روز هوای ثبت‌شده', 'dly')
        + '<div class="pc-kpis">' + rrKpi('روز تأخیر ثبت‌شده', toFa(tot), '', tot ? 'warn' : 'ok') + rrKpi('تمدید پذیرفته', toFa(ok), 'روز') + rrKpi('درخواست تمدید باز', toFa(L.filter(o => o.st === 'claim').length))
          + rrKpi('ساعت توقف کار', toFa(L.reduce((t, o) => t + rgN(o.hrs), 0))) + rrKpi('روز بارانی (ثبت‌شده)', toFa(H.filter(x => x.pr >= 1).length)) + rrKpi('روز یخبندان (ثبت‌شده)', toFa(H.filter(x => x.tn <= 0).length), '', H.some(x => x.tn <= 0) ? 'warn' : 'ok') + '</div>'
        + '<div class="rr-2"><section class="pc-sec"><h4>روز تأخیر بر اساس علت</h4>' + pcBars(Object.entries(cause).map(([k, v]) => ({k, v: v.v, n: v.n})).sort((a, b) => b.v - a.v), 'روز', 'تأخیری ثبت نشده.') + '</section>'
        + '<section class="pc-sec"><h4>هوای این ماه <button type="button" class="mini" data-wxopen="1" style="float:left">تاریخچه و پیش‌بینی</button></h4>' + cal + '</section></div>'
        + '<section class="pc-sec"><h4>رویدادهای تأخیر</h4>' + rrTbl(['تاریخ', 'شرح', 'علت', 'هوا', 'ساعت توقف', 'روز تأخیر', 'وضعیت'], L.slice().sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 30).map(o => [o.date ? toFa(o.date) : '', '<b>' + esc(o.item || '') + '</b>', esc(o.cause || ''), esc(o.wx || ''), toFa(rgN(o.hrs)), toFa(rgN(o.days)), esc((REGS.dly.st.find(x => x[0] === o.st) || [0, ''])[1])])) + '</section></div>'; }
    if(kind === 'cst'){ await ld(['cc']); const L = rgL('cc'); if(!L.length) return rrEmpty('گزارش بودجه و هزینه', 'cc', 'هنوز کد هزینه‌ای ثبت نشده است.');
      const t = k => L.reduce((s0, o) => s0 + rgN(o[k]), 0), b = t('bud'), c = t('com'), a = t('act'), over = L.filter(o => rgN(o.bud) && rgN(o.act) > rgN(o.bud));
      const grp = {}; L.forEach(o => { const g = o.grp || 'سایر'; grp[g] = grp[g] || {b: 0, a: 0, c: 0}; grp[g].b += rgN(o.bud); grp[g].a += rgN(o.act); grp[g].c += rgN(o.com); });
      const pct = (x, y) => y ? toFa(Math.round(x / y * 100)) + '٪' : '—', m = v => fmtMoney(v);
      return '<div class="pc rr">' + rrHead('گزارش بودجه و هزینه', toFa(L.length) + ' کد هزینه', 'bud')
        + '<div class="pc-kpis">' + rrKpi('بودجه', m(b), 'تومان') + rrKpi('تعهد شده', m(c), pct(c, b) + ' بودجه', c > b ? 'bad' : '') + rrKpi('هزینهٔ واقعی', m(a), pct(a, b) + ' بودجه', a > b ? 'bad' : '')
          + rrKpi('مانده', m(b - Math.max(a, c)), 'تومان', b - Math.max(a, c) < 0 ? 'bad' : 'ok') + rrKpi('کد بیش از بودجه', toFa(over.length), '', over.length ? 'bad' : 'ok') + rrKpi('سرفصل‌ها', toFa(Object.keys(grp).length)) + '</div>'
        + '<section class="pc-sec"><h4>مصرف بودجهٔ هر سرفصل (٪ واقعی از بودجه)</h4>' + pcBars(Object.entries(grp).map(([k, v]) => ({k, v: v.b ? Math.round(v.a / v.b * 100) : 0, n: 0})).sort((x, y) => y.v - x.v), '٪', 'سرفصلی نیست.') + '</section>'
        + '<section class="pc-sec"><h4>کدهای هزینه</h4>' + rrTbl(['کد', 'شرح', 'سرفصل', 'بودجه', 'تعهد', 'واقعی', 'مصرف'], L.slice().sort((x, y) => String(x.code).localeCompare(String(y.code), 'fa', {numeric: true})).map(o => [esc(toFa(o.code || '')), '<b>' + esc(o.item || '') + '</b>', esc(o.grp || ''), m(rgN(o.bud)), m(rgN(o.com)), m(rgN(o.act)), '<b class="' + (rgN(o.bud) && rgN(o.act) > rgN(o.bud) ? 'bad' : '') + '">' + pct(rgN(o.act), rgN(o.bud)) + '</b>'])) + '</section></div>'; }
    if(kind === 'mnt'){ await ld(['mnt']); const L = rgL('mnt'); if(!L.length) return rrEmpty('گزارش تعمیر و نگهداری', 'mnt', 'هنوز سرویس یا تعمیری ثبت نشده است.');
      const last = {}; L.forEach(o => { const k = (o.item || '') + '|' + (o.code || ''); if(!last[k] || String(o.date) > String(last[k].date)) last[k] = o; }); const D = Object.values(last);
      const down = D.filter(o => o.st === 'down' || o.st === 'wait'), due = D.filter(o => o.nx && daysSince(o.nx) > 0), soon = D.filter(o => o.nx && daysSince(o.nx) <= 0 && daysSince(o.nx) > -8);
      const byT = {}; L.forEach(o => { const k = o.tp || 'سایر'; byT[k] = byT[k] || {v: 0, n: 0}; byT[k].v += rgN(o.cost); byT[k].n++; });
      return '<div class="pc rr">' + rrHead('گزارش تعمیر و نگهداری ماشین‌آلات', toFa(D.length) + ' دستگاه · ' + toFa(L.length) + ' سابقه', 'mnt')
        + '<div class="pc-kpis">' + rrKpi('دستگاه', toFa(D.length)) + rrKpi('از کار افتاده', toFa(down.length), '', down.length ? 'bad' : 'ok') + rrKpi('سررسید گذشته', toFa(due.length), '', due.length ? 'bad' : 'ok')
          + rrKpi('سررسید این هفته', toFa(soon.length), '', soon.length ? 'warn' : 'ok') + rrKpi('هزینهٔ کل', fmtMoney(L.reduce((s0, o) => s0 + rgN(o.cost), 0)), 'تومان') + rrKpi('سوابق', toFa(L.length)) + '</div>'
        + '<section class="pc-sec"><h4>هزینه بر اساس نوع کار (میلیون تومان)</h4>' + pcBars(Object.entries(byT).map(([k, v]) => ({k, v: Math.round(v.v / 1e5) / 10, n: v.n})).sort((x, y) => y.v - x.v), 'تومان', 'هزینه‌ای ثبت نشده.') + '</section>'
        + '<section class="pc-sec"><h4>وضعیت هر دستگاه</h4>' + rrTbl(['دستگاه', 'کد', 'آخرین کار', 'تاریخ', 'سررسید بعدی', 'وضعیت'], D.sort((x, y) => String(x.nx || '9').localeCompare(String(y.nx || '9'))).map(o => ['<b>' + esc(o.item || '') + '</b>', esc(o.code || ''), esc(o.tp || ''), o.date ? toFa(o.date) : '', o.nx ? '<span class="' + (daysSince(o.nx) > 0 ? 'bad' : '') + '">' + toFa(o.nx) + '</span>' : '—', '<span class="' + (o.st === 'down' ? 'bad' : o.st === 'wait' ? 'warn' : '') + '">' + esc((REGS.mnt.st.find(x => x[0] === o.st) || [0, ''])[1]) + '</span>'])) + '</section></div>'; }
    if(kind === 'vnd'){ await ld(['vnd']); const L = rgL('vnd'); if(!L.length) return rrEmpty('گزارش ارزیابی پیمانکاران', 'vnd', 'هنوز ارزیابی‌ای ثبت نشده است.');
      const M = {}; L.forEach(o => { const k = o.item || '—'; (M[k] = M[k] || []).push(o); }); const av = (A, f) => A.reduce((s0, o) => s0 + rgN(o[f]), 0) / A.length;
      const R = Object.entries(M).map(([k, A]) => ({k, tp: A[0].tp || '', n: A.length, q: av(A, 'q'), t: av(A, 't'), s: av(A, 's'), c: av(A, 'c'), all: A.reduce((s0, o) => s0 + regAvg(o), 0) / A.length})).sort((x, y) => y.all - x.all);
      const f1 = v => toFa(v.toFixed(1));
      return '<div class="pc rr">' + rrHead('گزارش ارزیابی پیمانکاران و تأمین‌کنندگان', toFa(R.length) + ' طرف · ' + toFa(L.length) + ' ارزیابی', 'vnd')
        + '<div class="pc-kpis">' + rrKpi('میانگین کل', f1(R.reduce((s0, r) => s0 + r.all, 0) / R.length), 'از ۵') + rrKpi('بهترین', esc(R[0].k), f1(R[0].all) + ' از ۵', 'ok') + rrKpi('عملکرد ضعیف (زیر ۲٫۵)', toFa(R.filter(r => r.all < 2.5).length), '', R.some(r => r.all < 2.5) ? 'bad' : 'ok')
          + rrKpi('میانگین کیفیت', f1(R.reduce((s0, r) => s0 + r.q, 0) / R.length)) + rrKpi('میانگین زمان‌بندی', f1(R.reduce((s0, r) => s0 + r.t, 0) / R.length)) + rrKpi('میانگین ایمنی', f1(R.reduce((s0, r) => s0 + r.s, 0) / R.length)) + '</div>'
        + '<section class="pc-sec"><h4>رتبه‌بندی (میانگین از ۵ × ۲۰)</h4>' + pcBars(R.map(r => ({k: r.k, v: Math.round(r.all * 20), n: r.n})), 'امتیاز', '') + '</section>'
        + '<section class="pc-sec"><h4>جزئیات امتیازها</h4>' + rrTbl(['رتبه', 'نام', 'نقش', 'کیفیت', 'زمان', 'ایمنی', 'همکاری', 'میانگین'], R.map((r, i) => [toFa(i + 1), '<b>' + esc(r.k) + '</b>', esc(r.tp), f1(r.q), f1(r.t), f1(r.s), f1(r.c), '<b class="' + (r.all < 2.5 ? 'bad' : '') + '">' + f1(r.all) + '</b>'])) + '</section></div>'; }
    if(kind === 'rcn'){ await Promise.all([fxList(REGS.mrc.kind, true).catch(() => []), fxList(RCN_K, true).catch(() => [])]);
      const G = new Map(); (fxC.get(REGS.mrc.kind) || []).forEach(x => { const o = x.o; if(['acc', 'cond', 'wh'].indexOf(o.st) === -1 || !o.item) return; const k = rcnKey(o.item, o.u); if(!G.has(k)) G.set(k, {it: String(o.item).trim(), u: o.u || '', rec: 0}); G.get(k).rec += +toEn(o.q || 0) || 0; });
      if(!G.size) return rrEmpty('گزارش مصرف مصالح', 'mrc', 'هنوز محمولهٔ پذیرفته‌ای در «ورود مصالح» نیست.');
      const R = Array.from(G, ([k, g]) => { const c = ((fxC.get(RCN_K) || []).find(x => x.id === k) || {}).o || {}; const th = +c.th || 0, use = g.rec - (+c.stk || 0), al = c.al == null || c.al === '' ? 5 : +c.al; const w = th ? (use - th) / th * 100 : null; return {g, th, use, al, w, bad: w != null && w > al}; });
      const nf = v => toFa((Math.round(v * 10) / 10).toLocaleString('en-US'));
      return '<div class="pc rr">' + '<div class="pc-head"><div><b>گزارش مصرف مصالح</b><small>رسیده − موجودی = مصرف، در برابر متره</small></div><span class="rr-acts"><button type="button" class="mini go" data-rropen="rcn">ویرایش متره و موجودی</button></span></div>'
        + '<div class="pc-kpis">' + rrKpi('اقلام', toFa(R.length)) + rrKpi('بیش از پرت مجاز', toFa(R.filter(r => r.bad).length), '', R.some(r => r.bad) ? 'bad' : 'ok') + rrKpi('بدون متره', toFa(R.filter(r => r.w == null).length), 'برای سنجش پرت متره وارد کنید', R.some(r => r.w == null) ? 'warn' : 'ok') + '</div>'
        + '<section class="pc-sec"><h4>درصد پرت هر قلم</h4>' + pcBars(R.filter(r => r.w != null).map(r => ({k: r.g.it, v: Math.round(r.w), n: 0})).sort((x, y) => y.v - x.v), '٪', 'هنوز متره‌ای وارد نشده.') + '</section>'
        + '<section class="pc-sec"><h4>اقلام</h4>' + rrTbl(['قلم', 'واحد', 'رسیده', 'مصرف واقعی', 'طبق متره', 'پرت', 'مجاز'], R.sort((x, y) => (y.bad - x.bad) || ((y.w || -1e9) - (x.w || -1e9))).map(r => ['<b>' + esc(r.g.it) + '</b>', esc(r.g.u), nf(r.g.rec), nf(r.use), r.th ? nf(r.th) : '—', r.w == null ? '—' : '<b class="' + (r.bad ? 'bad' : '') + '">' + (r.w > 0 ? '+' : '') + toFa(r.w.toFixed(1)) + '٪</b>', toFa(r.al) + '٪'])) + '</section></div>'; }
    if(kind === 'site'){ await ld(['ptw', 'mrc']); const P = rgL('ptw'), M = rgL('mrc'); if(!P.length && !M.length) return rrEmpty('گزارش مجوز کار و ورود مصالح', 'ptw', 'هنوز مجوز کار یا ورود مصالحی ثبت نشده است.');
      const pAct = P.filter(o => o.st === 'ok'), pExp = pAct.filter(o => o.to && daysSince(o.to) > 0), byType = {}; P.forEach(o => { const k = o.type || 'سایر'; byType[k] = byType[k] || {v: 0, n: 0}; byType[k].v++; });
      const mIn = M.filter(o => o.st === 'in' || o.st === 'cond'), mRej = M.filter(o => o.st === 'rej'), bySup = {}; M.forEach(o => { const k = o.sup || '—'; bySup[k] = bySup[k] || {v: 0, n: 0}; bySup[k].n++; if(o.st === 'rej') bySup[k].v++; });
      return '<div class="pc rr">' + rrHead('گزارش مجوز کار و ورود مصالح', toFa(P.length) + ' مجوز · ' + toFa(M.length) + ' محموله', 'ptwm')
        + '<div class="pc-kpis">' + rrKpi('مجوز فعال', toFa(pAct.length)) + rrKpi('مجوز منتظر تأیید', toFa(P.filter(o => o.st === 'req').length), '', P.some(o => o.st === 'req') ? 'warn' : 'ok') + rrKpi('مجوز گذشته از مهلت', toFa(pExp.length), 'هنوز بسته نشده', pExp.length ? 'bad' : 'ok')
          + rrKpi('محمولهٔ منتظر بازرسی', toFa(mIn.length), '', mIn.length ? 'warn' : 'ok') + rrKpi('محمولهٔ مرجوع', toFa(mRej.length), M.length ? toFa(Math.round(mRej.length / M.length * 100)) + '٪ کل' : '', mRej.length ? 'bad' : 'ok') + rrKpi('ثبت در انبار', toFa(M.filter(o => o.st === 'wh').length)) + '</div>'
        + '<div class="rr-2"><section class="pc-sec"><h4>مجوزها بر اساس نوع کار</h4>' + pcBars(Object.entries(byType).map(([k, v]) => ({k, v: v.v, n: 0})).sort((x, y) => y.v - x.v), 'مجوز', 'مجوزی نیست.') + '</section>'
        + '<section class="pc-sec"><h4>محموله‌های مرجوعی هر تأمین‌کننده</h4>' + pcBars(Object.entries(bySup).map(([k, v]) => ({k, v: v.v, n: v.n})).filter(x => x.v).sort((x, y) => y.v - x.v), 'مرجوع', 'محمولهٔ مرجوعی نیست.') + '</section></div>'
        + '<section class="pc-sec"><h4>مجوزهای فعال</h4>' + rrTbl(['شماره', 'نوع کار', 'طبقه', 'پیمانکار', 'تا تاریخ'], pAct.map(o => [esc(toFa(o.no || '')), '<b>' + esc(o.type || '') + '</b>', o.fl ? esc(floorLabel(o.fl)) : '', esc(o.ctr || ''), o.to ? '<span class="' + (daysSince(o.to) > 0 ? 'bad' : '') + '">' + toFa(o.to) + '</span>' : ''])) + '</section></div>'; }
    if(kind === 'sch'){ let A = [], C = null;
      try{ A = await fxList('زمان‌بندی', true); }catch(e){}
      try{ const R = await supaFetch('lists?select=value&kind=eq.' + encodeURIComponent('زمان‌بندی: محاسبه') + '&limit=500', {prefer: 'return=representation'}) || []; const P = []; let n = 0; R.forEach(r => { const v = String(r.value || ''), i = v.indexOf('¦'), m = v.slice(0, i).match(/^cpm~(\d+)\/(\d+)$/); if(!m) return; n = +m[2]; try{ P[+m[1]] = JSON.parse(v.slice(i + 1)); }catch(e){} }); if(n && P.filter(x => typeof x === 'string').length === n) C = JSON.parse(P.join('')); }catch(e){}
      const acts = (A || []).map(x => Object.assign({id: x.id}, x.o)); if(!acts.length) return rrEmpty('گزارش برنامهٔ زمان‌بندی', 'sch', 'هنوز برنامهٔ زمان‌بندی ساخته نشده است.');
      const par = new Set(acts.map(a => a.p).filter(Boolean)), leaves = acts.filter(a => !par.has(a.id)), w = a => Math.max(1, +a.d || 1);
      const pc = leaves.reduce((t, a) => t + w(a) * (+a.pc || 0), 0) / Math.max(1, leaves.reduce((t, a) => t + w(a), 0));
      const M = (C && C.m) || {}, today = toEn(todayShamsi()), late = Object.entries(M).filter(([, x]) => x[4] < 100 && String(x[1]) < today), crit = Object.values(M).filter(x => x[3]).length;
      const tkT = id => { try{ const r = (tasksAll || []).find(t => String(pick(t,T.id)) === String(id)); return r ? pick(r,T.title) : ''; }catch(e){ return ''; } };
      const grp = acts.filter(a => !a.p).sort((x, y) => x.o - y.o).map(g => { const kids = []; const walk = id => acts.filter(a => a.p === id).forEach(a => { if(par.has(a.id)) walk(a.id); else kids.push(a); }); if(par.has(g.id)) walk(g.id); else kids.push(g);
        return {k: g.n, v: Math.round(kids.reduce((t, a) => t + w(a) * (+a.pc || 0), 0) / Math.max(1, kids.reduce((t, a) => t + w(a), 0))), n: kids.length}; });
      return '<div class="pc rr">' + '<div class="pc-head"><div><b>گزارش برنامهٔ زمان‌بندی</b><small>' + toFa(leaves.length) + ' فعالیت' + (C && C.end ? ' · پایان برنامه ' + toFa(C.end) : '') + '</small></div><span class="rr-acts"><button type="button" class="mini go" data-tkplango="">باز کردن برنامه</button></span></div>'
        + '<div class="pc-kpis">' + rrKpi('پیشرفت واقعی', toFa(pc.toFixed(1)) + '٪', 'وزنی بر مدت') + rrKpi('پایان برنامه', C && C.end ? toFa(C.end) : '—') + rrKpi('فعالیت انجام‌شده', toFa(leaves.filter(a => +a.pc >= 100).length), 'از ' + toFa(leaves.length))
          + rrKpi('در جریان', toFa(leaves.filter(a => +a.pc > 0 && +a.pc < 100).length)) + rrKpi('مسیر بحرانی', toFa(crit), 'فعالیت پیوندخورده') + rrKpi('عقب از برنامه', toFa(late.length), 'پایان گذشته و ناتمام', late.length ? 'bad' : 'ok') + '</div>'
        + '<section class="pc-sec"><h4>پیشرفت هر بخش برنامه</h4>' + pcBars(grp, '٪', 'گروهی نیست.') + '</section>'
        + '<section class="pc-sec"><h4>فعالیت‌های عقب از برنامه</h4>' + rrTbl(['فعالیت', 'پایان برنامه', 'پیشرفت', 'بحرانی'], late.sort((a, b) => String(a[1][1]).localeCompare(String(b[1][1]))).slice(0, 30).map(([id, x]) => ['<b>' + esc(tkT(id) || (acts.find(a => a.id === x[5]) || {}).n || '') + '</b>', '<span class="bad">' + toFa(x[1]) + '</span>', toFa(x[4]) + '٪', x[3] ? '<b class="bad">بله</b>' : '—'])) + '</section></div>'; }
    return '';
  }
  window.regRepHtml = regRepHtml;
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-rcrun]'); if(b){ e.preventDefault(); const [k, how] = b.dataset.rcrun.split('|'); rcRun(k, how, b); return; }
    const o = e.target.closest && e.target.closest('[data-rropen]'); if(o){ e.preventDefault(); if(o.dataset.rropen === 'sch'){  try{ window.open('plan.html?r=' + Date.now().toString(36) + '&theme=' + (document.documentElement.dataset.theme || '') + '&ed=1', '_blank', 'noopener'); }catch(er){} return; } if(o.dataset.rropen === 'rcn'){ rcnOpen(); return; } regOpen(o.dataset.rropen); } });
  /* کارت‌های گزارش تازه فقط برای کسی که اجازه دارد */
  uiSync(() => { try{ RR_KINDS.forEach(k => { const b = document.querySelector('#viewKindCaps [data-kind="' + k + '"]'); if(!b) return; const ok = k === 'pf' ? regCan('reg.pf') : k === 'rcn' ? regCan('reg.rcn') : k === 'site' ? (regCanW() || regCanQc()) : rcCan(k === 'eng' ? 'rfi' : k === 'sch' ? 'task' : k === 'cst' ? 'bud' : k); const mk = {site:'mrc', mnt:'mc', eng:'rfi', cst:'cc'}[k] || k; let mOff = false; try{ mOff = !!(window.modHardOff && (window.modHardOff(mk) || (k === 'site' && window.modHardOff('ptw') && window.modHardOff('mrc')))); if(k === 'site' && !window.modHardOff('ptw')) mOff = false; }catch(e){} const ok2 = ok && !mOff; if(b.hidden === ok2) b.hidden = !ok2; }); }catch(e){} }, 3000);
  const RC_LIST = [
    {k: 'debt', t: 'بدهکاری‌ها', d: 'مانده مطالبات هر پیمانکار، تأییدشده و در بررسی', ic: 'debt', c: '#c0392b', need: {adm: 1}, f: rcDebt},
    {k: 'all', t: 'گزارش جامع پروژه', d: 'همهٔ بخش‌ها در یک فایل: مالی، فعالیت، ایمنی، کیفیت، تدارکات…', ic: 'all', c: '#2f6f9f', need: {adm: 1, hse: 1, qc: 1, prc: 1, wh: 1, co: 1, mc: 1}, f: rcAll},
    {k: 'cf', t: 'جریان نقدی ماهانه', d: 'پرداخت واقعی، پیش‌بینی و نیاز نقدی ماه‌های آینده', ic: 'debt', c: '#2a8a6a', need: {adm: 1, co: 1, bud: 1}, f: rcCf},
    {k: 'st', t: 'صورت وضعیت‌ها', d: 'همه با وضعیت رسیدگی و پرداخت', ic: 'st', c: '#2f6f8f', need: {adm: 1}, f: rcSt},
    {k: 'ct', t: 'قراردادها', d: 'مبلغ، مهلت، صورت وضعیت‌شده و درصد مصرف', ic: 'ct', c: '#b0631c', need: {adm: 1}, f: rcCt},
    {k: 'task', t: 'فعالیت‌های باز', d: 'به ترتیب نزدیکی موعد', ic: 'task', c: '#3d7fb0', need: {}, f: rcTasks},
    {k: 'la', t: 'برنامهٔ سه‌هفته‌ای', d: 'کارهای ۲۱ روز آینده با آمادگی نقشه، مانع و نیرو', ic: 'task', c: '#1f7a6a', need: {adm: 1}, f: laModel},
    {k: 'stq', t: 'کنترل صورت وضعیت با متره', d: 'مبلغ درخواستی در برابر کارکرد متره‌شده', ic: 'st', c: '#8a5a2f', need: {adm: 1, mq: 1}, f: rcStq},
    {k: 'hse', t: 'ایمنی و بهداشت', d: 'رخدادها و شدت', ic: 'hse', c: '#c4553f', need: {hse: 1}, f: () => rcMod('hse')},
    {k: 'qc', t: 'کنترل کیفیت', d: 'بازرسی‌ها و عدم انطباق‌ها', ic: 'qc', c: '#2a8f86', need: {qc: 1}, f: () => rcMod('qc')},
    {k: 'prc', t: 'تدارکات', d: 'اقلام درخواست خرید و وضعیت', ic: 'prc', c: '#6d5bb5', need: {prc: 1}, f: () => rcMod('prc')},
    {k: 'wh', t: 'انبار', d: 'موجودی و ورود و خروج', ic: 'wh', c: '#b07f12', need: {wh: 1}, f: () => rcMod('wh')},
    {k: 'co', t: 'تغییرات و ادعا', d: 'دستور تغییر و ادعاها', ic: 'co', c: '#b5527e', need: {co: 1}, f: () => rcMod('co')},
    {k: 'mc', t: 'ماشین‌آلات', d: 'دستگاه‌ها و کارکرد', ic: 'mc', c: '#5b6b7d', need: {mc: 1}, f: () => rcMod('mc')},
    {k: 'rsk', t: 'ریسک پروژه', d: 'نقشهٔ حرارتی احتمال × اثر، ریسک‌های بالا، دسته‌ها و اقدام‌ها', ic: 'hse', c: '#b5523b', reg: ['rsk'], f: rcRisk, big: 1},
    {k: 'rfi', t: 'RFI', d: 'منتظر پاسخ، گذشته از مهلت، زمان پاسخ هر مشاور', ic: 'task', c: '#3b6ea5', reg: ['rfi'], f: rcRfi},
    {k: 'smt', t: 'ارسال مدارک', d: 'A/B/C، نرخ تأیید اولیه و وضعیت هر پیمانکار', ic: 'st', c: '#5a6fb0', reg: ['smt'], f: rcSmt},
    {k: 'itp', t: 'ITP', d: 'نقطه‌های منتظر، نرخ قبول بازرسی هر پیمانکار', ic: 'qc', c: '#2f7d6b', reg: ['itp'], f: rcItp},
    {k: 'dly', t: 'تأخیرات و وضع هوا', d: 'روز تأخیر بر اساس علت، تمدید، و هوای ماهانه از تاریخچه', ic: 'task', c: '#4f7fa3', reg: ['dly'], wx: 1, f: rcDly},
    {k: 'bud', t: 'بودجه و هزینه', d: 'بودجه، تعهد و واقعی هر سرفصل و کد هزینه', ic: 'debt', c: '#8a6a1f', reg: ['cc'], f: rcBud},
    {k: 'mnt', t: 'تعمیر و نگهداری', d: 'وضعیت هر دستگاه، سررسیدها و هزینهٔ تعمیرات', ic: 'mc', c: '#6b5b3e', reg: ['mnt'], f: rcMnt},
    {k: 'vnd', t: 'ارزیابی پیمانکاران', d: 'رتبه‌بندی بر اساس کیفیت، زمان، ایمنی و همکاری', ic: 'all', c: '#7a5bc4', reg: ['vnd'], f: rcVnd},
    {k: 'ctm', t: 'پیمانکاران حاضر', d: 'روزهای حضور، نفر-روز و بیشترین نفرات هر پیمانکار در بازه (پیش‌فرض این ماه) + جدول روزبه‌روز', ic: 'all', c: '#2f7d6b', pre: rcCtmLoad, f: rcCtm}
  ];
  window.rcCanAny = () => RC_LIST.some(x => rcCan(x.k));
  /* فیلتر گزارش‌های روزانهٔ بازه با پیمانکار و جست‌وجو */
  /* ردیف‌ها display:grid داشتند و hidden اثر نمی‌کرد (جست‌وجو هیچ ردیفی را پنهان نمی‌کرد)؛ حالا با CSS درست شد.
     جست‌وجو: ی/ي، ک/ك، نیم‌فاصله و رقم‌ها یکسان؛ چند کلمه = همه باید باشند؛ شمار نتیجه و پیام «چیزی پیدا نشد» */
  const rdlNorm = v => toEn(String(v || '')).replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[ۀة]/g, 'ه').replace(/[\u200c\u200f\u200e\u0640]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  const rdlFilter = el => { const box = el.closest('.rdl'); if(!box) return; const c = (box.querySelector('[data-rdlctr]') || {}).value || '', W = rdlNorm((box.querySelector('[data-rdlq]') || {}).value).split(' ').filter(Boolean);
    let n = 0, all = 0;
    box.querySelectorAll('.rdl-r').forEach(r => { all++; if(r.__q == null) r.__q = rdlNorm(r.dataset.q + ' ' + r.textContent);
      const hide = !!((c && r.dataset.c !== c) || (W.length && !W.every(w => r.__q.indexOf(w) !== -1))); if(r.hidden !== hide) r.hidden = hide; if(!hide) n++; });
    const L = box.querySelector('.rdl-l'); let none = box.querySelector('.rdl-none');
    if(!none && L){ none = document.createElement('div'); none.className = 'rdl-none'; none.textContent = 'گزارشی با این جست‌وجو پیدا نشد.'; L.appendChild(none); }
    if(none) none.hidden = n > 0;
    box.querySelectorAll('.rpd-g').forEach(g => { const has = !!g.querySelector('.rdl-r:not([hidden])'); g.hidden = !has; if(has && (c || W.length)) g.open = true; });
    const sh = box.previousElementSibling, cnt = sh && sh.querySelector('.n'); if(cnt) cnt.textContent = (c || W.length) ? toFa(n) + ' از ' + toFa(all) : toFa(all); };
  document.addEventListener('input', e => { if(e.target && e.target.matches && e.target.matches('[data-rdlq]')) rdlFilter(e.target); });
  document.addEventListener('change', e => { if(e.target && e.target.matches && e.target.matches('[data-rdlctr]')) rdlFilter(e.target); });
  /* جست‌وجو در گزارش‌های روزانهٔ کارت پیمانکار */
  document.addEventListener('input', e => { const i = e.target; if(!i || !i.matches || !i.matches('[data-cwkq]')) return; const q = toEn(String(i.value || '').trim()).toLowerCase(), L = i.closest('.cwk-p');
    /* با جست‌وجو (مثلاً «راه‌پله مرکزی») داخل هر روز فقط ردیف‌های همان محل/تخصص می‌ماند و شمار نفرات همان ردیف‌هاست؛ جمع کل هم می‌آید */
    if(!L) return; let n = 0, menT = 0; const nz = t => String(t || '').replace(/[\u200c\u0654ـ]/g, '').replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/\s+/g, ' '), qz = nz(q), has = t => { const tz = nz(t); if(tz.indexOf(qz) === -1) return false; const i = tz.indexOf(qz), nx = tz.charAt(i + qz.length); return !(/\d$/.test(qz) && /\d/.test(nx)); };
    L.querySelectorAll('details.cdl-d').forEach(d => { const R = Array.from(d.querySelectorAll('.cdl-r')); let men = 0, hitR = 0;
      R.forEach(r => { const ok = !q || has(String(r.dataset.rq || '')); r.hidden = !ok; if(ok){ hitR++; men += +r.dataset.men || 0; } });
      const hit = !q || hitR > 0 || has(String(d.dataset.q || '').toLowerCase()); if(q && !hitR && hit) R.forEach(r => { r.hidden = false; men += +r.dataset.men || 0; hitR++; });
      d.hidden = !hit; const cn = d.querySelector('.cdl-n'); if(cn){ const b = cn.querySelector('b'); if(b) b.textContent = toFa(q ? men : (+cn.dataset.men0 || 0)); }
      let tg = d.querySelector('.cdl-qm'); if(q && hit && hitR < R.length){ if(!tg){ tg = document.createElement('em'); tg.className = 'cdl-qm'; const sm = d.querySelector('summary .cdl-dt'); if(sm) sm.appendChild(tg); } tg.textContent = toFa(hitR) + ' از ' + toFa(R.length) + ' ردیف'; } else if(tg) tg.remove();
      if(q){ d.classList.remove('more'); if(hit && n < 3) d.open = true; } if(hit){ n++; menT += men; } });
    const all = L.querySelector('[data-cdlall]'); if(all) all.hidden = !!q; const qn = L.querySelector('.cwk-qn'); if(qn) qn.textContent = q ? toFa(n) + ' روز · ' + toFa(menT) + ' نفر-روز' : toFa(L.querySelectorAll('details.cdl-d').length) + ' روز'; L.classList.toggle('cwk-none', !!q && !n); });
  /* پیمانکاران حاضر: از گزارش روزانه (activities). بازهٔ «همه» = همین ماه؛ امسال/سه ماه اخیر همان بازه */
  const RC_CTM = {rows: null, from: '', to: ''};
  function rcCtmRange(){ const t = toEn(todayShamsi()), y = t.slice(0, 4), m = t.slice(5, 7);
    if(RC.per === 'y') return [y + '/01/01', t]; if(RC.per === 'q'){ let d = t; for(let i = 0; i < 92; i++) d = faMinusDay(d) || d; return [toEn(d), t]; }
    return [y + '/' + m + '/01', t]; }
  async function rcCtmLoad(){ const [a, b] = rcCtmRange(); RC_CTM.from = a; RC_CTM.to = b;
    const rg = '&date_fa=gte.' + encodeURIComponent(toFa(a)) + '&date_fa=lte.' + encodeURIComponent(toFa(b));
    let R = []; try{ R = await window.supaAllPages('activities?select=id,date_fa,contractor,skill,ostad,shagerd' + rg) || []; }catch(e){ R = []; }
    if(!R.length){ try{ const rg2 = '&date_fa=gte.' + encodeURIComponent(a) + '&date_fa=lte.' + encodeURIComponent(b); R = await supaFetch('activities?select=date_fa,contractor,skill,ostad,shagerd' + rg2 + '&limit=20000', {prefer: 'return=representation'}) || []; }catch(e){} }
    RC_CTM.rows = R; }
  function rcCtm(){ const R = RC_CTM.rows || []; if(!R.length) return null;
    const M = new Map(), days = new Set();
    R.forEach(r => { const c = String(r.contractor || '').trim(); if(!c) return; const d = toEn(normDate(r.date_fa) || r.date_fa || ''); if(!d || d < RC_CTM.from || d > RC_CTM.to) return; days.add(d);
      const n = (num(r.ostad) || 0) + (num(r.shagerd) || 0); const o = M.get(c) || {c, d: new Map(), sk: new Map()}; o.d.set(d, (o.d.get(d) || 0) + n);
      String(r.skill || '').split(/[،,]/).map(x => x.trim()).filter(Boolean).forEach(k => o.sk.set(k, (o.sk.get(k) || 0) + 1)); M.set(c, o); });
    /* تخصص هر پیمانکار: از ردیف‌های گزارش در بازه، وگرنه از تخصص‌های دیده‌شدهٔ همان پیمانکار */
    const skOf = o => { let L = Array.from(o.sk.entries()).sort((a, b) => b[1] - a[1]).map(x => x[0]); if(!L.length){ try{ L = Array.from(ctrSkillsSeen(o.c) || []).map(x => typeof x === 'string' ? x : '').filter(Boolean); }catch(e){} } return L.slice(0, 3).join('، ') || '—'; };
    const D = Array.from(days).sort();
    const rows = Array.from(M.values()).map(o => { const v = Array.from(o.d.values()), ks = Array.from(o.d.keys()).sort(); return [o.c, skOf(o), toFa(o.d.size), toFa(v.reduce((t, x) => t + x, 0)), toFa(Math.max(...v)), toFa((v.reduce((t, x) => t + x, 0) / o.d.size).toFixed(1)), toFa(ks[0]), toFa(ks[ks.length - 1])]; })
      .sort((a, b) => +toEn(b[3]) - +toEn(a[3]));
    const matrix = Array.from(M.values()).sort((a, b) => b.d.size - a.d.size).map(o => [o.c, skOf(o)].concat(D.map(d => o.d.get(d) ? toFa(o.d.get(d)) : '')));
    return {title: 'پیمانکاران حاضر', sub: toFa(RC_CTM.from) + ' تا ' + toFa(RC_CTM.to) + ' · ' + toFa(rows.length) + ' پیمانکار · ' + toFa(D.length) + ' روز کاری',
      kpi: [['پیمانکار حاضر', toFa(rows.length)], ['روز کاری ثبت‌شده', toFa(D.length)], ['جمع نفر-روز', toFa(rows.reduce((t, r) => t + +toEn(r[3]), 0))]],
      tables: [{t: 'خلاصهٔ هر پیمانکار', head: ['پیمانکار', 'تخصص', 'روز حضور', 'نفر-روز', 'بیشترین نفرات', 'میانگین نفر در روز', 'اولین روز', 'آخرین روز'], rows},
               {t: 'حضور روزبه‌روز (نفر)', head: ['پیمانکار', 'تخصص'].concat(D.map(d => toFa(d.slice(5)))), rows: matrix}]}; }
