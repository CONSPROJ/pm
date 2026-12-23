  /* ====== مصرف مصالح ======
     رسیده (بارهای پذیرفته و رسیدهای مستقیم انبار) − موجودی انبار = مصرف واقعی؛ در برابر مقدار لازم طبق متره → درصد پرت. حساب در lib/materials.
     متره، موجودی شمرده‌شده و پرت مجاز هر قلم در lists با نوع «تطبیق مصرف» (شناسه = نام قلم|واحد). صفحه: دفتر REGS.rcn. */
  const RCN_K = 'تطبیق مصرف';
  const rcnKey = (it, u) => (String(it || '').trim().replace(/\s+/g, ' ') + '|' + String(u || '').trim()).slice(0, 120);
  const rcnLoad = () => Promise.all([fxList(REGS.mrc.kind, true).catch(() => []), fxList(RCN_K, true).catch(() => []), whLoad().catch(() => null)]);
  const rcnRows = () => { const out = new Map(); whLoansOpen().forEach(x => x.left.forEach(l => out.set(l.c, (out.get(l.c) || 0) + l.q)));
    return matUse({mrc: fxC.get(REGS.mrc.kind) || [], moves: wh.moves, items: wh.items, saved: fxC.get(RCN_K) || [], stock: c => whStock(c) + (out.get(c) || 0), key: rcnKey}); };
  const rcnQ = v => toFa((Math.round(rgNum(v) * 100) / 100).toLocaleString('en-US'));
  const rcnRegRows = () => rcnRows().map(r => { const p = r.w == null ? null : Math.round(r.w * 10) / 10, k = r.th ? r.use / r.th : null;
    return {id: r.k, o: {item: r.g.it, u: r.g.u, rec: r.g.rec, left: r.stk, use: r.use, th: r.c.th || '', al: r.c.al == null ? '' : r.c.al, stk: r.c.stk == null ? '' : r.c.stk, auto: r.auto, pct: p == null ? '' : p, k, last: r.g.last, n: r.g.n, st: p == null ? 'none' : r.bad ? 'over' : k >= .9 ? 'near' : 'ok'}}; });
  async function rcnPut(id, o){ const v = {}; ['th', 'al', 'stk'].forEach(k => { const n = toEn(String(o[k] == null ? '' : o[k])).replace(/٫/g, '.').replace(/[^\d.]/g, ''); if(n !== '') v[k] = n; }); await fxPut(RCN_K, id, Object.assign(v, {d: todayShamsi(), by: fxMe()})); shrToast('ذخیره شد'); return id; }
  /* مصرف هر قلم در برابر متره‌اش؛ نوار پر = همهٔ مقدار متره */
  function rcnViz(L){ const A = L.filter(o => o.k != null).sort((a, b) => b.k - a.k), n = L.length - A.length; if(!A.length) return {t: 'مصرف در برابر متره', s: 'برای هیچ قلمی متره وارد نشده', h: '<p class="rv-hd">روی یک قلم بزنید، «ویرایش» را باز کنید و «مقدار لازم طبق متره» را بنویسید؛ از همان لحظه مصرف و پرتش این‌جا سنجیده می‌شود.</p>'};
    return {t: 'مصرف در برابر متره', s: toFa(A.filter(o => o.st === 'over').length) + ' قلم بیش از مجاز' + (n ? '، ' + toFa(n) + ' قلم بدون متره' : ''), h: '<div class="rv-bs bud">' + A.slice(0, 8).map(o => '<button type="button" class="rv-b' + (RG.vf === 'it:' + o.item ? ' on' : '') + '" data-rgvf="it:' + esc(o.item) + '" data-rgvt="' + esc(o.item) + '" title="' + esc(toFa(o.use) + ' از ' + toFa(o.th) + ' ' + o.u) + '"><span>' + esc(o.item) + '</span><i><u class="' + (o.st === 'over' ? 'bad' : '') + '" style="width:' + Math.min(100, o.k * 100).toFixed(0) + '%"></u></i><b class="' + (o.st === 'over' ? 'bad' : '') + '">' + toFa(Math.round(o.k * 100)) + '٪ متره</b></button>').join('') + '</div>'}; }
  const rcnOpen = () => regOpen('rcn');
