  /* صورت وضعیت‌های زنده، با نام اصلی پیمانکارها */
  const stLive = rows => liveStatements(rows, ctrCanon);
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

  function dsInitRevs(x){
    const d = faDateOf(x.sentDate || '') || todayShamsi();
    const log = [{st:'دریافت', d, by: activeUserName()}];
    if(x.status && x.status !== 'دریافت') log.push({st: x.status, d, by: activeUserName()});
    /* «الان نزد …» از فرم ثبت: روی آخرین مرحله */
    if(x.side){ const L = log[log.length - 1]; L.side = x.side; if(x.at) L.at = x.at; }
    return [{rev: String(x.revision || '0'), date: d, by: activeUserName(), note: x.note || '', log}];
  }
  async function dsRevSend(id, del, order){
    const r = admRowById(id, 'design'); if(!r) return false;
    const ok = await sendAction({action:'update', target:'design', id, values: dsRevOpValues(r, del, order)});
    if(!ok){ showDialog('err','ثبت نشد', lastServerError || 'دوباره تلاش کنید.'); lastServerError = ''; return false; }
    try{ window.__admMarkEdited && window.__admMarkEdited('design', id); }catch(e){}
    clearNetCache(); setTimeout(loadAdmin, 300); return true;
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
