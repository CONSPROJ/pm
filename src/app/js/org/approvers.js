  /* ====== تأییدکنندهٔ هر طرف ======
     در پروندهٔ هر طرف (کارفرما، مشاور، مالک، پیمانکار) گفته می‌شود صورت وضعیت، قرارداد و نقشه را چه کسی تأیید می‌کند: خود طرف یا یکی از افرادش.
     ذخیره در همان پرونده: c.ap و c.r[].ap («statement,contract»). تا کسی تعیین نشده، همه چیز مثل قبل است:
     سند «نزد کارفرما» یا «نزد پیمانکار» می‌ماند و هر کاربرِ آن طرف می‌تواند نتیجه بدهد. با تعیین، نام همان شخص در گردش سند، «دست چه کسی»، اعلان و یادآوری می‌آید.
     فرم: contractors/people.js · چارت: org/chart.js */
  const APR_K = [['statement', 'صورت وضعیت'], ['contract', 'قرارداد'], ['design', 'نقشه']];
  const aprHas = (ap, k) => (',' + String(ap || '') + ',').indexOf(',' + k + ',') !== -1;
  const aprCan = () => { try{ return can('adm.path'); }catch(e){ return false; } };
  const aprTx = ap => { const L = APR_K.filter(([k]) => aprHas(ap, k)).map(x => x[1]); return L.length ? 'تأیید ' + L.join('، ') : ''; };
  /* همهٔ تأییدکننده‌ها: {n نام، t نوع طرف، c نام پرونده، ap} */
  const aprAll = tickMemo(() => { const out = []; ctrContacts.forEach(c => { if(!c || !c.name) return; const t = c.t || 'ctr', R = (Array.isArray(c.r) ? c.r : []).filter(x => x && x.n && x.ap);
    if(!c.ap && !R.length) return; try{ if(ctrIsHidden(c.name)) return; }catch(e){}
    if(c.ap && t !== 'ctr' && t !== 'sup') out.push({n: c.name, t, c: c.name, ap: c.ap}); R.forEach(x => out.push({n: x.n, t, c: c.name, ap: x.ap})); }); return out; });
  /* تأییدکننده‌های یک سند در مرحلهٔ کارفرما (c)، پیمانکار (p) یا نزد یک طرف مشخص (emp، cons، own) */
  function aprOf(kind, r, at){
    const L = aprAll('').filter(x => aprHas(x.ap, kind)); if(!L.length) return [];
    const P = at === 'p' ? new Set(String(admParty(kind, r) || '').split(/[،,]/).map(v => normName(ctrCanon(v.trim()))).filter(Boolean)) : null, seen = new Set();
    return L.filter(x => P ? P.has(normName(x.c)) : at === 'c' ? x.t === 'emp' || x.t === 'cons' || x.t === 'own' : x.t === at).map(x => x.n).filter(n => { const k = nameKey(n); return !seen.has(k) && seen.add(k); });
  }
  const aprAt = (kind, r, at, def) => { const L = ckT(() => aprOf(kind, r, at), []); return L.length ? L : [def]; };
  const aprEmp = n => aprAll('').some(x => x.t !== 'ctr' && x.t !== 'sup' && nameKey(x.n) === nameKey(n));
  const aprStage = rv => rv === 'بررسی کارفرما' ? 'c' : rv === 'بررسی پیمانکار' ? 'p' : '';
  /* آیا نتیجهٔ این مرحله با این کاربر است؟ null یعنی کسی با حساب کاربری تعیین نشده و قاعدهٔ عمومی می‌ماند */
  function aprMine(kind, r, rv, me){ const at = aprStage(rv), L = at ? aprOf(kind, r, at).filter(ctrIsUser) : []; return L.length ? L.some(n => nameKey(n) === nameKey(me)) : null; }
  /* برچسب چارت: تأییدهای هر نفر، بیرونی از پرونده‌اش و داخلی از «ترتیب تأیید اسناد» */
  function aprTag(n){ const k = nameKey(n), L = aprAll('').filter(x => nameKey(x.n) === k); return L.length ? aprTx(L.map(x => x.ap).join(',')) : rvChain.steps.some(s => nameKey(s.name) === k) ? 'تأیید داخلی اسناد' : ''; }
  /* نقشه نزد کارفرما یا مشاور رفت */
  async function aprTellDesign(r, side){ if(side !== 'emp' && side !== 'cons') return; const L = aprOf('design', r, side).filter(ctrIsUser), no = pick(r, AD.dNo), t = 'نقشه' + (no ? ' ' + noFa(no) : '') + ' — ' + dsTitle(r);
    if(L.length) await nudgeMany(L, DONE_KIND, 'design' + CM_SEP + 'برای تأیید' + CM_SEP + t, activeUserName() + ' ' + t + ' را برای تأیید فرستاد.', pick(r, AD.id)); }
