  /* ====== لاگ کاربران (طرح تازه) ======
     همهٔ ثبت‌ها از جدول‌های اصلی، با بازهٔ زمانی، جست‌وجو، فیلتر نوع و
     شخص، نمودار روزانه، جزئیات هر ردیف و خروجی اکسل. */
  const ULX_SRC = [
    {t:'activities', who:['engineer'], what:'گزارش روزانه', c:'rep', txt:['contractor','activity'], ic:'rep'},
    {t:'issues', who:['engineer'], what:'مانع', c:'iss', txt:['text']},
    {t:'machines', who:['engineer'], what:'ماشین‌آلات', c:'rep', txt:['name']},
    {t:'tasks', who:['created_by'], what:'ابلاغ فعالیت', c:'task', txt:['title','owner1']},
    {t:'statements', who:['engineer'], what:'صورت وضعیت', c:'adm', txt:['party','contract_name','number']},
    {t:'contracts', who:['engineer'], what:'قرارداد', c:'adm', txt:['title','party']},
    {t:'minutes', who:['engineer'], what:'صورتجلسه', c:'adm', txt:['subject','text']},
    {t:'letters', who:['engineer'], what:'نامه', c:'adm', txt:['subject','party']},
    {t:'designs', who:['engineer','created_by'], what:'سند طراحی', c:'adm', txt:['title','party']},
    {t:'worker_daily', who:['engineer'], what:'حضور کارگر', c:'wrk', txt:['worker_name','activity']},
    {t:'worker_ot', who:['engineer'], what:'اضافه‌کاری', c:'wrk', txt:['worker_name']},
    {t:'worker_changes', who:['requested_by'], what:'تغییر کارگر', c:'wrk', txt:['worker_name','kind','new_role']},
    {t:'nudges', who:['from_name'], what:'پیام و تلنگر', c:'msg', txt:['message','to_name']}
  ];
  const ULX_CAT = {rep:'گزارش', iss:'موانع', task:'فعالیت‌ها', adm:'دفتر فنی', wrk:'کارگری', up:'آپلودها', msg:'پیام‌ها'};
  const ULX_HIDE = /^(id|created_at|updated_at|.*_id|edit_log|stage_log|send_history|periods|payload)$/;
  const ULX_LABEL = {date_fa:'تاریخ', project:'پروژه', engineer:'ثبت‌کننده', contractor:'پیمانکار', skill:'تخصص', ostad:'استادکار', shagerd:'شاگرد',
    zone:'محل', subzone:'محل جزء', activity:'فعالیت', text:'شرح', title:'عنوان', owner1:'مسئول', owner2:'مسئول دوم', party:'طرف قرارداد',
    subject:'موضوع', number:'شماره', amount:'مبلغ', paid:'پرداختی', review:'رسیدگی', notify:'ابلاغ', due_date:'موعد', from_name:'از', to_name:'به',
    message:'پیام', kind:'نوع', worker_name:'کارگر', state:'وضعیت', t_in:'ورود', t_out:'خروج', t_start:'شروع', t_end:'پایان', requested_by:'درخواست‌کننده',
    new_role:'سمت تازه', old_role:'سمت قبلی', name:'نام', count:'تعداد', created_by:'ابلاغ‌کننده', start_date:'تاریخ ابلاغ', contract_name:'نام قرارداد', side:'طرف'};
  /* ۸۵۰: لاگ کاربران نسخهٔ ۲ — منبع اصلی «ثبت سرور» (audit_log): هر افزودن/ویرایش/حذف با نام کاربرِ نشستِ سرور،
     زمان سرور، IP و دستگاه، و قبل/بعد هر فیلد؛ قابل استناد چون از سایت ویرایش یا حذف نمی‌شود.
     اگر ثبت سرور در دسترس نباشد، همان روش قدیمی (از روی ردیف‌های ثبت‌شده) با هشدار. آپلودها و پیام‌ها از nudges. */
  const ulx = {range:'7', who:'', cat:'', op:'', q:'', rows:null, busy:false, show:60, open:'', src:'', err:'', view:'ev', ses:null, sesOff:false, sopen:'', win:null};
  const ULX_CAT2 = Object.assign({}, ULX_CAT, {usr:'کاربران و دسترسی', auth:'ورود و خروج', oth:'سایر'});
  const ULX_T2C = {activities:'rep', issues:'iss', machines:'rep', material_move:'rep', tasks:'task', statements:'adm', contracts:'adm', minutes:'adm', letters:'adm', designs:'adm',
    workers:'wrk', worker_daily:'wrk', worker_ot:'wrk', worker_changes:'wrk', people:'usr', auth:'auth'};
  const ULX_TLB = {activities:'گزارش روزانه', issues:'مانع', machines:'ماشین‌آلات', material_move:'جابه‌جایی مصالح', tasks:'فعالیت', statements:'صورت وضعیت', contracts:'قرارداد',
    minutes:'صورتجلسه', letters:'نامه', designs:'سند طراحی', workers:'پروندهٔ کارگر', worker_daily:'حضور کارگر', worker_ot:'اضافه‌کاری', worker_changes:'تغییر کارگر', people:'کاربر', lists:'فهرست'};
  const ULX_VERB = {INSERT:['ثبت کرد','ثبت','ok'], UPDATE:['ویرایش کرد','ویرایش','sky'], DELETE:['حذف کرد','حذف','bad'],
    LOGIN:['وارد سایت شد','ورود','ok'], LOGOUT:['از سایت خارج شد','خروج',''], LOGIN_FAIL:['رمز اشتباه وارد کرد','رمز اشتباه','bad'], LOCKED:['حسابش قفل شد','قفل','bad'],
    PASS_CHANGE:['رمزش را عوض کرد','تغییر رمز','sky'], PASS_RESET:['رمزش بازنشانی شد','بازنشانی رمز','sky'], UPLOAD:['فایل آپلود کرد','آپلود','sky'], MSG:['پیام فرستاد','پیام','']};
  const ULX_OPS = [['', 'همه'], ['INSERT', 'ثبت'], ['UPDATE', 'ویرایش'], ['DELETE', 'حذف'], ['auth', 'ورود و خروج']];
  const ulxV = x => Array.isArray(x) ? x[1] : x;
  function ulxLabels(tbl){ const L = {}; try{ Object.entries(SUPA_MAP[tbl] || {}).forEach(([fa, col]) => { if(!L[col]) L[col] = fa; }); }catch(e){} return Object.assign({}, ULX_LABEL, L); }
  function ulxTitle(r){
    const d = r.data || {}, v = k => { const x = ulxV(d[k]); return x == null ? '' : String(x).trim(); };
    if(r.tbl === 'auth') return '';
    if(r.tbl === 'lists'){ try{ return audTitle(r); }catch(e){ return ''; } }
    if(r.tbl === 'activities') return [v('contractor'), v('activity')].filter(Boolean).join(' — ');
    if(/^worker_/.test(r.tbl) || r.tbl === 'workers') return [v('worker_name') || v('name'), v('date_fa') ? toFa(v('date_fa')) : ''].filter(Boolean).join(' · ');
    if(r.tbl === 'statements') return [v('number') ? 'شمارهٔ ' + toFa(v('number')) : '', v('party') || v('contract_name')].filter(Boolean).join(' — ');
    if(r.tbl === 'issues') return [v('text'), v('zone')].filter(Boolean).join(' · ');
    let t = ''; try{ t = audTitle(r); }catch(e){ t = v('title') || v('subject') || v('name') || ''; }
    /* ویرایش فقط فیلدهای عوض‌شده را دارد؛ عنوان از خود سند */
    if((!t || t === String(r.row_id || '')) && r.row_id){ const id = String(r.row_id), kd = DH_KIND_OF[r.tbl];
      try{ if(kd && kd !== 'task'){ const a0 = (adminAll || []).find(a => a.kind === kd && String(pick(a.row, AD.id)) === id); if(a0){ const rw = a0.row; t = String((kd === 'design' ? dsTitle(rw) : kd === 'minute' ? (window.mnTitleOf ? mnTitleOf(rw, 70) : pick(rw,AD.mSubject)) : kd === 'letter' ? pick(rw,AD.lSubject) : kd === 'contract' ? pick(rw,AD.cTitle) || pick(rw,AD.cSubject) : pick(rw,AD.sName)) || '') || t; } } }catch(e){}
      try{ if(r.tbl === 'tasks'){ const t0 = (tasksAll || []).find(x => String(pick(x, T.id) || '') === id); if(t0) t = String(pick(t0, T.title) || '') || t; } }catch(e){} }
    return t === String(r.row_id || '') ? '' : t;
  }
  function ulxVal(v){
    if(v == null || v === '') return 'خالی';
    if(typeof v === 'boolean') return v ? 'بله' : 'خیر';
    if(typeof v === 'object') return '(ساختار داده)';
    let t = String(v); if(/^\s*[\[{]/.test(t)) return '(ساختار داده)';
    if(/^(https?:|s3b?:)/.test(t)) return toFa(t.split(/\n/).length) + ' پیوست';
    if(/^\d{4}-\d\d-\d\dT/.test(t)){ try{ return stampFa(t) + ' ' + clockOf(t); }catch(e){} }
    return toFa(t.length > 160 ? t.slice(0, 160) + '…' : t);
  }
  const ULX_NOISE = /^(id|created_at|updated_at|project_id|stage_log|rvStageLog|revs|edit_log|send_history|seen|payload|periods)$/;
  function ulxClock(t, sec){ try{ return toFa(new Date(t).toLocaleTimeString('fa-IR', sec ? {hour:'2-digit', minute:'2-digit', second:'2-digit', hour12:false} : {hour:'2-digit', minute:'2-digit', hour12:false})); }catch(e){ return clockOf(t); } }
  /* ردیف audit → رویداد خوانا */
  function ulxFromAudit(r){
    const d = r.data || {}, isAuth = r.tbl === 'auth';
    const c = isAuth ? 'auth' : (ULX_T2C[r.tbl] || 'oth');
    const ch = r.op === 'UPDATE' ? Object.keys(d).filter(k => !ULX_NOISE.test(k)) : [];
    if(r.op === 'UPDATE' && !ch.length) return null;
    const kindLb = r.tbl === 'lists' ? (String(ulxV(d.kind) || '').replace(/^دسترسی: /, 'دسترسی · ') || 'فهرست') : (ULX_TLB[r.tbl] || r.tbl);
    const LB = ulxLabels(r.tbl);
    let verb = (ULX_VERB[r.op] || [r.op])[0];
    if(r.op === 'UPDATE' && ch.length === 1 && /^(review|stage|state|status)$/.test(ch[0]) && Array.isArray(d[ch[0]])) verb = 'را از «' + ulxVal(d[ch[0]][0]) + '» به «' + ulxVal(d[ch[0]][1]) + '» برد';
    const ua = r.ua || (isAuth ? d.ua : '') || '', ip = r.ip || (isAuth ? d.ip : '') || '';
    return {id: 'a' + r.id, at: r.at, who: String(r.who || '').trim() || (isAuth ? '—' : 'سامانه'), op: r.op, c, t: r.tbl, kind: kindLb, title: ulxTitle(r), verb,
      ch: ch.map(k => ({k, l: LB[k] || k, a: Array.isArray(d[k]) ? d[k][0] : null, b: Array.isArray(d[k]) ? d[k][1] : d[k]})),
      raw: d, rid: r.row_id || '', ip, dev: audDevice(ua), ua, src: 'srv', by: isAuth ? d.by || '' : '', n: isAuth ? d.n : null};
  }
  async function ulxAudit(since){
    const out = [];
    for(let off = 0; off < 6000; off += 1000){
      const part = await supaFetch('audit_log?select=*&at=gte.' + encodeURIComponent(since) + '&order=at.desc&limit=1000&offset=' + off, {prefer:'return=representation'}) || [];
      out.push.apply(out, part); if(part.length < 1000) break;
    }
    return out;
  }
  async function ulxLegacy(since, days, only){
    const jobs = ULX_SRC.filter(s => !only || only.indexOf(s.t) !== -1).map(async src => {
      try{
        const rows = await supaFetch(src.t + '?select=*&created_at=gte.' + encodeURIComponent(since) + '&order=created_at.desc&limit=' + (days > 30 ? 600 : 300), {prefer:'return=representation'});
        return (rows || []).map(x => {
          const who = String(src.who.map(k => x[k]).find(v => v && String(v).trim()) || '—').trim();
          const txt = src.txt.map(k => x[k]).filter(v => v != null && String(v).trim()).map(String).join(' · ');
          if(src.t === 'nudges'){
            /* یادآوری‌ها و پیام‌های خودکار سامانه کارِ کسی نیست */
            if(!String(x.from_name || '').trim() || /^(سامانه|سیستم|system)$/i.test(String(x.from_name).trim())) return null;
            if(x.kind === 'آپلود'){ const L = attachList(x.message || '');
              return {id: 'n' + (x.id || x.created_at), at: x.created_at, who, op: 'UPLOAD', c: 'up', t: 'nudges', kind: 'فایل', title: (x.title || '') + (L.length ? ' — ' + L.map(a => a.name).join('، ') : ''), verb: (ULX_VERB.UPLOAD)[0], ch: [], raw: x, files: x.message || '', src: 'msg'}; }
            if(String(x.kind || '') === 'تغییر کارگری'){ const m = String(x.message || '').split(WRK_PREV_SEP)[0];
              return {id: 'n' + (x.id || x.created_at), at: x.created_at, who, op: 'UPDATE', c: 'wrk', t: 'nudges', kind: 'گزارش کارگری', title: (x.title ? toFa(x.title) : '') + (x.item_id ? ' · ' + String(x.item_id).split(':').pop() : ''), verb: 'را تغییر داد', ch: [], raw: null, txt: m, src: 'msg'}; }
            return {id: 'n' + (x.id || x.created_at), at: x.created_at, who, op: 'MSG', c: 'msg', t: 'nudges', kind: 'پیام', title: (x.to_name ? 'به ' + x.to_name : '') + (x.title ? ' · ' + x.title : ''), verb: (ULX_VERB.MSG)[0], ch: [], raw: x, txt: x.message || '', src: 'msg'};
          }
          return {id: 'l' + src.t + (x.id || x.created_at), at: x.created_at, who, op: 'INSERT', c: src.c, t: src.t, kind: src.what, title: txt, verb: 'ثبت کرد', ch: [], raw: x, src: 'old'};
        }).filter(Boolean);
      }catch(e){ return []; }
    });
    return [].concat.apply([], await Promise.all(jobs));
  }
  async function ulxLoad(){
    if(ulx.busy) return;
    ulx.busy = true; ulx.err = ''; ulxPaint();
    const days = +ulx.range || 7;
    const since = new Date(Date.now() - days * 86400000).toISOString();
    let A = null;
    try{ A = await ulxAudit(since); }catch(e){ A = null; ulx.err = /404|PGRST20[12]|does not exist|Could not find/i.test(String(e && e.message || e)) ? 'none' : 'fail'; }
    const ev = (A || []).map(ulxFromAudit).filter(Boolean);
    let rows;
    if(A && A.length){ ulx.src = 'srv'; rows = ev.concat(await ulxLegacy(since, days, ['nudges'])); }
    else { ulx.src = 'old'; rows = await ulxLegacy(since, days); }
    ulx.rows = rows.filter(x => x.at).sort((a, b) => String(b.at).localeCompare(String(a.at)));
    ulx.ses = await ulxSesLoad(since);
    ulx.busy = false; ulx.show = 60;
    ulxPaint();
  }
  function ulxFiltered(){
    const q = String(ulx.q || '').trim();
    const W = ulx.win;
    return (ulx.rows || []).filter(x => (!W || (Date.parse(x.at) >= W.a && Date.parse(x.at) <= W.b)) && (!ulx.who || nameKey(x.who) === nameKey(ulx.who)) && (!ulx.cat || x.c === ulx.cat)
      && (!ulx.op || (ulx.op === 'auth' ? x.c === 'auth' : x.op === ulx.op))
      && (!q || (x.who + ' ' + x.kind + ' ' + x.title + ' ' + x.verb + ' ' + (x.txt || '') + ' ' + x.ch.map(c => c.l + ' ' + c.a + ' ' + c.b).join(' ')).indexOf(q) !== -1));
  }
  /* پشت‌سرهم‌های یک نفر، یک بخش و یک کار (مثلاً ۸ ردیف یک گزارش روزانه) یک خط می‌شوند */
  function ulxGroup(L){
    const out = [];
    L.forEach(x => { const g = out[out.length - 1];
      if(g && x.c !== 'auth' && x.op !== 'MSG' && g.who === x.who && g.t === x.t && g.op === x.op && Math.abs(Date.parse(g.last.at) - Date.parse(x.at)) < 5 * 60000){ (g.items = g.items || [g.head]).push(x); g.last = x; return; }
      out.push({head: x, last: x, who: x.who, t: x.t, op: x.op, items: null}); });
    return out;
  }
  const ulxSay = (x, n) => '<b class="ulx-w">' + esc(x.who) + '</b> '
    + (x.c === 'auth' ? '<span class="ulx-vb v-' + ((ULX_VERB[x.op] || [])[2] || '') + '">' + esc(x.verb) + '</span>'
      : (n > 1 ? '<em>' + toFa(n) + ' ردیف ' + esc(x.kind) + '</em> ' : esc(x.kind) + (x.title ? ' «<em>' + esc(x.title.length > 70 ? x.title.slice(0, 70) + '…' : x.title) + '</em>»' : '') + ' ')
        + '<span class="ulx-vb v-' + ((ULX_VERB[x.op] || [])[2] || '') + '">' + esc(n > 1 ? x.verb.replace(/^را /, '') : x.verb) + '</span>');
  function ulxDet(x){
    let h = '';
    if(x.files) h += '<div class="ulx-files">' + filePillsHtml(x.files, {max: 12, cls: 'sm'}) + '</div>';
    if(x.txt) h += '<p class="ulx-msg">' + esc(toFa(String(x.txt).slice(0, 600))) + '</p>';
    if(x.op === 'UPDATE' && x.ch.length) h += '<table class="ulx-tb"><thead><tr><th>فیلد</th><th>قبل</th><th>بعد</th></tr></thead><tbody>' + x.ch.map(c => '<tr><td>' + esc(c.l) + '</td><td class="o">' + esc(ulxVal(c.a)) + '</td><td class="n">' + esc(ulxVal(c.b)) + '</td></tr>').join('') + '</tbody></table>';
    else if((x.op === 'INSERT' || x.op === 'DELETE') && x.raw){ const LB = ulxLabels(x.t);
      const ks = Object.keys(x.raw).filter(k => !ULX_NOISE.test(k) && !ULX_HIDE.test(k) && x.raw[k] != null && String(x.raw[k]).trim() !== '' && typeof x.raw[k] !== 'object').slice(0, 18);
      if(ks.length) h += '<div class="ulx-kv' + (x.op === 'DELETE' ? ' del' : '') + '">' + (x.op === 'DELETE' ? '<small>محتوای حذف‌شده (برای استناد نگه داشته شده):</small>' : '') + ks.map(k => '<div><u>' + esc(LB[k] || k) + '</u><b>' + esc(ulxVal(x.raw[k])) + '</b></div>').join('') + '</div>'; }
    const proof = [['زمان سرور', stampFa(x.at) + ' — ساعت ' + ulxClock(x.at, true)], ['انجام‌دهنده', x.who + (x.by ? ' (به‌دست ' + x.by + ')' : '')],
      x.dev ? ['دستگاه', x.dev] : null, x.ip ? ['IP', x.ip] : null, x.n ? ['تلاش ناموفق', toFa(x.n) + ' از ۵'] : null,
      x.src === 'srv' && x.t !== 'auth' ? ['مورد', (ULX_TLB[x.t] || x.t) + (x.rid ? ' · شناسهٔ ' + x.rid : '')] : null,
      ['شمارهٔ رویداد', x.src === 'srv' ? toFa(x.id.slice(1)) : '—']].filter(Boolean);
    h += '<div class="ulx-proof"><span class="ulx-seal ' + (x.src === 'srv' ? 'ok' : '') + '">' + (x.src === 'srv' ? '✓ ثبت سرور — غیرقابل ویرایش' : 'از روی ردیف ثبت‌شده (ثبت سرور نیست)') + '</span>'
      + proof.map(p => '<div><u>' + esc(p[0]) + '</u><b dir="auto">' + esc(p[1]) + '</b></div>').join('')
      + '<div class="ulx-acts"><button type="button" class="ulx-ib" data-ulcopy="' + esc(x.id) + '">کپی متن مستند</button>'
      + (DH_KIND_OF[x.t] && x.rid && x.op !== 'DELETE' ? '<button type="button" class="ulx-ib" data-dochist="' + esc(DH_KIND_OF[x.t] + '|' + x.rid) + '" data-dochist-t="' + esc(x.title || '') + '">سابقهٔ کامل این سند</button>' : '') + '</div></div>';
    return '<div class="ulx-det2">' + h + '</div>';
  }
  const DH_KIND_OF = (function(){ const o = {}; try{ Object.keys(DH_TBL).forEach(k => { o[DH_TBL[k]] = k; }); }catch(e){} return o; })();
  function ulxPlain(x){
    return x.who + ' ' + (x.c === 'auth' ? x.verb : x.kind + (x.title ? ' «' + x.title + '»' : '') + ' ' + x.verb) + '\n'
      + 'زمان سرور: ' + stampFa(x.at) + ' ساعت ' + ulxClock(x.at, true)
      + (x.dev ? '\nدستگاه: ' + x.dev : '') + (x.ip ? '\nIP: ' + x.ip : '')
      + (x.ch.length ? '\nتغییرات:\n' + x.ch.map(c => '  ' + c.l + ': ' + ulxVal(c.a) + ' ← ' + ulxVal(c.b)).join('\n') : '')
      + '\nمنبع: ' + (x.src === 'srv' ? 'ثبت سرور (شمارهٔ رویداد ' + x.id.slice(1) + ')' : 'ردیف ثبت‌شده');
  }

  /* ۸۵۲: نشست‌ها — ورود، خروج، مدت کار، بخش‌های دیده‌شده، آنلاین (از pm_sessions) */
  async function ulxSesLoad(since){
    try{ const r = await supaFetch('rpc/pm_sessions', {method: 'POST', body: {p_since: since}, prefer: 'return=representation'});
      ulx.sesOff = false; return Array.isArray(r) ? r : []; }
    catch(e){ ulx.sesOff = true; return null; }
  }
  const ulxDur = (sec, short) => { sec = Math.max(0, Math.round(+sec || 0)); const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60);
    if(sec < 60) return short ? (sec ? 'زیر ۱ د' : '۰') : 'کمتر از ۱ دقیقه';
    if(!h) return toFa(m) + (short ? ' د' : ' دقیقه');
    return short ? toFa(h) + ' س' + (m ? ' ' + toFa(m) + ' د' : '') : toFa(h) + ' ساعت' + (m ? ' و ' + toFa(m) + ' دقیقه' : ''); };
  const ulxAgo = t => { const d = (Date.now() - Date.parse(t)) / 1000; if(!(d >= 0)) return ulxClock(t);
    if(d < 60) return 'همین الان'; if(d < 3600) return toFa(Math.floor(d / 60)) + ' دقیقه پیش'; if(d < 86400) return toFa(Math.floor(d / 3600)) + ' ساعت پیش';
    return stampFa(t) + ' · ' + ulxClock(t); };
  const ulxDayKey = t => { try{ const d = new Date(t); return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); }catch(e){ return ''; } };
  function ulxSesState(x){
    if(x.online) return ['on', 'آنلاین'];
    if(x.end_how === 'close') return ['out', 'بسته شد'];
    if(x.end_how === 'hide') return ['bg', 'از صفحه رفت'];
    return ['lost', 'بی‌فعالیت / قطع'];
  }
  function ulxSesActs(x){
    const a = Date.parse(x.started_at), b = Date.parse(x.ended_at || x.last_at) + 60000;
    return (ulx.rows || []).filter(y => y.c !== 'auth' && nameKey(y.who) === nameKey(x.who) && Date.parse(y.at) >= a && Date.parse(y.at) <= b);
  }
  function ulxTrack(x){
    /* نوار ۲۴ ساعتهٔ روز: کجای روز سر کار بوده */
    const d0 = new Date(x.started_at); d0.setHours(0, 0, 0, 0);
    const a = (Date.parse(x.started_at) - d0) / 864e5, b = Math.min(1, (Date.parse(x.ended_at || x.last_at) - d0) / 864e5);
    return '<span class="ulx-trk" dir="ltr" aria-hidden="true"><i style="left:' + (a * 100).toFixed(2) + '%;width:' + Math.max(.8, (b - a) * 100).toFixed(2) + '%"></i></span>';
  }
  function ulxSesHtml(){
    const S = (ulx.ses || []).filter(x => !ulx.who || nameKey(x.who) === nameKey(ulx.who));
    const A = (ulx.rows || []).filter(x => x.c === 'auth' && (!ulx.who || nameKey(x.who) === nameKey(ulx.who)));
    const today = ulxDayKey(Date.now());
    const on = S.filter(x => x.online);
    const tdy = S.filter(x => ulxDayKey(x.started_at) === today || ulxDayKey(x.last_at) === today);
    const ppT = new Set(tdy.map(x => nameKey(x.who))).size;
    const actT = tdy.reduce((n, x) => n + (+x.active_sec || 0), 0);
    const fails = A.filter(x => x.op === 'LOGIN_FAIL' || x.op === 'LOCKED').length;
    let h = '';
    if(ulx.sesOff) h += '<div class="ulx-src warn"><i></i><span><b>ثبت نشست‌ها هنوز روی سرور فعال نیست</b><small>زمان ماندن در سایت، بخش‌های دیده‌شده و آنلاین بودن بعد از اجرای فایل audit_v2.sql در Supabase ثبت می‌شود. تا آن موقع فقط ورود و خروج با رمز (پایین) دیده می‌شود.</small></span></div>';
    if(!ulx.sesOff) h += '<div class="ulx-kpi">'
      + '<div class="k-on"><b>' + toFa(new Set(on.map(x => nameKey(x.who))).size) + '</b><small><i class="ulx-dot on"></i>الان در سایت</small></div>'
      + '<div><b>' + toFa(ppT) + '</b><small>نفر امروز وارد شدند</small></div>'
      + '<div><b>' + ulxDur(actT, true) + '</b><small>زمان کار امروز (همه)</small></div>'
      + '<div class="' + (fails ? 'k-bad' : '') + '"><b>' + toFa(fails) + '</b><small>رمز اشتباه / قفل</small></div></div>';
    if(on.length){
      h += '<div class="ulx-cap">الان در سایت</div><div class="ulx-onl">' + on.map(x => '<button type="button" class="ulx-oc" data-ulw2="' + esc(x.who) + '">'
        + '<span class="ulx-av">' + avatarHtml(x.who, '', true) + '<i class="ulx-dot on"></i></span><span class="ulx-ot"><b>' + esc(x.who) + '</b>'
        + '<small>' + (x.sec ? 'در «' + esc(x.sec) + '»' : 'در سایت') + '</small><small>از ساعت ' + esc(ulxClock(x.started_at)) + ' · ' + esc(audDevice(x.ua) || 'دستگاه') + '</small></span></button>').join('') + '</div>';
    }
    /* نشست‌ها + رویدادهای ورود (رمز) در یک فهرست زمانی */
    const L = S.map(x => ({k: 's', at: x.started_at, x})).concat(A.map(x => ({k: 'a', at: x.at, x}))).sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
    if(!L.length) return h + '<div class="ulx-empty">' + (ulx.busy ? 'در حال خواندن…' : 'در این بازه ورود و نشستی ثبت نشده است.') + '</div>';
    let last = '', shown = 0;
    h += '<div class="ulx-cap">ورودها و نشست‌ها</div><div class="ulx-list ulx-ses">' + L.filter(() => shown++ < ulx.show).map(e => {
      const d = stampFa(e.at) || ''; const head = d !== last ? (last = d, '<div class="ulx-day">' + esc(d) + '</div>') : '';
      if(e.k === 'a'){ const x = e.x, bad = /FAIL|LOCK/.test(x.op);
        return head + '<div class="ulx-sa' + (bad ? ' bad' : '') + '"><span class="ulx-t">' + esc(ulxClock(x.at)) + '</span><i class="ulx-ai">' + (bad ? '!' : x.op === 'LOGOUT' ? '↩\uFE0E' : x.op === 'LOGIN' ? '→' : '•') + '</i>'
          + '<span class="ulx-s"><b class="ulx-w">' + esc(x.who) + '</b> <span class="ulx-vb v-' + ((ULX_VERB[x.op] || [])[2] || '') + '">' + esc(x.verb) + '</span></span>'
          + '<small>' + esc([x.dev, x.ip ? 'IP ' + x.ip : '', x.n ? 'تلاش ' + toFa(x.n) + ' از ۵' : ''].filter(Boolean).join(' · ')) + '</small></div>'; }
      const x = e.x, st = ulxSesState(x), op = ulx.sopen === x.sid, acts = ulxSesActs(x);
      const end = x.online ? 'الان' : ulxClock(x.ended_at || x.last_at);
      const span = (Date.parse(x.ended_at || x.last_at) - Date.parse(x.started_at)) / 1000;
      const V = Object.keys(x.views || {}).sort((a, b) => x.views[b] - x.views[a]);
      let det = '';
      if(op){
        const cnt = k => acts.filter(y => y.op === k).length;
        det = '<div class="ulx-det2">'
          + (V.length ? '<div class="ulx-secs"><small>بخش‌هایی که باز کرد</small>' + V.map(k => '<span>' + esc(k) + (x.views[k] > 1 ? '<u>×' + toFa(x.views[k]) + '</u>' : '') + '</span>').join('') + '</div>' : '')
          + '<div class="ulx-proof"><span class="ulx-seal ok">✓ ثبت سرور — ساعت‌ها از سرور</span>'
          + [['ورود', stampFa(x.started_at) + ' — ' + ulxClock(x.started_at, true)], ['خروج / آخرین فعالیت', x.online ? 'هنوز در سایت (آخرین علامت ' + ulxAgo(x.last_at) + ')' : stampFa(x.ended_at || x.last_at) + ' — ' + ulxClock(x.ended_at || x.last_at, true) + ' · ' + st[1]],
             ['زمان فعال', ulxDur(x.active_sec)], ['کل بازه', ulxDur(span)], ['کارها در این نشست', acts.length ? [cnt('INSERT') ? toFa(cnt('INSERT')) + ' ثبت' : '', cnt('UPDATE') ? toFa(cnt('UPDATE')) + ' ویرایش' : '', cnt('DELETE') ? toFa(cnt('DELETE')) + ' حذف' : '', cnt('UPLOAD') ? toFa(cnt('UPLOAD')) + ' آپلود' : ''].filter(Boolean).join(' · ') || toFa(acts.length) : 'فقط مشاهده'],
             ['دستگاه', audDevice(x.ua) || '—'], ['IP', x.ip || '—'], ['شناسهٔ نشست', String(x.sid).slice(0, 8)]].map(p => '<div><u>' + esc(p[0]) + '</u><b dir="auto">' + esc(p[1]) + '</b></div>').join('')
          + (acts.length ? '<div class="ulx-acts"><button type="button" class="ulx-ib" data-ulwin="' + esc(x.sid) + '">دیدن ' + toFa(acts.length) + ' کار این نشست</button></div>' : '') + '</div></div>';
      }
      return head + '<div class="ulx-r ulx-sr st-' + st[0] + (op ? ' open' : '') + '"><button type="button" class="ulx-rh" data-ulso="' + esc(x.sid) + '" aria-expanded="' + op + '">'
        + '<span class="ulx-t">' + esc(ulxClock(x.started_at)) + '</span><span class="ulx-av">' + avatarHtml(x.who, 'xs', true) + (x.online ? '<i class="ulx-dot on"></i>' : '') + '</span>'
        + '<span class="ulx-m"><span class="ulx-s"><b class="ulx-w">' + esc(x.who) + '</b> <span class="ulx-tm" dir="rtl">' + esc(ulxClock(x.started_at)) + ' تا ' + esc(end) + '</span></span>'
        + '<small>' + esc([audDevice(x.ua), 'فعال ' + ulxDur(x.active_sec), acts.length ? toFa(acts.length) + ' کار' : '', V.length ? V.slice(0, 3).join('، ') + (V.length > 3 ? '…' : '') : ''].filter(Boolean).join(' · ')) + '</small>'
        + ulxTrack(x) + '</span><i class="ulx-st st-' + st[0] + '">' + (st[0] === 'on' ? '<i class="ulx-dot on"></i>' : '') + esc(st[1]) + '</i></button>' + det + '</div>';
    }).join('') + '</div>' + (L.length > ulx.show ? '<button type="button" class="ulx-more" data-ulx="more">نمایش ' + toFa(Math.min(60, L.length - ulx.show)) + ' مورد دیگر</button>' : '');
    return h;
  }
  function ulxPplHtml(){
    const S = ulx.ses || [], R = ulx.rows || [], today = ulxDayKey(Date.now());
    const P = new Map(); const g = n => { const k = nameKey(n); if(!P.has(k)) P.set(k, {n, s: [], r: []}); return P.get(k); };
    S.forEach(x => g(x.who).s.push(x)); R.forEach(x => { if(x.who && x.who !== '—' && x.who !== 'سامانه') g(x.who).r.push(x); });
    const L = Array.from(P.values()).map(p => {
      const on = p.s.find(x => x.online);
      const lastAt = [p.s[0] && (p.s[0].ended_at || p.s[0].last_at), p.r[0] && p.r[0].at].filter(Boolean).sort().pop() || '';
      const lg = p.r.find(x => x.op === 'LOGIN') || null;
      return Object.assign(p, {on, lastAt,
        tdy: p.s.filter(x => ulxDayKey(x.started_at) === today || ulxDayKey(x.last_at) === today).reduce((n, x) => n + (+x.active_sec || 0), 0),
        tot: p.s.reduce((n, x) => n + (+x.active_sec || 0), 0),
        ins: p.r.filter(x => x.op === 'INSERT').length, upd: p.r.filter(x => x.op === 'UPDATE').length, del: p.r.filter(x => x.op === 'DELETE').length,
        fail: p.r.filter(x => x.op === 'LOGIN_FAIL' || x.op === 'LOCKED').length,
        dev: (p.s[0] && audDevice(p.s[0].ua)) || (lg && lg.dev) || ''});
    }).sort((a, b) => (b.on ? 1 : 0) - (a.on ? 1 : 0) || String(b.lastAt).localeCompare(String(a.lastAt)));
    if(!L.length) return '<div class="ulx-empty">در این بازه کسی فعالیتی نداشته است.</div>';
    const rng = {1: 'امروز', 7: '۷ روز', 30: '۳۰ روز', 90: '۹۰ روز'}[ulx.range] || '';
    return (ulx.sesOff ? '<div class="ulx-src warn"><i></i><span><b>زمان حضور هنوز ثبت نمی‌شود</b><small>برای «آنلاین»، «آخرین حضور» و «زمان کار»، فایل audit_v2.sql را در Supabase اجرا کنید.</small></span></div>' : '')
      + '<div class="ulx-pt">' + L.map(p => '<button type="button" class="ulx-pr" data-ulw3="' + esc(p.n) + '">'
        + '<span class="ulx-av">' + avatarHtml(p.n, '', true) + (p.on ? '<i class="ulx-dot on"></i>' : '') + '</span>'
        + '<span class="ulx-pm"><b>' + esc(p.n) + '</b><small class="' + (p.on ? 'on' : '') + '">' + (p.on ? 'آنلاین' + (p.on.sec ? ' — در «' + esc(p.on.sec) + '»' : '') : p.lastAt ? 'آخرین حضور ' + esc(ulxAgo(p.lastAt)) : '—') + '</small>'
        + (p.dev ? '<small>' + esc(p.dev) + '</small>' : '') + '</span>'
        + '<span class="ulx-pn"><span><b>' + (ulx.sesOff || !p.s.length ? '—' : ulxDur(p.tdy, true)) + '</b><small>امروز</small></span>'
        + '<span><b>' + (ulx.sesOff || !p.s.length ? '—' : ulxDur(p.tot, true)) + '</b><small>' + rng + ' · ' + toFa(p.s.length) + ' نشست</small></span>'
        + '<span><b>' + toFa(p.ins + p.upd + p.del) + '</b><small>' + [toFa(p.ins) + ' ثبت', toFa(p.upd) + ' ویرایش'].join('، ') + (p.del ? '، <em>' + toFa(p.del) + ' حذف</em>' : '') + '</small></span>'
        + (p.fail ? '<span class="bad"><b>' + toFa(p.fail) + '</b><small>رمز اشتباه</small></span>' : '') + '</span></button>').join('') + '</div>';
  }
  function ulxPaint(focusId){
    const box = document.getElementById('ulx');
    if(!box) return;
    const rows = ulx.rows || [];
    const list = ulxFiltered();
    const seg = [['1','امروز'],['7','۷ روز'],['30','۳۰ روز'],['90','۹۰ روز']].map(([k, t]) =>
      '<button type="button" class="' + (ulx.range === k ? 'on' : '') + '" data-ulr="' + k + '">' + t + '</button>').join('');
    const cats = {}; rows.forEach(x => { cats[x.c] = (cats[x.c] || 0) + 1; });
    const people = {}; rows.forEach(x => { if(x.who !== '—' && x.who !== 'سامانه') people[x.who] = (people[x.who] || 0) + 1; });
    const ppl = Object.keys(people).sort((a, b) => people[b] - people[a]);
    const byDay = new Map(); list.forEach(x => { const d = stampFa(x.at) || ''; byDay.set(d, (byDay.get(d) || 0) + 1); });
    const dayKeys = Array.from(byDay.keys()).reverse().slice(-30);
    const mx = Math.max(1, ...dayKeys.map(d => byDay.get(d)));
    let h = '<div class="ulx-head"><div class="ulx-ttl"><b>لاگ کاربران</b><small>' + (ulx.busy ? 'در حال خواندن…' : toFa(list.length) + ' رویداد' + (list.length !== rows.length ? ' از ' + toFa(rows.length) : '') + ' · ' + toFa(ppl.length) + ' نفر') + '</small></div>'
      + '<button type="button" class="ulx-ib" data-ulx="xls" title="خروجی اکسل با قبل/بعد، IP و دستگاه">اکسل</button>'
      + '<button type="button" class="ulx-ib" data-ulx="reload" title="بازخوانی" aria-label="بازخوانی">↻</button></div>';
    { const nOn = new Set((ulx.ses || []).filter(x => x.online).map(x => nameKey(x.who))).size;
      h += '<div class="ulx-seg ulx-vw">' + [['ev', 'رویدادها'], ['ses', 'ورود و خروج'], ['ppl', 'افراد']].map(([k, t]) => '<button type="button" class="' + (ulx.view === k ? 'on' : '') + '" data-ulv="' + k + '">' + t
        + (k === 'ppl' && nOn ? '<i class="ulx-dot on"></i><u>' + toFa(nOn) + '</u>' : '') + '</button>').join('') + '</div>'; }
    if(ulx.view !== 'ev'){
      h += '<div class="ulx-seg">' + seg + '</div>';
      if(ulx.view === 'ses' && ulx.who) h += '<div class="ulx-win"><span>فقط <b>' + esc(ulx.who) + '</b></span><button type="button" data-ulw="" aria-label="همهٔ افراد">✕</button></div>';
      h += ulx.busy && !ulx.rows ? '<div class="ulx-empty">در حال خواندن…</div>' : ulx.view === 'ses' ? ulxSesHtml() : ulxPplHtml();
      box.innerHTML = h; return;
    }
    if(!ulx.busy && ulx.rows) h += ulx.src === 'srv'
      ? '<div class="ulx-src ok"><i></i><span><b>ثبت سرور — قابل استناد</b><small>هر کار با نام کاربرِ واردشده، ساعت سرور، دستگاه و قبل/بعد هر فیلد ثبت می‌شود و از سایت قابل ویرایش یا حذف نیست.</small></span></div>'
      : '<div class="ulx-src warn"><i></i><span><b>ثبت سرور فعال نیست؛ لاگ ناقص است</b><small>فقط «ثبت»ها از روی خود ردیف‌ها دیده می‌شوند؛ ویرایش، حذف، ورود و نام واقعی انجام‌دهنده نه. فایل audit_v2.sql را یک بار در Supabase اجرا کنید.</small></span></div>';
    h += '<div class="ulx-seg">' + seg + '</div>'
      + '<label class="ulx-q"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>'
      + '<input type="search" id="ulxQ" placeholder="جست‌وجو در نام، سند، فیلد یا مقدار…" value="' + esc(ulx.q) + '" autocomplete="off"></label>'
      + (ulx.win ? '<div class="ulx-win"><span>فقط کارهای نشست <b>' + esc(ulx.win.t) + '</b></span><button type="button" data-ulwin="" aria-label="برداشتن">✕</button></div>' : '')
      + '<div class="ulx-chips ulx-ops">' + ULX_OPS.map(([k, t]) => { const n = k ? rows.filter(x => k === 'auth' ? x.c === 'auth' : x.op === k).length : rows.length;
          return (k && !n) ? '' : '<button type="button" class="o-' + (k || 'all') + (ulx.op === k ? ' on' : '') + '" data-ulop="' + k + '">' + t + '<u>' + toFa(n) + '</u></button>'; }).join('') + '</div>'
      + '<div class="ulx-chips">' + '<button type="button" class="' + (!ulx.cat ? 'on' : '') + '" data-ulc="">همهٔ بخش‌ها</button>'
      + Object.keys(ULX_CAT2).filter(k => cats[k]).map(k => '<button type="button" class="c-' + k + (ulx.cat === k ? ' on' : '') + '" data-ulc="' + k + '">' + ULX_CAT2[k] + '<u>' + toFa(cats[k]) + '</u></button>').join('') + '</div>'
      + (ppl.length ? '<div class="ulx-ppl"><button type="button" class="ulx-p' + (!ulx.who ? ' on' : '') + '" data-ulw=""><span class="ulx-all">همه</span><small>همه افراد</small></button>'
          + ppl.map(n => '<button type="button" class="ulx-p' + (ulx.who && nameKey(ulx.who) === nameKey(n) ? ' on' : '') + '" data-ulw="' + esc(n) + '">' + avatarHtml(n, '', true) + '<small>' + esc(String(n).replace(/^(آقای|خانم)\s+/, '')) + '</small><i>' + toFa(people[n]) + '</i></button>').join('') + '</div>' : '');
    /* خلاصهٔ یک نفر */
    if(ulx.who && rows.length){ const P = rows.filter(x => nameKey(x.who) === nameKey(ulx.who)), cnt = k => P.filter(x => x.op === k).length;
      const lg = P.find(x => x.op === 'LOGIN'), last = P[0];
      h += '<div class="ulx-sum">' + avatarHtml(ulx.who, '', true) + '<span><b>' + esc(ulx.who) + '</b><small>'
        + [cnt('INSERT') ? toFa(cnt('INSERT')) + ' ثبت' : '', cnt('UPDATE') ? toFa(cnt('UPDATE')) + ' ویرایش' : '', cnt('DELETE') ? '<em>' + toFa(cnt('DELETE')) + ' حذف</em>' : '', cnt('UPLOAD') ? toFa(cnt('UPLOAD')) + ' آپلود' : '', cnt('LOGIN') ? toFa(cnt('LOGIN')) + ' ورود' : ''].filter(Boolean).join(' · ')
        + '</small><small>' + (last ? 'آخرین کار: ' + esc(stampFa(last.at)) + ' ساعت ' + esc(ulxClock(last.at)) : '') + (lg && lg.dev ? ' · آخرین ورود از ' + esc(lg.dev) : '') + '</small></span></div>'; }
    if(dayKeys.length >= 5) h += '<div class="ulx-spark" dir="ltr">' + dayKeys.map(d => '<i style="height:' + Math.max(6, byDay.get(d) * 100 / mx) + '%" title="' + esc(d) + ' — ' + toFa(byDay.get(d)) + ' رویداد"></i>').join('') + '</div>';
    if(ulx.busy && !rows.length) h += '<div class="ulx-empty">در حال خواندن لاگ…</div>';
    else if(!list.length) h += '<div class="ulx-empty">رویدادی با این فیلترها نیست.</div>';
    else{
      const G = ulxGroup(list); let last = '', shown = 0;
      h += '<div class="ulx-list">' + G.filter(() => shown++ < ulx.show).map(g => {
        const x = g.head, n = g.items ? g.items.length : 1;
        const d = stampFa(x.at) || '';
        const head = d !== last ? (last = d, '<div class="ulx-day">' + esc(d) + '</div>') : '';
        const op = ulx.open === x.id;
        const sub = n > 1 ? g.items.slice(0, 4).map(y => y.title).filter(Boolean).join('، ') + (n > 4 ? '، …' : '')
          : x.op === 'UPDATE' ? 'تغییر: ' + x.ch.slice(0, 4).map(c => c.l).join('، ') + (x.ch.length > 4 ? ' و ' + toFa(x.ch.length - 4) + ' فیلد دیگر' : '')
          : x.c === 'auth' ? [x.dev, x.ip ? 'IP ' + x.ip : ''].filter(Boolean).join(' · ') : (x.txt ? String(x.txt).slice(0, 110) : '');
        const det = op ? (n > 1 ? '<div class="ulx-det2"><ol class="ulx-sub">' + g.items.map(y => '<li><button type="button" data-ulo2="' + esc(y.id) + '"><span>' + esc(ulxClock(y.at)) + '</span>' + esc(y.title || y.kind) + '</button>' + (ulx.open2 === y.id ? ulxDet(y) : '') + '</li>').join('') + '</ol></div>' : ulxDet(x)) : '';
        return head + '<div class="ulx-r op-' + x.op + (op ? ' open' : '') + '"><button type="button" class="ulx-rh" data-ulo="' + esc(x.id) + '" aria-expanded="' + op + '">'
          + '<span class="ulx-t">' + esc(ulxClock(x.at)) + '</span>' + avatarHtml(x.who, 'xs', true)
          + '<span class="ulx-m"><span class="ulx-s">' + ulxSay(x, n) + '</span>'
          + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span>'
          + '<i class="ulx-k c-' + x.c + '">' + esc(ULX_CAT2[x.c] || '') + '</i></button>' + det + '</div>';
      }).join('') + '</div>'
        + (G.length > ulx.show ? '<button type="button" class="ulx-more" data-ulx="more">نمایش ' + toFa(Math.min(60, G.length - ulx.show)) + ' مورد دیگر</button>' : '');
    }
    box.innerHTML = h;
    if(focusId) window.refocusQ(focusId);
  }
  document.addEventListener('click', e => {
    const t = e.target;
    if(!t.closest || !t.closest('#ulx')) return;
    const r = t.closest('[data-ulr]'); if(r){ ulx.range = r.dataset.ulr; ulxLoad(); return; }
    const v = t.closest('[data-ulv]'); if(v){ ulx.view = v.dataset.ulv; ulx.show = 60; ulxPaint(); return; }
    const so = t.closest('[data-ulso]'); if(so){ ulx.sopen = ulx.sopen === so.dataset.ulso ? '' : so.dataset.ulso; ulxPaint(); return; }
    const wn = t.closest('[data-ulwin]'); if(wn){ const x = (ulx.ses || []).find(y => y.sid === wn.dataset.ulwin);
      ulx.win = x ? {a: Date.parse(x.started_at), b: Date.parse(x.ended_at || x.last_at) + 60000, t: stampFa(x.started_at) + ' ' + ulxClock(x.started_at) + '–' + (x.online ? 'الان' : ulxClock(x.ended_at || x.last_at))} : null;
      if(x){ ulx.who = x.who; ulx.view = 'ev'; ulx.op = ''; ulx.cat = ''; } ulx.show = 60; ulxPaint(); return; }
    const w2 = t.closest('[data-ulw2]'); if(w2){ ulx.who = w2.dataset.ulw2; ulx.show = 60; ulxPaint(); return; }
    const w3 = t.closest('[data-ulw3]'); if(w3){ ulx.who = w3.dataset.ulw3; ulx.view = 'ses'; ulx.show = 60; ulxPaint(); return; }
    const c = t.closest('[data-ulc]'); if(c){ ulx.cat = c.dataset.ulc; ulx.show = 60; ulxPaint(); return; }
    const op = t.closest('[data-ulop]'); if(op){ ulx.op = op.dataset.ulop; ulx.show = 60; ulxPaint(); return; }
    const w = t.closest('[data-ulw]'); if(w){ ulx.who = w.dataset.ulw; if(!ulx.who) ulx.win = null; ulx.show = 60; ulxPaint(); return; }
    const o2 = t.closest('[data-ulo2]'); if(o2){ ulx.open2 = ulx.open2 === o2.dataset.ulo2 ? '' : o2.dataset.ulo2; ulxPaint(); return; }
    const o = t.closest('[data-ulo]'); if(o){ ulx.open = ulx.open === o.dataset.ulo ? '' : o.dataset.ulo; ulx.open2 = ''; ulxPaint(); return; }
    const cp = t.closest('[data-ulcopy]'); if(cp){ const x = (ulx.rows || []).find(y => y.id === cp.dataset.ulcopy); if(x){ const tx = ulxPlain(x);
        try{ navigator.clipboard.writeText(tx).then(() => shrToast('متن مستند کپی شد'), () => showDialog('ok', 'متن مستند', tx)); }catch(er){ showDialog('ok', 'متن مستند', tx); } } return; }
    const a = t.closest('[data-ulx]'); if(!a) return;
    if(a.dataset.ulx === 'reload') ulxLoad();
    else if(a.dataset.ulx === 'more'){ ulx.show += 60; ulxPaint(); }
    else if(a.dataset.ulx === 'xls'){
      const list = ulxFiltered();
      const aoa = [['تاریخ','ساعت (سرور)','کاربر','کار','بخش','مورد','تغییرات (قبل ← بعد)','دستگاه','IP','منبع','شمارهٔ رویداد']].concat(list.map(x => [stampFa(x.at), ulxClock(x.at, true), x.who,
        (ULX_VERB[x.op] || [x.op, x.op])[1], x.kind, x.title || x.txt || '', x.ch.map(c => c.l + ': ' + ulxVal(c.a) + ' ← ' + ulxVal(c.b)).join(' | '), x.dev || '', x.ip || '',
        x.src === 'srv' ? 'ثبت سرور' : x.src === 'msg' ? 'پیام‌ها' : 'ردیف ثبت‌شده', x.src === 'srv' ? x.id.slice(1) : '']));
      if(window.XLSX){
        const wb = XLSX.utils.book_new(); const ws = XLSX.utils.aoa_to_sheet(aoa);
        ws['!cols'] = [{wch:12},{wch:10},{wch:22},{wch:10},{wch:16},{wch:40},{wch:70},{wch:18},{wch:16},{wch:12},{wch:12}];
        XLSX.utils.book_append_sheet(wb, ws, 'لاگ کاربران');
        if(ulx.ses && ulx.ses.length){
          const sa = [['کاربر','تاریخ ورود','ساعت ورود','ساعت خروج / آخرین فعالیت','وضعیت','زمان فعال (دقیقه)','بخش‌های دیده‌شده','دستگاه','IP','شناسهٔ نشست']].concat(ulx.ses.map(x => [x.who, stampFa(x.started_at), ulxClock(x.started_at, true),
            x.online ? 'آنلاین' : ulxClock(x.ended_at || x.last_at, true), ulxSesState(x)[1], Math.round((+x.active_sec || 0) / 60),
            Object.keys(x.views || {}).map(k => k + (x.views[k] > 1 ? ' ×' + x.views[k] : '')).join('، '), audDevice(x.ua), x.ip || '', x.sid]));
          const ws2 = XLSX.utils.aoa_to_sheet(sa); ws2['!cols'] = [{wch:22},{wch:12},{wch:10},{wch:14},{wch:14},{wch:10},{wch:40},{wch:18},{wch:16},{wch:26}];
          XLSX.utils.book_append_sheet(wb, ws2, 'ورود و خروج');
        }
        XLSX.writeFile(wb, 'لاگ کاربران - ' + toFa(todayShamsi()).replace(/\//g,'-') + '.xlsx');
      }else{
        downloadBlob(new Blob(['\ufeff' + aoa.map(r => r.map(v => '"' + String(v).replace(/"/g,'""') + '"').join(',')).join('\r\n')], {type:'text/csv;charset=utf-8'}), 'لاگ کاربران.csv');
      }
    }
  });
  document.addEventListener('input', e => {
    if(!e.target || e.target.id !== 'ulxQ') return;
    ulx.q = e.target.value; ulx.show = 60;
    clearTimeout(ulxPaint.__t); ulxPaint.__t = setTimeout(() => ulxPaint('ulxQ'), 200);
  });
  /* «ورود و خروج» و «افراد» زنده: هر ۶۰ ثانیه آنلاین‌ها تازه می‌شوند */
  setInterval(async () => {
    if(document.hidden || ulx.view === 'ev' || ulx.busy || !ulx.rows || !document.getElementById('ulx')) return;
    const S = await ulxSesLoad(new Date(Date.now() - (+ulx.range || 7) * 86400000).toISOString());
    if(S){ ulx.ses = S; if(document.getElementById('ulx') && ulx.view !== 'ev') ulxPaint(); }
  }, 60000);
  async function renderUserLog(){
    if(!document.getElementById('ulx')) return;
    if(ulx.rows) ulxPaint(); else ulxLoad();
    try{ if(document.getElementById('trashBox') && window.trashPaint) window.trashPaint(); }catch(e){}
  }

  /* وضعیت پنل کاربران؛ بیرون از تابع تا بعد از هر ذخیره و رندر دوباره
     تب، جست‌وجو و ردیف‌های باز همان‌طور بمانند. */
  const umState = {tab:'users', q:'', f:'all', add:false, open:new Set()};
  /* نام و نام خانوادگی جدا: عنوان (آقای/خانم/مهندس…) + نام + نام خانوادگی؛
     همان رشتهٔ کامل ذخیره می‌شود تا با همهٔ رکوردهای قبلی سازگار بماند */
  const UM_TITLES = ['آقای', 'خانم', 'آقای مهندس', 'خانم مهندس', 'مهندس', 'دکتر', ''];
  function umSplitName(n){
    let x = String(n || '').replace(/\s+/g, ' ').trim(), t = '';
    for(const tt of UM_TITLES.filter(Boolean).sort((a, b) => b.length - a.length)){
      if(x === tt){ t = tt; x = ''; break; }
      if(x.indexOf(tt + ' ') === 0){ t = tt; x = x.slice(tt.length + 1).trim(); break; }
    }
    const parts = x.split(' ');
    return {t, f: parts.shift() || '', l: parts.join(' ')};
  }
  const umJoinName = (t, f, l) => [t, f, l].map(v => String(v || '').trim()).filter(Boolean).join(' ');
  document.addEventListener('input', e => {
    const r = e.target.closest && e.target.closest('.um-nameset');
    if(!r || e.target.classList.contains('u-name')) return;
    const hid = r.querySelector('.u-name');
    hid.value = umJoinName((r.querySelector('.u-ttl') || {}).value, (r.querySelector('.u-fn') || {}).value, (r.querySelector('.u-ln') || {}).value);
    hid.dispatchEvent(new Event('input', {bubbles:true}));
  }, true);
  document.addEventListener('change', e => {
    if(!e.target.classList || !e.target.classList.contains('u-ttl')) return;
    e.target.dispatchEvent(new Event('input', {bubbles:true}));
  }, true);
  /* ادمین برای هر کاربر رمز تعیین می‌کند */
  document.addEventListener('click', async e => {
    const b = e.target.closest && e.target.closest('[data-u-setpass]');
    if(!b) return;
    e.preventDefault(); e.stopPropagation();
    if(!(canAny('users.manage'))) return;
    const row = b.closest('.um-row');
    const pass = String((row.querySelector('.u-pass') || {}).value || '').trim();
    const must = !!(row.querySelector('.u-pass-must') || {}).checked;
    const wk = pwWeakMsg(pass);
    if(wk){ showDialog('warn','رمز مناسب نیست', wk); return; }
    b.disabled = true;
    try{
      const h = await sha256(toEn(pass));
      const r = await authRpc('admin_set_pass', {p_name: b.dataset.uSetpass, p_new: h, p_must: must});
      if(r && r.reason === 'denied') throw new Error('نشست ادمین شما روی سرور شناخته نشد. یک بار خارج و دوباره وارد شوید.');
      if(r && r.reason === 'weak') throw new Error('این رمز قابل قبول نیست.');
      if(!r || r.ok !== true) throw new Error('سرور رمز را ثبت نکرد. اگر به‌روزرسانی امنیتی پایگاه‌داده اجرا نشده، اول آن را اجرا کنید.');
      row.querySelector('.u-pass').value = '';
      showDialog('ok','رمز تعیین شد', b.dataset.uSetpass + ' از این پس با این رمز وارد می‌شود' + (must ? ' و بار اول باید آن را عوض کند.' : '.'));
      try{ await loadPeople(true); }catch(e2){}
    }catch(err){ showDialog('err','ثبت نشد', friendlyErr(err)); }
    finally{ b.disabled = false; }
  }, true);
  function umApplyFilter(box){
    box = box || document.getElementById('adminPanel');
    if(!box) return;
    const q = String(umState.q || '').trim().toLowerCase();
    const f = umState.f;
    let shown = 0;
    box.querySelectorAll('#umList > .um-row').forEach(r => {
      let ok = !q || (r.dataset.umq || '').indexOf(q) !== -1;
      if(ok && f === 'on')  ok = r.dataset.uma === '1';
      if(ok && f === 'off') ok = r.dataset.uma === '0';
      if(ok && f.charAt(0) === 'L') ok = r.dataset.uml === f.slice(1);
      if(ok && f === 'ct') ok = r.dataset.umc === '1';
      r.hidden = !ok;
      if(ok) shown++;
    });
    const none = box.querySelector('#umNone');
    if(none) none.hidden = shown > 0;
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-umtodo]'); if(!b) return;
    const row = document.querySelector('.um-row[data-user-row="' + CSS.escape(b.dataset.umtodo) + '"]'); if(!row) return;
    if(!row.classList.contains('is-open')){ const h = row.querySelector('.um-h'); if(h) h.click(); }
    try{ row.scrollIntoView({behavior: 'smooth', block: 'center'}); }catch(err){} });
  /* انتخاب سمت (گروه‌بندی بر اساس گروه‌های چارت) — یک منبع برای کاربران، پرسنل و هر جای دیگر */
  const roleSel = (cur, id, side) => { cur = cur || '';
    let L = []; try{ L = ogPositions().filter(x => !x.off).sort((a, b) => ogOrd(a) - ogOrd(b)); }catch(e){}
    const opt = (v, t) => '<option value="' + esc(v) + '"' + (cur === v ? ' selected' : '') + '>' + esc(t) + '</option>';
    const inCat = new Set(L.map(x => x.n)), rest = ROLE_LIST.filter(r => r && r !== '—' && !inCat.has(r));
    if(cur && !inCat.has(cur) && rest.indexOf(cur) === -1) rest.push(cur);
    return '<select class="u-role"' + (id ? ' id="' + id + '"' : '') + '>' + opt('', '— بدون سمت')
      /* سمت‌های تیم خود نفر اول؛ بقیهٔ تیم‌ها زیرش */
      + (side ? [side].concat(OG_SIDES.map(x => x[0]).filter(k => k !== side)) : OG_SIDES.map(x => x[0])).map((k, i) => { const t = OG_SIDE_T(k); const G = L.filter(x => (x.side || 'pm') === k); return G.length ? '<optgroup label="' + esc(side ? (i ? 'تیم‌های دیگر — ' + t : 'سمت‌های ' + t) : t) + '">' + G.map(x => opt(x.n, x.n)).join('') + '</optgroup>' : ''; }).join('')
      + (rest.length ? '<optgroup label="سایر">' + rest.map(r => opt(r, r)).join('') + '</optgroup>' : '') + '</select>'; };
  window.roleSelHtml = roleSel;
  async function renderAdminPanel(){
    const box = document.getElementById('adminPanel');
    if(!box) return;
    await loadPeople();
    const pend = peopleRows.filter(p => p.pending);
    const names = Array.from(new Set(listNames().concat(peopleRows.map(p => p.name))))
      .filter(Boolean).filter(n => !pend.some(p => nameKey(p.name) === nameKey(n)));

    /* یک گزینهٔ سطح دسترسی. جدا نوشته شد چون ساختنش وسط رشتهٔ طولانی
       یک‌بار به «+ +» و مقدار NaN ختم شده بود. */
    
    /* ادمین می‌تواند خودش کاربر بسازد، بی‌آنکه طرف درخواست حساب بدهد.
       برای کاربر تازه رمز موقت ساخته می‌شود. */
    /* ====== مدیریت کاربران v2 ======
       سه بخش جدا (کاربران، دسترسی‌ها، تطبیق نام‌ها) تا فهرست بلند نشود.
       هر کاربر یک ردیف جمع‌وجور است که با کلیک باز می‌شود. کلاس‌ها و
       data-u-* قبلی دست نخورده‌اند تا منطق ذخیره همان بماند. */
    const umAva = n => {
      const img = avatarOf(n);
      return '<span class="ava um-ava">' + (img ? '<img src="' + esc(img) + '" alt="">' : ctrAvaIn(n)) + '</span>';
    };
    /* سمت از همان کاتالوگ چارت سازمانی، دسته‌بندی‌شده بر اساس طرف (تیم پیمان، کارفرما، مشاور، …) */
    /* جایگاه سازمانی هر کاربر: طرف، مافوق، زیردستان و اینکه اجازه‌هایش از کجا می‌آید */
    const umOrgHtml = n => { try{
      const P = ogPeople(), I = ogPersonInfo(n), up = ogParentOf(n, P), subs = P.filter(x => nameKey(x) !== nameKey(n) && (function(){ try{ const q = ogParentOf(x, P); return q && nameKey(q) === nameKey(n); }catch(e){ return false; } })());
      let cPos = 0, cInh = 0, cLv = 0, cOv = 0, cAll = 0; const rl = String(I.rl || '');
      if(!isAdminName(n)) PERM_CAPS.forEach(c => { const w = permWhy(n, c.k); if(!w.on) return; cAll++; if(w.x) cOv++; else if(/^از سمت/.test(w.t)) cPos++; else if(/زیرمجموعه/.test(w.t)) cInh++; else cLv++; });
      const ppl = (L, emp) => L.length ? L.slice(0, 6).map(x => '<span class="um-op">' + avatarHtml(x, 'xs', true) + '<b>' + esc(x) + '</b><small>' + esc(ogRoleOf(x) || '') + '</small></span>').join('') + (L.length > 6 ? '<em>+' + toFa(L.length - 6) + '</em>' : '') : '<i class="um-oe">' + emp + '</i>';
      return '<div class="um-org"><div class="um-orgh"><b>جایگاه سازمانی و دسترسی</b><span class="um-side">' + esc(OG_SIDE_T(I.side)) + (rl ? ' · ' + esc(rl) : '') + '</span></div>'
        + '<div class="um-orgg"><div><u>مافوق مستقیم</u>' + ppl(up ? [up] : [], 'رأس چارت') + '</div><div><u>زیردستان (' + toFa(subs.length) + ')</u>' + ppl(subs, 'زیردستی ندارد') + '</div></div>'
        + (isAdminName(n) ? '<div class="um-orgk"><span><b>همه</b><u>ادمین سامانه</u></span></div>'
          : '<div class="um-orgk"><span><b>' + toFa(cAll) + '</b><u>اجازهٔ فعال</u></span><span><b>' + toFa(cPos) + '</b><u>از سمت</u></span><span><b>' + toFa(cInh) + '</b><u>از زیرمجموعه</u></span><span><b>' + toFa(cLv) + '</b><u>از الگوی پایه</u></span><span' + (cOv ? ' class="w"' : '') + '><b>' + toFa(cOv) + '</b><u>استثنای فردی</u></span></div>')
        + '<div class="um-orga"><button type="button" class="mini" data-umperm="' + esc(n) + '">دیدن و تنظیم دسترسی‌های این نفر</button>' + (rl ? '<button type="button" class="mini" data-umpos="' + esc(rl) + '">اجازه‌های سمت «' + esc(rl) + '»</button>' : '') + '</div></div>';
    }catch(e){ return ''; } };
    const lvlSel = (cur, id, lock, who) => '<span class="lv-selw"><select class="u-level"' + (id ? ' id="' + id + '"' : '') + (who && who !== true ? ' data-acc-who="' + esc(who) + '"' : '') + (lock ? ' disabled title="مدیر اصلی همیشه دسترسی کامل دارد"' : '') + '>'
      + window.lvOptGroups(cur, lock ? null : (who || null)) + '</select><button type="button" class="lv-help" data-lvguide="1" title="دسترسی‌ها چطور تعیین می‌شوند">؟</button></span>';
    const UM_I = {
      users:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.3-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c2 .7 3.2 2.5 3.5 5.2"/></svg>',
      perm:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6z"/><path d="M8.8 12.2l2.2 2.2 4.2-4.4"/></svg>',
      match:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h11l-3-3M17 17H6l3 3"/></svg>',
      plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
      search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>',
      chev:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
      key:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l2.5 2.5M15 8l2 2"/></svg>',
      power:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 3v8"/><path d="M6.4 6.6a8 8 0 1 0 11.2 0"/></svg>',
      trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/></svg>',
      save:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
      cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
      out:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h4a2 2 0 012 2v12a2 2 0 01-2 2h-4"/><path d="M10 16l-4-4 4-4M6 12h10"/></svg>'
    };
    const U = names.map(n => {
      const row = personRow(n) || {};
      /* هش دیگر به مرورگر نمی‌آید، پس وضعیت رمز از must_change
         استنباط می‌شود: null یعنی هنوز رمزی نساخته. */
      const pass = (row.must_change === false) ? 'own' : (row.must_change === true ? 'init' : 'none');
      return {n, row, role: row.role || roleOf(n) || '', L: levelOf(n), G: accOf(n), active: row.active !== false, pass, ct: isContractorPerson(n)};
    }).sort((x, y) => ((x.ct ? 1 : 0) - (y.ct ? 1 : 0))
                   || (ACC_GRPS.findIndex(g => g[0] === x.G.k) - ACC_GRPS.findIndex(g => g[0] === y.G.k))
                   || ((y.active ? 1 : 0) - (x.active ? 1 : 0))
                   || String(x.n).localeCompare(String(y.n), 'fa'));
    const cntL = {}; U.forEach(u => { if(!u.ct) cntL[u.G.k] = (cntL[u.G.k] || 0) + 1; });
    const nCt = U.filter(u => u.ct).length;
    const nAct = U.filter(u => u.active && !u.ct).length;
    const nInit = U.filter(u => u.pass !== 'own').length;
    
    const PASS_T = {own:'رمز شخصی', init:'رمز موقت (باید عوض شود)', none:'بدون رمز'};
    const isAdm = isAdminUser();
    if((umState.tab === 'perm' || umState.tab === 'db' || umState.tab === 'up' || umState.tab === 'sec') && !isAdm) umState.tab = 'users';
    if(isAdm && (umState.tab === 'match' || umState.tab === 'db')) umState.tab = 'users';
    /* امنیت، محل آپلود و زنجیرهٔ تأیید بخش‌های جدای «مدیریت سامانه» در میز کارند */
    if(umState.tab === 'up' || umState.tab === 'chain' || umState.tab === 'sec') umState.tab = 'users';

    const hero = '<div class="um-hero">'
      + '<div class="um-ht"><span class="um-hic">' + UM_I.users + '</span>'
      +   '<span class="um-htx"><b>مدیریت کاربران</b>'
      +   '<small>' + toFa(U.length) + ' کاربر<i class="um-dot"></i>' + toFa(nAct) + ' فعال'
      +     (pend.length ? '<i class="um-dot"></i><em>' + toFa(pend.length) + ' درخواست تازه</em>' : '') + '</small></span>'
      +   '<button type="button" class="um-addbtn" id="umAddBtn" aria-expanded="' + (umState.add ? 'true' : 'false') + '">'
      +     UM_I.plus + '<span>کاربر تازه</span></button>'
      + '</div>'
      + '<div class="um-kpis">'
      +   '<div class="um-k"><u>کل کاربران</u><b>' + toFa(U.length) + '</b></div>'
      +   '<div class="um-k ok"><u>فعال</u><b>' + toFa(nAct) + '</b></div>'
      +   '<div class="um-k' + (U.length - nAct ? ' bad' : '') + '"><u>غیرفعال</u><b>' + toFa(U.length - nAct) + '</b></div>'
      +   '<div class="um-k' + (nInit ? ' warn' : '') + '"><u>بی‌رمز شخصی</u><b>' + toFa(nInit) + '</b></div>'
      + '</div>'
      + '<div class="um-lvbar" aria-hidden="true">'
      +   ACC_GRPS.filter(g => cntL[g[0]]).map(g =>
            '<i class="lv' + g[2] + '" style="flex:' + cntL[g[0]] + ' 1 0"></i>').join('')
      + '</div>'
      + '<div class="um-lvl">'
      +   ACC_GRPS.filter(g => cntL[g[0]]).map(g =>
            '<button type="button" class="um-lf lv' + g[2] + (umState.f === 'L' + g[0] ? ' on' : '') + '" data-umf="L' + g[0] + '">'
            + '<i></i>' + esc(g[1]) + '<u>' + toFa(cntL[g[0]] || 0) + '</u></button>').join('')
      +   (nCt ? '<button type="button" class="um-lf lvC' + (umState.f === 'ct' ? ' on' : '') + '" data-umf="ct"><i></i>پیمانکار<u>' + toFa(nCt) + '</u></button>' : '')
      + '</div>'
      + '</div>';

    const tabs = '<div class="hr-tabs um-tabs" role="tablist">'
      + '<button type="button" data-umtab="users"' + (umState.tab === 'users' ? ' class="on"' : '') + '>'
      +   UM_I.users + 'کاربران' + (pend.length ? '<i class="bad">' + toFa(pend.length) + '</i>' : '<i>' + toFa(U.length) + '</i>') + '</button>'
      + (isAdm ? '<button type="button" data-umtab="perm"' + (umState.tab === 'perm' ? ' class="on"' : '') + '>'
      +   UM_I.perm + 'دسترسی‌ها</button>' : '')
      /* تطبیق نام‌ها و پایگاه داده به زبانهٔ «داده و نام‌ها» رفتند */
      /* تطبیق فقط در «مرکز پرونده‌ها ← تطبیق و اصلاح داده‌ها» */
      + '</div>';

    /* ادمین می‌تواند خودش کاربر بسازد، بی‌آنکه طرف درخواست حساب بدهد.
       برای کاربر تازه یک رمز موقت تصادفی ساخته و فقط یک بار به ادمین نشان داده می‌شود. */
    const addForm = '<div class="um-new u-new"' + (umState.add ? '' : ' hidden') + '>'
      + '<div class="um-new-h"><b>افزودن کاربر تازه</b><small>یک رمز موقت ساخته می‌شود که فقط همان لحظه به شما نشان داده می‌شود؛ کاربر بار اول عوضش می‌کند.</small></div>'
      + '<div class="um-grid">'
      +   '<div class="um-nameset um-f-name">'
      +     '<div class="field um-f um-f-ttl"><label>عنوان</label><select class="u-ttl">' + UM_TITLES.map(t => '<option value="' + esc(t) + '">' + esc(t || 'بدون عنوان') + '</option>').join('') + '</select></div>'
      +     '<div class="field um-f"><label>نام</label><input type="text" class="u-fn" autocomplete="off" placeholder="مثلاً رضا"></div>'
      +     '<div class="field um-f"><label>نام خانوادگی</label><input type="text" class="u-ln" autocomplete="off" placeholder="مثلاً مرادی"></div>'
      +     '<input type="hidden" id="unName" class="u-name">'
      +   '</div>'
      +   '<div class="field um-f"><label for="unRole">سمت</label>' + roleSel('', 'unRole').replace(' class="u-role"', '') + '</div>'
      +   '<div class="field um-f"><label for="unLvl">نوع دسترسی</label>' + lvlSel(3, 'unLvl', false, true).replace(' class="u-level"', '') + '</div>'
      + '</div>'
      + '<div class="um-new-f">'
      +   '<span class="lvl-now" id="unNote"></span>'
      +   '<button type="button" class="mini" id="umAddCancel">انصراف</button>'
      +   '<button type="button" class="mini go" id="unAdd">' + UM_I.plus + 'افزودن کاربر</button>'
      + '</div></div>';

    const pendHtml = pend.length ? '<div class="um-sec warn"><b>در انتظار تأیید</b><u>' + toFa(pend.length) + '</u></div>'
      + pend.map(p =>
          '<div class="um-row um-pend is-open" data-user-row="' + esc(p.name) + '">'
          + '<div class="um-h">' + umAva(p.name)
          +   '<span class="um-nm"><b>' + esc(p.name) + '</b><small>' + esc(p.role || 'بدون سمت') + '</small></span>'
          +   '<span class="um-chip warn">درخواست تازه</span></div>'
          + (window.idPendHtml ? window.idPendHtml(p.name) : '')
          + '<div class="um-b"><div class="um-grid">'
          +   '<div class="field um-f"><label>سمت</label>' + roleSel(p.role || '') + '</div>'
          +   '<div class="field um-f"><label>نوع دسترسی</label>' + lvlSel(3, '', false, true) + '</div>'
          + '</div><div class="um-acts">'
          +   '<button type="button" class="mini go" data-u-approve="' + esc(p.name) + '">' + UM_I.save + 'تأیید و فعال‌سازی</button>'
          +   '<button type="button" class="mini danger um-push" data-u-reject="' + esc(p.name) + '">رد درخواست</button>'
          + '</div></div></div>').join('') : '';

    const rowHtml = u => {
      const n = u.n, open = umState.open.has(nameKey(n));
      return '<div class="um-row lv' + (u.ct ? 'C' : u.G.c) + (u.active ? '' : ' off') + (open ? ' is-open' : '') + '" data-user-row="' + esc(n) + '"'
        + ' data-umq="' + esc((n + ' ' + u.role + ' ' + (u.ct ? 'پیمانکار' : u.G.t)).toLowerCase()) + '"'
        + ' data-uml="' + (u.ct ? 'C' : u.G.k) + '" data-umc="' + (u.ct ? '1' : '0') + '" data-uma="' + (u.active ? '1' : '0') + '">'
        + '<button type="button" class="um-h" data-umrow="1" aria-expanded="' + (open ? 'true' : 'false') + '">'
        +   umAva(n)
        +   '<span class="um-nm"><b>' + esc(n) + '</b><small>' + (u.ct ? 'پروندهٔ پیمانکار · کاربر سامانه نیست' : esc(u.role || 'بدون سمت')) + '</small></span>'
        +   '<span class="um-tags">'
        +     (u.ct ? '<span class="um-lv lvC">پیمانکار</span>' : '<span class="um-lv lv' + u.G.c + '">' + esc(u.G.t) + '</span>')
        +     (u.active ? '' : '<span class="um-chip bad">غیرفعال</span>')
        +     (function(){ const sp = staffOf(n); return sp && sp.to && !staffGone(n) ? '<span class="um-chip warn">تا ' + esc(toFa(sp.to)) + '</span>' : sp && sp.to ? '<span class="um-chip mute">پایان همکاری</span>' : ''; })()
        +     (u.pass !== 'own' && !u.ct ? '<span class="um-chip' + (u.pass === 'none' ? ' mute' : ' warn') + '">' + PASS_T[u.pass] + '</span>' : '')
        +   '</span>'
        +   '<span class="um-chev">' + UM_I.chev + '</span>'
        + '</button>'
        + '<div class="um-b">'
        +   '<div class="um-grid">'
        +     (u.ct || isAdminName(n) ? ''
              : (function(){
                  const sp = umSplitName(n);
                  return '<div class="um-nameset">'
                    + '<div class="field um-f um-f-ttl"><label>عنوان</label><select class="u-ttl">'
                    +   UM_TITLES.map(t => '<option value="' + esc(t) + '"' + (t === sp.t ? ' selected' : '') + '>' + esc(t || 'بدون عنوان') + '</option>').join('')
                    + '</select></div>'
                    + '<div class="field um-f"><label>نام</label><input type="text" class="u-fn" value="' + esc(sp.f) + '" autocomplete="off" placeholder="مثلاً رضا"></div>'
                    + '<div class="field um-f"><label>نام خانوادگی</label><input type="text" class="u-ln" value="' + esc(sp.l) + '" autocomplete="off" placeholder="مثلاً مرادی"></div>'
                    + '<input type="hidden" class="u-name" value="' + esc(n) + '" data-orig="' + esc(n) + '">'
                    + '</div>';
                })())
        +     '<div class="field um-f"><label>سمت</label>' + roleSel(u.role) + '</div>'
        +     '<div class="field um-f"><label>نوع دسترسی</label>' + lvlSel(u.L, '', isAdminName(n), u.ct ? null : n) + '</div>'
        +   '</div>'
        +   (u.ct ? '<div class="um-ctnote">این نام پیمانکار است و فقط برای عکس/پرونده در فهرست آمده. اگر باید کاربر سامانه شود، سمت بدهید و ذخیره کنید.'
              + ' <button type="button" class="mini" data-hrprof="' + esc(n) + '">کارت پیمانکار</button></div>' : '')
        +   (u.ct ? '' : umOrgHtml(n)) + (u.ct ? '' : (window.prfInfoHtml ? window.prfInfoHtml(n, 'um-prfi') : ''))
        +   '<div class="um-lvnote lvl-now">' + esc(accNote(u.n, u.L)) + '</div>'
        +   '<div class="um-meta"><span>' + UM_I.key + PASS_T[u.pass] + '</span>'
        +     '<span class="' + (u.active ? 'ok' : 'bad') + '"><i></i>' + (u.active ? 'حساب فعال' : 'حساب غیرفعال') + '</span></div>'
        +   (u.ct ? '' : '<div class="um-pass"><b>' + UM_I.key + 'رمز ورود</b>'
              + '<div class="um-pass-row"><input type="password" class="u-pass" placeholder="رمز تازه (حداقل ۸ نویسه)" autocomplete="new-password">'
              + '<label class="um-chk"><input type="checkbox" class="u-pass-must" checked><span>بار اول خودش عوض کند</span></label>'
              + '<button type="button" class="mini go" data-u-setpass="' + esc(n) + '">تعیین رمز</button></div>'
              + '<small>وضعیت فعلی: ' + PASS_T[u.pass] + ' · «بازنشانی» یک رمز موقت تازه می‌سازد.</small></div>')
        +   (u.ct || isAdminName(n) ? '' : (function(){
              const sp = staffOf(n) || {}, gone = staffGone(n);
              return '<div class="um-span' + (gone ? ' gone' : sp.to ? ' ends' : '') + '"><b>' + UM_I.cal + 'دورهٔ همکاری</b>'
                + '<div class="um-span-r"><label class="field"><span>از</span><input type="text" class="date-in u-sp-from" inputmode="numeric" placeholder="تاریخ شروع" value="' + esc(sp.from ? toFa(sp.from) : '') + '"></label>'
                + '<label class="field"><span>تا</span><input type="text" class="date-in u-sp-to" inputmode="numeric" placeholder="ادامه دارد" value="' + esc(sp.to ? toFa(sp.to) : '') + '"></label>'
                + '<button type="button" class="mini" data-u-span="' + esc(n) + '">ثبت دوره</button></div>'
                + '<small>' + (gone ? 'همکاری در ' + esc(toFa(sp.to)) + ' تمام شده؛ در فهرست‌ها و انتخاب‌گرها نمی‌آید و سوابقش سر جایش است.'
                    : sp.to ? 'همکاری تا ' + esc(toFa(sp.to)) + '؛ بعد از آن خودکار از فهرست‌ها برداشته می‌شود.'
                    : 'بدون تاریخ پایان. برای کسی که می‌رود «پایان همکاری» را بزنید تا کارهای بازش به نفر دیگری سپرده شود.') + '</small>'
                + '</div>';
            })())
        +   '<div class="um-acts">'
        +     '<button type="button" class="mini go um-save" data-u-save="' + esc(n) + '" disabled>' + UM_I.save + 'ذخیرهٔ تغییرات</button>'
        +     '<button type="button" class="mini" data-u-reset="' + esc(n) + '">' + UM_I.key + 'بازنشانی رمز</button>'
        +     '<button type="button" class="mini' + (u.active ? ' warnb' : ' go') + '" data-u-toggle="' + esc(n) + '">' + UM_I.power
        +       (u.active ? 'غیرفعال کردن' : 'فعال کردن') + '</button>'
        +     (isAdminName(n) || u.ct ? '' : '<button type="button" class="mini warnb" data-u-leave="' + esc(n) + '">' + UM_I.out + 'پایان همکاری و سپردن کارها</button>')
        +     (isAdminName(n) ? '' :
              '<button type="button" class="mini danger um-push" data-u-del="' + esc(n) + '">' + UM_I.trash + 'حذف</button>')
        +   '</div>'
        + '</div></div>';
    };

    const tools = '<div class="um-tools"><button type="button" class="mini" data-idrev="1" title="حساب‌های تکراری و نام‌های ثبت‌شده‌ای که یک نفرند">تطبیق افراد</button>'
      + '<label class="um-q">' + UM_I.search
      +   '<input type="search" id="umQ" placeholder="جست‌وجوی نام یا سمت…" value="' + esc(umState.q) + '" autocomplete="off"></label>'
      + '<span class="um-seg">'
      +   [['all','همه'],['on','فعال'],['off','غیرفعال']].map(x =>
            '<button type="button" data-umf="' + x[0] + '"' + (umState.f === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>').join('')
      + '</span></div>';

    box.innerHTML = '<div class="um2">' + hero + tabs
      + '<div class="um-pane' + (umState.tab === 'users' ? ' on' : '') + '" data-umpane="users">'
      +   addForm + pendHtml + (function(){
            /* حساب تازه تا وقتی کارهای مانده‌اش (سمت، عکس، تغییر رمز موقت، عضویت پروژه) انجام نشده در این صف می‌ماند */
            const L = U.filter(u => !u.ct && u.active && !isAdminName(u.n)).map(u => { const miss = [];
              if(!String(u.role || '').trim()) miss.push('تعیین سمت');
              if(u.pass && u.pass !== 'own') miss.push('تغییر رمز موقت');
              try{ if(!avatarOf(u.n)) miss.push('عکس پروفایل'); }catch(e){}
              try{ if(window.pjMine && typeof pjMemberOf === 'function' && !pjMemberOf(u.n)) miss.push('عضویت پروژه'); }catch(e){}
              return {u, miss}; }).filter(x => x.miss.length && (x.miss.indexOf('تعیین سمت') !== -1 || x.miss.indexOf('تغییر رمز موقت') !== -1));
            if(!L.length) return '';
            return '<div class="um-sec warn"><b>حساب‌های تازه · کارهای مانده</b><u>' + toFa(L.length) + '</u></div><div class="um-todo">'
              + L.map(x => '<button type="button" class="um-td" data-umtodo="' + esc(x.u.n) + '">' + umAva(x.u.n) + '<span><b>' + esc(x.u.n) + '</b><small>'
                + x.miss.map(m => '<i>' + m + '</i>').join('') + '</small></span><em>تکمیل</em></button>').join('') + '</div>';
          })() + tools
      +   '<div class="um-list" id="umList">' + U.map(rowHtml).join('') + '</div>'
      +   '<div class="um-none" id="umNone" hidden>کاربری با این جست‌وجو پیدا نشد.</div>'
      + '</div>'
      + (isAdm ? '<div class="um-pane' + (umState.tab === 'perm' ? ' on' : '') + '" data-umpane="perm">' + permPanelHtml() + '</div>' : '')
      + (!isAdm ? '<div class="um-pane' + (umState.tab === 'match' ? ' on' : '') + '" data-umpane="match">' + ctrPanelHtml() + '</div>' : '')
      + '</div>';
    umApplyFilter(box);
    try{ if(document.getElementById('dataCenter')) renderDataCenter(); }catch(e){}

    try{ ensureMatchList(); }catch(e){}
    /* فهرست کامل نام‌ها در پس‌زمینه می‌آید و بعد کادرها تازه می‌شوند */
    try{
      if(!mtAllRows) mtLoadAllNames().then(() => { try{ ensureMatchList(); }catch(e){} });
    }catch(e){}
    function umMarkDirty(row){
      const sv = row && row.querySelector('.um-save');
      if(!sv) return;
      const nm = row.querySelector('.u-name');
      const dirty = Array.from(row.querySelectorAll('.u-role, .u-level'))
        .some(x => x.value !== (Array.from(x.options).find(o => o.defaultSelected) || x.options[0] || {}).value)
        || !!(nm && nm.value.trim() && nm.value.trim() !== nm.dataset.orig);
      sv.disabled = !dirty;
      row.classList.toggle('dirty', dirty);
    }
    if(box.dataset.wired !== '1'){
    box.dataset.wired = '1';
    box.addEventListener('input', e => {
      if(e.target.id === 'umQ'){ umState.q = e.target.value; umApplyFilter(box); return; }
      if(e.target.classList.contains('u-name')) umMarkDirty(e.target.closest('.um-row'));
    });
    /* دکمهٔ ذخیره فقط وقتی چیزی عوض شده روشن می‌شود */
    box.addEventListener('change', e => {
      const sel = e.target.closest('.um-row .u-role, .um-row .u-level');
      if(!sel) return;
      const row = sel.closest('.um-row');
      umMarkDirty(row);
      if(sel.classList.contains('u-level')){
        const nt = row.querySelector('.um-lvnote');
        if(nt) nt.textContent = window.accNoteSel(row.dataset.userRow, sel);
      }
      /* سمت تازه: توضیح دسترسی همان لحظه (دسترسی از سمت می‌آید، سطح جدایی نیست) */
      if(sel.classList.contains('u-role')){ const nt = row.querySelector('.lvl-now'), lv = row.querySelector('.u-level');
        if(nt && lv && window.accKindOf(lv.value) === 3){ const t = sel.value ? posTierOf(sel.value) : 0; nt.textContent = sel.value ? 'دسترسی از سمت «' + sel.value + '» و جایگاهش در چارت' + (LEVEL_DEF[t] ? ' (الگوی پایه: ' + LEVEL_DEF[t].n + ')' : '') + '.' : 'بدون سمت: فقط دسترسی پایهٔ اعضا.'; } }
      if(sel.classList.contains('u-level')) sel.dataset.man = '1';
    });
    const umClick = async e => {
      const ls = e.target.closest('[data-ulvsug]');
      if(ls){ const row = ls.closest('.um-row'), lv = row && row.querySelector('.u-level'); if(lv){ lv.value = ls.dataset.ulvsug; lv.dispatchEvent(new Event('change', {bubbles: true})); } ls.parentElement.innerHTML = ''; return; }
      /* از کارت کاربر به دسترسی‌های همان نفر یا همان سمت */
      const upm = e.target.closest('[data-umperm], [data-umpos]');
      if(upm){ try{ if(upm.dataset.umperm){ pcState.tab = 'us'; pcState.who = upm.dataset.umperm; pcState.q = ''; } else { pcState.tab = 'rl'; pcState.rlv = ''; og.sel = upm.dataset.umpos; } }catch(er){}
        const tb = box.querySelector('[data-umtab="perm"]'); if(tb){ tb.click(); try{ permRepaint(); }catch(er){} const pn = box.querySelector('[data-umpane="perm"]'); if(pn) pn.scrollIntoView({block: 'start'}); } return; }
      const ut = e.target.closest('[data-umtab]');
      if(ut){
        umState.tab = ut.dataset.umtab;
        box.querySelectorAll('[data-umtab]').forEach(b => b.classList.toggle('on', b === ut));
        box.querySelectorAll('[data-umpane]').forEach(p => p.classList.toggle('on', p.dataset.umpane === umState.tab));
        return;
      }
      const uf = e.target.closest('[data-umf]');
      if(uf){
        const f = uf.dataset.umf;
        umState.f = (umState.f === f && f !== 'all') ? 'all' : f;
        box.querySelectorAll('[data-umf]').forEach(b => b.classList.toggle('on', b.dataset.umf === umState.f));
        if(umState.tab !== 'users'){
          umState.tab = 'users';
          box.querySelectorAll('[data-umtab]').forEach(b => b.classList.toggle('on', b.dataset.umtab === 'users'));
          box.querySelectorAll('[data-umpane]').forEach(p => p.classList.toggle('on', p.dataset.umpane === 'users'));
        }
        umApplyFilter(box);
        return;
      }
      const uh = e.target.closest('[data-umrow]');
      if(uh){
        const row = uh.closest('.um-row');
        const k = nameKey(row.dataset.userRow || '');
        const on = !row.classList.contains('is-open');
        row.classList.toggle('is-open', on);
        uh.setAttribute('aria-expanded', on ? 'true' : 'false');
        if(on) umState.open.add(k); else umState.open.delete(k);
        return;
      }
      if(e.target.closest('#umAddBtn, #umAddCancel')){
        umState.add = e.target.closest('#umAddCancel') ? false : !umState.add;
        const fm = box.querySelector('.um-new');
        const ab = box.querySelector('#umAddBtn');
        if(fm) fm.hidden = !umState.add;
        if(ab) ab.setAttribute('aria-expanded', umState.add ? 'true' : 'false');
        if(umState.add){
          if(umState.tab !== 'users'){
            const tb = box.querySelector('[data-umtab="users"]'); if(tb) tb.click();
          }
          const nm = box.querySelector('#unName'); if(nm) nm.focus();
        }
        return;
      }
      // افزودن کاربر تازه توسط ادمین
      if(e.target.closest('#unAdd')){
        const bt = e.target.closest('#unAdd');
        const nm = String((document.getElementById('unName') || {}).value || '').trim();
        const rl = String((document.getElementById('unRole') || {}).value || '').trim();
        const lvSel = document.getElementById('unLvl'), lv = lvSel ? window.accLvOf(lvSel) : 3;
        if(lvSel && /^x:/.test(lvSel.value)){ const pk = lvSel.closest('.lv-selw') && lvSel.closest('.lv-selw').parentElement.querySelector(':scope > .acx .acx-co'); if(!pk || !pk.value || pk.value === '__new'){ showDialog('warn', 'تیم بیرونی', 'تیم بیرونی این شخص را انتخاب کنید.'); return; } }
        const note = document.getElementById('unNote');
        if(nm.length < 3){
          if(note){ note.style.color = 'var(--alert)'; note.textContent = 'نام کامل را بنویسید.'; }
          return;
        }
        if(peopleRows.some(p => nameKey(p.name) === nameKey(nm))){
          if(note){ note.style.color = 'var(--alert)'; note.textContent = 'این نام از قبل هست.'; }
          return;
        }
        bt.disabled = true;
        try{
          await savePerson(nm, {role: rl || null, pending:false, active:true, must_change:true});
          try{ await savePerson(nm, {level: lv}); }catch(e2){}
          try{ if(lvSel) await window.accApply(nm, lvSel); }catch(e2){ showDialog('warn', 'تیم بیرونی', friendlyErr(e2)); }
          const dl = document.getElementById('engineerList');
          if(dl && !Array.from(dl.options).some(o => o.value === nm)){
            const o = document.createElement('option'); o.value = nm; dl.appendChild(o);
          }
          clearNetCache();
          umState.add = false;
          umState.open.add(nameKey(nm));
          await loadPeople();
          await renderAdminPanel();
          await pmShowTempPass(nm, 'کاربر ساخته شد');
        }catch(err){
          showDialog('err','ساخته نشد', friendlyErr(err));
        }
        bt.disabled = false;
        return;
      }
      // تصمیم ادمین دربارهٔ تطبیق نام‌ها
      const mt = e.target.closest('[data-mt-yes],[data-mt-no]');
      if(mt){
        saveLink(mt.dataset.a, mt.dataset.b, mt.dataset.mtYes != null);
        await renderAdminPanel();
        return;
      }
      // برگرداندن تصمیم قبلی
      // تیک دسترسی
      const pt = e.target.closest('[data-pm-k]');
      if(pt){
        const k = pt.dataset.pmK, L = parseInt(pt.dataset.pmL, 10);
        const cur = permLevelsOf(k).slice();
        const i2 = cur.indexOf(L);
        if(i2 === -1) cur.push(L); else cur.splice(i2, 1);
        pt.classList.toggle('on', i2 === -1);
        try{
          await permSave(k, cur);
          try{ syncTabs(); syncKindCaps(); syncWriteCaps(); }catch(e4){}
        }
        catch(err){
          pt.classList.toggle('on', i2 !== -1);
          showDialog('err','ذخیره نشد', friendlyErr(err));
        }
        return;
      }
      if(e.target.closest('#pmReset')){
        if(!await askConfirm('بازگرداندن الگوهای پایه', 'تغییرهای الگوهای پایه پاک و پیش‌فرض سامانه برمی‌گردد. سمت‌ها و استثنای افراد دست نمی‌خورند.', 'بازگرداندن')) return;
        try{ await permReset(); await renderAdminPanel(); }
        catch(err){ showDialog('err','انجام نشد', friendlyErr(err)); }
        return;
      }
      // ادغام یک خوشهٔ نام
      const nm2 = e.target.closest('[data-na-merge]');
      if(nm2){
        const card = nm2.closest('.na-grp');
        const keep = card.querySelector('input[type=radio]:checked');
        if(!keep) return;
        const to = keep.value;
        const others = Array.from(card.querySelectorAll('input[type=radio]'))
          .map(x => x.value).filter(v => v !== to);
        if(!others.length) return;
        const okGo = await askConfirm('یکسان‌سازی نام',
          'این نام‌ها به «' + to + '» تغییر کنند؟\n\n' + others.join('\n')
          + '\n\nاین کار برگشت‌پذیر نیست.', 'تغییر بده');
        if(!okGo) return;
        const lbl0 = nm2.textContent;
        nm2.disabled = true; nm2.textContent = 'در حال یکسان‌سازی…';
        let tot = 0; const bad = [];
        for(const o of others){
          try{
            const r = await renameEverywhere(o, to);
            tot += r.n;
            (r.errs || []).forEach(x => bad.push(x));
          }catch(e2){ bad.push(o + ': ' + friendlyErr(e2)); }
        }
        nm2.disabled = false; nm2.textContent = lbl0;
        if(tot)
          showDialog('ok','یکسان شد',
            toFa(tot) + ' ردیف به نام «' + to + '» تغییر کرد.'
            + (bad.length ? '\n\n' + bad.join('\n') : ''));
        else
          showDialog('warn','چیزی تغییر نکرد',
            'ردیفی با این نام‌ها در پایگاه‌داده پیدا نشد.'
            + (bad.length ? '\n\n' + bad.join('\n')
                          : '\n\nشاید پیش‌تر یکسان شده‌اند.'));
        await renderAdminPanel();
        return;
      }
      const ns2 = e.target.closest('[data-na-skip]');
      if(ns2){
        const c = ns2.closest('.na-grp');
        if(c){
          /* تصمیم ثبت می‌شود تا دفعهٔ بعد دوباره پیشنهاد نشود */
          const nms = Array.from(c.querySelectorAll('input[type=radio]')).map(x => x.value);
          for(let i3 = 1; i3 < nms.length; i3++){
            try{ saveLink(nms[0], nms[i3], false); }catch(e3){}
          }
          try{ await commitDecisions(); }catch(e3){}
          c.remove();
        }
        return;
      }

      // تفکیک یک تخصص از نامی که چند نفرِ هم‌نام دارد
      const sp2 = e.target.closest('[data-na-split]');
      if(sp2){
        const card = sp2.closest('.na-multi');
        const from = card.dataset.name || '';
        const sk = sp2.dataset.sk || '';
        const inp = card.querySelector('.na-new[data-sk="' + CSS.escape(sk) + '"]');
        const to = inp ? String(inp.value || '').trim() : '';
        if(!from || !sk || !to) return;
        const okGo2 = await askConfirm('جدا کردن هم‌نام‌ها',
          'ردیف‌های «' + from + '» با تخصص «' + sk + '» به نام «' + to
          + '» تغییر کنند؟\n\nاین کار برگشت‌پذیر نیست.', 'جدا کن');
        if(!okGo2) return;
        const lbl2 = sp2.textContent;
        sp2.disabled = true; sp2.textContent = 'در حال جدا کردن…';
        try{
          const r = await renameBySkill(from, sk, to);
          sp2.disabled = false; sp2.textContent = lbl2;
          if(r.n){
            showDialog('ok','جدا شد', toFa(r.n) + ' ردیف به «' + to + '» تغییر کرد.');
            await renderAdminPanel();
          }else{
            showDialog('warn','چیزی تغییر نکرد',
              'ردیفی با نام «' + from + '» و تخصص «' + sk + '» پیدا نشد.'
              + ((r.errs || []).length ? '\n\n' + r.errs.join('\n') : ''));
          }
        }catch(err){
          sp2.disabled = false; sp2.textContent = lbl2;
          showDialog('err','جدا نشد', friendlyErr(err));
        }
        return;
      }

      // جایگزینی واقعی نام در کل پایگاه‌داده
      const mr = e.target.closest('[data-mt-rename]');
      if(mr){
        const A = mr.dataset.a || '', B = mr.dataset.b || '';
        if(!A || !B) return;
        const okGo3 = await askConfirm('جایگزینی نام',
          'نام «' + A + '» در همهٔ گزارش‌ها، اسناد اداری و فهرست‌ها به «' + B
          + '» عوض شود؟\n\nاین کار برگشت‌پذیر نیست.', 'جایگزین کن');
        if(!okGo3) return;
        const lbl3 = mr.textContent;
        mr.disabled = true; mr.textContent = 'در حال جایگزینی…';
        try{
          const res = await renameEverywhere(A, B);
          mr.disabled = false; mr.textContent = lbl3;
          /* تصمیم تطبیق دیگر لازم نیست: نام قدیمی وجود ندارد */
          try{ dropLink(A, B); }catch(e2){}
          showDialog('ok', 'جایگزین شد',
            res.n ? (toFa(res.n) + ' ردیف از «' + A + '» به «' + B + '» تغییر کرد.'
                     + (res.errs.length ? '\n\n' + res.errs.join('\n') : ''))
                  : ('ردیفی با نام «' + A + '» پیدا نشد؛ احتمالاً پیش‌تر عوض شده است.'));
          await renderAdminPanel();
        }catch(err){
          mr.disabled = false; mr.textContent = lbl3;
          showDialog('err','جایگزین نشد', friendlyErr(err));
        }
        return;
      }
      const mf = e.target.closest('[data-mt-flip]');
      if(mf){
        saveLink(mf.dataset.a, mf.dataset.b, mf.dataset.same !== '1');
        await renderAdminPanel();
        return;
      }
      // حذف کامل تصمیم
      const md = e.target.closest('[data-mt-drop]');
      if(md){
        dropLink(md.dataset.a, md.dataset.b);
        await renderAdminPanel();
        return;
      }
      /* انتخاب دستی روی همان ردیف در انتظار */
      const rw = e.target.closest('[data-mt-rowyes],[data-mt-rowno]');
      if(rw){
        const from = rw.dataset.mtRowyes || rw.dataset.mtRowno;
        const inp = document.getElementById('mtRow_' + encodeURIComponent(from));
        const to = inp ? inp.value.trim() : '';
        if(!to){
          showDialog('warn','نام انتخاب نشده','نام طرف قرارداد را در کادر بنویسید یا از فهرست انتخاب کنید.');
          return;
        }
        if(nameKey(to) === nameKey(from)){
          showDialog('warn','دو نام یکی است','این همان نام است؛ تطبیق لازم نیست.');
          return;
        }
        saveLink(from, to, rw.dataset.mtRowyes != null);
        await renderAdminPanel();
        return;
      }
      // تطبیق دستی
      const mm = e.target.closest('[data-mt-man]');
      if(mm){
        /* نام به‌همراه تخصصِ انتخاب‌شده، تا هم‌نام‌ها جدا تطبیق بخورند */
        const a = mtFullName('A');
        const b = mtFullName('B');
        if(!a || !b || nameKey(a) === nameKey(b)){
          showDialog('warn','دو نام لازم است','دو نام متفاوت را از فهرست انتخاب کنید.');
          return;
        }
        saveLink(a, b, mm.dataset.mtMan === '1');
        await renderAdminPanel();
        return;
      }
      // جدا یا یکی کردن «نام + تخصص»
      const sp = e.target.closest('[data-sp-set]');
      if(sp){
        setSplit(sp.dataset.n, sp.dataset.s, sp.dataset.spSet === '1');
        await renderAdminPanel();
        return;
      }
      // ثبت نهایی تغییرها
      const cmt = e.target.closest('[data-mt-commit]');
      if(cmt){
        cmt.disabled = true; cmt.textContent = 'در حال ثبت…';
        const n = await commitDecisions();
        await renderAdminPanel();
        showDialog('ok','ثبت شد',
          toFa(n) + ' تغییر ذخیره شد. از این پس روی همهٔ دستگاه‌ها اعمال می‌شود.');
        return;
      }
      // انصراف از تغییرهای ثبت‌نشده
      const rvt = e.target.closest('[data-mt-revert]');
      if(rvt){
        revertDecisions();
        await renderAdminPanel();
        return;
      }
      const save = e.target.closest('[data-u-save]');
      const lvlBtn = e.target.closest('[data-u-lvl]');
      const reset = e.target.closest('[data-u-reset]');
      const tog = e.target.closest('[data-u-toggle]');
      const app = e.target.closest('[data-u-approve]');
      const rej = e.target.closest('[data-u-reject]');
      const del = e.target.closest('[data-u-del]');
      if(!save && !lvlBtn && !reset && !tog && !app && !rej && !del) return;

      const btn = save || lvlBtn || reset || tog || app || rej || del;
      const name = btn.dataset.uSave || btn.dataset.uLvl || btn.dataset.uReset || btn.dataset.uToggle
                 || btn.dataset.uApprove || btn.dataset.uReject || btn.dataset.uDel;
      const host = btn.closest('[data-user-row]');
      btn.disabled = true;

      try{
        if(save){
          const nmIn = host.querySelector('.u-name');
          const newName = nmIn ? nmIn.value.replace(/\s+/g, ' ').trim() : name;
          let name2 = name;
          if(newName && newName !== name){
            if((peopleRows || []).some(p => nameKey(p.name) === nameKey(newName) && nameKey(p.name) !== nameKey(name))){
              showDialog('warn','این نام هست','کاربری با نام «' + newName + '» از قبل وجود دارد.');
              return;
            }
            const okR = await askConfirm('تغییر نام',
              'نام «' + name + '» به «' + newName + '» عوض شود؟\n\n'
              + 'نام در همهٔ گزارش‌ها، فعالیت‌ها، اسناد دفتر فنی، پیام‌ها و گزارش کارگری هم عوض می‌شود. رمز و عکس سر جایش می‌ماند.',
              'تغییر نام');
            if(!okR) return;
            const rr = await renamePerson(name, newName);
            name2 = newName;
            if(rr.errs.length) showDialog('warn','بخشی عوض نشد', rr.errs.join('\n'));
          }
          const sel = host.querySelector('.u-role');
          const lvl = host.querySelector('.u-level');
          const patch = {role: sel ? sel.value : null};
          if(lvl) patch.level = window.accLvOf(lvl);
          try{ if(lvl) await window.accApply(name2, lvl); }catch(ea){ showDialog('warn', 'تیم بیرونی', friendlyErr(ea)); return; }
          try{
            await savePerson(name2, patch);
          }catch(e1){
            // اگر ستون سطح دسترسی هنوز ساخته نشده باشد
            delete patch.level;
            await savePerson(name2, patch);
          }
          try{ if(patch.role && window.ctrRoleFromUser) await window.ctrRoleFromUser(name2, patch.role); }catch(e3){}
          if(lvl && patch.level == null){
            showDialog('warn','نوع دسترسی ذخیره نشد',
              'سمت ثبت شد ولی ستون «level» در جدول people وجود ندارد. فایل SQL را اجرا کنید.');
            await loadPeople(); renderAdminPanel();
            return;
          }
          showDialog('ok','ثبت شد', (name2 !== name ? 'نام به «' + name2 + '» عوض شد و ' : '')
            + 'سمت و نوع دسترسی ' + name2 + ' به‌روزرسانی شد.');
          await loadPeople();
          try{ if(name2 !== name) renderAdminPanel(); }catch(e3){}
        }
        if(lvlBtn){
          const lvl = host.querySelector('.u-level');
          const L = lvl ? window.accLvOf(lvl) : 3;
          try{ if(lvl) await window.accApply(name, lvl); }catch(ea){ showDialog('warn', 'تیم بیرونی', friendlyErr(ea)); return; }
          try{
            await savePerson(name, {level: L});
            showDialog('ok','نوع دسترسی ثبت شد',
              accNote(name, L));
          }catch(e2){
            showDialog('err','نوع دسترسی ذخیره نشد',
              'ستون «level» در جدول people وجود ندارد. فایل SQL را در Supabase اجرا کنید.');
          }
          await loadPeople();
        }
        if(reset){
          if(confirm('برای ' + name + ' یک رمز موقت تازه ساخته شود؟ رمز فعلی‌اش از کار می‌افتد.')){
            const r = await authRpc('admin_reset_pass', {p_name: name});
            if(r && r.ok === true) pmTempDialog(name, r.temp, 'رمز بازنشانی شد');
            else showDialog('err','بازنشانی نشد', (r && r.reason === 'denied') ? 'نشست ادمین شما روی سرور شناخته نشد. یک بار خارج و دوباره وارد شوید.' : 'سرور پاسخ نداد. اگر به‌روزرسانی امنیتی پایگاه‌داده اجرا نشده، اول آن را اجرا کنید.');
          }
        }
        if(tog){
          const row = personRow(name) || {};
          const next = !(row.active !== false);
          await savePerson(name, {active: next});
          showDialog('ok','انجام شد', name + (next ? ' فعال شد.' : ' غیرفعال شد.'));
        }
        if(app){
          const rowEl = app.closest('[data-user-row]');
          const rl2 = rowEl ? String((rowEl.querySelector('.u-role') || {}).value || '').trim() : '';
          const lvS = rowEl ? rowEl.querySelector('.u-level') : null, lv2 = lvS ? window.accLvOf(lvS) : NaN;
          try{ if(lvS) await window.accApply(name, lvS); }catch(ea){ showDialog('warn', 'تیم بیرونی', friendlyErr(ea)); return; }
          await savePerson(name, {pending:false, active:true, must_change:false,
            role: rl2 || null});
          if(lv2 >= 1 && lv2 <= 6){ try{ await savePerson(name, {level: lv2}); }catch(e3){} }
          // نام تازه به فهرست ورود هم اضافه شود
          const dl = document.getElementById('engineerList');
          if(dl && !Array.from(dl.options).some(o => o.value === name)){
            const o = document.createElement('option'); o.value = name; dl.appendChild(o);
          }
          showDialog('ok','تأیید شد', name + ' فعال شد و با رمزی که هنگام درخواست گذاشته وارد می‌شود. اگر رمزش را ندارد، «بازنشانی رمز» را بزنید تا رمز موقت بگیرد.');
        }
        if(rej){
          if(confirm('درخواست ' + name + ' رد شود؟')){
            await supaFetch('people?name=eq.' + encodeURIComponent(name), {method:'DELETE'});
            showDialog('ok','رد شد','درخواست ' + name + ' حذف شد.');
          }
        }
        if(del){
          if(confirm('کاربر ' + name + ' حذف شود؟ گزارش‌های ثبت‌شده‌اش باقی می‌مانند.')){
            await supaFetch('people?name=eq.' + encodeURIComponent(name), {method:'DELETE'});
            const dl2 = document.getElementById('engineerList');
            if(dl2) Array.from(dl2.options).forEach(o => { if(o.value === name) o.remove(); });
            showDialog('ok','حذف شد', name + ' از فهرست کاربران حذف شد.');
          }
        }
      }catch(err){
        showDialog('err','انجام نشد', friendlyErr(err));
      }
      await renderAdminPanel();
    };
    window.__umClick = umClick;
    box.addEventListener('click', umClick);
    { const dc0 = document.getElementById('dataCenter'); if(dc0 && dc0.dataset.umw !== '1'){ dc0.dataset.umw = '1'; dc0.addEventListener('click', umClick); } };
    }
  }

