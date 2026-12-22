  function avatarHtml(name, cls, noCount){
    if(!name) return '';
    const img = avatarOf(name);
    const rk = roleTagOf(name);
    const n = noCount ? 0 : ((typeof unreadFromMap !== 'undefined')
      ? (unreadFromMap[nameKey(name)] || 0) : 0);
    return '<span class="ava has-ring '+(cls || '')+' person'+(n ? ' has-msg' : '')+(rk ? ' r-' + rk : '')+(img ? '' : ' noimg' + avaOrg(name))+'" '+(img ? '' : 'style="--ah:' + avaVars(name) + '" ')
      + 'data-person="'+esc(name)+'" '
      + 'title="'+(n ? toFa(n)+' پیام خوانده‌نشده از ' : 'نمایش پروفایل ')+esc(name)+(rk ? ' — ' + ROLE_TAG[rk].t : '')+'" '
      + 'role="button" tabindex="0">'
      + (img ? '<img src="'+esc(img)+'" alt="">' + ctrRing(name) : ctrAvaIn(name))
      + (n ? '<i class="msg-dot">'+toFa(n)+'</i>' : '')
      + '</span>';
  }
  /* طرف‌های پروژه (پیمانکار، کارفرما، مشاور، طراح، مالک، تأمین‌کننده) حلقهٔ رنگ نوعشان را دارند — به‌ویژه وقتی عکس دارند و رنگ پس‌زمینه دیده نمی‌شود */
  function ctrRing(name){ try{ const sd = avaSide(name) || 'pm'; const S = AVA_SIDE[sd]; return '<i class="pty-ring" style="--pr:' + S[0] + ';--prc:var(--ty-' + (PTY_DEF[sd] ? sd : 'pm') + ')" title="' + esc(S[1]) + '" aria-hidden="true"></i>'; }catch(e){ return ''; } }
  /* رنگ هر نوع طرف (پیمانکار، کارفرما، مشاور…) — یک جا برای کل پروژه؛ کارت‌ها، حلقهٔ عکس، برچسب نوع و نشان‌ها از همین رنگ‌ها.
     در lists با kind = PTY_KIND به شکل «cfg¦JSON». */
  const PTY_KIND = 'رنگ طرف‌ها';
  const PTY_DEF = {ctr: '#d2583c', emp: '#c8902a', own: '#7a5bc7', cons: '#239b6c', dsg: '#c4467f', sup: '#1597ad', pm: '#2f6db5'};
  const PTY_LB = [['ctr', 'پیمانکار'], ['emp', 'کارفرما'], ['own', 'مالک / سرمایه‌گذار'], ['cons', 'مشاور و ناظر'], ['dsg', 'طراح'], ['sup', 'تأمین‌کننده'], ['pm', 'پرسنل پروژه']];
  let ptyCol = (function(){ try{ return Object.assign({}, PTY_DEF, JSON.parse(localStorage.getItem('siteLogM.ptyCol') || '{}')); }catch(e){ return Object.assign({}, PTY_DEF); } })();
  const ptyOk = c => /^#[0-9a-f]{6}$/i.test(String(c || ''));
  /* رنگ پیش‌فرض عکس‌های بی‌تصویر (حروف/آدمک) هم از همین رنگ‌ها — ته‌رنگ و اشباع هر نوع */
  const hexHs = c => { const m = /^#?([0-9a-f]{6})$/i.exec(String(c || '')); if(!m) return null; const v = parseInt(m[1], 16), r = (v >> 16 & 255) / 255, g = (v >> 8 & 255) / 255, b = (v & 255) / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, l = (mx + mn) / 2; let h = 0;
    if(d){ h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = Math.round(h * 60); if(h < 0) h += 360; }
    const sa = d ? d / (1 - Math.abs(2 * l - 1)) : 0; return {h, s: Math.round(Math.max(22, Math.min(78, sa * 100)))}; };
  function ptyApply(){ const st = document.documentElement.style; Object.keys(PTY_DEF).forEach(k => { const c = ptyOk(ptyCol[k]) ? ptyCol[k] : PTY_DEF[k]; st.setProperty('--ty-' + k, c);
      const hs = hexHs(c); if(hs && AVA_SIDE[k]){ AVA_SIDE[k][0] = hs.h; AVA_SAT[k] = hs.s; } });
    /* عکس‌های بی‌تصویری که الان روی صفحه‌اند */
    try{ document.querySelectorAll('[style*="--ah:"]').forEach(el => { const nm = el.dataset.person || el.getAttribute('title') || (el.closest('[data-hrprof]') || {}).dataset && el.closest('[data-hrprof]').dataset.hrprof; if(!nm) return;
      const sd = avaSide(String(nm).split(' · ')[0]); if(!sd || !AVA_SIDE[sd]) return; el.style.setProperty('--ah', AVA_SIDE[sd][0]); el.style.setProperty('--as', (AVA_SAT[sd] || 62) + '%'); }); }catch(e){} }
  ptyApply();
  window.ptyColors = () => Object.assign({}, ptyCol);
  async function ptyLoad(){
    if(BACKEND !== 'supabase') return;
    try{ const r = await supaFetch('lists?kind=eq.' + encodeURIComponent(PTY_KIND) + '&select=value&limit=1');
      const v = String((r && r[0] && r[0].value) || ''), i = v.indexOf('¦'); const o = i > 0 ? JSON.parse(v.slice(i + 1)) : {};
      ptyCol = Object.assign({}, PTY_DEF, o); try{ localStorage.setItem('siteLogM.ptyCol', JSON.stringify(o)); }catch(e){} ptyApply(); }catch(e){}
  }
  setTimeout(ptyLoad, 2400);
  const ptyCanEdit = () => { try{ return canAny('org.edit'); }catch(e){ return false; } };
  window.ptyOpen = function(){
    let m = document.getElementById('ptyM'); if(m) m.remove();
    const ed = ptyCanEdit(), cur = Object.assign({}, ptyCol);
    m = document.createElement('div'); m.id = 'ptyM'; m.className = 'modal-bg';
    const row = ([k, lb]) => '<div class="pty-r" data-ptyk="' + k + '"><span class="pty-sw"><i class="pty-av" style="--c:' + cur[k] + '"><i></i></i></span>'
      + '<span class="pty-t"><b>' + esc(lb) + '</b><em class="pty-tag" style="--c:' + cur[k] + '"><i></i>' + esc(lb) + '</em></span>'
      + '<label class="pty-in"><input type="color" value="' + esc(cur[k]) + '"' + (ed ? '' : ' disabled') + ' aria-label="رنگ ' + esc(lb) + '"><code dir="ltr">' + esc(cur[k]) + '</code></label></div>';
    m.innerHTML = '<div class="modal pty-m" role="dialog" aria-label="رنگ طرف‌ها"><div class="pty-hd"><div><b>رنگ طرف‌ها</b><small>رنگ هر نوع طرف در کارت‌ها، حلقهٔ دور عکس، برچسب نوع و نشان‌ها — برای همهٔ کاربران این پروژه</small></div><button type="button" class="pty-x" data-ptyx aria-label="بستن"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'
      + '<div class="pty-l">' + PTY_LB.map(row).join('') + '</div>'
      + (ed ? '<div class="pty-f"><button type="button" class="pty-b" data-ptyreset>رنگ‌های پیش‌فرض</button><button type="button" class="pty-b pri" data-ptysave>ثبت برای همه</button></div>'
            : '<div class="pty-f"><small>فقط مدیر سامانه یا دارندهٔ اجازهٔ «ویرایش ساختار» می‌تواند رنگ‌ها را عوض کند.</small></div>')
      + '</div>';
    document.body.appendChild(m);
    const paintRow = (r, c) => { r.querySelectorAll('[style*="--c"]').forEach(x => x.style.setProperty('--c', c)); const cd = r.querySelector('code'); if(cd) cd.textContent = c; const ip = r.querySelector('input'); if(ip && ip.value !== c) ip.value = c; };
    m.addEventListener('input', e => { const ip = e.target.closest('input[type="color"]'); if(!ip) return; const r = ip.closest('[data-ptyk]'); cur[r.dataset.ptyk] = ip.value; paintRow(r, ip.value); document.documentElement.style.setProperty('--ty-' + r.dataset.ptyk, ip.value); });
    m.addEventListener('click', async e => {
      if(e.target === m || e.target.closest('[data-ptyx]')){ ptyApply(); m.remove(); return; }
      if(e.target.closest('[data-ptyreset]')){ Object.assign(cur, PTY_DEF); m.querySelectorAll('[data-ptyk]').forEach(r => { paintRow(r, cur[r.dataset.ptyk]); document.documentElement.style.setProperty('--ty-' + r.dataset.ptyk, cur[r.dataset.ptyk]); }); return; }
      const sv = e.target.closest('[data-ptysave]'); if(!sv) return;
      sv.disabled = true;
      const o = {}; Object.keys(PTY_DEF).forEach(k => { if(ptyOk(cur[k]) && cur[k].toLowerCase() !== PTY_DEF[k]) o[k] = cur[k].toLowerCase(); });
      try{
        if(BACKEND === 'supabase'){ await listsDel(PTY_KIND); if(Object.keys(o).length) await kxListAdd(PTY_KIND, 'cfg¦' + JSON.stringify(o)); }
        ptyCol = Object.assign({}, PTY_DEF, o); try{ localStorage.setItem('siteLogM.ptyCol', JSON.stringify(o)); }catch(er){} ptyApply();
        m.remove(); try{ shrToast('رنگ طرف‌ها ثبت شد'); }catch(er){}
      }catch(err){ sv.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(err)); }
    });
  };
  document.addEventListener('click', e => { if(e.target.closest && e.target.closest('[data-ptycol]')){ e.preventDefault(); window.ptyOpen(); } });
  window.ctrRing = ctrRing;
  function ctrAvaIn(name){ const img = avatarOf(name); if(img) return '<img src="' + esc(img) + '" alt="" loading="lazy">' + ctrRing(name);
    const sl = AVA_SIDE[avaSide(name)][1];
    return '<var class="ava-mg sil' + avaOrg(name) + '" style="--ah:' + avaVars(name) + '" title="' + esc(name + (sl ? ' · ' + sl : '')) + '"><i class="mg-t">' + esc(initialsOf(name)) + '</i></var>' + ctrRing(name); }
  function ctrAva(name, cls){ if(!name) return ''; const ni = !avatarOf(name); return '<span class="ava has-ring ctr-ava ' + (cls || '') + (ni ? ' noimg' + avaOrg(name) + '" style="--ah:' + avaVars(name) : '') + '" data-hrprof="' + esc(name) + '" title="' + esc(name) + '">' + ctrAvaIn(name) + '</span>'; }
  window.ctrAva = ctrAva; window.ctrAvaIn = ctrAvaIn;
  /* هر جا نام پیمانکار به‌شکل پیوند آمده (پرونده‌ها، گزارش نیروی انسانی، نمودارها، کارت‌ها)
     و هنوز عکس ندارد، عکس کوچکش کنار نام می‌نشیند */
  (function(){
    const SEL = '[data-hrprof],[data-ktctr],[data-cdxprof],[data-flrctr]';
    const nm = el => String(el.dataset.hrprof || el.dataset.ktctr || el.dataset.cdxprof || el.dataset.flrctr || '').trim();
    const norm = t => String(t || '').replace(/\s+/g, ' ').trim();
    function deco(el){
      if(el.__ca || el.classList.contains('ava') || el.closest('.ava, .ct-ava, svg') || el.querySelector('.ava, img, svg')) { el.__ca = 1; return; }
      el.__ca = 1; const n = nm(el); if(!n || n.length < 2) return;
      /* جایی که خودش عکس دارد (سرتیتر کارت، ردیف پرونده، چارت سازمانی) دوباره اضافه نمی‌شود */
      const box = el.closest('.hr-head, .hv2, li, .cdx-r, .flr-rt, .ogc-n, .ogl-n, .mc-head, .ktc-it, .pp-it, .ms-pt, .adm-pty-h');
      if(box && box.querySelector('.ava, .cdx-av, .ap-ic')) return;
      const par = el.parentElement; if(par && par.querySelector(':scope > .ava, :scope > span > .ava, :scope > .ct-ava')) return;
      let tg = null;
      if(norm(el.textContent) === norm(n)) tg = el;
      else tg = Array.from(el.querySelectorAll('b, strong, span')).find(x => !x.children.length && norm(x.textContent) === norm(n)) || null;
      if(!tg) return;
      tg.insertAdjacentHTML('afterbegin', '<span class="ava ctr-ava auto' + (avatarOf(n) ? '"' : ' noimg' + avaOrg(n) + '" style="--ah:' + avaVars(n) + '"') + ' aria-hidden="true">' + ctrAvaIn(n) + '</span>');
      tg.classList.add('has-cava');
    }
    /* همان لحظه (پیش از نقاشی صفحه)، نه یک قاب بعد: وگرنه نام اول بی‌عکس دیده می‌شود و بعد عکس می‌پرد کنارش */
    onAdded(SEL, deco, {now: true});
  })();
  // نام قابل کلیک
  function personName(name, tag){
    if(!name) return '';
    const t = tag || 'b';
    return '<'+t+' class="person" data-person="'+esc(name)+'" role="button" tabindex="0">'+esc(name)+'</'+t+'>' + roleTagHtml(name);
  }

  // انتقال یک‌بارهٔ عکس‌های پروفایل از گوگل‌شیت به پایگاه‌دادهٔ تازه
  async function migrateAvatars(){
    try{
      const res = await fetch(SCRIPT_URL + '?avatars=1', {cache:'no-store'});
      const j = await res.json();
      const rows = Object.keys(j || {}).filter(n => j[n])
        .map(n => ({name:n, avatar_url:j[n], role:(typeof roleOf === 'function' ? roleOf(n) : null)}));
      if(!rows.length) return 'عکسی برای انتقال نبود.';
      await supaFetch('people?on_conflict=name', {
        method:'POST', headers:{'Prefer':'resolution=merge-duplicates'}, body: rows
      });
      avatars = j;
      try{ localStorage.setItem(AVA_KEY, JSON.stringify(avatars)); }catch(e){}
      refreshWhoChip();
      return toFa(rows.length) + ' عکس منتقل شد.';
    }catch(e){ return 'انتقال انجام نشد: ' + friendlyErr(e); }
  }
  window.migrateAvatars = migrateAvatars;

  /* انتقال یک‌بارهٔ عکس کاربران (base64 در جدول افراد) به فضای ابری؛ فقط مدیر سامانه، یکی‌یکی. */
  let pplMig = false;
  async function peopleAvaMigrate(){
    if(pplMig) return;
    let adm = false; try{ adm = isAdminUser(); }catch(e){}
    if(!adm) return;
    try{ if(Date.now() - (+localStorage.getItem('siteLogM.pplAvaMigOff.v1') || 0) < 86400000) return; }catch(e){}
    pplMig = true;
    try{
      for(const n of Object.keys(avatars)){
        const v = String(avatars[n] || ''); if(!/^data:/.test(v)) continue;
        let ref;
        try{ ref = await avaUpS3(v); }
        catch(er){ if(er.reason === 'nocfg' || er.reason === 'denied' || er.status === 404){ try{ localStorage.setItem('siteLogM.pplAvaMigOff.v1', String(Date.now())); }catch(e){} } return; }
        const r = await post({action:'avatar', name: n, image: ref});
        if(r && r.state === 'failed') return;
        avatars[n] = ref;
      }
      try{ localStorage.setItem(AVA_KEY, JSON.stringify(avatars)); }catch(e){}
    }catch(e){}
    finally{ pplMig = false; }
  }
  async function loadAvatars(){
    try{
      if(BACKEND === 'supabase'){
        const rows = await supaFetch('people?select=name,avatar_url', {prefer:'return=representation'});
        const map = {};
        (rows || []).forEach(p => { if(p.avatar_url) map[p.name] = p.avatar_url; });
        if(Object.keys(map).length){
          avatars = map;
          try{ localStorage.setItem(AVA_KEY, JSON.stringify(avatars)); }catch(e){}
          refreshWhoChip();
          if(Object.values(map).some(v => /^data:/.test(String(v)))) setTimeout(peopleAvaMigrate, 9000);
        }
        return;
      }
      const j = await getJSON(SCRIPT_URL + '?avatars=1');
      if(j && typeof j === 'object'){
        avatars = j;
        try{ localStorage.setItem(AVA_KEY, JSON.stringify(avatars)); }catch(e){}
        refreshWhoChip();
      }
    }catch(e){}
  }

  // نام فعال: هر کدام از «تهیه‌کنندهٔ گزارش» یا «تهیه‌کنندهٔ اداری» که پر باشد
  function activeUserName(){
    if(currentUser) return currentUser;
    const admEl = document.getElementById('admOwner');
    const adm = admEl ? admEl.value.trim() : '';
    const eng = document.getElementById('engineerName').value.trim();
    const onAdmin = !document.getElementById('panelAdmin').hidden;
    return (onAdmin && adm) ? adm : (eng || adm);
  }

  function refreshWhoChip(){
    const chip = document.getElementById('whoChip');
    const name = activeUserName();
    if(!name){ chip.hidden = true; return; }
    chip.hidden = false;
    /* نام + سمت در همین پروژه (دو خط) */
    { let rl = ''; try{ rl = String(roleOf(name) || '').trim(); }catch(e){} try{ if(!rl){ const L = levelOf(name); if(L === 1 || L === 2) rl = LEVEL_SHORT[L]; } }catch(e){}
      document.getElementById('whoNm').innerHTML = '<b>' + esc(name.replace(/^(آقای|خانم)\s+/, '')) + '</b>' + (rl ? '<small>' + esc(rl) + '</small>' : ''); }
    const img = avatarOf(name);
    document.getElementById('whoAva').innerHTML = img
      ? '<img src="'+esc(img)+'" alt="">' : ctrAvaIn(name);
  }

