  /* ---------- پیام‌ها ---------- */
  const MSG_KIND = 'پیام';
  const PUBLIC_ROOM = 'گفت‌وگوی عمومی';
  let allMessages = [];

  /* همهٔ تلنگرها، پیام‌ها و نظرها با یک درخواست سبک و تازه */
  let nudgeCache = {t:0, rows:[]};
  const NUDGE_TTL = 8 * 1000;
  const NUDGE_COLS = 'id,created_at,date_fa,from_name,to_name,kind,item_id,title,message,seen';

  /* فقط «تازه بخوان» */
  function invalidateNudges(){ nudgeCache.t = 0;
    commentCache.t = 0; cmIndex = null; }

  const NUDGE_DATA_KINDS = ['برنامه زمانبندی','منابع برنامه','کالای انبار','گردش انبار','درخواست انبار','درخواست بازرسی','عدم انطباق','چک‌لیست کیفیت',
    'کاور پروفایل','تغییر و ادعا','ماشین‌آلات','کارکرد ماشین','بودجه پروژه','عکس پیشرفت','پشتیبان سامانه'];
  /* مصرف شبکه: پیش‌تر هر ۴۰ ثانیه (و با پنجرهٔ گفت‌وگوی باز هر ۵ ثانیه) کل ۶۰۰ + ۱۵۰۰ ردیف دوباره
     دانلود می‌شد. حالا فقط ردیف‌های تازه (و اگر nudges_sync.sql اجرا شده، ردیف‌های تغییرکرده) گرفته
     می‌شود؛ کل فهرست هر چند دقیقه یک بار و بعد از هر ثبت خودِ کاربر از نو خوانده می‌شود. */
  let NUDGE_UPD = null;            // ستون updated_at هست؟ (null: هنوز معلوم نیست)
  const nudgeMx = (raw, mx) => { (raw || []).forEach(x => { [x.created_at, x.updated_at].forEach(t => { if(t && (!mx || t > mx)) mx = t; }); }); return mx; };
  /* درخواست هم‌زمان یکی می‌شود — هنگام باز شدن برنامه پیام‌ها، نظرها و نشان‌ها هم‌زمان همین فهرست را می‌خواستند و چند بار دریافت می‌شد */
  let nudgeBusy = null;
  function loadAllNudges(force){
    if(nudgeBusy && !force) return nudgeBusy;
    const p = loadAllNudges0(force); nudgeBusy = p;
    p.then(() => { if(nudgeBusy === p) nudgeBusy = null; }, () => { if(nudgeBusy === p) nudgeBusy = null; });
    return p;
  }
  async function loadAllNudges0(force){
    if(!force && nudgeCache.t && (Date.now() - nudgeCache.t) < NUDGE_TTL) return nudgeCache.rows;
    let rows = nudgeCache.rows, mx = nudgeCache.mx || '', full = nudgeCache.full || 0;
    /* کلید حافظه = کاربر + پروژه */
    const me = activeUserName(), ck = me + '|' + (function(){ try{ return pjHdrId() || ''; }catch(e){ return ''; } })();
    if(nudgeCache.who && nudgeCache.who !== ck){ rows = []; mx = ''; full = 0; }
    try{
      if(BACKEND === 'supabase'){
        const notData = '&kind=not.in.(' + encodeURIComponent(NUDGE_DATA_KINDS.map(k => '"' + k + '"').join(',')) + ')';
        const cols = NUDGE_COLS + (NUDGE_UPD ? ',updated_at' : '');
        const fullDue = !mx || !rows || !rows.length || nudgeCache.who !== ck || Date.now() - full > (NUDGE_UPD ? 10 : 3) * 60000;
        if(!fullDue){
          /* فقط آنچه بعد از آخرین دریافت آمده یا عوض شده */
          const since = encodeURIComponent(mx);
          const dq = NUDGE_UPD ? '&or=' + encodeURIComponent('(created_at.gt."' + mx + '",updated_at.gt."' + mx + '")') : '&created_at=gt.' + since;
          const raw = await supaFetch('nudges?select=' + cols + notData + dq + '&order=created_at.desc&limit=500');
          if(raw && raw.length){
            const fresh = raw.map(x => fromSupa('nudges', x)), ids = new Set(fresh.map(r => String(pick(r,N.id))));
            rows = fresh.concat((rows || []).filter(r => !ids.has(String(pick(r,N.id)))));
            mx = nudgeMx(raw, mx);
          }
        }else{
          /* ردیف‌های داده‌ای (انبار، کیفیت، بودجه، کاور پروفایل…) لودر خودشان را دارند؛
             کاور پروفایل عکس base64 است و هر ۲۵ ثانیه دانلود و پردازشش گوشی را هنگ می‌کرد */
          let raw;
          try{ raw = await supaFetch('nudges?select=' + NUDGE_COLS + (NUDGE_UPD !== false ? ',updated_at' : '') + notData + '&order=created_at.desc&limit=600'); if(NUDGE_UPD == null) NUDGE_UPD = true; }
          catch(er){ if(NUDGE_UPD == null && er && (er.status === 400 || /42703|updated_at/.test(String(er.message)))){ NUDGE_UPD = false; raw = await supaFetch('nudges?select=' + NUDGE_COLS + notData + '&order=created_at.desc&limit=600'); } else throw er; }
          rows = (raw || []).map(x => fromSupa('nudges', x));
          let mx2 = nudgeMx(raw, '');
          /* پیام‌های خودِ کاربر جدا گرفته می‌شوند: پیش‌تر ردیف‌های سیستمی (آپلود، نقص
             گزارش، نظر…) جای پیام‌ها را در ۶۰۰ ردیف آخر می‌گرفتند و پیام‌ها گم می‌شدند */
          try{
            if(me){
              const qv = v => '"' + String(v).replace(/"/g, '') + '"';
              const orq = '(to_name.eq.' + qv(me) + ',from_name.eq.' + qv(me) + ',to_name.eq.' + qv(PUBLIC_ROOM) + ',to_name.like.' + qv('گروه:*') + ')';
              const rawM = await supaFetch('nudges?select=' + NUDGE_COLS + (NUDGE_UPD ? ',updated_at' : '') + '&kind=eq.' + encodeURIComponent(MSG_KIND)
                + '&or=' + encodeURIComponent(orq) + '&order=created_at.desc&limit=1500');
              const seen = new Set(rows.map(r => String(pick(r,N.id))));
              (rawM || []).forEach(x => { const r = fromSupa('nudges', x); if(!seen.has(String(pick(r,N.id)))){ seen.add(String(pick(r,N.id))); rows.push(r); } });
              mx2 = nudgeMx(rawM, mx2);
            }
          }catch(e){}
          mx = mx2; full = Date.now();
        }
      }else{
        const b = await fetchBundle(normDate(dateInput.value) || todayShamsi());
        rows = b.nudges || [];
      }
    }catch(e){}
    nudgeCache = {t: Date.now(), rows: rows, mx, full, who: ck};
    return rows;
  }

  /* هر جا پیام یا تلنگر تازه‌ای رد و بدل شد، این را صدا بزن */
  async function syncInbox(){
    try{
      await loadMessages(true);
      if(typeof loadNotif === 'function') await loadNotif(false);
      if(typeof refreshBell === 'function') refreshBell();
    }catch(e){}
  }
  window.syncInbox = syncInbox;

  async function loadMessages(force){
    try{
      allMessages = await loadAllNudges(force);
      try{ buildReactCache(allMessages); }catch(e){}
      refreshUnreadMap();
      const me = activeUserName();
      const seenM = new Set();
      const unread = allMessages.reduce((n, r) => {
        if(pick(r,N.kind) !== MSG_KIND) return n;   // تلنگر و نظر در زنگوله شمرده می‌شوند
        if(pick(r,N.state) === 'خوانده‌شده') return n;
        const toMe = nameKey(pick(r,N.to)) === nameKey(me);
        if(!toMe) return n;   // اتاق‌ها (عمومی و گروه) جدا و برای هر کاربر شمرده می‌شوند
        const id = String(pick(r,N.id) || '');
        if(id && seenM.has(id)) return n;
        if(id) seenM.add(id);
        return n + 1;
      }, 0) + (function(){ try{ return roomsUnreadAll(); }catch(e){ return 0; } })();
      const el = document.getElementById('msgCount');
      if(el){
        el.hidden = !unread;
        el.textContent = unread ? (unread > 99 ? '+۹۹' : toFa(unread)) : '';
        el.title = unread ? (toFa(unread) + ' پیام خوانده‌نشده') : '';
      }
      if(typeof refreshBell === 'function') refreshBell();
    }catch(e){}
  }

