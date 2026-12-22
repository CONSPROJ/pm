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
