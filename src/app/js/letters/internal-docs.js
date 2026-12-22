  /* ====== اسناد داخلی تیم — «سازمان من» برای طراح و مشاور ======
     چرخه: پیش‌نویس ← بازبینی داخلی (سرپرست تیم) ← تأیید داخلی ← ارسال به پروژه (ترانسمیتال پیش‌پر) ← نتیجهٔ بررسی پروژه.
     ذخیره: همان جدول اسناد طراحی با co_space = نام تیم (co_docs.sql: روی سرور فقط اعضای همان تیم می‌بینند؛ در بستهٔ پروژه هیچ‌وقت نمی‌آید).
     co_log: {L: [رویدادها], src: فایل منبع}. نتیجهٔ پروژه از خود ترانسمیتال (مکاتبات) خوانده می‌شود، پس سند پروژه همان مسیر قبلی را دارد. */
  const CD_S = {draft: 'پیش‌نویس', rev: 'بازبینی داخلی', back: 'برگشت داخلی', ok: 'تأیید داخلی', sent: 'ارسال‌شده به پروژه'};
  const CD = {rows: [], col: null, ext: false, at: 0, busy: null, f: 'me', q: '', open: '', sel: new Set()};
  const cdCo = () => { try{ return window.coScopeMe ? window.coScopeMe() || '' : ''; }catch(e){ return ''; } };
  const cdNow = () => todayShamsi() + ' ' + new Date().toTimeString().slice(0, 5);
  const cdMe = () => { try{ return activeUserName() || ''; }catch(e){ return ''; } };
  const cdIsMe = n => !!n && nameKey(n) === nameKey(cdMe());
  async function cdProbe(){ if(CD.col !== null) return CD.col;
    CD.col = await colProbe('designs?select=co_space,co_log&limit=1', supaFetchRaw);
    if(CD.col) CD.ext = await colProbe('designs?select=doc_type,floor,zone&limit=1', supaFetchRaw);
    return CD.col; }
  async function cdLoad(force){ const co = cdCo(); if(!co) return []; if(!force && CD.at && Date.now() - CD.at < 45000) return CD.rows; if(CD.busy) return CD.busy;
    CD.busy = (async () => { try{ if(await cdProbe()){ const r = await supaFetchRaw('designs?select=*&co_space=eq.' + encodeURIComponent(co) + '&order=created_at.desc&limit=3000&_=' + Date.now());
          CD.rows = (Array.isArray(r) ? r : []).filter(x => x && x.co_space === co); CD.at = Date.now(); } else CD.rows = []; }catch(e){ console.error('cdLoad', e); } finally{ CD.busy = null; } return CD.rows; })();
    return CD.busy; }
  window.cdLoad = cdLoad;
  const cdMeta = r => { try{ const v = JSON.parse((r && r.co_log) || '{}'); if(Array.isArray(v)) return {L: v, src: ''}; return {L: Array.isArray(v && v.L) ? v.L : [], src: String((v && v.src) || '')}; }catch(e){ return {L: [], src: ''}; } };
  const cdMetaStr = m => JSON.stringify({L: (m.L || []).slice(-80), src: m.src || ''});
  const cdSt = r => { const s0 = String((r && r.status) || ''); return Object.keys(CD_S).find(k => CD_S[k] === s0) || 'draft'; };
  /* اعضا و سرپرستان تیم؛ تیمی که سرپرست تعیین‌شده ندارد: هر عضو بازبینی و ارسال می‌کند (کار گیر نکند) */
  const cdMembers = co => { const A = window.listNamesAll ? window.listNamesAll() : []; return A.filter(n => { try{ return nameKey(window.extPartyOf(n) || '') === nameKey(co); }catch(e){ return false; } }); };
  const cdMgrs = co => cdMembers(co).filter(n => { try{ return window.coIsMgr(n); }catch(e){ return false; } });
  const cdLead = () => { const M = cdMgrs(cdCo()); return !M.length || M.some(cdIsMe); };
  const cdCanSend = () => { if(cdLead()) return true; let v = ''; try{ v = window.pmRule ? String(window.pmRule('coSend.' + (window.coTypeOf ? window.coTypeOf(cdCo()) : 'cons'), '')) : ''; }catch(e){} return v === 'all'; };
  /* نتیجهٔ پروژه: آخرین ترانسمیتال (و اصلاحیه‌های بعدی‌اش) */
  function cdRes(r){ const L = cdMeta(r).L; let ev = null; for(let i = L.length - 1; i >= 0; i--){ if(L[i] && L[i].a === 'sent' && L[i].tr){ ev = L[i]; break; } } if(!ev) return null;
    let o = ib.list.find(x => x.id === ev.tr), g = 0; while(o && o.next && g++ < 20){ const nx = ib.list.find(x => x.id === o.next); if(!nx) break; o = nx; }
    if(!o) return {k: 'q', t: 'در بررسی پروژه', no: ev.no || ''};
    const d = (o.docs || []).find(x => String(x.did || '') === String(r.id)) || (o.docs || []).find(x => String(x.code || '') === String(r.number || ''));
    if(o.st === 'q') return {k: 'q', t: 'در بررسی پروژه', no: o.no || ev.no || '', o};
    if(o.st === 'no') return {k: 'D', t: 'رد شد', cm: (d && d.cm) || '', no: o.no || '', o};
    const R = d && d.rv ? trRvOf(d.rv) : null; return {k: (d && d.rv) || 'A', t: R ? R[1] : 'تأیید و ثبت شد', cm: (d && d.cm) || '', no: o.no || '', o}; }
  function cdView(r){ const s0 = cdSt(r);
    if(s0 === 'sent'){ const x = cdRes(r) || {k: 'q', t: 'در بررسی پروژه'}, bad = x.k === 'C' || x.k === 'D', nx = bad && cdNextOf(r);
      return {s: s0, k: x.k, x, t: x.k === 'q' ? 'در بررسی پروژه' : 'پروژه: ' + x.t + (nx ? ' · ویرایش بعدی در جریان' : ''), c: x.k === 'q' ? 'run' : (x.k === 'A' || x.k === 'B') ? 'ok' : nx ? 'mut' : 'bad'}; }
    const M = {draft: ['پیش‌نویس', 'mut'], rev: ['منتظر بازبینی' + (r.owner ? ' · ' + r.owner : ''), 'run'], back: ['برگشت داخلی · اصلاح شود', 'bad'], ok: ['تأیید داخلی · آمادهٔ ارسال', 'ok']};
    return {s: s0, t: M[s0][0], c: M[s0][1]}; }
  /* «منتظر من»: بازبینی‌هایی که به من سپرده شده، پیش‌نویس و برگشتی‌های خودم، آمادهٔ ارسال (برای سرپرست) و برگشتی‌های پروژه */
  function cdForMe(r){ const v = cdView(r), mine = cdIsMe(r.engineer);
    if(v.s === 'rev') return cdIsMe(r.owner) || (!r.owner && cdLead());
    if(v.s === 'draft' || v.s === 'back') return mine;
    if(v.s === 'ok') return cdCanSend();
    if(v.s === 'sent') return (v.k === 'C' || v.k === 'D') && (mine || cdLead()) && !cdNextOf(r);
    return false; }
  /* سندی که ویرایش بعدی‌اش (برای ارسال دوباره) ساخته شده */
  const cdNextOf = r => CD.rows.find(x => cdMeta(x).L.some(e => e && e.a === 'new' && String(e.prev || '') === String(r.id)));
  window.cdMineCount = () => { try{ return cdCo() ? CD.rows.filter(cdForMe).length : 0; }catch(e){ return 0; } };
  const CD_F = [['me', 'منتظر من'], ['run', 'در جریان'], ['ok', 'آمادهٔ ارسال'], ['sent', 'ارسال‌شده'], ['all', 'همه']];
  const cdFilt = (r, f) => { const v = cdView(r); return f === 'me' ? cdForMe(r) : f === 'run' ? (v.s === 'draft' || v.s === 'rev' || v.s === 'back') : f === 'ok' ? v.s === 'ok' : f === 'sent' ? v.s === 'sent' : true; };
  const CD_I = d => svgIc(d, '1.9');
  const CD_IC = {plus: CD_I('<path d="M12 5v14M5 12h14"/>'), send: CD_I('<path d="M21 3 10 14"/><path d="M21 3l-7 18-4-7-7-4z"/>'), back: CD_I('<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 010 10h-3"/>'), ok: CD_I('<path d="M20 6 9 17l-5-5"/>'),
    rev: CD_I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'), edit: CD_I('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/>'), del: CD_I('<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>'), redo: CD_I('<path d="M3 12a9 9 0 0115-6.7L21 8"/><path d="M21 3v5h-5"/>'), doc: CD_I('<path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z"/><path d="M14 3v6h6"/>')};
  function cdRowHtml(r){ const v = cdView(r), id = String(r.id), canS = v.s === 'ok' && cdCanSend();
    return '<div class="cdz-r' + (CD.open === id ? ' on' : '') + (cdForMe(r) ? ' me' : '') + '" data-cdopen="' + esc(id) + '" role="button" tabindex="0">'
      + (canS ? '<label class="cdz-ck" data-cdck="' + esc(id) + '" title="انتخاب برای ارسال"><input type="checkbox"' + (CD.sel.has(id) ? ' checked' : '') + ' tabindex="-1"><i></i></label>' : '<span class="cdz-ck0"></span>')
      + '<span class="cdz-code" dir="ltr">' + esc(r.number || '—') + '</span>'
      + '<span class="cdz-ti"><b>' + esc(r.title || 'بدون عنوان') + '</b><small>' + esc([r.discipline, r.doc_type, 'ویرایش ' + toFa(r.revision || '0')].filter(Boolean).join(' · ')) + '</small></span>'
      + '<span class="cdz-who">' + avatarHtml(r.engineer || '', 'xs', true) + '<small>' + esc(r.engineer || '') + '</small></span>'
      + '<span class="cdz-st ' + v.c + '">' + esc(v.t) + '</span></div>'; }
  const CD_EV = {new: 'ساخته شد', edit: 'ویرایش شد', rev: 'برای بازبینی فرستاده شد', back: 'برگشت داخلی', ok: 'تأیید داخلی', sent: 'به پروژه فرستاده شد'};
  function cdReadHtml(r){ const v = cdView(r), m = cdMeta(r), id = String(r.id), mine = cdIsMe(r.engineer), lead = cdLead();
    const fl = val => { let L = []; try{ L = attachList(val || ''); }catch(e){} return L.map(a => attachItemHtml(a, false)).join(''); };
    const A = [];
    if((v.s === 'draft' || v.s === 'back') && (mine || lead)){ A.push('<button type="button" class="cdz-a" data-cdact="edit">' + CD_IC.edit + 'ویرایش</button>'); A.push('<button type="button" class="cdz-a pri" data-cdact="review">' + CD_IC.rev + 'فرستادن برای بازبینی</button>'); }
    if(v.s === 'rev' && (cdIsMe(r.owner) || lead)){ A.push('<button type="button" class="cdz-a ok" data-cdact="approve">' + CD_IC.ok + 'تأیید داخلی</button>'); A.push('<button type="button" class="cdz-a bad" data-cdact="back">' + CD_IC.back + 'برگشت با نظر</button>'); }
    if(v.s === 'rev' && mine && !cdIsMe(r.owner)) A.push('<button type="button" class="cdz-a" data-cdact="pull">' + CD_IC.back + 'پس گرفتن برای ویرایش</button>');
    if(v.s === 'ok' && cdCanSend()) A.push('<button type="button" class="cdz-a pri" data-cdact="send">' + CD_IC.send + 'ارسال به پروژه</button>');
    if(v.s === 'ok' && (mine || lead)) A.push('<button type="button" class="cdz-a" data-cdact="reopen">' + CD_IC.edit + 'باز کردن برای ویرایش</button>');
    if(v.s === 'sent' && (v.k === 'C' || v.k === 'D') && (mine || lead) && !cdNextOf(r)) A.push('<button type="button" class="cdz-a pri" data-cdact="redo">' + CD_IC.redo + 'ویرایش تازه برای ارسال دوباره</button>');
    if((v.s === 'draft' || v.s === 'back') && (mine || lead)) A.push('<button type="button" class="cdz-a del" data-cdact="del">' + CD_IC.del + 'حذف</button>');
    const nx = v.s === 'sent' ? cdNextOf(r) : null;
    const res = v.s === 'sent' && v.x ? '<div class="cdz-res ' + v.c + '"><b>' + esc(v.x.k === 'q' ? 'در بررسی پروژه' : 'نتیجهٔ بررسی پروژه: ' + v.x.t) + (v.x.no ? ' <small dir="ltr">' + esc(v.x.no) + '</small>' : '') + '</b>'
      + (v.x.cm ? '<p>' + esc(v.x.cm) + '</p>' : '') + (nx ? '<small>ویرایش بعدی ساخته شده: ' + esc(nx.number || '') + ' — ' + esc(cdView(nx).t) + '</small>' : '') + '</div>' : '';
    const lastBack = m.L.slice().reverse().find(e => e && e.a === 'back');
    const backNote = v.s === 'back' && lastBack && lastBack.note ? '<div class="cdz-res bad"><b>نظر بازبین (' + esc(lastBack.by || '') + ')</b><p>' + esc(lastBack.note) + '</p></div>' : '';
    const KV = [['کد', '<span dir="ltr">' + esc(r.number || '—') + '</span>'], ['ویرایش', esc(toFa(r.revision || '0'))], ['رشته', esc(r.discipline || '—')], ['نوع', esc(r.doc_type || '—')], ['تهیه‌کننده', esc(r.engineer || '—')], ['بازبین', esc(r.owner || '—')]];
    return '<div class="cdz-rd"><div class="cdz-rh"><span class="cdz-st ' + v.c + '">' + esc(v.t) + '</span><h4>' + esc(r.title || 'بدون عنوان') + '</h4><button type="button" class="cdz-x" data-cdclose="1" aria-label="بستن">✕</button></div>'
      + res + backNote
      + '<dl class="cdz-kv">' + KV.map(([k, x]) => '<div><dt>' + k + '</dt><dd>' + x + '</dd></div>').join('') + '</dl>'
      + '<div class="cdz-fl"><h5>فایل اصلی</h5>' + (fl(r.link) || '<p class="cdz-e">هنوز فایلی پیوست نشده</p>') + (m.src ? '<h5>فایل منبع</h5>' + fl(m.src) : '') + '</div>'
      + (r.note ? '<div class="cdz-nt"><h5>یادداشت</h5><p>' + esc(r.note) + '</p></div>' : '')
      + (A.length ? '<div class="cdz-acts" data-cdid="' + esc(id) + '">' + A.join('') + '</div>' : '')
      + '<div class="cdz-tl"><h5>تاریخچه</h5>' + m.L.slice().reverse().map(e => '<div class="cdz-ev"><i class="' + esc(e.a || '') + '"></i><span><b>' + esc(CD_EV[e.a] || e.a || '') + (e.to ? ' ← ' + esc(e.to) : '') + (e.no ? ' · <span dir="ltr">' + esc(e.no) + '</span>' : '') + '</b><small>' + esc(e.by || '') + ' · ' + esc(toFa(e.at || '')) + '</small>' + (e.note ? '<em>' + esc(e.note) + '</em>' : '') + '</span></div>').join('') + '</div></div>'; }
  function cdPageHtml(){ const R = CD.rows, q = CD.q.trim();
    if(CD.col === false) return '<div class="cdz-off"><b>اسناد داخلی هنوز روی سرور فعال نشده</b><p>مدیر سامانه باید یک بار فایل <code dir="ltr">co_docs.sql</code> را در Supabase اجرا کند. تا آن موقع می‌توانید مستقیم از «ارسال نقشه» در فضای پروژه ترانسمیتال بفرستید.</p></div>';
    const n = k => R.filter(r => cdFilt(r, k)).length;
    const steps = [['run', 'پیش‌نویس و بازبینی', R.filter(r => ['draft', 'rev', 'back'].indexOf(cdSt(r)) !== -1).length], ['ok', 'تأیید داخلی', n('ok')], ['sent', 'در بررسی پروژه', R.filter(r => cdView(r).k === 'q' && cdSt(r) === 'sent').length], ['sent', 'نتیجه گرفته', R.filter(r => cdSt(r) === 'sent' && cdView(r).k !== 'q').length]];
    let L = R.filter(r => cdFilt(r, CD.f)); if(q){ const k = toEn(q).toLowerCase(); L = L.filter(r => toEn([r.title, r.number, r.discipline, r.engineer, r.doc_type].join(' ')).toLowerCase().indexOf(k) !== -1); }
    const cur = CD.open ? R.find(r => String(r.id) === CD.open) : null;
    const sel = Array.from(CD.sel).filter(id => R.some(r => String(r.id) === id && cdSt(r) === 'ok'));
    return '<div class="cdz' + (cur ? ' reading' : '') + '">'
      + '<div class="cdz-flow">' + steps.map(([f, t, c], i) => '<button type="button" data-cdf="' + f + '"><b>' + toFa(c) + '</b><span>' + t + '</span></button>' + (i < steps.length - 1 ? '<i>←</i>' : '')).join('') + '</div>'
      + '<div class="cdz-bar"><button type="button" class="cdz-new" data-cdnew="1">' + CD_IC.plus + 'سند داخلی تازه</button>'
      + '<div class="cdz-tabs">' + CD_F.map(([k, t]) => '<button type="button" class="' + (CD.f === k ? 'on' : '') + '" data-cdf="' + k + '">' + t + ' <u>' + toFa(n(k)) + '</u></button>').join('') + '</div>'
      + '<input type="search" class="cdz-q" data-cdq="1" value="' + esc(CD.q) + '" placeholder="جست‌وجوی عنوان، کد یا رشته" autocomplete="off"></div>'
      + '<div class="cdz-main"><div class="cdz-list">' + (L.length ? L.map(cdRowHtml).join('') : '<div class="cdz-empty">' + CD_IC.doc + '<b>' + (q ? 'موردی با این جست‌وجو نیست' : CD.f === 'me' ? 'کاری منتظر شما نیست' : 'سندی این‌جا نیست') + '</b><small>' + (R.length ? 'از زبانه‌های بالا بقیهٔ اسناد را ببینید.' : 'اولین سند داخلی تیم را با «سند داخلی تازه» ثبت کنید؛ پس از تأیید داخلی، با یک کلیک برای پروژه فرستاده می‌شود.') + '</small></div>') + '</div>'
      + (cur ? cdReadHtml(cur) : '') + '</div>'
      + (sel.length ? '<div class="cdz-sendbar"><b>' + toFa(sel.length) + ' سند تأییدشده انتخاب شد</b><button type="button" data-cdclr="1">لغو انتخاب</button><button type="button" class="pri" data-cdsendsel="1">' + CD_IC.send + 'ارسال به پروژه</button></div>' : '')
      + '</div>'; }
  function cdPaint(){ const b = document.querySelector('#cdM .cdz-host'); if(!b) return; const qf = document.activeElement && document.activeElement.matches && document.activeElement.matches('[data-cdq]');
    uiView(b, cdPageHtml()); if(qf){ const i = b.querySelector('[data-cdq]'); if(i){ i.focus(); try{ i.setSelectionRange(i.value.length, i.value.length); }catch(e){} } } }
  window.cdOpen = async function(f){ const co = cdCo(); if(!co) return; if(f) CD.f = f;
    const m = fxModal('cdM', 'اسناد داخلی «' + esc(co) + '»', 'فقط اعضای تیم شما این اسناد را می‌بینند؛ تیم پروژه و کارفرما نه. هر سند پس از تأیید داخلی، با «ارسال به پروژه» در قالب ترانسمیتال برای پروژه فرستاده می‌شود و نتیجهٔ بررسی همین‌جا برمی‌گردد.', '<div class="cdz-host"><div class="cdz-load">در حال خواندن اسناد داخلی…</div></div>', true);
    m.classList.add('cdz-page'); try{ window.ibFresh && window.ibFresh(); }catch(e){}
    await cdLoad(true); if(!CD.rows.some(r => cdFilt(r, CD.f)) && CD.f === 'me' && CD.rows.length) CD.f = 'all';
    if(CD.open && !CD.rows.some(r => String(r.id) === CD.open && cdFilt(r, CD.f))) CD.open = ''; cdPaint(); };
  async function cdRefresh(){ CD.at = 0; await cdLoad(true); cdPaint(); try{ cdHomeFill(true); }catch(e){} }
  /* فرم یک یا چند سند داخلی: همان ردیف‌های کددار ترانسمیتال (کدینگ مرکزی، فایل اصلی و منبع) */
  function cdCompose(docs, opt){ opt = opt || {}; const co = cdCo(), poi = IB_POI[0];
    const RV = cdMgrs(co).filter(n => !cdIsMe(n)), OT = cdMembers(co).filter(n => !cdIsMe(n) && !RV.some(x => nameKey(x) === nameKey(n)));
    const rvOpts = (RV.length ? '<optgroup label="سرپرست تیم">' + RV.map(n => '<option>' + esc(n) + '</option>').join('') + '</optgroup>' : '') + (OT.length ? '<optgroup label="اعضای تیم">' + OT.map(n => '<option>' + esc(n) + '</option>').join('') + '</optgroup>' : '');
    const D = docs && docs.length ? docs : [null];
    const html = '<div class="trx trx-int" data-cdbox="' + esc(opt.id || '') + '" data-cdprev="' + esc(opt.prev || '') + '"><input type="hidden" data-ibk="party" value="' + esc(co) + '"><input type="hidden" data-ibk="poi" value="' + esc(poi) + '">'
      + '<p>' + (opt.prev ? 'ویرایش تازهٔ سندی که پروژه برگردانده؛ فایل اصلاح‌شده را پیوست کنید. ' : '') + 'کد هر مدرک از کدینگ مرکزی پروژه ساخته می‌شود. این سند فقط در «سازمان من» دیده می‌شود تا وقتی که آن را برای پروژه بفرستید.</p>'
      + '<div class="trx-docs"><div class="trx-dh"><b>مدارک</b><small class="trx-cnt"></small>' + (opt.id || opt.prev ? '' : '<button type="button" class="ib-sv" data-tradd>+ مدرک دیگر</button>') + '</div>' + D.map((d, i) => trDocHtml(i, co, poi, d || {})).join('') + '</div>'
      + '<div class="ibx-card"><div class="ib-form"><label class="te-f"><u>بازبین داخلی</u><select data-cdrv>' + (rvOpts || '<option value="">(عضو دیگری در تیم نیست)</option>') + '</select></label>'
      + '<label class="te-f wide"><u>یادداشت (اختیاری)</u><textarea data-cdnote rows="2">' + esc(opt.note || '') + '</textarea></label></div></div>'
      + '<div class="trx-bar cdz-eb"><div class="trx-sum"><b class="trx-sn">۱ مدرک · ۰ فایل</b><small>' + (RV.length || OT.length ? 'پس از تأیید بازبین، سند «آمادهٔ ارسال» می‌شود' : 'تیم شما بازبین دیگری ندارد؛ می‌توانید مستقیم تأیید داخلی کنید') + '</small></div>'
      + '<button type="button" class="cdz-b2" data-cdsave="draft">ذخیرهٔ پیش‌نویس</button>'
      + (RV.length || OT.length ? '<button type="button" class="trx-go" data-cdsave="rev">' + CD_IC.rev + '<span>ذخیره و فرستادن برای بازبینی</span></button>' : '<button type="button" class="trx-go" data-cdsave="ok">' + CD_IC.ok + '<span>ذخیره و تأیید داخلی</span></button>') + '</div></div>';
    const m = fxModal('cdEd', opt.id ? 'ویرایش سند داخلی' : opt.prev ? 'ویرایش تازه برای ارسال دوباره' : 'سند داخلی تازه', 'فقط اعضای «' + esc(co) + '» این سند را می‌بینند تا وقتی که برای پروژه فرستاده شود.', html, true);
    m.classList.add('cdz-edm', 'tr-page'); setTimeout(() => { const b = m.querySelector('.trx'); if(b) trSeq(b); const t = m.querySelector('.a-dTitle'); if(t && !t.value) t.focus(); }, 220); }
  async function cdSaveBox(box, mode, btn){ const co = cdCo(), me = cdMe(); if(!co) return; trSeq(box);
    const o = trRead(box), F = box.querySelectorAll('form.trd'), id = box.dataset.cdbox || '', prev = box.dataset.cdprev || '';
    for(let i = 0; i < o.docs.length; i++){ const d = o.docs[i], f = F[i];
      if(!d.ti){ try{ needField(f.querySelector('.a-dTitle'), 'عنوان مدرک ' + toFa(i + 1) + ' را بنویسید'); }catch(er){} return; }
      if(!d.disc){ try{ needField(f.querySelector('select[data-dcp="DSC"]'), 'رشتهٔ مدرک ' + toFa(i + 1) + ' را انتخاب کنید'); }catch(er){} return; }
      if(!d.dtype){ try{ needField(f.querySelector('select[data-dcp="TYP"]'), 'نوع سند مدرک ' + toFa(i + 1) + ' را انتخاب کنید'); }catch(er){} return; }
      if(mode !== 'draft' && !d.files && !d.src){ showDialog('warn', 'فایل مدرک ' + toFa(i + 1), 'برای بازبینی، فایل اصلی (PDF) یا فایل منبع «' + d.ti + '» را پیوست کنید. بدون فایل فقط «ذخیرهٔ پیش‌نویس» ممکن است.'); return; } }
    if(box.querySelector('.up-it.busy')){ showDialog('warn', 'آپلود تمام نشده', 'تا پایان آپلود فایل‌ها صبر کنید.'); return; }
    const cs = o.docs.map(d => d.code).filter(Boolean), dup = cs.find((c, i) => cs.indexOf(c) !== i); if(dup){ showDialog('warn', 'کد تکراری', 'دو مدرک کد یکسان ' + dup + ' دارند؛ شمارهٔ یکی را عوض کنید.'); return; }
    const hit = o.docs.find(d => d.code && CD.rows.some(r => String(r.id) !== id && String(r.number || '') === d.code && cdSt(r) !== 'sent'));
    if(hit && !(await askConfirm('کد تکراری در اسناد داخلی', 'سند داخلی دیگری با کد ' + hit.code + ' هست. اگر نسخهٔ دیگری از همان مدرک است، شمارهٔ ویرایش را عوض کنید. با همین کد ذخیره شود؟', 'ذخیره شود'))) return;
    const rv = mode === 'rev' ? String((box.querySelector('[data-cdrv]') || {}).value || '').trim() : '', note = String((box.querySelector('[data-cdnote]') || {}).value || '').trim(), now = cdNow();
    if(mode === 'rev' && !rv){ showDialog('warn', 'بازبین', 'بازبین داخلی را انتخاب کنید.'); return; }
    const st = mode === 'rev' ? CD_S.rev : mode === 'ok' ? CD_S.ok : CD_S.draft;
    const ev = mode === 'rev' ? [{a: 'rev', by: me, at: now, to: rv, note}] : mode === 'ok' ? [{a: 'ok', by: me, at: now, note}] : [];
    const base = d => Object.assign({title: d.ti, number: d.code || null, discipline: d.disc, revision: d.rev || '0', party: co, link: d.files || '', status: st, owner: rv || null, note: note || null},
      CD.ext ? {doc_type: d.dtype || null, floor: d.floor || null, zone: d.zone || null} : {});
    btn.disabled = true; const t0 = btn.innerHTML; const sp = btn.querySelector('span'); if(sp) sp.textContent = 'در حال ذخیره…'; else btn.textContent = 'در حال ذخیره…';
    try{ if(id){ const r0 = CD.rows.find(x => String(x.id) === id) || {}, m0 = cdMeta(r0), d = o.docs[0]; m0.src = d.src || ''; m0.L = m0.L.concat([{a: 'edit', by: me, at: now}]).concat(ev);
        await supaFetchRaw('designs?id=eq.' + encodeURIComponent(id), {method: 'PATCH', body: Object.assign(base(d), {co_log: cdMetaStr(m0)})}); }
      else { const rows = o.docs.map(d => Object.assign(base(d), {date_fa: todayShamsi(), project: ((document.getElementById('projectName') || {}).value || '').trim(), engineer: me, co_space: co,
          co_log: cdMetaStr({src: d.src || '', L: [{a: 'new', by: me, at: now, prev: prev || undefined}].concat(ev)})}));
        await supaFetchRaw('designs', {method: 'POST', body: rows, prefer: 'return=representation'}); }
      if(rv && !cdIsMe(rv)){ try{ await nudgeTo(rv, 'پیام', 'بازبینی داخلی «' + co + '»', toFa(o.docs.length) + ' سند از ' + me + ' منتظر بازبینی شماست: ' + o.docs.map(d => d.ti).join('، ').slice(0, 140), '', {from: me}); }catch(er){} }
      const mm = box.closest('.modal-bg, .fx-bg'); if(mm) mm.remove(); CD.f = mode === 'ok' ? 'ok' : mode === 'rev' ? 'run' : 'run';
      shrToast(mode === 'rev' ? 'برای بازبینی ' + rv + ' فرستاده شد' : mode === 'ok' ? 'تأیید داخلی شد؛ آمادهٔ ارسال به پروژه' : 'پیش‌نویس ذخیره شد');
      if(document.getElementById('cdM')) await cdRefresh(); else window.cdOpen(CD.f); }
    catch(er){ btn.disabled = false; btn.innerHTML = t0; showDialog('err', 'ذخیره نشد', friendlyErr(er) + (/co_space|co_log|column/.test(String(er && er.message)) ? ' — مدیر سامانه باید co_docs.sql را اجرا کند.' : '')); } }
  /* پنجرهٔ کوچک نظر/بازبین */
  function cdAsk(title, sub, opt){ opt = opt || {}; return new Promise(res => { const m = fxModal('cdAskM', title, '', '<div class="cdz-ask"><p>' + esc(sub || '') + '</p>' + (opt.sel ? '<label><u>' + esc(opt.selL || 'بازبین') + '</u><select data-cdas>' + opt.sel.map(n => '<option>' + esc(n) + '</option>').join('') + '</select></label>' : '')
      + '<label><u>' + esc(opt.noteL || 'نظر') + (opt.need ? ' <i class="ib-req">*</i>' : ' (اختیاری)') + '</u><textarea data-cdan rows="4" placeholder="' + esc(opt.ph || '') + '"></textarea></label><div class="cdz-askb"><button type="button" data-cdano="1">انصراف</button><button type="button" class="pri" data-cdaok="1">' + esc(opt.ok || 'ثبت') + '</button></div></div>', false);
    m.classList.add('cdz-askm'); let done = false; const fin = v => { if(done) return; done = true; m.remove(); res(v); };
    m.addEventListener('click', e => { if(e.target === m || e.target.closest('[data-fxx]') || e.target.closest('[data-cdano]')) fin(null);
      if(e.target.closest('[data-cdaok]')){ const n = String(m.querySelector('[data-cdan]').value || '').trim(); if(opt.need && !n){ try{ needField(m.querySelector('[data-cdan]'), 'نظر را بنویسید تا تهیه‌کننده بداند چه چیزی اصلاح شود'); }catch(er){} return; } fin({note: n, sel: (m.querySelector('[data-cdas]') || {}).value || ''}); } });
    setTimeout(() => { const t = m.querySelector(opt.sel ? '[data-cdas]' : '[data-cdan]'); if(t) t.focus(); }, 60); }); }
  async function cdPatch(r, patch, ev){ const m = cdMeta(r); m.L = m.L.concat(ev ? [Object.assign({by: cdMe(), at: cdNow()}, ev)] : []);
    await supaFetchRaw('designs?id=eq.' + encodeURIComponent(r.id), {method: 'PATCH', body: Object.assign({}, patch, {co_log: cdMetaStr(m)})}); }
  const cdNudge = (to, title, msg) => { if(!to || cdIsMe(to)) return; try{ nudgeTo(to, 'پیام', title, msg, '', {from: cdMe()}); }catch(e){} };
  /* ارسال به پروژه: ترانسمیتال با مدارک، کدها و فایل‌های همین اسناد پیش‌پر می‌شود */
  function cdSend(rows){ if(!cdCanSend()){ showDialog('warn', 'ارسال به پروژه', 'ارسال رسمی به پروژه با سرپرست تیم است؛ از او بخواهید.'); return; }
    rows = rows.filter(r => cdSt(r) === 'ok'); if(!rows.length){ showDialog('warn', 'ارسال به پروژه', 'فقط اسنادی که «تأیید داخلی» شده‌اند فرستاده می‌شوند.'); return; }
    const noF = rows.find(r => !r.link && !cdMeta(r).src); if(noF){ showDialog('warn', 'فایل ندارد', '«' + (noF.title || '') + '» فایل پیوست ندارد؛ اول ویرایش و فایل را پیوست کنید.'); return; }
    const ds = Array.from(new Set(rows.map(r => r.discipline).filter(Boolean)));
    ib.trPrefill = {cd: 1, ti: rows.length === 1 ? (rows[0].title || '') : 'ارسال ' + toFa(rows.length) + ' مدرک' + (ds.length ? ' — ' + ds.join('، ') : ''),
      docs: rows.map(r => ({ti: r.title || '', code: r.number || '', rev: String(r.revision || '0'), files: r.link || '', src: cdMeta(r).src || '', did: String(r.id)}))};
    { const cm = document.getElementById('cdM'); if(cm) cm.remove(); }
    try{ window.trOpenPage(); }catch(er){ console.error(er); }
    setTimeout(() => { const ti = document.querySelector('#trM [data-ibk="ti"]'); if(ti && !ti.value) ti.value = ib.trPrefill ? ib.trPrefill.ti : ''; }, 300); }
  window.cdSent = async function(n){ const co = cdCo(); if(!co) return; await cdLoad(true); const me = cdMe(), now = cdNow();
    for(const d of (n.docs || [])){ if(!d.did) continue; const r = CD.rows.find(x => String(x.id) === String(d.did)); if(!r) continue;
      try{ await cdPatch(r, {status: CD_S.sent, number: d.code || r.number, revision: d.rev || r.revision}, {a: 'sent', tr: n.id, no: n.no || ''}); }catch(er){ console.error(er); } }
    CD.sel.clear(); CD.open = ''; CD.f = 'sent'; CD.at = 0; try{ cdHomeFill(true); }catch(e){} void me; void now;
    /* پس از ارسال، اسناد داخلی دوباره روی «ارسال‌شده» باز می‌شود تا وضعیت بررسی پروژه دیده شود */
    setTimeout(() => { try{ window.cdOpen('sent'); }catch(e){} }, 350); };
  async function cdAct(a, r){ const co = cdCo(), me = cdMe(), v = cdView(r);
    try{
      if(a === 'edit'){ const m = cdMeta(r); cdCompose([{ti: r.title, code: r.number, rev: r.revision, files: r.link, src: m.src}], {id: String(r.id), note: r.note || ''}); return; }
      if(a === 'review'){ const RV = cdMgrs(co).filter(n => !cdIsMe(n)).concat(cdMembers(co).filter(n => !cdIsMe(n) && !cdMgrs(co).some(x => nameKey(x) === nameKey(n))));
        if(!r.link && !cdMeta(r).src){ showDialog('warn', 'فایل ندارد', 'برای بازبینی اول فایل سند را پیوست کنید (ویرایش).'); return; }
        if(!RV.length){ if(!(await askConfirm('تأیید داخلی', 'تیم شما بازبین دیگری ندارد. همین حالا تأیید داخلی شود؟', 'تأیید داخلی'))) return; await cdPatch(r, {status: CD_S.ok, owner: null}, {a: 'ok'}); shrToast('تأیید داخلی شد'); return cdRefresh(); }
        const x = await cdAsk('فرستادن برای بازبینی', '«' + (r.title || '') + '» برای کدام بازبین فرستاده شود؟', {sel: RV, selL: 'بازبین داخلی', noteL: 'یادداشت برای بازبین', ok: 'فرستادن'}); if(!x) return;
        await cdPatch(r, {status: CD_S.rev, owner: x.sel}, {a: 'rev', to: x.sel, note: x.note}); cdNudge(x.sel, 'بازبینی داخلی «' + co + '»', '«' + (r.title || '') + '» از ' + me + ' منتظر بازبینی شماست.'); shrToast('برای بازبینی ' + x.sel + ' فرستاده شد'); return cdRefresh(); }
      if(a === 'approve'){ const x = await cdAsk('تأیید داخلی', '«' + (r.title || '') + '» تأیید شود؟ پس از تأیید، سرپرست تیم آن را برای پروژه می‌فرستد.', {noteL: 'نظر', ok: 'تأیید داخلی'}); if(!x) return;
        await cdPatch(r, {status: CD_S.ok}, {a: 'ok', note: x.note}); cdNudge(r.engineer, 'تأیید داخلی «' + co + '»', '«' + (r.title || '') + '» تأیید داخلی شد.'); shrToast('تأیید داخلی شد'); return cdRefresh(); }
      if(a === 'back'){ const x = await cdAsk('برگشت با نظر', '«' + (r.title || '') + '» برای اصلاح به ' + (r.engineer || 'تهیه‌کننده') + ' برگردد.', {need: 1, noteL: 'چه چیزی اصلاح شود؟', ph: 'مثلاً ابعاد محور ۳ با پلان سازه هماهنگ نیست', ok: 'برگشت'}); if(!x) return;
        await cdPatch(r, {status: CD_S.back}, {a: 'back', note: x.note}); cdNudge(r.engineer, 'برگشت داخلی «' + co + '»', '«' + (r.title || '') + '» برای اصلاح برگشت خورد.'); shrToast('برگشت داده شد'); return cdRefresh(); }
      if(a === 'pull'){ await cdPatch(r, {status: CD_S.draft, owner: null}, {a: 'edit', note: 'پس گرفته شد'}); return cdRefresh(); }
      if(a === 'reopen'){ if(!(await askConfirm('باز کردن برای ویرایش', 'تأیید داخلی برداشته می‌شود و سند دوباره پیش‌نویس می‌شود.', 'باز کن'))) return; await cdPatch(r, {status: CD_S.draft}, {a: 'edit', note: 'تأیید داخلی برداشته شد'}); return cdRefresh(); }
      if(a === 'send') return cdSend([r]);
      if(a === 'redo'){ const rev = String((parseInt(toEn(String(r.revision || '0')), 10) || 0) + 1); let code = r.number || ''; try{ const P = window.dcParseCode(code); if(P) code = window.dcBuild('design', Object.assign({}, P, {REV: rev})); }catch(e){}
        cdCompose([{ti: r.title, code, rev}], {prev: String(r.id), note: v.x && v.x.cm ? 'پاسخ به نظر پروژه: ' : ''}); return; }
      if(a === 'del'){ if(!(await askConfirm('حذف سند داخلی', '«' + (r.title || '') + '» حذف شود؟ برنمی‌گردد.', 'حذف'))) return; await supaFetchRaw('designs?id=eq.' + encodeURIComponent(r.id), {method: 'DELETE'}); CD.open = ''; shrToast('حذف شد'); return cdRefresh(); }
    }catch(er){ showDialog('err', 'انجام نشد', friendlyErr(er)); } }
  document.addEventListener('click', e => { const t = e.target; if(!t.closest) return;
    const sv = t.closest('[data-cdsave]'); if(sv){ const box = sv.closest('.trx-int'); if(box && !sv.disabled) cdSaveBox(box, sv.dataset.cdsave, sv); return; }
    if(t.closest('[data-cdnew]')){ e.preventDefault(); cdCompose(null, {}); return; }
    if(t.closest('[data-cdopenpg]')){ e.preventDefault(); window.cdOpen(t.closest('[data-cdopenpg]').dataset.cdopenpg || ''); return; }
    const host = t.closest('#cdM'); if(!host) return;
    const ck = t.closest('[data-cdck]'); if(ck){ e.preventDefault(); e.stopPropagation(); const id = ck.dataset.cdck; CD.sel.has(id) ? CD.sel.delete(id) : CD.sel.add(id); cdPaint(); return; }
    const f = t.closest('[data-cdf]'); if(f){ CD.f = f.dataset.cdf; CD.open = ''; cdPaint(); return; }
    if(t.closest('[data-cdclose]')){ CD.open = ''; cdPaint(); return; }
    if(t.closest('[data-cdclr]')){ CD.sel.clear(); cdPaint(); return; }
    if(t.closest('[data-cdsendsel]')){ cdSend(CD.rows.filter(r => CD.sel.has(String(r.id)))); return; }
    const ac = t.closest('[data-cdact]'); if(ac){ const r = CD.rows.find(x => String(x.id) === ac.closest('[data-cdid]').dataset.cdid); if(r) cdAct(ac.dataset.cdact, r); return; }
    if(t.closest('a, .up-it, button')) return;
    const op = t.closest('[data-cdopen]'); if(op){ CD.open = CD.open === op.dataset.cdopen ? '' : op.dataset.cdopen; cdPaint(); } });
  document.addEventListener('keydown', e => { if(e.key !== 'Enter' && e.key !== ' ') return; const op = e.target.closest && e.target.closest('#cdM [data-cdopen]'); if(!op || e.target !== op) return; e.preventDefault(); CD.open = op.dataset.cdopen; cdPaint(); });
  document.addEventListener('input', e => { if(!(e.target && e.target.matches && e.target.matches('#cdM [data-cdq]'))) return; CD.q = e.target.value; clearTimeout(cdPaint.__t); cdPaint.__t = setTimeout(cdPaint, 160); });
  /* کارت «اسناد داخلی» روی خانهٔ «سازمان من» */
  window.cdHomeHtml = co => co ? '<section class="h3-sec cdz-hm h3-a" style="--i:3" data-cdhome="1"><div class="cdz-hh"><span class="cdz-hi">' + CD_IC.doc + '</span><span><b>اسناد داخلی تیم</b><small>پیش‌نویس ← بازبینی داخلی ← ارسال به پروژه</small></span>'
    + '<button type="button" class="cdz-new sm" data-cdnew="1">' + CD_IC.plus + 'سند داخلی تازه</button></div><div class="cdz-hk"><span class="cdz-load">…</span></div></section>' : '';
  function cdHomeFill(force){ const B = document.querySelectorAll('[data-cdhome]'); if(!B.length) return; const go = () => { B.forEach(b => { const k = b.querySelector('.cdz-hk'); if(!k) return;
      if(CD.col === false){ k.innerHTML = '<p class="cdz-off sm">برای فعال شدن، مدیر سامانه باید <code dir="ltr">co_docs.sql</code> را اجرا کند.</p>'; return; }
      const R = CD.rows, c = f => R.filter(r => cdFilt(r, f)).length, q = R.filter(r => cdSt(r) === 'sent' && cdView(r).k === 'q').length, bk = R.filter(r => cdSt(r) === 'sent' && (cdView(r).k === 'C' || cdView(r).k === 'D') && !cdNextOf(r)).length;
      const h = [['me', 'منتظر من', c('me'), 'hot'], ['run', 'در جریان', c('run'), ''], ['ok', 'آمادهٔ ارسال', c('ok'), 'ok'], ['sent', 'در بررسی پروژه', q, ''], ['sent', 'برگشتی پروژه', bk, bk ? 'bad' : '']]
        .map(([f, t, n, cl]) => '<button type="button" class="' + cl + '" data-cdopenpg="' + f + '"><b>' + toFa(n) + '</b><u>' + t + '</u></button>').join('');
      if(k.__h !== h){ k.innerHTML = h; k.__h = h; } b.dataset.cdok = '1'; }); };
    if(force || !CD.at) cdLoad(!!force).then(go); else go(); }
  uiSync(() => { try{ if([...document.getElementsByClassName('cdz-hm')].some(b => b.hasAttribute('data-cdhome') && !b.hasAttribute('data-cdok'))) cdHomeFill(); }catch(e){} }, 2000);
  /* از فضای پروژه: «اسناد داخلی» به «سازمان من» می‌برد و همان‌جا باز می‌شود */
  setTimeout(() => { try{ if(sessionStorage.getItem('siteLogM.cdOpen') === '1' && window.coSpaceCur && window.coSpaceCur()){ sessionStorage.removeItem('siteLogM.cdOpen'); window.cdOpen('me'); } }catch(e){} }, 2600);
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-cdgo]'); if(!b) return; e.preventDefault(); if(window.coSpaceCur && window.coSpaceCur()) return window.cdOpen('me');
    try{ sessionStorage.setItem('siteLogM.cdOpen', '1'); }catch(er){} window.coSpaceSet(true); });
  setTimeout(() => { if(cdCo()) cdLoad(); }, 5000); setInterval(() => { if(cdCo() && !document.hidden) cdLoad(true).then(() => { try{ cdHomeFill(); }catch(e){} }); }, 180000);
  /* اصلاحیه در جا: فایل‌های اصلاحی همان‌جا بارگذاری و با ویرایش بعدی برای بررسی دوباره فرستاده می‌شوند؛ چرخه تا تأیید ادامه دارد */
  const trNextCode = (code, rev) => { try{ const P = window.dcParseCode(code); return P ? window.dcBuild('design', Object.assign({}, P, {REV: rev})) : code; }catch(e){ return code; } };
  document.addEventListener('click', async e => { const b = e.target.closest && e.target.closest('[data-trfix]'); if(!b) return; const o = ib.list.find(x => x.id === b.dataset.trfix); if(!o) return;
    const box = b.closest('[data-ibbox]') || document; if(box.querySelector('.up-it.busy')){ showDialog('warn', 'آپلود تمام نشده', 'تا پایان آپلود فایل‌ها صبر کنید.'); return; }
    const L = []; o.docs.forEach((d, i) => { const w = box.querySelector('.trr-fix[data-trfi="' + i + '"] .a-link'), f = w ? String(w.value || '').trim() : ''; if(!f) return;
      const rev = String((parseInt(toEn(String(d.rev || '0')), 10) || 0) + 1), code = trNextCode(d.code, rev); L.push(Object.assign({}, d, {rev, code, full: code, files: f, src: '', rv: '', cm: ''})); });
    if(!L.length){ showDialog('warn', 'فایل اصلاحی', 'برای دست‌کم یک مدرک' + (o.st === 'no' ? '' : ' «نیاز به اصلاح» یا «رد»') + ' فایل اصلاحی بارگذاری کنید.'); return; }
    const me = activeUserName(), now = todayShamsi() + ' ' + new Date().toTimeString().slice(0, 5), no = trNo();
    const n = {id: 'ib' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), t: 'design', st: 'q', by: me, at: now, ti: 'اصلاحیهٔ ' + (o.no || '') + (o.ti ? ' — ' + o.ti : ''), party: o.party, poi: o.poi, d: todayShamsi(), due: o.due || '', no, prev: o.id, docs: L,
      files: L.map(d => d.files).join('\n'), log: [{by: me, at: now, note: 'ترانسمیتال ' + no + ' ارسال شد — اصلاحیهٔ ' + (o.no || '')}]}; if(o.to) n.to = o.to; else if(o.rv) n.to = o.rv;
    b.disabled = true; const t0 = b.textContent; b.textContent = 'در حال ارسال…';
    try{ await ibSave(n); await ibSave(Object.assign({}, o, {next: n.id, log: (o.log || []).concat([{by: me, at: now, note: 'اصلاحیه ارسال شد: ' + no}]).slice(-80)}));
      if(n.to && nameKey(n.to) !== nameKey(me)) ibNotify(n.to, 'اصلاحیهٔ ' + (o.no || ''), toFa(L.length) + ' مدرک اصلاح‌شده برای بررسی دوباره رسید.', n.id); else ibReviewers().forEach(r => ibNotify(r, 'اصلاحیهٔ ' + (o.no || ''), toFa(L.length) + ' مدرک اصلاح‌شده برای بررسی دوباره رسید.')); ntCc('notif.tr', 'رونوشت اصلاحیهٔ ' + (o.no || ''), toFa(L.length) + ' مدرک اصلاح‌شده از ' + (o.party || '') + ' ارسال شد.', n.to ? [n.to] : ibReviewers());
      ib.tab = 'mine'; ib.open = n.id; ibRender(); try{ shrToast('اصلاحیه برای بررسی دوباره فرستاده شد'); }catch(er){} }
    catch(err){ showDialog('err', 'ارسال نشد', friendlyErr(err)); b.disabled = false; b.textContent = t0; } });
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-trresub]'); if(!b) return; const o = ib.list.find(x => x.id === b.dataset.trresub); if(!o) return;
    const L = (o.st === 'no' ? o.docs : o.docs.filter(d => d.rv === 'C' || d.rv === 'D')).map(d => Object.assign({}, d, {rev: String((parseInt(toEn(String(d.rev || '0')), 10) || 0) + 1), files: '', src: '', rv: '', cm: ''}));
    ib.trPrefill = {prev: o.id, prevNo: o.no || '', ti: 'اصلاحیهٔ ' + (o.no || '') + (o.ti ? ' — ' + o.ti : ''), docs: L}; ib.kind = 'design'; ib.tab = 'new'; ib.open = ''; ibRender(); });
  document.addEventListener('input', e => { const t = e.target; if(!t.closest) return; const box = t.closest('.trx'); if(!box) return; if(e.isTrusted && t.matches('[data-dcp="SH"], [data-dcp="L"]')) delete t.dataset.auto;
    if(t.matches('[data-ibk="party"]')) box.querySelectorAll('form.trd .a-dParty').forEach(h => { h.value = t.value; h.dispatchEvent(new Event('input', {bubbles: true})); });
    trSeqLater(box); });
  document.addEventListener('change', e => { const t = e.target; if(t.closest && t.closest('.trx')) trSeqLater(t.closest('.trx')); });
  document.addEventListener('click', e => { const t = e.target; if(!t.closest) return; const box = t.closest('.trx'); if(!box) return;
    const pb = t.closest('[data-trpoi]'); if(pb){ const v = pb.dataset.trpoi; box.querySelectorAll('[data-trpoi]').forEach(b => { const on = b === pb; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); box.querySelector('[data-ibk="poi"]').value = v;
      box.querySelectorAll('form.trd .a-dStatus').forEach(h => { h.value = TR_POI[v] || ''; h.dispatchEvent(new Event('input', {bubbles: true})); }); const hs = box.querySelector('.trx-st'); if(hs) hs.textContent = TR_POI[v] || ''; trSeqLater(box); return; }
    if(t.closest('[data-tradd]')){ const F = box.querySelectorAll('form.trd'), last = F[F.length - 1], wrap = box.querySelector('.trx-docs');
      wrap.insertAdjacentHTML('beforeend', trDocHtml(F.length, (box.querySelector('[data-ibk="party"]') || {}).value || '', (box.querySelector('[data-ibk="poi"]') || {}).value || ''));
      const nw = wrap.lastElementChild; if(last){ last.querySelectorAll('.dc-f select[data-dcman="1"], .dc-f select[data-dcp="SH"]').forEach(s0 => { const s1 = nw.querySelector('select[data-dcp="' + s0.dataset.dcp + '"]'); if(s1 && s0.value){ if(!Array.from(s1.options).some(o => o.value === s0.value)) s1.insertAdjacentHTML('beforeend', '<option value="' + esc(s0.value) + '">' + esc(s0.value) + '</option>'); s1.value = s0.value; s1.dataset.cur = s0.value; s1.dataset.dcman = '1'; } }); const r0 = last.querySelector('.a-dRev'), r1 = nw.querySelector('.a-dRev'); if(r0 && r1) r1.value = r0.value; }
      setTimeout(() => { trSeq(box); const i = nw.querySelector('.a-dTitle'); if(i) i.focus(); }, 120); return; }
    const x = t.closest('[data-trdx]'); if(x){ const F = box.querySelectorAll('form.trd'); if(F.length < 2){ showDialog('warn', 'دست‌کم یک مدرک', 'ترانسمیتال بدون مدرک فرستاده نمی‌شود.'); return; }
      x.closest('form.trd').remove(); box.querySelectorAll('form.trd').forEach((f, i) => { f.dataset.trd = i; f.querySelector('.trd-n').textContent = toFa(i + 1); }); trSeqLater(box); } });
