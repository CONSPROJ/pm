  /* ====== MDR — فهرست اصلی مدارک طراحی (Master Document Register) ======
     هر ردیف یک مدرک برنامه‌ریزی‌شده (کد، عنوان، رشته، طراح، تاریخ برنامهٔ ارسال و تأیید، وزن)؛
     وضعیت واقعی خودکار از «اسناد طراحی» با همان شماره مدرک می‌آید: اولین دریافت، ویرایش جاری، کد پاسخ و تاریخ تأیید.
     پیشرفت هر مدرک: ارسال‌نشده ۰، ارسال‌شده ۴۰، پاسخ C/D ۵۵، B ۸۰، A/IFC ۱۰۰. منحنی S برنامه در برابر واقعی. صفحه: دفتر REGS.mdr. */
  const MDR_K = 'MDR';
  const mdrNorm = v => toEn(String(v || '')).toUpperCase().replace(/[\s_]+/g, '-').replace(/-+/g, '-').trim();
  function mdrActual(){
    const M = new Map();
    (adminAll || []).filter(a => a.kind === 'design' && a.row).forEach(a => { const r = a.row, no = mdrNorm(pick(r, AD.dNo)); if(!no) return;
      let revs = []; try{ revs = dsRevsOf(r) || []; }catch(e){}
      const logs = revs.flatMap(v => (v.log || []).filter(x => x && x.d)); const first = logs.length ? logs[0].d : (faDateOf(pick(r, AD.date)) || '');
      const cur = revs[revs.length - 1] || {}; const fin = (cur.log || []).slice().reverse().find(x => x && dsIsFinal(x.st));
      const code = fin ? (DS_CODE[fin.st] || '') : ''; const apv = (revs.flatMap(v => (v.log || []).filter(x => x && x.d && (DS_CODE[x.st] === 'A' || DS_CODE[x.st] === 'IFC' || DS_CODE[x.st] === 'B'))))[0];
      M.set(no, {row: r, id: pick(r, AD.id), first, rev: cur.rev, code, apv: apv ? apv.d : '', title: pick(r, AD.dTitle), disc: pick(r, AD.dDisc), party: pick(r, AD.dParty)}); });
    return M;
  }
  const mdrPct = a => !a ? 0 : (a.code === 'A' || a.code === 'IFC') ? 100 : a.code === 'B' ? 80 : (a.code === 'C' || a.code === 'D') ? 55 : a.first ? 40 : 0;
  function mdrRows(){
    const A = mdrActual(), L = (fxC.get(MDR_K) || []).map(x => Object.assign({id: x.id}, x.o));
    const seen = new Set(L.map(x => mdrNorm(x.code)));
    return {L: L.map(x => { const a = A.get(mdrNorm(x.code)); return Object.assign({}, x, {a, pct: mdrPct(a), title: x.title || (a && a.title) || '', disc: x.disc || (a && a.disc) || '', party: x.party || (a && a.party) || ''}); }),
            extra: Array.from(A.entries()).filter(([k]) => !seen.has(k)).map(([k, a]) => a)};
  }
  const mdrCan = () => { try{ return canAny('write.adm'); }catch(e){ return false; } };
  /* هر ردیف برای دفتر REGS.mdr: خانه‌های برنامه (قابل ویرایش) + آنچه از اسناد طراحی آمده (فقط خواندنی) */
  const mdrRegRows = () => mdrRows().L.map(x => { const a = x.a, D = d => normDate(d || '') || ''; return {id: x.id, o: {code: x.code, item: x.title, disc: x.disc, party: x.party, pIssue: x.pIssue || '', pAppr: x.pAppr || '', w: x.w || 1,
    first: a ? D(a.first) : '', apv: a && x.pct === 100 ? D(a.apv) : '', rev: a && a.rev != null ? String(a.rev) : '', rc: (a && a.code) || '', pct: x.pct, did: a ? a.id : '', st: !a ? 'no' : x.pct === 100 ? 'ok' : 'run'}}; });
  const mdrDoc = o => ({code: o.code, title: o.item || '', disc: o.disc || '', party: o.party || '', pIssue: o.pIssue || '', pAppr: o.pAppr || '', w: +toEn(o.w || '') || 1}), mdrId = c => mdrNorm(c).slice(0, 80);
  /* شناسه همان کد است؛ با عوض شدن کد، ردیف قبلی جایش را به ردیف تازه می‌دهد */
  async function mdrPut(id, o, isNew){ const nid = mdrId(o.code), same = !isNew && nid === id; if(!same && (fxC.get(MDR_K) || []).some(x => x.id === nid)) throw new Error('مدرکی با همین کد در فهرست هست.');
    await fxPut(MDR_K, nid, mdrDoc(o)); if(!isNew && !same) await fxPut(MDR_K, id, null); shrToast(isNew ? 'ثبت شد' : 'تغییرات ذخیره شد'); return nid; }
  /* چند ردیف با هم: کدهای تکراری به‌روز می‌شوند. اول نسخهٔ تازه نوشته می‌شود، بعد قبلی پاک */
  async function mdrBulk(R){ const M = new Map(R.map(o => [mdrId(o.code), o])), E = Array.from(M); for(let i = 0; i < E.length; i += 300){ const P = E.slice(i, i + 300); await listsSwap(MDR_K, P.map(([k]) => k + '¦'), P.map(([k, o]) => k + '¦' + JSON.stringify(mdrDoc(o)))); }
    await fxList(MDR_K, true); return E.length; }
  /* ستون‌های چسبانده‌شده از اکسل؛ سطر عنوان (بی‌رقم در کد) کنار گذاشته می‌شود */
  const mdrParse = t => String(t || '').split(/\r?\n/).map(l => l.split('\t').map(x => x.trim())).filter(c => c[0] && /\d/.test(toEn(c[0]))).slice(0, 2000).map(c => ({code: c[0], item: c[1], disc: c[2], party: c[3], pIssue: normDate(c[4] || '') || '', pAppr: normDate(c[5] || '') || '', w: c[6]}));
  const mdrTools = () => { if(!mdrCan()) return ''; const n = mdrRows().extra.length; return '<button type="button" class="mini" data-mdrimp="1">ورود از اکسل</button>' + (n ? '<button type="button" class="mini" data-mdrseed="1">افزودن ' + toFa(n) + ' سند طراحی موجود</button>' : ''); };
  function mdrClick(t){ if(!t.closest('[data-mdrimp], [data-mdrseed], [data-mdrgo]')) return false;
    const go = t.closest('[data-mdrgo]'); if(go){ document.getElementById('regM').remove(); gotoAdminItem('design', go.dataset.mdrgo); return true; }
    (async () => { let R = mdrRows().extra.map(a => ({code: pick(a.row, AD.dNo), item: a.title, disc: a.disc, party: a.party}));
      if(t.closest('[data-mdrimp]')){ const a = await askForm('ورود مدارک از اکسل', {text: 'در اکسل این ستون‌ها را به همین ترتیب انتخاب و کپی کنید و این‌جا بچسبانید: کد مدرک، عنوان، رشته، طراح، برنامهٔ ارسال، برنامهٔ تأیید، وزن. فقط کد لازم است؛ کدی که از قبل هست به‌روز می‌شود.', label: 'ردیف‌ها', kind: 'area', need: 1, needT: 'ردیف‌های کپی‌شده از اکسل را این‌جا بچسبانید.', test: v => mdrParse(v).length ? '' : 'کد مدرکی پیدا نشد؛ ستون اول باید کد مدرک باشد.', ok: 'افزودن'}); if(!a) return; R = mdrParse(a.v); }
      try{ const n = await mdrBulk(R); regPaint(); shrToast(toFa(n) + ' مدرک در فهرست نشست'); }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); } })(); return true; }
  /* منحنی S ارسال: وزن مدرک‌هایی که تا هر روز باید فرستاده می‌شد، در برابر آنچه فرستاده شد */
  function mdrViz(L){ const W = L.reduce((t, o) => t + (rgNum(o.w) || 1), 0), P = Math.round(L.reduce((t, o) => t + (rgNum(o.w) || 1) * o.pct, 0) / W), t = todayShamsi(), nI = L.filter(o => o.st !== 'no').length;
    const cum = k => { let s = 0; const M = new Map(); L.filter(o => o[k]).sort((a, b) => String(a[k]).localeCompare(String(b[k]))).forEach(o => { s += (rgNum(o.w) || 1) / W * 100; M.set(o[k], s); }); return Array.from(M); }, A = cum('pIssue'), B = cum('first').filter(x => faDiff(x[0], t) >= 0), o0 = [A[0], B[0]].filter(Boolean).map(x => x[0]).sort()[0];
    let ch = ''; if(o0 && A.length > 1){ const D = d => faDiff(o0, d), n = D(t), e = A[A.length - 1][0], S = [{t: 'برنامه', c: 'plan', p: [[0, A[0][0] === o0 ? A[0][1] : 0]].concat(A.map(([d, v]) => [D(d), v]))}], y = B.length ? B[B.length - 1][1] : 0; if(n > 0) S.push({t: 'ارسال‌شده', c: 'act', p: [[0, B[0] && B[0][0] === o0 ? B[0][1] : 0]].concat(B.map(([d, v]) => [D(d), v]), [[n, y]])});
      ch = pctLines({s: S, x: [[0, toFa(o0)], [D(e), toFa(e)]], now: n > 0 ? n : null, tip: d => toFa(normDate(faAddDays(o0, d)))}); }
    return {t: 'برنامه و واقعی', s: toFa(P) + '٪ پیشرفت مدارک', h: rgFacts([[toFa(P) + '٪', 'پیشرفت وزنی'], [toFa(nI) + ' از ' + toFa(L.length), 'ارسال‌شده'], [toFa(L.filter(o => rgLate(mdrDue(o)) > 0).length), 'عقب از برنامه', L.some(o => rgLate(mdrDue(o)) > 0) ? 'bad' : '']]) + (ch || '<p class="rv-hd">با نوشتن «برنامهٔ ارسال» مدارک، نمودار برنامه و واقعی این‌جا ساخته می‌شود.</p>')}; }
  const mdrDue = o => o.st === 'no' ? o.pIssue : o.st === 'run' ? o.pAppr : '';
  window.mdrOpen = () => regOpen('mdr');
