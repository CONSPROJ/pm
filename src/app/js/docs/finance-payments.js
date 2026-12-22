  /* ====== گزارش‌های مالی اداری ====== */
  const moneyNum = v => {
    const n = parseFloat(toEn(String(v || '')).replace(/[^\d.\-]/g, ''));
    return isNaN(n) ? 0 : n;
  };
  // گزارش مالی به تومان است؛ مبالغ ثبت‌شده ریالی‌اند
  const money = n => toFa(Math.round(n / 10).toLocaleString('en-US')) + ' تومان';

  // «1405-05-21 00:00:00» یا «۱۴۰۵/۰۵/۲۱» → «۱۴۰۵/۰۵/۲۱»
  function admDate(v){
    return faDate(v);
  }

  function faToDate(fa){
    const j = faParts(fa);
    if(!j) return null;
    try{ const g = j2g(j[0], j[1], j[2]); return new Date(g[0], g[1]-1, g[2]); }
    catch(e){ return null; }
  }
  function daysSince(fa){
    const d = faToDate(fa);
    if(!d) return null;
    const today = new Date(); today.setHours(0,0,0,0);
    return Math.round((today - d) / 86400000);
  }

  /* عدد مبلغ، با ویرگول هزارگان و رقم فارسی. «+toEn('1,000')» صفر
     برمی‌گرداند و مبلغ‌های ویرگول‌دار در گزارش نیروی انسانی صفر حساب می‌شدند. */
  function amtNum(v){
    const t = toEn(String(v == null ? '' : v)).replace(/[^\d.\-]/g, '');
    const n = parseFloat(t);
    return isFinite(n) ? n : 0;
  }
  /* مبلغ پرداختی واقعی: اگر ثبت شده همان؛ اگر فقط وضعیت «پرداخت شده»
     خورده و مبلغ خالی مانده، کل مبلغ صورت وضعیت. */
  function paidOf(r){
    if(r && ST_PX && ST_PX.has(r)) return ST_PX.get(r);
    const raw = amtNum(pick(r,AD.sPaid));
    if(raw > 0) return raw;
    const st = String(pick(r,AD.sPayStatus) || '');
    if(/پرداخت شده/.test(st)) return amtNum(pick(r,AD.sAmount));
    return 0;
  }
  /* صورت وضعیت‌های «زنده» برای جمع مبالغ: از نسخه‌های اصلاحی (Rev) یک صورت وضعیت
     فقط آخرین نسخه می‌ماند و ردیف‌های تکراریِ عیناً یکسان یک بار. پرداختِ
     ثبت‌شده روی نسخهٔ قبلی به آخرین نسخه می‌رسد. */
  var ST_PX = new WeakMap(), ST_PL = new WeakMap();
  /* قسط‌های پرداخت یک صورت وضعیت زنده، با قسط‌های نسخه‌های قبلی‌اش */
  function payLogLive(r){ return (r && ST_PL.has(r)) ? ST_PL.get(r) : payLogOf(r); }
  function stLive(rows){
    rows = rows || [];
    const rv = row => +(toEn(String(pick(row,AD.sRev) || '')).match(/\d+/) || [0])[0];
    const keyOf = row => { const no = toEn(String(pick(row,AD.sNo) || '')).replace(/\s+/g, ''); if(!no) return '';
      let p0 = ''; try{ p0 = normName(ctrCanon(String(pick(row,AD.sParty) || pick(row,AD.sName) || ''))); }catch(e){ p0 = String(pick(row,AD.sParty) || ''); }
      return p0 + '|' + toEn(String(pick(row,AD.sCno) || pick(row,AD.sName) || '')).replace(/\s+/g, '') + '|' + no; };
    const G = new Map(), out = [];
    rows.forEach(row => { const k = keyOf(row); if(!k){ out.push(row); return; } if(!G.has(k)){ G.set(k, []); out.push(k); } G.get(k).push(row); });
    const res = out.map(x => {
      if(typeof x !== 'string') return x;
      const L = G.get(x);
      if(L.length < 2) return L[0];
      const revd = L.some(y => rv(y) > 0);
      const same = L.every(y => moneyNum(pick(y,AD.sAmount)) === moneyNum(pick(L[0],AD.sAmount)));
      if(!revd && !same) return L;
      const top = L.slice().sort((a, b) => rv(b) - rv(a) || String(pick(b,AD.time) || '').localeCompare(String(pick(a,AD.time) || '')))[0];
      const pMax = Math.max.apply(null, L.map(y => { ST_PX.delete(y); return paidOf(y); }));
      /* قسط‌های پرداخت همهٔ نسخه‌ها با تاریخ خودشان (بی تکرار) تا نمودار پرداخت تاریخ واقعی را داشته باشد */
      const seen = new Set(), PL = [];
      L.forEach(y => { let q = []; try{ q = payLogOf(y) || []; }catch(e){} q.forEach(e => { const k = amtNum(e.amount) + '|' + toEn(normDate(e.date) || String(e.date || '')); if(!seen.has(k)){ seen.add(k); PL.push(e); } }); });
      if(PL.length) ST_PL.set(top, PL); else ST_PL.delete(top);
      if(pMax > paidOf(top)) ST_PX.set(top, Math.min(pMax, moneyNum(pick(top,AD.sAmount)) || pMax));
      return top;
    }).flat();
    return res;
  }
  function isPaid(r){
    if(r && ST_PX && ST_PX.has(r) && !pick(r,AD.sPayStatus)){ const a = moneyNum(pick(r,AD.sAmount)); return a > 0 && ST_PX.get(r) >= a; }
    const st = pick(r,AD.sPayStatus);
    if(st) return /پرداخت شده/.test(st);
    /* بدون وضعیت پرداخت، فقط وقتی «تسویه‌شده» حساب می‌شود که هم مبلغِ
       پرداختی ثبت شده باشد و هم تاریخ پرداخت. */
    const amount = moneyNum(pick(r,AD.sAmount));
    const paid = amtNum(pick(r,AD.sPaid));
    const when = String(pick(r,AD.sPayDate) || '').trim();
    return amount > 0 && paid >= amount && !!when;
  }

  /* ====== پرداخت‌های قسطی ======
     هر پرداخت (مبلغ، تاریخ، ثبت‌کننده) یک ردیف {type:'pay'} در همان
     تاریخچهٔ مراحل (stage_log) است؛ ستون تازه‌ای لازم ندارد. «مبلغ
     پرداختی» جمع قسط‌هاست و وقتی به مبلغ صورت وضعیت برسد (یا کاربر
     «تسویهٔ نهایی» را بزند) سند «پرداخت شده» یعنی تسویه می‌شود. */
  function payLogOf(r){
    return stageLogOf(r).filter(e => e && e.type === 'pay' && amtNum(e.amount) > 0);
  }
  function payLogSum(r){ return payLogOf(r).reduce((t, e) => t + amtNum(e.amount), 0); }
  /* تاریخ واقعیِ آخرین پرداخت: آخرین قسط، وگرنه «تاریخ پرداخت»، وگرنه
     تاریخ ورود به مرحلهٔ «پرداخت شده» در تاریخچه */
  function payLastDate(r){
    let best = '';
    payLogOf(r).forEach(e => { if(e.date && dayKey(e.date) > dayKey(best || '0/0/0')) best = e.date; });
    if(best) return best;
    const pd = String(pick(r,AD.sPayDate) || '').trim();
    if(pd) return pd;
    const lg = stageLogOf(r);
    for(let q = lg.length - 1; q >= 0; q--){ if(lg[q] && !lg[q].type && lg[q].to === RV_PAID && lg[q].date) return lg[q].date; }
    return '';
  }
  function admRowById(id, kind){
    id = String(id || '');
    if(kind && kind !== 'task'){
      try{ const h = (adminAll || []).find(x => x.kind === kind && String(pick(x.row,AD.id)) === id); if(h) return h.row; }catch(e){}
      try{ const r = rowMap.get(id, kind); if(r) return r; }catch(e){}
      try{ const d = deckIndex.get(kind + ':' + id); if(d && d.row) return d.row; }catch(e){}
      return null;
    }
    try{ const r = rowMap.get(id); if(r) return r; }catch(e){}
    try{ const h = (adminAll || []).find(x => String(pick(x.row,AD.id)) === id); if(h) return h.row; }catch(e){}
    try{ const d = deckIndex.get(id); if(d && d.row) return d.row; }catch(e){}
    return null;
  }


  const dsIsFinal = st => !!DS_CODE[st];
  function dsRevsOf(r){
    let v = null;
    for(const k of ['ویرایش‌ها','revs']){ if(r && r[k] != null && r[k] !== ''){ v = r[k]; break; } }
    if(typeof v === 'string'){ try{ v = JSON.parse(v); }catch(e){ v = null; } }
    const tag = o => { try{ Object.defineProperty(o, '__r', {value: r, enumerable: false, configurable: true, writable: true}); }catch(e){} return o; };
    if(Array.isArray(v) && v.length) return v.map(x => tag(Object.assign({log: []}, x, {log: Array.isArray(x.log) ? x.log : []})));
    /* سند قدیمی بدون تاریخچه: یک ویرایش از روی ستون‌های فعلی */
    const d0 = faDateOf(exact(r,'تاریخ ارسال') || pick(r,AD.date) || '') || '';
    const st = String(exact(r,'وضعیت مدرک') || '');
    const log = [{st:'دریافت', d: d0}];
    if(st) log.push({st, d: ''});
    return [tag({rev: String(pick(r,AD.dRev) || '0'), date: d0, log, legacy: true})];
  }
  function dsInitRevs(x){
    const d = faDateOf(x.sentDate || '') || todayShamsi();
    const log = [{st:'دریافت', d, by: activeUserName()}];
    if(x.status && x.status !== 'دریافت') log.push({st: x.status, d, by: activeUserName()});
    /* «الان نزد …» از فرم ثبت: روی آخرین مرحله */
    if(x.side){ const L = log[log.length - 1]; L.side = x.side; if(x.at) L.at = x.at; }
    return [{rev: String(x.revision || '0'), date: d, by: activeUserName(), note: x.note || '', log}];
  }
  /* حذف (del = شمارهٔ ردیف) یا ترتیب تازه (order = آرایهٔ ردیف‌ها از قدیمی به تازه)؛ آخری ویرایش جاری می‌شود */
  function dsRevOp(revs, del, order){
    let R = revs.slice();
    if(del != null && del !== ''){ const i = +del; if(i >= 0 && i < R.length && R.length > 1) R.splice(i, 1); }
    if(order != null && order !== ''){ let O = order; try{ if(typeof O === 'string') O = JSON.parse(O); }catch(e){ O = null; }
      if(Array.isArray(O) && O.length === R.length && new Set(O).size === R.length && O.every(i => R[+i])) R = O.map(i => R[+i]); }
    R.forEach((x, i) => { if(i < R.length - 1) x.sup = true; else delete x.sup; });
    return R;
  }
  /* ستون‌های سند بعد از حذف/جابه‌جایی: شماره، وضعیت و فایل ویرایش جاری */
  function dsRevOpValues(r, del, order){
    const R = dsRevOp(dsRevsOf(r).map(x => Object.assign({}, x, {log: (x.log || []).slice()})), del, order);
    const c = R[R.length - 1] || {}; const L = (c.log || []).filter(x => x && x.st);
    const v = {'ویرایش': String(c.rev || '0'), 'وضعیت مدرک': (L[L.length - 1] || {}).st || pick(r,AD.dStatus) || '', 'لینک': String(c.link || '')};
    if(del != null) v.__dsDel = String(del); if(order != null) v.__dsOrder = JSON.stringify(order);
    return v;
  }
  async function dsRevSend(id, del, order){
    const r = admRowById(id, 'design'); if(!r) return false;
    const ok = await sendAction({action:'update', target:'design', id, values: dsRevOpValues(r, del, order)});
    if(!ok){ showDialog('err','ثبت نشد', lastServerError || 'دوباره تلاش کنید.'); lastServerError = ''; return false; }
    try{ window.__admMarkEdited && window.__admMarkEdited('design', id); }catch(e){}
    clearNetCache(); setTimeout(loadAdmin, 300); return true;
  }
  function dsNextRev(cur){
    const c = toEn(String(cur || '').trim());
    if(/^\d+$/.test(c)) return String(+c + 1);
    if(/^[A-Y]$/i.test(c)) return String.fromCharCode(c.toUpperCase().charCodeAt(0) + 1);
    const m = c.match(/^(.*?)(\d+)$/); if(m) return m[1] + (+m[2] + 1);
    return c ? c + '-1' : '1';
  }
  /* مقدار تازهٔ revs بعد از یک تغییر */
  function dsApply(before, values){
    const revs = dsRevsOf(before).map(x => Object.assign({}, x, {log: x.log.slice()}));
    revs.forEach(x => { delete x.legacy; });
    /* حذف یا جابه‌جایی ویرایش‌ها (فهرست ویرایش‌های سند) */
    if(values.__dsDel != null || values.__dsOrder != null) return dsRevOp(revs, values.__dsDel, values.__dsOrder).slice(-40);
    const me = activeUserName();
    const when = normDate(values.__dsDate || '') || todayShamsi();
    const curRev = String(pick(before,AD.dRev) || (revs.length ? revs[revs.length - 1].rev : '0'));
    const newRev = values['ویرایش'] != null ? String(values['ویرایش']).trim() : curRev;
    /* ویرایشِ قبلیِ ثبت‌نشده (سابقه): کنار بقیه به ترتیب تاریخ گذاشته می‌شود؛ ویرایش جاری همان آخر می‌ماند */
    if(values.__dsPast){
      let P = {}; try{ P = typeof values.__dsPast === 'string' ? JSON.parse(values.__dsPast) : values.__dsPast; }catch(e){}
      const d = normDate(P.d || '') || '';
      const log = [{st:'دریافت', d, by: me}];
      if(P.res) log.push({st: P.res, d: normDate(P.rd || '') || d, by: me});
      const nr = {rev: String(P.rev || '').trim() || '?', date: d, by: me, note: String(P.note || ''), link: String(P.link || ''), log, sup: true, past: true};
      const cur0 = revs.pop();
      revs.push(nr);
      const rn = x => { const t = toEn(String(x || '')); return /^\d+$/.test(t) ? +t : null; };
      revs.sort((a, b) => { const A = rn(a.rev), B = rn(b.rev);
        if(A != null && B != null && A !== B) return A - B;
        return String(a.date || '').localeCompare(String(b.date || '')) || String(a.rev).localeCompare(String(b.rev), 'fa'); });
      if(cur0) revs.push(cur0);
      return revs.slice(-40);
    }
    /* فایل‌های یک ویرایش (جاری یا قبلی) */
    if(values.__dsFiles != null){
      const ri = parseInt(values.__dsFilesRi, 10), t = revs[isNaN(ri) ? revs.length - 1 : Math.max(0, Math.min(ri, revs.length - 1))];
      if(t){ t.link = String(values.__dsFiles || ''); if(values.__dsRevNote != null) t.note = String(values.__dsRevNote);
        /* اصلاح مشخصات خود ویرایش: شماره، تاریخ دریافت، نتیجه و تاریخ نتیجه */
        if(values.__dsRevMeta){ let M = {}; try{ M = typeof values.__dsRevMeta === 'string' ? JSON.parse(values.__dsRevMeta) : values.__dsRevMeta; }catch(e){}
          if(M.rev != null && String(M.rev).trim()) t.rev = String(M.rev).trim();
          const d0 = normDate(M.date || ''); if(d0){ t.date = d0; t.log = t.log || []; const rc = t.log.find(x => x && x.st === 'دریافت'); if(rc) rc.d = d0; else t.log.unshift({st:'دریافت', d: d0, by: me}); }
          if(M.res != null){ const FIN = ['تأیید شده','تأیید مشروط','نیاز به اصلاح','رد شده']; t.log = (t.log || []);
            let li = -1; t.log.forEach((x, i) => { if(x && FIN.indexOf(x.st) !== -1) li = i; });
            if(!M.res){ if(li !== -1) t.log.splice(li, 1); }
            else { const rd = normDate(M.rd || '') || (li !== -1 ? t.log[li].d : '') || t.date || ''; if(li !== -1){ t.log[li].st = M.res; t.log[li].d = rd; } else t.log.push({st: M.res, d: rd, by: me}); } } } }
      return revs.slice(-40);
    }
    if(newRev && newRev !== curRev){
      /* فایل‌های قدیمیِ روی خودِ سند به ویرایش قبلی سپرده می‌شوند */
      if(revs.length && !revs.some(x => x.link) && pick(before,AD.link)) revs[revs.length - 1].link = pick(before,AD.link);
      if(revs.length) revs[revs.length - 1].sup = true;
      const d = normDate(values['تاریخ ارسال'] || '') || when;
      revs.push({rev: newRev, date: d, by: me, note: values.__dsNote || '', link: values.__dsLink || '', log: [{st:'دریافت', d, by: me}]});
    }
    const cur = revs[revs.length - 1];
    const st = values['وضعیت مدرک'];
    /* اصلاح همین مرحله: مرحلهٔ آخر عوض می‌شود، مرحلهٔ تازه‌ای اضافه نمی‌شود */
    if(values.__dsUndo && cur.log.length > 1){ cur.log.pop(); return revs.slice(-40); }
    if(values.__dsEdit && cur.log.length){
      let E = {}; try{ E = typeof values.__dsEdit === 'string' ? JSON.parse(values.__dsEdit) : values.__dsEdit; }catch(e){}
      const L0 = cur.log[cur.log.length - 1], e2 = Object.assign({}, L0);
      if(E.st) e2.st = E.st;
      if(E.d) e2.d = normDate(E.d) || e2.d;
      e2.note = E.note || '';
      if(E.side){ e2.side = E.side; if(E.at) e2.at = E.at; else delete e2.at; } else { delete e2.side; delete e2.at; }
      e2.ed = me; e2.edAt = todayShamsi();
      cur.log[cur.log.length - 1] = e2;
      if(cur.log.length === 1 && e2.d) cur.date = e2.d;
      return revs.slice(-40);
    }
    const last = cur.log.length ? cur.log[cur.log.length - 1].st : '';
    if(st && st !== last){
      const e1 = {st, d: when, by: me, note: (newRev === curRev ? (values.__dsNote || '') : '')};
      if(values.__dsSide){ e1.side = values.__dsSide; if(values.__dsAt) e1.at = values.__dsAt; }
      cur.log.push(e1);
    }
    return revs.slice(-40);
  }
  /* مدت هر مرحله در یک ویرایش */
  function dsSegs(rev, isCur){
    const L = rev.log.filter(x => x && x.st);
    const out = [];
    for(let i = 0; i < L.length; i++){
      const a = L[i], b = L[i + 1];
      const end = b ? b.d : ((isCur && !rev.sup && !dsIsFinal(a.st)) ? todayShamsi() : '');
      const d = (a.d && end) ? faDiff(a.d, end) : null;
      out.push({st: a.st, from: a.d, to: end, days: d != null && d >= 0 ? d : null, open: !b && !!end, by: a.by, note: a.note});
    }
    return out;
  }
  const dsTone = st => DS_CODE[st] === 'A' || DS_CODE[st] === 'IFC' ? 'ok' : DS_CODE[st] === 'B' ? 'warn'
                     : (DS_CODE[st] === 'C' || DS_CODE[st] === 'D') ? 'bad' : st === 'نزد مشاور/کارفرما' ? 'ext' : 'info';
  /* فاصلهٔ ارسال مجدد: از آخرین پاسخِ ویرایش قبل تا دریافت این ویرایش (زمانی که طراح صرف اصلاح کرده) */
  function dsGapDays(revs, i){
    if(!i || !revs[i - 1]) return null;
    const pv = (revs[i - 1].log || []).filter(x => x && x.d), cu = (revs[i].log || []).filter(x => x && x.d);
    if(!pv.length || !cu.length) return null;
    const g = faDiff(pv[pv.length - 1].d, cu[0].d);
    return g != null && g >= 0 ? g : null;
  }
  /* جمع‌بندی زمان‌ها: بررسی (نزد ما/مشاور/کارفرما) در برابر اصلاح و ارسال مجدد (نزد طراح) */
  function dsTimeSummary(revs){
    let rv = 0, gp = 0, nR = 0, nG = 0, mxG = 0;
    revs.forEach((r, i) => { const c = dsCycleDays(r, i === revs.length - 1); if(c != null){ rv += c; nR++; } const g = dsGapDays(revs, i); if(g != null){ gp += g; nG++; if(g > mxG) mxG = g; } });
    return {rv, gp, nR, nG, avgR: nR ? Math.round(rv / nR) : null, avgG: nG ? Math.round(gp / nG) : null, mxG};
  }
  function dsCycleDays(rev, isCur){
    const L = rev.log.filter(x => x && x.d);
    if(!L.length) return null;
    const lastFinal = rev.log.slice().reverse().find(x => dsIsFinal(x.st) && x.d);
    const end = lastFinal ? lastFinal.d : ((isCur && !rev.sup) ? todayShamsi() : (L[L.length - 1].d));
    const d = faDiff(L[0].d, end);
    return d != null && d >= 0 ? d : null;
  }
