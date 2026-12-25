  /* ====== دورهٔ همکاری پرسنل ======
     هر نفر «از تاریخ / تا تاریخ» دارد (آخرین ثبت معتبر است). کسی که دوره‌اش
     تمام شده از فهرست‌ها، انتخاب‌گرها و گزارش‌دهنده‌های الزامی بیرون می‌رود؛
     سوابقش سر جایش می‌ماند. کارهای باز او پیش از پایان به نفر دیگری سپرده می‌شود. */
  const STAFF_KIND = 'دوره همکاری';
  let staffSpan = {};
  const staffDk = d => { try{ return dayKey(d) || ''; }catch(e){ return ''; } };
  async function staffLoad(){
    try{
      const raw = await supaFetch('nudges?select=id,created_at,to_name,message&kind=eq.' + encodeURIComponent(STAFF_KIND) + '&order=created_at.asc&limit=3000') || [];
      const m = {};
      raw.forEach(x => { let o = {}; try{ o = JSON.parse(x.message || '{}') || {}; }catch(e){} if(x.to_name) m[nameKey(x.to_name)] = Object.assign({}, o, {at: x.created_at}); });
      staffSpan = m;
    }catch(e){}
    /* ادمین که سامانه را باز کند، حساب کسانی که دوره‌شان گذشته بسته می‌شود */
    try{
      if(isAdminUser()) for(const p of (peopleRows || [])){
        if(p.name && p.active !== false && staffGone(p.name) && !isAdminName(p.name)){ try{ await savePerson(p.name, {active: false}); p.active = false; }catch(e){} }
      }
    }catch(e){}
    return staffSpan;
  }
  const staffOf = n => staffSpan[nameKey(n)] || null;
  /* در این تاریخ (پیش‌فرض امروز) خارج از دورهٔ همکاری است؟ */
  function staffGone(n, d){
    const s = staffOf(n); if(!s) return false;
    const k = staffDk(d || todayShamsi()); if(!k) return false;
    if(s.to && k > staffDk(s.to)) return true;
    return false;
  }
  function staffOut(n, d){
    const s = staffOf(n); if(!s) return false;
    const k = staffDk(d || todayShamsi()); if(!k) return false;
    return !!((s.to && k > staffDk(s.to)) || (s.from && k < staffDk(s.from)));
  }
  window.staffGone = staffGone;
  /* x: h کارهای تحویل‌شده {t,k,id,to,d}، dp جانشین؛ an روز اعلام رفتن؛ آنچه داده نشود همان قبلی می‌ماند */
  async function staffSave(n, from, to, note, x){
    const s = staffOf(n) || {}, o = {from: from || '', to: to || '', note: note || '', by: activeUserName()}, h = (x && x.h) || s.h || [], dp = x && x.dp != null ? x.dp : s.dp; if(h.length) o.h = h.slice(-60); if(dp) o.dp = dp; if(o.to) o.an = (s.to && s.an) || todayShamsi();
    await supaFetch('nudges', {method:'POST', body:[{date_fa: todayShamsi(), from_name: activeUserName(), to_name: n, kind: STAFF_KIND,
      item_id: '', title: 'دوره همکاری', message: JSON.stringify(o), seen: true}]});
    staffSpan[nameKey(n)] = Object.assign({}, o, {at: new Date().toISOString()});
  }
  /* کارهای باز یک نفر: فعالیت‌ها (مسئول ۱/۲) و اسناد دفتر فنی (مسئول، پیگیری، بررسی داخلی) */
  async function staffOpenWork(n){
    const k = nameKey(n), out = {tasks: [], docs: []};
    let b = null; try{ b = await fetchBundle(normDate(dateInput.value) || todayShamsi()); }catch(e){}
    ((b && b.tasks) || []).forEach(r => {
      const id = pick(r,T.id); if(!id) return;
      let st = ''; try{ st = taskStatus(r).cls; }catch(e){}
      if(st === 'done') return;
      const m1 = nameKey(pick(r,T.m1)) === k, m2 = nameKey(pick(r,T.m2)) === k;
      if(m1 || m2) out.tasks.push({id: String(id), t: String(pick(r,T.title) || 'فعالیت'), m1, m2});
    });
    const A = (b && b.admin) || {};
    [['statements','statement'],['contracts','contract'],['letters','letter'],['designs','design'],['minutes','minute']].forEach(([tbl, kind]) => (A[tbl] || []).forEach(r => {
      const id = pick(r,AD.id); if(!id) return;
      let done = false;
      if(kind === 'minute') done = mnDone(r);
      else{ try{ done = admDoneState(kind, r).cls === 'ok'; }catch(e){} }
      if(done) return;
      const own = nameKey(pick(r, AD_OWNER[kind])) === k;
      const fol = kind === 'minute' && nameKey(pick(r,AD.mFollow)) === k;
      const rvs = String(pick(r,AD.rvWho) || '');
      const inRv = (kind === 'statement' || kind === 'contract') && rvs.split(/[|،,]/).some(x => nameKey(x) === k);
      if(!own && !fol && !inRv) return;
      let t = ''; try{ t = (KIND_LABEL[kind] || '') + ' ' + (pick(r, AD[ADM_NO_KEYS[kind]] || []) || ''); }catch(e){}
      if(kind === 'minute') t = 'بند صورتجلسه — ' + String(pick(r,AD.mText) || '').slice(0, 40);
      out.docs.push({tbl, kind, id: String(id), t: toFa(t.trim()), own, fol, inRv, rvs});
    }));
    return out;
  }
  async function staffTransfer(from, to, W){
    const errs = []; let n = 0;
    for(const x of W.tasks){
      const body = {}; if(x.m1) body.owner1 = to; if(x.m2) body.owner2 = to;
      try{ await supaFetch('tasks?id=eq.' + encodeURIComponent(x.id), {method:'PATCH', body}); n++; }catch(e){ errs.push(x.t); }
    }
    for(const x of W.docs){
      const body = {};
      if(x.own) body.owner = to;
      if(x.fol) body.follower = to;
      if(x.inRv) body.reviewers = x.rvs.split(/([|،,])/).map(t => nameKey(t) === nameKey(from) ? t.replace(t.trim(), to) : t).join('');
      try{ await supaFetch(x.tbl + '?id=eq.' + encodeURIComponent(x.id), {method:'PATCH', body}); n++; }catch(e){ errs.push(x.t); }
    }
    try{ clearNetCache(); }catch(e){}
    return {n, errs};
  }
  /* ردیف‌های تحویل برای سابقهٔ شخص */
  const staffHand = (W, to) => W.tasks.map(x => ['task', x]).concat(W.docs.map(x => [x.kind, x])).map(([k, x]) => ({t: String(x.t).slice(0, 90), k, id: String(x.id), to, d: todayShamsi()}));
  /* پنجرهٔ «پایان همکاری»: تاریخ پایان، جانشین و فهرست کارهای باز. تا روز آخر می‌شود کارها را یکی‌یکی از کارت شخص سپرد */
  async function staffLeaveOpen(name, after){
    moDrop('stfBg'); const bg = moGone(document.createElement('div'));
    bg.className = 'modal-bg hm-add-bg'; bg.id = 'stfBg';
    const s = staffOf(name) || {};
    const ppl = listNames().filter(x => nameKey(x) !== nameKey(name));
    bg.innerHTML = '<div class="hm-add stf" role="dialog" aria-modal="true" aria-label="پایان همکاری">'
      + '<div class="hma-grab" aria-hidden="true"></div>'
      + '<div class="hma-h"><span class="hma-hi stf-hi">' + (HM_I.people || '') + '</span><b>پایان همکاری</b><small>' + esc(name) + '</small><button type="button" class="hma-x" aria-label="بستن">' + icon('x', 'xi') + '</button></div><div class="stf-b"><div class="stf-g"><label class="field"><span>آخرین روز همکاری</span><input type="text" class="date-in stf-to" inputmode="numeric" value="' + esc(toFa(s.to || todayShamsi())) + '"></label>'
      +   '<label class="field"><span>کارها سپرده شود به</span><select class="stf-rep"><option value="">بعداً، یکی‌یکی از کارت شخص</option>'
      +     ppl.map(p => '<option value="' + esc(p) + '"' + (s.dp && nameKey(s.dp) === nameKey(p) ? ' selected' : '') + '>' + esc(p) + '</option>').join('') + '</select></label></div>'
      +   '<div class="stf-w"><div class="stf-ld"><i class="hm-dots"></i> در حال یافتن کارهای باز…</div></div>'
      +   '<label class="stf-ck"><input type="checkbox" class="stf-off" checked><span>بعد از این تاریخ حساب ورودش بسته شود و از همهٔ فهرست‌ها برداشته شود</span></label>'
      +   '<div class="stf-a"><button type="button" class="mini go stf-go">ثبت پایان همکاری</button><button type="button" class="mini stf-cancel">انصراف</button></div>'
      + '</div></div>';
    document.body.appendChild(bg);
    document.body.style.overflow = 'hidden';
    const close = () => { document.body.style.overflow = document.getElementById('ctProfModal') ? 'hidden' : ''; bg.remove(); };
    bg.addEventListener('click', e => { if(e.target === bg || e.target.closest('.hma-x, .stf-cancel')) close(); });
    const W = await staffOpenWork(name);
    const wbox = bg.querySelector('.stf-w');
    const all = W.tasks.map(x => ({t: x.t, g: 'فعالیت'})).concat(W.docs.map(x => ({t: x.t, g: x.inRv && !x.own ? 'بررسی داخلی' : 'دفتر فنی'})));
    if(wbox) wbox.innerHTML = all.length
      ? '<div class="stf-wh"><b>' + toFa(all.length) + ' کار باز</b><small>با انتخاب یک نفر، همه همین الان به او سپرده می‌شود؛ کارهای بسته‌شده به نام خودش می‌ماند.</small></div>'
        + '<ul class="stf-l">' + all.slice(0, 40).map(x => '<li><em>' + esc(x.g) + '</em>' + esc(x.t) + '</li>').join('') + (all.length > 40 ? '<li class="more">و ' + toFa(all.length - 40) + ' مورد دیگر</li>' : '') + '</ul>'
      : '<div class="stf-wh ok"><b>کار بازی ندارد</b><small>فقط دورهٔ همکاری بسته می‌شود.</small></div>';
    bg.querySelector('.stf-go').addEventListener('click', async ev => {
      const btn = ev.currentTarget;
      const to = normDate(bg.querySelector('.stf-to').value);
      const rep = bg.querySelector('.stf-rep').value;
      if(!to){ showDialog('warn', 'تاریخ لازم است', 'آخرین روز همکاری را وارد کنید.'); return; }
      if(all.length && !rep && staffDk(to) < staffDk(todayShamsi())){ showDialog('warn', 'یک نفر را انتخاب کنید', 'آخرین روز گذشته است؛ کارهای باز باید به کسی سپرده شود.'); return; }
      btn.disabled = true; btn.textContent = 'در حال ثبت…';
      try{
        let r = {n: 0, errs: []};
        if(all.length && rep) r = await staffTransfer(name, rep, W);
        await staffSave(name, s.from || '', to, s.to ? s.note : '', {h: (s.to ? s.h || [] : []).concat(r.n ? staffHand(W, rep).filter(x => r.errs.indexOf(x.t) === -1) : [])});
        const off = bg.querySelector('.stf-off').checked;
        if(off && staffDk(to) < staffDk(todayShamsi())) await savePerson(name, {active: false});
        if(rep && r.n) try{ await nudgeTo(rep, MSG_KIND, '', toFa(r.n) + ' کار باز ' + name + ' (پایان همکاری: ' + toFa(to) + ') به شما سپرده شد. در کارتابل و دفتر فنی می‌بینید.'); }catch(e){}
        close();
        showDialog(r.errs.length ? 'warn' : 'ok', 'ثبت شد',
          'دورهٔ همکاری ' + name + ' تا ' + toFa(to) + ' ثبت شد.' + (r.n ? '\n' + toFa(r.n) + ' کار به ' + rep + ' سپرده شد.' : '')
          + (r.errs.length ? '\nاین موارد منتقل نشد: ' + r.errs.join('، ') : ''));
        try{ await loadPeople(true); }catch(e){}
        try{ renderAdminPanel(); }catch(e){}
        try{ homeSoon(); }catch(e){}
        if(after) after();
      }catch(e){
        btn.disabled = false; btn.textContent = 'ثبت پایان همکاری';
        showDialog('err', 'ثبت نشد', String(e && e.message || e));
      }
    });
  }
  document.addEventListener('click', async e => {
    const sp = e.target.closest('[data-u-span]');
    if(sp){
      e.stopPropagation();
      const n = sp.dataset.uSpan, host = sp.closest('[data-user-row]');
      const f = normDate((host.querySelector('.u-sp-from') || {}).value || '') || '';
      const t = normDate((host.querySelector('.u-sp-to') || {}).value || '') || '';
      if(f && t && staffDk(t) < staffDk(f)){ showDialog('warn', 'بازه درست نیست', 'تاریخ پایان پیش از تاریخ شروع است.'); return; }
      sp.disabled = true;
      try{
        await staffSave(n, f, t, '');
        if(t && staffDk(t) < staffDk(todayShamsi())) await savePerson(n, {active: false});
        showDialog('ok', 'ثبت شد', 'دورهٔ همکاری ' + n + (f ? ' از ' + toFa(f) : '') + (t ? ' تا ' + toFa(t) : ' (ادامه دارد)') + ' ثبت شد.');
        try{ await loadPeople(true); }catch(e2){}
        try{ renderAdminPanel(); }catch(e2){}
      }catch(e2){ showDialog('err', 'ثبت نشد', String(e2 && e2.message || e2)); }
      finally{ sp.disabled = false; }
      return;
    }
    const lv = e.target.closest('[data-u-leave]');
    if(lv){ e.stopPropagation(); staffLeaveOpen(lv.dataset.uLeave); }
  }, true);

  async function savePerson(name, patch){
    /* پروژهٔ غیر اصلی: سمت مال عضویت همان پروژه است، نه حساب */
    /* پروژهٔ غیر اصلی: سمت و نوع دسترسی مال عضویت همین پروژه است، نه حساب؛ تغییرشان به پروژهٔ دیگر نمی‌رسد */
    if(patch && (Object.prototype.hasOwnProperty.call(patch, 'role') || Object.prototype.hasOwnProperty.call(patch, 'level'))){ let scoped = false; try{ scoped = !!(window.__pjScoped && window.__pjScoped() && window.pjScopePatch); }catch(e){}
      if(scoped){ const q = {}; if('role' in patch) q.role = patch.role || ''; if('level' in patch) q.level = window.accKindOf ? window.accKindOf(patch.level) : +patch.level || 3;
        await window.pjScopePatch(name, q); patch = Object.assign({}, patch); delete patch.role; delete patch.level;
        if(!Object.keys(patch).length){ try{ window.refreshWhoChip && window.refreshWhoChip(); }catch(e){} return; } } }
    /* کاربر صفر را فقط خودش تغییر می‌دهد (سطح، فعال/غیرفعال، نقش) */
    try{ if(isRootName(name) && !isRootUser()) throw new Error('ادمین اصلی سامانه را فقط خودش می‌تواند تغییر دهد.'); if(isRootName(name) && patch && (patch.active === false || (patch.level != null && +patch.level !== 1))) throw new Error('ادمین اصلی سامانه غیرفعال یا کم‌سطح نمی‌شود.'); }catch(e){ if(e && e.message && /ادمین اصلی/.test(e.message)) throw e; }
    await supaFetch('people?on_conflict=name', {
      method:'POST', headers:{'Prefer':'resolution=merge-duplicates'},
      body:[Object.assign({name}, patch)]
    });
    /* فرد تازه/تغییرکرده همان لحظه در فهرست‌ها و انتخابگرها (بی‌بارگذاری دوباره) */
    try{ [window.__peopleAll, peopleRows].forEach(L => { if(!Array.isArray(L)) return; const x = L.find(p => nameKey(p.name) === nameKey(name)); if(x) Object.assign(x, patch); else L.push(Object.assign({name}, patch)); }); }catch(e){}
    try{ peopleAt = 0; loadPeople(true).then(() => { try{ window.dispatchEvent(new CustomEvent('pm:people', {detail: {name}})); }catch(e){} }); }catch(e){}
  }

  let loginName = '';
  function showLoginStep(name){
    loginName = name || '';
    document.getElementById('userList').hidden = !!name;
    /* گام‌های صفحهٔ ورود: انتخاب نام ← رمز عبور */
    try{
      const rb = document.getElementById('userReqBtn'); if(rb) rb.hidden = !!name;
      const rq = document.getElementById('userReq'); if(rq && name) rq.hidden = true;
      const st = document.getElementById('authStepT'), ss = document.getElementById('authStepS');
      if(st) st.textContent = name ? 'رمز عبور' : 'ورود به سامانه';
      if(ss) ss.textContent = name ? 'رمز خود را وارد کنید' : 'سامانهٔ مدیریت پروژه';
      document.querySelectorAll('#userModal .auth-steps i').forEach((x, i) => x.classList.toggle('on', i === 0 || !!name));
      const td = document.getElementById('authToday');
      if(td && !td.textContent) td.textContent = faDateLong(todayShamsi()) || toFa(todayShamsi());
    }catch(e){}
    try{
      const sb = document.getElementById('authSearchBox');
      if(sb && name) sb.hidden = true;
      const ld = document.querySelector('#userModal .auth-lead'); if(ld) ld.hidden = !!name;
    }catch(e){}
    document.getElementById('userPass').hidden = !name;
    document.getElementById('userPassNote').textContent = '';
    document.getElementById('userPassInput').value = '';
    document.getElementById('userPassNew').hidden = true;
    document.getElementById('userPassNew1').value = '';
    document.getElementById('userPassNew2').value = '';
    if(!name) return;
    document.getElementById('userPassAva').innerHTML = avatarHtml(name, 'lg');
    document.getElementById('userPassName').textContent = name;
    document.getElementById('userPassRole').textContent = roleOf(name) || '';
    setTimeout(() => document.getElementById('userPassInput').focus(), 100);
  }

  async function openUserModal(){
    const bg = document.getElementById('userModal');
    const box = document.getElementById('userList');
    await loadPeople();
    showLoginStep('');
    const names = listNamesAll();
    box.innerHTML = names.map((n, i) =>
      '<button type="button" class="user-btn" data-user="'+esc(n)+'" '
      + 'style="--si:' + Math.min(i, 12) + '">'
      + avatarHtml(n) + '<span>'+esc(n)+'</span>'
      + adminBadge(n)
      + (roleOf(n) ? '<span class="pill sk" style="margin-inline-start:auto;">'+esc(roleOf(n))+'</span>' : '')
      + '</button>').join('')
      || '<div class="empty">فهرست نام‌ها هنوز بارگذاری نشده است.</div>';
    /* سلامِ متناسب با ساعت، و جست‌وجو وقتی فهرست بلند است */
    try{

      const sb = document.getElementById('authSearchBox');
      const si = document.getElementById('authSearch');
      /* فهرست کامل نام‌ها به هر بازدیدکننده نشان داده نمی‌شد؛ از دو حرف به بعد حداکثر ۶ پیشنهاد */
      if(sb) sb.hidden = false;
      if(si){ si.value = ''; setTimeout(() => { try{ si.focus(); }catch(e){} }, 120); }
      box.querySelectorAll('.user-btn').forEach(ub => ub.classList.add('hide'));
      box.dataset.q = '';
    }catch(e){}
    document.getElementById('userModalX').hidden = !currentUser;
    bg.hidden = false;
    applyLoginGate();
  }

  (function(){
    const bg = document.getElementById('userModal');
    document.getElementById('userModalX').addEventListener('click', () => {
      if(!currentUser) return;          // بدون ورود، بستن ممکن نیست
      bg.hidden = true;
    });
    /* کلیک روی پس‌زمینه و کلید Esc هم پنجرهٔ ورود را نمی‌بندد */
    bg.addEventListener('click', e => {
      if(e.target === bg && !currentUser) e.stopPropagation();
    }, true);
    document.addEventListener('keydown', e => {
      if(e.key === 'Escape' && !currentUser && !bg.hidden){
        e.stopPropagation(); e.preventDefault();
      }
    }, true);
    document.getElementById('userList').addEventListener('click', e => {
      const b = e.target.closest('button[data-user]');
      if(!b) return;
      showLoginStep(b.dataset.user);
    });
    const authSearch = document.getElementById('authSearch');
    if(authSearch){
      authSearch.addEventListener('input', () => {
        /* عنوان‌ها (آقای، خانم، مهندس…) در جست‌وجو حساب نمی‌شوند؛ باید بخشی از خود نام را نوشت */
        const HON = /(^|\s)(آقای|اقای|آقا|خانم|مهندس|دکتر|استاد|جناب|سرکار)(?=\s|$)/g;
        const bare = v => nameKey(String(v || '').replace(HON, ' ')).replace(/\s+/g, ' ').trim();
        const q = bare(authSearch.value); let n = 0;
        document.querySelectorAll('#userList .user-btn').forEach(ub => {
          const hit = q.replace(/\s/g, '').length >= 2 && bare(ub.dataset.user).indexOf(q) !== -1 && n < 6;
          if(hit) n++;
          ub.classList.toggle('hide', !hit);
        });
        const L = document.getElementById('userList'); if(L) L.dataset.q = q.length >= 2 ? (n ? 'hit' : 'none') : '';
        clearTimeout(findT); if(!n && !currentUser && q.replace(/\s/g, '').length >= 3) findT = setTimeout(() => findName(q, authSearch.value), 300);
      });
      /* فهرست افراد پیش از ورود بسته است: نام از سرور پرسیده می‌شود (تابع pm_login_find؛ حداکثر ۳ نام، بی‌سمت و سطح) */
      let findT = 0;
      const findName = async (q, typed) => {
        let r = []; try{ r = await supaRpc('pm_login_find', {p_q: q}); }catch(e){}
        const box = document.getElementById('userList'); if(authSearch.value !== typed || !box) return;
        box.querySelectorAll('[data-found]').forEach(x => x.remove()); if(!Array.isArray(r) || !r.length) return;
        box.querySelectorAll('.empty').forEach(x => x.remove());
        box.insertAdjacentHTML('beforeend', r.slice(0, 3).map(n => '<button type="button" class="user-btn" data-found="1" data-user="' + esc(n) + '">' + avatarHtml(n) + '<span>' + esc(n) + '</span></button>').join(''));
        box.dataset.q = 'hit';
      };
      /* با Enter، اولین نامِ پیداشده انتخاب می‌شود */
      authSearch.addEventListener('keydown', e => {
        if(e.key !== 'Enter') return;
        e.preventDefault();
        const first = document.querySelector('#userList .user-btn:not(.hide)');
        if(first) first.click();
      });
    }
    document.getElementById('userPassBack').addEventListener('click', () => showLoginStep(''));

    const reqBox = document.getElementById('userReq');
    document.getElementById('userReqBtn').addEventListener('click', () => {
      try{ document.getElementById('authStepT').textContent = 'درخواست حساب';
           document.getElementById('authStepS').textContent = 'نام و سمت خود را بنویسید تا مدیر تأیید کند';
           const sb = document.getElementById('authSearchBox'); if(sb) sb.hidden = true;
           const ld = document.querySelector('#userModal .auth-lead'); if(ld) ld.hidden = true; }catch(e){}
      document.getElementById('userList').hidden = true;
      document.getElementById('userReqBtn').hidden = true;
      reqBox.hidden = false;
    });
    document.getElementById('reqBack').addEventListener('click', () => {
      reqBox.hidden = true;
      try{ showLoginStep(''); const sb = document.getElementById('authSearchBox');
           if(sb) sb.hidden = document.querySelectorAll('#userList .user-btn').length <= 6; }catch(e){}
      document.getElementById('userList').hidden = false;
      document.getElementById('userReqBtn').hidden = false;
    });
    /* فهرست سمت‌ها را همین‌جا پر می‌کنیم؛ خالی ماندنش باعث می‌شد
       کاربر تازه بدون سمت ثبت شود. */
    /* بعد از اجرای کل اسکریپت پر می‌شود: ROLE_LIST پایین‌تر تعریف شده
       و اگر همین‌جا بخوانیمش هنوز ساخته نشده و فهرست خالی می‌ماند. */
    setTimeout(function fillReqRole(){
      const sel = document.getElementById('reqRole');
      if(!sel || sel.options.length > 1) return;
      try{
        ROLE_LIST.filter(r => r !== '—').forEach(r => {
          const o = document.createElement('option'); o.value = r; o.textContent = r;
          sel.appendChild(o);
        });
      }catch(e){}
    }, 0);
    document.getElementById('reqGo').addEventListener('click', async e => {
      const btn = e.currentTarget;
      const note = document.getElementById('reqNote');
      const nm2 = document.getElementById('reqName').value.trim();
      const rl = document.getElementById('reqRole').value.trim();
      if(nm2.length < 3){ note.textContent = 'نام کامل را وارد کنید.'; return; }
      if(!rl){ note.textContent = 'سمت خود را انتخاب کنید.'; return; }
      const rp1 = (document.getElementById('reqPass1') || {}).value || '', rp2 = (document.getElementById('reqPass2') || {}).value || '';
      const wk0 = pwWeakMsg(rp1.trim());
      if(wk0){ note.textContent = wk0; return; }
      if(rp1 !== rp2){ note.textContent = 'دو رمز یکسان نیستند.'; return; }
      btn.disabled = true;
      try{
        /* درخواست همراه رمز خودِ متقاضی روی سرور ثبت می‌شود (رمز هرگز ذخیرهٔ ساده نمی‌شود) */
        let r0 = null;
        try{ r0 = await supaRpc('request_account', {p_name: nm2, p_role: rl, p_hash: await sha256(toEn(rp1.trim()))}); }catch(e0){ r0 = (e0 && e0.status === 404) ? 'old' : {ok:false, reason: 'net'}; }
        if(r0 === 'old') await savePerson(nm2, {role: rl || null, pending: true, active: false, must_change: true});
        else if(!r0 || r0.ok !== true){
          note.textContent = (r0 && r0.reason === 'exists') ? 'این نام از قبل ثبت شده است.'
            : (r0 && r0.reason === 'busy') ? 'درخواست‌های زیادی در انتظار است؛ با مدیر تماس بگیرید.'
            : (r0 && r0.reason === 'weak') ? 'این رمز قابل قبول نیست.' : 'ثبت درخواست انجام نشد.';
          btn.disabled = false; return;
        }
        note.style.color = 'var(--ok)';
        note.textContent = 'درخواست ثبت شد؛ پس از تأیید مدیر می‌توانید وارد شوید.';
      }catch(err){
        note.textContent = 'ثبت درخواست انجام نشد.';
      }
      btn.disabled = false;
    });

    /* دکمهٔ چشم: نمایش و پنهان کردن رمز */
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-pw-toggle]');
      if(!b) return;
      e.preventDefault();
      const inp = document.getElementById(b.dataset.pwToggle);
      if(!inp) return;
      const show = inp.type === 'password';
      inp.type = show ? 'text' : 'password';
      b.classList.toggle('on', show);
      b.setAttribute('aria-label', show ? 'پنهان کردن رمز' : 'نمایش رمز');
      inp.focus();
    });

    document.getElementById('userPassGo').addEventListener('click', async e => {
      const btn = e.currentTarget;
      const note = document.getElementById('userPassNote');
      const pass = document.getElementById('userPassInput').value.trim();
      if(!pass){ note.textContent = 'رمز را وارد کنید.'; return; }
      // نام مستعار با همان حساب نام اصلی وارد می‌شود
      try{ loginName = canonicalName(loginName); }catch(e){}

      btn.disabled = true;
      await loadPeople();
      const row = personRow(loginName) || {};
      /* رقم‌های رمز یک‌شکل می‌شوند (صفحه‌کلید فارسی گوشی «۱۲۳» می‌نویسد)؛
         رمزهای قدیمی که با رقم فارسی ساخته شده‌اند هم هنوز پذیرفته می‌شوند */
      let hash = await sha256(toEn(pass));

      // مقایسه فقط روی سرور
      let chk = await loginCheck(loginName, hash);
      if(chk && chk.ok !== true && toEn(pass) !== pass && ['inactive', 'locked', 'nopass', 'notfound'].indexOf(chk.reason) === -1){
        const h2 = await sha256(pass), c2 = await loginCheck(loginName, h2);
        if(c2 && c2.ok === true){ chk = c2; hash = h2; }
      }
      if(!chk){
        btn.disabled = false;
        note.textContent = 'اتصال به سرور برقرار نشد؛ کمی بعد دوباره تلاش کنید.';
        return;
      }
      const okPass = chk.ok === true;
      const first  = chk.first === true;
      if(okPass && chk.token) window.pmTok(chk.token);
      if(!okPass && chk.reason === 'inactive'){
        btn.disabled = false;
        note.textContent = 'حساب شما غیرفعال شده است؛ با مدیر تماس بگیرید.';
        return;
      }
      if(!okPass && chk.reason === 'locked'){
        btn.disabled = false;
        note.textContent = 'به‌خاطر چند تلاش ناموفق، ورود این حساب ' + toFa(chk.minutes || 15) + ' دقیقه قفل است.';
        return;
      }
      if(!okPass && chk.reason === 'nopass'){
        btn.disabled = false;
        note.textContent = 'برای این حساب هنوز رمزی تعیین نشده؛ از مدیر سامانه بخواهید یک رمز موقت به شما بدهد.';
        return;
      }
      if(!okPass && chk.reason === 'notfound'){
        btn.disabled = false;
        note.textContent = 'این نام در فهرست کاربران نیست.';
        return;
      }
      if(!okPass){
        btn.disabled = false;
        note.textContent = 'رمز درست نیست.' + (chk.left ? ' ' + toFa(chk.left) + ' تلاش دیگر تا قفل موقت.' : '');
        return;
      }
      if(row.active === false){
        btn.disabled = false;
        note.textContent = 'حساب شما غیرفعال شده است؛ با مدیر تماس بگیرید.';
        return;
      }

      const needsChange = first || chk.must_change === true;
      const newBox = document.getElementById('userPassNew');
      if(needsChange && newBox.hidden){
        newBox.hidden = false;
        note.textContent = 'برای ورود، رمز تازه‌ای انتخاب کنید.';
        btn.disabled = false;
        return;
      }
      if(needsChange){
        const n1 = document.getElementById('userPassNew1').value.trim();
        const n2 = document.getElementById('userPassNew2').value.trim();
        const wk = pwWeakMsg(n1);
        if(wk){ note.textContent = wk; btn.disabled = false; return; }
        if(n1 !== n2){ note.textContent = 'دو رمز یکسان نیستند.'; btn.disabled = false; return; }
        if(toEn(n1) === toEn(pass)){ note.textContent = 'رمز تازه باید با رمز موقت فرق داشته باشد.'; btn.disabled = false; return; }
        const newHash = await sha256(toEn(n1));
        const res = await changePass(loginName, first ? '' : hash, newHash);
        if(!res || res.ok !== true){
          note.textContent = (res && res.reason === 'weak') ? 'این رمز قابل قبول نیست؛ رمز دیگری انتخاب کنید.'
            : 'تغییر رمز انجام نشد؛ دوباره تلاش کنید.';
          btn.disabled = false;
          return;
        }
        chk.epoch = res.epoch;
        if(res.token) window.pmTok(res.token);
        // سمتی که ادمین ثبت کرده دست نمی‌خورد؛ فقط اگر خالی است پر می‌شود
        if(!row.role && roleOf(loginName)){
          try{ await savePerson(loginName, {role: roleOf(loginName)}); }catch(e){}
        }
      }

      btn.disabled = false;
      setSessionEpoch(chk.epoch);
      applyUser(loginName);
      bg.hidden = true;
      showLoginStep('');
      /* جدول‌ها بسته‌اند و داده‌ها پیش از ورود خوانده نشده بودند: یک بار تازه‌سازی */
      if(pmSec && pmSec.locked) setTimeout(() => location.reload(), 250);
    });

  })();

  // سمت هر نفر در پروژه
  /* سمت هر نفر فقط از حسابش (people.role) یا عضویت پروژه می‌آید؛ جدول ثابت «نام → سمت» حذف شد (۳۷۰، مهاجرت در system_owner.sql) */
