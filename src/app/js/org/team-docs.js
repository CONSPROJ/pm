  /* ====== مدارک تیم (زبانهٔ «مدارک» در فضای تیم) ======
     چرخه: پیش‌نویس ← بازبینی تیم ← تأیید تیم ← ارسال به پروژه (ترانسمیتال پیش‌پر) ← نتیجهٔ بررسی پروژه.
     project_id: پروژه‌ای که سند برای آن آماده می‌شود، یا '*' (بایگانی تیم). فرستادن سند به پروژه‌ای دیگر رونوشت می‌سازد و اصل سر جایش می‌ماند.
     co_log: {L: [رویدادها], src: فایل منبع, from: شناسهٔ اصل}. نتیجهٔ پروژه از خود ترانسمیتال (مکاتبات) خوانده می‌شود. */
  const CD_S = {draft: 'پیش‌نویس', rev: 'بازبینی داخلی', back: 'برگشت داخلی', ok: 'تأیید داخلی', sent: 'ارسال‌شده به پروژه'};
  const CD = {col: null, ext: false, f: '', q: '', open: '', sel: new Set()};
  const cdCo = () => TM.o || tmMine()[0] || '', cdRows = () => { const o = cdCo(); return TM.D.filter(r => r.co_space === o); };
  const cdNow = () => todayShamsi() + ' ' + new Date().toTimeString().slice(0, 5);
  /* فقط وقتی team_space.sql هنوز اجرا نشده: ستون‌های تیم در جدول قدیمی */
  async function cdProbe(){ if(CD.col !== null) return CD.col;
    CD.col = await colProbe('designs?select=co_space,co_log&limit=1', supaFetchRaw);
    if(CD.col) CD.ext = await colProbe('designs?select=doc_type,floor,zone&limit=1', supaFetchRaw);
    return CD.col; }
  const cdMeta = r => { try{ const v = JSON.parse((r && r.co_log) || '{}') || {}; if(Array.isArray(v)) return {L: v, src: '', from: ''}; return {L: Array.isArray(v.L) ? v.L : [], src: String(v.src || ''), from: String(v.from || '')}; }catch(e){ return {L: [], src: '', from: ''}; } };
  const cdMetaStr = m => JSON.stringify(Object.assign({L: (m.L || []).slice(-80), src: m.src || ''}, m.from ? {from: m.from} : {}));
  const cdSt = r => { const s0 = String((r && r.status) || ''); return Object.keys(CD_S).find(k => CD_S[k] === s0) || 'draft'; };
  const cdLead = r => tmLead(r ? r.co_space : cdCo());
  const cdCanSend = r => { if(cdLead(r)) return true; try{ return String(window.pmRule('coSend.' + coTypeOf(r ? r.co_space : cdCo()), '')) === 'all'; }catch(e){ return false; } };
  /* بازبین‌ها: اول سرپرست‌ها، بعد بقیهٔ هم‌تیمی‌ها */
  const cdReviewers = o => { const L = tmLeads(o).filter(n => !orgIsMe(n)); return {lead: L, all: L.concat(tmMembers(o).map(m => m.u).filter(n => !orgIsMe(n) && !L.some(x => nameKey(x) === nameKey(n))))}; };
  /* نتیجهٔ پروژه: آخرین ترانسمیتال و اصلاحیه‌های بعدی‌اش؛ مکاتبات فقط برای پروژهٔ باز در دسترس است */
  function cdRes(r){ const L = cdMeta(r).L; let ev = null; for(let i = L.length - 1; i >= 0; i--){ if(L[i] && L[i].a === 'sent' && L[i].tr){ ev = L[i]; break; } } if(!ev) return null;
    if(TM.ok && r.project_id !== tmPj()) return {k: 'x', t: 'نتیجه در همان پروژه دیده می‌شود', no: ev.no || ''};
    let o = ib.list.find(x => x.id === ev.tr), g = 0; while(o && o.next && g++ < 20){ const nx = ib.list.find(x => x.id === o.next); if(!nx) break; o = nx; }
    if(!o) return {k: 'q', t: 'در بررسی پروژه', no: ev.no || ''};
    const d = (o.docs || []).find(x => String(x.did || '') === String(r.id)) || (o.docs || []).find(x => String(x.code || '') === String(r.number || ''));
    if(o.st === 'q') return {k: 'q', t: 'در بررسی پروژه', no: o.no || ev.no || '', o};
    if(o.st === 'no') return {k: 'D', t: 'رد شد', cm: (d && d.cm) || '', no: o.no || '', o};
    const R = d && d.rv ? trRvOf(d.rv) : null; return {k: (d && d.rv) || 'A', t: R ? R[1] : 'تأیید و ثبت شد', cm: (d && d.cm) || '', no: o.no || '', o}; }
  function cdView(r){ const s0 = cdSt(r);
    if(s0 === 'sent'){ const x = cdRes(r) || {k: 'q', t: 'در بررسی پروژه'}; if(x.k === 'x') return {s: s0, k: 'x', x, t: 'ارسال‌شده به ' + tmPjName(r.project_id), c: 'mut'};
      const bad = x.k === 'C' || x.k === 'D', nx = bad && cdNextOf(r);
      return {s: s0, k: x.k, x, t: x.k === 'q' ? 'در بررسی پروژه' : 'پروژه: ' + x.t + (nx ? ' · ویرایش بعدی در جریان' : ''), c: x.k === 'q' ? 'run' : (x.k === 'A' || x.k === 'B') ? 'ok' : nx ? 'mut' : 'bad'}; }
    const M = {draft: ['پیش‌نویس', 'mut'], rev: ['منتظر بازبینی' + (r.owner ? ' · ' + r.owner : ''), 'run'], back: ['برگشت برای اصلاح', 'bad'], ok: ['تأیید تیم · آمادهٔ ارسال', 'ok']};
    return {s: s0, t: M[s0][0], c: M[s0][1]}; }
  /* «منتظر من»: بازبینی‌های سپرده به من، پیش‌نویس و برگشتی‌های خودم، سند آمادهٔ یک پروژه (برای سرپرست؛ بایگانی منتظر کسی نیست) و برگشتی‌های پروژه */
  function cdForMe(r){ const v = cdView(r), mine = orgIsMe(r.engineer);
    if(v.s === 'rev') return orgIsMe(r.owner) || (!r.owner && cdLead(r));
    if(v.s === 'draft' || v.s === 'back') return mine;
    if(v.s === 'ok') return r.project_id !== '*' && cdCanSend(r);
    return (v.k === 'C' || v.k === 'D') && (mine || cdLead(r)) && !cdNextOf(r); }
  /* سندی که ویرایش بعدی‌اش (برای ارسال دوباره) ساخته شده */
  const cdNextOf = r => TM.D.find(x => cdMeta(x).L.some(e => e && e.a === 'new' && String(e.prev || '') === String(r.id)));
  const CD_F = [['me', 'منتظر من'], ['run', 'در جریان'], ['ok', 'آمادهٔ ارسال'], ['sent', 'ارسال‌شده'], ['all', 'همه']];
  const cdFilt = (r, f) => { const s = cdSt(r); return f === 'me' ? cdForMe(r) : f === 'run' ? s === 'draft' || s === 'rev' || s === 'back' : f === 'all' || s === f; };
  const CD_I = d => svgIc(d, '1.9');
  const CD_IC = {plus: CD_I('<path d="M12 5v14M5 12h14"/>'), send: CD_I('<path d="M21 3 10 14"/><path d="M21 3l-7 18-4-7-7-4z"/>'), back: CD_I('<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 010 10h-3"/>'), ok: CD_I('<path d="M20 6 9 17l-5-5"/>'),
    rev: CD_I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'), edit: CD_I('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/>'), del: CD_I('<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>'), redo: CD_I('<path d="M3 12a9 9 0 0115-6.7L21 8"/><path d="M21 3v5h-5"/>')};
  const CD_DOC = '<path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z"/><path d="M14 3v6h6"/>';
  function cdRowHtml(r, chip){ const v = cdView(r), id = String(r.id), canS = v.s === 'ok' && cdCanSend(r);
    return '<div class="cdz-r' + (CD.open === id ? ' on' : '') + (cdForMe(r) ? ' me' : '') + '" data-cdopen="' + esc(id) + '" role="button" tabindex="0">'
      + (canS ? '<label class="cdz-ck" data-cdck="' + esc(id) + '" title="انتخاب برای ارسال"><input type="checkbox"' + (CD.sel.has(id) ? ' checked' : '') + ' tabindex="-1"><i></i></label>' : '<span class="cdz-ck0"></span>')
      + '<span class="cdz-code" dir="ltr">' + esc(r.number || '') + '</span>'
      + '<span class="cdz-ti"><b>' + esc(r.title || 'بدون عنوان') + '</b><small>' + (chip ? '<i class="org-pj' + (r.project_id === '*' ? ' in' : '') + '">' + esc(tmPjName(r.project_id)) + '</i> ' : '') + esc([r.discipline, r.doc_type, 'ویرایش ' + toFa(r.revision || '0')].filter(Boolean).join(' · ')) + '</small></span>'
      + '<span class="cdz-who">' + avatarHtml(r.engineer || '', 'xs', true) + '<small>' + esc(r.engineer || '') + '</small></span>'
      + '<span class="cdz-st ' + v.c + '">' + esc(v.t) + '</span></div>'; }
  const CD_EV = {new: 'ساخته شد', edit: 'ویرایش شد', rev: 'برای بازبینی فرستاده شد', back: 'برگشت برای اصلاح', ok: 'تأیید تیم', sent: 'به پروژه فرستاده شد', to: 'رونوشت برای پروژهٔ دیگر'};
  /* پروژه‌های دیگری که من عضوشان هستم؛ برای فرستادن رونوشت */
  const cdOther = r => TM.ok && tmOwn(r.co_space) ? tmMyPjs().filter(p => p.id !== r.project_id) : [];
  function cdReadHtml(r){ const v = cdView(r), m = cdMeta(r), id = String(r.id), mine = orgIsMe(r.engineer), lead = cdLead(r), own = mine || lead;
    const fl = val => { let L = []; try{ L = attachList(val || ''); }catch(e){} return L.map(a => attachItemHtml(a, false)).join(''); };
    const A = [], b = (k, c, i, t) => A.push('<button type="button" class="cdz-a ' + c + '" data-cdact="' + k + '">' + CD_IC[i] + t + '</button>');
    if((v.s === 'draft' || v.s === 'back') && own){ b('edit', '', 'edit', 'ویرایش'); b('review', 'pri', 'rev', 'فرستادن برای بازبینی'); if(lead) b('approve', 'ok', 'ok', 'تأیید تیم'); }
    if(v.s === 'rev' && (orgIsMe(r.owner) || lead)){ b('approve', 'ok', 'ok', 'تأیید تیم'); b('back', 'bad', 'back', 'برگشت با نظر'); }
    if(v.s === 'rev' && mine && !orgIsMe(r.owner)) b('pull', '', 'back', 'پس گرفتن برای ویرایش');
    if(v.s === 'ok' && cdCanSend(r) && r.project_id !== '*') b('send', 'pri', 'send', 'ارسال به پروژه');
    if((v.s === 'ok' || v.s === 'sent') && cdCanSend(r) && cdOther(r).length) b('sendto', r.project_id === '*' ? 'pri' : '', 'send', r.project_id === '*' ? 'ارسال به پروژه…' : 'ارسال به پروژهٔ دیگر…');
    if(v.s === 'ok' && own) b('reopen', '', 'edit', 'باز کردن برای ویرایش');
    if(v.s === 'sent' && (v.k === 'C' || v.k === 'D') && own && !cdNextOf(r)) b('redo', 'pri', 'redo', 'ویرایش تازه برای ارسال دوباره');
    if((v.s === 'draft' || v.s === 'back') && own) b('del', 'del', 'del', 'حذف');
    const nx = v.s === 'sent' ? cdNextOf(r) : null;
    const res = v.s === 'sent' && v.x ? '<div class="cdz-res ' + v.c + '"><b>' + esc(v.x.k === 'q' || v.x.k === 'x' ? v.x.t : 'نتیجهٔ بررسی پروژه: ' + v.x.t) + (v.x.no ? ' <small dir="ltr">' + esc(v.x.no) + '</small>' : '') + '</b>'
      + (v.x.cm ? '<p>' + esc(v.x.cm) + '</p>' : '') + (nx ? '<small>ویرایش بعدی ساخته شده: ' + esc(nx.number || '') + ' — ' + esc(cdView(nx).t) + '</small>' : '') + '</div>' : '';
    const lastBack = v.s === 'back' && m.L.slice().reverse().find(e => e && e.a === 'back');
    const KV = [['محل', esc(tmPjName(r.project_id))], ['کد', '<span dir="ltr">' + esc(r.number || '—') + '</span>'], ['ویرایش', esc(toFa(r.revision || '0'))], ['رشته', esc(r.discipline || '—')], ['نوع', esc(r.doc_type || '—')], ['تهیه‌کننده', esc(r.engineer || '—')]].concat(r.owner ? [['بازبین', esc(r.owner)]] : []);
    return '<div class="cdz-rd"><div class="cdz-rh"><span class="cdz-st ' + v.c + '">' + esc(v.t) + '</span><h4>' + esc(r.title || 'بدون عنوان') + '</h4><button type="button" class="cdz-x" data-cdclose="1" aria-label="بستن">✕</button></div>'
      + res + (lastBack && lastBack.note ? '<div class="cdz-res bad"><b>نظر بازبین (' + esc(lastBack.by || '') + ')</b><p>' + esc(lastBack.note) + '</p></div>' : '')
      + '<dl class="cdz-kv">' + KV.map(([k, x]) => '<div><dt>' + k + '</dt><dd>' + x + '</dd></div>').join('') + '</dl>'
      + '<div class="cdz-fl"><h5>فایل اصلی</h5>' + (fl(r.link) || '<p class="cdz-e">هنوز فایلی پیوست نشده</p>') + (m.src ? '<h5>فایل منبع</h5>' + fl(m.src) : '') + '</div>'
      + (r.note ? '<div class="cdz-nt"><h5>یادداشت</h5><p>' + esc(r.note) + '</p></div>' : '')
      + (A.length ? '<div class="cdz-acts" data-cdid="' + esc(id) + '">' + A.join('') + '</div>' : '')
      + '<div class="cdz-tl"><h5>تاریخچه</h5>' + m.L.slice().reverse().map(e => '<div class="cdz-ev"><i class="' + esc(e.a || '') + '"></i><span><b>' + esc(CD_EV[e.a] || e.a || '') + (e.to ? ' ← ' + esc(e.to) : '') + (e.no ? ' · <span dir="ltr">' + esc(e.no) + '</span>' : '') + '</b><small>' + esc(e.by || '') + ' · ' + esc(toFa(e.at || '')) + '</small>' + (e.note ? '<em>' + esc(e.note) + '</em>' : '') + '</span></div>').join('') + '</div></div>'; }
  function cdPageHtml(){ const A = cdRows(), R = A.filter(tmIn), q = CD.q.trim();
    if(!TM.ok && CD.col === false) return '<div class="cdz-off"><b>مدارک تیم هنوز روی سرور فعال نشده</b><p>مدیر سامانه باید یک بار فایل <code dir="ltr">team_space.sql</code> را در Supabase اجرا کند. تا آن موقع می‌توانید مستقیم از «ارسال نقشه» در پروژه ترانسمیتال بفرستید.</p></div>';
    const sc = tmScopeHtml(A), f = CD.f || (R.some(cdForMe) ? 'me' : 'all'), n = k => R.filter(r => cdFilt(r, k)).length;
    let L = R.filter(r => cdFilt(r, f)); if(q){ const k = toEn(q).toLowerCase(); L = L.filter(r => toEn([r.title, r.number, r.discipline, r.engineer, r.doc_type].join(' ')).toLowerCase().indexOf(k) !== -1); }
    const cur = CD.open ? A.find(r => String(r.id) === CD.open) : null, sel = R.filter(r => CD.sel.has(String(r.id)) && cdSt(r) === 'ok');
    return sc + '<div class="cdz' + (cur ? ' reading' : '') + '">'
      + '<div class="cdz-bar"><button type="button" class="org-new" data-cdnew="1">' + CD_IC.plus + 'مدرک تازه</button>'
      + '<div class="cdz-tabs">' + CD_F.map(([k, t]) => '<button type="button" class="' + (f === k ? 'on' : '') + '" data-cdf="' + k + '" aria-pressed="' + (f === k) + '">' + t + ' <u>' + toFa(n(k)) + '</u></button>').join('') + '</div>'
      + '<input type="search" class="cdz-q" data-cdq="1" value="' + esc(CD.q) + '" placeholder="جست‌وجوی عنوان، کد یا رشته" autocomplete="off"></div>'
      + '<div class="cdz-main"><div class="cdz-list">' + (L.length ? L.map(r => cdRowHtml(r, sc && !TM.pj)).join('') : tmEmpty(CD_DOC, q ? 'موردی با این جست‌وجو نیست' : f === 'me' ? 'کاری منتظر شما نیست' : 'مدرکی این‌جا نیست', R.length ? 'از دکمه‌های بالا بقیهٔ مدارک را ببینید.' : 'اولین مدرک را با «مدرک تازه» ثبت کنید. تا وقتی آن را برای پروژه نفرستید، فقط هم‌تیمی‌ها می‌بینند.')) + '</div>'
      + (cur ? cdReadHtml(cur) : '') + '</div>'
      + (sel.length ? '<div class="cdz-sendbar"><b>' + toFa(sel.length) + ' مدرک انتخاب شد</b><button type="button" data-cdclr="1">لغو انتخاب</button><button type="button" class="pri" data-cdsendsel="1">' + CD_IC.send + 'ارسال به پروژه</button></div>' : '')
      + '</div>'; }
  /* ---- فرم مدرک: برای پروژهٔ باز همان ردیف کددار ترانسمیتال؛ برای بایگانی یا پروژهٔ دیگر فرم ساده (کد هنگام ارسال از کدینگ همان پروژه ساخته می‌شود) ---- */
  const cdLbs = tk => { let L = []; try{ L = window.dcApi.tab(tk).filter(x => tk !== 'dsc' || !window.dcApi.nonDesign.has(x[0])); }catch(e){} return Array.from(new Set(L.map(x => String(x[1] || '').split(' — ').pop().trim()).filter(Boolean))); };
  function cdPlainHtml(d, pj){ const sel = (k, t, L, cur) => '<label class="te-f"><u>' + t + '</u><select data-dcp="' + k + '"><option value="">انتخاب کنید</option>' + (cur && L.indexOf(cur) === -1 ? [cur].concat(L) : L).map(x => '<option value="' + esc(x) + '" data-lb="' + esc(x) + '"' + (x === cur ? ' selected' : '') + '>' + esc(x) + '</option>').join('') + '</select></label>';
    return '<div class="ib-form cd-pl">' + sel('DSC', 'رشته <i class="ib-req">*</i>', cdLbs('dsc'), d.disc || '') + sel('TYP', 'نوع سند', cdLbs('typ'), d.dtype || '')
      + (pj === '*' ? '<label class="te-f"><u>شمارهٔ داخلی</u><input type="text" class="a-dNo" dir="ltr" value="' + esc(d.code || '') + '" placeholder="اختیاری" autocomplete="off"></label>' : '<input type="hidden" class="a-dNo" value="' + esc(d.code || '') + '">') + '<label class="te-f"><u>ویرایش</u><input type="text" class="a-dRev" value="' + esc(toFa(d.rev || '0')) + '" autocomplete="off"></label></div>'; }
  const cdDocHtml = (i, pj, d) => trDocHtml(i, cdCo(), IB_POI[0], d || {}, pj === tmPj() ? '' : cdPlainHtml(d || {}, pj));
  const cdPlaceNote = pj => pj === '*' ? 'فقط در بایگانی تیم می‌ماند؛ بعد می‌توانید آن را برای هر پروژه‌ای بفرستید.' : pj === tmPj() ? 'کد مدرک از کدینگ همین پروژه ساخته می‌شود.' : 'کد رسمی هنگام ارسال، از کدینگ همان پروژه ساخته می‌شود.';
  function cdCompose(docs, opt){ opt = opt || {}; const co = cdCo(), own = tmOwn(co) && TM.ok, P = (own ? [{id: '*', name: 'بایگانی تیم'}] : []).concat(tmPjs(co)), cur = tmPj();
    const pj = opt.pj || TM.pj || (P.some(p => p.id === cur) ? cur : P.length ? P[0].id : cur), V = cdReviewers(co), D = docs && docs.length ? docs : [null], fix = opt.id || opt.prev || P.length < 2;
    const rvOpts = [['سرپرست تیم', V.lead], ['اعضای تیم', V.all.slice(V.lead.length)]].filter(x => x[1].length).map(([t, L]) => '<optgroup label="' + t + '">' + L.map(n => '<option>' + esc(n) + '</option>').join('') + '</optgroup>').join('');
    const html = '<div class="trx trx-int" data-cdbox="' + esc(opt.id || '') + '" data-cdprev="' + esc(opt.prev || '') + '" data-cdpj="' + esc(pj) + '"><input type="hidden" data-ibk="party" value="' + esc(co) + '"><input type="hidden" data-ibk="poi" value="' + esc(IB_POI[0]) + '">'
      + '<div class="ibx-card"><div class="ib-form"><label class="te-f"><u>برای</u>' + (fix ? '<b class="cd-pj">' + esc(tmPjName(pj)) + '</b>' : '<select data-cdpl="1">' + P.map(p => '<option value="' + esc(p.id) + '"' + (p.id === pj ? ' selected' : '') + '>' + esc(p.name || p.id) + '</option>').join('') + '</select>') + '<small class="cd-pn">' + cdPlaceNote(pj) + '</small></label>'
      + (V.all.length ? '<label class="te-f"><u>بازبین</u><select data-cdrv>' + rvOpts + '</select></label>' : '') + '</div></div>'
      + '<div class="trx-docs"><div class="trx-dh"><b>مدارک</b><small class="trx-cnt"></small>' + (opt.id || opt.prev ? '' : '<button type="button" class="ib-sv" data-tradd>+ مدرک دیگر</button>') + '</div>' + D.map((d, i) => cdDocHtml(i, pj, d)).join('') + '</div>'
      + '<div class="ibx-card"><div class="ib-form"><label class="te-f wide"><u>یادداشت (اختیاری)</u><textarea data-cdnote rows="2">' + esc(opt.note || '') + '</textarea></label></div></div>'
      + '<div class="trx-bar cdz-eb"><div class="trx-sum"><b class="trx-sn">۱ مدرک · ۰ فایل</b><small>فقط هم‌تیمی‌ها می‌بینند، تا وقتی برای پروژه بفرستید</small></div>'
      + '<button type="button" class="cdz-b2" data-cdsave="draft">ذخیرهٔ پیش‌نویس</button>' + (V.all.length && cdLead() ? '<button type="button" class="cdz-b2" data-cdsave="ok">ذخیره و تأیید تیم</button>' : '')
      + (V.all.length ? '<button type="button" class="trx-go" data-cdsave="rev">' + CD_IC.rev + '<span>فرستادن برای بازبینی</span></button>' : '<button type="button" class="trx-go" data-cdsave="ok">' + CD_IC.ok + '<span>ذخیره و تأیید تیم</span></button>') + '</div></div>';
    const m = fxModal('cdEd', opt.id ? 'ویرایش مدرک' : opt.prev ? 'ویرایش تازه برای ارسال دوباره' : 'مدرک تازه', opt.prev ? 'فایل اصلاح‌شده را پیوست کنید؛ پس از تأیید تیم دوباره برای پروژه فرستاده می‌شود.' : 'فضای تیم «' + esc(co) + '»', html, true);
    m.classList.add('cdz-edm', 'tr-page'); setTimeout(() => { const b = m.querySelector('.trx'); if(b) trSeq(b); const t = m.querySelector('.a-dTitle'); if(t && !t.value) t.focus(); }, 220); }
  /* عوض کردن محل: نوشته‌ها و فایل‌ها می‌مانند، فقط شکل کد عوض می‌شود */
  document.addEventListener('change', e => { if(!(e.target.matches && e.target.matches('[data-cdpl]'))) return; const box = e.target.closest('.trx-int'), pj = e.target.value, was = box.dataset.cdpj, D = trRead(box).docs; if(pj === was) return; box.dataset.cdpj = pj;
    box.querySelectorAll('form.trd').forEach(f => f.remove()); box.querySelector('.trx-docs').insertAdjacentHTML('beforeend', D.map((d, i) => cdDocHtml(i, pj, Object.assign(d, {code: ''}))).join('')); box.querySelector('.cd-pn').textContent = cdPlaceNote(pj); setTimeout(() => trSeq(box), 120); });
  async function cdSaveBox(box, mode, btn){ const co = cdCo(), me = activeUserName(), pj = box.dataset.cdpj; if(!co) return; trSeq(box);
    const o = trRead(box), F = box.querySelectorAll('form.trd'), id = box.dataset.cdbox || '', prev = box.dataset.cdprev || '';
    for(let i = 0; i < o.docs.length; i++){ const d = o.docs[i], f = F[i];
      if(!d.ti) return needField(f.querySelector('.a-dTitle'), 'عنوان مدرک ' + toFa(i + 1) + ' را بنویسید');
      if(!d.disc) return needField(f.querySelector('select[data-dcp="DSC"]'), 'رشتهٔ مدرک ' + toFa(i + 1) + ' را انتخاب کنید');
      if(!d.dtype && pj === tmPj()) return needField(f.querySelector('select[data-dcp="TYP"]'), 'نوع سند مدرک ' + toFa(i + 1) + ' را انتخاب کنید');
      if(mode !== 'draft' && !d.files && !d.src) return showDialog('warn', 'فایل مدرک ' + toFa(i + 1), 'فایل اصلی (PDF) یا فایل منبع «' + d.ti + '» را پیوست کنید. بدون فایل فقط «ذخیرهٔ پیش‌نویس» ممکن است.'); }
    if(box.querySelector('.up-it.busy')) return showDialog('warn', 'آپلود تمام نشده', 'تا پایان آپلود فایل‌ها صبر کنید.');
    const cs = o.docs.map(d => d.code).filter(Boolean), dup = cs.find((c, i) => cs.indexOf(c) !== i); if(dup) return showDialog('warn', 'کد تکراری', 'دو مدرک کد یکسان ' + dup + ' دارند؛ شمارهٔ یکی را عوض کنید.');
    const hit = o.docs.find(d => d.code && cdRows().some(r => String(r.id) !== id && r.project_id === pj && String(r.number || '') === d.code && cdSt(r) !== 'sent'));
    if(hit && !(await askConfirm('کد تکراری در مدارک تیم', 'مدرک دیگری با کد ' + hit.code + ' هست. اگر نسخهٔ دیگری از همان است، شمارهٔ ویرایش را عوض کنید. با همین کد ذخیره شود؟', 'ذخیره شود'))) return;
    const v = s => String((box.querySelector(s) || {}).value || '').trim(), rv = mode === 'rev' ? v('[data-cdrv]') : '', note = v('[data-cdnote]'), now = cdNow();
    if(mode === 'rev' && !rv) return showDialog('warn', 'بازبین', 'بازبین را انتخاب کنید.');
    const ev = mode === 'rev' ? [{a: 'rev', by: me, at: now, to: rv, note}] : mode === 'ok' ? [{a: 'ok', by: me, at: now, note}] : [];
    const base = d => Object.assign({title: d.ti, number: d.code || null, discipline: d.disc, revision: d.rev || '0', party: co, link: d.files || '', status: CD_S[mode], owner: rv || null, note: note || null}, TM.ok || CD.ext ? {doc_type: d.dtype || null, floor: d.floor || null, zone: d.zone || null} : {});
    const sp = btn.querySelector('span') || btn, t0 = sp.textContent; btn.disabled = true; sp.textContent = 'در حال ذخیره…';
    try{ if(id){ const r0 = cdRows().find(x => String(x.id) === id), m0 = cdMeta(r0), d = o.docs[0]; m0.src = d.src || ''; m0.L = m0.L.concat([{a: 'edit', by: me, at: now}]).concat(ev); await tmPatch('docs', r0, Object.assign(base(d), {co_log: cdMetaStr(m0)})); }
      else await tmAdd('docs', o.docs.map(d => Object.assign(base(d), {date_fa: todayShamsi(), project: tmPjName(pj), engineer: me, co_space: co, project_id: pj, co_log: cdMetaStr({src: d.src || '', L: [{a: 'new', by: me, at: now, prev: prev || undefined}].concat(ev)})})));
      tmNudge(rv, 'بازبینی مدرک تیم «' + co + '»', toFa(o.docs.length) + ' مدرک از ' + me + ' منتظر بازبینی شماست: ' + o.docs.map(d => d.ti).join('، ').slice(0, 140));
      const mm = document.getElementById('cdEd'); if(mm) mm.remove(); CD.f = mode === 'ok' ? 'ok' : 'run'; if(TM.pj && TM.pj !== pj) TM.pj = pj;
      shrToast(mode === 'rev' ? 'برای بازبینی ' + rv + ' فرستاده شد' : mode === 'ok' ? 'تأیید تیم ثبت شد' : 'پیش‌نویس ذخیره شد'); if(document.getElementById('orgM')) tmPaint(); else window.orgOpen(co, 'docs'); }
    catch(er){ btn.disabled = false; sp.textContent = t0; showDialog('err', 'ذخیره نشد', friendlyErr(er)); } }
  /* پنجرهٔ کوچک نظر/بازبین */
  function cdAsk(title, sub, opt){ return new Promise(res => { const m = fxModal('cdAskM', title, '', '<div class="cdz-ask"><p>' + esc(sub || '') + '</p>' + (opt.sel ? '<label><u>' + esc(opt.selL || 'بازبین') + '</u><select data-cdas>' + opt.sel.map(n => '<option>' + esc(n) + '</option>').join('') + '</select></label>' : '')
      + '<label><u>' + esc(opt.noteL || 'نظر') + (opt.need ? ' <i class="ib-req">*</i>' : ' (اختیاری)') + '</u><textarea data-cdan rows="4" placeholder="' + esc(opt.ph || '') + '"></textarea></label><div class="cdz-askb"><button type="button" data-cdano="1">انصراف</button><button type="button" class="pri" data-cdaok="1">' + esc(opt.ok || 'ثبت') + '</button></div></div>', false);
    m.classList.add('cdz-askm'); let done = false; const fin = v => { if(done) return; done = true; m.remove(); res(v); };
    m.addEventListener('click', e => { if(e.target === m || e.target.closest('[data-fxx]') || e.target.closest('[data-cdano]')) fin(null);
      if(e.target.closest('[data-cdaok]')){ const n = String(m.querySelector('[data-cdan]').value || '').trim(); if(opt.need && !n) return needField(m.querySelector('[data-cdan]'), 'نظر را بنویسید تا تهیه‌کننده بداند چه چیزی اصلاح شود'); fin({note: n, sel: (m.querySelector('[data-cdas]') || {}).value || ''}); } });
    setTimeout(() => { const t = m.querySelector(opt.sel ? '[data-cdas]' : '[data-cdan]'); if(t) t.focus(); }, 60); }); }
  const cdPatch = (r, patch, ev) => { const m = cdMeta(r); m.L = m.L.concat([Object.assign({by: activeUserName(), at: cdNow()}, ev)]); return tmPatch('docs', r, Object.assign({}, patch, {co_log: cdMetaStr(m)})); };
  /* ---- ارسال رسمی ----
     cdSend: مدارک همین پروژه در یک ترانسمیتال پیش‌پر. cdTo: هر مقصد؛ اگر سند مال آن پروژه نباشد رونوشتش ساخته می‌شود (یا رونوشت نفرستادهٔ قبلی)،
     و اگر پروژه باز نباشد به آن می‌رود و همان‌جا ادامه می‌دهد. */
  const cdNoFile = L => { const x = L.find(r => !r.link && !cdMeta(r).src); if(x) showDialog('warn', 'فایل ندارد', '«' + (x.title || '') + '» فایل پیوست ندارد؛ اول ویرایش و فایل را پیوست کنید.'); return !!x; };
  function cdSend(L){ L = L.filter(r => cdSt(r) === 'ok'); if(!L.length || cdNoFile(L)) return; const ds = Array.from(new Set(L.map(r => r.discipline).filter(Boolean)));
    ib.trPrefill = {cd: 1, ti: L.length === 1 ? (L[0].title || '') : 'ارسال ' + toFa(L.length) + ' مدرک' + (ds.length ? ' — ' + ds.join('، ') : ''),
      docs: L.map(r => ({ti: r.title || '', code: r.number || '', disc: r.discipline || '', dtype: r.doc_type || '', rev: String(r.revision || '0'), files: r.link || '', src: cdMeta(r).src || '', did: String(r.id)}))};
    const m = document.getElementById('orgM'); if(m) m.remove(); window.trOpenPage(); }
  async function cdTo(L, pid){ const o = cdCo(), me = activeUserName(), now = cdNow(), pn = tmPjName(pid); if(!L.length) return;
    if(!cdCanSend(L[0])) return showDialog('warn', 'ارسال به پروژه', 'ارسال رسمی به پروژه با سرپرست تیم است؛ از او بخواهید.'); if(cdNoFile(L)) return;
    try{ let co = pid === tmPj() ? extParty.get(orgMeK()) || '' : '';
      if(pid !== tmPj()){ const R = await supaFetchRaw('lists?select=value&kind=eq.' + encodeURIComponent(EXT_KIND) + '&value=like.' + encodeURIComponent(me + '¦*'), {headers: {'x-pm-project': pid}}); co = String(((R || []).find(x => nameKey(String(x.value).split('¦')[0]) === orgMeK()) || {}).value || '').split('¦')[1] || ''; }
      if(coNk(co) !== coNk(o)) return showDialog('warn', 'عضو این پروژه نیستید', 'در پروژهٔ «' + pn + '» با نام تیم «' + o + '» عضو نشده‌اید. از مدیر آن پروژه بخواهید شما را با همین نام تیم عضو کند، بعد دوباره بفرستید.');
      const at = r => r.project_id === pid && cdSt(r) === 'ok' ? r : TM.D.find(x => x.co_space === o && x.project_id === pid && cdSt(x) === 'ok' && cdMeta(x).from === String(r.id)), N = L.filter(r => !at(r)), G = L.map(at).filter(Boolean);
      if(N.length){ const C = await tmAdd('docs', N.map(r => { const c = {}; ['title', 'discipline', 'doc_type', 'revision', 'party', 'note', 'link'].forEach(k => { c[k] = r[k] == null ? null : r[k]; });
          return Object.assign(c, {number: null, status: CD_S.ok, date_fa: todayShamsi(), project: pn, engineer: me, co_space: o, project_id: pid, co_log: cdMetaStr({src: cdMeta(r).src, from: String(r.id), L: [{a: 'new', by: me, at: now, note: 'رونوشت از ' + tmPjName(r.project_id)}, {a: 'ok', by: me, at: now}]})}); }));
        G.push(...C); for(const r of N) await cdPatch(r, {}, {a: 'to', to: pn}); }
      CD.sel.clear(); if(pid === tmPj()) return cdSend(G);
      sessionStorage.setItem('siteLogM.tmSend', JSON.stringify({o, pj: pid, ids: G.map(r => String(r.id)), at: Date.now()})); window.pjSwitchTo(pid); }
    catch(er){ showDialog('err', 'فرستاده نشد', friendlyErr(er)); } }
  function cdPick(L){ const own = L.every(r => r.project_id === L[0].project_id) ? L[0].project_id : '', P = tmMyPjs().filter(p => L.length > 1 || p.id !== own); if(!P.length) return showDialog('warn', 'ارسال به پروژه', 'عضو پروژهٔ دیگری نیستید.');
    const m = fxModal('cdToM', 'ارسال به کدام پروژه؟', L.length === 1 ? esc(L[0].title || '') : toFa(L.length) + ' مدرک', '<div class="cd-to">' + P.map(p => '<button type="button" data-cdto="' + esc(p.id) + '"><b>' + esc(p.name || p.id) + '</b><small>' + (p.id === tmPj() ? 'پروژهٔ باز' : esc([p.status, p.city].filter(Boolean).join('، '))) + '</small></button>').join('') + '</div><p class="tm-nt">در پروژهٔ مقصد فرم ارسال با همین فایل‌ها باز می‌شود و تا دکمهٔ «ارسال ترانسمیتال» را نزنید چیزی فرستاده نمی‌شود. اصل مدرک در فضای تیم می‌ماند.</p>', false);
    m.addEventListener('click', e => { const b = e.target.closest('[data-cdto]'); if(!b) return; m.remove(); cdTo(L, b.dataset.cdto); }); }
  const cdGo = L => { const p = L.length ? L[0].project_id : ''; return p && p !== '*' && L.every(r => r.project_id === p) ? cdTo(L, p) : cdPick(L); };
  /* ادامهٔ ارسال پس از رفتن به پروژهٔ مقصد */
  setTimeout(function go(){ let v = null; try{ v = JSON.parse(sessionStorage.getItem('siteLogM.tmSend') || 'null'); }catch(e){} if(!v) return; if(Date.now() - v.at > 180000 || v.pj !== tmPj()) return sessionStorage.removeItem('siteLogM.tmSend');
    if(!window.__listsSrv || tmMine().indexOf(v.o) === -1) return setTimeout(go, 500);
    TM.o = v.o; tmLoad(true).then(() => { sessionStorage.removeItem('siteLogM.tmSend'); cdSend(TM.D.filter(r => v.ids.indexOf(String(r.id)) !== -1)); }); }, 1500);
  /* پس از ارسال ترانسمیتال: وضعیت مدارک «ارسال‌شده» می‌شود و فضای تیم دوباره باز می‌شود تا نتیجهٔ بررسی همان‌جا دیده شود */
  window.cdSent = async function(n){ await tmLoad(true); let o = '';
    for(const d of (n.docs || [])){ const r = d.did && TM.D.find(x => String(x.id) === String(d.did)); if(!r) continue; o = r.co_space;
      try{ await cdPatch(r, {status: CD_S.sent, number: d.code || r.number, revision: d.rev || r.revision}, {a: 'sent', tr: n.id, no: n.no || ''}); }catch(er){ console.error(er); } }
    CD.sel.clear(); CD.open = ''; CD.f = 'sent'; if(o) setTimeout(() => window.orgOpen(o, 'docs', TM.ok && tmOwn(o) ? tmPj() : ''), 350); };
  async function cdAct(a, r){ const co = r.co_space, me = activeUserName(), v = cdView(r), done = t => { shrToast(t); tmPaint(); }, ti = '«' + (r.title || '') + '»';
    try{
      if(a === 'edit') return cdCompose([{ti: r.title, code: r.number, disc: r.discipline, dtype: r.doc_type, rev: r.revision, files: r.link, src: cdMeta(r).src}], {id: String(r.id), pj: r.project_id, note: r.note || ''});
      if(a === 'send') return cdGo([r]); if(a === 'sendto') return cdPick([r]);
      if((a === 'review' || a === 'approve') && !r.link && !cdMeta(r).src) return showDialog('warn', 'فایل ندارد', 'اول فایل مدرک را پیوست کنید (ویرایش).');
      const RV = cdReviewers(co).all;
      if(a === 'review' && RV.length){ const x = await cdAsk('فرستادن برای بازبینی', ti + ' برای کدام بازبین فرستاده شود؟', {sel: RV, noteL: 'یادداشت برای بازبین', ok: 'فرستادن'}); if(!x) return;
        await cdPatch(r, {status: CD_S.rev, owner: x.sel}, {a: 'rev', to: x.sel, note: x.note}); tmNudge(x.sel, 'بازبینی مدرک تیم «' + co + '»', ti + ' از ' + me + ' منتظر بازبینی شماست.'); return done('برای بازبینی ' + x.sel + ' فرستاده شد'); }
      if(a === 'approve' || a === 'review'){ const x = await cdAsk('تأیید تیم', ti + ' تأیید شود؟ پس از تأیید، سرپرست تیم می‌تواند آن را برای پروژه بفرستد.', {ok: 'تأیید'}); if(!x) return;
        await cdPatch(r, {status: CD_S.ok}, {a: 'ok', note: x.note}); tmNudge(r.engineer, 'تأیید مدرک تیم «' + co + '»', ti + ' تأیید شد.'); return done('تأیید تیم ثبت شد'); }
      if(a === 'back'){ const x = await cdAsk('برگشت با نظر', ti + ' برای اصلاح به ' + (r.engineer || 'تهیه‌کننده') + ' برگردد.', {need: 1, noteL: 'چه چیزی اصلاح شود؟', ph: 'مثلاً ابعاد محور ۳ با پلان سازه هماهنگ نیست', ok: 'برگشت'}); if(!x) return;
        await cdPatch(r, {status: CD_S.back}, {a: 'back', note: x.note}); tmNudge(r.engineer, 'برگشت مدرک تیم «' + co + '»', ti + ' برای اصلاح برگشت خورد.'); return done('برگشت داده شد'); }
      if(a === 'pull'){ await cdPatch(r, {status: CD_S.draft, owner: null}, {a: 'edit', note: 'پس گرفته شد'}); return tmPaint(); }
      if(a === 'reopen'){ if(!(await askConfirm('باز کردن برای ویرایش', 'تأیید تیم برداشته می‌شود و مدرک دوباره پیش‌نویس می‌شود.', 'باز کن'))) return; await cdPatch(r, {status: CD_S.draft}, {a: 'edit', note: 'تأیید تیم برداشته شد'}); return tmPaint(); }
      if(a === 'redo'){ const rev = String((parseInt(toEn(String(r.revision || '0')), 10) || 0) + 1);
        return cdCompose([{ti: r.title, code: trNextCode(r.number || '', rev), disc: r.discipline, dtype: r.doc_type, rev}], {prev: String(r.id), pj: r.project_id, note: v.x && v.x.cm ? 'پاسخ به نظر پروژه: ' : ''}); }
      if(a === 'del'){ if(!(await askConfirm('حذف مدرک', ti + ' حذف شود؟ برنمی‌گردد.', 'حذف'))) return; await tmDel('docs', r); CD.open = ''; return done('حذف شد'); }
    }catch(er){ showDialog('err', 'انجام نشد', friendlyErr(er)); } }
  document.addEventListener('click', e => { const t = e.target; if(!t.closest) return;
    const sv = t.closest('[data-cdsave]'); if(sv){ if(!sv.disabled) cdSaveBox(sv.closest('.trx-int'), sv.dataset.cdsave, sv); return; }
    if(t.closest('[data-cdgo]')){ e.preventDefault(); window.orgOpen(coPartyMe(), 'docs'); return; }
    if(!t.closest('#orgM .cdz')) return; const by = id => cdRows().find(x => String(x.id) === id);
    if(t.closest('[data-cdnew]')) return cdCompose(null, {});
    const ck = t.closest('[data-cdck]'); if(ck){ e.preventDefault(); const id = ck.dataset.cdck; CD.sel.has(id) ? CD.sel.delete(id) : CD.sel.add(id); tmPaint(); return; }
    const f = t.closest('[data-cdf]'); if(f){ CD.f = f.dataset.cdf; CD.open = ''; tmPaint(); return; }
    if(t.closest('[data-cdclose]')){ CD.open = ''; tmPaint(); return; }
    if(t.closest('[data-cdclr]')){ CD.sel.clear(); tmPaint(); return; }
    if(t.closest('[data-cdsendsel]')) return cdGo(cdRows().filter(r => CD.sel.has(String(r.id)) && cdSt(r) === 'ok'));
    const ac = t.closest('[data-cdact]'); if(ac){ const r = by(ac.closest('[data-cdid]').dataset.cdid); if(r) cdAct(ac.dataset.cdact, r); return; }
    if(t.closest('a, .up-it, button, input')) return;
    const op = t.closest('[data-cdopen]'); if(op){ CD.open = CD.open === op.dataset.cdopen ? '' : op.dataset.cdopen; tmPaint(); const rd = CD.open && innerWidth <= 900 && document.querySelector('#orgM .cdz-rd'); if(rd) rd.scrollIntoView({block: 'start'}); } });
  document.addEventListener('keydown', e => { if(e.key !== 'Enter' && e.key !== ' ') return; const op = e.target.matches && e.target.matches('#orgM [data-cdopen]') ? e.target : null; if(!op) return; e.preventDefault(); CD.open = op.dataset.cdopen; tmPaint(); });
  document.addEventListener('input', e => { if(!(e.target && e.target.matches && e.target.matches('#orgM [data-cdq]'))) return; CD.q = e.target.value; clearTimeout(cdPageHtml.t); cdPageHtml.t = setTimeout(tmPaint, 160); });
