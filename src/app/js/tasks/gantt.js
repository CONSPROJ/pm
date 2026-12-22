  /* ====== برنامهٔ اجرا (گانت) ======
     سه منبع روی یک خط زمانی: فعالیت‌های سایت، موعدهای دفتر فنی و برنامهٔ
     زمان‌بندی واردشده (MS Project XML، Primavera XER یا CSV). محور زمان
     چپ‌به‌راست است؛ ستون نام‌ها سمت راست ثابت می‌ماند. */
  const GT_KIND = 'برنامه زمانبندی';
  const gt = {src:'site', zoom:'m', grp:'kind', view:'all', adm:true, blk:true, q:'', shut:new Set(), plan:null, planAt:0, busy:false};
  try{ const o = JSON.parse(localStorage.getItem('gtPrefs2') || '{}'); ['src','zoom','grp','view'].forEach(k => { if(o[k] != null) gt[k] = o[k]; }); }catch(e){}
  /* موانع گزارش روزانه فقط وقتی دیده می‌شوند که همان لحظه انتخاب شوند */
  if(gt.view === 'iss') gt.view = 'all';
  gt.more = new Set();
  const gtSave = () => { try{ localStorage.setItem('gtPrefs2', JSON.stringify({src:gt.src, zoom:gt.zoom, grp:gt.grp, view: gt.view === 'iss' ? 'all' : gt.view})); }catch(e){} };
  const GT_DAY = 86400000;
  const gtD0 = d => { const x = new Date(d); x.setHours(0,0,0,0); return x; };
  const gtFa = d => { if(!d) return ''; const j = g2j(d.getFullYear(), d.getMonth() + 1, d.getDate()); return toFa(j[2]) + ' ' + FA_MONTHS[j[1] - 1] + ' ' + toFa(j[0]); };
  const gtFaS = d => { const j = g2j(d.getFullYear(), d.getMonth() + 1, d.getDate()); return j; };
  /* تاریخ شمسی (۱۴۰۵/۰۷/۲۴) یا میلادی (2026-10-16 / 2026-10-16T08:00) */
  function gtParse(v){
    const s = toEn(String(v == null ? '' : v)).trim();
    if(!s) return null;
    let m = s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/);
    if(m){
      const y = +m[1];
      if(y > 1700){ const d = new Date(y, +m[2] - 1, +m[3]); return isNaN(d) ? null : d; }
      try{ return faToDate(m[1] + '/' + m[2] + '/' + m[3]); }catch(e){ return null; }
    }
    m = s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})/);
    if(m){ const d = new Date(+m[3], +m[1] - 1, +m[2]); return isNaN(d) ? null : d; }
    return null;
  }
  /* دسته‌ها: رنگ و نام هر نوع روی گانت */
  const GT_K = {exec:{t:'فعالیت‌های اجرایی', c:'#5aa9d6'}, statement:{t:'صورت وضعیت', c:'#9d8cf2'}, contract:{t:'قرارداد', c:'#e6b34f'},
    letter:{t:'نامه', c:'#3cc6b4'}, minute:{t:'صورتجلسه', c:'#f08fb5'}, design:{t:'اسناد طراحی', c:'#7f9ef7'}, blk:{t:'موانع و مشکلات', c:'#f0705f'}, iss:{t:'موانع گزارش روزانه', c:'#e8833a'}, plan:{t:'برنامه', c:'#5aa9d6'}};
  const GT_ORDER = ['exec','blk','iss','statement','contract','letter','design','minute'];
  /* موانع گزارش روزانه: هر روز دوباره نوشته می‌شوند؛ اینجا مانعِ یکسان (همان شرح،
     پیمانکار و محل) در روزهای پشت سر هم یک نوار از اولین تا آخرین روز می‌شود.
     فاصلهٔ تا ۳ روز (تعطیلی) همان مانع حساب می‌شود. فقط ۱۲۰ روز اخیر. */
  async function gtIssLoad(force){
    if(!force && gt.iss && Date.now() - gt.issAt < 120000) return gt.iss;
    try{
      /* تاریخ‌ها در جدول یکدست نیستند (ارقام فارسی/لاتین، با یا بی صفر)؛
         پس مقایسهٔ متنی روی سرور قابل اعتماد نیست: تازه‌ترین ردیف‌ها را
         می‌گیریم و بازه را همین‌جا با تاریخ واقعی جدا می‌کنیم. */
      const rw = await supaFetch('issues?select=id,date_fa,text,zone,party&order=id.desc&limit=5000') || [];
      const from = gtD0(new Date(Date.now() - 120 * GT_DAY));
      gt.iss = rw.map(x => fromSupa('issues', x)).filter(r => { const d = gtParse(pick(r,F.date) || r.date_fa); return d && d >= from; });
      gt.issAt = Date.now(); gt.issRows = null;
    }catch(e){ gt.iss = gt.iss || []; }
    return gt.iss;
  }
  function gtIssRows(){
    if(gt.issRows && gt.issRowsAt === gt.issAt) return gt.issRows;
    const nk = v => String(v || '').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[\s‌]+/g, ' ').trim().toLowerCase();
    const G = new Map(); let last = null;
    (gt.iss || []).forEach(r => {
      const t = String(pick(r,I.text) || '').trim(); if(!t) return;
      const d = gtParse(pick(r,F.date) || r.date_fa); if(!d) return;
      if(!last || d > last) last = d;
      const who = String(pick(r,I.who) || '').trim(), zone = String(pick(r,I.zone) || '').trim();
      const k = nk(t) + '|' + nk(who) + '|' + nk(zone);
      if(!G.has(k)) G.set(k, {t, who, zone, days: new Set()});
      G.get(k).days.add(gtD0(d).getTime());
    });
    const out = [];
    G.forEach((g, k) => {
      const D = Array.from(g.days).sort((a, b) => a - b); let s0 = D[0], p = D[0], n = 1, run = 0;
      const push = (a, b, cnt) => { run++; const open = last && (gtD0(last) - b) / GT_DAY <= 2;
        out.push({k:'iss', id: 'iss:' + k + ':' + run, t: g.t, s: new Date(a), e: new Date(b), p: 0, cls: open ? 'doing' : 'done', late: false, open,
          days: cnt, sub: [g.who, g.zone].filter(Boolean).join(' · '), who: g.who, floor: g.zone, cat: 'موانع گزارش'}); };
      for(let i = 1; i < D.length; i++){ if((D[i] - p) / GT_DAY <= 3){ p = D[i]; n++; } else { push(s0, p, n); s0 = p = D[i]; n = 1; } }
      push(s0, p, n);
    });
    gt.issRows = out; gt.issRowsAt = gt.issAt;
    return out;
  }
  /* ردیف‌های فعالیت سایت، دفتر فنی و موانع */
  function gtSiteRows(){
    const out = [], today = gtD0(new Date());
    const V = gt.view || 'all', wantExec = V === 'all' || V === 'exec', wantBlk = V === 'all' || V === 'blk', wantAdm = V === 'all' || V === 'adm';
    const tasks = new Map();
    (tasksAll || []).forEach(r => {
      if(!r || r.__adm) return;
      const id = String(pick(r,T.id) || ''); if(!id) return;
      tasks.set(id, r);
      let due = null, st = null; try{ due = taskDue(r); }catch(e){}
      try{ st = faToDate(pick(r,T.start)); }catch(e){}
      if(!due && !st) return;
      if(!st) st = new Date(due.getTime() - 6 * GT_DAY);
      if(!due) due = new Date(st.getTime() + 6 * GT_DAY);
      if(due < st){ const t = st; st = due; due = t; }
      let cls = 'none'; try{ cls = taskStatus(r).cls; }catch(e){}
      let p = cls === 'done' ? 100 : 0; try{ const c = window.tkPctNow ? window.tkPctNow(r, id) : null; if(c != null) p = c; }catch(e){}
      let blkN = 0; try{ blkN = ((tbCache.items.get(id)) || []).filter(b => b.open).length; }catch(e){}
      const late = cls !== 'done' && gtD0(due) < today;
      if(wantExec) out.push({k:'exec', id, t: String(pick(r,T.title) || 'فعالیت'), s: gtD0(st), e: gtD0(due), p, cls, late, blkN,
        who: String(pick(r,T.m1) || ''), floor: String(pick(r,T.floor) || pick(r,T.pos) || '').trim(), cat: String(pick(r,T.cat) || '').trim()});
    });
    if(wantBlk){ try{ tbCache.items.forEach((L, tid) => L.forEach(b => {
      const s0 = gtParse(b.date) || (b.at ? gtD0(new Date(b.at)) : null); if(!s0) return;
      const rv = (b.events || []).filter(ev => ev.type === 'رفع').pop();
      const e0 = b.open ? today : (gtParse(rv && rv.date) || (rv && rv.at ? gtD0(new Date(rv.at)) : today));
      const tr = tasks.get(String(tid));
      if(!b.open && (today - e0) / GT_DAY > 45) return;
      out.push({k:'blk', id: String(tid), bid: b.id, t: (b.kind ? b.kind + ' — ' : '') + (b.text || 'مانع'), s: gtD0(s0), e: gtD0(e0 < s0 ? s0 : e0), p: 0,
        cls: b.open ? 'doing' : 'done', late: false, open: b.open, sub: tr ? String(pick(tr,T.title) || '') : '', who: b.by || '',
        floor: tr ? String(pick(tr,T.floor) || pick(tr,T.pos) || '').trim() : '', cat: 'موانع'});
    })); }catch(e){} }
    if(V === 'iss'){ try{ gtIssRows().forEach(x => out.push(x)); }catch(e){} }
    if(wantAdm) (adminAll || []).forEach(a => {
      const r = a && a.row; if(!r) return;
      const due = gtParse(pick(r,AD.due)); if(!due) return;
      let done = false; try{ done = admDoneState(a.kind, r).cls === 'ok'; }catch(e){}
      const st = gtParse(pick(r,AD.sDate) || pick(r,AD.date)) || due;
      let t = ''; try{ t = (KIND_LABEL[a.kind] || '') + ' ' + (pick(r, AD[ADM_NO_KEYS[a.kind]] || []) || ''); }catch(e){}
      const extra = a.kind === 'design' ? (pick(r,AD.dTitle) || '') : a.kind === 'letter' ? (pick(r,AD.lSubject) || '') : a.kind === 'contract' ? (pick(r,AD.cTitle) || '') : a.kind === 'statement' ? (pick(r,AD.sName) || '') : (pick(r,AD.mText) || '');
      out.push({k:a.kind, id: String(pick(r,AD.id) || ''), t: toFa((t + (extra ? ' — ' + extra : '')).trim()), s: gtD0(st <= due ? st : due), e: gtD0(due),
        p: done ? 100 : 0, cls: done ? 'done' : 'doing', late: !done && gtD0(due) < today, adm: true,
        who: String(pick(r, AD_OWNER[a.kind]) || ''), floor: 'دفتر فنی', cat: KIND_LABEL[a.kind] || 'دفتر فنی'});
    });
    return out;
  }
  /* برنامهٔ واردشده: آخرین فایل ذخیره‌شده */
  async function gtLoadPlan(force){
    if(!force && gt.planAt && Date.now() - gt.planAt < 60000) return gt.plan;
    /* منبع اصلی، برنامهٔ زمان‌بندی خود سامانه (plan.html) است؛ فایل واردشده فقط اگر برنامه‌ای ساخته نشده */
    try{ if(force) TKP.at = 0; await tkPlanLoad(); if(TKP.R && TKP.R.length){ gt.plan = {name: 'برنامهٔ زمان‌بندی پروژه', file: '', sch: 1, at: TKP.at2 ? new Date(TKP.at2).toISOString() : '',
      rows: TKP.R.map(x => ({n: x[0], s: x[1], e: x[2], p: x[3], l: x[4], sum: x[5], ms: x[6], crit: x[7], w: x[8], aid: x[9]}))}; gt.planAt = Date.now(); return gt.plan; } }catch(e){}
    try{
      const raw = await supaFetch('nudges?select=id,created_at,from_name,message&kind=eq.' + encodeURIComponent(GT_KIND) + '&order=created_at.desc&limit=1') || [];
      if(raw[0]){ const o = JSON.parse(raw[0].message || '{}'); o.by = raw[0].from_name; o.at = raw[0].created_at; gt.plan = o; }
      gt.planAt = Date.now();
    }catch(e){}
    return gt.plan;
  }
  function gtPlanRows(){
    const P = gt.plan; if(!P || !Array.isArray(P.rows)) return [];
    const today = gtD0(new Date());
    return P.rows.map((x, i) => {
      const s = gtParse(x.s), e = gtParse(x.e) || s;
      if(!s) return null;
      const p = Math.max(0, Math.min(100, +x.p || 0));
      return {k:'plan', id: 'p' + i, t: String(x.n || ''), s: gtD0(s), e: gtD0(e < s ? s : e), p, cls: p >= 100 ? 'done' : p > 0 ? 'doing' : 'todo',
        late: p < 100 && gtD0(e) < today, lvl: +x.l || 0, sum: !!x.sum, ms: !!x.ms || (+e === +s && !x.sum), wbs: x.w || '', idx: i};
    }).filter(Boolean);
  }
  /* --- خواندن فایل‌ها --- */
  function gtParseMsXml(txt){
    const doc = new DOMParser().parseFromString(txt, 'application/xml');
    const tasks = Array.from(doc.getElementsByTagName('Task'));
    const val = (el, tg) => { const c = el.getElementsByTagName(tg)[0]; return c ? c.textContent : ''; };
    const name = val(doc.documentElement, 'Name') || val(doc.documentElement, 'Title');
    const rows = [];
    tasks.forEach(t => {
      if(val(t, 'IsNull') === '1') return;
      const n = val(t, 'Name'); const s = val(t, 'Start'), e = val(t, 'Finish');
      if(!n || !s) return;
      const l = +val(t, 'OutlineLevel') || 0;
      if(l === 0 && val(t, 'ID') === '0') return;  /* ردیف خلاصهٔ کل پروژه */
      const pm = String(val(t, 'Notes') || '').match(/PMID:([^\s<]+)/);
      rows.push({n, s: s.slice(0, 10), e: (e || s).slice(0, 10), p: +val(t, 'PercentComplete') || 0, l: Math.max(0, l - 1),
        sum: val(t, 'Summary') === '1', ms: val(t, 'Milestone') === '1', w: val(t, 'WBS') || val(t, 'OutlineNumber'), id: pm ? pm[1] : ''});
    });
    return {name, rows};
  }
  function gtParseXer(txt){
    const T2 = {}; let cur = null, f = null;
    txt.split(/\r?\n/).forEach(ln => {
      const c = ln.split('\t');
      if(c[0] === '%T'){ cur = c[1]; T2[cur] = []; f = null; }
      else if(c[0] === '%F'){ f = c.slice(1); }
      else if(c[0] === '%R' && cur && f){ const o = {}; f.forEach((k, i) => { o[k] = c[i + 1]; }); T2[cur].push(o); }
    });
    const wbs = {}; (T2.PROJWBS || []).forEach(w => { wbs[w.wbs_id] = w; });
    
    const rows = [], byW = {};
    (T2.TASK || []).forEach(t => { (byW[t.wbs_id] = byW[t.wbs_id] || []).push(t); });
    const kids = {}; Object.values(wbs).forEach(w => { (kids[w.parent_wbs_id] = kids[w.parent_wbs_id] || []).push(w); });
    const walk = (w, lv) => {
      const ts = byW[w.wbs_id] || [];
      const sub = (kids[w.wbs_id] || []).sort((a, b) => (+a.seq_num || 0) - (+b.seq_num || 0));
      const at = rows.length;
      if(lv >= 0) rows.push({n: w.wbs_name || w.wbs_short_name, s:'', e:'', p:0, l: lv, sum:true, w: w.wbs_short_name || ''});
      ts.sort((a, b) => String(a.target_start_date || '').localeCompare(String(b.target_start_date || ''))).forEach(t => rows.push({
        n: t.task_name, s: (t.act_start_date || t.target_start_date || t.early_start_date || '').slice(0, 10),
        e: (t.act_end_date || t.target_end_date || t.early_end_date || '').slice(0, 10), p: +t.phys_complete_pct || 0,
        l: lv + 1, ms: /Mile/i.test(t.task_type || ''), w: t.task_code || ''}));
      sub.forEach(x => walk(x, lv + 1));
      if(lv >= 0){
        const ch = rows.slice(at + 1).filter(x => x.s);
        if(ch.length){ rows[at].s = ch.map(x => x.s).sort()[0]; rows[at].e = ch.map(x => x.e || x.s).sort().pop(); rows[at].p = Math.round(ch.reduce((a, x) => a + (+x.p || 0), 0) / ch.length); }
        else rows.splice(at, 1);
      }
    };
    const roots = Object.values(wbs).filter(w => !w.parent_wbs_id || !wbs[w.parent_wbs_id]);
    if(roots.length) roots.forEach(w => walk(w, roots.length === 1 ? -1 : 0));
    else (T2.TASK || []).forEach(t => rows.push({n: t.task_name, s: (t.target_start_date || '').slice(0, 10), e: (t.target_end_date || '').slice(0, 10), p: +t.phys_complete_pct || 0, l: 0}));
    const pj = (T2.PROJECT || [])[0] || {};
    return {name: pj.proj_short_name || '', rows};
  }
  function gtParseCsv(txt){
    const L = txt.replace(/^﻿/, '').split(/\r?\n/).filter(x => x.trim());
    if(!L.length) return {rows: []};
    const sep = (L[0].match(/\t/g) || []).length > (L[0].match(/,/g) || []).length ? '\t' : (L[0].indexOf(';') !== -1 && L[0].indexOf(',') === -1 ? ';' : ',');
    const cells = ln => { const o = []; let q = false, c = ''; for(const ch of ln){ if(ch === '"'){ q = !q; continue; } if(ch === sep && !q){ o.push(c); c = ''; } else c += ch; } o.push(c); return o.map(x => x.trim()); };
    const H = cells(L[0]).map(h => toEn(h).toLowerCase());
    const col = (...ks) => H.findIndex(h => ks.some(k => h.indexOf(k) !== -1));
    const iN = col('عنوان', 'name', 'نام', 'شرح', 'task'), iS = col('start', 'شروع'), iE = col('finish', 'end', 'پایان', 'اتمام'), iP = col('%', 'percent', 'درصد', 'پیشرفت'), iL = col('level', 'سطح', 'outline'), iI = col('شناسه', 'pmid');
    if(iN < 0 || iS < 0) return {rows: [], err: 'ستون‌های «نام» و «شروع» در سطر اول پیدا نشد.'};
    return {rows: L.slice(1).map(ln => { const c = cells(ln); return {n: c[iN], s: c[iS], e: iE >= 0 ? c[iE] : c[iS], p: iP >= 0 ? parseFloat(toEn(c[iP])) || 0 : 0, l: iL >= 0 ? Math.max(0, (+toEn(c[iL]) || 1) - 1) : 0, id: iI >= 0 ? String(c[iI] || '').trim() : ''}; }).filter(x => x.n && x.s)};
  }
  async function gtImport(file){
    const nm = String(file.name || ''), ext = (nm.split('.').pop() || '').toLowerCase();
    if(ext === 'mpp' || ext === 'mpt'){
      showDialog('warn', 'فایل mpp مستقیم خوانده نمی‌شود',
        'قالب mpp مخصوص خود MS Project و بسته است و مرورگر نمی‌تواند بازش کند.\n\nدر MS Project: File ← Save As ← نوع فایل «XML Format (*.xml)» را انتخاب کنید و همان فایل xml را اینجا بدهید. همهٔ فعالیت‌ها، سطح‌بندی WBS، تاریخ‌ها و درصد پیشرفت می‌آید.');
      return;
    }
    let txt = '';
    try{ txt = await file.text(); }catch(e){ showDialog('err', 'خوانده نشد', 'فایل باز نشد.'); return; }
    let P = null;
    try{
      if(ext === 'xer' || /^ERMHDR/.test(txt)) P = gtParseXer(txt);
      else if(ext === 'xml' || /^\s*</.test(txt)) P = gtParseMsXml(txt);
      else P = gtParseCsv(txt);
    }catch(e){ P = {rows: [], err: String(e && e.message || e)}; }
    if(!P || !P.rows.length){ showDialog('warn', 'فعالیتی پیدا نشد', (P && P.err) || 'فایل را بررسی کنید: MS Project XML، Primavera XER یا CSV با ستون‌های نام، شروع، پایان، درصد.'); return; }
    /* ردیف‌هایی که شناسهٔ فعالیت سایت دارند (فایلی که از همین‌جا دانلود شده): تاریخ‌هایشان روی خود فعالیت‌ها می‌نشیند */
    const TM = new Map(); (tasksAll || []).forEach(r => { if(r && !r.__adm && pick(r,T.id)) TM.set(String(pick(r,T.id)), r); });
    const ch = [];
    P.rows.forEach(x => {
      const r = x.id && TM.get(String(x.id)); if(!r) return;
      const s1 = gtParse(x.s), e1 = gtParse(x.e) || s1; if(!s1) return;
      const ns = gtShamsi(s1), ne = gtShamsi(e1);
      const os = normDate(pick(r,T.start) || ''), oe = normDate(pick(r,T.due) || '');
      if(staffDkSafe(ns) !== staffDkSafe(os) || staffDkSafe(ne) !== staffDkSafe(oe)) ch.push({r, id: String(x.id), ns, ne});
    });
    const linked = P.rows.filter(x => x.id && TM.has(String(x.id))).length;
    const canW = canEditTask();
    const msg = toFa(P.rows.length) + ' ردیف از «' + nm + '» خوانده شد.'
      + (linked ? '\n' + toFa(linked) + ' ردیف به فعالیت‌های اجرایی سایت وصل است' + (ch.length ? ' و تاریخ ' + toFa(ch.length) + ' فعالیت عوض می‌شود.' : '؛ تاریخی عوض نشده.') : '')
      + (ch.length && !canW ? '\n(شما اجازهٔ ویرایش فعالیت‌ها را ندارید؛ فقط برنامه ذخیره می‌شود.)' : '')
      + '\n\nبه‌عنوان برنامهٔ زمان‌بندی پروژه ذخیره شود؟ (برنامهٔ قبلی جایگزین می‌شود.)';
    const ok = await askConfirm('برنامهٔ زمان‌بندی', msg, 'ذخیره');
    if(!ok) return;
    let upd = 0;
    if(ch.length && canW){
      for(const c of ch){
        try{ await supaFetch('tasks?id=eq.' + encodeURIComponent(c.id), {method:'PATCH', body:{start_date: c.ns, due_date: c.ne}}); c.r['تاریخ ابلاغ'] = c.ns; c.r['موعد اتمام'] = c.ne; upd++; }catch(e){}
      }
      try{ clearNetCache(); }catch(e){}
    }
    const body = {file: nm, name: P.name || '', rows: P.rows.map(x => ({n: String(x.n).slice(0, 200), s: x.s, e: x.e, p: Math.round(+x.p || 0), l: x.l || 0, sum: x.sum ? 1 : 0, ms: x.ms ? 1 : 0, w: x.w || ''}))};
    try{
      await supaFetch('nudges', {method:'POST', body:[{date_fa: todayShamsi(), from_name: activeUserName(), to_name: activeUserName(), kind: GT_KIND,
        item_id: '', title: nm.slice(0, 120), message: JSON.stringify(body), seen: true}]});
      gt.plan = Object.assign(body, {by: activeUserName(), at: new Date().toISOString()}); gt.planAt = Date.now();
      gt.src = upd ? 'site' : 'plan'; gt.shut.clear(); gtSave(); gtRender();
      if(upd) showDialog('ok', 'برنامه اعمال شد', 'تاریخ ' + toFa(upd) + ' فعالیت اجرایی از روی فایل به‌روز شد.');
    }catch(e){ showDialog('err', 'ذخیره نشد', String(e && e.message || e)); }
  }
  const gtShamsi = d => { const j = gtFaS(d); return j[0] + '/' + String(j[1]).padStart(2, '0') + '/' + String(j[2]).padStart(2, '0'); };
  const staffDkSafe = v => { try{ return dayKey(v) || ''; }catch(e){ return String(v || ''); } };
  /* همهٔ فعالیت‌های اجرایی برای فایل برنامه */
  function gtExecList(){
    const out = [], today = gtD0(new Date());
    (tasksAll || []).forEach(r => {
      if(!r || r.__adm) return;
      try{ if(typeof isNoteSide === 'function' && isNoteSide(r)) return; }catch(e){}
      const id = String(pick(r,T.id) || ''); if(!id) return;
      let st = null, due = null; try{ st = faToDate(pick(r,T.start)); }catch(e){} try{ due = taskDue(r); }catch(e){}
      if(!st) st = due ? new Date(due.getTime() - 6 * GT_DAY) : today;
      if(!due) due = new Date(st.getTime() + 6 * GT_DAY);
      if(due < st) due = st;
      let p = 0, cls = ''; try{ cls = taskStatus(r).cls; }catch(e){}
      p = cls === 'done' ? 100 : 0; try{ const c = window.tkPctNow ? window.tkPctNow(r, id) : null; if(c != null) p = c; }catch(e){}
      out.push({id, t: String(pick(r,T.title) || 'فعالیت'), floor: String(pick(r,T.floor) || pick(r,T.pos) || '').trim() || 'بدون طبقه',
        cat: String(pick(r,T.cat) || '').trim(), who: String(pick(r,T.m1) || ''), s: gtD0(st), e: gtD0(due), p, done: cls === 'done'});
    });
    return out.sort((a, b) => String(a.floor).localeCompare(String(b.floor), 'fa', {numeric:true}) || (a.s - b.s));
  }
  function gtDownload(name, text, type){
    const blob = new Blob([text], {type});
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800);
  }
  function gtExport(fmt){
    const L = gtExecList();
    if(!L.length){ showDialog('warn', 'فعالیتی نیست', 'فعالیت اجرایی‌ای برای برنامه پیدا نشد.'); return; }
    const proj = ((document.getElementById('brandProject') || {}).textContent || 'پروژه').trim();
    const stamp = toEn(todayShamsi()).replace(/\//g, '-');
    if(fmt === 'csv'){
      const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
      const lines = [['شناسه','عنوان','طبقه','رشته','مسئول','شروع','پایان','درصد','وضعیت'].map(q).join(',')]
        .concat(L.map(x => [x.id, x.t, x.floor, x.cat, x.who, toEn(gtShamsi(x.s)), toEn(gtShamsi(x.e)), x.p, x.done ? 'انجام شده' : ''].map(q).join(',')));
      gtDownload('برنامه-اجرا-' + stamp + '.csv', '﻿' + lines.join('\r\n'), 'text/csv;charset=utf-8');
      return;
    }
    const xe = v => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const iso = (d, h) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') + 'T' + h + ':00:00';
    let uid = 1, ord = 0; const T2 = [];
    const mn = new Date(Math.min(...L.map(x => +x.s)));
    T2.push('<Task><UID>0</UID><ID>0</ID><Name>' + xe(proj) + '</Name><OutlineNumber>0</OutlineNumber><OutlineLevel>0</OutlineLevel><Summary>1</Summary></Task>');
    const G = new Map(); L.forEach(x => { if(!G.has(x.floor)) G.set(x.floor, []); G.get(x.floor).push(x); });
    G.forEach((arr, fl) => {
      ord++; let k = 0;
      const s0 = new Date(Math.min(...arr.map(x => +x.s))), e0 = new Date(Math.max(...arr.map(x => +x.e)));
      T2.push('<Task><UID>' + uid + '</UID><ID>' + uid + '</ID><Name>' + xe(fl) + '</Name><OutlineNumber>' + ord + '</OutlineNumber><OutlineLevel>1</OutlineLevel><Summary>1</Summary>'
        + '<Start>' + iso(s0, '08') + '</Start><Finish>' + iso(e0, '17') + '</Finish></Task>'); uid++;
      arr.forEach(x => {
        k++;
        const days = Math.round((x.e - x.s) / GT_DAY) + 1;
        T2.push('<Task><UID>' + uid + '</UID><ID>' + uid + '</ID><Name>' + xe(x.t) + '</Name><Type>1</Type><OutlineNumber>' + ord + '.' + k + '</OutlineNumber><OutlineLevel>2</OutlineLevel>'
          + '<Manual>1</Manual><Start>' + iso(x.s, '08') + '</Start><Finish>' + iso(x.e, '17') + '</Finish><Duration>PT' + (days * 8) + 'H0M0S</Duration><DurationFormat>7</DurationFormat>'
          + '<PercentComplete>' + Math.round(x.p) + '</PercentComplete><Notes>' + xe('PMID:' + x.id + (x.who ? ' — مسئول: ' + x.who : '')) + '</Notes></Task>'); uid++;
      });
    });
    const xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Project xmlns="http://schemas.microsoft.com/project">'
      + '<SaveVersion>14</SaveVersion><Name>' + xe(proj) + '.xml</Name><Title>' + xe(proj) + '</Title><ScheduleFromStart>1</ScheduleFromStart>'
      + '<StartDate>' + iso(mn, '08') + '</StartDate><MinutesPerDay>480</MinutesPerDay><MinutesPerWeek>2880</MinutesPerWeek><DaysPerMonth>26</DaysPerMonth>'
      + '<Tasks>' + T2.join('') + '</Tasks></Project>';
    gtDownload('برنامه-اجرا-' + stamp + '.xml', xml, 'application/xml');
  }
  /* ذخیرهٔ تاریخ یک فعالیت از روی گانت */
  async function gtSaveDates(id, sv, ev){
    const ns = normDate(sv || ''), ne = normDate(ev || '');
    if(!ns || !ne){ showDialog('warn', 'تاریخ ناقص است', 'تاریخ شروع و پایان را وارد کنید.'); return false; }
    if(staffDkSafe(ne) < staffDkSafe(ns)){ showDialog('warn', 'بازه درست نیست', 'تاریخ پایان پیش از شروع است.'); return false; }
    await supaFetch('tasks?id=eq.' + encodeURIComponent(id), {method:'PATCH', body:{start_date: ns, due_date: ne}});
    const r = (tasksAll || []).find(x => x && !x.__adm && String(pick(x,T.id)) === String(id));
    if(r){ r['تاریخ ابلاغ'] = ns; r['موعد اتمام'] = ne; }
    try{ clearNetCache(); }catch(e){}
    return true;
  }
  const gtCanImport = () => { try{ return can('sch.import') || can('write.adm'); }catch(e){ return false; } };
  const GT_I = {
    up:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 20h14"/></svg>',
    dn:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 20h14"/></svg>',
    tod:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v18M7 7l5-4 5 4"/></svg>',
    chev:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
    q:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>'
  };
  /* ساخت فهرست ردیف‌ها (گروه + آیتم) */
  function gtBuild(){
    const q = String(gt.q || '').trim().toLowerCase();
    const match = x => !q || String(x.t).toLowerCase().indexOf(q) !== -1 || String(x.who || '').toLowerCase().indexOf(q) !== -1 || String(x.sub || '').toLowerCase().indexOf(q) !== -1;
    if(gt.src === 'plan'){
      const R = gtPlanRows(); const out = []; let hideBelow = 99;
      R.forEach(x => {
        if(x.lvl > hideBelow) return;
        hideBelow = 99;
        if(q && (x.sum || !match(x))) return;
        out.push(Object.assign({row:true, gk: 'p' + x.idx}, x));
        if(x.sum && gt.shut.has('p' + x.idx)) hideBelow = x.lvl;
      });
      return out;
    }
    const R = gtSiteRows().filter(match);
    const key = x => gt.grp === 'owner' ? (x.who || 'بدون مسئول') : gt.grp === 'floor' ? (x.floor || 'بدون طبقه') : gt.grp === 'none' ? '' : x.k;
    if(gt.grp === 'none') return R.sort((a, b) => a.s - b.s).map(x => Object.assign({row:true}, x));
    const G = new Map();
    R.forEach(x => { const k = key(x); if(!G.has(k)) G.set(k, []); G.get(k).push(x); });
    const ord = k => gt.grp === 'kind' ? GT_ORDER.indexOf(k) : 0;
    const out = [];
    Array.from(G.keys()).sort((a, b) => (ord(a) - ord(b)) || String(a).localeCompare(String(b), 'fa', {numeric:true})).forEach(k => {
      const L = G.get(k).sort((a, b) => (b.late - a.late) || (a.s - b.s));
      const s = new Date(Math.min(...L.map(x => +x.s))), e = new Date(Math.max(...L.map(x => +x.e)));
      const real = L.filter(x => x.k !== 'blk');
      const p = real.length ? Math.round(real.reduce((a, x) => a + x.p, 0) / real.length) : 0;
      const late = L.filter(x => x.late).length, open = L.filter(x => x.k === 'blk' && x.open).length;
      const kk = gt.grp === 'kind' ? k : '';
      out.push({grp:true, gk: 'g:' + k, k: kk, t: gt.grp === 'kind' ? (GT_K[k] || {}).t || k : k, s, e, p, n: L.length, late, openBlk: open, sum:true, lvl:0});
      if(!gt.shut.has('g:' + k)){
        /* گروه‌های بلند سنگین‌اند: اول ۴۰ ردیف، بقیه با «نمایش همه» */
        const cap = gt.more.has('g:' + k) || q ? L.length : 40;
        L.slice(0, cap).forEach(x => out.push(Object.assign({row:true, lvl:1}, x)));
        if(L.length > cap) out.push({more:true, gk:'g:' + k, n: L.length - cap});
      }
    });
    return out;
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-gtsch]'); if(!b) return; e.preventDefault(); try{ window.wsSet('sch'); }catch(er){} });
  function gtRender(){
    const box = document.getElementById('taskGantt'); if(!box) return;
    const rows = gtBuild();
    const all = rows.filter(r => r.s);
    const today = gtD0(new Date());
    const mob = window.innerWidth < 620;
    const tb = '<div class="gt-tb">'
      + '<div class="gt-seg" role="tablist">' + [['site','کارها و موعدها'],['plan','برنامهٔ زمان‌بندی']].map(x => '<button type="button" data-gtsrc="' + x[0] + '" class="' + (gt.src === x[0] ? 'on' : '') + '">' + x[1] + '</button>').join('') + '</div>'
      + '<div class="gt-seg sm">' + [['w','هفته'],['m','ماه'],['a','کل']].map(x => '<button type="button" data-gtz="' + x[0] + '" class="' + (gt.zoom === x[0] ? 'on' : '') + '">' + x[1] + '</button>').join('') + '</div>'
      + (gt.src === 'site' ? '<div class="gt-vw" role="tablist">' + [['all','همه',''],['exec','اجرایی',GT_K.exec.c],['adm','دفتر فنی',GT_K.statement.c],['blk','موانع فعالیت‌ها',GT_K.blk.c],['iss','موانع گزارش روزانه',GT_K.iss.c]]
          .map(x => '<button type="button" data-gtvw="' + x[0] + '" class="' + (gt.view === x[0] ? 'on' : '') + '">' + (x[2] ? '<i style="background:' + x[2] + '"></i>' : '') + x[1] + '</button>').join('') + '</div>'
          + '<label class="gt-sel"><select data-gtgrp aria-label="گروه‌بندی">' + [['kind','بر اساس نوع'],['floor','بر اساس طبقه'],['owner','بر اساس مسئول'],['none','بدون گروه']].map(x => '<option value="' + x[0] + '"' + (gt.grp === x[0] ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select></label>'
          : '')
      + '<label class="gt-q">' + GT_I.q + '<input type="search" placeholder="جست‌وجو…" value="' + esc(gt.q) + '" data-gtq></label>'
      /* این گانت نمایش است؛ ویرایش برنامه (مسیر بحرانی، وابستگی، خط مبنا) در «برنامهٔ زمان‌بندی» */
      + (gt.src === 'plan' ? '<button type="button" class="gt-open" data-gtsch="1">ویرایش در برنامهٔ زمان‌بندی' + UI_I.ext + '</button>' : '')
      + '<details class="gt-dl"><summary class="gt-btn">' + GT_I.dn + 'دانلود برنامه</summary><div class="gt-dlm">'
      +   '<button type="button" data-gtexp="xml"><b>MS Project</b><small>فایل XML — در Project باز و ویرایش کنید</small></button>'
      +   '<button type="button" data-gtexp="csv"><b>Excel</b><small>فایل CSV — هر سطر یک فعالیت اجرایی</small></button></div></details>'
      + (gtCanImport() ? '<label class="gt-btn go">' + GT_I.up + 'بارگذاری برنامه<input type="file" accept=".xml,.xer,.csv,.txt,.mpp" data-gtfile hidden></label>' : '')
      + '</div>';
    let info = '';
    if(gt.src === 'plan'){
      info = gt.plan ? (gt.plan.sch
          ? '<div class="gt-info"><b>برنامهٔ زمان‌بندی پروژه</b><small>هم‌گام با صفحهٔ «برنامهٔ زمان‌بندی» · ' + toFa((gt.plan.rows || []).length) + ' فعالیت · ' + toFa((gt.plan.rows || []).filter(x => x.crit).length) + ' بحرانی' + (gt.plan.at ? (function(){ const d = new Date(gt.plan.at); const j = g2j(d.getFullYear(), d.getMonth() + 1, d.getDate()); return ' · به‌روز ' + toFa(j[1] + '/' + j[2] + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')); })() : '') + '</small></div>'
          : '<div class="gt-info"><b>' + esc(gt.plan.name || gt.plan.file || 'برنامهٔ زمان‌بندی') + '</b><small>' + esc(gt.plan.file || '') + ' · ' + toFa((gt.plan.rows || []).length) + ' فعالیت · ' + esc(gt.plan.by || '') + '</small></div>')
        : '<div class="gt-empty"><b>هنوز برنامهٔ زمان‌بندی ساخته نشده</b><small>برنامه را در «برنامهٔ زمان‌بندی» بسازید (یا از MS Project / Primavera وارد کنید)؛ بعد از ذخیره همین‌جا دیده می‌شود.</small></div>';
    }
    if(!all.length){
      box.innerHTML = '<div class="gt">' + tb + info + (gt.src === 'site' || gt.plan ? (gt.src === 'site' && gt.view === 'iss' ? '<div class="gt-empty"><b>مانعی در گزارش‌های روزانهٔ ۱۲۰ روز اخیر نیست</b><small>موانعی که در گزارش روزانه نوشته می‌شوند، اینجا از اولین تا آخرین روز یک نوار می‌شوند.</small></div>' : gt.src === 'site' && gt.view === 'blk' ? '<div class="gt-empty"><b>مانع بازی ثبت نشده</b><small>موانع باز و موانعی که در ۴۵ روز اخیر رفع شده‌اند اینجا می‌آیند.</small></div>' : '<div class="gt-empty"><b>موردی با تاریخ برای نمایش نیست</b><small>فعالیت‌هایی که تاریخ ابلاغ یا موعد دارند اینجا می‌آیند.</small></div>') : '') + '</div>';
      return;
    }
    let mn = Math.min(...all.map(r => +r.s), +today), mx = Math.max(...all.map(r => +r.e), +today);
    mn = gtD0(new Date(mn - 4 * GT_DAY)); mx = gtD0(new Date(mx + 10 * GT_DAY));
    const days = Math.round((mx - mn) / GT_DAY) + 1;
    const vw = Math.max(260, (box.clientWidth || 360) - 24);
    const px = gt.zoom === 'w' ? (mob ? 34 : 40) : gt.zoom === 'm' ? (mob ? 10 : 14) : Math.max(1.4, vw / days);
    const W = Math.max(vw, Math.ceil(days * px));
    const X = d => Math.round((gtD0(d) - mn) / GT_DAY * px);
    let mh = '', dh = '', grid = '';
    let d = new Date(mn), curM = null, mStart = 0;
    for(let i = 0; i <= days; i++){
      const j = i < days ? gtFaS(d) : null;
      const key = j ? j[0] + '/' + j[1] : null;
      if(key !== curM){
        if(curM !== null){ const pp = curM.split('/'); mh += '<span class="gt-m" style="left:' + Math.round(mStart * px) + 'px;width:' + Math.round((i - mStart) * px) + 'px"><b>' + FA_MONTHS[+pp[1] - 1] + '</b> ' + toFa(pp[0]) + '</span>'; }
        curM = key; mStart = i;
        if(i) grid += '<i class="gt-ml" style="left:' + Math.round(i * px) + 'px"></i>';
      }
      if(j){
        const wd = d.getDay();
        if(gt.zoom === 'w') dh += '<span class="gt-d' + (wd === 5 ? ' fri' : '') + (+d === +today ? ' tod' : '') + '" style="left:' + Math.round(i * px) + 'px;width:' + Math.round(px) + 'px"><i>' + 'یدسچپجش'[(wd + 7) % 7] + '</i>' + toFa(j[2]) + '</span>';
        else if(wd === 6 && px * 7 >= 30) dh += '<span class="gt-d wk" style="left:' + Math.round(i * px) + 'px">' + toFa(j[2]) + '</span>';
        if(gt.zoom === 'w' && wd === 5) grid += '<i class="gt-fri" style="left:' + Math.round(i * px) + 'px;width:' + Math.round(px) + 'px"></i>';
        if(wd === 6 && gt.zoom !== 'a') grid += '<i class="gt-gl" style="left:' + Math.round(i * px) + 'px"></i>';
      }
      d = new Date(d.getTime() + GT_DAY);
    }
    const tx = X(today) + Math.round(px / 2);
    const col = r => (GT_K[r.k] || GT_K.exec).c;
    const bar = r => {
      if(!r.s) return '';
      const x = X(r.s), w = Math.max(r.ms ? 0 : 8, X(new Date(+r.e + GT_DAY)) - x);
      const c = r.grp ? (GT_K[r.k] || {}).c || '#9aa7b6' : col(r);
      if(r.grp || r.sum) return '<span class="gt-sb" style="left:' + x + 'px;width:' + w + 'px;--c:' + c + '"><i style="width:' + Math.min(100, r.p) + '%"></i></span>';
      if(r.ms) return '<span class="gt-ms" style="left:' + (x + Math.round(px / 2) - 7) + 'px;--c:' + c + '" data-gti="' + esc(r.gk || r.id) + '"></span>';
      const cls = (r.k === 'blk' || r.k === 'iss') ? (r.open ? ' blk' + (r.k === 'iss' ? ' iss' : '') : ' blk off' + (r.k === 'iss' ? ' iss' : '')) : r.cls === 'done' ? ' done' : r.late ? ' late' : '';
      const tail = r.late ? '<span class="gt-ot" style="left:' + (x + w) + 'px;width:' + Math.max(0, tx - (x + w)) + 'px"></span>' : '';
      return tail + '<span class="gt-b' + cls + '" style="left:' + x + 'px;width:' + w + 'px;--c:' + c + '" data-gti="' + esc(r.gk || r.id + (r.bid ? '#' + r.bid : '')) + '">'
        + (r.p && r.k !== 'blk' ? '<i class="gt-pf" style="width:' + Math.min(100, r.p) + '%"></i>' : '')
        + (r.blkN ? '<b class="gt-bk" title="' + toFa(r.blkN) + ' مانع باز">!</b>' : '')
        + (w > 46 && r.p && r.k !== 'blk' ? '<em>' + toFa(r.p) + '٪</em>' : '') + '</span>';
    };
    const meta = r => {
      if(r.k === 'blk') return (r.open ? 'باز از ' : 'رفع شد · ') + gtFa(r.s) + (r.sub ? ' · ' + r.sub : '');
      if(r.k === 'iss') return (r.open ? 'ادامه دارد · از ' : '') + gtFa(r.s) + (r.open ? '' : ' تا ' + gtFa(r.e)) + ' · ' + toFa(r.days) + ' روز گزارش' + (r.sub ? ' · ' + r.sub : '');
      const dl = Math.round((r.e - today) / GT_DAY);
      return gtFa(r.s) + (+r.e !== +r.s ? ' تا ' + gtFa(r.e) : '') + (r.cls === 'done' ? ' · انجام شد' : dl < 0 ? ' · ' + toFa(-dl) + ' روز دیر' : dl === 0 ? ' · موعد امروز' : '') + (r.who ? ' · ' + r.who : '');
    };
    const body = rows.map(r => {
      if(r.more) return '<div class="gt-r gt-more"><div class="gt-tt"><button type="button" class="gt-mo" data-gtmore="' + esc(r.gk) + '">' + toFa(r.n) + ' ردیف دیگر — نمایش همه</button></div></div>';
      if(r.grp || r.sum){
        const c = r.grp ? ((GT_K[r.k] || {}).c || '#9aa7b6') : '#9aa7b6';
        return '<div class="gt-r g' + (r.grp ? '' : ' s') + '" style="--c:' + c + ';--lv:' + (r.lvl || 0) + '"><div class="gt-tt"><button type="button" class="gt-gh" data-gtg="' + esc(r.gk) + '"><span class="gt-cv' + (gt.shut.has(r.gk) ? '' : ' op') + '">' + GT_I.chev + '</span><i></i><b>' + esc(r.t) + '</b>'
          + (r.n ? '<u>' + toFa(r.n) + '</u>' : '') + (r.late ? '<em>' + (r.late === true ? 'دیرکرد' : toFa(r.late) + ' دیرکرد') + '</em>' : '') + (r.openBlk ? '<em>' + toFa(r.openBlk) + ' باز</em>' : '') + '</button></div>' + bar(r) + '</div>';
      }
      return '<div class="gt-r' + (r.late ? ' is-late' : '') + '" style="--c:' + col(r) + '"><div class="gt-tt"><button type="button" class="gt-nm" data-gti="' + esc(r.gk || r.id + (r.bid ? '#' + r.bid : '')) + '"><b>' + esc(r.t) + '</b><small>' + esc(meta(r)) + '</small></button></div>' + bar(r) + '</div>';
    }).join('');
    const items = all.filter(r => r.row && !r.sum && r.k !== 'blk');
    const late = items.filter(r => r.late).length, open = items.filter(r => r.cls !== 'done').length;
    const avg = items.length ? Math.round(items.reduce((a, r) => a + r.p, 0) / items.length) : 0;
    const blkOpen = all.filter(r => r.k === 'blk' && r.open).length;
    const kp = '<div class="gt-kp"><span><b>' + toFa(open) + '</b>در جریان</span><span class="bad"><b>' + toFa(late) + '</b>عقب از موعد</span>'
      + (gt.src === 'site' ? '<span class="warn"><b>' + toFa(blkOpen) + '</b>مانع باز</span>' : '') + '<span class="ok"><b>' + toFa(avg) + '٪</b>پیشرفت</span></div>';
    box.innerHTML = '<div class="gt">' + tb + info
      + '<div class="gt-cv2">' + kp
      +   '<div class="gt-sc" style="--gtw:' + W + 'px">'
      +     '<div class="gt-h" style="width:' + W + 'px"><div class="gt-mr">' + mh + '</div><div class="gt-dr' + (gt.zoom === 'w' ? ' w' : '') + '">' + dh + '</div><i class="gt-tl h" style="left:' + tx + 'px"><b>امروز</b></i></div>'
      +     '<div class="gt-bd" style="width:' + W + 'px"><div class="gt-grid">' + grid + '<i class="gt-tl" style="left:' + tx + 'px"></i></div>' + body + '</div>'
      +   '</div>'
      +   '<button type="button" class="gt-today" data-gttoday>' + GT_I.tod + 'امروز</button>'
      +   '<div class="gt-tip" hidden></div>'
      + '</div></div>';
    box.__gt = {rows, X, px};
    const sc = box.querySelector('.gt-sc');
    if(sc && !box.__keepScroll) sc.scrollLeft = Math.max(0, tx - sc.clientWidth * 0.72);
    box.__keepScroll = false;
  }
  window.gtRender = gtRender;
  async function gtOpen(){
    const box = document.getElementById('taskGantt'); if(!box) return;
    if(!box.innerHTML) box.innerHTML = '<div class="gt"><div class="gt-empty"><i class="hm-dots"></i></div></div>';
    try{ if(!(tasksAll || []).length || !(adminAll || []).length) await deckPrime(); }catch(e){}
    try{ await Promise.all([gtLoadPlan(), grLoad(), gt.view === 'iss' ? gtIssLoad() : null]); }catch(e){}
    gtRender();
  }
  window.gtOpen = gtOpen;
  /* هر بار که پنجره دیده شد (برگشتن به زبانهٔ کارها)، با پهنای درست از نو کشیده شود */
  try{ const gb = document.getElementById('taskGantt'); if(gb && 'IntersectionObserver' in window) new IntersectionObserver(es => { es.forEach(en => { if(en.isIntersecting && !gb.__seen){ gb.__seen = true; gtOpen(); } else if(!en.isIntersecting) gb.__seen = false; }); }).observe(gb); }catch(e){}
  function gtTip(id, at){
    const box = document.getElementById('taskGantt'); const S = box && box.__gt; if(!S) return;
    const r = S.rows.find(x => String(x.gk || x.id + (x.bid ? '#' + x.bid : '')) === String(id)); const tip = box.querySelector('.gt-tip'); if(!r || !tip) return;
    const dur = Math.round((r.e - r.s) / GT_DAY) + 1;
    const left = Math.round((r.e - gtD0(new Date())) / GT_DAY);
    tip.innerHTML = '<button type="button" class="gt-tx" aria-label="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button><b>' + esc(r.t) + '</b>'
      + '<div class="gt-tg"><span>شروع<b>' + esc(gtFa(r.s)) + '</b></span><span>پایان<b>' + esc(gtFa(r.e)) + '</b></span><span>مدت<b>' + toFa(dur) + ' روز</b></span><span>پیشرفت<b>' + toFa(r.p) + '٪</b></span></div>'
      + '<div class="gt-tbar"><i style="width:' + Math.min(100, r.p) + '%"></i></div>'
      + '<small class="' + (r.late ? 'bad' : '') + '">' + (r.cls === 'done' ? 'انجام شده' : left < 0 ? faDur(-left) + ' از پایان گذشته' : left === 0 ? 'پایان امروز است' : faDur(left) + ' مانده') + (r.who ? ' · ' + esc(r.who) : '') + (r.blk ? ' · گیر: ' + esc(r.blk) : '') + '</small>'
      + (r.k === 'exec' && canEditTask() ? '<div class="gt-ed"><label><span>شروع</span><input type="text" class="date-in" inputmode="numeric" data-gtes value="' + esc(toFa(gtShamsi(r.s))) + '"></label>'
          + '<label><span>پایان</span><input type="text" class="date-in" inputmode="numeric" data-gtee value="' + esc(toFa(gtShamsi(r.e))) + '"></label>'
          + '<button type="button" class="mini go" data-gtsave="' + esc(r.id) + '">ذخیرهٔ تاریخ</button></div>' : '')
      + (r.k === 'exec' ? '<div class="gr-box">' + grTipHtml(r.id) + '</div>' : '')
      + (r.k !== 'plan' ? '<button type="button" class="mini go" data-gtgo="' + esc(r.adm ? r.k : 'task') + '|' + esc(r.id) + '">باز کردن ' + (r.adm ? 'سند' : 'فعالیت') + '</button>' : '');
    tip.hidden = false;
  }
  document.addEventListener('click', e => {
    const box = e.target.closest && e.target.closest('#taskGantt'); if(!box) return;
    const s = e.target.closest('[data-gtsrc]'); if(s){ gt.src = s.dataset.gtsrc; gt.shut.clear(); gtSave(); if(gt.src === 'plan') gtLoadPlan(true).then(gtRender); else gtRender(); return; }
    const z = e.target.closest('[data-gtz]'); if(z){ gt.zoom = z.dataset.gtz; gtSave(); gtRender(); return; }
    const ex = e.target.closest('[data-gtexp]'); if(ex){ const dd = ex.closest('details'); if(dd) dd.open = false; gtExport(ex.dataset.gtexp); return; }
    const sv = e.target.closest('[data-gtsave]'); if(sv){ const tip = sv.closest('.gt-tip'); sv.disabled = true;
      gtSaveDates(sv.dataset.gtsave, (tip.querySelector('[data-gtes]') || {}).value, (tip.querySelector('[data-gtee]') || {}).value)
        .then(ok => { sv.disabled = false; if(ok){ box.__keepScroll = true; const sl = (box.querySelector('.gt-sc') || {}).scrollLeft; gtRender(); const sc = box.querySelector('.gt-sc'); if(sc) sc.scrollLeft = sl; } })
        .catch(err => { sv.disabled = false; showDialog('err', 'ذخیره نشد', String(err && err.message || err)); }); return; }
    const mo = e.target.closest('[data-gtmore]'); if(mo){ gt.more.add(mo.dataset.gtmore); box.__keepScroll = true; gtRender(); return; }
    const vw = e.target.closest('[data-gtvw]'); if(vw){ gt.view = vw.dataset.gtvw; gt.shut.clear(); gtSave(); if(gt.view === 'iss' && !gt.iss){ gtRender(); gtIssLoad().then(() => gtRender()); return; } gtRender(); return; }
    const tg = e.target.closest('[data-gttg]'); if(tg){ const k = tg.dataset.gttg; gt[k] = !gt[k]; gtSave(); gtRender(); return; }
    const g = e.target.closest('[data-gtg]'); if(g){ const k = g.dataset.gtg; gt.shut.has(k) ? gt.shut.delete(k) : gt.shut.add(k); box.__keepScroll = true; const sl = (box.querySelector('.gt-sc') || {}).scrollLeft; gtRender(); const sc = box.querySelector('.gt-sc'); if(sc) sc.scrollLeft = sl; return; }
    if(e.target.closest('[data-gttoday]')){ const sc = box.querySelector('.gt-sc'), tl = box.querySelector('.gt-tl'); if(sc && tl) sc.scrollTo({left: Math.max(0, tl.offsetLeft - sc.clientWidth * 0.72), behavior:'smooth'}); return; }
    const go = e.target.closest('[data-gtgo]'); if(go){ const [k, id] = go.dataset.gtgo.split('|'); try{ gotoAdminItem(k, id); }catch(err){} return; }
    if(e.target.closest('.gt-tx')){ const t = box.querySelector('.gt-tip'); if(t) t.hidden = true; return; }
    const it = e.target.closest('[data-gti]'); if(it){ gtTip(it.dataset.gti, {x: e.clientX, y: e.clientY}); return; }
  });
  document.addEventListener('change', e => {
    if(!e.target.closest || !e.target.closest('#taskGantt')) return;
    if(e.target.matches('[data-gtgrp]')){ gt.grp = e.target.value; gt.shut.clear(); gtSave(); gtRender(); }
    else if(e.target.matches('[data-gtadm]')){ gt.adm = e.target.checked; gtSave(); gtRender(); }
    else if(e.target.matches('[data-gtfile]')){ const f = e.target.files && e.target.files[0]; e.target.value = ''; if(f) gtImport(f); }
  });
  let gtQT = 0;
  document.addEventListener('input', e => {
    if(!e.target.matches || !e.target.matches('#taskGantt [data-gtq]')) return;
    clearTimeout(gtQT); const v = e.target.value;
    gtQT = setTimeout(() => { gt.q = v; gtRender(); const i = document.querySelector('#taskGantt [data-gtq]'); if(i){ i.focus(); try{ i.setSelectionRange(v.length, v.length); }catch(err){} } }, 220);
  });

